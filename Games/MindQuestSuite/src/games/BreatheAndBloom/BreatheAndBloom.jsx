import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Wind,
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  Square,
  ArrowLeft,
  ArrowRight,
  Check,
  Calendar,
  Languages,
  HeartHandshake,
  AlertCircle,
  Flower,
} from 'lucide-react';
import { BREATHE_CONFIG, BB_TEXT } from './breatheTranslations';
import { startNatureAmbience, stopNatureAmbience, playSoftBell } from './breatheAudio';
import BrainyMascot from '../../components/BrainyMascot';
import './BreatheAndBloom.css';

const STORAGE_PREFIX = 'mindquest_breathe_bloom_v1_';

function loadHistory(user) {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${user?.id || 'guest'}`);
    if (!raw) return { sessions: [], transfers: {}, preferredMode: 'flower' };
    const parsed = JSON.parse(raw);
    return {
      sessions: Array.isArray(parsed?.sessions) ? parsed.sessions : [],
      transfers: parsed?.transfers || {},
      preferredMode: parsed?.preferredMode || 'flower',
    };
  } catch {
    return { sessions: [], transfers: {}, preferredMode: 'flower' };
  }
}

function saveHistory(user, next) {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${user?.id || 'guest'}`, JSON.stringify(next));
  } catch {
    // ignore
  }
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

/** Animated central blooming flower SVG */
function CentralBreathFlower({ breathPhase, transitionSec, bloomProgress = 0.5 }) {
  const petalAngles = [0, 45, 90, 135, 180, 225, 270, 315];
  const scale = breathPhase === 'inhale' ? 1.18 : breathPhase === 'exhale' ? 0.84 : 1;
  const openAmt = Math.max(0.35, Math.min(1, bloomProgress * 0.7 + (breathPhase === 'inhale' ? 0.3 : 0.05)));

  return (
    <div className="bb-flower-stage" aria-hidden="true">
      <div
        className="bb-halo"
        style={{
          transform: `scale(${scale * 1.06})`,
          transitionDuration: `${transitionSec}s`,
        }}
      />
      <svg
        viewBox="0 0 220 220"
        className="bb-flower-svg"
        style={{
          transform: `scale(${scale})`,
          transitionDuration: `${transitionSec}s`,
        }}
      >
        {/* Outer pale sage leaves */}
        {[30, 150, 210, 330].map((ang) => (
          <ellipse
            key={ang}
            cx="110"
            cy="52"
            rx="16"
            ry="34"
            fill="#a7c8b5"
            opacity="0.72"
            transform={`rotate(${ang} 110 110)`}
          />
        ))}
        {/* Middle lavender petals */}
        {petalAngles.map((ang) => (
          <ellipse
            key={`l-${ang}`}
            cx="110"
            cy={110 - 38 * openAmt}
            rx={17 + 4 * openAmt}
            ry={33 + 6 * openAmt}
            fill="#cec2ea"
            opacity="0.82"
            transform={`rotate(${ang + 22.5} 110 110)`}
          />
        ))}
        {/* Inner pale pink petals */}
        {petalAngles.map((ang) => (
          <ellipse
            key={`p-${ang}`}
            cx="110"
            cy={110 - 30 * openAmt}
            rx={14 + 3 * openAmt}
            ry={27 + 5 * openAmt}
            fill="#f4cfd6"
            opacity="0.92"
            transform={`rotate(${ang} 110 110)`}
          />
        ))}
        {/* Warm cream & golden centre */}
        <circle cx="110" cy="110" r="22" fill="#fbf3df" />
        <circle cx="110" cy="110" r="14" fill="#f3d893" />
      </svg>
    </div>
  );
}

function RatingSlider({ label, value, onChange, lowText = '0', highText = '10' }) {
  return (
    <div className="bb-slider-block">
      <div className="bb-slider-top">
        <span>{label}</span>
        <strong>{value}/10</strong>
      </div>
      <div className="bb-slider-row">
        <small>{lowText}</small>
        <input
          type="range"
          min="0"
          max="10"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={label}
        />
        <small>{highText}</small>
      </div>
    </div>
  );
}

