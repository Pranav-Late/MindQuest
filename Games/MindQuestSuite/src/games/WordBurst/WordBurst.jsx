import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Flower2,
  Languages,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Lightbulb,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  Check,
  AlertCircle,
  Sparkles,
  Award,
  TrendingUp,
  TrendingDown,
  Minus,
  Send,
  Bookmark,
  Layers,
} from 'lucide-react';
import { WORD_BURST_CONFIG, UI_TEXT } from './wordBurstUI';
import {
  getPracticePrompt,
  getPromptForSession,
  validateWordSubmission,
  calculateWordBurstScore,
  loadWordBurstHistory,
  saveWordBurstSession,
  getPreviousComparableSession,
  getPersonalBest,
} from './wordBurstValidation';
import {
  WordGardenCanvas,
  BloomEmblem,
  FloatingLettersLayer,
} from './WordBurstArt';
import BrainyMascot from '../../components/BrainyMascot';
import './WordBurst.css';

const DIFF_ORDER = ['easy', 'medium', 'hard'];
const RATING_VALUES = [1, 2, 3, 4, 5];

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

function getDeltaDisplay(val, suffix = '') {
  if (!val) return { text: `0${suffix}`, cls: 'is-flat', Icon: Minus };
  const up = val > 0;
  return {
    text: `${up ? '+' : ''}${val}${suffix}`,
    cls: up ? 'is-up' : 'is-down',
    Icon: up ? TrendingUp : TrendingDown,
  };
}

/**
 * Word Burst — MindQuest Verbal Fluency & Vocabulary Retrieval Game
 * Category: Speech & Fluency
 * Supports: English (en), Hindi (hi), Marathi (mr)
 *
 * Props:
 * - user?: { id?, name?, email? } logged-in MindQuest user
 * - onComplete?: (result) => void called once per finished timed session
 * - onBack?: () => void optional dashboard exit callback
 * - initialLanguage?: 'en' | 'hi' | 'mr'
 * - initialDifficulty?: 'easy' | 'medium' | 'hard'
 */
