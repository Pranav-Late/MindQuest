/**
 * Shared MindQuest Game Data Manager
 *
 * Centralizes session persistence, retrieval, and performance analytics across all games.
 * Uses a storage adapter pattern so localStorage can be replaced or synced with a
 * central database and authentication provider in future phases without changing game code.
 */

const STORAGE_KEY = 'mindquest_sessions_v1';

/**
 * Default localStorage adapter (falls back to in-memory store in non-browser/test environments).
 */
export function createLocalStorageAdapter(storageKey = STORAGE_KEY) {
  let memoryFallback = [];

  function getStorage() {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
    return null;
  }

  return {
    loadAll() {
      const storage = getStorage();
      if (!storage) {
        return [...memoryFallback];
      }
      try {
        const raw = storage.getItem(storageKey);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    },

    saveAll(sessions) {
      const storage = getStorage();
      if (!storage) {
        memoryFallback = [...sessions];
        return;
      }
      storage.setItem(storageKey, JSON.stringify(sessions));
    },

    clear() {
      const storage = getStorage();
      if (!storage) {
        memoryFallback = [];
        return;
      }
      storage.removeItem(storageKey);
    },
  };
}

/**
 * Create a GameDataManager instance.
 * @param {object} [options]
 * @param {object} [options.adapter] - Storage adapter implementing loadAll(), saveAll(), clear()
 * @param {() => string | null} [options.getCurrentUserId] - Optional auth provider hook
 */
export function createGameDataManager(options = {}) {
  const adapter = options.adapter || createLocalStorageAdapter();
  const getCurrentUserId = options.getCurrentUserId || (() => null);

  function normalizeSession(input) {
    if (!input || typeof input.gameId !== 'string' || !input.gameId.trim()) {
      throw new Error('Session must include a valid gameId.');
    }

    const score = Number.isFinite(Number(input.score)) ? Math.max(0, Math.round(Number(input.score))) : 0;
    const accuracy = Number.isFinite(Number(input.accuracy))
      ? Math.min(100, Math.max(0, Math.round(Number(input.accuracy))))
      : 0;

    return {
      id: input.id || `mq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      userId: input.userId !== undefined ? input.userId : getCurrentUserId(),
      gameId: input.gameId.trim(),
      score,
      accuracy,
      difficulty: input.difficulty || 'easy',
      correctChanges: Number(input.correctChanges ?? 0),
      incorrectSelections: Number(input.incorrectSelections ?? 0),
      missedChanges: Number(input.missedChanges ?? 0),
      completionTimeMs: Math.max(0, Math.round(Number(input.completionTimeMs ?? 0))),
      roundsCompleted: Number(input.roundsCompleted ?? 1),
      timestamp: input.timestamp || new Date().toISOString(),
    };
  }

  function saveSession(sessionInput) {
    const session = normalizeSession(sessionInput);
    const existing = adapter.loadAll();
    existing.push(session);
    adapter.saveAll(existing);
    return session;
  }

  function getSessions(gameId = null, userId = undefined) {
    const all = adapter.loadAll();
    return all
      .filter((s) => (gameId ? s.gameId === gameId : true))
      .filter((s) => (userId !== undefined ? s.userId === userId : true))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  function getGameStats(gameId) {
    const sessions = getSessions(gameId);
    const totalAttempts = sessions.length;

    if (totalAttempts === 0) {
      return {
        gameId,
        totalAttempts: 0,
        personalBest: 0,
        averageScore: 0,
        averageAccuracy: 0,
        bestAccuracy: 0,
        averageTimeMs: 0,
        recentSessions: [],
        trend: 'none',
      };
    }

    const personalBest = Math.max(...sessions.map((s) => s.score));
    const bestAccuracy = Math.max(...sessions.map((s) => s.accuracy));
    const totalScore = sessions.reduce((sum, s) => sum + s.score, 0);
    const totalAccuracy = sessions.reduce((sum, s) => sum + s.accuracy, 0);
    const totalTimeMs = sessions.reduce((sum, s) => sum + (s.completionTimeMs || 0), 0);

    // Simple performance trend comparing latest 3 vs previous 3 sessions
    let trend = 'steady';
    if (sessions.length >= 4) {
      const recentAvg = sessions.slice(0, 3).reduce((sum, s) => sum + s.score, 0) / 3;
      const olderSlice = sessions.slice(3, 6);
      const olderAvg = olderSlice.reduce((sum, s) => sum + s.score, 0) / olderSlice.length;
      if (recentAvg > olderAvg * 1.05) trend = 'improving';
      else if (recentAvg < olderAvg * 0.95) trend = 'declining';
    } else if (sessions.length >= 2) {
      if (sessions[0].score > sessions[1].score) trend = 'improving';
      else if (sessions[0].score < sessions[1].score) trend = 'declining';
    }

    return {
      gameId,
      totalAttempts,
      personalBest,
      averageScore: Math.round(totalScore / totalAttempts),
      averageAccuracy: Math.round(totalAccuracy / totalAttempts),
      bestAccuracy,
      averageTimeMs: Math.round(totalTimeMs / totalAttempts),
      recentSessions: sessions.slice(0, 10),
      trend,
    };
  }

  function getOverallStats() {
    const all = getSessions();
    const totalGamesPlayed = all.length;
    if (totalGamesPlayed === 0) {
      return {
        totalGamesPlayed: 0,
        averageAccuracy: 0,
        personalBestScore: 0,
        totalTimeMs: 0,
        gamesPlayedIds: [],
      };
    }

    const totalAccuracy = all.reduce((sum, s) => sum + s.accuracy, 0);
    const personalBestScore = Math.max(...all.map((s) => s.score));
    const totalTimeMs = all.reduce((sum, s) => sum + (s.completionTimeMs || 0), 0);
    const gamesPlayedIds = [...new Set(all.map((s) => s.gameId))];

    return {
      totalGamesPlayed,
      averageAccuracy: Math.round(totalAccuracy / totalGamesPlayed),
      personalBestScore,
      totalTimeMs,
      gamesPlayedIds,
    };
  }

  function clearAll() {
    adapter.clear();
  }

  return {
    saveSession,
    getSessions,
    getGameStats,
    getOverallStats,
    clearAll,
  };
}

export const gameDataManager = createGameDataManager();