/**
 * Breathe & Bloom — MindQuest Emotional Regulation Experience
 * Category: Emotional Regulation
 */
export default function BreatheAndBloom({
  user = null,
  onComplete = null,
  onBack = null,
  initialLanguage = 'en',
}) {
  const [lang, setLang] = useState(
    BREATHE_CONFIG.languages.some((l) => l.id === initialLanguage) ? initialLanguage : 'en'
  );
  const [mode, setMode] = useState('flower');
  const [phase, setPhase] = useState('intro'); // intro | pre | active | post | report
  const [showHistory, setShowHistory] = useState(false);
  const [historyDays, setHistoryDays] = useState(7);

  const [history, setHistory] = useState(() => loadHistory(user));
  useEffect(() => {
    setHistory(loadHistory(user));
  }, [user]);

  const [inhaleSec, setInhaleSec] = useState(4);
  const [exhaleSec, setExhaleSec] = useState(5);
  const [skipTimer, setSkipTimer] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  // Pre / Post ratings
  const [preStress, setPreStress] = useState(5);
  const [preRestless, setPreRestless] = useState(5);
  const [preCalm, setPreCalm] = useState(5);
  const [postStress, setPostStress] = useState(5);
  const [postRestless, setPostRestless] = useState(5);
  const [postCalm, setPostCalm] = useState(5);
  const [reflection, setReflection] = useState('');

  // Active breathing state
  const [isPaused, setIsPaused] = useState(false);
  const [breathPhase, setBreathPhase] = useState('inhale'); // inhale | exhale | free
  const [phaseCountdown, setPhaseCountdown] = useState(4);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [stoppedEarly, setStoppedEarly] = useState(false);
  const [reportData, setReportData] = useState(null);

  const phaseTimerRef = useRef(null);
  const elapsedRef = useRef(0);
  const t = BB_TEXT[lang] || BB_TEXT.en;
  const isDev = lang !== 'en';
  const effectiveFree = mode === 'free' || skipTimer;

  // Cleanup audio on unmount
  useEffect(() => () => stopNatureAmbience(), []);

  useEffect(() => {
    if (soundOn && phase === 'active' && !isPaused) {
      startNatureAmbience();
    } else {
      stopNatureAmbience();
    }
  }, [soundOn, phase, isPaused]);

  const selectMode = (mKey) => {
    setMode(mKey);
    const m = BB_TEXT.en.modes[mKey];
    setInhaleSec(m.inhaleSec || 4);
    setExhaleSec(m.exhaleSec || 5);
    setSkipTimer(mKey === 'free');
  };

  // Gentle breathing cycle loop (never forces holds!)
  useEffect(() => {
    if (phase !== 'active' || isPaused) return undefined;

    const elapsedId = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSec(elapsedRef.current);
    }, 1000);

    if (effectiveFree) {
      setBreathPhase('free');
      return () => window.clearInterval(elapsedId);
    }

    const tickId = window.setInterval(() => {
      setPhaseCountdown((prev) => {
        if (prev > 1) return prev - 1;
        setBreathPhase((bp) => {
          if (bp === 'inhale') {
            if (soundOn) playSoftBell(330);
            setPhaseCountdown(exhaleSec);
            return 'exhale';
          }
          if (soundOn) playSoftBell(396);
          setCyclesCompleted((c) => c + 1);
          setPhaseCountdown(inhaleSec);
          return 'inhale';
        });
        return prev;
      });
    }, 1000);

    phaseTimerRef.current = tickId;
    return () => {
      window.clearInterval(elapsedId);
      window.clearInterval(tickId);
    };
  }, [phase, isPaused, effectiveFree, inhaleSec, exhaleSec, soundOn]);

  const beginGarden = () => {
    elapsedRef.current = 0;
    setElapsedSec(0);
    setCyclesCompleted(0);
    setStoppedEarly(false);
    setIsPaused(false);
    setBreathPhase(effectiveFree ? 'free' : 'inhale');
    setPhaseCountdown(inhaleSec);
    setPhase('active');
    if (soundOn) {
      startNatureAmbience();
      playSoftBell(396);
    }
  };

  const stopToReflect = (wasEarly = false) => {
    stopNatureAmbience();
    setStoppedEarly(wasEarly);
    setPostStress(preStress);
    setPostRestless(preRestless);
    setPostCalm(preCalm);
    setPhase('post');
  };

  const finalizeReport = useCallback(() => {
    const durationSec = Math.max(1, elapsedRef.current);
    const payload = {
      userId: user?.id ?? 'guest',
      user: user ? { id: user.id ?? null, name: user.name ?? null } : null,
      gameId: BREATHE_CONFIG.gameId,
      gameName: t.title,
      gameTitle: 'Breathe & Bloom',
      category: BREATHE_CONFIG.category,
      language: lang,
      mode,
      usedTimer: !effectiveFree,
      inhaleSec: effectiveFree ? 0 : inhaleSec,
      exhaleSec: effectiveFree ? 0 : exhaleSec,
      durationSeconds: durationSec,
      timeTakenSeconds: durationSec,
      cyclesCompleted,
      stoppedEarly,
      before: { stress: preStress, restlessness: preRestless, calm: preCalm },
      after: { stress: postStress, restlessness: postRestless, calm: postCalm },
      reflection: reflection.trim(),
      score: Math.min(100, 60 + Math.min(40, cyclesCompleted * 10)),
      completedAt: new Date().toISOString(),
    };

    const nextHist = {
      ...history,
      preferredMode: mode,
      sessions: [payload, ...history.sessions].slice(0, 100),
    };
    setHistory(nextHist);
    saveHistory(user, nextHist);
    setReportData(payload);
    setPhase('report');
    if (typeof onComplete === 'function') onComplete(payload);
  }, [
    user, lang, mode, effectiveFree, inhaleSec, exhaleSec, cyclesCompleted,
    stoppedEarly, preStress, preRestless, preCalm, postStress, postRestless,
    postCalm, reflection, history, onComplete, t.title,
  ]);

  const toggleTransferDone = () => {
    const key = todayKey();
    const next = {
      ...history,
      transfers: { ...history.transfers, [key]: !history.transfers[key] },
    };
    setHistory(next);
    saveHistory(user, next);
  };

  const filteredStats = useMemo(() => {
    const cutoff = Date.now() - historyDays * 24 * 60 * 60 * 1000;
    const rows = history.sessions.filter((s) => new Date(s.completedAt).getTime() >= cutoff);
    const totalSec = rows.reduce((a, r) => a + (r.durationSeconds || 0), 0);
    const uniqueDays = new Set(rows.map((r) => r.completedAt.slice(0, 10))).size;
    return {
      sessions: rows.length,
      minutes: Math.round((totalSec / 60) * 10) / 10,
      days: uniqueDays,
      rows,
    };
  }, [history.sessions, historyDays]);

  const langBar = (
    <div className="bb-lang-bar" role="group" aria-label="Language">
      <Languages size={14} />
      {BREATHE_CONFIG.languages.map((l) => (
        <button
          key={l.id}
          type="button"
          className={`bb-lang-btn ${lang === l.id ? 'is-active' : ''}`}
          onClick={() => setLang(l.id)}
        >
          {l.nativeLabel}
        </button>
      ))}
    </div>
  );

  const historyDrawer = showHistory && (
    <div className="bb-modal-backdrop" role="dialog" aria-label={t.historyTitle}>
      <div className="bb-modal">
        <div className="bb-modal-head">
          <h3><Calendar size={18} /> {t.historyTitle}</h3>
          <button type="button" className="bb-ghost-btn" onClick={() => setShowHistory(false)}>
            {t.close}
          </button>
        </div>
        <div className="bb-range-tabs">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              type="button"
              className={`bb-pill-tab ${historyDays === d ? 'is-active' : ''}`}
              onClick={() => setHistoryDays(d)}
            >
              {t.daysLabel(d)}
            </button>
          ))}
        </div>
        <div className="bb-hist-grid">
          <div className="bb-hist-box"><span>{t.totalSessions}</span><strong>{filteredStats.sessions}</strong></div>
          <div className="bb-hist-box"><span>{t.totalMinutes}</span><strong>{filteredStats.minutes} {t.minUnit}</strong></div>
          <div className="bb-hist-box"><span>{t.weeklyConsistency}</span><strong>{filteredStats.days}</strong></div>
          <div className="bb-hist-box"><span>{t.preferredMode}</span><strong>{t.modes[history.preferredMode]?.name}</strong></div>
        </div>
        <p className="bb-soft-note">{t.noRewardNote}</p>
        {filteredStats.rows.length === 0 && <p className="bb-soft-note">{t.emptyHistory}</p>}
      </div>
    </div>
  );

  const rootCls = `bb-root ${isDev ? 'is-devanagari' : ''}`;

  /* Floating decorative petals */
  const petals = (
    <div className="bb-petals" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`bb-petal p-${i}`} />
      ))}
    </div>
  );

  /* INTRO */
  if (phase === 'intro') {
    return (
      <div className={rootCls} lang={lang}>
        {petals}
        <div className="bb-container">
          <div className="bb-card">
            <div className="bb-top-row">
              <span className="bb-brand"><Flower size={14} /> {t.brand}</span>
              <div className="bb-top-right">
                {langBar}
                {onBack && (
                  <button type="button" className="bb-ghost-btn" onClick={onBack}>
                    <ArrowLeft size={14} /> {t.backToMQ}
                  </button>
                )}
              </div>
            </div>

            <div className="bb-intro-hero">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                  <BrainyMascot variant="gardener" size={58} />
                  <h1 className="bb-title" style={{ margin: 0 }}>{t.title}</h1>
                </div>
                <p className="bb-subtitle">{t.subtitle}</p>
              </div>
              <CentralBreathFlower breathPhase="inhale" transitionSec={5} bloomProgress={0.75} />
            </div>

            <div className="bb-safety-note">
              <AlertCircle size={16} />
              <span>{t.safetyBanner}</span>
            </div>

            <h2 className="bb-label">{t.modesTitle}</h2>
            <div className="bb-mode-grid">
              {BREATHE_CONFIG.modes.map((mKey) => {
                const m = t.modes[mKey];
                return (
                  <button
                    key={mKey}
                    type="button"
                    className={`bb-mode-card ${mode === mKey ? 'is-active' : ''}`}
                    onClick={() => selectMode(mKey)}
                  >
                    <strong>{m.name}</strong>
                    <small>{m.short}</small>
                  </button>
                );
              })}
            </div>

            <div className="bb-mode-intro-box">
              <p>{t.modes[mode].intro}</p>
              {mode === 'rhythm' && (
                <div className="bb-timing-controls">
                  <label>
                    {t.inhaleLabel}: <strong>{inhaleSec}</strong>
                    <input
                      type="range" min="2" max="6" value={inhaleSec} disabled={skipTimer}
                      onChange={(e) => setInhaleSec(Number(e.target.value))}
                    />
                  </label>
                  <label>
                    {t.exhaleLabel}: <strong>{exhaleSec}</strong>
                    <input
                      type="range" min="3" max="8" value={exhaleSec} disabled={skipTimer}
                      onChange={(e) => setExhaleSec(Number(e.target.value))}
                    />
                  </label>
                  <label className="bb-check-inline">
                    <input
                      type="checkbox" checked={skipTimer}
                      onChange={(e) => setSkipTimer(e.target.checked)}
                    />
                    {t.skipTimer}
                  </label>
                </div>
              )}
            </div>

            <div className="bb-footer-row">
              <div className="bb-btn-group">
                <button type="button" className="bb-btn bb-btn-soft" onClick={() => setSoundOn((s) => !s)}>
                  {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
                  {soundOn ? t.soundOn : t.soundOff}
                </button>
                <button type="button" className="bb-btn bb-btn-soft" onClick={() => setShowHistory(true)}>
                  <Calendar size={15} /> {t.historyBtn}
                </button>
              </div>
              <button type="button" className="bb-btn bb-btn-primary" onClick={() => setPhase('pre')}>
                {t.startBtn} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
        {historyDrawer}
      </div>
    );
  }

  /* PRE-SESSION CHECK-IN */
  if (phase === 'pre') {
    return (
      <div className={rootCls} lang={lang}>
        {petals}
        <div className="bb-container bb-narrow">
          <div className="bb-card">
            <div className="bb-top-row">
              <button type="button" className="bb-ghost-btn" onClick={() => setPhase('intro')}>
                <ArrowLeft size={14} /> {t.back}
              </button>
              {langBar}
            </div>
            <h2 className="bb-section-title">{t.preTitle}</h2>
            <p className="bb-subtitle">{t.preDesc}</p>
            <div className="bb-sliders">
              <RatingSlider label={t.stressLabel} value={preStress} onChange={setPreStress} />
              <RatingSlider label={t.restlessLabel} value={preRestless} onChange={setPreRestless} />
              <RatingSlider label={t.calmLabel} value={preCalm} onChange={setPreCalm} />
            </div>
            <button type="button" className="bb-btn bb-btn-primary bb-full" onClick={beginGarden}>
              <Wind size={16} /> {t.beginGardenBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ACTIVE BREATHING GARDEN */
  if (phase === 'active') {
    const promptText = isPaused
      ? t.pausedNote
      : effectiveFree
      ? t.freePrompt
      : breathPhase === 'inhale'
      ? t.breatheIn
      : t.breatheOut;
    const dur = effectiveFree ? 4.5 : breathPhase === 'inhale' ? inhaleSec : exhaleSec;

    return (
      <div className={rootCls} lang={lang}>
        {petals}
        <div className="bb-container bb-narrow">
          <div className="bb-card bb-active-card">
            <div className="bb-top-row">
              <span className="bb-brand">{t.modes[mode].name}</span>
              <div className="bb-top-right">
                {langBar}
                <button
                  type="button" className="bb-icon-btn"
                  onClick={() => setSoundOn((s) => !s)}
                  aria-label={soundOn ? t.soundOff : t.soundOn}
                >
                  {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
              </div>
            </div>

            <div className="bb-active-flower">
              <CentralBreathFlower
                breathPhase={isPaused ? 'rest' : breathPhase === 'free' ? 'inhale' : breathPhase}
                transitionSec={dur}
                bloomProgress={Math.min(1, 0.35 + cyclesCompleted * 0.14)}
              />
            </div>

            <div className="bb-cue-box" aria-live="polite">
              <p className="bb-cue-text">{promptText}</p>
              {!effectiveFree && !isPaused && (
                <span className="bb-count">{phaseCountdown}{t.secUnit}</span>
              )}
              <div className="bb-active-meta">
                <span>{cyclesCompleted} {t.cyclesDone}</span>
                <span>·</span>
                <span>{Math.floor(elapsedSec / 60)}:{(elapsedSec % 60).toString().padStart(2, '0')}</span>
              </div>
            </div>

            {effectiveFree && (
              <button
                type="button"
                className="bb-btn bb-btn-soft"
                onClick={() => setCyclesCompleted((c) => c + 1)}
              >
                <Flower size={15} /> {t.tapCycleBtn}
              </button>
            )}

            <div className="bb-controls-row">
              <button type="button" className="bb-btn bb-btn-soft" onClick={() => setIsPaused((p) => !p)}>
                {isPaused ? <Play size={15} /> : <Pause size={15} />}
                {isPaused ? t.resume : t.pause}
              </button>
              <button type="button" className="bb-btn bb-btn-soft" onClick={beginGarden}>
                <RotateCcw size={15} /> {t.restart}
              </button>
              <button type="button" className="bb-btn bb-btn-primary" onClick={() => stopToReflect(elapsedSec < 12)}>
                <Square size={14} /> {t.stop}
              </button>
            </div>

            <p className="bb-safety-mini">{t.safetyBanner}</p>
          </div>
        </div>
      </div>
    );
  }

  /* POST-SESSION CHECK-IN */
  if (phase === 'post') {
    return (
      <div className={rootCls} lang={lang}>
        {petals}
        <div className="bb-container bb-narrow">
          <div className="bb-card">
            <div className="bb-top-row">
              <span className="bb-brand">{t.title}</span>
              {langBar}
            </div>
            <h2 className="bb-section-title">{t.postTitle}</h2>
            <p className="bb-subtitle">{t.postDesc}</p>
            {stoppedEarly && <p className="bb-soft-note">{t.earlyStopNote}</p>}
            <div className="bb-sliders">
              <RatingSlider label={t.stressLabel} value={postStress} onChange={setPostStress} />
              <RatingSlider label={t.restlessLabel} value={postRestless} onChange={setPostRestless} />
              <RatingSlider label={t.calmLabel} value={postCalm} onChange={setPostCalm} />
            </div>
            <label className="bb-reflect-label">
              {t.reflectionLabel}
              <textarea
                rows="3"
                className="bb-textarea"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder={t.reflectionPlaceholder}
              />
            </label>
            <button type="button" className="bb-btn bb-btn-primary bb-full" onClick={finalizeReport}>
              {t.viewSummaryBtn} <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* REPORT */
  const transferDone = Boolean(history.transfers[todayKey()]);
  const compareRows = [
    { label: t.stressLabel, b: reportData.before.stress, a: reportData.after.stress, color: '#e6a8b2' },
    { label: t.restlessLabel, b: reportData.before.restlessness, a: reportData.after.restlessness, color: '#b7a9df' },
    { label: t.calmLabel, b: reportData.before.calm, a: reportData.after.calm, color: '#7db49a' },
  ];

  return (
    <div className={rootCls} lang={lang}>
      {petals}
      <div className="bb-container bb-narrow">
        <div className="bb-card">
          <div className="bb-top-row">
            <span className="bb-brand"><Flower size={14} /> {t.reportTitle}</span>
            {langBar}
          </div>

          <div className="bb-report-stats">
            <div className="bb-hist-box"><span>{t.durationLabel}</span><strong>{reportData.durationSeconds}{t.secUnit}</strong></div>
            <div className="bb-hist-box"><span>{t.cyclesCompletedLabel}</span><strong>{reportData.cyclesCompleted}</strong></div>
          </div>

          <h3 className="bb-label">{t.beforeAfterTitle}</h3>
          <div className="bb-chart">
            {compareRows.map((row) => (
              <div key={row.label} className="bb-chart-row">
                <div className="bb-chart-top">
                  <span>{row.label}</span>
                  <strong>{row.b} → {row.a}</strong>
                </div>
                <div className="bb-bar-pair">
                  <div className="bb-bar-wrap"><span className="bb-bar-tag">{t.before}</span><div className="bb-bar is-before" style={{ width: `${row.b * 10}%` }} /></div>
                  <div className="bb-bar-wrap"><span className="bb-bar-tag">{t.after}</span><div className="bb-bar" style={{ width: `${row.a * 10}%`, background: row.color }} /></div>
                </div>
              </div>
            ))}
          </div>

          {reportData.reflection && (
            <div className="bb-reflection-card">
              <strong>{t.yourReflection}:</strong>
              <p>{reportData.reflection}</p>
            </div>
          )}

          <div className="bb-transfer-box">
            <div>
              <strong><HeartHandshake size={15} /> {t.transferTitle}</strong>
              <p>{t.transferText}</p>
            </div>
            <button
              type="button"
              className={`bb-btn bb-btn-sm ${transferDone ? 'bb-btn-primary' : 'bb-btn-soft'}`}
              onClick={toggleTransferDone}
            >
              {transferDone && <Check size={14} />}
              {transferDone ? t.markedDone : t.markDone}
            </button>
          </div>

          <p className="bb-soft-note">{t.honestNote}</p>

          <div className="bb-footer-row">
            <button type="button" className="bb-btn bb-btn-soft" onClick={() => setShowHistory(true)}>
              <Calendar size={15} /> {t.historyBtn}
            </button>
            <div className="bb-btn-group">
              <button type="button" className="bb-btn bb-btn-soft" onClick={() => setPhase('intro')}>
                {t.changeMode}
              </button>
              <button type="button" className="bb-btn bb-btn-primary" onClick={beginGarden}>
                {t.practiceAgain}
              </button>
            </div>
          </div>
        </div>
      </div>
      {historyDrawer}
    </div>
  );
}
