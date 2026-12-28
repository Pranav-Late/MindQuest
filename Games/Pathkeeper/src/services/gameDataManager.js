/**
 * MindQuest Shared Game Data Manager
 * Centralizes session persistence and personal-best tracking across all MindQuest games.
 */

const SESSIONS_STORAGE_KEY = 'mindquest_sessions_v1';
const PERSONAL_BESTS_STORAGE_KEY = 'mindquest_personal_bests_v1';

function createDefaultStorage() {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  const memory = new Map();
  return {
    getItem(key) {
      return memory.has(key) ? memory.get(key) : null;
    },
    setItem(key, value) {
      memory.set(key, String(value));
    },
    removeItem(key) {
      memory.delete(key);
    },
  };
}

export function calculateAccuracy(correctSelections, totalSelections) {
  if (!totalSelections || totalSelections <= 0) {
    return 0;
  }
  const ratio = (correctSelections / totalSelections) * 100;
  return Math.round(ratio * 10) / 10;
}

export class GameDataManager {
  constructor(storage = createDefaultStorage()) {
    this.storage = storage;
  }

  _readJson(key, fallback) {
    try {
      const raw = this.storage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  _writeJson(key, value) {
    this.storage.setItem(key, JSON.stringify(value));
  }

  /**
   * Saves a completed game session and updates personal bests if beaten.
   * Prevents duplicate saves for the same sessionId.
   */
  saveSession(sessionInput) {
    if (!sessionInput || !sessionInput.gameId || !sessionInput.sessionId) {
      throw new Error('Invalid session payload: gameId and sessionId are required.');
    }

    const sessions = this._readJson(SESSIONS_STORAGE_KEY, []);
    const existing = sessions.find((s) => s.sessionId === sessionInput.sessionId);
    if (existing) {
      const currentBest = this.getPersonalBest(existing.gameId, existing.difficulty);
      return {
        session: existing,
        isNewBest: false,
        personalBest: currentBest,
        duplicate: true,
      };
    }

    const totalSelections = Math.max(0, Number(sessionInput.totalSelections) || 0);
    const totalCorrectSelections = Math.max(0, Number(sessionInput.totalCorrectSelections) || 0);
    const accuracy =
      typeof sessionInput.accuracy === 'number'
        ? sessionInput.accuracy
        : calculateAccuracy(totalCorrectSelections, totalSelections);

    const record = {
      sessionId: sessionInput.sessionId,
      gameId: sessionInput.gameId,
      difficulty: sessionInput.difficulty,
      highestRoundCompleted: Math.max(0, Number(sessionInput.highestRoundCompleted) || 0),
      totalCorrectChallenges: Math.max(0, Number(sessionInput.totalCorrectChallenges) || 0),
      totalCorrectSelections,
      totalIncorrectAttempts: Math.max(0, Number(sessionInput.totalIncorrectAttempts) || 0),
      totalSelections,
      accuracy,
      score: Math.max(0, Number(sessionInput.score) || 0),
      completionTimeMs: Math.max(0, Number(sessionInput.completionTimeMs) || 0),
      outcome: sessionInput.outcome || 'ended',
      startedAt: sessionInput.startedAt || new Date().toISOString(),
      completedAt: sessionInput.completedAt || new Date().toISOString(),
      metadata: sessionInput.metadata || {},
    };

    sessions.push(record);
    this._writeJson(SESSIONS_STORAGE_KEY, sessions);

    const { isNewBest, personalBest } = this._updatePersonalBest(record);
    return {
      session: record,
      isNewBest,
      personalBest,
      duplicate: false,
    };
  }

  _updatePersonalBest(record) {
    const allBests = this._readJson(PERSONAL_BESTS_STORAGE_KEY, {});
    const key = `${record.gameId}:${record.difficulty}`;
    const prev = allBests[key] || null;

    // Only count sessions where at least 1 round was completed or score > 0
    if (record.highestRoundCompleted === 0 && record.score === 0) {
      return { isNewBest: false, personalBest: prev };
    }

    let isNewBest = false;
    if (!prev) {
      isNewBest = true;
    } else if (record.highestRoundCompleted > prev.highestRoundCompleted) {
      isNewBest = true;
    } else if (
      record.highestRoundCompleted === prev.highestRoundCompleted &&
      record.score > prev.score
    ) {
      isNewBest = true;
    } else if (
      record.highestRoundCompleted === prev.highestRoundCompleted &&
      record.score === prev.score &&
      record.accuracy > prev.accuracy
    ) {
      isNewBest = true;
    }

    if (isNewBest) {
      const nextBest = {
        gameId: record.gameId,
        difficulty: record.difficulty,
        highestRoundCompleted: record.highestRoundCompleted,
        score: record.score,
        accuracy: record.accuracy,
        completionTimeMs: record.completionTimeMs,
        achievedAt: record.completedAt,
        sessionId: record.sessionId,
      };
      allBests[key] = nextBest;
      this._writeJson(PERSONAL_BESTS_STORAGE_KEY, allBests);
      return { isNewBest: true, personalBest: nextBest };
    }

    return { isNewBest: false, personalBest: prev };
  }

  getPersonalBest(gameId, difficulty) {
    const allBests = this._readJson(PERSONAL_BESTS_STORAGE_KEY, {});
    return allBests[`${gameId}:${difficulty}`] || null;
  }

  getSessions(gameId = null, difficulty = null) {
    const sessions = this._readJson(SESSIONS_STORAGE_KEY, []);
    return sessions.filter((s) => {
      if (gameId && s.gameId !== gameId) return false;
      if (difficulty && s.difficulty !== difficulty) return false;
      return true;
    });
  }

  clearAll() {
    this.storage.removeItem(SESSIONS_STORAGE_KEY);
    this.storage.removeItem(PERSONAL_BESTS_STORAGE_KEY);
  }
}

export const gameDataManager = new GameDataManager();
