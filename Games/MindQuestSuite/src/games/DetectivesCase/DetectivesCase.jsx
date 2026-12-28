import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Search,
  Users,
  FileText,
  Pin,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Lightbulb,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Check,
  X,
  Scale,
  Link2,
  BookOpen,
  ShieldCheck,
  AlertCircle,
  GitCommitHorizontal,
  Award,
  Unlink,
} from 'lucide-react';
import {
  DETECTIVES_CASE_CONFIG,
  FORMAT_LABELS,
  TUTORIAL_CASE,
  CASES,
  getCasesByDifficulty,
  evaluateClueComparison,
  calculateCaseScore,
  loadDetectiveStats,
  saveDetectiveResult,
} from './detectivesCaseData';
import {
  SuspectPortrait,
  EvidenceIllustration,
  MagnifyingGlassArt,
  WaxSealStamp,
} from './DetectivesCaseArt';
import './DetectivesCase.css';

const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'];

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

function deterministicShuffle(items, seedStr) {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 100000;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure timeline doesn't accidentally start already solved
  if (arr.length > 1 && arr.every((item, idx) => item.order === idx + 1)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

const BOARD_SLOTS = [
  { x: 16, y: 26 },
  { x: 50, y: 22 },
  { x: 84, y: 26 },
  { x: 24, y: 70 },
  { x: 50, y: 72 },
  { x: 76, y: 70 },
  { x: 14, y: 50 },
  { x: 86, y: 50 },
];

/**
 * The Detective's Case — MindQuest Mystery & Deductive Reasoning Game
 *
 * Props:
 * - user?: { id?, name?, email? } current logged-in MindQuest user
 * - onComplete?: (result) => void called once when a case report is reached
 * - onBack?: () => void optional callback to return to MindQuest dashboard
 * - initialDifficulty?: 'easy' | 'medium' | 'hard'
 */
export default function DetectivesCase({
  user = null,
  onComplete = null,
  onBack = null,
  initialDifficulty = 'easy',
}) {
  const safeInitDiff = DETECTIVES_CASE_CONFIG.difficulties[initialDifficulty]
    ? initialDifficulty
    : 'easy';

  const [phase, setPhase] = useState('intro'); // 'intro' | 'tutorial' | 'playing' | 'report'
  const [difficulty, setDifficulty] = useState(safeInitDiff);
  const [selectedCaseId, setSelectedCaseId] = useState(() => {
    const first = getCasesByDifficulty(safeInitDiff)[0];
    return first ? first.id : CASES[0].id;
  });
  const [activeCase, setActiveCase] = useState(null);
  const [activeTab, setActiveTab] = useState('suspects'); // 'suspects' | 'evidence' | 'board' | 'puzzle' | 'accuse'
  const [isPaused, setIsPaused] = useState(false);

  // Saved per-user stats
  const [stats, setStats] = useState(() => loadDetectiveStats(user));

  // Timer
  const [timeRemainingMs, setTimeRemainingMs] = useState(
    DETECTIVES_CASE_CONFIG.difficulties[safeInitDiff].timeSeconds * 1000
  );
  const lastTickRef = useRef(null);
  const elapsedMsRef = useRef(0);
  const finishedRef = useRef(false);

  // Investigation state
  const [selectedSuspectId, setSelectedSuspectId] = useState(null);
  const [suspectFlags, setSuspectFlags] = useState({}); // { [id]: 'poi' | 'cleared' }
  const [inspectedClues, setInspectedClues] = useState(new Set());
  const [activeClueId, setActiveClueId] = useState(null);

  // Compare two clues
  const [compareIds, setCompareIds] = useState([]);
  const [compareResult, setCompareResult] = useState(null);

  // Board state (pinning + connecting clues)
  const [pinnedIds, setPinnedIds] = useState([]);
  const [boardLinks, setBoardLinks] = useState([]); // Array of [idA, idB]
  const [linkSourceId, setLinkSourceId] = useState(null);
  const [draggingClueId, setDraggingClueId] = useState(null);
  const [boardNotice, setBoardNotice] = useState(null);

  // Puzzle stage state
  const [timelineOrder, setTimelineOrder] = useState([]);
  const [timelineStatus, setTimelineStatus] = useState(null); // 'correct' | 'wrong' | null
  const [contradictionPick, setContradictionPick] = useState(null);
  const [contradictionStatus, setContradictionStatus] = useState(null);
  const [puzzleBonusEarned, setPuzzleBonusEarned] = useState(false);
  const [puzzleAttempts, setPuzzleAttempts] = useState(0);

  // Hints
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintPanelOpen, setHintPanelOpen] = useState(false);

  // Accusation state
  const [accuseSuspectId, setAccuseSuspectId] = useState('');
  const [accuseEvidenceIds, setAccuseEvidenceIds] = useState([]);
  const [accuseReasoningId, setAccuseReasoningId] = useState('');
  const [wrongAccusations, setWrongAccusations] = useState(0);
  const [accusationFeedback, setAccusationFeedback] = useState(null);

  // Report state
  const [reportData, setReportData] = useState(null);

  // Tutorial state
  const [tutInspected, setTutInspected] = useState(new Set());
  const [tutPick, setTutPick] = useState(null);
  const [tutDone, setTutDone] = useState(false);

  // Refresh saved stats if user changes
  useEffect(() => {
    setStats(loadDetectiveStats(user));
  }, [user]);

  const casesForDifficulty = useMemo(
    () => getCasesByDifficulty(difficulty),
    [difficulty]
  );

  const previewCase = useMemo(
    () => CASES.find((c) => c.id === selectedCaseId) || casesForDifficulty[0] || CASES[0],
    [selectedCaseId, casesForDifficulty]
  );

  const handleSelectDifficulty = (nextDiff) => {
    setDifficulty(nextDiff);
    const list = getCasesByDifficulty(nextDiff);
    if (list.length > 0) setSelectedCaseId(list[0].id);
  };

  const resetCaseState = useCallback((caseObj) => {
    const diffCfg = DETECTIVES_CASE_CONFIG.difficulties[caseObj.difficulty];
    setActiveCase(caseObj);
    setActiveTab('suspects');
    setIsPaused(false);
    setTimeRemainingMs(diffCfg.timeSeconds * 1000);
    elapsedMsRef.current = 0;
    lastTickRef.current = Date.now();
    finishedRef.current = false;

    setSelectedSuspectId(caseObj.suspects[0]?.id || null);
    setSuspectFlags({});
    setInspectedClues(new Set());
    setActiveClueId(caseObj.clues[0]?.id || null);

    setCompareIds([]);
    setCompareResult(null);

    setPinnedIds([]);
    setBoardLinks([]);
    setLinkSourceId(null);
    setDraggingClueId(null);
    setBoardNotice(null);

    setTimelineOrder(
      caseObj.timeline ? deterministicShuffle(caseObj.timeline, caseObj.id) : []
    );
    setTimelineStatus(null);
    setContradictionPick(null);
    setContradictionStatus(null);
    setPuzzleBonusEarned(false);
    setPuzzleAttempts(0);

    setHintsUsed(0);
    setHintPanelOpen(false);

    setAccuseSuspectId('');
    setAccuseEvidenceIds([]);
    setAccuseReasoningId('');
    setWrongAccusations(0);
    setAccusationFeedback(null);
    setReportData(null);
  }, []);

  const startCase = useCallback(
    (caseObj = previewCase) => {
      resetCaseState(caseObj);
      setPhase('playing');
    },
    [previewCase, resetCaseState]
  );

  const startTutorial = () => {
    setTutInspected(new Set());
    setTutPick(null);
    setTutDone(false);
    setPhase('tutorial');
  };

  const finishCase = useCallback(
    ({ timedOut = false, solved = false, finalWrongAttempts = wrongAccusations }) => {
      if (finishedRef.current || !activeCase) return;
      finishedRef.current = true;

      const culpritCorrect = !timedOut && accuseSuspectId === activeCase.culpritId;
      const keySet = new Set(activeCase.keyEvidenceIds);
      const correctEvidenceCount = accuseEvidenceIds.filter((id) => keySet.has(id)).length;
      const falseEvidenceCount = accuseEvidenceIds.filter((id) => !keySet.has(id)).length;
      const chosenReasoning = activeCase.reasoningOptions.find(
        (r) => r.id === accuseReasoningId
      );
      const reasoningCorrect = !timedOut && Boolean(chosenReasoning?.isCorrect);

      const finalScore = calculateCaseScore({
        puzzleBonusEarned,
        culpritCorrect,
        correctEvidenceCount,
        totalKeyEvidence: activeCase.keyEvidenceIds.length,
        falseEvidenceCount,
        reasoningCorrect,
        wrongAttempts: finalWrongAttempts,
        hintsUsed,
      });

      const deductionsCorrect =
        (puzzleBonusEarned ? 1 : 0) +
        (culpritCorrect ? 1 : 0) +
        (reasoningCorrect ? 1 : 0);
      const totalTasks = 3 + activeCase.keyEvidenceIds.length;
      const correctAnswers = deductionsCorrect + correctEvidenceCount;
      const incorrectAnswers = Math.max(0, totalTasks - correctAnswers) + finalWrongAttempts;
      const accuracy =
        totalTasks > 0
          ? Math.round((correctAnswers / (totalTasks + finalWrongAttempts)) * 100)
          : 0;
      const timeTakenSeconds = Math.max(1, Math.round(elapsedMsRef.current / 1000));

      const culpritObj = activeCase.suspects.find((s) => s.id === activeCase.culpritId);

      const resultPayload = {
        userId: user?.id ?? 'guest',
        user: user ? { id: user.id ?? null, name: user.name ?? null } : null,
        gameId: DETECTIVES_CASE_CONFIG.gameId,
        gameName: DETECTIVES_CASE_CONFIG.title,
        gameTitle: DETECTIVES_CASE_CONFIG.title,
        caseId: activeCase.id,
        caseTitle: activeCase.title,
        caseNumber: activeCase.number,
        caseSolved: solved || culpritCorrect,
        timedOut,
        score: finalScore,
        accuracy,
        totalTasks,
        correctAnswers,
        correct: correctAnswers,
        incorrectAnswers,
        incorrect: incorrectAnswers,
        deductionsCorrect,
        deductionsIncorrect: (3 - deductionsCorrect) + finalWrongAttempts,
        evidenceSelectedCorrectly: correctEvidenceCount,
        evidenceTotal: activeCase.keyEvidenceIds.length,
        timeTakenSeconds,
        timeTakenMs: Math.round(elapsedMsRef.current),
        difficulty: activeCase.difficulty,
        hintsUsed,
        culpritName: culpritObj?.name || '',
        solutionSummary: activeCase.solutionSummary,
        completedAt: new Date().toISOString(),
      };

      const updatedStats = saveDetectiveResult(user, resultPayload);
      setStats(updatedStats);
      setReportData(resultPayload);
      setPhase('report');

      if (typeof onComplete === 'function') {
        onComplete(resultPayload);
      }
    },
    [
      activeCase,
      accuseSuspectId,
      accuseEvidenceIds,
      accuseReasoningId,
      puzzleBonusEarned,
      wrongAccusations,
      hintsUsed,
      user,
      onComplete,
    ]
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
          window.setTimeout(() => finishCase({ timedOut: true, solved: false }), 0);
        }
        return next;
      });
    }, 200);

    return () => window.clearInterval(intervalId);
  }, [phase, isPaused, finishCase]);

  // Evidence inspection
  const handleInspectClue = (clueId) => {
    setActiveClueId(clueId);
    setInspectedClues((prev) => {
      if (prev.has(clueId)) return prev;
      const next = new Set(prev);
      next.add(clueId);
      return next;
    });
  };

  // Compare selection
  const toggleCompareClue = (clueId) => {
    setCompareResult(null);
    setCompareIds((prev) => {
      if (prev.includes(clueId)) return prev.filter((id) => id !== clueId);
      if (prev.length >= 2) return [prev[1], clueId];
      return [...prev, clueId];
    });
  };

  const runComparison = () => {
    if (!activeCase || compareIds.length !== 2) return;
    const res = evaluateClueComparison(activeCase, compareIds[0], compareIds[1]);
    setCompareResult(res);
    if (res.status === 'match' || res.status === 'connected') {
      if (activeCase.format === 'comparison' && !puzzleBonusEarned) {
        setPuzzleBonusEarned(true);
      }
      // Also pin both clues nicely if not already pinned
      setPinnedIds((prev) => {
        const next = [...prev];
        compareIds.forEach((id) => {
          if (!next.includes(id)) next.push(id);
        });
        return next;
      });
    }
  };

  // Board pinning & connections
  const togglePinClue = (clueId) => {
    setBoardNotice(null);
    setPinnedIds((prev) => {
      if (prev.includes(clueId)) {
        setBoardLinks((links) =>
          links.filter(([a, b]) => a !== clueId && b !== clueId)
        );
        if (linkSourceId === clueId) setLinkSourceId(null);
        return prev.filter((id) => id !== clueId);
      }
      return [...prev, clueId];
    });
  };

  const handleBoardDrop = (e) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggingClueId;
    if (id && !pinnedIds.includes(id)) {
      setPinnedIds((prev) => [...prev, id]);
      setBoardNotice('Evidence pinned to the board. Click two pinned clues to connect them with string.');
    }
    setDraggingClueId(null);
  };

  const handleBoardNodeClick = (clueId) => {
    if (!linkSourceId) {
      setLinkSourceId(clueId);
      setBoardNotice('Now click another pinned clue to draw a connection.');
      return;
    }
    if (linkSourceId === clueId) {
      setLinkSourceId(null);
      setBoardNotice(null);
      return;
    }
    const exists = boardLinks.some(
      ([a, b]) => (a === linkSourceId && b === clueId) || (a === clueId && b === linkSourceId)
    );
    if (!exists) {
      const nextLinks = [...boardLinks, [linkSourceId, clueId]];
      setBoardLinks(nextLinks);
      const evaluation = evaluateClueComparison(activeCase, linkSourceId, clueId);
      if (evaluation.status === 'connected' || evaluation.status === 'match') {
        setBoardNotice(`Verified link! ${evaluation.message}`);
        if (activeCase.format === 'connection' || activeCase.format === 'deduction') {
          setPuzzleBonusEarned(true);
        }
      } else {
        setBoardNotice(`String connected. ${evaluation.message}`);
      }
    } else {
      setBoardNotice('Those two clues are already connected.');
    }
    setLinkSourceId(null);
  };

  const removeLink = (idx) => {
    setBoardLinks((prev) => prev.filter((_, i) => i !== idx));
  };

  // Timeline helpers
  const moveTimelineItem = (idx, dir) => {
    setTimelineStatus(null);
    setTimelineOrder((prev) => {
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
      return next;
    });
  };

  const verifyTimeline = () => {
    const isCorrect = timelineOrder.every((ev, idx) => ev.order === idx + 1);
    setPuzzleAttempts((n) => n + 1);
    if (isCorrect) {
      setTimelineStatus('correct');
      setPuzzleBonusEarned(true);
    } else {
      setTimelineStatus('wrong');
    }
  };

  // Contradiction check
  const verifyContradiction = () => {
    if (!activeCase?.contradiction || !contradictionPick) return;
    setPuzzleAttempts((n) => n + 1);
    if (contradictionPick === activeCase.contradiction.suspectId) {
      setContradictionStatus('correct');
      setPuzzleBonusEarned(true);
    } else {
      setContradictionStatus('wrong');
    }
  };

  // Reveal hint
  const handleRevealHint = () => {
    if (!activeCase) return;
    if (!hintPanelOpen) setHintPanelOpen(true);
    if (hintsUsed < DETECTIVES_CASE_CONFIG.maxHints && hintsUsed < activeCase.hints.length) {
      setHintsUsed((prev) => prev + 1);
    }
  };

  // Evidence multi-select for final accusation
  const toggleAccuseEvidence = (clueId) => {
    if (!activeCase) return;
    const maxSelect = activeCase.keyEvidenceIds.length;
    setAccuseEvidenceIds((prev) => {
      if (prev.includes(clueId)) return prev.filter((id) => id !== clueId);
      if (prev.length >= maxSelect) return prev;
      return [...prev, clueId];
    });
  };

  // Submit final accusation
  const handleSubmitAccusation = () => {
    if (!activeCase) return;
    const culpritCorrect = accuseSuspectId === activeCase.culpritId;
    const keySet = new Set(activeCase.keyEvidenceIds);
    const allKeySelected =
      accuseEvidenceIds.length === activeCase.keyEvidenceIds.length &&
      accuseEvidenceIds.every((id) => keySet.has(id));
    const reasoningObj = activeCase.reasoningOptions.find((r) => r.id === accuseReasoningId);
    const reasoningCorrect = Boolean(reasoningObj?.isCorrect);

    if (culpritCorrect && allKeySelected && reasoningCorrect) {
      finishCase({ solved: true, finalWrongAttempts: wrongAccusations });
      return;
    }

    const nextWrong = wrongAccusations + 1;
    setWrongAccusations(nextWrong);

    if (nextWrong >= DETECTIVES_CASE_CONFIG.maxAccusationAttempts) {
      finishCase({ solved: culpritCorrect, finalWrongAttempts: nextWrong });
      return;
    }

    const issues = [];
    if (!culpritCorrect) issues.push('the suspect does not match all the physical facts');
    if (!allKeySelected) issues.push('at least one piece of supporting evidence is incorrect or missing');
    if (!reasoningCorrect) issues.push('the logical conclusion does not fully align with the verified clues');

    setAccusationFeedback({
      type: 'error',
      message: `Not quite closed yet — ${issues.join(', ')}. You have 1 attempt remaining to revise your deduction before the file closes.`,
    });
  };

  const handleNextCase = () => {
    const idx = CASES.findIndex((c) => c.id === activeCase?.id);
    const next = idx >= 0 && idx + 1 < CASES.length ? CASES[idx + 1] : CASES[0];
    setDifficulty(next.difficulty);
    setSelectedCaseId(next.id);
    startCase(next);
  };

  const progressStats = useMemo(() => {
    if (!activeCase) return { inspected: 0, total: 0, pct: 0 };
    const total = activeCase.clues.length;
    const inspected = inspectedClues.size;
    return {
      inspected,
      total,
      pct: total > 0 ? Math.round((inspected / total) * 100) : 0,
    };
  }, [activeCase, inspectedClues]);

  /* ======================================================================
     STAGE 1: INTRO / CASE FILE SELECTION
     ====================================================================== */
  if (phase === 'intro') {
    const solvedCount = Object.values(stats.completedCases).filter((c) => c.solved).length;

    return (
      <div className="dc-root">
        <div className="dc-container">
          <div className="dc-paper-card dc-intro-header">
            <div className="dc-eyebrow-row">
              <span className="dc-stamp-pill">
                <Search size={13} /> MindQuest · Mystery &amp; Deduction
              </span>
              <div className="dc-eyebrow-right">
                {solvedCount > 0 && (
                  <span className="dc-meta-pill">
                    <Award size={13} /> {solvedCount} / {CASES.length} Solved
                  </span>
                )}
                {onBack && (
                  <button type="button" className="dc-ghost-btn" onClick={onBack}>
                    <ArrowLeft size={14} /> MindQuest
                  </button>
                )}
              </div>
            </div>

            <div className="dc-hero">
              <div className="dc-hero-icon">
                <MagnifyingGlassArt size={48} />
              </div>
              <div>
                <h1 className="dc-title">The Detective’s Case</h1>
                <p className="dc-subtitle">
                  Examine suspects, inspect physical evidence, link clues on your investigation board,
                  and build a watertight case across 12 original mysteries.
                </p>
              </div>
            </div>

            {/* Difficulty selector */}
            <div className="dc-diff-grid" role="radiogroup" aria-label="Select difficulty level">
              {DIFFICULTY_ORDER.map((diffKey) => {
                const cfg = DETECTIVES_CASE_CONFIG.difficulties[diffKey];
                const active = difficulty === diffKey;
                return (
                  <button
                    key={diffKey}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`dc-diff-btn ${active ? 'is-active' : ''}`}
                    onClick={() => handleSelectDifficulty(diffKey)}
                  >
                    <div className="dc-diff-top">
                      <strong>{cfg.label}</strong>
                      <span>{cfg.estTime}</span>
                    </div>
                    <small>{cfg.description}</small>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Case Files Grid */}
          <div className="dc-case-grid">
            {casesForDifficulty.map((c) => {
              const isSelected = previewCase?.id === c.id;
              const record = stats.completedCases[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`dc-folder-card ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => setSelectedCaseId(c.id)}
                >
                  <div className="dc-folder-tab">{c.number}</div>
                  <div className="dc-folder-body">
                    <div className="dc-folder-top">
                      <span className="dc-format-tag">{FORMAT_LABELS[c.format]}</span>
                      {record?.solved && (
                        <span className="dc-solved-tag">
                          <Check size={12} /> {record.bestScore}/100
                        </span>
                      )}
                    </div>
                    <h3>{c.title}</h3>
                    <p>{c.summary}</p>
                    <div className="dc-folder-meta">
                      <span><Users size={13} /> {c.suspects.length} suspects</span>
                      <span><FileText size={13} /> {c.clues.length} clues</span>
                      <span><Clock size={13} /> {c.estimatedTime}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Case Action Bar */}
          {previewCase && (
            <div className="dc-paper-card dc-launch-bar">
              <div>
                <div className="dc-launch-eyebrow">
                  {previewCase.number} · {DETECTIVES_CASE_CONFIG.difficulties[previewCase.difficulty].label} · {FORMAT_LABELS[previewCase.format]}
                </div>
                <strong className="dc-launch-title">{previewCase.title}</strong>
              </div>
              <div className="dc-launch-actions">
                <button type="button" className="dc-btn dc-btn-secondary" onClick={startTutorial}>
                  <BookOpen size={15} /> Practice Case
                </button>
                <button
                  type="button"
                  className="dc-btn dc-btn-primary"
                  onClick={() => startCase(previewCase)}
                >
                  Start Investigation <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ======================================================================
     PRACTICE TUTORIAL STAGE
     ====================================================================== */
  if (phase === 'tutorial') {
    const tut = TUTORIAL_CASE;
    return (
      <div className="dc-root">
        <div className="dc-container">
          <div className="dc-paper-card">
            <div className="dc-eyebrow-row">
              <span className="dc-stamp-pill">
                <BookOpen size={13} /> Warm-Up Case · {tut.number}
              </span>
              <button type="button" className="dc-ghost-btn" onClick={() => setPhase('intro')}>
                <ArrowLeft size={14} /> Back to Case Files
              </button>
            </div>
            <h2 className="dc-section-title">{tut.title}</h2>
            <p className="dc-body-text">{tut.summary}</p>

            <div className="dc-tut-grid">
              <div>
                <h3 className="dc-mini-heading">1. Read Suspect Statements</h3>
                <div className="dc-tut-list">
                  {tut.suspects.map((s) => (
                    <div key={s.id} className="dc-mini-suspect">
                      <SuspectPortrait portrait={s.portrait} size={52} />
                      <div>
                        <strong>{s.name}</strong> <span className="dc-role-muted">({s.role})</span>
                        <p className="dc-quote">“{s.statement}”</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="dc-mini-heading">2. Tap Both Clues to Inspect</h3>
                <div className="dc-tut-list">
                  {tut.clues.map((clue) => {
                    const isOpen = tutInspected.has(clue.id);
                    return (
                      <button
                        key={clue.id}
                        type="button"
                        className={`dc-mini-clue ${isOpen ? 'is-inspected' : ''}`}
                        onClick={() =>
                          setTutInspected((prev) => new Set([...prev, clue.id]))
                        }
                      >
                        <EvidenceIllustration type={clue.type} size={38} />
                        <div>
                          <strong>{clue.title}</strong>
                          <p>{isOpen ? clue.hiddenDetail : 'Tap to inspect under magnifying glass...'}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {tutInspected.size >= 2 && (
              <div className="dc-tut-check">
                <h3 className="dc-mini-heading">3. Spot the Contradiction</h3>
                <p className="dc-body-text">{tut.contradiction.prompt}</p>
                <div className="dc-choice-row">
                  {tut.suspects.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`dc-btn ${tutPick === s.id ? 'dc-btn-primary' : 'dc-btn-secondary'}`}
                      onClick={() => {
                        setTutPick(s.id);
                        setTutDone(s.id === tut.culpritId);
                      }}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>
                {tutPick && (
                  <div className={`dc-inline-alert ${tutDone ? 'is-success' : 'is-error'}`}>
                    {tutDone ? <Check size={16} /> : <AlertCircle size={16} />}
                    <span>
                      {tutDone
                        ? `Spot on! ${tut.reasoning}`
                        : 'Check Maya vs Kabir’s claim about spotless hands — try the other suspect.'}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="dc-tut-footer">
              <button type="button" className="dc-btn dc-btn-secondary" onClick={() => setPhase('intro')}>
                Choose a Case File
              </button>
              <button
                type="button"
                className="dc-btn dc-btn-primary"
                onClick={() => startCase(previewCase)}
              >
                Start {previewCase.number} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ======================================================================
     STAGE 5: CASE REPORT
     ====================================================================== */
  if (phase === 'report' && reportData && activeCase) {
    const feedbackMsg =
      reportData.score >= 85
        ? 'Remarkable detective work! Your deductions and supporting evidence formed an airtight case.'
        : reportData.score >= 60
        ? 'Solid investigation! You connected key facts well — double-check hidden details on red herrings to push higher.'
        : 'Case closed for review. Compare statements carefully against physical clues and timeline details on your next file.';

    return (
      <div className="dc-root">
        <div className="dc-container">
          <div className="dc-paper-card dc-report-card">
            <div className="dc-report-top">
              <div>
                <span className="dc-stamp-pill">
                  {reportData.caseNumber} · {DETECTIVES_CASE_CONFIG.difficulties[reportData.difficulty].label}
                </span>
                <h2 className="dc-report-title">{reportData.caseTitle}</h2>
                <p className="dc-body-text">
                  {reportData.timedOut
                    ? 'Time ran out before the accusation was finalized.'
                    : reportData.caseSolved
                    ? `Culprit correctly identified: ${reportData.culpritName}.`
                    : `Case closed. The true culprit was ${reportData.culpritName}.`}
                </p>
              </div>
              <WaxSealStamp solved={reportData.caseSolved} size={82} />
            </div>

            <div className="dc-score-banner">
              <div className="dc-score-num">
                {reportData.score}<span>/100</span>
              </div>
              <p className="dc-score-note">{feedbackMsg}</p>
            </div>

            <div className="dc-report-metrics">
              <div className="dc-metric-box">
                <span>Deductions Right</span>
                <strong>{reportData.deductionsCorrect} / 3</strong>
              </div>
              <div className="dc-metric-box">
                <span>Incorrect Deductions</span>
                <strong>{reportData.deductionsIncorrect}</strong>
              </div>
              <div className="dc-metric-box">
                <span>Evidence Accurate</span>
                <strong>{reportData.evidenceSelectedCorrectly} / {reportData.evidenceTotal}</strong>
              </div>
              <div className="dc-metric-box">
                <span>Accuracy</span>
                <strong>{reportData.accuracy}%</strong>
              </div>
              <div className="dc-metric-box">
                <span>Time Taken</span>
                <strong>{formatClock(reportData.timeTakenSeconds)}</strong>
              </div>
              <div className="dc-metric-box">
                <span>Hints Used</span>
                <strong>{reportData.hintsUsed} / {DETECTIVES_CASE_CONFIG.maxHints}</strong>
              </div>
            </div>

            <div className="dc-solution-box">
              <h3><ShieldCheck size={16} /> Verified Case Summary</h3>
              <p>{reportData.solutionSummary}</p>
              <div className="dc-key-clues-row">
                {activeCase.keyEvidenceIds.map((id) => {
                  const clue = activeCase.clues.find((c) => c.id === id);
                  if (!clue) return null;
                  return (
                    <span key={id} className="dc-evidence-chip">
                      <Check size={12} /> {clue.title}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="dc-disclaimer">
              Performance reflects accuracy and deductions on this specific puzzle set — not general intelligence.
            </div>

            <div className="dc-report-actions">
              <button type="button" className="dc-btn dc-btn-secondary" onClick={() => startCase(activeCase)}>
                <RotateCcw size={14} /> Replay Case
              </button>
              <button type="button" className="dc-btn dc-btn-secondary" onClick={() => setPhase('intro')}>
                All Case Files
              </button>
              <button type="button" className="dc-btn dc-btn-primary" onClick={handleNextCase}>
                Next Case <ArrowRight size={15} />
              </button>
              {onBack && (
                <button type="button" className="dc-ghost-btn" onClick={onBack}>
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
     STAGES 2–4: ACTIVE INVESTIGATION
     ====================================================================== */
  const activeClue = activeCase?.clues.find((c) => c.id === activeClueId) || activeCase?.clues[0];
  const selectedSuspect = activeCase?.suspects.find((s) => s.id === selectedSuspectId) || activeCase?.suspects[0];
  const lowTime = timeRemainingMs <= 60 * 1000;

  return (
    <div className="dc-root">
      <div className="dc-container">
        {/* Top Case Control Strip */}
        <div className="dc-toolbar">
          <div className="dc-toolbar-left">
            <button type="button" className="dc-icon-btn" onClick={() => setPhase('intro')} title="Back to Case Files" aria-label="Back to Case Files">
              <ArrowLeft size={16} />
            </button>
            <div>
              <div className="dc-toolbar-eyebrow">{activeCase.number} · {FORMAT_LABELS[activeCase.format]}</div>
              <div className="dc-toolbar-title">{activeCase.title}</div>
            </div>
          </div>

          <div className="dc-toolbar-right">
            <div className={`dc-timer ${lowTime ? 'is-low' : ''}`} aria-live="polite">
              <Clock size={14} />
              <span>{formatClock(timeRemainingMs / 1000)}</span>
            </div>
            <button
              type="button"
              className="dc-icon-btn"
              onClick={handleRevealHint}
              title="Reveal Hint (-5 pts)"
              aria-label={`Reveal Hint (${hintsUsed} of ${DETECTIVES_CASE_CONFIG.maxHints} used)`}
            >
              <Lightbulb size={16} />
              <span className="dc-hint-count">{DETECTIVES_CASE_CONFIG.maxHints - hintsUsed}</span>
            </button>
            <button
              type="button"
              className="dc-icon-btn"
              onClick={() => setIsPaused((p) => !p)}
              title={isPaused ? 'Resume Investigation' : 'Pause'}
              aria-label={isPaused ? 'Resume Investigation' : 'Pause Investigation'}
            >
              {isPaused ? <Play size={16} /> : <Pause size={16} />}
            </button>
            <button
              type="button"
              className="dc-icon-btn"
              onClick={() => startCase(activeCase)}
              title="Restart Case"
              aria-label="Restart Case"
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        {/* Case Progress Bar */}
        <div className="dc-progress-strip">
          <span className="dc-progress-label">
            Clues Inspected: <strong>{progressStats.inspected}/{progressStats.total}</strong>
          </span>
          <div className="dc-progress-track">
            <div className="dc-progress-fill" style={{ width: `${progressStats.pct}%` }} />
          </div>
          <span className="dc-progress-label">
            Board Pins: <strong>{pinnedIds.length}</strong>
          </span>
          {puzzleBonusEarned && (
            <span className="dc-bonus-pill"><Check size={12} /> Key Link Verified</span>
          )}
        </div>

        {/* Hint Drawer */}
        {hintPanelOpen && hintsUsed > 0 && (
          <div className="dc-hint-drawer" role="region" aria-label="Detective hints">
            <div className="dc-hint-head">
              <strong><Lightbulb size={14} /> Detective’s Notes ({hintsUsed}/{DETECTIVES_CASE_CONFIG.maxHints} hints · -5 pts each)</strong>
              <button type="button" className="dc-ghost-btn" onClick={() => setHintPanelOpen(false)}>
                Hide
              </button>
            </div>
            <ul>
              {activeCase.hints.slice(0, hintsUsed).map((h, i) => (
                <li key={i}><strong>Hint {i + 1}:</strong> {h}</li>
              ))}
            </ul>
            {hintsUsed < activeCase.hints.length && hintsUsed < DETECTIVES_CASE_CONFIG.maxHints && (
              <button type="button" className="dc-btn dc-btn-secondary dc-btn-sm" onClick={handleRevealHint}>
                Show Next Hint (-5 pts)
              </button>
            )}
          </div>
        )}

        {/* Brief */}
        <div className="dc-brief-bar">
          <strong>Case Brief:</strong> {activeCase.summary}
        </div>

        {/* Investigation Stage Tabs */}
        <div className="dc-tabs" role="tablist" aria-label="Investigation workspace">
          {[
            { id: 'suspects', label: `Suspects (${activeCase.suspects.length})`, Icon: Users },
            { id: 'evidence', label: `Evidence (${activeCase.clues.length})`, Icon: FileText },
            { id: 'board', label: `Board (${pinnedIds.length})`, Icon: Pin },
            {
              id: 'puzzle',
              label: activeCase.timeline ? 'Timeline' : activeCase.contradiction ? 'Contradictions' : 'Compare Clues',
              Icon: activeCase.timeline ? GitCommitHorizontal : Scale,
            },
            { id: 'accuse', label: 'Solve Mystery', Icon: ShieldCheck },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={`dc-tab ${activeTab === id ? 'is-active' : ''} ${id === 'accuse' ? 'is-solve' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Main Stage Surface */}
        <div className="dc-stage-wrap">
          {isPaused && (
            <div className="dc-pause-overlay" role="dialog" aria-label="Game paused">
              <div className="dc-pause-box">
                <h3>Investigation Paused</h3>
                <p>Your case timer and notes are safely held.</p>
                <div className="dc-pause-actions">
                  <button type="button" className="dc-btn dc-btn-primary" onClick={() => setIsPaused(false)}>
                    <Play size={15} /> Resume
                  </button>
                  <button type="button" className="dc-btn dc-btn-secondary" onClick={() => startCase(activeCase)}>
                    <RotateCcw size={15} /> Restart
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: SUSPECTS */}
          {activeTab === 'suspects' && (
            <div className="dc-suspects-layout">
              <div className="dc-suspect-list">
                {activeCase.suspects.map((s) => {
                  const flag = suspectFlags[s.id];
                  const active = selectedSuspect?.id === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`dc-suspect-card ${active ? 'is-active' : ''} ${flag === 'cleared' ? 'is-cleared' : ''} ${flag === 'poi' ? 'is-poi' : ''}`}
                      onClick={() => setSelectedSuspectId(s.id)}
                    >
                      <SuspectPortrait
                        portrait={s.portrait}
                        size={60}
                        cleared={flag === 'cleared'}
                        flagged={flag === 'poi'}
                      />
                      <div className="dc-suspect-meta">
                        <strong>{s.name}</strong>
                        <span>{s.role}</span>
                        {flag === 'poi' && <em className="dc-flag-tag is-poi">Person of Interest</em>}
                        {flag === 'cleared' && <em className="dc-flag-tag is-cleared">Cleared</em>}
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedSuspect && (
                <div className="dc-paper-card dc-dossier">
                  <div className="dc-dossier-head">
                    <SuspectPortrait
                      portrait={selectedSuspect.portrait}
                      size={84}
                      cleared={suspectFlags[selectedSuspect.id] === 'cleared'}
                      flagged={suspectFlags[selectedSuspect.id] === 'poi'}
                    />
                    <div>
                      <span className="dc-dossier-label">Suspect Dossier</span>
                      <h3>{selectedSuspect.name}</h3>
                      <p className="dc-role-muted">{selectedSuspect.role}</p>
                    </div>
                  </div>

                  <div className="dc-dossier-block">
                    <h4>Alibi / Statement</h4>
                    <blockquote className="dc-statement">“{selectedSuspect.statement}”</blockquote>
                  </div>
                  <div className="dc-dossier-block">
                    <h4>Observed Details</h4>
                    <p>{selectedSuspect.info}</p>
                  </div>
                  <div className="dc-dossier-block">
                    <h4>Possible Motive</h4>
                    <p>{selectedSuspect.motive}</p>
                  </div>

                  <div className="dc-dossier-actions">
                    <button
                      type="button"
                      className={`dc-btn dc-btn-sm ${suspectFlags[selectedSuspect.id] === 'poi' ? 'dc-btn-burgundy' : 'dc-btn-secondary'}`}
                      onClick={() =>
                        setSuspectFlags((prev) => ({
                          ...prev,
                          [selectedSuspect.id]: prev[selectedSuspect.id] === 'poi' ? null : 'poi',
                        }))
                      }
                    >
                      Flag as Person of Interest
                    </button>
                    <button
                      type="button"
                      className={`dc-btn dc-btn-sm ${suspectFlags[selectedSuspect.id] === 'cleared' ? 'dc-btn-teal' : 'dc-btn-secondary'}`}
                      onClick={() =>
                        setSuspectFlags((prev) => ({
                          ...prev,
                          [selectedSuspect.id]: prev[selectedSuspect.id] === 'cleared' ? null : 'cleared',
                        }))
                      }
                    >
                      Mark Cleared
                    </button>
                    <button
                      type="button"
                      className="dc-btn dc-btn-primary dc-btn-sm"
                      onClick={() => setActiveTab('evidence')}
                    >
                      Inspect Evidence <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: EVIDENCE */}
          {activeTab === 'evidence' && (
            <div className="dc-evidence-layout">
              <div className="dc-clue-grid">
                {activeCase.clues.map((clue) => {
                  const isInspected = inspectedClues.has(clue.id);
                  const isSelected = activeClue?.id === clue.id;
                  const isPinned = pinnedIds.includes(clue.id);
                  const inCompare = compareIds.includes(clue.id);

                  return (
                    <div
                      key={clue.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', clue.id);
                        setDraggingClueId(clue.id);
                      }}
                      className={`dc-clue-card ${isSelected ? 'is-active' : ''} ${isInspected ? 'is-inspected' : ''}`}
                      onClick={() => handleInspectClue(clue.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleInspectClue(clue.id);
                        }
                      }}
                    >
                      <div className="dc-clue-card-top">
                        <EvidenceIllustration type={clue.type} size={42} />
                        <div className="dc-clue-badges">
                          {isInspected && <span className="dc-tiny-tag is-inspected">Examined</span>}
                          {isPinned && <span className="dc-tiny-tag is-pinned"><Pin size={10} /> Pinned</span>}
                          {inCompare && <span className="dc-tiny-tag is-compare">Compare</span>}
                        </div>
                      </div>
                      <h4>{clue.title}</h4>
                      <p className="dc-clue-loc">{clue.location}</p>
                    </div>
                  );
                })}
              </div>

              {activeClue && (
                <div className="dc-paper-card dc-inspect-panel">
                  <div className="dc-inspect-head">
                    <EvidenceIllustration type={activeClue.type} size={56} />
                    <div>
                      <span className="dc-dossier-label">Evidence Locker · {activeClue.location}</span>
                      <h3>{activeClue.title}</h3>
                    </div>
                  </div>
                  <p className="dc-body-text">{activeClue.summary}</p>

                  {inspectedClues.has(activeClue.id) ? (
                    <div className="dc-forensic-box">
                      <div className="dc-forensic-label">
                        <Search size={14} /> Magnifying Glass Finding
                      </div>
                      <p>{activeClue.hiddenDetail}</p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="dc-btn dc-btn-primary"
                      onClick={() => handleInspectClue(activeClue.id)}
                    >
                      <Search size={15} /> Examine Closely
                    </button>
                  )}

                  <div className="dc-inspect-actions">
                    <button
                      type="button"
                      className={`dc-btn dc-btn-sm ${pinnedIds.includes(activeClue.id) ? 'dc-btn-teal' : 'dc-btn-secondary'}`}
                      onClick={() => togglePinClue(activeClue.id)}
                    >
                      <Pin size={14} /> {pinnedIds.includes(activeClue.id) ? 'Unpin from Board' : 'Pin to Board'}
                    </button>
                    <button
                      type="button"
                      className={`dc-btn dc-btn-sm ${compareIds.includes(activeClue.id) ? 'dc-btn-burgundy' : 'dc-btn-secondary'}`}
                      onClick={() => toggleCompareClue(activeClue.id)}
                    >
                      <Scale size={14} /> {compareIds.includes(activeClue.id) ? 'Remove from Compare' : 'Add to Compare'}
                    </button>
                  </div>

                  {/* Quick Side-by-Side Comparison Tray */}
                  {compareIds.length > 0 && (
                    <div className="dc-compare-tray">
                      <div className="dc-compare-head">
                        <strong>Compare Evidence ({compareIds.length}/2)</strong>
                        <button type="button" className="dc-ghost-btn" onClick={() => { setCompareIds([]); setCompareResult(null); }}>
                          Clear
                        </button>
                      </div>
                      <div className="dc-compare-slots">
                        {compareIds.map((id) => {
                          const c = activeCase.clues.find((x) => x.id === id);
                          return (
                            <span key={id} className="dc-compare-chip">{c?.title}</span>
                          );
                        })}
                      </div>
                      {compareIds.length === 2 && (
                        <button type="button" className="dc-btn dc-btn-primary dc-btn-sm" onClick={runComparison}>
                          Compare Pair
                        </button>
                      )}
                      {compareResult && (
                        <div className={`dc-inline-alert ${compareResult.status === 'match' || compareResult.status === 'connected' ? 'is-success' : 'is-neutral'}`}>
                          <strong>{compareResult.label}:</strong> {compareResult.message}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: INVESTIGATION BOARD */}
          {activeTab === 'board' && (
            <div className="dc-board-layout">
              <div className="dc-paper-card dc-board-sidebar">
                <h3 className="dc-mini-heading">Evidence Tray</h3>
                <p className="dc-hint-text">Drag onto the corkboard or click to pin/unpin. On the board, click two clues to connect them with string.</p>
                <div className="dc-tray-list">
                  {activeCase.clues.map((clue) => {
                    const isPinned = pinnedIds.includes(clue.id);
                    return (
                      <button
                        key={clue.id}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', clue.id);
                          setDraggingClueId(clue.id);
                        }}
                        className={`dc-tray-item ${isPinned ? 'is-pinned' : ''}`}
                        onClick={() => togglePinClue(clue.id)}
                      >
                        <Pin size={13} />
                        <span>{clue.title}</span>
                      </button>
                    );
                  })}
                </div>
                {boardLinks.length > 0 && (
                  <div className="dc-link-list">
                    <h4 className="dc-mini-heading">Connections ({boardLinks.length})</h4>
                    {boardLinks.map(([a, b], idx) => {
                      const ca = activeCase.clues.find((c) => c.id === a);
                      const cb = activeCase.clues.find((c) => c.id === b);
                      return (
                        <div key={`${a}-${b}`} className="dc-link-chip">
                          <span>{ca?.title} ↔ {cb?.title}</span>
                          <button type="button" onClick={() => removeLink(idx)} aria-label="Remove link">
                            <Unlink size={12} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div
                className="dc-corkboard"
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleBoardDrop}
                aria-label="Investigation board drop zone"
              >
                {/* SVG String Connections */}
                <svg className="dc-board-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  {boardLinks.map(([a, b]) => {
                    const ia = pinnedIds.indexOf(a);
                    const ib = pinnedIds.indexOf(b);
                    if (ia < 0 || ib < 0) return null;
                    const pa = BOARD_SLOTS[ia % BOARD_SLOTS.length];
                    const pb = BOARD_SLOTS[ib % BOARD_SLOTS.length];
                    const evalPair = evaluateClueComparison(activeCase, a, b);
                    const isVerified = evalPair.status === 'connected' || evalPair.status === 'match';
                    return (
                      <line
                        key={`${a}-${b}`}
                        x1={pa.x}
                        y1={pa.y}
                        x2={pb.x}
                        y2={pb.y}
                        stroke={isVerified ? '#245e5e' : '#7d2c36'}
                        strokeWidth={isVerified ? '1.1' : '0.85'}
                        strokeDasharray={isVerified ? undefined : '2 1.5'}
                      />
                    );
                  })}
                </svg>

                {pinnedIds.length === 0 ? (
                  <div className="dc-board-empty">
                    <Pin size={26} />
                    <p>Pin or drag clues here to map out connections between evidence.</p>
                  </div>
                ) : (
                  pinnedIds.map((id, idx) => {
                    const clue = activeCase.clues.find((c) => c.id === id);
                    if (!clue) return null;
                    const pos = BOARD_SLOTS[idx % BOARD_SLOTS.length];
                    const isSource = linkSourceId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`dc-board-note ${isSource ? 'is-linking' : ''}`}
                        style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                        onClick={() => handleBoardNodeClick(id)}
                      >
                        <span className="dc-pin-head" aria-hidden="true" />
                        <EvidenceIllustration type={clue.type} size={30} />
                        <strong>{clue.title}</strong>
                      </button>
                    );
                  })
                )}

                {boardNotice && (
                  <div className="dc-board-toast">{boardNotice}</div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: CASE PUZZLE (Timeline / Contradiction / Comparison) */}
          {activeTab === 'puzzle' && (
            <div className="dc-paper-card">
              {activeCase.timeline ? (
                <div>
                  <div className="dc-puzzle-head">
                    <span className="dc-format-tag"><GitCommitHorizontal size={13} /> Timeline Reconstruction</span>
                    {timelineStatus === 'correct' && (
                      <span className="dc-solved-tag"><Check size={12} /> +20 pts Earned</span>
                    )}
                  </div>
                  <h3 className="dc-section-title">Arrange Events in Chronological Order</h3>
                  <p className="dc-body-text">
                    Put the events from earliest (top) to latest (bottom) using the arrow buttons.
                  </p>

                  <div className="dc-timeline-list">
                    {timelineOrder.map((ev, idx) => (
                      <div
                        key={ev.id}
                        className={`dc-timeline-card ${timelineStatus === 'correct' ? 'is-correct' : ''}`}
                      >
                        <span className="dc-timeline-num">{idx + 1}</span>
                        <div className="dc-timeline-text">
                          <strong>{ev.label}</strong>
                          {timelineStatus === 'correct' && (
                            <span className="dc-timeline-time">{ev.timeLabel}</span>
                          )}
                        </div>
                        <div className="dc-timeline-arrows">
                          <button
                            type="button"
                            className="dc-icon-btn"
                            disabled={idx === 0 || timelineStatus === 'correct'}
                            onClick={() => moveTimelineItem(idx, -1)}
                            aria-label={`Move event ${idx + 1} up`}
                          >
                            <ArrowUp size={15} />
                          </button>
                          <button
                            type="button"
                            className="dc-icon-btn"
                            disabled={idx === timelineOrder.length - 1 || timelineStatus === 'correct'}
                            onClick={() => moveTimelineItem(idx, 1)}
                            aria-label={`Move event ${idx + 1} down`}
                          >
                            <ArrowDown size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="dc-puzzle-actions">
                    <button
                      type="button"
                      className="dc-btn dc-btn-primary"
                      disabled={timelineStatus === 'correct'}
                      onClick={verifyTimeline}
                    >
                      Verify Timeline Order
                    </button>
                    {timelineStatus === 'wrong' && (
                      <span className="dc-inline-alert is-error">
                        <AlertCircle size={15} /> Not in order yet (Attempt {puzzleAttempts}). Re-check timestamps in the inspected clues!
                      </span>
                    )}
                    {timelineStatus === 'correct' && (
                      <span className="dc-inline-alert is-success">
                        <Check size={15} /> Exact timeline verified! You earned the +20 pt deduction bonus.
                      </span>
                    )}
                  </div>
                </div>
              ) : activeCase.contradiction ? (
                <div>
                  <div className="dc-puzzle-head">
                    <span className="dc-format-tag"><Scale size={13} /> Contradiction Check</span>
                    {contradictionStatus === 'correct' && (
                      <span className="dc-solved-tag"><Check size={12} /> +20 pts Earned</span>
                    )}
                  </div>
                  <h3 className="dc-section-title">Spot the False Alibi</h3>
                  <p className="dc-body-text">{activeCase.contradiction.prompt}</p>

                  <div className="dc-contradiction-grid">
                    {activeCase.suspects.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className={`dc-contra-card ${contradictionPick === s.id ? 'is-selected' : ''}`}
                        onClick={() => {
                          setContradictionPick(s.id);
                          setContradictionStatus(null);
                        }}
                      >
                        <SuspectPortrait portrait={s.portrait} size={46} />
                        <div>
                          <strong>{s.name}</strong>
                          <p className="dc-quote">“{s.statement}”</p>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="dc-puzzle-actions">
                    <button
                      type="button"
                      className="dc-btn dc-btn-primary"
                      disabled={!contradictionPick || contradictionStatus === 'correct'}
                      onClick={verifyContradiction}
                    >
                      Flag Contradiction
                    </button>
                    {contradictionStatus === 'wrong' && (
                      <span className="dc-inline-alert is-error">
                        <AlertCircle size={15} /> That statement aligns with the records. Check the hidden details on the clues again!
                      </span>
                    )}
                    {contradictionStatus === 'correct' && (
                      <span className="dc-inline-alert is-success">
                        <Check size={15} /> {activeCase.contradiction.explanation}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="dc-puzzle-head">
                    <span className="dc-format-tag"><Link2 size={13} /> Evidence Comparison</span>
                    {puzzleBonusEarned && (
                      <span className="dc-solved-tag"><Check size={12} /> +20 pts Earned</span>
                    )}
                  </div>
                  <h3 className="dc-section-title">Compare Physical Evidence Side-by-Side</h3>
                  <p className="dc-body-text">
                    Select any two clues below to test whether they directly match or connect to expose the culprit.
                  </p>
                  <div className="dc-compare-grid">
                    {activeCase.clues.map((c) => {
                      const active = compareIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          className={`dc-compare-pick ${active ? 'is-selected' : ''}`}
                          onClick={() => toggleCompareClue(c.id)}
                        >
                          <EvidenceIllustration type={c.type} size={36} />
                          <div>
                            <strong>{c.title}</strong>
                            <small>{c.location}</small>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="dc-puzzle-actions">
                    <button
                      type="button"
                      className="dc-btn dc-btn-primary"
                      disabled={compareIds.length !== 2}
                      onClick={runComparison}
                    >
                      Compare Selected Pair ({compareIds.length}/2)
                    </button>
                    {compareResult && (
                      <span className={`dc-inline-alert ${compareResult.status === 'match' || compareResult.status === 'connected' ? 'is-success' : 'is-neutral'}`}>
                        <strong>{compareResult.label}:</strong> {compareResult.message}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SOLVE THE MYSTERY */}
          {activeTab === 'accuse' && (
            <div className="dc-paper-card dc-accuse-panel">
              <div className="dc-puzzle-head">
                <span className="dc-stamp-pill"><ShieldCheck size={13} /> Final Deduction</span>
                <span className="dc-meta-pill">
                  Attempts left: {DETECTIVES_CASE_CONFIG.maxAccusationAttempts - wrongAccusations}
                </span>
              </div>
              <h3 className="dc-section-title">Solve {activeCase.title}</h3>
              <p className="dc-body-text">
                Identify the responsible suspect, select the{' '}
                <strong>{activeCase.keyEvidenceIds.length} key pieces of evidence</strong>, and choose the
                logical conclusion linking them.
              </p>

              {/* Step 1: Culprit */}
              <div className="dc-accuse-step">
                <h4>1. Who is responsible?</h4>
                <div className="dc-accuse-suspects">
                  {activeCase.suspects.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`dc-accuse-suspect ${accuseSuspectId === s.id ? 'is-selected' : ''}`}
                      onClick={() => setAccuseSuspectId(s.id)}
                    >
                      <SuspectPortrait portrait={s.portrait} size={46} />
                      <strong>{s.name}</strong>
                      <span>{s.role}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Supporting Evidence */}
              <div className="dc-accuse-step">
                <h4>
                  2. Select {activeCase.keyEvidenceIds.length} Supporting Clues ({accuseEvidenceIds.length}/{activeCase.keyEvidenceIds.length})
                </h4>
                <div className="dc-accuse-clues">
                  {activeCase.clues.map((c) => {
                    const selected = accuseEvidenceIds.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        className={`dc-accuse-clue ${selected ? 'is-selected' : ''}`}
                        onClick={() => toggleAccuseEvidence(c.id)}
                      >
                        {selected ? <Check size={14} /> : <FileText size={14} />}
                        <span>{c.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Logical Connection */}
              <div className="dc-accuse-step">
                <h4>3. Choose the Logical Conclusion</h4>
                <div className="dc-reasoning-list">
                  {activeCase.reasoningOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`dc-reasoning-opt ${accuseReasoningId === opt.id ? 'is-selected' : ''}`}
                      onClick={() => setAccuseReasoningId(opt.id)}
                    >
                      <span className="dc-radio-dot" aria-hidden="true" />
                      <span>{opt.text}</span>
                    </button>
                  ))}
                </div>
              </div>

              {accusationFeedback && (
                <div className="dc-inline-alert is-error" style={{ marginBottom: 14 }}>
                  <AlertCircle size={16} />
                  <span>{accusationFeedback.message}</span>
                </div>
              )}

              <button
                type="button"
                className="dc-btn dc-btn-burgundy dc-submit-btn"
                disabled={
                  !accuseSuspectId ||
                  accuseEvidenceIds.length !== activeCase.keyEvidenceIds.length ||
                  !accuseReasoningId
                }
                onClick={handleSubmitAccusation}
              >
                <ShieldCheck size={16} /> Submit Final Accusation
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
