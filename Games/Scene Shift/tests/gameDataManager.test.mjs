import test from 'node:test';
import assert from 'node:assert/strict';
import { createGameDataManager } from '../js/core/gameDataManager.js';

function createMemoryAdapter() {
  let store = [];
  return {
    loadAll: () => [...store],
    saveAll: (items) => {
      store = [...items];
    },
    clear: () => {
      store = [];
    },
  };
}

test('GameDataManager saves and retrieves sessions with stats', () => {
  const manager = createGameDataManager({ adapter: createMemoryAdapter() });

  manager.saveSession({
    gameId: 'scene_shift',
    score: 300,
    accuracy: 75,
    difficulty: 'easy',
    correctChanges: 3,
    incorrectSelections: 1,
    missedChanges: 1,
    completionTimeMs: 42000,
    roundsCompleted: 5,
    timestamp: '2026-12-27T10:00:00.000Z',
  });

  manager.saveSession({
    gameId: 'scene_shift',
    score: 550,
    accuracy: 100,
    difficulty: 'medium',
    correctChanges: 10,
    incorrectSelections: 0,
    missedChanges: 0,
    completionTimeMs: 55000,
    roundsCompleted: 5,
    timestamp: '2026-12-27T11:00:00.000Z',
  });

  const sessions = manager.getSessions('scene_shift');
  assert.equal(sessions.length, 2);
  assert.equal(sessions[0].score, 550); // Newest first

  const stats = manager.getGameStats('scene_shift');
  assert.equal(stats.totalAttempts, 2);
  assert.equal(stats.personalBest, 550);
  assert.equal(stats.averageScore, 425);
  assert.equal(stats.averageAccuracy, 88);
  assert.equal(stats.bestAccuracy, 100);
  assert.equal(stats.trend, 'improving');

  const overall = manager.getOverallStats();
  assert.equal(overall.totalGamesPlayed, 2);
  assert.equal(overall.personalBestScore, 550);
});

test('GameDataManager rejects missing gameId and supports clearAll', () => {
  const manager = createGameDataManager({ adapter: createMemoryAdapter() });
  assert.throws(() => manager.saveSession({ score: 100 }), /gameId/);

  manager.saveSession({ gameId: 'scene_shift', score: 100, accuracy: 50 });
  assert.equal(manager.getSessions().length, 1);

  manager.clearAll();
  assert.equal(manager.getSessions().length, 0);
});
