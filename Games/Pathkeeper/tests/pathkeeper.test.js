import test from 'node:test';
import assert from 'node:assert/strict';

import { GameDataManager, calculateAccuracy } from '../src/services/gameDataManager.js';
import { DIFFICULTIES, GAME_ID, getRoundParameters } from '../src/games/pathkeeper/config.js';
import { generateRoute } from '../src/games/pathkeeper/routeGenerator.js';
import { PathkeeperEngine } from '../src/games/pathkeeper/engine.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

function createFakeTimerHarness() {
  let nextId = 1;
  let nowMs = 100000;
  const tasks = new Map();

  return {
    now: () => nowMs,
    setTimer(fn, ms) {
      const id = nextId++;
      tasks.set(id, { id, fn, runAt: nowMs + ms });
      return id;
    },
    clearTimer(id) {
      tasks.delete(id);
    },
    advanceBy(ms) {
      const target = nowMs + ms;
      while (true) {
        let earliest = null;
        for (const task of tasks.values()) {
          if (task.runAt <= target && (!earliest || task.runAt < earliest.runAt)) {
            earliest = task;
          }
        }
        if (!earliest) break;
        tasks.delete(earliest.id);
        nowMs = earliest.runAt;
        earliest.fn();
      }
      nowMs = target;
    },
    pendingCount() {
      return tasks.size;
    },
  };
}

test('calculateAccuracy handles zero attempts safely', () => {
  assert.equal(calculateAccuracy(0, 0), 0);
  assert.equal(calculateAccuracy(3, 4), 75);
  assert.equal(calculateAccuracy(2, 3), 66.7);
});

test('GameDataManager saves sessions, prevents duplicates, and tracks personal bests per difficulty', () => {
  const manager = new GameDataManager(createMemoryStorage());

  const first = manager.saveSession({
    sessionId: 's-1',
    gameId: GAME_ID,
    difficulty: 'medium',
    highestRoundCompleted: 3,
    totalCorrectChallenges: 3,
    totalCorrectSelections: 14,
    totalIncorrectAttempts: 1,
    totalSelections: 15,
    score: 420,
    completionTimeMs: 32000,
    outcome: 'failed',
  });

  assert.equal(first.duplicate, false);
  assert.equal(first.isNewBest, true);
  assert.equal(first.personalBest.highestRoundCompleted, 3);

  // Duplicate sessionId should not create a second record
  const dup = manager.saveSession({
    sessionId: 's-1',
    gameId: GAME_ID,
    difficulty: 'medium',
    highestRoundCompleted: 99,
    score: 9999,
  });
  assert.equal(dup.duplicate, true);
  assert.equal(manager.getSessions(GAME_ID, 'medium').length, 1);

  // Better run on same difficulty updates personal best
  const second = manager.saveSession({
    sessionId: 's-2',
    gameId: GAME_ID,
    difficulty: 'medium',
    highestRoundCompleted: 5,
    totalCorrectChallenges: 5,
    totalCorrectSelections: 25,
    totalIncorrectAttempts: 1,
    totalSelections: 26,
    score: 880,
    completionTimeMs: 55000,
    outcome: 'failed',
  });
  assert.equal(second.isNewBest, true);
  assert.equal(manager.getPersonalBest(GAME_ID, 'medium').highestRoundCompleted, 5);
  assert.equal(manager.getPersonalBest(GAME_ID, 'easy'), null);
});

