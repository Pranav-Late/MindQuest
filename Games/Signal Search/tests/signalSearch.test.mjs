import test from 'node:test';
import assert from 'node:assert/strict';

import { generateRound, evaluateRound, LEVEL_CONFIGS } from '../js/games/signalSearch/engine.js';
import { getSymbolName } from '../js/games/signalSearch/symbols.js';
import { createGameDataManager, createLocalStorageAdapter } from '../js/core/gameDataManager.js';

function getOrthogonalNeighbors(index, gridSize) {
  const row = Math.floor(index / gridSize);
  const col = index % gridSize;
  const neighbors = [];
  if (row > 0) neighbors.push((row - 1) * gridSize + col);
  if (row < gridSize - 1) neighbors.push((row + 1) * gridSize + col);
  if (col > 0) neighbors.push(row * gridSize + (col - 1));
  if (col < gridSize - 1) neighbors.push(row * gridSize + (col + 1));
  return neighbors;
}

test('generateRound builds all 5 progressive levels with expected grid sizes and targets', () => {
  for (const cfg of LEVEL_CONFIGS) {
    const round = generateRound(cfg.level);
    assert.equal(round.level, cfg.level);
    assert.equal(round.cells.length, cfg.gridSize * cfg.gridSize);
    assert.ok(round.totalTargets > 0, `Level ${cfg.level} should have at least 1 target`);
    assert.equal(round.targetIndices.length, round.totalTargets);

    if (cfg.mode === 'multi') {
      assert.equal(round.targets.length, 2);
      const presentTargets = new Set(round.targetIndices.map((idx) => round.cells[idx]));
      assert.equal(presentTargets.size, 2, 'Level 4 must include instances of both target symbols');
    } else if (cfg.mode === 'conditional') {
      assert.equal(round.targets.length, 1);
      assert.ok(round.secondaryTarget);
    } else {
      assert.equal(round.targets.length, 1);
    }
  }
});

test('Level 5 conditional search only marks primary symbols orthogonally adjacent to secondary symbol', () => {
  const round = generateRound(5);
  const primary = round.targets[0];
  const secondary = round.secondaryTarget;
  const targetSet = new Set(round.targetIndices);

  round.cells.forEach((char, idx) => {
    const neighbors = getOrthogonalNeighbors(idx, round.gridSize);
    const hasAdjacentSecondary = neighbors.some((n) => round.cells[n] === secondary);
    if (char === primary && hasAdjacentSecondary) {
      assert.ok(targetSet.has(idx), `Cell ${idx} should be a valid conditional target`);
    } else {
      assert.ok(!targetSet.has(idx), `Cell ${idx} should NOT be a conditional target`);
    }
  });
});

test('evaluateRound computes exact hits, false alarms, missed targets, and cellStates', () => {
  const round = generateRound(2);
  const targets = round.targetIndices;
  const nonTargetIdx = round.cells.findIndex((_, idx) => !targets.includes(idx));

  // Select all targets except the last one, plus one non-target
  const selected = [...targets.slice(0, -1), nonTargetIdx];
  const result = evaluateRound(round, selected, 12000);

  assert.equal(result.correctSelections, targets.length - 1);
  assert.equal(result.incorrectSelections, 1);
  assert.equal(result.missedTargets, 1);
  assert.equal(result.cellStates[targets[0]], 'hit');
  assert.equal(result.cellStates[nonTargetIdx], 'false-alarm');
  assert.equal(result.cellStates[targets[targets.length - 1]], 'missed');
});

test('evaluateRound enforces accuracy-first scoring and handles empty selection', () => {
  const round = generateRound(1);

  const empty = evaluateRound(round, [], 5000);
  assert.equal(empty.correctSelections, 0);
  assert.equal(empty.missedTargets, round.totalTargets);
  assert.equal(empty.accuracy, 0);
  assert.equal(empty.score, 0);

  const perfect = evaluateRound(round, round.targetIndices, 10000);
  assert.equal(perfect.accuracy, 100);

  const allIndices = round.cells.map((_, i) => i);
  const spam = evaluateRound(round, allIndices, 500);
  assert.ok(spam.accuracy < 50, 'Selecting all cells should result in low accuracy');
  assert.ok(spam.score < perfect.score, 'Fast spamming must score lower than accurate play');
});

test('getSymbolName returns readable names for symbols', () => {
  assert.equal(getSymbolName('★'), 'Filled Star');
  assert.equal(getSymbolName('◆'), 'Filled Diamond');
});

test('gameDataManager saves, filters, aggregates stats, and clears sessions', () => {
  const adapter = createLocalStorageAdapter('test_ss_key');
  const manager = createGameDataManager({
    adapter,
    getCurrentUserId: () => 'user-42',
  });

  assert.throws(() => manager.saveSession({ score: 100 }), /valid gameId/);

  const s1 = manager.saveSession({
    gameId: 'signal-search',
    score: 1200,
    accuracy: 88,
    completionStatus: 'completed',
    levelReached: 5,
    correctSelections: 45,
    incorrectSelections: 3,
    missedTargets: 5,
    totalTargets: 50,
    completionTimeMs: 45000,
    roundsCompleted: 5,
    timestamp: '2026-12-28T01:00:00.000Z',
  });

  manager.saveSession({
    gameId: 'signal-search',
    userId: 'user-99',
    score: 1600,
    accuracy: 96,
    levelReached: 5,
    completionTimeMs: 35000,
    timestamp: '2026-12-28T02:00:00.000Z',
  });

  assert.equal(s1.userId, 'user-42');

  const user42Sessions = manager.getSessions({ gameId: 'signal-search', userId: 'user-42' });
  assert.equal(user42Sessions.length, 1);

  const allStats = manager.getStats({ gameId: 'signal-search' });
  assert.equal(allStats.totalSessions, 2);
  assert.equal(allStats.bestScore, 1600);
  assert.equal(allStats.averageScore, 1400);
  assert.equal(allStats.averageAccuracy, 92);

  manager.clearSessions();
  assert.equal(manager.getSessions().length, 0);
});