export default function WordBurst({
  user = null,
  onComplete = null,
  onBack = null,
  initialLanguage = 'en',
  initialDifficulty = 'easy',
}) {
  const safeInitLang = WORD_BURST_CONFIG.languages.some((l) => l.id === initialLanguage)
    ? initialLanguage
    : 'en';
  const safeInitDiff = WORD_BURST_CONFIG.difficulties[initialDifficulty]
    ? initialDifficulty
    : 'easy';

  const [lang, setLang] = useState(safeInitLang);
  const [mode, setMode] = useState('category');
  const [difficulty, setDifficulty] = useState(safeInitDiff);
  const [phase, setPhase] = useState('intro'); // 'intro' | 'practice' | 'precheck' | 'playing' | 'postcheck' | 'report'
  const [showJournal, setShowJournal] = useState(false);

  const t = UI_TEXT[lang] || UI_TEXT.en;
  const isDevanagari = lang !== 'en';

  // Saved history per user
  const [history, setHistory] = useState(() => loadWordBurstHistory(user));
  useEffect(() => {
    setHistory(loadWordBurstHistory(user));
  }, [user]);

  // Pre-session & post-session self-ratings
  const [confBefore, setConfBefore] = useState(3);
  const [sharpBefore, setSharpBefore] = useState(3);
  const [confAfter, setConfAfter] = useState(3);

  // Active gameplay state
  const [activePrompt, setActivePrompt] = useState(null);
  const [inputVal, setInputVal] = useState('');
  const [blooms, setBlooms] = useState([]); // [{ word, canon, isVerifiedLink, paletteIdx }]
  const [seenKeys, setSeenKeys] = useState(new Set());
  const [duplicates, setDuplicates] = useState(0);
  const [invalids, setInvalids] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [revealedHints, setRevealedHints] = useState([]);
  const [feedback, setFeedback] = useState(null); // { status, message }
  const [isPaused, setIsPaused] = useState(false);
  const [timeRemainingMs, setTimeRemainingMs] = useState(50000);
  const [timeLimitSeconds, setTimeLimitSeconds] = useState(50);

  // Pending result while awaiting post-session confidence rating
  const [pendingStats, setPendingStats] = useState(null);
  const [reportData, setReportData] = useState(null);

  // Practice warm-up state
  const [pracBlooms, setPracBlooms] = useState([]);
  const [pracSeen, setPracSeen] = useState(new Set());
  const [pracInput, setPracInput] = useState('');
  const [pracFeedback, setPracFeedback] = useState(null);

  const inputRef = useRef(null);
  const lastTickRef = useRef(null);
  const elapsedMsRef = useRef(0);
  const finishedRef = useRef(false);

  const modeCfg = t.modes[mode];
  const diffCfg = WORD_BURST_CONFIG.difficulties[difficulty];
  const targetGoal = diffCfg.targetWords[mode];
  const activeTimeSec = diffCfg.timeByMode[mode];

  // Clear practice when switching languages in practice phase
  const handleLanguageChange = (nextLang) => {
    setLang(nextLang);
    setFeedback(null);
    if (phase === 'practice') {
      setPracBlooms([]);
      setPracSeen(new Set());
      setPracInput('');
      setPracFeedback(null);
    }
    if (phase === 'playing') {
      // Restart cleanly in new language with an equivalent prompt
      startPlayingSession(nextLang, mode, difficulty);
    }
  };

  const startPlayingSession = useCallback(
    (targetLang = lang, targetMode = mode, targetDiff = difficulty) => {
      const rotationKey = `${targetLang}_${targetMode}_${targetDiff}`;
      const nextIdx = history.nextSetIndex?.[rotationKey] || 0;
      const prompt = getPromptForSession(targetLang, targetMode, targetDiff, nextIdx);
      const limitSec = WORD_BURST_CONFIG.difficulties[targetDiff].timeByMode[targetMode];

      setActivePrompt(prompt);
      setInputVal('');
      setBlooms([]);
      setSeenKeys(new Set());
      setDuplicates(0);
      setInvalids(0);
      setHintsUsed(0);
      setRevealedHints([]);
      setFeedback(null);
      setIsPaused(false);
      setTimeLimitSeconds(limitSec);
      setTimeRemainingMs(limitSec * 1000);
      elapsedMsRef.current = 0;
      lastTickRef.current = Date.now();
      finishedRef.current = false;
      setPendingStats(null);
      setReportData(null);
      setPhase('playing');

      window.setTimeout(() => inputRef.current?.focus(), 60);
    },
    [lang, mode, difficulty, history.nextSetIndex]
  );

  const goToPostCheck = useCallback(() => {
    if (finishedRef.current || !activePrompt) return;
    finishedRef.current = true;
    const usedSec = Math.max(1, Math.min(timeLimitSeconds, Math.round(elapsedMsRef.current / 1000)));
    const verifiedCount = blooms.filter((b) => b.isVerifiedLink).length;
    const uniqueWordsCount = blooms.filter((b) => b.isUnique).length;
    const uniqueBonusPoints = uniqueWordsCount * 5;
    const computed = calculateWordBurstScore({
      validCount: blooms.length,
      verifiedCount,
      invalidCount: invalids,
      duplicateCount: duplicates,
      targetGoal,
      timeUsedSeconds: usedSec,
      timeLimitSeconds,
      hintsUsed,
    });
    setPendingStats({
      ...computed,
      usedSec,
      verifiedCount,
      uniqueWordsCount,
      uniqueBonusPoints,
      validCount: blooms.length,
      invalidCount: invalids,
      duplicateCount: duplicates,
      hintsUsed,
    });
    setConfAfter(confBefore);
    setPhase('postcheck');
  }, [activePrompt, blooms, invalids, duplicates, targetGoal, timeLimitSeconds, hintsUsed, confBefore]);

  // Countdown timer respecting pause
  useEffect(() => {
    if (phase !== 'playing' || isPaused) return undefined;
    lastTickRef.current = Date.now();

    const id = window.setInterval(() => {
      const now = Date.now();
      const delta = now - (lastTickRef.current || now);
      lastTickRef.current = now;
      elapsedMsRef.current += delta;

      setTimeRemainingMs((prev) => {
        const next = Math.max(0, prev - delta);
        if (next === 0) {
          window.clearInterval(id);
          window.setTimeout(() => goToPostCheck(), 0);
        }
        return next;
      });
    }, 150);

    return () => window.clearInterval(id);
  }, [phase, isPaused, goToPostCheck]);

  // Submit word during timed play
  const handleWordSubmit = (e) => {
    if (e) e.preventDefault();
    if (phase !== 'playing' || isPaused || !activePrompt) return;

    const res = validateWordSubmission({
      rawInput: inputVal,
      lang,
      mode,
      difficulty,
      prompt: activePrompt,
      seenCanonKeys: seenKeys,
    });

    setFeedback({ status: res.status, message: res.message });

    if (res.status === 'valid') {
      const nextSeen = new Set(seenKeys);
      nextSeen.add(res.canon);
      setSeenKeys(nextSeen);
      // Award +5 Unique Word Bonus when the player enters a word NOT in the hint list
      // and NOT yet collected in their personal Word Journal (or an original open-dict word!)
      const existingJournalSet = new Set(
        (history.journal?.[lang] || []).map((w) => w.toLowerCase())
      );
      const hintSet = new Set((activePrompt.hints || []).map((h) => h.toLowerCase()));
      const isUnique =
        !hintSet.has(res.word.toLowerCase()) &&
        (!existingJournalSet.has(res.word.toLowerCase()) || !res.isVerifiedLink);
      const bonusPts = isUnique ? 5 : 0;

      if (isUnique) {
        setFeedback({
          status: 'valid',
          message: `${res.message} ✨ +5 Unique Word Bonus!`,
        });
      }

      setBlooms((prev) => [
        ...prev,
        {
          word: res.word,
          canon: res.canon,
          isVerifiedLink: res.isVerifiedLink,
          isUnique,
          bonusPts,
          paletteIdx: prev.length % 5,
        },
      ]);
      setInputVal('');
    } else if (res.status === 'duplicate') {
      setDuplicates((n) => n + 1);
      setInputVal('');
    } else if (res.status === 'invalid') {
      setInvalids((n) => n + 1);
    }

    inputRef.current?.focus();
  };

  // Reveal hint that hasn't been planted yet
  const handleRevealHint = () => {
    if (!activePrompt || phase !== 'playing' || isPaused) return;
    const pool = activePrompt.hints || [];
    const available = pool.filter(
      (h) => !revealedHints.includes(h) && !seenKeys.has(h.toLowerCase())
    );
    if (available.length === 0) {
      setFeedback({ status: 'info', message: t.hintExhausted });
      return;
    }
    const nextHint = available[0];
    setRevealedHints((prev) => [...prev, nextHint]);
    setHintsUsed((n) => n + 1);
  };

  // Finalize report after post-session confidence rating
  const handleFinalizeReport = () => {
    if (!pendingStats || !activePrompt) return;

    const prevComparable = getPreviousComparableSession(history, lang, mode, difficulty);
    const prevBest = getPersonalBest(history, lang);
    const bloomedWordsList = blooms.map((b) => b.word);

    const payload = {
      userId: user?.id ?? 'guest',
      user: user ? { id: user.id ?? null, name: user.name ?? null } : null,
      gameId: WORD_BURST_CONFIG.gameId,
      gameName: t.title,
      gameTitle: 'Word Burst',
      category: WORD_BURST_CONFIG.category,
      language: lang,
      mode,
      difficulty,
      promptId: activePrompt.id,
      promptTarget: activePrompt.target,
      setIndex: activePrompt.setIndex || 1,
      score: pendingStats.score,
      accuracy: pendingStats.accuracy,
      totalTasks: pendingStats.validCount + pendingStats.invalidCount + pendingStats.duplicateCount,
      correctAnswers: pendingStats.validCount,
      correct: pendingStats.validCount,
      incorrectAnswers: pendingStats.invalidCount + pendingStats.duplicateCount,
      incorrect: pendingStats.invalidCount + pendingStats.duplicateCount,
      validWords: pendingStats.validCount,
      uniqueWordsCount: pendingStats.uniqueWordsCount || 0,
      uniqueBonusPoints: pendingStats.uniqueBonusPoints || 0,
      correctAssociations: pendingStats.verifiedCount,
      duplicateAttempts: pendingStats.duplicateCount,
      invalidAttempts: pendingStats.invalidCount,
      wpm: pendingStats.wpm,
      timeTakenSeconds: pendingStats.usedSec,
      timeTakenMs: pendingStats.usedSec * 1000,
      timeLimitSeconds,
      hintsUsed: pendingStats.hintsUsed,
      confidenceBefore: confBefore,
      sharpnessBefore: sharpBefore,
      confidenceAfter: confAfter,
      confidenceDelta: confAfter - confBefore,
      gardenStageIndex: pendingStats.gardenStageIndex,
      bloomedWords: bloomedWordsList,
      completedAt: new Date().toISOString(),
    };

    const updatedHistory = saveWordBurstSession(user, payload, bloomedWordsList);
    setHistory(updatedHistory);

    setReportData({
      ...payload,
      personalBest: Math.max(prevBest, payload.score),
      previousSession: prevComparable,
    });
    setPhase('report');

    if (typeof onComplete === 'function') {
      onComplete(payload);
    }
  };

  // Practice word submit
  const handlePracticeSubmit = (e) => {
    e.preventDefault();
    const prompt = getPracticePrompt(lang);
    const res = validateWordSubmission({
      rawInput: pracInput,
      lang,
      mode: 'category',
      difficulty: 'easy',
      prompt,
      seenCanonKeys: pracSeen,
    });
    setPracFeedback({ status: res.status, message: res.message });
    if (res.status === 'valid') {
      const next = new Set(pracSeen);
      next.add(res.canon);
      setPracSeen(next);
      setPracBlooms((prev) => [...prev, res.word]);
      setPracInput('');
    }
  };

  const liveWpm = useMemo(() => {
    const secs = elapsedMsRef.current / 1000;
    if (secs < 2 || blooms.length === 0) return 0;
    return Number(((blooms.length / secs) * 60).toFixed(1));
  }, [blooms.length, timeRemainingMs]);

  const langSwitcher = (
    <div className="wb-lang-switch" role="group" aria-label={t.languageLabel}>
      <Languages size={14} className="wb-lang-icon" />
      {WORD_BURST_CONFIG.languages.map((l) => (
        <button
          key={l.id}
          type="button"
          className={`wb-lang-btn ${lang === l.id ? 'is-active' : ''}`}
          aria-pressed={lang === l.id}
          onClick={() => handleLanguageChange(l.id)}
        >
          {l.nativeLabel}
        </button>
      ))}
    </div>
  );

  const journalModal = showJournal && (
    <div className="wb-modal-backdrop" role="dialog" aria-label={t.journalTitle}>
      <div className="wb-modal-card">
        <div className="wb-modal-head">
          <h3><Bookmark size={18} /> {t.journalTitle}</h3>
          <button type="button" className="wb-ghost-btn" onClick={() => setShowJournal(false)}>
            {t.closeBtn}
          </button>
        </div>
        <div className="wb-journal-tabs">
          {WORD_BURST_CONFIG.languages.map((l) => (
            <button
              key={l.id}
              type="button"
              className={`wb-pill-btn ${lang === l.id ? 'is-active' : ''}`}
              onClick={() => setLang(l.id)}
            >
              {l.nativeLabel} ({(history.journal?.[l.id] || []).length})
            </button>
          ))}
        </div>
        {(history.journal?.[lang] || []).length === 0 ? (
          <p className="wb-muted-text">{t.journalEmpty}</p>
        ) : (
          <div className="wb-word-bubbles">
            {history.journal[lang].map((w, idx) => (
              <span key={`${w}-${idx}`} className={`wb-bubble pal-${idx % 5}`}>
                {w}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  /* ======================================================================
     STAGE 1: GARDEN ENTRY
     ====================================================================== */
  if (phase === 'intro') {
    const personalBest = getPersonalBest(history, lang);
    const totalJournal =
      (history.journal?.en?.length || 0) +
      (history.journal?.hi?.length || 0) +
      (history.journal?.mr?.length || 0);

    return (
      <div className={`wb-root ${isDevanagari ? 'is-devanagari' : ''}`} lang={lang}>
        <FloatingLettersLayer lang={lang} />
        <div className="wb-container">
          <div className="wb-card wb-intro-card">
            <div className="wb-top-row">
              <span className="wb-brand-pill">
                <Flower2 size={14} /> {t.brandTag}
              </span>
              <div className="wb-top-right">
                {langSwitcher}
                {onBack && (
                  <button type="button" className="wb-ghost-btn" onClick={onBack}>
                    <ArrowLeft size={14} /> {t.backToMindQuest}
                  </button>
                )}
              </div>
            </div>

            <div className="wb-hero">
              <BrainyMascot variant="wordsmith" size={68} />
              <div>
                <h1 className="wb-title">{t.title}</h1>
                <p className="wb-subtitle">{t.subtitle}</p>
              </div>
            </div>

            {/* Mode selector */}
            <div className="wb-section">
              <h2 className="wb-section-label">{t.selectMode}</h2>
              <div className="wb-mode-grid" role="radiogroup" aria-label={t.selectMode}>
                {WORD_BURST_CONFIG.modes.map((mKey) => {
                  const m = t.modes[mKey];
                  const active = mode === mKey;
                  return (
                    <button
                      key={mKey}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`wb-mode-card ${active ? 'is-active' : ''}`}
                      onClick={() => setMode(mKey)}
                    >
                      <strong>{m.name}</strong>
                      <span>{m.short}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty selector */}
            <div className="wb-section">
              <h2 className="wb-section-label">{t.selectDifficulty}</h2>
              <div className="wb-diff-grid" role="radiogroup" aria-label={t.selectDifficulty}>
                {DIFF_ORDER.map((dKey) => {
                  const d = t.difficulties[dKey];
                  const cfg = WORD_BURST_CONFIG.difficulties[dKey];
                  const active = difficulty === dKey;
                  return (
                    <button
                      key={dKey}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`wb-diff-card ${active ? 'is-active' : ''}`}
                      onClick={() => setDifficulty(dKey)}
                    >
                      <div className="wb-diff-head">
                        <strong>{d.label}</strong>
                        <span className="wb-time-chip">
                          {cfg.timeByMode[mode]}{t.secondsShort}
                        </span>
                      </div>
                      <small>{d.desc}</small>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Garden preview band */}
            <div className="wb-garden-strip">
              <WordGardenCanvas bloomCount={Math.min(5, Math.max(2, totalJournal))} targetCount={6} compact />
            </div>

            <div className="wb-intro-footer">
              <div className="wb-intro-meta">
                {personalBest > 0 && (
                  <span className="wb-meta-chip">
                    <Award size={13} /> {t.personalBestLabel}: {personalBest}/100
                  </span>
                )}
                <button type="button" className="wb-btn wb-btn-soft wb-btn-sm" onClick={() => setShowJournal(true)}>
                  <Bookmark size={14} /> {t.journalBtn} ({totalJournal})
                </button>
              </div>
              <div className="wb-action-row">
                <button
                  type="button"
                  className="wb-btn wb-btn-secondary"
                  onClick={() => {
                    setPracBlooms([]);
                    setPracSeen(new Set());
                    setPracInput('');
                    setPracFeedback(null);
                    setPhase('practice');
                  }}
                >
                  <BookOpen size={15} /> {t.practiceBtn}
                </button>
                <button
                  type="button"
                  className="wb-btn wb-btn-primary"
                  onClick={() => setPhase('precheck')}
                >
                  {t.startBtn} <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
        {journalModal}
      </div>
    );
  }

  /* ======================================================================
     QUICK PRACTICE WARM-UP
     ====================================================================== */
  if (phase === 'practice') {
    const prompt = getPracticePrompt(lang);
    return (
      <div className={`wb-root ${isDevanagari ? 'is-devanagari' : ''}`} lang={lang}>
        <FloatingLettersLayer lang={lang} />
        <div className="wb-container wb-narrow">
          <div className="wb-card">
            <div className="wb-top-row">
              <button type="button" className="wb-ghost-btn" onClick={() => setPhase('intro')}>
                <ArrowLeft size={14} /> {t.backBtn}
              </button>
              {langSwitcher}
            </div>
            <h2 className="wb-section-title">{t.practiceTitle}</h2>
            <p className="wb-subtitle">{t.practiceDesc}</p>

            <div className="wb-garden-frame">
              <WordGardenCanvas bloomCount={pracBlooms.length} targetCount={3} />
            </div>

            <div className="wb-prompt-card">
              <span className="wb-prompt-label">{t.modes.category.name}</span>
              <strong>{prompt.target}</strong>
            </div>

            <form className="wb-input-row" onSubmit={handlePracticeSubmit}>
              <input
                type="text"
                className="wb-input"
                value={pracInput}
                onChange={(e) => setPracInput(e.target.value)}
                placeholder={t.inputPlaceholder}
                autoFocus
              />
              <button type="submit" className="wb-btn wb-btn-primary">
                <Send size={15} /> {t.addWordBtn}
              </button>
            </form>

            {pracFeedback && (
              <div className={`wb-feedback is-${pracFeedback.status === 'valid' ? 'valid' : 'warn'}`}>
                {pracFeedback.status === 'valid' ? <Check size={15} /> : <AlertCircle size={15} />}
                <span>{pracFeedback.message}</span>
              </div>
            )}

            <div className="wb-word-bubbles">
              {pracBlooms.map((w, i) => (
                <span key={`${w}-${i}`} className={`wb-bubble pal-${i % 5}`}>{w}</span>
              ))}
            </div>

            {pracBlooms.length >= 3 && (
              <div className="wb-practice-done">
                <p><Sparkles size={15} /> {t.practiceComplete}</p>
                <button type="button" className="wb-btn wb-btn-primary" onClick={() => setPhase('precheck')}>
                  {t.startBtn} <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ======================================================================
     STAGE 2: PRE-SESSION CHECK (BEFORE MEASUREMENT)
     ====================================================================== */
  if (phase === 'precheck') {
    return (
      <div className={`wb-root ${isDevanagari ? 'is-devanagari' : ''}`} lang={lang}>
        <FloatingLettersLayer lang={lang} />
        <div className="wb-container wb-narrow">
          <div className="wb-card">
            <div className="wb-top-row">
              <button type="button" className="wb-ghost-btn" onClick={() => setPhase('intro')}>
                <ArrowLeft size={14} /> {t.backBtn}
              </button>
              {langSwitcher}
            </div>

            <div className="wb-check-head">
              <BloomEmblem size={48} />
              <div>
                <h2 className="wb-section-title">{t.preCheckTitle}</h2>
                <p className="wb-subtitle">{t.preCheckDesc}</p>
              </div>
            </div>

            <div className="wb-rating-block">
              <label className="wb-rating-label">{t.confBeforeLabel}</label>
              <div className="wb-rating-row" role="radiogroup" aria-label={t.confBeforeLabel}>
                <span className="wb-scale-edge">{t.confLow}</span>
                {RATING_VALUES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={confBefore === n}
                    aria-label={t.ratingAria(n)}
                    className={`wb-rate-btn ${confBefore === n ? 'is-active' : ''}`}
                    onClick={() => setConfBefore(n)}
                  >
                    {n}
                  </button>
                ))}
                <span className="wb-scale-edge">{t.confHigh}</span>
              </div>
            </div>

            <div className="wb-rating-block">
              <label className="wb-rating-label">{t.sharpnessLabel}</label>
              <div className="wb-rating-row" role="radiogroup" aria-label={t.sharpnessLabel}>
                <span className="wb-scale-edge">{t.sharpLow}</span>
                {RATING_VALUES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={sharpBefore === n}
                    aria-label={t.ratingAria(n)}
                    className={`wb-rate-btn ${sharpBefore === n ? 'is-active' : ''}`}
                    onClick={() => setSharpBefore(n)}
                  >
                    {n}
                  </button>
                ))}
                <span className="wb-scale-edge">{t.sharpHigh}</span>
              </div>
            </div>

            <div className="wb-check-summary">
              <span><strong>{t.languageLabel}:</strong> {WORD_BURST_CONFIG.languages.find((l) => l.id === lang)?.nativeLabel}</span>
              <span><strong>{modeCfg.name}</strong> · {t.difficulties[difficulty].label} · {activeTimeSec}{t.secondsShort}</span>
            </div>

            <button
              type="button"
              className="wb-btn wb-btn-primary wb-full-btn"
              onClick={() => startPlayingSession(lang, mode, difficulty)}
            >
              <Flower2 size={16} /> {t.beginGardenBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ======================================================================
     STAGE 4: POST-SESSION CONFIDENCE CHECK
     ====================================================================== */
  if (phase === 'postcheck' && pendingStats) {
    return (
      <div className={`wb-root ${isDevanagari ? 'is-devanagari' : ''}`} lang={lang}>
        <FloatingLettersLayer lang={lang} />
        <div className="wb-container wb-narrow">
          <div className="wb-card wb-postcheck-card">
            <BloomEmblem size={58} />
            <h2 className="wb-section-title">{t.postCheckTitle}</h2>
            <p className="wb-subtitle">{t.postCheckDesc}</p>

            <div className="wb-mini-stats-row">
              <span><strong>{pendingStats.validCount}</strong> {t.validLabel}</span>
              <span><strong>{pendingStats.wpm}</strong> {t.wpmLabel}</span>
            </div>

            <div className="wb-rating-block">
              <label className="wb-rating-label">{t.confAfterLabel}</label>
              <div className="wb-rating-row" role="radiogroup" aria-label={t.confAfterLabel}>
                <span className="wb-scale-edge">{t.confLow}</span>
                {RATING_VALUES.map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={confAfter === n}
                    aria-label={t.ratingAria(n)}
                    className={`wb-rate-btn ${confAfter === n ? 'is-active' : ''}`}
                    onClick={() => setConfAfter(n)}
                  >
                    {n}
                  </button>
                ))}
                <span className="wb-scale-edge">{t.confHigh}</span>
              </div>
            </div>

            <button
              type="button"
              className="wb-btn wb-btn-primary wb-full-btn"
              onClick={handleFinalizeReport}
            >
              {t.viewReportBtn} <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ======================================================================
     STAGE 5: GARDEN REPORT SCREEN
     ====================================================================== */
  if (phase === 'report' && reportData) {
    const confDelta = getDeltaDisplay(reportData.confidenceDelta);
    const prev = reportData.previousSession;
    const scoreDelta = prev ? getDeltaDisplay(reportData.score - prev.score) : null;
    const wpmDelta = prev
      ? getDeltaDisplay(Number((reportData.wpm - prev.wpm).toFixed(1)))
      : null;
    const stageName = t.gardenStages[reportData.gardenStageIndex] || t.gardenStages[0];
    const encourage =
      reportData.score >= 80
        ? t.encouragement.high
        : reportData.score >= 50
        ? t.encouragement.mid
        : t.encouragement.low;

    return (
      <div className={`wb-root ${isDevanagari ? 'is-devanagari' : ''}`} lang={lang}>
        <FloatingLettersLayer lang={lang} />
        <div className="wb-container wb-report-wrap">
          <div className="wb-card wb-report-card">
            <div className="wb-top-row">
              <span className="wb-brand-pill">
                <Flower2 size={14} /> {t.modes[reportData.mode].name} · {t.difficulties[reportData.difficulty].label} · {t.setLabel(reportData.setIndex)}
              </span>
              <span className="wb-stage-pill">{t.gardenStageLabel}: {stageName}</span>
            </div>

            <div className="wb-garden-frame wb-report-garden">
              <WordGardenCanvas
                bloomCount={reportData.validWords}
                targetCount={WORD_BURST_CONFIG.difficulties[reportData.difficulty].targetWords[reportData.mode]}
              />
            </div>

            <div className="wb-score-hero">
              <div className="wb-score-num">
                {reportData.score}<span>/100</span>
              </div>
              <p className="wb-encourage">{encourage}</p>
            </div>

            <div className="wb-metrics-grid">
              <div className="wb-metric">
                <span>{t.validLabel}</span>
                <strong>{reportData.validWords}</strong>
              </div>
              <div className="wb-metric">
                <span>{t.accuracyLabel}</span>
                <strong>{reportData.accuracy}%</strong>
              </div>
              <div className="wb-metric">
                <span>{t.wpmLabel}</span>
                <strong>{reportData.wpm}</strong>
              </div>
              <div className="wb-metric">
                <span>{t.timeTakenLabel}</span>
                <strong>{reportData.timeTakenSeconds}{t.secondsShort}</strong>
              </div>
              <div className="wb-metric">
                <span>{t.dupsLabel}</span>
                <strong>{reportData.duplicateAttempts}</strong>
              </div>
              <div className="wb-metric">
                <span>Unique Bonus</span>
                <strong>+{reportData.uniqueBonusPoints || 0} pts ({reportData.uniqueWordsCount || 0})</strong>
              </div>
            </div>

            {/* Before & After Comparison */}
            <div className="wb-compare-panel">
              <h3>{t.beforeAfterTitle}</h3>
              <div className="wb-compare-grid">
                <div className="wb-compare-cell">
                  <small>{t.confidenceDelta}</small>
                  <strong>{reportData.confidenceBefore}/5 → {reportData.confidenceAfter}/5</strong>
                  <span className={`wb-delta ${confDelta.cls}`}>
                    <confDelta.Icon size={13} /> {confDelta.text}
                  </span>
                </div>
                <div className="wb-compare-cell">
                  <small>{t.sharpnessNote}</small>
                  <strong>{reportData.sharpnessBefore}/5</strong>
                  <span className="wb-delta is-flat">
                    {WORD_BURST_CONFIG.languages.find((l) => l.id === reportData.language)?.nativeLabel}
                  </span>
                </div>
                <div className="wb-compare-cell">
                  <small>{t.personalBestLabel}</small>
                  <strong>{reportData.personalBest}/100</strong>
                  <span className="wb-delta is-up">
                    <Award size={13} /> {t.setLabel(reportData.setIndex)}
                  </span>
                </div>
              </div>
            </div>

            {/* Previous Session Comparison */}
            <div className="wb-prev-panel">
              <h3><Layers size={15} /> {t.prevSessionLabel}</h3>
              {prev ? (
                <div className="wb-prev-row">
                  <span>
                    {t.scoreLabel}: <strong>{prev.score} → {reportData.score}</strong>{' '}
                    <em className={`wb-delta-inline ${scoreDelta.cls}`}>({scoreDelta.text})</em>
                  </span>
                  <span>
                    {t.wpmLabel}: <strong>{prev.wpm} → {reportData.wpm}</strong>{' '}
                    <em className={`wb-delta-inline ${wpmDelta.cls}`}>({wpmDelta.text})</em>
                  </span>
                </div>
              ) : (
                <p className="wb-muted-text">{t.noPrevSession}</p>
              )}
            </div>

            {/* Collected Words */}
            {reportData.bloomedWords.length > 0 && (
              <div className="wb-collected">
                <h3>{t.collectedWordsTitle}</h3>
                <div className="wb-word-bubbles">
                  {reportData.bloomedWords.map((w, i) => (
                    <span key={`${w}-${i}`} className={`wb-bubble pal-${i % 5}`}>{w}</span>
                  ))}
                </div>
              </div>
            )}

            <p className="wb-disclaimer">{t.clearNote}</p>

            <div className="wb-report-actions">
              <button
                type="button"
                className="wb-btn wb-btn-primary"
                onClick={() => startPlayingSession(lang, mode, difficulty)}
              >
                <RotateCcw size={15} /> {t.playAgainBtn}
              </button>
              <button type="button" className="wb-btn wb-btn-secondary" onClick={() => setPhase('intro')}>
                {t.changeModeBtn}
              </button>
              <button type="button" className="wb-btn wb-btn-soft" onClick={() => setShowJournal(true)}>
                <Bookmark size={14} /> {t.journalBtn}
              </button>
              {onBack && (
                <button type="button" className="wb-ghost-btn" onClick={onBack}>
                  <ArrowLeft size={14} /> {t.backToMindQuest}
                </button>
              )}
            </div>
          </div>
        </div>
        {journalModal}
      </div>
    );
  }

  /* ======================================================================
     STAGE 3: ACTIVE WORD GARDEN GAMEPLAY
     ====================================================================== */
  const lowTime = timeRemainingMs <= 10 * 1000;
  const timePct = timeLimitSeconds > 0 ? Math.max(0, Math.min(100, (timeRemainingMs / (timeLimitSeconds * 1000)) * 100)) : 0;

  return (
    <div className={`wb-root ${isDevanagari ? 'is-devanagari' : ''}`} lang={lang}>
      <FloatingLettersLayer lang={lang} />
      <div className="wb-container">
        {/* Top Controls Bar */}
        <div className="wb-hud-bar">
          <div className="wb-hud-left">
            <button type="button" className="wb-icon-btn" onClick={() => setPhase('intro')} aria-label={t.backBtn}>
              <ArrowLeft size={16} />
            </button>
            <span className="wb-mode-badge">
              {modeCfg.name} · {t.difficulties[difficulty].label}
            </span>
            {langSwitcher}
          </div>

          <div className="wb-hud-right">
            <div className={`wb-timer ${lowTime ? 'is-low' : ''}`} aria-live="polite">
              <Clock size={14} />
              <span>{formatClock(timeRemainingMs / 1000)}</span>
            </div>
            <button type="button" className="wb-icon-btn" onClick={handleRevealHint} disabled={isPaused} title={t.hintBtn} aria-label={t.hintBtn}>
              <Lightbulb size={15} />
            </button>
            <button type="button" className="wb-icon-btn" onClick={() => setIsPaused((p) => !p)} aria-label={isPaused ? t.resumeBtn : t.pauseBtn}>
              {isPaused ? <Play size={15} /> : <Pause size={15} />}
            </button>
            <button type="button" className="wb-icon-btn" onClick={() => startPlayingSession(lang, mode, difficulty)} aria-label={t.restartBtn}>
              <RotateCcw size={15} />
            </button>
          </div>
        </div>

        {/* Time Bar */}
        <div className="wb-progress-track">
          <div className={`wb-progress-fill ${lowTime ? 'is-low' : ''}`} style={{ width: `${timePct}%` }} />
        </div>

        <div className="wb-stage-wrap">
          {isPaused && (
            <div className="wb-pause-overlay" role="dialog" aria-label={t.pausedTitle}>
              <div className="wb-pause-box">
                <h3>{t.pausedTitle}</h3>
                <p>{t.pausedDesc}</p>
                <div className="wb-action-row" style={{ justifyContent: 'center' }}>
                  <button type="button" className="wb-btn wb-btn-primary" onClick={() => setIsPaused(false)}>
                    <Play size={15} /> {t.resumeBtn}
                  </button>
                  <button type="button" className="wb-btn wb-btn-secondary" onClick={() => startPlayingSession(lang, mode, difficulty)}>
                    <RotateCcw size={15} /> {t.restartBtn}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="wb-card wb-play-card">
            {/* Live Garden Growing Canvas */}
            <div className="wb-garden-frame">
              <WordGardenCanvas bloomCount={blooms.length} targetCount={targetGoal} />
              <div className="wb-garden-metrics">
                <span><strong>{blooms.length}</strong> / {targetGoal} {t.validLabel}</span>
                <span><strong>{liveWpm}</strong> {t.wpmLabel}</span>
                <span><strong>{duplicates}</strong> {t.dupsLabel}</span>
              </div>
            </div>

            {/* Active Prompt Card */}
            <div className="wb-prompt-card is-play">
              <p className="wb-prompt-instruction">
                {modeCfg.promptTpl.replace('{target}', activePrompt?.target || '')}
              </p>
              <div className="wb-target-word">{activePrompt?.target}</div>
              {activePrompt?.restriction && (
                <span className="wb-rule-pill">
                  {t.restrictionLabel} {activePrompt.restriction.label}
                </span>
              )}
              {mode === 'letter' && (
                <small className="wb-story-rule">{t.letterRuleNote}</small>
              )}
              {mode === 'story' && (
                <small className="wb-story-rule">{t.storyRuleNote}</small>
              )}
            </div>

            {/* Revealed Hints */}
            {revealedHints.length > 0 && (
              <div className="wb-hint-strip">
                <Lightbulb size={14} /> <strong>{t.hintPrefix}</strong>
                {revealedHints.map((h) => (
                  <span key={h} className="wb-hint-chip">{h}</span>
                ))}
              </div>
            )}

            {/* Word Planting Input */}
            <form className="wb-input-row" onSubmit={handleWordSubmit}>
              <input
                ref={inputRef}
                type="text"
                className="wb-input"
                value={inputVal}
                disabled={isPaused}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={t.inputPlaceholder}
                aria-label={t.inputPlaceholder}
                autoComplete="off"
                autoCapitalize="none"
              />
              <button type="submit" className="wb-btn wb-btn-primary" disabled={isPaused}>
                <Send size={15} /> {t.addWordBtn}
              </button>
              <button
                type="button"
                className="wb-btn wb-btn-secondary"
                onClick={goToPostCheck}
              >
                {t.finishEarlyBtn}
              </button>
            </form>

            {/* Instant Feedback */}
            {feedback && (
              <div
                className={`wb-feedback is-${
                  feedback.status === 'valid'
                    ? 'valid'
                    : feedback.status === 'info'
                    ? 'info'
                    : 'warn'
                }`}
                role="status"
                aria-live="polite"
              >
                {feedback.status === 'valid' ? <Check size={15} /> : <AlertCircle size={15} />}
                <span>{feedback.message}</span>
              </div>
            )}

            {/* Bloomed Words / Story Chain */}
            {blooms.length > 0 && (
              <div className="wb-bloom-tray">
                {mode === 'story' && (
                  <span className="wb-story-label">{t.storyPreviewLabel}:</span>
                )}
                <div className="wb-word-bubbles">
                  {mode === 'story' && (
                    <span className="wb-bubble is-seed">{activePrompt?.target}</span>
                  )}
                  {blooms.map((b, idx) => (
                    <React.Fragment key={`${b.canon}-${idx}`}>
                      {mode === 'story' && <span className="wb-chain-arrow">→</span>}
                      <span
                        className={`wb-bubble pal-${b.paletteIdx} ${b.isVerifiedLink ? 'is-verified' : ''}`}
                      >
                        <Flower2 size={12} /> {b.word}
                        {b.isUnique && <em style={{ fontStyle: 'normal', fontSize: 10, fontWeight: 800, marginLeft: 3, opacity: 0.85 }}>+5</em>}
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
