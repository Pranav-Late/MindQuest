import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Calculator,
  Play,
  Pause,
  RotateCcw,
  Check,
  X,
  Clock,
  Flame,
  BookOpen,
  ArrowRight,
  Award,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import {
  MATH_METEOR_CONFIG,
  PRACTICE_BANKS,
  getQuestionBank,
  loadPerformanceStats,
  recordPerformanceResult,
  computeDeltas,
} from './mathMeteorQuestions';
import './MathMeteor.css';

const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'];

function renderEquation(prompt) {
  const tokens = prompt.split('?');
  if (tokens.length === 1) return prompt;
  return tokens.map((part, idx) => (
    <React.Fragment key={idx}>
      {part}
      {idx < tokens.length - 1 && (
        <span className="mm-equation-slot" aria-label="missing value">
          ?
        </span>
      )}
    </React.Fragment>
  ));
}

function formatSeconds(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '0.0s';
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatDelta(val, suffix = '', invertGood = false) {
  if (val === 0) return { text: `0${suffix}`, cls: 'is-flat', Icon: Minus };
  const isPositive = val > 0;
  const isGood = invertGood ? !isPositive : isPositive;
  const prefix = isPositive ? '+' : '';
  return {
    text: `${prefix}${val}${suffix}`,
    cls: isGood ? 'is-up' : 'is-down',
    Icon: isPositive ? TrendingUp : TrendingDown,
  };
}

/**
 * Math Meteor — MindQuest Cognitive Arithmetic Component
 *
 * Props:
 * - user: { id?, name?, email? } current signed-in user from host app
 * - onComplete: (result) => void called once when a timed session finishes
 * - initialDifficulty?: 'easy' | 'medium' | 'hard'
 */
export default function MathMeteor({
  user = null,
  onComplete = null,
  initialDifficulty = 'easy',
}) {
  const safeInitialDiff = MATH_METEOR_CONFIG.difficulties[initialDifficulty]
    ? initialDifficulty
    : 'easy';

  const [phase, setPhase] = useState('intro'); // 'intro' | 'tutorial' | 'playing' | 'report'
  const [difficulty, setDifficulty] = useState(safeInitialDiff);
  const [isPaused, setIsPaused] = useState(false);

  // Saved performance stats per difficulty for the current user
  const [savedStats, setSavedStats] = useState(() =>
    loadPerformanceStats(user, safeInitialDiff)
  );

  // Session bank & state
  const [sessionType, setSessionType] = useState('baseline');
  const [questions, setQuestions] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState(null); // { selected, correctAnswer, isCorrect, explanation }
  const [timeRemainingMs, setTimeRemainingMs] = useState(
    MATH_METEOR_CONFIG.durationSeconds * 1000
  );

  // Live metrics
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [responseTimes, setResponseTimes] = useState([]);
  const [categoryStats, setCategoryStats] = useState({});
  const [reportData, setReportData] = useState(null);

  // Tutorial state
  const [tutorialIndex, setTutorialIndex] = useState(0);
  const [tutorialFeedback, setTutorialFeedback] = useState(null);
  const [tutorialComplete, setTutorialComplete] = useState(false);

  // Refs for accurate timer & pause handling without stale closures
  const lastTickRef = useRef(null);
  const questionStartRef = useRef(null);
  const questionElapsedRef = useRef(0);
  const advanceTimeoutRef = useRef(null);
  const finishedRef = useRef(false);
  const metricsRef = useRef({});

  metricsRef.current = {
    score,
    correct,
    incorrect,
    bestStreak,
    responseTimes,
    categoryStats,
    sessionType,
    difficulty,
  };

  // Reload saved stats when user or difficulty changes on intro screen
  useEffect(() => {
    setSavedStats(loadPerformanceStats(user, difficulty));
  }, [user, difficulty]);

  const clearAdvanceTimeout = useCallback(() => {
    if (advanceTimeoutRef.current) {
      window.clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAdvanceTimeout();
  }, [clearAdvanceTimeout]);

  const finishSession = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearAdvanceTimeout();
    setIsPaused(false);

    const m = metricsRef.current;
    const attempted = m.correct + m.incorrect;
    const accuracy = attempted > 0 ? Math.round((m.correct / attempted) * 100) : 0;
    const avgResponseTimeMs =
      m.responseTimes.length > 0
        ? Math.round(
            m.responseTimes.reduce((sum, t) => sum + t, 0) / m.responseTimes.length
          )
        : 0;

    const sessionResult = {
      gameId: MATH_METEOR_CONFIG.gameId,
      gameTitle: MATH_METEOR_CONFIG.title,
      user: user ? { id: user.id ?? null, name: user.name ?? null } : null,
      difficulty: m.difficulty,
      sessionType: m.sessionType,
      score: m.score,
      correct: m.correct,
      incorrect: m.incorrect,
      attempted,
      accuracy,
      avgResponseTimeMs,
      bestStreak: m.bestStreak,
      durationSeconds: MATH_METEOR_CONFIG.durationSeconds,
      categoryBreakdown: m.categoryStats,
      completedAt: new Date().toISOString(),
    };

    const updatedStats = recordPerformanceResult(user, m.difficulty, sessionResult);
    setSavedStats(updatedStats);

    const payload = {
      ...sessionResult,
      attempts: updatedStats.attempts,
      highestScore: updatedStats.highestScore,
      baseline: updatedStats.baseline,
      latest: updatedStats.latest,
      deltas:
        updatedStats.attempts >= 2
          ? computeDeltas(updatedStats.baseline, updatedStats.latest)
          : null,
    };

    setReportData(payload);
    setPhase('report');

    if (typeof onComplete === 'function') {
      onComplete(payload);
    }
  }, [user, onComplete, clearAdvanceTimeout]);

  const startSession = useCallback(
    (targetDiff = difficulty) => {
      clearAdvanceTimeout();
      const existing = loadPerformanceStats(user, targetDiff);
      const isBaseline = !existing || existing.attempts === 0;
      const attemptIndex = existing?.attempts || 0;
      const bank = getQuestionBank(targetDiff, isBaseline, attemptIndex);

      finishedRef.current = false;
      setSavedStats(existing);
      setSessionType(isBaseline ? 'baseline' : 'followup');
      setQuestions(bank);
      setQuestionIndex(0);
      setFeedback(null);
      setIsPaused(false);
      setTimeRemainingMs(MATH_METEOR_CONFIG.durationSeconds * 1000);
      setScore(0);
      setCorrect(0);
      setIncorrect(0);
      setStreak(0);
      setBestStreak(0);
      setResponseTimes([]);
      setCategoryStats({});
      setReportData(null);

      const now = Date.now();
      lastTickRef.current = now;
      questionStartRef.current = now;
      questionElapsedRef.current = 0;

      setPhase('playing');
    },
    [difficulty, user, clearAdvanceTimeout]
  );

  const startTutorial = useCallback(() => {
    clearAdvanceTimeout();
    setTutorialIndex(0);
    setTutorialFeedback(null);
    setTutorialComplete(false);
    setPhase('tutorial');
  }, [clearAdvanceTimeout]);

  // Accurate countdown timer respecting pause state
  useEffect(() => {
    if (phase !== 'playing' || isPaused) return undefined;
    lastTickRef.current = Date.now();

    const intervalId = window.setInterval(() => {
      const now = Date.now();
      const delta = now - (lastTickRef.current || now);
      lastTickRef.current = now;

      setTimeRemainingMs((prev) => {
        const next = Math.max(0, prev - delta);
        if (next === 0) {
          window.clearInterval(intervalId);
          // Finish cleanly outside state updater
          window.setTimeout(() => finishSession(), 0);
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [phase, isPaused, finishSession]);

  const togglePause = useCallback(() => {
    if (phase !== 'playing') return;
    setIsPaused((prev) => {
      const now = Date.now();
      if (!prev) {
        // Pausing: bank elapsed response time for the active question
        if (questionStartRef.current !== null && !feedback) {
          questionElapsedRef.current += now - questionStartRef.current;
          questionStartRef.current = null;
        }
        clearAdvanceTimeout();
      } else {
        // Resuming
        lastTickRef.current = now;
        if (!feedback) {
          questionStartRef.current = now;
        }
      }
      return !prev;
    });
  }, [phase, feedback, clearAdvanceTimeout]);

  // If paused while feedback is showing, advance once resumed
  useEffect(() => {
    if (phase === 'playing' && !isPaused && feedback && !advanceTimeoutRef.current) {
      const delay = feedback.isCorrect
        ? MATH_METEOR_CONFIG.correctDelayMs
        : MATH_METEOR_CONFIG.incorrectDelayMs;
      advanceTimeoutRef.current = window.setTimeout(() => {
        advanceTimeoutRef.current = null;
        if (finishedRef.current) return;
        setFeedback(null);
        setQuestionIndex((idx) => idx + 1);
        questionElapsedRef.current = 0;
        questionStartRef.current = Date.now();
      }, delay);
    }
  }, [phase, isPaused, feedback]);

  const currentQuestion = useMemo(() => {
    if (questions.length === 0) return null;
    return questions[questionIndex % questions.length];
  }, [questions, questionIndex]);

  const handleAnswer = useCallback(
    (option) => {
      if (phase !== 'playing' || isPaused || feedback || !currentQuestion) return;

      const now = Date.now();
      const elapsed =
        questionElapsedRef.current +
        (questionStartRef.current !== null ? now - questionStartRef.current : 0);
      questionStartRef.current = null;

      const isCorrect = option === currentQuestion.answer;
      setFeedback({
        selected: option,
        correctAnswer: currentQuestion.answer,
        isCorrect,
        explanation: currentQuestion.explanation,
      });

      setResponseTimes((prev) => [...prev, Math.max(80, elapsed)]);
      setCategoryStats((prev) => {
        const key = currentQuestion.type;
        const curr = prev[key] || { correct: 0, total: 0 };
        return {
          ...prev,
          [key]: {
            correct: curr.correct + (isCorrect ? 1 : 0),
            total: curr.total + 1,
          },
        };
      });

      if (isCorrect) {
        setScore((s) => s + MATH_METEOR_CONFIG.pointsPerCorrect);
        setCorrect((c) => c + 1);
        setStreak((st) => {
          const next = st + 1;
          setBestStreak((b) => Math.max(b, next));
          return next;
        });
      } else {
        setIncorrect((w) => w + 1);
        setStreak(0);
      }
    },
    [phase, isPaused, feedback, currentQuestion]
  );

  // Tutorial answer handler
  const tutorialItems = PRACTICE_BANKS[difficulty] || PRACTICE_BANKS.easy;
  const activeTutorialItem = tutorialItems[tutorialIndex];

  const handleTutorialAnswer = (option) => {
    if (tutorialFeedback || !activeTutorialItem) return;
    const isCorrect = option === activeTutorialItem.answer;
    setTutorialFeedback({
      selected: option,
      correctAnswer: activeTutorialItem.answer,
      isCorrect,
      explanation: activeTutorialItem.explanation,
    });
  };

  const advanceTutorial = () => {
    setTutorialFeedback(null);
    if (tutorialIndex + 1 >= tutorialItems.length) {
      setTutorialComplete(true);
    } else {
      setTutorialIndex((i) => i + 1);
    }
  };

  // Keyboard shortcuts (1-4 to answer, Space/P to pause)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (phase === 'playing') {
        if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          togglePause();
          return;
        }
        if (isPaused || feedback || !currentQuestion) return;
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx !== -1 && currentQuestion.options[idx] !== undefined) {
          e.preventDefault();
          handleAnswer(currentQuestion.options[idx]);
        }
      } else if (phase === 'tutorial' && !tutorialComplete && !tutorialFeedback) {
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx !== -1 && activeTutorialItem?.options[idx] !== undefined) {
          e.preventDefault();
          handleTutorialAnswer(activeTutorialItem.options[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const attempted = correct + incorrect;
  const liveAccuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const secondsLeft = Math.ceil(timeRemainingMs / 1000);
  const progressPct = Math.max(
    0,
    Math.min(100, (timeRemainingMs / (MATH_METEOR_CONFIG.durationSeconds * 1000)) * 100)
  );
  const isLowTime = secondsLeft <= 10;
  const diffInfo = MATH_METEOR_CONFIG.difficulties[difficulty];

  // -----------------------
  // RENDER: INTRO
  // -----------------------
  if (phase === 'intro') {
    const nextIsBaseline = !savedStats || savedStats.attempts === 0;
    return (
      <div className="mm-root">
        <div className="mm-container">
          <div className="mm-card">
            <div className="mm-eyebrow-row">
              <span className="mm-badge">
                <Calculator size={13} />
                Quantitative Fluency
              </span>
              <span
                className={`mm-badge ${nextIsBaseline ? 'mm-badge-amber' : 'mm-badge-neutral'}`}
              >
                {nextIsBaseline
                  ? 'Baseline Assessment'
                  : `Follow-up · Attempt ${(savedStats?.attempts || 0) + 1}`}
              </span>
            </div>

            <div className="mm-title-row">
              <div className="mm-icon-mark" aria-hidden="true">
                <Calculator size={22} strokeWidth={2.1} />
              </div>
              <h1 className="mm-title">Math Meteor</h1>
            </div>

            <p className="mm-subtitle">
              Sharpen mental arithmetic, order-of-operations tracking, and numerical
              reasoning. Solve each expression by selecting the matching answer tile or
              missing operator before time runs out.
            </p>

            <div className="mm-rule-strip">
              <div className="mm-rule-item">
                <div className="mm-rule-value">60s</div>
                <div className="mm-rule-label">Session timer</div>
              </div>
              <div className="mm-rule-item">
                <div className="mm-rule-value">+10</div>
                <div className="mm-rule-label">Per correct</div>
              </div>
              <div className="mm-rule-item">
                <div className="mm-rule-value">4</div>
                <div className="mm-rule-label">Answer tiles</div>
              </div>
            </div>

            <p className="mm-section-label">Choose Difficulty</p>
            <div className="mm-diff-grid" role="radiogroup" aria-label="Difficulty level">
              {DIFFICULTY_ORDER.map((id) => {
                const info = MATH_METEOR_CONFIG.difficulties[id];
                const selected = difficulty === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`mm-diff-card ${selected ? 'is-selected' : ''}`}
                    onClick={() => setDifficulty(id)}
                  >
                    <div>
                      <div className="mm-diff-title">{info.label}</div>
                      <div className="mm-diff-sub">{info.description}</div>
                    </div>
                    <span className="mm-diff-meta">{info.focusTag}</span>
                  </button>
                );
              })}
            </div>

            {savedStats && savedStats.attempts > 0 && (
              <div className="mm-saved-strip">
                <span>
                  Attempts: <strong>{savedStats.attempts}</strong>
                </span>
                <span>
                  Best Score: <strong>{savedStats.highestScore}</strong>
                </span>
                <span>
                  Latest Accuracy: <strong>{savedStats.latest?.accuracy ?? 0}%</strong>
                </span>
              </div>
            )}

            <div className="mm-btn-row">
              <button
                type="button"
                className="mm-btn mm-btn-secondary"
                onClick={startTutorial}
              >
                <BookOpen size={17} />
                Practice Round
              </button>
              <button
                type="button"
                className="mm-btn mm-btn-primary"
                onClick={() => startSession(difficulty)}
              >
                <Play size={17} />
                Start Session
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -----------------------
  // RENDER: TUTORIAL
  // -----------------------
  if (phase === 'tutorial') {
    return (
      <div className="mm-root">
        <div className="mm-container">
          <div className="mm-card mm-hud-card">
            <div className="mm-hud-top" style={{ marginBottom: 0 }}>
              <span className="mm-badge">
                <BookOpen size={13} />
                Practice Round · {diffInfo.label}
              </span>
              <button
                type="button"
                className="mm-btn mm-btn-ghost"
                onClick={() => startSession(difficulty)}
              >
                Skip to Session
              </button>
            </div>
          </div>

          <div className="mm-card mm-stage-card">
            {tutorialComplete ? (
              <div style={{ padding: '24px 8px' }}>
                <div className="mm-icon-mark" style={{ margin: '0 auto 14px' }}>
                  <Check size={24} />
                </div>
                <h2 className="mm-title" style={{ fontSize: 22, marginBottom: 8 }}>
                  Ready to begin
                </h2>
                <p className="mm-subtitle" style={{ maxWidth: 420, margin: '0 auto 22px' }}>
                  You have 60 seconds to solve as many problems accurately as possible.
                  Incorrect answers briefly display the solution so you can adjust quickly.
                </p>
                <div className="mm-btn-row">
                  <button
                    type="button"
                    className="mm-btn mm-btn-secondary"
                    onClick={() => setPhase('intro')}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    className="mm-btn mm-btn-primary"
                    onClick={() => startSession(difficulty)}
                  >
                    <Play size={17} />
                    Start Timed Session
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mm-stage-meta">
                  <span className="mm-badge mm-badge-neutral">
                    {activeTutorialItem.type}
                  </span>
                  <span className="mm-badge mm-badge-neutral">
                    Example {tutorialIndex + 1} of {tutorialItems.length}
                  </span>
                </div>

                <div className="mm-question-wrap">
                  <div className="mm-equation">
                    {renderEquation(activeTutorialItem.prompt)}
                  </div>
                  <div className="mm-tutorial-tip">
                    Untimed practice — tap one of the four tiles below
                    {activeTutorialItem.isOperator
                      ? ' to select the operator that makes the statement true.'
                      : ' to match the value of the expression.'}
                  </div>
                </div>

                <div className="mm-options-grid">
                  {activeTutorialItem.options.map((opt, idx) => {
                    let cls = 'mm-option-tile';
                    if (tutorialFeedback) {
                      if (opt === tutorialFeedback.correctAnswer) cls += ' is-correct';
                      else if (opt === tutorialFeedback.selected) cls += ' is-incorrect';
                      else cls += ' is-dimmed';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={cls}
                        disabled={Boolean(tutorialFeedback)}
                        onClick={() => handleTutorialAnswer(opt)}
                      >
                        <span className="mm-option-key">{idx + 1}</span>
                        {opt}
                      </button>
                    );
                  })}
                </div>

                <div
                  className={`mm-feedback-bar ${
                    tutorialFeedback
                      ? `is-visible ${tutorialFeedback.isCorrect ? 'is-correct' : 'is-incorrect'}`
                      : ''
                  }`}
                >
                  {tutorialFeedback && (
                    <>
                      {tutorialFeedback.isCorrect ? <Check size={16} /> : <X size={16} />}
                      <span>
                        {tutorialFeedback.isCorrect
                          ? `Correct — ${tutorialFeedback.explanation}`
                          : `Solution: ${tutorialFeedback.explanation}`}
                      </span>
                    </>
                  )}
                </div>

                {tutorialFeedback && (
                  <div className="mm-btn-row" style={{ marginTop: 14 }}>
                    <button
                      type="button"
                      className="mm-btn mm-btn-primary"
                      onClick={advanceTutorial}
                    >
                      {tutorialIndex + 1 >= tutorialItems.length
                        ? 'Finish Practice'
                        : 'Next Example'}
                      <ArrowRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // -----------------------
  // RENDER: PLAYING
  // -----------------------
  if (phase === 'playing' && currentQuestion) {
    return (
      <div className="mm-root">
        <div className="mm-container">
          <div className="mm-card mm-hud-card">
            <div className="mm-hud-top">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="mm-badge">{diffInfo.label}</span>
                <span className="mm-badge mm-badge-neutral">
                  Q{questionIndex + 1}
                </span>
              </div>

              <div className={`mm-timer-pill ${isLowTime ? 'is-low' : ''}`} aria-live="polite">
                <Clock size={15} />
                <span>{secondsLeft}s</span>
              </div>

              <div className="mm-hud-actions">
                <button
                  type="button"
                  className="mm-icon-btn"
                  onClick={togglePause}
                  aria-label={isPaused ? 'Resume game' : 'Pause game'}
                  title={isPaused ? 'Resume (P)' : 'Pause (P)'}
                >
                  {isPaused ? <Play size={16} /> : <Pause size={16} />}
                </button>
                <button
                  type="button"
                  className="mm-icon-btn"
                  onClick={() => startSession(difficulty)}
                  aria-label="Restart session"
                  title="Restart"
                >
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>

            <div className="mm-progress-track" role="progressbar" aria-valuenow={secondsLeft} aria-valuemin={0} aria-valuemax={60}>
              <div
                className={`mm-progress-fill ${isLowTime ? 'is-low' : ''}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mm-stats-bar">
              <div className="mm-stat-cell">
                <div className="mm-stat-val">{score}</div>
                <div className="mm-stat-lbl">Score</div>
              </div>
              <div className="mm-stat-cell">
                <div className="mm-stat-val is-correct">{correct}</div>
                <div className="mm-stat-lbl">Correct</div>
              </div>
              <div className="mm-stat-cell">
                <div className="mm-stat-val is-wrong">{incorrect}</div>
                <div className="mm-stat-lbl">Incorrect</div>
              </div>
              <div className="mm-stat-cell">
                <div className="mm-stat-val">{liveAccuracy}%</div>
                <div className="mm-stat-lbl">Accuracy</div>
              </div>
            </div>
          </div>

          <div className="mm-card mm-stage-card">
            {isPaused && (
              <div className="mm-pause-overlay" role="dialog" aria-label="Session paused">
                <h2 className="mm-pause-title">Session Paused</h2>
                <p className="mm-pause-text">
                  The timer is frozen while paused. Ready to continue?
                </p>
                <div className="mm-btn-row" style={{ width: '100%', maxWidth: 320 }}>
                  <button
                    type="button"
                    className="mm-btn mm-btn-secondary"
                    onClick={() => setPhase('intro')}
                  >
                    Exit
                  </button>
                  <button
                    type="button"
                    className="mm-btn mm-btn-primary"
                    onClick={togglePause}
                  >
                    <Play size={16} />
                    Resume
                  </button>
                </div>
              </div>
            )}

            <div className="mm-stage-meta">
              <span className="mm-badge mm-badge-neutral">{currentQuestion.type}</span>
              <span className={`mm-streak-pill ${streak >= 3 ? 'is-active' : ''}`}>
                <Flame size={13} />
                Streak: {streak}
              </span>
            </div>

            <div className="mm-question-wrap">
              <div className="mm-equation">
                {renderEquation(currentQuestion.prompt)}
              </div>
            </div>

            <div className="mm-options-grid">
              {currentQuestion.options.map((opt, idx) => {
                let cls = 'mm-option-tile';
                if (feedback) {
                  if (opt === feedback.correctAnswer) cls += ' is-correct';
                  else if (opt === feedback.selected) cls += ' is-incorrect';
                  else cls += ' is-dimmed';
                }
                return (
                  <button
                    key={`${currentQuestion.id}-${opt}`}
                    type="button"
                    className={cls}
                    disabled={Boolean(feedback) || isPaused}
                    onClick={() => handleAnswer(opt)}
                  >
                    <span className="mm-option-key">{idx + 1}</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            <div
              className={`mm-feedback-bar ${
                feedback
                  ? `is-visible ${feedback.isCorrect ? 'is-correct' : 'is-incorrect'}`
                  : ''
              }`}
              aria-live="polite"
            >
              {feedback && (
                <>
                  {feedback.isCorrect ? <Check size={16} /> : <X size={16} />}
                  <span>
                    {feedback.isCorrect
                      ? '+10 points · Correct'
                      : `Correct answer: ${feedback.correctAnswer} — ${feedback.explanation}`}
                  </span>
                </>
              )}
            </div>

            <div className="mm-keyboard-hint">
              Tip: Press keys 1–4 to answer or P to pause
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -----------------------
  // RENDER: FINAL REPORT
  // -----------------------
  if (phase === 'report' && reportData) {
    const scoreDelta = reportData.deltas
      ? formatDelta(reportData.deltas.scoreDelta, ' pts')
      : null;
    const accDelta = reportData.deltas
      ? formatDelta(reportData.deltas.accuracyDelta, '%')
      : null;
    const rtDeltaSec = reportData.deltas
      ? Number((reportData.deltas.responseTimeDeltaMs / 1000).toFixed(1))
      : 0;
    const rtDelta = reportData.deltas
      ? formatDelta(rtDeltaSec, 's', true)
      : null;

    const categoryEntries = Object.entries(reportData.categoryBreakdown || {});

    return (
      <div className="mm-root">
        <div className="mm-container">
          <div className="mm-card">
            <div className="mm-eyebrow-row">
              <span className="mm-badge">
                <Award size={13} />
                Performance Report
              </span>
              <span className="mm-badge mm-badge-neutral">
                {diffInfo.label} ·{' '}
                {reportData.sessionType === 'baseline'
                  ? 'Baseline'
                  : `Attempt ${reportData.attempts}`}
              </span>
            </div>

            <h1 className="mm-title">Session Complete</h1>
            <p className="mm-subtitle">
              {user?.name ? `${user.name}, here` : 'Here'} is your summary for this 60-second
              Math Meteor session.
            </p>

            <div className="mm-report-score-hero">
              <div>
                <div className="mm-hero-num">{reportData.score}</div>
                <div className="mm-hero-caption">
                  Total score ({reportData.correct} × 10 pts)
                </div>
              </div>
              <div className="mm-hero-best">
                Highest score
                <strong>{reportData.highestScore}</strong>
              </div>
            </div>

            <div className="mm-metrics-grid">
              <div className="mm-metric-box">
                <div className="mm-metric-num">{reportData.accuracy}%</div>
                <div className="mm-metric-label">Accuracy</div>
              </div>
              <div className="mm-metric-box">
                <div className="mm-metric-num">
                  {formatSeconds(reportData.avgResponseTimeMs)}
                </div>
                <div className="mm-metric-label">Avg. Response</div>
              </div>
              <div className="mm-metric-box">
                <div className="mm-metric-num">{reportData.bestStreak}</div>
                <div className="mm-metric-label">Best Streak</div>
              </div>
              <div className="mm-metric-box">
                <div className="mm-metric-num" style={{ color: 'var(--mm-success)' }}>
                  {reportData.correct}
                </div>
                <div className="mm-metric-label">Correct</div>
              </div>
              <div className="mm-metric-box">
                <div className="mm-metric-num" style={{ color: 'var(--mm-error)' }}>
                  {reportData.incorrect}
                </div>
                <div className="mm-metric-label">Incorrect</div>
              </div>
              <div className="mm-metric-box">
                <div className="mm-metric-num">{reportData.attempts}</div>
                <div className="mm-metric-label">Total Attempts</div>
              </div>
            </div>

            {reportData.deltas && (
              <div className="mm-compare-box">
                <p className="mm-section-label" style={{ marginBottom: 2 }}>
                  Change vs. Baseline ({diffInfo.label})
                </p>
                <div style={{ fontSize: 12, color: 'var(--mm-ink-muted)' }}>
                  Baseline used an equivalent set of distinct problems (Score:{' '}
                  {reportData.baseline.score}, Accuracy: {reportData.baseline.accuracy}%,
                  Avg: {formatSeconds(reportData.baseline.avgResponseTimeMs)}).
                </div>
                <div className="mm-compare-grid">
                  <div className="mm-compare-item">
                    <div style={{ fontSize: 11, color: 'var(--mm-ink-muted)' }}>Score</div>
                    <div className={`mm-delta ${scoreDelta.cls}`}>
                      {scoreDelta.text}
                    </div>
                  </div>
                  <div className="mm-compare-item">
                    <div style={{ fontSize: 11, color: 'var(--mm-ink-muted)' }}>Accuracy</div>
                    <div className={`mm-delta ${accDelta.cls}`}>{accDelta.text}</div>
                  </div>
                  <div className="mm-compare-item">
                    <div style={{ fontSize: 11, color: 'var(--mm-ink-muted)' }}>
                      Response Time
                    </div>
                    <div className={`mm-delta ${rtDelta.cls}`}>{rtDelta.text}</div>
                  </div>
                </div>
              </div>
            )}

            {categoryEntries.length > 0 && (
              <>
                <p className="mm-section-label">Accuracy by Skill Type</p>
                <div className="mm-breakdown-list">
                  {categoryEntries.map(([label, stat]) => {
                    const pct =
                      stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
                    return (
                      <div key={label} className="mm-breakdown-row">
                        <span style={{ fontWeight: 600, color: 'var(--mm-ink)' }}>
                          {label}
                        </span>
                        <div className="mm-breakdown-bar-wrap">
                          <div className="mm-breakdown-bar" style={{ width: `${pct}%` }} />
                        </div>
                        <span style={{ color: 'var(--mm-ink-secondary)', minWidth: 68, textAlign: 'right' }}>
                          {stat.correct}/{stat.total} ({pct}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            <div className="mm-btn-row">
              <button
                type="button"
                className="mm-btn mm-btn-secondary"
                onClick={() => setPhase('intro')}
              >
                Change Difficulty
              </button>
              <button
                type="button"
                className="mm-btn mm-btn-primary"
                onClick={() => startSession(difficulty)}
              >
                <RotateCcw size={16} />
                Play Again
              </button>
            </div>

            <p className="mm-disclaimer">
              Performance reflects practice on this arithmetic exercise and does not
              directly measure general intelligence.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
