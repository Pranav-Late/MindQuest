import { DIFFICULTIES, GAME_ID, getRoundParameters } from './config.js';
import { generateRoute } from './routeGenerator.js';
import { calculateAccuracy, gameDataManager as defaultDataManager } from '../../services/gameDataManager.js';

function createSessionId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `pk-${crypto.randomUUID()}`;
  }
  return `pk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export class PathkeeperEngine {
  constructor({
    dataManager = defaultDataManager,
    rng = Math.random,
    now = () => Date.now(),
    setTimer = (fn, ms) => setTimeout(fn, ms),
    clearTimer = (id) => clearTimeout(id),
  } = {}) {
    this.dataManager = dataManager;
    this.rng = rng;
    this.now = now;
    this.setTimer = setTimer;
    this.clearTimer = clearTimer;

    this._listeners = new Set();
    this._timers = new Set();
    this._runToken = 0;
    this._sessionSaved = false;

    this.state = this._createInitialState('easy');
  }

  _createInitialState(difficultyId) {
    const cfg = DIFFICULTIES[difficultyId] || DIFFICULTIES.easy;
    return {
      phase: 'idle',
      difficulty: cfg.id,
      gridSize: cfg.gridSize,
      round: 0,
      highestRoundCompleted: 0,
      score: 0,
      totalCorrectChallenges: 0,
      totalCorrectSelections: 0,
      totalIncorrectAttempts: 0,
      totalSelections: 0,
      accuracy: 0,
      branchingRoundsCompleted: 0,
      maxRouteLength: 0,
      currentRoute: null,
      illuminatedIndex: -1,
      forkHighlightIndex: -1,
      playerSelections: [],
      feedback: null,
      sessionId: null,
      startedAt: null,
      startTimeMs: null,
      completionTimeMs: 0,
      outcome: null,
      personalBest: this.dataManager.getPersonalBest(GAME_ID, cfg.id),
      isNewBest: false,
    };
  }

  subscribe(listener) {
    this._listeners.add(listener);
    listener(this.getState());
    return () => this._listeners.delete(listener);
  }

  getState() {
    return {
      ...this.state,
      playerSelections: [...this.state.playerSelections],
    };
  }

  _emit() {
    const snapshot = this.getState();
    for (const listener of this._listeners) {
      listener(snapshot);
    }
  }

  _clearAllTimers() {
    for (const id of this._timers) {
      this.clearTimer(id);
    }
    this._timers.clear();
  }

  _schedule(fn, ms, token) {
    const id = this.setTimer(() => {
      this._timers.delete(id);
      if (token !== this._runToken) return;
      fn();
    }, ms);
    this._timers.add(id);
    return id;
  }

  setDifficulty(difficultyId) {
    if (!DIFFICULTIES[difficultyId]) return;
    if (this.state.phase !== 'idle' && this.state.phase !== 'results') return;
    this._clearAllTimers();
    this._runToken += 1;
    this.state = this._createInitialState(difficultyId);
    this._emit();
  }

  startRun(difficultyId = this.state.difficulty) {
    const cfg = DIFFICULTIES[difficultyId] || DIFFICULTIES.easy;
    this._clearAllTimers();
    this._runToken += 1;
    this._sessionSaved = false;

    const nowMs = this.now();
    this.state = {
      ...this._createInitialState(cfg.id),
      sessionId: createSessionId(),
      startedAt: new Date(nowMs).toISOString(),
      startTimeMs: nowMs,
      round: 1,
    };

    this._startRound(1, this._runToken);
  }

  restartRun() {
    this.startRun(this.state.difficulty);
  }

  returnToSetup() {
    this._clearAllTimers();
    this._runToken += 1;
    this._sessionSaved = false;
    this.state = this._createInitialState(this.state.difficulty);
    this._emit();
  }

  _startRound(roundNumber, token) {
    if (token !== this._runToken) return;

    const params = getRoundParameters(this.state.difficulty, roundNumber);
    const route = generateRoute({
      gridSize: params.gridSize,
      mainLength: params.mainLength,
      branches: params.branches,
      turnBias: params.turnBias,
      rng: this.rng,
    });

    this.state.phase = 'observing';
    this.state.round = roundNumber;
    this.state.gridSize = params.gridSize;
    this.state.currentRoute = route;
    this.state.illuminatedIndex = -1;
    this.state.forkHighlightIndex = -1;
    this.state.playerSelections = [];
    this.state.feedback =
      route.branchCount > 0
        ? {
            type: 'info',
            message: `Branching Route: Watch the main path, then ${route.branchCount === 1 ? 'its branch' : `${route.branchCount} branches`} from the highlighted fork.`,
          }
        : {
            type: 'info',
            message: 'Observe the illuminated path carefully.',
          };

    this._emit();

    // Begin illumination sequence after a short settle delay
    const initialDelay = 450;
    this._runIlluminationSequence(route, params, initialDelay, token);
  }

  _runIlluminationSequence(route, params, startDelay, token) {
    let cursorMs = startDelay;
    let prevBranchId = 0;

    route.steps.forEach((step, idx) => {
      if (step.branchId !== prevBranchId) {
        prevBranchId = step.branchId;
        const forkIdx = step.forkFromIndex;

        // Pause briefly and highlight the fork cell before the branch illuminates
        this._schedule(() => {
          this.state.illuminatedIndex = -1;
          this.state.forkHighlightIndex = forkIdx;
          this.state.feedback = {
            type: 'info',
            message: `Branch ${step.branchId} diverges from the amber fork cell.`,
          };
          this._emit();
        }, cursorMs, token);

        cursorMs += params.branchPauseMs;
      }

      // Turn cell ON
      this._schedule(() => {
        this.state.illuminatedIndex = idx;
        if (step.branchId === 0) {
          this.state.forkHighlightIndex = -1;
        }
        this._emit();
      }, cursorMs, token);

      cursorMs += params.illuminateMs;

      // Turn cell OFF
      this._schedule(() => {
        this.state.illuminatedIndex = -1;
        this._emit();
      }, cursorMs, token);

      cursorMs += params.gapMs;
    });

    // Transition to Reproduce phase
    this._schedule(() => {
      this.state.phase = 'reproducing';
      this.state.illuminatedIndex = -1;
      this.state.forkHighlightIndex = -1;
      this.state.feedback =
        route.branchCount > 0
          ? {
              type: 'info',
              message: 'Select the main path in order, then select each branch in order.',
            }
          : {
              type: 'info',
              message: 'Your turn — select the cells in the exact order shown.',
            };
      this._emit();
    }, cursorMs + 120, token);
  }

  selectCell(row, col) {
    if (this.state.phase !== 'reproducing') return;
    const route = this.state.currentRoute;
    if (!route) return;

    // Prevent unintended duplicate selections
    const alreadySelected = this.state.playerSelections.some(
      (sel) => sel.row === row && sel.col === col
    );
    if (alreadySelected) return;

    const expectedIndex = this.state.playerSelections.length;
    const expectedStep = route.steps[expectedIndex];
    if (!expectedStep) return;

    this.state.totalSelections += 1;

    const isCorrect = expectedStep.row === row && expectedStep.col === col;

    if (isCorrect) {
      this.state.totalCorrectSelections += 1;
      this.state.accuracy = calculateAccuracy(
        this.state.totalCorrectSelections,
        this.state.totalSelections
      );

      this.state.playerSelections.push({
        row,
        col,
        stepIndex: expectedIndex,
        branchId: expectedStep.branchId,
      });

      // Check if next step enters a branch so we can show the fork anchor hint
      const nextStep = route.steps[expectedIndex + 1];
      if (nextStep && nextStep.branchId !== expectedStep.branchId) {
        this.state.forkHighlightIndex = nextStep.forkFromIndex;
        this.state.feedback = {
          type: 'info',
          message: `Main path complete! Now trace Branch ${nextStep.branchId} from the amber fork.`,
        };
      } else if (nextStep && nextStep.branchId > 0) {
        this.state.forkHighlightIndex = nextStep.forkFromIndex;
      } else {
        this.state.forkHighlightIndex = -1;
      }

      // Check if entire route is completed
      if (this.state.playerSelections.length === route.steps.length) {
        this._handleRoundSuccess();
      } else {
        this._emit();
      }
    } else {
      this.state.totalIncorrectAttempts += 1;
      this.state.accuracy = calculateAccuracy(
        this.state.totalCorrectSelections,
        this.state.totalSelections
      );
      this._handleRoundFailure({ row, col }, expectedStep);
    }
  }

  _handleRoundSuccess() {
    const token = this._runToken;
    const route = this.state.currentRoute;
    const params = getRoundParameters(this.state.difficulty, this.state.round);

    this.state.phase = 'evaluating';
    this.state.forkHighlightIndex = -1;
    this.state.totalCorrectChallenges += 1;
    this.state.highestRoundCompleted = Math.max(
      this.state.highestRoundCompleted,
      this.state.round
    );
    if (route.branchCount > 0) {
      this.state.branchingRoundsCompleted += 1;
    }
    this.state.maxRouteLength = Math.max(this.state.maxRouteLength, route.steps.length);

    const roundPoints = Math.round(
      (route.steps.length * 25 + this.state.round * 15) * params.scoreMultiplier
    );
    this.state.score += roundPoints;

    this.state.feedback = {
      type: 'success',
      message: `Round ${this.state.round} cleared! +${roundPoints} pts`,
    };
    this._emit();

    this._schedule(() => {
      this._startRound(this.state.round + 1, token);
    }, 950, token);
  }

  _handleRoundFailure(wrongCell, expectedStep) {
    const token = this._runToken;
    this.state.phase = 'evaluating';
    this.state.forkHighlightIndex = -1;
    this.state.feedback = {
      type: 'error',
      message: 'Incorrect cell! Showing the expected next step...',
      wrongCell,
      expectedCell: { row: expectedStep.row, col: expectedStep.col },
    };
    this._emit();

    this._schedule(() => {
      this._finishRun('failed', token);
    }, 1150, token);
  }

  endRun(outcome = 'ended') {
    if (this.state.phase === 'idle' || this.state.phase === 'results') return;
    this._clearAllTimers();
    this._runToken += 1;
    this._finishRun(outcome, this._runToken);
  }

  _finishRun(outcome, token) {
    if (token !== this._runToken) return;
    this._clearAllTimers();

    const nowMs = this.now();
    const completionTimeMs = this.state.startTimeMs
      ? Math.max(0, nowMs - this.state.startTimeMs)
      : 0;

    this.state.phase = 'results';
    this.state.outcome = outcome;
    this.state.completionTimeMs = completionTimeMs;
    this.state.illuminatedIndex = -1;
    this.state.forkHighlightIndex = -1;

    if (!this._sessionSaved && this.state.sessionId) {
      this._sessionSaved = true;
      const hasRealPlay = this.state.totalSelections > 0;
      const normalizedScore = hasRealPlay
        ? Math.max(0, Math.min(100, Math.round(
            this.state.accuracy * 0.65 + Math.min(35, this.state.highestRoundCompleted * 8)
          )))
        : 0;

      const saveResult = this.dataManager.saveSession({
        sessionId: this.state.sessionId,
        gameId: GAME_ID,
        difficulty: this.state.difficulty,
        highestRoundCompleted: this.state.highestRoundCompleted,
        totalCorrectChallenges: this.state.totalCorrectChallenges,
        totalCorrectSelections: this.state.totalCorrectSelections,
        totalIncorrectAttempts: this.state.totalIncorrectAttempts,
        totalSelections: this.state.totalSelections,
        accuracy: this.state.accuracy,
        score: this.state.score,
        completionTimeMs,
        outcome,
        startedAt: this.state.startedAt,
        completedAt: new Date(nowMs).toISOString(),
        metadata: {
          branchingRoundsCompleted: this.state.branchingRoundsCompleted,
          maxRouteLength: this.state.maxRouteLength,
          gridSize: this.state.gridSize,
          normalizedScore,
        },
      });

      this.state.isNewBest = saveResult.isNewBest;
      this.state.personalBest = saveResult.personalBest;
      this.state.normalizedScore = normalizedScore;

      // Only emit mq:gameComplete to parent shell if the player genuinely played at least one step
      if (
        hasRealPlay &&
        typeof window !== 'undefined' &&
        window.parent &&
        window.parent !== window
      ) {
        try {
          window.parent.postMessage(
            {
              type: 'mq:gameComplete',
              payload: {
                result: {
                  gameId: GAME_ID,
                  roundId: this.state.sessionId,
                  hasScoring: true,
                  score: normalizedScore,
                  rawScore: this.state.score,
                  accuracy: Math.max(0, Math.min(100, Math.round(this.state.accuracy))),
                  completionTimeMs,
                  difficulty: this.state.difficulty,
                  roundsCompleted: this.state.highestRoundCompleted,
                  completedAt: new Date(nowMs).toISOString(),
                },
              },
            },
            window.location.origin
          );
        } catch {
          // Ignore cross-origin frame restriction errors
        }
      }
    }

    this._emit();
  }

  destroy() {
    this._clearAllTimers();
    this._runToken += 1;
    this._listeners.clear();
  }
}
