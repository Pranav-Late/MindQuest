import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  GitFork,
  Play,
  Pause,
  RotateCcw,
  Lightbulb,
  Lock,
  Check,
  X,
  Clock,
  BookOpen,
  ArrowRight,
  Award,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import {
  LOGIC_CIRCUIT_CONFIG,
  TUTORIAL_PUZZLE,
  getPuzzleBank,
  isRotatable,
  evaluateCircuit,
  getHintTile,
  minTurnsBetween,
  calculatePuzzleScore,
  loadPerformanceStats,
  recordPerformanceResult,
  computeDeltas,
} from './logicCircuitPuzzles';
import './LogicCircuit.css';

const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'];

function formatSeconds(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '0.0s';
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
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

function getBasePathD(type) {
  switch (type) {
    case 'straight':
      return 'M 50 0 L 50 100';
    case 'corner':
      return 'M 50 0 L 50 50 L 100 50';
    case 'tee':
      return 'M 50 0 L 50 100 M 50 50 L 100 50';
    case 'cross':
      return 'M 50 0 L 50 100 M 0 50 L 100 50';
    case 'source':
      return 'M 50 50 L 100 50';
    case 'target':
      return 'M 50 50 L 0 50';
    default:
      return '';
  }
}

function renderTileSvg(tile, isPowered, isSolved, showGhost) {
  if (tile.type === 'empty') {
    return null;
  }

  if (tile.type === 'blocked') {
    return (
      <svg className="lc-tile-svg" viewBox="0 0 100 100" aria-hidden="true">
        <line x1="16" y1="84" x2="84" y2="16" stroke="#b9b4a7" strokeWidth="6" strokeLinecap="round" />
        <line x1="16" y1="50" x2="50" y2="16" stroke="#b9b4a7" strokeWidth="6" strokeLinecap="round" />
        <line x1="50" y1="84" x2="84" y2="50" stroke="#b9b4a7" strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }

  const d = getBasePathD(tile.type);
  const wireColor = isPowered ? '#0d8a75' : '#8ea5b8';
  const trackColor = isPowered ? 'rgba(13, 138, 117, 0.18)' : '#dbe6ee';
  const isTerminal = tile.type === 'source' || tile.type === 'target';
  const angle = tile.visualAngle ?? tile.rotation * 90;

  return (
    <svg className="lc-tile-svg" viewBox="0 0 100 100" aria-hidden="true">
      {/* Subtle ghost preview of solution orientation when hinted */}
      {showGhost && (
        <g transform={`rotate(${tile.solRot * 90} 50 50)`} opacity="0.32">
          <path
            d={d}
            fill="none"
            stroke="#b87324"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="8 7"
          />
        </g>
      )}

      <g
        className="lc-wire-group"
        style={{ transform: `rotate(${angle}deg)` }}
      >
        <path
          d={d}
          fill="none"
          stroke={trackColor}
          strokeWidth="22"
          strokeLinecap="butt"
          strokeLinejoin="round"
        />
        <path
          d={d}
          fill="none"
          stroke={wireColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {isPowered && isSolved && (
          <path
            d={d}
            className="lc-signal-dash"
            fill="none"
            stroke="#d7f0f2"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </g>

      {/* Center junction hub */}
      {tile.type === 'tee' || tile.type === 'cross' ? (
        <circle cx="50" cy="50" r="10" fill={wireColor} />
      ) : null}

      {/* Source node graphic */}
      {tile.type === 'source' && (
        <g>
          <circle cx="50" cy="50" r="22" fill="#fbf2e4" stroke="#b87324" strokeWidth="5" />
          <circle cx="50" cy="50" r="9" fill="#b87324" />
        </g>
      )}

      {/* Target node graphic */}
      {tile.type === 'target' && (
        <g>
          <circle
            cx="50"
            cy="50"
            r="22"
            fill={isPowered ? '#e7f4ee' : '#ffffff'}
            stroke={isPowered ? '#2a7e5f' : '#7b8794'}
            strokeWidth="5"
          />
          {isPowered ? (
            <path
              d="M 40 50 L 47 57 L 61 43"
              fill="none"
              stroke="#2a7e5f"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <circle cx="50" cy="50" r="7" fill="#9aa5b1" />
          )}
        </g>
      )}

      {!isTerminal && tile.locked && (
        <circle cx="50" cy="50" r="4" fill="#d9d5cb" />
      )}
    </svg>
  );
}

function hydrateTiles(puzzle) {
  return puzzle.tiles.map((t) => ({
    ...t,
    rotation: t.initRot,
    visualAngle: t.initRot * 90,
  }));
}

/**
 * Logic Circuit — MindQuest Visual-Spatial Reasoning Game
 *
 * Props:
 * - user: { id?, name?, email? } current signed-in user from host app
 * - onComplete: (result) => void called once when all puzzles finish
 * - initialDifficulty?: 'easy' | 'medium' | 'hard'
 */
export default function LogicCircuit({
  user = null,
  onComplete = null,
  initialDifficulty = 'easy',
}) {
  const safeInitialDiff = LOGIC_CIRCUIT_CONFIG.difficulties[initialDifficulty]
    ? initialDifficulty
    : 'easy';

  const [phase, setPhase] = useState('intro'); // 'intro' | 'tutorial' | 'playing' | 'report'
  const [difficulty, setDifficulty] = useState(safeInitialDiff);
  const [isPaused, setIsPaused] = useState(false);
  const [savedStats, setSavedStats] = useState(() =>
    loadPerformanceStats(user, safeInitialDiff)
  );

  // Session state
  const [sessionType, setSessionType] = useState('baseline');
  const [puzzles, setPuzzles] = useState([]);
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const [tiles, setTiles] = useState([]);
  const [moves, setMoves] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [activeHint, setActiveHint] = useState(null); // { tileId, message }
  const [timeRemainingMs, setTimeRemainingMs] = useState(
    LOGIC_CIRCUIT_CONFIG.puzzleTimeSeconds * 1000
  );
  const [puzzleOutcome, setPuzzleOutcome] = useState(null); // null | { status: 'solved'|'moves'|'timeout', score, elapsedMs }
  const [levelResults, setLevelResults] = useState([]);
  const [reportData, setReportData] = useState(null);

  // Tutorial state
  const [tutTiles, setTutTiles] = useState(() => hydrateTiles(TUTORIAL_PUZZLE));
  const [tutMoves, setTutMoves] = useState(0);

  // Refs for timer, pointer drag detection, and single-fire completion
  const lastTickRef = useRef(null);
  const puzzleActiveMsRef = useRef(0);
  const hintTimeoutRef = useRef(null);
  const pointerStartRef = useRef(null);
  const finishedRef = useRef(false);
  const currentPuzzle = puzzles[puzzleIndex] || null;

  useEffect(() => {
    setSavedStats(loadPerformanceStats(user, difficulty));
  }, [user, difficulty]);

  const clearHintTimer = useCallback(() => {
    if (hintTimeoutRef.current) {
      window.clearTimeout(hintTimeoutRef.current);
      hintTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => () => clearHintTimer(), [clearHintTimer]);

  const startTutorial = useCallback(() => {
    clearHintTimer();
    setTutTiles(hydrateTiles(TUTORIAL_PUZZLE));
    setTutMoves(0);
    setPhase('tutorial');
  }, [clearHintTimer]);

  const loadPuzzleAt = useCallback(
    (bank, idx) => {
      clearHintTimer();
      const target = bank[idx];
      if (!target) return;
      setPuzzleIndex(idx);
      setTiles(hydrateTiles(target));
      setMoves(0);
      setHintsUsed(0);
      setActiveHint(null);
      setPuzzleOutcome(null);
      setTimeRemainingMs(LOGIC_CIRCUIT_CONFIG.puzzleTimeSeconds * 1000);
      puzzleActiveMsRef.current = 0;
      lastTickRef.current = Date.now();
    },
    [clearHintTimer]
  );

  const startSession = useCallback(
    (targetDiff = difficulty) => {
      const existing = loadPerformanceStats(user, targetDiff);
      const isBaseline = !existing || existing.attempts === 0;
      const bank = getPuzzleBank(targetDiff, isBaseline);

      finishedRef.current = false;
      setSavedStats(existing);
      setSessionType(isBaseline ? 'baseline' : 'followup');
      setPuzzles(bank);
      setLevelResults([]);
      setReportData(null);
      setIsPaused(false);
      loadPuzzleAt(bank, 0);
      setPhase('playing');
    },
    [difficulty, user, loadPuzzleAt]
  );

  const resetCurrentPuzzle = useCallback(() => {
    if (!currentPuzzle || puzzleOutcome) return;
    clearHintTimer();
    setTiles(hydrateTiles(currentPuzzle));
    setMoves(0);
    setActiveHint(null);
  }, [currentPuzzle, puzzleOutcome, clearHintTimer]);

  const circuitState = useMemo(() => {
    if (phase === 'tutorial') {
      return evaluateCircuit(tutTiles, TUTORIAL_PUZZLE.rows, TUTORIAL_PUZZLE.cols);
    }
    if (!currentPuzzle || tiles.length === 0) {
      return { poweredIds: new Set(), targetsTotal: 0, targetsPowered: 0, solved: false };
    }
    return evaluateCircuit(tiles, currentPuzzle.rows, currentPuzzle.cols);
  }, [phase, tutTiles, tiles, currentPuzzle]);

  const finalizeCurrentPuzzle = useCallback(
    (status, finalMoves, finalHints) => {
      if (!currentPuzzle || puzzleOutcome) return;
      clearHintTimer();
      const solved = status === 'solved';
      const score = calculatePuzzleScore({
        difficulty,
        solved,
        moves: finalMoves,
        parMoves: currentPuzzle.parMoves,
        hintsUsed: finalHints,
      });
      const elapsedMs = Math.min(
        LOGIC_CIRCUIT_CONFIG.puzzleTimeSeconds * 1000,
        Math.round(puzzleActiveMsRef.current)
      );

      const outcome = {
        puzzleId: currentPuzzle.id,
        name: currentPuzzle.name,
        status,
        solved,
        score,
        moves: finalMoves,
        parMoves: currentPuzzle.parMoves,
        moveLimit: currentPuzzle.moveLimit,
        hintsUsed: finalHints,
        elapsedMs,
      };

      setPuzzleOutcome(outcome);
      setLevelResults((prev) => [...prev, outcome]);
    },
    [currentPuzzle, puzzleOutcome, difficulty, clearHintTimer]
  );

  // Per-puzzle countdown timer (90s)
  useEffect(() => {
    if (phase !== 'playing' || isPaused || puzzleOutcome) return undefined;
    lastTickRef.current = Date.now();

    const intervalId = window.setInterval(() => {
      const now = Date.now();
      const delta = now - (lastTickRef.current || now);
      lastTickRef.current = now;
      puzzleActiveMsRef.current += delta;

      setTimeRemainingMs((prev) => {
        const next = Math.max(0, prev - delta);
        if (next === 0) {
          window.clearInterval(intervalId);
          window.setTimeout(() => finalizeCurrentPuzzle('timeout', moves, hintsUsed), 0);
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [phase, isPaused, puzzleOutcome, finalizeCurrentPuzzle, moves, hintsUsed]);

  const togglePause = useCallback(() => {
    if (phase !== 'playing' || puzzleOutcome) return;
    setIsPaused((prev) => {
      if (prev) lastTickRef.current = Date.now();
      return !prev;
    });
  }, [phase, puzzleOutcome]);

  const rotateTile = useCallback(
    (tileId, direction = 1) => {
      if (phase === 'tutorial') {
        if (circuitState.solved) return;
        setTutTiles((prev) =>
          prev.map((t) => {
            if (t.id !== tileId || !isRotatable(t)) return t;
            const nextRot = (t.rotation + direction + 4) % 4;
            return {
              ...t,
              rotation: nextRot,
              visualAngle: t.visualAngle + direction * 90,
            };
          })
        );
        setTutMoves((m) => m + 1);
        return;
      }

      if (phase !== 'playing' || isPaused || puzzleOutcome || !currentPuzzle) return;

      const targetTile = tiles.find((t) => t.id === tileId);
      if (!targetTile || !isRotatable(targetTile)) return;

      const nextTiles = tiles.map((t) => {
        if (t.id !== tileId) return t;
        return {
          ...t,
          rotation: (t.rotation + direction + 4) % 4,
          visualAngle: t.visualAngle + direction * 90,
        };
      });
      const nextMoves = moves + 1;

      setTiles(nextTiles);
      setMoves(nextMoves);

      if (activeHint?.tileId === tileId) {
        const updatedTile = nextTiles.find((t) => t.id === tileId);
        if (updatedTile && minTurnsBetween(updatedTile.rotation, updatedTile.solRot, updatedTile.type) === 0) {
          setActiveHint(null);
          clearHintTimer();
        }
      }

      const evalAfter = evaluateCircuit(nextTiles, currentPuzzle.rows, currentPuzzle.cols);
      if (evalAfter.solved) {
        finalizeCurrentPuzzle('solved', nextMoves, hintsUsed);
      } else if (nextMoves >= currentPuzzle.moveLimit) {
        finalizeCurrentPuzzle('moves', nextMoves, hintsUsed);
      }
    },
    [
      phase,
      isPaused,
      puzzleOutcome,
      currentPuzzle,
      tiles,
      moves,
      hintsUsed,
      activeHint,
      circuitState.solved,
      clearHintTimer,
      finalizeCurrentPuzzle,
    ]
  );

  const handleRequestHint = () => {
    if (
      phase !== 'playing' ||
      isPaused ||
      puzzleOutcome ||
      hintsUsed >= LOGIC_CIRCUIT_CONFIG.maxHintsPerPuzzle
    ) {
      return;
    }
    const hintTile = getHintTile(tiles);
    if (!hintTile) return;

    const cwTurns = ((hintTile.solRot - hintTile.rotation) % 4 + 4) % 4;
    const isStraight = hintTile.type === 'straight';
    const turnText = isStraight
      ? '1 turn'
      : cwTurns === 3
        ? '1 turn counter-clockwise (drag left or Shift+click)'
        : `${cwTurns} turn${cwTurns > 1 ? 's' : ''} clockwise`;

    setHintsUsed((h) => h + 1);
    setActiveHint({
      tileId: hintTile.id,
      message: `Hint (-${LOGIC_CIRCUIT_CONFIG.hintPenaltyPoints} pts): Rotate the highlighted tile ${turnText}.`,
    });

    clearHintTimer();
    hintTimeoutRef.current = window.setTimeout(() => {
      setActiveHint(null);
    }, 4500);
  };

  const finishSession = useCallback(
    (finalResults) => {
      if (finishedRef.current) return;
      finishedRef.current = true;

      const totalLevels = finalResults.length;
      const completedLevels = finalResults.filter((r) => r.solved).length;
      const totalScore = finalResults.reduce((s, r) => s + r.score, 0);
      const totalMoves = finalResults.reduce((s, r) => s + r.moves, 0);
      const totalPar = finalResults.reduce(
        (s, r) => s + (r.solved ? r.parMoves : 0),
        0
      );
      const solvedMoves = finalResults.reduce(
        (s, r) => s + (r.solved ? r.moves : 0),
        0
      );
      const totalHints = finalResults.reduce((s, r) => s + r.hintsUsed, 0);
      const totalTimeMs = finalResults.reduce((s, r) => s + r.elapsedMs, 0);
      const accuracy = totalLevels > 0 ? Math.round((completedLevels / totalLevels) * 100) : 0;
      const moveEfficiency =
        solvedMoves > 0 ? Math.min(100, Math.round((totalPar / solvedMoves) * 100)) : 0;
      const avgResponseTimeMs =
        totalLevels > 0 ? Math.round(totalTimeMs / totalLevels) : 0;

      const sessionResult = {
        gameId: LOGIC_CIRCUIT_CONFIG.gameId,
        gameTitle: LOGIC_CIRCUIT_CONFIG.title,
        user: user ? { id: user.id ?? null, name: user.name ?? null } : null,
        difficulty,
        sessionType,
        score: totalScore,
        correct: completedLevels,
        incorrect: totalLevels - completedLevels,
        completedLevels,
        totalLevels,
        accuracy,
        moveEfficiency,
        totalMoves,
        hintsUsed: totalHints,
        totalTimeMs,
        avgResponseTimeMs,
        levels: finalResults,
        completedAt: new Date().toISOString(),
      };

      const updatedStats = recordPerformanceResult(user, difficulty, sessionResult);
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
    },
    [user, difficulty, sessionType, onComplete]
  );

  const handleNextPuzzle = () => {
    if (puzzleIndex + 1 >= puzzles.length) {
      finishSession(levelResults);
    } else {
      loadPuzzleAt(puzzles, puzzleIndex + 1);
    }
  };

  // Pointer drag vs tap handlers
  const handleTilePointerDown = (e, tile) => {
    if (!isRotatable(tile)) return;
    pointerStartRef.current = { id: tile.id, x: e.clientX, y: e.clientY, button: e.button };
  };

  const handleTilePointerUp = (e, tile) => {
    if (!isRotatable(tile) || !pointerStartRef.current) return;
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (start.id !== tile.id) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const threshold = 18;

    if (e.shiftKey || start.button === 2) {
      rotateTile(tile.id, -1);
    } else if (Math.abs(dx) >= threshold || Math.abs(dy) >= threshold) {
      if (Math.abs(dx) >= Math.abs(dy)) {
        rotateTile(tile.id, dx > 0 ? 1 : -1);
      } else {
        rotateTile(tile.id, dy > 0 ? 1 : -1);
      }
    } else {
      rotateTile(tile.id, 1);
    }
  };

  const diffInfo = LOGIC_CIRCUIT_CONFIG.difficulties[difficulty];

  // -----------------------
  // Helper: render grid board
  // -----------------------
  const renderBoard = (boardTiles, rows, cols, isSolved, isTut = false) => {
    const targets = boardTiles.filter((t) => t.type === 'target');
    const multipleTargets = targets.length > 1;
    let targetCounter = 0;

    return (
      <div className="lc-board-frame">
        <div
          className="lc-grid"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
          role="grid"
          aria-label={isTut ? 'Tutorial circuit board' : `${currentPuzzle?.name || 'Circuit'} grid`}
        >
          {boardTiles.map((tile) => {
            const rotatable = isRotatable(tile);
            const powered = circuitState.poweredIds.has(tile.id);
            const isHint = !isTut && activeHint?.tileId === tile.id;
            const isLockedPath =
              tile.locked &&
              (tile.type === 'straight' || tile.type === 'corner' || tile.type === 'tee');

            let terminalLabel = '';
            if (tile.type === 'source') terminalLabel = 'S';
            if (tile.type === 'target') {
              targetCounter += 1;
              terminalLabel = multipleTargets ? `E${targetCounter}` : 'E';
            }

            const classes = [
              'lc-tile',
              tile.type === 'empty' ? 'is-empty' : '',
              tile.type === 'blocked' ? 'is-blocked' : '',
              tile.type === 'source' ? 'is-source' : '',
              tile.type === 'target' ? 'is-target' : '',
              isLockedPath ? 'is-locked-path' : '',
              rotatable ? 'is-rotatable' : '',
              powered ? 'is-powered' : '',
              isHint ? 'is-hint' : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <button
                key={tile.id}
                type="button"
                className={classes}
                disabled={!rotatable || (!isTut && (isPaused || Boolean(puzzleOutcome)))}
                aria-label={
                  tile.type === 'blocked'
                    ? 'Blocked tile'
                    : tile.type === 'source'
                      ? 'Start terminal S'
                      : tile.type === 'target'
                        ? `Endpoint ${terminalLabel}, ${powered ? 'powered' : 'unpowered'}`
                        : isLockedPath
                          ? `Locked ${tile.type} tile`
                          : rotatable
                            ? `Rotatable ${tile.type} tile, row ${tile.row + 1} column ${tile.col + 1}`
                            : 'Empty cell'
                }
                onPointerDown={(e) => handleTilePointerDown(e, tile)}
                onPointerUp={(e) => handleTilePointerUp(e, tile)}
                onContextMenu={(e) => {
                  if (rotatable) e.preventDefault();
                }}
                onKeyDown={(e) => {
                  if (!rotatable) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    rotateTile(tile.id, e.shiftKey ? -1 : 1);
                  }
                }}
              >
                {renderTileSvg(tile, powered, isSolved, isHint)}
                {isLockedPath && (
                  <span className="lc-lock-badge" aria-hidden="true">
                    <Lock size={9} strokeWidth={2.5} />
                  </span>
                )}
                {terminalLabel && (
                  <span
                    className="lc-terminal-label"
                    style={{
                      color:
                        tile.type === 'source'
                          ? '#995c16'
                          : powered
                            ? '#2a7e5f'
                            : '#52606d',
                    }}
                  >
                    {terminalLabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // -----------------------
  // RENDER: INTRO
  // -----------------------
  if (phase === 'intro') {
    const nextIsBaseline = !savedStats || savedStats.attempts === 0;
    return (
      <div className="lc-root">
        <div className="lc-container">
          <div className="lc-card">
            <div className="lc-eyebrow-row">
              <span className="lc-badge">
                <GitFork size={13} />
                Visual-Spatial Reasoning
              </span>
              <span
                className={`lc-badge ${nextIsBaseline ? 'lc-badge-amber' : 'lc-badge-neutral'}`}
              >
                {nextIsBaseline
                  ? 'Baseline Assessment'
                  : `Follow-up · Attempt ${(savedStats?.attempts || 0) + 1}`}
              </span>
            </div>

            <div className="lc-title-row">
              <div className="lc-icon-mark" aria-hidden="true">
                <GitFork size={22} strokeWidth={2.1} />
              </div>
              <h1 className="lc-title">Logic Circuit</h1>
            </div>

            <p className="lc-subtitle">
              Plan connected pathways by rotating straight tracks, corners, and junctions
              to energize every target terminal from the starting node within the move
              limit.
            </p>

            <div className="lc-rule-strip">
              <div className="lc-rule-item">
                <div className="lc-rule-value">90s</div>
                <div className="lc-rule-label">Per puzzle</div>
              </div>
              <div className="lc-rule-item">
                <div className="lc-rule-value">4</div>
                <div className="lc-rule-label">Puzzles / run</div>
              </div>
              <div className="lc-rule-item">
                <div className="lc-rule-value">3</div>
                <div className="lc-rule-label">Optional hints</div>
              </div>
            </div>

            <p className="lc-section-label">Choose Difficulty</p>
            <div className="lc-diff-grid" role="radiogroup" aria-label="Difficulty level">
              {DIFFICULTY_ORDER.map((id) => {
                const info = LOGIC_CIRCUIT_CONFIG.difficulties[id];
                const selected = difficulty === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`lc-diff-card ${selected ? 'is-selected' : ''}`}
                    onClick={() => setDifficulty(id)}
                  >
                    <div>
                      <div className="lc-diff-title">{info.label}</div>
                      <div className="lc-diff-sub">{info.description}</div>
                    </div>
                    <span className="lc-diff-meta">{info.focusTag}</span>
                  </button>
                );
              })}
            </div>

            {savedStats && savedStats.attempts > 0 && (
              <div className="lc-saved-strip">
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

            <div className="lc-btn-row">
              <button
                type="button"
                className="lc-btn lc-btn-secondary"
                onClick={startTutorial}
              >
                <BookOpen size={17} />
                Tutorial
              </button>
              <button
                type="button"
                className="lc-btn lc-btn-primary"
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
      <div className="lc-root">
        <div className="lc-container">
          <div className="lc-card lc-hud-card">
            <div className="lc-hud-top" style={{ marginBottom: 0 }}>
              <span className="lc-badge">
                <BookOpen size={13} />
                Interactive Tutorial
              </span>
              <button
                type="button"
                className="lc-btn lc-btn-secondary lc-btn-compact"
                onClick={() => startSession(difficulty)}
              >
                Skip to Session
              </button>
            </div>
          </div>

          <div className="lc-card lc-stage-card">
            <div className="lc-stage-header">
              <div>
                <h2 className="lc-puzzle-name">Connect S to E</h2>
                <div className="lc-puzzle-meta">
                  Tap a tile (or drag left/right) to rotate 90° · Moves: {tutMoves}
                </div>
              </div>
              <button
                type="button"
                className="lc-icon-btn"
                onClick={() => {
                  setTutTiles(hydrateTiles(TUTORIAL_PUZZLE));
                  setTutMoves(0);
                }}
                aria-label="Reset tutorial puzzle"
                title="Reset"
              >
                <RotateCcw size={15} />
              </button>
            </div>

            {renderBoard(
              tutTiles,
              TUTORIAL_PUZZLE.rows,
              TUTORIAL_PUZZLE.cols,
              circuitState.solved,
              true
            )}

            <div className="lc-legend">
              <span className="lc-legend-item">
                <span className="lc-dot" style={{ background: '#b87324' }} /> Source (S)
              </span>
              <span className="lc-legend-item">
                <span className="lc-dot" style={{ background: '#2a7e5f' }} /> Energized Target (E)
              </span>
              <span className="lc-legend-item">
                <span className="lc-dot" style={{ background: '#1e6f78' }} /> Active Path
              </span>
              <span className="lc-legend-item">
                <Lock size={11} /> Fixed Tile
              </span>
            </div>

            {circuitState.solved ? (
              <div className="lc-outcome-box is-solved">
                <div className="lc-outcome-title">
                  <Check size={18} /> Circuit Complete!
                </div>
                <p className="lc-outcome-detail">
                  Great job — energized segments turn teal as soon as they connect to S.
                  On harder grids, watch for locked tiles and power all endpoints.
                </p>
                <div className="lc-btn-row">
                  <button
                    type="button"
                    className="lc-btn lc-btn-primary"
                    onClick={() => startSession(difficulty)}
                  >
                    <Play size={16} />
                    Begin {diffInfo.label} Session
                  </button>
                </div>
              </div>
            ) : (
              <div className="lc-hint-banner" style={{ marginTop: 14 }}>
                Rotate the disconnected track pieces until the path connects continuously from{' '}
                <strong>S</strong> to <strong>E</strong>.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // -----------------------
  // RENDER: PLAYING
  // -----------------------
  if (phase === 'playing' && currentPuzzle) {
    const secondsLeft = Math.ceil(timeRemainingMs / 1000);
    const isLowTime = secondsLeft <= 15;
    const progressPct = Math.max(
      0,
      Math.min(100, (timeRemainingMs / (LOGIC_CIRCUIT_CONFIG.puzzleTimeSeconds * 1000)) * 100)
    );
    const movesLeft = Math.max(0, currentPuzzle.moveLimit - moves);
    const runningScore = levelResults.reduce((s, r) => s + r.score, 0);
    const completedSoFar = levelResults.filter((r) => r.solved).length;
    const attemptedSoFar = levelResults.length;
    const liveAccuracy =
      attemptedSoFar > 0 ? Math.round((completedSoFar / attemptedSoFar) * 100) : 100;
    const hintsRemaining = LOGIC_CIRCUIT_CONFIG.maxHintsPerPuzzle - hintsUsed;

    return (
      <div className="lc-root">
        <div className="lc-container">
          <div className="lc-card lc-hud-card">
            <div className="lc-hud-top">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="lc-badge">{diffInfo.label}</span>
                <span className="lc-badge lc-badge-neutral">
                  Puzzle {puzzleIndex + 1} / {puzzles.length}
                </span>
              </div>

              <div className={`lc-timer-pill ${isLowTime ? 'is-low' : ''}`} aria-live="polite">
                <Clock size={15} />
                <span>{formatClock(secondsLeft)}</span>
              </div>

              <div className="lc-hud-actions">
                <button
                  type="button"
                  className="lc-icon-btn"
                  onClick={togglePause}
                  aria-label={isPaused ? 'Resume' : 'Pause'}
                  title={isPaused ? 'Resume' : 'Pause'}
                >
                  {isPaused ? <Play size={16} /> : <Pause size={16} />}
                </button>
                <button
                  type="button"
                  className="lc-icon-btn"
                  onClick={() => startSession(difficulty)}
                  aria-label="Restart session"
                  title="Restart session"
                >
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>

            <div className="lc-progress-track">
              <div
                className={`lc-progress-fill ${isLowTime ? 'is-low' : ''}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="lc-stats-bar">
              <div className="lc-stat-cell">
                <div className="lc-stat-val">{runningScore}</div>
                <div className="lc-stat-lbl">Score</div>
              </div>
              <div className="lc-stat-cell">
                <div
                  className={`lc-stat-val ${
                    movesLeft <= 2 ? 'is-danger' : movesLeft <= 4 ? 'is-warn' : ''
                  }`}
                >
                  {moves} / {currentPuzzle.moveLimit}
                </div>
                <div className="lc-stat-lbl">Moves</div>
              </div>
              <div className="lc-stat-cell">
                <div className="lc-stat-val">
                  {circuitState.targetsPowered} / {circuitState.targetsTotal}
                </div>
                <div className="lc-stat-lbl">Endpoints</div>
              </div>
              <div className="lc-stat-cell">
                <div className="lc-stat-val">
                  {attemptedSoFar > 0 ? `${liveAccuracy}%` : '—'}
                </div>
                <div className="lc-stat-lbl">Accuracy</div>
              </div>
            </div>
          </div>

          <div className="lc-card lc-stage-card">
            {isPaused && (
              <div className="lc-pause-overlay" role="dialog" aria-label="Game paused">
                <h2 className="lc-title" style={{ fontSize: 20 }}>
                  Puzzle Paused
                </h2>
                <p className="lc-subtitle" style={{ maxWidth: 300 }}>
                  Timer frozen. Resume when you are ready to continue planning your route.
                </p>
                <div className="lc-btn-row" style={{ width: '100%', maxWidth: 300, marginTop: 8 }}>
                  <button
                    type="button"
                    className="lc-btn lc-btn-secondary"
                    onClick={() => setPhase('intro')}
                  >
                    Exit
                  </button>
                  <button
                    type="button"
                    className="lc-btn lc-btn-primary"
                    onClick={togglePause}
                  >
                    <Play size={16} />
                    Resume
                  </button>
                </div>
              </div>
            )}

            <div className="lc-stage-header">
              <div>
                <h2 className="lc-puzzle-name">{currentPuzzle.name}</h2>
                <div className="lc-puzzle-meta">
                  Optimal par: {currentPuzzle.parMoves} moves · Tap or drag tiles to rotate
                </div>
              </div>

              <div className="lc-toolbar">
                <button
                  type="button"
                  className="lc-btn lc-btn-secondary lc-btn-compact"
                  onClick={handleRequestHint}
                  disabled={hintsRemaining <= 0 || Boolean(puzzleOutcome) || isPaused}
                >
                  <Lightbulb size={14} />
                  Hint ({hintsRemaining})
                </button>
                <button
                  type="button"
                  className="lc-btn lc-btn-secondary lc-btn-compact"
                  onClick={resetCurrentPuzzle}
                  disabled={Boolean(puzzleOutcome) || moves === 0 || isPaused}
                >
                  Reset
                </button>
              </div>
            </div>

            {renderBoard(
              tiles,
              currentPuzzle.rows,
              currentPuzzle.cols,
              Boolean(puzzleOutcome?.solved),
              false
            )}

            <div className="lc-legend">
              <span className="lc-legend-item">
                <span className="lc-dot" style={{ background: '#b87324' }} /> Source (S)
              </span>
              <span className="lc-legend-item">
                <span className="lc-dot" style={{ background: '#2a7e5f' }} /> Target (E)
              </span>
              <span className="lc-legend-item">
                <span className="lc-dot" style={{ background: '#1e6f78' }} /> Energized
              </span>
              <span className="lc-legend-item">
                <Lock size={11} /> Restricted
              </span>
            </div>

            {activeHint && !puzzleOutcome && (
              <div className="lc-hint-banner" role="status">
                {activeHint.message}
              </div>
            )}

            {puzzleOutcome && (
              <div
                className={`lc-outcome-box ${puzzleOutcome.solved ? 'is-solved' : 'is-failed'}`}
                role="status"
              >
                <div className="lc-outcome-title">
                  {puzzleOutcome.solved ? (
                    <>
                      <Check size={18} /> Circuit Completed · +{puzzleOutcome.score} pts
                    </>
                  ) : puzzleOutcome.status === 'moves' ? (
                    <>
                      <X size={18} /> Move Limit Reached
                    </>
                  ) : (
                    <>
                      <Clock size={18} /> Time Expired
                    </>
                  )}
                </div>
                <p className="lc-outcome-detail">
                  Moves: {puzzleOutcome.moves} (par {puzzleOutcome.parMoves}) · Hints:{' '}
                  {puzzleOutcome.hintsUsed} · Time: {formatSeconds(puzzleOutcome.elapsedMs)}
                </p>
                <div className="lc-btn-row" style={{ maxWidth: 280, margin: '0 auto' }}>
                  <button
                    type="button"
                    className="lc-btn lc-btn-primary"
                    onClick={handleNextPuzzle}
                  >
                    {puzzleIndex + 1 >= puzzles.length ? 'View Performance Report' : 'Next Puzzle'}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}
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

    return (
      <div className="lc-root">
        <div className="lc-container">
          <div className="lc-card">
            <div className="lc-eyebrow-row">
              <span className="lc-badge">
                <Award size={13} />
                Performance Report
              </span>
              <span className="lc-badge lc-badge-neutral">
                {diffInfo.label} ·{' '}
                {reportData.sessionType === 'baseline'
                  ? 'Baseline'
                  : `Attempt ${reportData.attempts}`}
              </span>
            </div>

            <h1 className="lc-title">Run Complete</h1>
            <p className="lc-subtitle">
              {user?.name ? `${user.name}, here` : 'Here'} is your summary across all{' '}
              {reportData.totalLevels} Logic Circuit puzzles.
            </p>

            <div className="lc-report-hero">
              <div>
                <div className="lc-hero-num">{reportData.score}</div>
                <div className="lc-hero-caption">
                  Total score ({reportData.completedLevels}/{reportData.totalLevels} solved)
                </div>
              </div>
              <div className="lc-hero-best">
                Highest score
                <strong>{reportData.highestScore}</strong>
              </div>
            </div>

            <div className="lc-metrics-grid">
              <div className="lc-metric-box">
                <div className="lc-metric-num">{reportData.accuracy}%</div>
                <div className="lc-metric-label">Accuracy</div>
              </div>
              <div className="lc-metric-box">
                <div className="lc-metric-num">{reportData.totalMoves}</div>
                <div className="lc-metric-label">Total Moves</div>
              </div>
              <div className="lc-metric-box">
                <div className="lc-metric-num">{reportData.moveEfficiency}%</div>
                <div className="lc-metric-label">Move Efficiency</div>
              </div>
              <div className="lc-metric-box">
                <div className="lc-metric-num">
                  {formatSeconds(reportData.totalTimeMs)}
                </div>
                <div className="lc-metric-label">Completion Time</div>
              </div>
              <div className="lc-metric-box">
                <div className="lc-metric-num">{reportData.hintsUsed}</div>
                <div className="lc-metric-label">Hints Used</div>
              </div>
              <div className="lc-metric-box">
                <div className="lc-metric-num">{reportData.attempts}</div>
                <div className="lc-metric-label">Total Attempts</div>
              </div>
            </div>

            {reportData.deltas && (
              <div className="lc-compare-box">
                <p className="lc-section-label" style={{ marginBottom: 2 }}>
                  Change vs. Baseline ({diffInfo.label})
                </p>
                <div style={{ fontSize: 12, color: 'var(--lc-ink-muted)' }}>
                  Baseline used an equivalent set of distinct grid layouts (Score:{' '}
                  {reportData.baseline.score}, Accuracy: {reportData.baseline.accuracy}%,
                  Avg/puzzle: {formatSeconds(reportData.baseline.avgResponseTimeMs)}).
                </div>
                <div className="lc-compare-grid">
                  <div className="lc-compare-item">
                    <div style={{ fontSize: 11, color: 'var(--lc-ink-muted)' }}>Score</div>
                    <div className={`lc-delta ${scoreDelta.cls}`}>
                      {scoreDelta.text}
                    </div>
                  </div>
                  <div className="lc-compare-item">
                    <div style={{ fontSize: 11, color: 'var(--lc-ink-muted)' }}>Accuracy</div>
                    <div className={`lc-delta ${accDelta.cls}`}>{accDelta.text}</div>
                  </div>
                  <div className="lc-compare-item">
                    <div style={{ fontSize: 11, color: 'var(--lc-ink-muted)' }}>
                      Avg. Time
                    </div>
                    <div className={`lc-delta ${rtDelta.cls}`}>{rtDelta.text}</div>
                  </div>
                </div>
              </div>
            )}

            <p className="lc-section-label">Puzzle Breakdown</p>
            <table className="lc-level-table">
              <thead>
                <tr>
                  <th>Puzzle</th>
                  <th>Status</th>
                  <th>Moves</th>
                  <th>Time</th>
                  <th style={{ textAlign: 'right' }}>Points</th>
                </tr>
              </thead>
              <tbody>
                {reportData.levels.map((lvl) => (
                  <tr key={lvl.puzzleId}>
                    <td>{lvl.name}</td>
                    <td>
                      <span
                        style={{
                          color: lvl.solved ? 'var(--lc-success)' : 'var(--lc-error)',
                          fontWeight: 600,
                        }}
                      >
                        {lvl.solved
                          ? 'Solved'
                          : lvl.status === 'moves'
                            ? 'Move Limit'
                            : 'Timeout'}
                      </span>
                    </td>
                    <td>
                      {lvl.moves} / {lvl.parMoves} par
                    </td>
                    <td>{formatSeconds(lvl.elapsedMs)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{lvl.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="lc-btn-row">
              <button
                type="button"
                className="lc-btn lc-btn-secondary"
                onClick={() => setPhase('intro')}
              >
                Change Difficulty
              </button>
              <button
                type="button"
                className="lc-btn lc-btn-primary"
                onClick={() => startSession(difficulty)}
              >
                <RotateCcw size={16} />
                Play Again
              </button>
            </div>

            <p className="lc-disclaimer">
              Performance reflects practice on this spatial-logic task and does not
              directly measure general intelligence.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
