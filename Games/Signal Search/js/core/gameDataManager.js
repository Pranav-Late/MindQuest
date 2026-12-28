/**
 * Shared MindQuest Game Data Manager
 *
 * Centralizes session persistence, retrieval, and performance analytics across all games.
 * Uses a storage adapter pattern so localStorage can be replaced or synced with a
 * central database and authentication provider without changing game code.
 */

const STORAGE_KEY = 'mindquest_sessions_v1';

/**
 * Create a localStorage-backed adapter with an in-memory fallback for tests/SSR.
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
  const getCurrentUserId = options.getCurrentUserId || (() => 'local-guest');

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
      completionStatus: input.completionStatus || 'completed',
      levelReached: Number(input.levelReached ?? 1),
      difficulty: input.difficulty || 'progressive',
      correctSelections: Number(input.correctSelections ?? 0),
      incorrectSelections: Number(input.incorrectSelections ?? 0),
      missedTargets: Number(input.missedTargets ?? 0),
      totalTargets: Number(input.totalTargets ?? 0),
      completionTimeMs: Math.max(0, Math.round(Number(input.completionTimeMs ?? 0))),
      roundsCompleted: Number(input.roundsCompleted ?? 1),
      metrics: input.metrics && typeof input.metrics === 'object' ? { ...input.metrics } : {},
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

  function getSessions(filter = {}) {
    const all = adapter.loadAll();
    return all
      .filter((item) => {
        if (filter.gameId && item.gameId !== filter.gameId) return false;
        if (filter.userId !== undefined && item.userId !== filter.userId) return false;
        return true;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  function getStats(filter = {}) {
    const sessions = getSessions(filter);
    if (sessions.length === 0) {
      return {
        totalSessions: 0,
        bestScore: 0,
        averageScore: 0,
        averageAccuracy: 0,
        averageTimeMs: 0,
        highestLevel: 0,
      };
    }

    const totalSessions = sessions.length;
    const bestScore = Math.max(...sessions.map((s) => s.score));
    const averageScore = Math.round(sessions.reduce((sum, s) => sum + s.score, 0) / totalSessions);
    const averageAccuracy = Math.round(sessions.reduce((sum, s) => sum + s.accuracy, 0) / totalSessions);
    const averageTimeMs = Math.round(sessions.reduce((sum, s) => sum + s.completionTimeMs, 0) / totalSessions);
    const highestLevel = Math.max(...sessions.map((s) => s.levelReached || 1));

    return {
      totalSessions,
      bestScore,
      averageScore,
      averageAccuracy,
      averageTimeMs,
      highestLevel,
    };
  }

  function clearSessions() {
    adapter.clear();
  }

  return {
    saveSession,
    getSessions,
    getStats,
    clearSessions,
  };
}

export const gameDataManager = createGameDataManager();