test('Progressive parameters and routeGenerator produce connected, unique linear and branching routes', () => {
  for (const diffId of Object.keys(DIFFICULTIES)) {
    const r1 = getRoundParameters(diffId, 1);
    const r8 = getRoundParameters(diffId, 8);
    assert.ok(r8.mainLength >= r1.mainLength);
    assert.ok(r8.branches.length >= 1, `${diffId} should introduce branching by round 8`);
  }

  // Test 25 generated branching routes on 6x6
  for (let i = 0; i < 25; i++) {
    const route = generateRoute({
      gridSize: 6,
      mainLength: 7,
      branches: [2, 2],
      turnBias: 0.75,
    });

    const seen = new Set();
    for (let idx = 0; idx < route.steps.length; idx++) {
      const step = route.steps[idx];
      assert.ok(step.row >= 0 && step.row < 6);
      assert.ok(step.col >= 0 && step.col < 6);
      const key = `${step.row},${step.col}`;
      assert.equal(seen.has(key), false, 'Route must not contain duplicate cells');
      seen.add(key);

      if (idx > 0) {
        const prev = route.steps[idx - 1];
        const anchor =
          step.branchId !== prev.branchId ? route.steps[step.forkFromIndex] : prev;
        const dist = Math.abs(step.row - anchor.row) + Math.abs(step.col - anchor.col);
        assert.equal(dist, 1, 'Each step must be orthogonally adjacent to previous or fork cell');
      }
    }
  }
});

test('PathkeeperEngine handles observe -> reproduce -> evaluate -> next round, duplicate clicks, failure, and restart', () => {
  const manager = new GameDataManager(createMemoryStorage());
  const timers = createFakeTimerHarness();
  const engine = new PathkeeperEngine({
    dataManager: manager,
    now: timers.now,
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer,
  });

  engine.startRun('easy');
  assert.equal(engine.getState().phase, 'observing');
  assert.equal(engine.getState().round, 1);

  // Clicking during observe phase must be ignored
  engine.selectCell(0, 0);
  assert.equal(engine.getState().totalSelections, 0);

  // Advance enough for round 1 illumination to finish
  timers.advanceBy(10000);
  assert.equal(engine.getState().phase, 'reproducing');

  const route1 = engine.getState().currentRoute;
  // Duplicate click on first cell should not count twice
  engine.selectCell(route1.steps[0].row, route1.steps[0].col);
  engine.selectCell(route1.steps[0].row, route1.steps[0].col);
  assert.equal(engine.getState().totalSelections, 1);

  // Complete remaining cells of round 1
  for (let i = 1; i < route1.steps.length; i++) {
    engine.selectCell(route1.steps[i].row, route1.steps[i].col);
  }

  assert.equal(engine.getState().phase, 'evaluating');
  assert.equal(engine.getState().highestRoundCompleted, 1);
  assert.equal(engine.getState().totalCorrectChallenges, 1);
  assert.ok(engine.getState().score > 0);

  // Advance to round 2 observation, then reproduction
  timers.advanceBy(12000);
  assert.equal(engine.getState().round, 2);
  assert.equal(engine.getState().phase, 'reproducing');

  // Make an incorrect selection on round 2
  const route2 = engine.getState().currentRoute;
  const wrongCell = {
    row: (route2.steps[0].row + 1) % 4,
    col: (route2.steps[0].col + 1) % 4,
  };
  engine.selectCell(wrongCell.row, wrongCell.col);
  assert.equal(engine.getState().phase, 'evaluating');

  // Advance to results screen
  timers.advanceBy(2000);
  const resState = engine.getState();
  assert.equal(resState.phase, 'results');
  assert.equal(resState.highestRoundCompleted, 1);
  assert.equal(resState.totalIncorrectAttempts, 1);
  assert.equal(manager.getSessions(GAME_ID, 'easy').length, 1);

  // Restarting preserves difficulty, resets run state, and clears timers
  engine.restartRun();
  const restarted = engine.getState();
  assert.equal(restarted.difficulty, 'easy');
  assert.equal(restarted.round, 1);
  assert.equal(restarted.score, 0);
  assert.equal(restarted.highestRoundCompleted, 0);
  assert.equal(restarted.totalSelections, 0);
  assert.equal(restarted.phase, 'observing');

  engine.destroy();
  assert.equal(timers.pendingCount(), 0);
});
