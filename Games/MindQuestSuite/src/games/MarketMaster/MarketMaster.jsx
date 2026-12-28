import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  ShoppingBasket,
  ShoppingCart,
  Tag,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Lightbulb,
  ArrowLeft,
  ArrowRight,
  Check,
  X,
  Plus,
  Minus,
  Trash2,
  AlertTriangle,
  BookOpen,
  Receipt,
  Sparkles,
  Award,
} from 'lucide-react';
import {
  MARKET_MASTER_CONFIG,
  CHALLENGE_TYPE_META,
  TUTORIAL_STEPS,
  formatINR,
  getQuestionsByDifficulty,
  evaluateBasket,
  loadMarketStats,
  saveMarketResult,
} from './marketMasterData';
import { ProductIcon, BasketMascotArt } from './MarketMasterArt';
import './MarketMaster.css';

const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'];

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

/**
 * Market Master — MindQuest Practical Mathematics & Budgeting Game
 *
 * Props:
 * - user?: { id?, name?, email? } current logged-in MindQuest user
 * - onComplete?: (result) => void called once when a shopping run finishes
 * - onBack?: () => void optional callback to return to MindQuest dashboard
 * - initialDifficulty?: 'easy' | 'medium' | 'hard'
 */
export default function MarketMaster({
  user = null,
  onComplete = null,
  onBack = null,
  initialDifficulty = 'easy',
}) {
  const safeInitDiff = MARKET_MASTER_CONFIG.difficulties[initialDifficulty]
    ? initialDifficulty
    : 'easy';

  const [phase, setPhase] = useState('intro'); // 'intro' | 'tutorial' | 'playing' | 'report'
  const [difficulty, setDifficulty] = useState(safeInitDiff);
  const [isPaused, setIsPaused] = useState(false);

  const [stats, setStats] = useState(() => loadMarketStats(user));

  // Session state
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [numericInput, setNumericInput] = useState('');
  const [selectedOptionId, setSelectedOptionId] = useState(null);
  const [cart, setCart] = useState({}); // { [productId]: qty }
  const [feedback, setFeedback] = useState(null); // { isCorrect, message, extraNote? }
  const [showHint, setShowHint] = useState(false);

  // Metrics
  const [results, setResults] = useState([]); // Array of { id, type, isCorrect, underBudget, isOptimal, hintUsed }
  const [hintsUsed, setHintsUsed] = useState(0);
  const [timeRemainingMs, setTimeRemainingMs] = useState(
    MARKET_MASTER_CONFIG.difficulties[safeInitDiff].timeSeconds * 1000
  );
  const [reportData, setReportData] = useState(null);

  // Tutorial state
  const [tutIndex, setTutIndex] = useState(0);
  const [tutInput, setTutInput] = useState('');
  const [tutCart, setTutCart] = useState({});
  const [tutFeedback, setTutFeedback] = useState(null);

  const lastTickRef = useRef(null);
  const elapsedMsRef = useRef(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    setStats(loadMarketStats(user));
  }, [user]);

  const currentQuestion = questions[currentIndex] || null;
  const activeDiffCfg = MARKET_MASTER_CONFIG.difficulties[difficulty];

  const resetInputs = () => {
    setNumericInput('');
    setSelectedOptionId(null);
    setCart({});
    setFeedback(null);
    setShowHint(false);
  };

  const startSession = useCallback(
    (targetDiff = difficulty) => {
      const bank = getQuestionsByDifficulty(targetDiff);
      const cfg = MARKET_MASTER_CONFIG.difficulties[targetDiff];
      setDifficulty(targetDiff);
      setQuestions(bank);
      setCurrentIndex(0);
      setResults([]);
      setHintsUsed(0);
      setIsPaused(false);
      setTimeRemainingMs(cfg.timeSeconds * 1000);
      elapsedMsRef.current = 0;
      lastTickRef.current = Date.now();
      finishedRef.current = false;
      setReportData(null);
      resetInputs();
      setPhase('playing');
    },
    [difficulty]
  );

  const startTutorial = () => {
    setTutIndex(0);
    setTutInput('');
    setTutCart({});
    setTutFeedback(null);
    setPhase('tutorial');
  };

  const finishSession = useCallback(
    (finalResults, timedOut = false) => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      const totalQuestions = questions.length;
      const correctCount = finalResults.filter((r) => r.isCorrect).length;
      const incorrectCount = totalQuestions - correctCount;
      const accuracy =
        totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

      const rawScore =
        totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
      const hintPenalty = hintsUsed * 2;
      const score = Math.max(0, Math.min(100, rawScore - hintPenalty));

      const bestDealResults = finalResults.filter((r) => r.type === 'bestDeal');
      const bestDealsCorrect = bestDealResults.filter((r) => r.isCorrect).length;

      const budgetResults = finalResults.filter((r) => r.type === 'budget');
      const budgetsMet = budgetResults.filter((r) => r.isCorrect).length;
      const budgetsTotal = questions.filter((q) => q.type === 'budget').length;
      const bestDealsTotal = questions.filter((q) => q.type === 'bestDeal').length;

      const budgetRating =
        budgetsTotal > 0 && budgetsMet === budgetsTotal
          ? 'Excellent'
          : budgetsMet >= 1
          ? 'Good'
          : 'Needs Practice';

      const breakdown = {};
      Object.keys(CHALLENGE_TYPE_META).forEach((typeKey) => {
        const qs = questions.filter((q) => q.type === typeKey);
        const rs = finalResults.filter((r) => r.type === typeKey && r.isCorrect);
        breakdown[typeKey] = {
          code: CHALLENGE_TYPE_META[typeKey].code,
          label: CHALLENGE_TYPE_META[typeKey].label,
          correct: rs.length,
          total: qs.length,
        };
      });

      const timeTakenSeconds = Math.max(1, Math.round(elapsedMsRef.current / 1000));

      const payload = {
        userId: user?.id ?? 'guest',
        user: user ? { id: user.id ?? null, name: user.name ?? null } : null,
        gameId: MARKET_MASTER_CONFIG.gameId,
        gameName: MARKET_MASTER_CONFIG.title,
        gameTitle: MARKET_MASTER_CONFIG.title,
        score,
        accuracy,
        totalTasks: totalQuestions,
        correctAnswers: correctCount,
        correct: correctCount,
        incorrectAnswers: incorrectCount,
        incorrect: incorrectCount,
        timeTakenSeconds,
        timeTakenMs: Math.round(elapsedMsRef.current),
        difficulty,
        hintsUsed,
        timedOut,
        budgetManagement: {
          rating: budgetRating,
          completed: budgetsMet,
          total: budgetsTotal,
        },
        bestDealIdentified: {
          correct: bestDealsCorrect,
          total: bestDealsTotal,
        },
        challengeBreakdown: breakdown,
        completedAt: new Date().toISOString(),
      };

      const updatedStats = saveMarketResult(user, payload);
      setStats(updatedStats);
      setReportData(payload);
      setPhase('report');

      if (typeof onComplete === 'function') {
        onComplete(payload);
      }
    },
    [questions, hintsUsed, difficulty, user, onComplete]
  );

  // Countdown timer respecting pause state
  useEffect(() => {
    if (phase !== 'playing' || isPaused) return undefined;
    lastTickRef.current = Date.now();

    const intervalId = window.setInterval(() => {
      const now = Date.now();
      const delta = now - (lastTickRef.current || now);
      lastTickRef.current = now;
      elapsedMsRef.current += delta;

      setTimeRemainingMs((prev) => {
        const next = Math.max(0, prev - delta);
        if (next === 0) {
          window.clearInterval(intervalId);
          window.setTimeout(() => finishSession(results, true), 0);
        }
        return next;
      });
    }, 200);

    return () => window.clearInterval(intervalId);
  }, [phase, isPaused, finishSession, results]);

  // Cart manipulation helpers
  const adjustCartItem = (targetSetter, prodId, delta) => {
    targetSetter((prev) => {
      const nextQty = (prev[prodId] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[prodId];
        return copy;
      }
      return { ...prev, [prodId]: Math.min(9, nextQty) };
    });
  };

  const removeCartItem = (targetSetter, prodId) => {
    targetSetter((prev) => {
      const copy = { ...prev };
      delete copy[prodId];
      return copy;
    });
  };

  const basketEval = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'budget') return null;
    return evaluateBasket(currentQuestion, cart);
  }, [currentQuestion, cart]);

  const liveScore = useMemo(() => {
    if (questions.length === 0) return 0;
    const correctCount = results.filter((r) => r.isCorrect).length;
    return Math.max(0, Math.round((correctCount / questions.length) * 100) - hintsUsed * 2);
  }, [questions.length, results, hintsUsed]);

  // Submit current question answer
  const submitCurrentAnswer = () => {
    if (!currentQuestion || feedback) return;

    let isCorrect = false;
    let message = '';
    let underBudget = true;

    if (currentQuestion.type === 'discount' || currentQuestion.type === 'calculator') {
      const cleaned = numericInput.replace(/[₹,\s%]/g, '');
      const parsed = Number(cleaned);
      if (!cleaned || !Number.isFinite(parsed)) {
        return;
      }
      isCorrect = Math.abs(parsed - currentQuestion.answer) < 0.01;
      message = isCorrect
        ? `Spot on! ${currentQuestion.explanation}`
        : `Not quite — the correct answer is ${currentQuestion.id === 'm7' ? `${currentQuestion.answer}%` : formatINR(currentQuestion.answer)}. ${currentQuestion.explanation}`;
    } else if (currentQuestion.type === 'bestDeal' || currentQuestion.type === 'smartShopper') {
      if (!selectedOptionId) return;
      isCorrect = selectedOptionId === currentQuestion.answerId;
      message = isCorrect
        ? `Great choice! ${currentQuestion.explanation}`
        : `Not the best deal this time. ${currentQuestion.explanation}`;
    } else if (currentQuestion.type === 'budget') {
      const check = evaluateBasket(currentQuestion, cart);
      underBudget = check.underBudget;
      isCorrect = check.isCorrect;
      if (isCorrect) {
        message = `Basket approved! Total: ${formatINR(check.total)} (${formatINR(check.remaining)} left). ${currentQuestion.explanation}`;
      } else {
        const reasons = [];
        if (!check.underBudget) {
          reasons.push(`over budget by ${formatINR(Math.abs(check.remaining))}`);
        }
        if (check.missing.length > 0) {
          reasons.push(`missing ${check.missing.join(', ')}`);
        }
        if (currentQuestion.requireOptimal && check.extra.length > 0) {
          reasons.push(`contains extra items (${check.extra.join(', ')})`);
        }
        if (currentQuestion.requireOptimal && check.underBudget && check.exactList && !check.isOptimal) {
          reasons.push(`not the lowest-cost combination (optimal is ${formatINR(currentQuestion.optimalTotal)})`);
        }
        message = `Basket missed the mark: ${reasons.join('; ')}. ${currentQuestion.explanation}`;
      }
    }

    const entry = {
      id: currentQuestion.id,
      type: currentQuestion.type,
      isCorrect,
      underBudget,
      hintUsed: showHint,
    };

    setResults((prev) => [...prev, entry]);
    setFeedback({ isCorrect, message });
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 >= questions.length) {
      finishSession(results, false);
      return;
    }
    setCurrentIndex((i) => i + 1);
    resetInputs();
  };

  const handleRevealHint = () => {
    if (showHint || feedback) return;
    setShowHint(true);
    setHintsUsed((n) => n + 1);
  };

  /* ======================================================================
     STAGE 1: ENTER THE MARKET (INTRO)
     ====================================================================== */
  if (phase === 'intro') {
    return (
      <div className="mmk-root">
        <div className="mmk-container">
          <div className="mmk-card mmk-intro-card">
            <div className="mmk-eyebrow-row">
              <span className="mmk-pill mmk-pill-mint">
                <ShoppingBasket size={14} /> MindQuest · Practical Maths
              </span>
              <div className="mmk-eyebrow-right">
                {stats.bestScore > 0 && (
                  <span className="mmk-pill mmk-pill-yellow">
                    <Award size={13} /> Best: {stats.bestScore}/100
                  </span>
                )}
                {onBack && (
                  <button type="button" className="mmk-ghost-btn" onClick={onBack}>
                    <ArrowLeft size={14} /> MindQuest
                  </button>
                )}
              </div>
            </div>

            <div className="mmk-hero">
              <BasketMascotArt size={68} />
              <div>
                <h1 className="mmk-title">Market Master</h1>
                <p className="mmk-subtitle">
                  Welcome to Market Master! You have{' '}
                  <strong>{formatINR(activeDiffCfg.budget)}</strong>. Your mission is to spot
                  the best deals, calculate discounts, and fill your basket without exceeding
                  your budget.
                </p>
              </div>
            </div>

            <div className="mmk-diff-grid" role="radiogroup" aria-label="Choose difficulty">
              {DIFFICULTY_ORDER.map((diffKey) => {
                const cfg = MARKET_MASTER_CONFIG.difficulties[diffKey];
                const active = difficulty === diffKey;
                return (
                  <button
                    key={diffKey}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`mmk-diff-card ${active ? 'is-active' : ''}`}
                    onClick={() => setDifficulty(diffKey)}
                  >
                    <div className="mmk-diff-head">
                      <strong>{cfg.label}</strong>
                      <span className="mmk-budget-chip">{formatINR(cfg.budget)}</span>
                    </div>
                    <p>{cfg.description}</p>
                    <small>12 challenges · {cfg.estTime}</small>
                  </button>
                );
              })}
            </div>

            <div className="mmk-challenge-preview">
              <span className="mmk-mini-badge is-coral">A · Discount Detective</span>
              <span className="mmk-mini-badge is-sky">B · Best Deal</span>
              <span className="mmk-mini-badge is-mint">C · Budget Planner</span>
              <span className="mmk-mini-badge is-yellow">D · Quick Calculator</span>
              <span className="mmk-mini-badge is-mint">E · Smart Shopper</span>
            </div>

            <div className="mmk-intro-actions">
              <button type="button" className="mmk-btn mmk-btn-secondary" onClick={startTutorial}>
                <BookOpen size={16} /> Practice Tutorial
              </button>
              <button
                type="button"
                className="mmk-btn mmk-btn-primary"
                onClick={() => startSession(difficulty)}
              >
                Start Shopping <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ======================================================================
     PRACTICE TUTORIAL STAGE
     ====================================================================== */
  if (phase === 'tutorial') {
    const step = TUTORIAL_STEPS[tutIndex];
    const tutEval = step.type === 'budget' ? evaluateBasket(step, tutCart) : null;

    return (
      <div className="mmk-root">
        <div className="mmk-container">
          <div className="mmk-card">
            <div className="mmk-eyebrow-row">
              <span className="mmk-pill mmk-pill-sky">
                <BookOpen size={14} /> Quick Tutorial ({tutIndex + 1}/{TUTORIAL_STEPS.length})
              </span>
              <button type="button" className="mmk-ghost-btn" onClick={() => setPhase('intro')}>
                <ArrowLeft size={14} /> Back
              </button>
            </div>

            <h2 className="mmk-q-title">{step.prompt}</h2>

            {step.type === 'discount' ? (
              <div className="mmk-discount-stage">
                <div className="mmk-price-card">
                  <span className="mmk-sale-sticker">{step.featuredProduct.discountPct}% OFF</span>
                  <ProductIcon name={step.featuredProduct.icon} size={64} />
                  <strong>{step.featuredProduct.name}</strong>
                  <span className="mmk-old-price">{formatINR(step.featuredProduct.price)}</span>
                </div>
                <div className="mmk-calc-input-row">
                  <span className="mmk-rupee-prefix">₹</span>
                  <input
                    type="number"
                    className="mmk-input"
                    value={tutInput}
                    placeholder="Enter final price"
                    aria-label="Final price in rupees"
                    onChange={(e) => setTutInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && tutInput) {
                        const ok = Number(tutInput) === step.answer;
                        setTutFeedback({
                          isCorrect: ok,
                          message: ok ? `Nice! ${step.explanation}` : `Try again! Hint: 20% of ₹1,000 is ₹200.`,
                        });
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="mmk-btn mmk-btn-primary"
                    disabled={!tutInput}
                    onClick={() => {
                      const ok = Number(tutInput) === step.answer;
                      setTutFeedback({
                        isCorrect: ok,
                        message: ok ? `Nice! ${step.explanation}` : `Try again! Hint: 20% of ₹1,000 is ₹200.`,
                      });
                    }}
                  >
                    Check
                  </button>
                </div>
              </div>
            ) : (
              <div className="mmk-budget-layout">
                <div>
                  <div className="mmk-req-strip">
                    {step.requirements.map((req) => (
                      <span key={req.category} className="mmk-req-chip">
                        Need {req.qty} × {req.label}
                      </span>
                    ))}
                  </div>
                  <div className="mmk-shelf-grid">
                    {step.products.map((prod) => (
                      <div key={prod.id} className="mmk-product-tile">
                        <ProductIcon name={prod.icon} size={48} />
                        <strong>{prod.name}</strong>
                        <span className="mmk-price-tag">{formatINR(prod.price)}</span>
                        <button
                          type="button"
                          className="mmk-btn mmk-btn-sky mmk-btn-sm"
                          onClick={() => adjustCartItem(setTutCart, prod.id, 1)}
                        >
                          <Plus size={14} /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mmk-basket-panel">
                  <div className="mmk-basket-head">
                    <ShoppingCart size={16} /> <strong>Practice Basket</strong>
                  </div>
                  <div className="mmk-basket-budget">
                    <span>Total: <strong>{formatINR(tutEval.total)}</strong> / {formatINR(step.budget)}</span>
                    <span className={tutEval.underBudget ? 'is-ok' : 'is-over'}>
                      {tutEval.underBudget
                        ? `${formatINR(tutEval.remaining)} left`
                        : `Over by ${formatINR(Math.abs(tutEval.remaining))}`}
                    </span>
                  </div>
                  <div className="mmk-basket-items">
                    {step.products
                      .filter((p) => (tutCart[p.id] || 0) > 0)
                      .map((p) => (
                        <div key={p.id} className="mmk-basket-row">
                          <span>{p.name}</span>
                          <div className="mmk-qty-ctrl">
                            <button type="button" onClick={() => adjustCartItem(setTutCart, p.id, -1)} aria-label="Decrease"><Minus size={12} /></button>
                            <strong>{tutCart[p.id]}</strong>
                            <button type="button" onClick={() => adjustCartItem(setTutCart, p.id, 1)} aria-label="Increase"><Plus size={12} /></button>
                          </div>
                        </div>
                      ))}
                  </div>
                  <button
                    type="button"
                    className="mmk-btn mmk-btn-primary mmk-full-btn"
                    onClick={() =>
                      setTutFeedback({
                        isCorrect: tutEval.isCorrect,
                        message: tutEval.isCorrect
                          ? `Awesome! ${step.explanation}`
                          : `Check your list and budget: add 1 Water Bottle and 1 Notebook totaling ₹500 or less.`,
                      })
                    }
                  >
                    Submit Basket
                  </button>
                </div>
              </div>
            )}

            {tutFeedback && (
              <div className={`mmk-alert ${tutFeedback.isCorrect ? 'is-correct' : 'is-wrong'}`}>
                {tutFeedback.isCorrect ? <Check size={16} /> : <AlertTriangle size={16} />}
                <span>{tutFeedback.message}</span>
              </div>
            )}

            <div className="mmk-tut-footer">
              {tutIndex === 0 ? (
                <button
                  type="button"
                  className="mmk-btn mmk-btn-secondary"
                  onClick={() => {
                    setTutIndex(1);
                    setTutFeedback(null);
                  }}
                >
                  Next Practice Step <ArrowRight size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  className="mmk-btn mmk-btn-primary"
                  onClick={() => startSession(difficulty)}
                >
                  Start Real Market Run <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ======================================================================
     STAGE 4: RESULTS RECEIPT
     ====================================================================== */
  if (phase === 'report' && reportData) {
    const friendlyMsg =
      reportData.score >= 85
        ? 'Excellent shopping strategy! You managed your budget carefully and spotted the best deals.'
        : reportData.score >= 60
        ? 'Smart run! You have a solid grasp of everyday pricing — double-check unit prices and taxes to save even more.'
        : 'Good attempt! Practise comparing unit prices and calculating discounts step-by-step to sharpen your shopping decisions.';

    return (
      <div className="mmk-root">
        <div className="mmk-container mmk-container-narrow">
          <div className="mmk-receipt">
            <div className="mmk-receipt-head">
              <Receipt size={28} />
              <h2>MindQuest Market Receipt</h2>
              <span>
                {MARKET_MASTER_CONFIG.difficulties[reportData.difficulty].label} Difficulty ·{' '}
                {formatClock(reportData.timeTakenSeconds)}
              </span>
            </div>

            <div className="mmk-receipt-score">
              <div className="mmk-big-score">
                {reportData.score}<span>/100</span>
              </div>
              <p>{friendlyMsg}</p>
            </div>

            <div className="mmk-receipt-lines">
              <div className="mmk-receipt-line">
                <span>Questions Correct</span>
                <strong>{reportData.correctAnswers} / {reportData.totalTasks}</strong>
              </div>
              <div className="mmk-receipt-line">
                <span>Questions Incorrect</span>
                <strong>{reportData.incorrectAnswers}</strong>
              </div>
              <div className="mmk-receipt-line">
                <span>Accuracy</span>
                <strong>{reportData.accuracy}%</strong>
              </div>
              <div className="mmk-receipt-line">
                <span>Budget Management</span>
                <strong className="mmk-text-mint">
                  {reportData.budgetManagement.rating} ({reportData.budgetManagement.completed}/{reportData.budgetManagement.total})
                </strong>
              </div>
              <div className="mmk-receipt-line">
                <span>Best Deals Identified</span>
                <strong>
                  {reportData.bestDealIdentified.correct} / {reportData.bestDealIdentified.total}
                </strong>
              </div>
              <div className="mmk-receipt-line">
                <span>Hints Used</span>
                <strong>{reportData.hintsUsed}</strong>
              </div>
            </div>

            <div className="mmk-breakdown-grid">
              {Object.entries(reportData.challengeBreakdown).map(([key, item]) => (
                <div key={key} className="mmk-breakdown-pill">
                  <small>{item.code} · {item.label}</small>
                  <strong>{item.correct}/{item.total}</strong>
                </div>
              ))}
            </div>

            <p className="mmk-disclaimer">
              Scores reflect accuracy on this shopping challenge set and do not measure general intelligence.
            </p>

            <div className="mmk-receipt-actions">
              <button type="button" className="mmk-btn mmk-btn-primary" onClick={() => startSession(difficulty)}>
                <RotateCcw size={15} /> Shop Again
              </button>
              <button type="button" className="mmk-btn mmk-btn-secondary" onClick={() => setPhase('intro')}>
                Change Difficulty
              </button>
              {onBack && (
                <button type="button" className="mmk-ghost-btn" onClick={onBack}>
                  <ArrowLeft size={14} /> Back to MindQuest
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ======================================================================
     STAGE 2: ACTIVE SHOPPING CHALLENGES
     ====================================================================== */
  const typeMeta = CHALLENGE_TYPE_META[currentQuestion.type];
  const lowTime = timeRemainingMs <= 60 * 1000;
  const pctDone = questions.length > 0 ? Math.round(((currentIndex + (feedback ? 1 : 0)) / questions.length) * 100) : 0;

  return (
    <div className="mmk-root">
      <div className="mmk-container">
        {/* Top Market Bar */}
        <div className="mmk-topbar">
          <div className="mmk-topbar-left">
            <button type="button" className="mmk-icon-btn" onClick={() => setPhase('intro')} aria-label="Exit to Market Menu">
              <ArrowLeft size={16} />
            </button>
            <span className={`mmk-mini-badge is-${typeMeta.color}`}>
              {typeMeta.code} · {typeMeta.label}
            </span>
            <span className="mmk-q-counter">
              {currentIndex + 1} / {questions.length}
            </span>
          </div>

          <div className="mmk-topbar-right">
            <span className="mmk-live-score">
              <Sparkles size={13} /> {liveScore} pts
            </span>
            <span className={`mmk-timer ${lowTime ? 'is-low' : ''}`} aria-live="polite">
              <Clock size={14} /> {formatClock(timeRemainingMs / 1000)}
            </span>
            <button
              type="button"
              className="mmk-icon-btn"
              onClick={handleRevealHint}
              disabled={showHint || Boolean(feedback)}
              title="Show Hint (-2 pts)"
              aria-label="Show Hint"
            >
              <Lightbulb size={15} />
            </button>
            <button
              type="button"
              className="mmk-icon-btn"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume Game' : 'Pause Game'}
            >
              {isPaused ? <Play size={15} /> : <Pause size={15} />}
            </button>
            <button
              type="button"
              className="mmk-icon-btn"
              onClick={() => startSession(difficulty)}
              aria-label="Restart Market Run"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </div>

        {/* Market Aisle Progress */}
        <div className="mmk-progress-track" aria-label={`Progress: ${pctDone}%`}>
          <div className="mmk-progress-fill" style={{ width: `${pctDone}%` }} />
        </div>

        <div className="mmk-stage-wrap">
          {isPaused && (
            <div className="mmk-pause-overlay" role="dialog" aria-label="Game paused">
              <div className="mmk-pause-box">
                <h3>Shopping Paused</h3>
                <p>Your basket and timer are held right where you left them.</p>
                <div className="mmk-pause-actions">
                  <button type="button" className="mmk-btn mmk-btn-primary" onClick={() => setIsPaused(false)}>
                    <Play size={15} /> Resume
                  </button>
                  <button type="button" className="mmk-btn mmk-btn-secondary" onClick={() => startSession(difficulty)}>
                    <RotateCcw size={15} /> Restart
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="mmk-card">
            <h2 className="mmk-q-title">{currentQuestion.prompt}</h2>

            {showHint && currentQuestion.hint && (
              <div className="mmk-hint-box">
                <Lightbulb size={15} /> <span><strong>Tip:</strong> {currentQuestion.hint}</span>
              </div>
            )}

            {/* CHALLENGE A — DISCOUNT DETECTIVE */}
            {currentQuestion.type === 'discount' && (
              <div className="mmk-discount-stage">
                {currentQuestion.shelfShowcase ? (
                  <div className="mmk-showcase-row">
                    {currentQuestion.shelfShowcase.map((item) => {
                      const isTarget = item.name === currentQuestion.featuredProduct.name;
                      return (
                        <div key={item.name} className={`mmk-price-card ${isTarget ? 'is-target' : ''}`}>
                          <span className="mmk-sale-sticker">{item.discountPct}% OFF</span>
                          <ProductIcon name={item.icon} size={56} />
                          <strong>{item.name}</strong>
                          <span className="mmk-old-price">{formatINR(item.price)}</span>
                          {isTarget && <span className="mmk-target-tag">Calculate this</span>}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mmk-price-card is-target">
                    <span className="mmk-sale-sticker">
                      {currentQuestion.featuredProduct.discountPct}% OFF
                      {currentQuestion.featuredProduct.extraDiscountPct
                        ? ` + ${currentQuestion.featuredProduct.extraDiscountPct}%`
                        : ''}
                      {currentQuestion.featuredProduct.taxPct
                        ? ` + ${currentQuestion.featuredProduct.taxPct}% GST`
                        : ''}
                      {currentQuestion.featuredProduct.flatCoupon
                        ? ` − ${formatINR(currentQuestion.featuredProduct.flatCoupon)}`
                        : ''}
                    </span>
                    <ProductIcon name={currentQuestion.featuredProduct.icon} size={70} />
                    <strong>{currentQuestion.featuredProduct.name}</strong>
                    <span className="mmk-old-price">
                      MRP: {formatINR(currentQuestion.featuredProduct.price)}
                    </span>
                  </div>
                )}

                <div className="mmk-calc-input-row">
                  <span className="mmk-rupee-prefix">₹</span>
                  <input
                    type="number"
                    className="mmk-input"
                    value={numericInput}
                    disabled={Boolean(feedback)}
                    placeholder="Enter final price in ₹"
                    aria-label="Enter final price in rupees"
                    onChange={(e) => setNumericInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && numericInput && !feedback) submitCurrentAnswer();
                    }}
                  />
                  {!feedback && (
                    <button
                      type="button"
                      className="mmk-btn mmk-btn-primary"
                      disabled={!numericInput}
                      onClick={submitCurrentAnswer}
                    >
                      Check Price
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* CHALLENGE D — QUICK CALCULATOR */}
            {currentQuestion.type === 'calculator' && (
              <div className="mmk-calc-stage">
                <div className="mmk-calc-input-row">
                  <span className="mmk-rupee-prefix">
                    {currentQuestion.id === 'm7' ? '%' : '₹'}
                  </span>
                  <input
                    type="number"
                    className="mmk-input"
                    value={numericInput}
                    disabled={Boolean(feedback)}
                    placeholder={
                      currentQuestion.id === 'm7'
                        ? 'Enter percentage (e.g. 20)'
                        : 'Enter amount in ₹'
                    }
                    aria-label="Answer"
                    onChange={(e) => setNumericInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && numericInput && !feedback) submitCurrentAnswer();
                    }}
                  />
                  {!feedback && (
                    <button
                      type="button"
                      className="mmk-btn mmk-btn-primary"
                      disabled={!numericInput}
                      onClick={submitCurrentAnswer}
                    >
                      Submit
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* CHALLENGE B — BEST DEAL */}
            {currentQuestion.type === 'bestDeal' && (
              <div className="mmk-options-stage">
                <div className="mmk-deal-grid">
                  {currentQuestion.options.map((opt) => {
                    const selected = selectedOptionId === opt.id;
                    const showResult = Boolean(feedback);
                    const isRight = opt.id === currentQuestion.answerId;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={showResult}
                        className={`mmk-deal-card ${selected ? 'is-selected' : ''} ${
                          showResult && isRight ? 'is-right' : ''
                        } ${showResult && selected && !isRight ? 'is-wrong' : ''}`}
                        onClick={() => setSelectedOptionId(opt.id)}
                      >
                        <ProductIcon name={opt.icon} size={58} />
                        <strong>{opt.label}</strong>
                        <span className="mmk-price-tag">{formatINR(opt.price)}</span>
                        {showResult && (
                          <span className="mmk-unit-reveal">
                            {formatINR(opt.unitPrice)} / {opt.unit}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {!feedback && (
                  <button
                    type="button"
                    className="mmk-btn mmk-btn-primary"
                    disabled={!selectedOptionId}
                    onClick={submitCurrentAnswer}
                  >
                    Confirm Best Deal
                  </button>
                )}
              </div>
            )}

            {/* CHALLENGE E — SMART SHOPPER */}
            {currentQuestion.type === 'smartShopper' && (
              <div className="mmk-options-stage">
                <div className="mmk-smart-list">
                  {currentQuestion.options.map((opt) => {
                    const selected = selectedOptionId === opt.id;
                    const showResult = Boolean(feedback);
                    const isRight = opt.id === currentQuestion.answerId;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={showResult}
                        className={`mmk-smart-card ${selected ? 'is-selected' : ''} ${
                          showResult && isRight ? 'is-right' : ''
                        } ${showResult && selected && !isRight ? 'is-wrong' : ''}`}
                        onClick={() => setSelectedOptionId(opt.id)}
                      >
                        <ProductIcon name={opt.icon} size={48} />
                        <div className="mmk-smart-text">
                          <strong>{opt.label}</strong>
                          <span>{opt.detail}</span>
                        </div>
                        <div className="mmk-smart-price">{formatINR(opt.total)}</div>
                      </button>
                    );
                  })}
                </div>
                {!feedback && (
                  <button
                    type="button"
                    className="mmk-btn mmk-btn-primary"
                    disabled={!selectedOptionId}
                    onClick={submitCurrentAnswer}
                  >
                    Lock In Choice
                  </button>
                )}
              </div>
            )}

            {/* CHALLENGE C — BUDGET PLANNER (INTERACTIVE SHOPPING BASKET) */}
            {currentQuestion.type === 'budget' && basketEval && (
              <div className="mmk-budget-layout">
                <div className="mmk-shelf-col">
                  <div className="mmk-req-strip">
                    <span className="mmk-req-label">Required list:</span>
                    {currentQuestion.requirements.map((req) => {
                      const have = currentQuestion.products
                        .filter((p) => p.category === req.category)
                        .reduce((acc, p) => acc + (cart[p.id] || 0), 0);
                      const done = have >= req.qty;
                      return (
                        <span key={req.category} className={`mmk-req-chip ${done ? 'is-done' : ''}`}>
                          {done && <Check size={12} />} {have}/{req.qty} {req.label}
                        </span>
                      );
                    })}
                  </div>

                  <div className="mmk-shelf-grid">
                    {currentQuestion.products.map((prod) => {
                      const inCart = cart[prod.id] || 0;
                      return (
                        <div key={prod.id} className={`mmk-product-tile ${inCart > 0 ? 'has-qty' : ''}`}>
                          {prod.discountPct && (
                            <span className="mmk-tile-sale">{prod.discountPct}% OFF</span>
                          )}
                          <ProductIcon name={prod.icon} size={50} />
                          <strong>{prod.name}</strong>
                          <div className="mmk-tile-prices">
                            {prod.originalPrice && (
                              <span className="mmk-strike">{formatINR(prod.originalPrice)}</span>
                            )}
                            <span className="mmk-price-tag">{formatINR(prod.price)}</span>
                          </div>
                          {inCart === 0 ? (
                            <button
                              type="button"
                              disabled={Boolean(feedback)}
                              className="mmk-btn mmk-btn-sky mmk-btn-sm"
                              onClick={() => adjustCartItem(setCart, prod.id, 1)}
                            >
                              <Plus size={14} /> Add to Basket
                            </button>
                          ) : (
                            <div className="mmk-qty-ctrl is-lg">
                              <button
                                type="button"
                                disabled={Boolean(feedback)}
                                onClick={() => adjustCartItem(setCart, prod.id, -1)}
                                aria-label={`Remove one ${prod.name}`}
                              >
                                <Minus size={14} />
                              </button>
                              <strong>{inCart}</strong>
                              <button
                                type="button"
                                disabled={Boolean(feedback)}
                                onClick={() => adjustCartItem(setCart, prod.id, 1)}
                                aria-label={`Add one ${prod.name}`}
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live Interactive Shopping Basket */}
                <div className={`mmk-basket-panel ${!basketEval.underBudget ? 'is-over' : ''}`}>
                  <div className="mmk-basket-head">
                    <span className="mmk-basket-title">
                      <ShoppingCart size={16} /> Your Basket
                    </span>
                    <span className="mmk-budget-cap">
                      Budget: {formatINR(currentQuestion.budget)}
                    </span>
                  </div>

                  {/* Live budget meter */}
                  <div className="mmk-budget-bar">
                    <div
                      className={`mmk-budget-fill ${!basketEval.underBudget ? 'is-over' : ''}`}
                      style={{
                        width: `${Math.min(100, Math.round((basketEval.total / currentQuestion.budget) * 100))}%`,
                      }}
                    />
                  </div>

                  <div className="mmk-basket-budget">
                    <span>
                      Total: <strong>{formatINR(basketEval.total)}</strong>
                    </span>
                    <span className={basketEval.underBudget ? 'is-ok' : 'is-over'}>
                      {basketEval.underBudget
                        ? `${formatINR(basketEval.remaining)} left`
                        : `Over by ${formatINR(Math.abs(basketEval.remaining))}!`}
                    </span>
                  </div>

                  {!basketEval.underBudget && (
                    <div className="mmk-over-warning" role="alert">
                      <AlertTriangle size={14} /> You exceeded your budget! Remove or swap an item.
                    </div>
                  )}

                  <div className="mmk-basket-items">
                    {currentQuestion.products.filter((p) => (cart[p.id] || 0) > 0).length === 0 ? (
                      <p className="mmk-basket-empty">Basket is empty. Add items from the shelf.</p>
                    ) : (
                      currentQuestion.products
                        .filter((p) => (cart[p.id] || 0) > 0)
                        .map((p) => (
                          <div key={p.id} className="mmk-basket-row">
                            <div className="mmk-basket-row-info">
                              <strong>{p.name}</strong>
                              <small>
                                {formatINR(p.price)} × {cart[p.id]} = {formatINR(p.price * cart[p.id])}
                              </small>
                            </div>
                            <div className="mmk-qty-ctrl">
                              <button
                                type="button"
                                disabled={Boolean(feedback)}
                                onClick={() => adjustCartItem(setCart, p.id, -1)}
                                aria-label={`Decrease ${p.name}`}
                              >
                                <Minus size={12} />
                              </button>
                              <strong>{cart[p.id]}</strong>
                              <button
                                type="button"
                                disabled={Boolean(feedback)}
                                onClick={() => adjustCartItem(setCart, p.id, 1)}
                                aria-label={`Increase ${p.name}`}
                              >
                                <Plus size={12} />
                              </button>
                              <button
                                type="button"
                                disabled={Boolean(feedback)}
                                className="mmk-trash-btn"
                                onClick={() => removeCartItem(setCart, p.id)}
                                aria-label={`Remove ${p.name}`}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        ))
                    )}
                  </div>

                  {!feedback && (
                    <button
                      type="button"
                      className="mmk-btn mmk-btn-primary mmk-full-btn"
                      disabled={basketEval.total === 0}
                      onClick={submitCurrentAnswer}
                    >
                      <Tag size={15} /> Submit Final Basket
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Answer Feedback + Next Button */}
            {feedback && (
              <div className="mmk-feedback-wrap">
                <div className={`mmk-alert ${feedback.isCorrect ? 'is-correct' : 'is-wrong'}`}>
                  {feedback.isCorrect ? <Check size={17} /> : <X size={17} />}
                  <span>{feedback.message}</span>
                </div>
                <button
                  type="button"
                  className="mmk-btn mmk-btn-primary"
                  onClick={handleNextQuestion}
                >
                  {currentIndex + 1 >= questions.length ? 'View Receipt & Score' : 'Next Challenge'}
                  <ArrowRight size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
