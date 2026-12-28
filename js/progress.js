/**
 * MindQuest Unified Progress Aggregator (ALL 12 Games)
 *
 * Reads all existing localStorage stores WITHOUT breaking their native schemas:
 *   - mindquest_sessions_v1                  (Pathkeeper, Scene Shift, Signal Search)
 *   - mindquest_personal_bests_v1            (Pathkeeper per-difficulty bests)
 *   - mindquest_real_life_sessions_v1        (Real Life Mode)
 *   - mindquest_points_ledger_v1_local-preview (8 React games + Points & Level)
 */

import { MINDQUEST_GAMES, getGameById } from './game-registry.js';

export const STORAGE_KEYS = {
  sessions: 'mindquest_sessions_v1',
  personalBests: 'mindquest_personal_bests_v1',
  realLife: 'mindquest_real_life_sessions_v1',
  pointsLedger: 'mindquest_points_ledger_v1_local-preview',
};

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function dayKey(dateLike) {
  const d = new Date(dateLike);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function normalizeScoredSession(raw) {
  const gameId = raw?.gameId || raw?.game_id;
  const meta = getGameById(gameId);
  if (!meta && !gameId) return null;

  const timestamp = raw.timestamp || raw.completedAt || raw.startedAt || new Date().toISOString();
  const score = Number.isFinite(Number(raw.score)) ? Math.max(0, Math.round(Number(raw.score))) : 0;
  const accuracy = Number.isFinite(Number(raw.accuracy))
    ? Math.min(100, Math.max(0, Math.round(Number(raw.accuracy))))
    : 0;
  const completionTimeMs = Number.isFinite(Number(raw.completionTimeMs))
    ? Math.max(0, Math.round(Number(raw.completionTimeMs)))
    : 0;

  return {
    id: raw.id || raw.sessionId || `s_${timestamp}_${Math.random().toString(36).slice(2, 6)}`,
    gameId: gameId || meta.gameId,
    gameTitle: meta ? meta.title : gameId,
    gameSlug: meta ? meta.slug : null,
    category: meta ? meta.category : 'Game',
    hasScoring: true,
    score,
    accuracy,
    pointsEarned: Math.max(10, Math.min(100, Math.round(score || 15))),
    difficulty: String(raw.difficulty || 'standard'),
    completionTimeMs,
    detail:
      raw.highestRoundCompleted != null
        ? `Round ${raw.highestRoundCompleted}`
        : raw.levelReached != null
          ? `Level ${raw.levelReached}`
          : raw.roundsCompleted != null
            ? `${raw.roundsCompleted} round(s)`
            : 'Completed',
    timestamp,
  };
}

function normalizeRealLifeSession(raw) {
  if (!raw || raw.completion_status !== 'completed') return null;
  const meta = getGameById('real_life_mode');
  const timestamp = raw.completed_at || raw.started_at || new Date().toISOString();
  const seconds = Number.isFinite(Number(raw.time_taken_seconds))
    ? Math.max(0, Math.round(Number(raw.time_taken_seconds)))
    : 0;

  return {
    id: raw.session_id || `rl_${timestamp}`,
    gameId: 'real_life_mode',
    gameTitle: meta ? meta.title : 'Real Life Mode',
    gameSlug: meta ? meta.slug : 'real-life-mode',
    category: 'Mind-to-Life Bridge',
    hasScoring: false,
    score: null,
    accuracy: null,
    pointsEarned: 0,
    difficulty: raw.scenario_category || 'scenario',
    completionTimeMs: seconds * 1000,
    detail: raw.scenario_title || 'Scenario completed',
    skillTags: Array.isArray(raw.skill_tags) ? raw.skill_tags : [],
    reflectionCompleted: Boolean(raw.reflection_completed),
    timestamp,
  };
}

function normalizePointsLedgerEntry(raw) {
  if (!raw || !raw.gameId) return null;
  const meta = getGameById(raw.gameId);
  const timestamp = raw.completedAt || new Date().toISOString();
  return {
    id: raw.id || `pts_${timestamp}`,
    gameId: raw.gameId,
    gameTitle: raw.gameTitle || (meta ? meta.title : raw.gameId),
    gameSlug: meta ? meta.slug : raw.gameId,
    category: meta ? meta.category : raw.category || 'Activity',
    hasScoring: meta ? meta.hasScoring : true,
    score: raw.score != null ? Number(raw.score) : null,
    accuracy: null,
    pointsEarned: Number(raw.pointsEarned) || 0,
    difficulty: 'standard',
    completionTimeMs: 0,
    detail: raw.breakdown || 'Completed',
    timestamp,
  };
}

export function getAllNormalizedSessions() {
  const scoredRaw = readJson(STORAGE_KEYS.sessions, []);
  const realLifeRaw = readJson(STORAGE_KEYS.realLife, []);
  const ledger = readJson(STORAGE_KEYS.pointsLedger, { totalPoints: 0, entries: [] });

  const scored = Array.isArray(scoredRaw) ? scoredRaw.map(normalizeScoredSession).filter(Boolean) : [];
  const realLife = Array.isArray(realLifeRaw) ? realLifeRaw.map(normalizeRealLifeSession).filter(Boolean) : [];
  const suite = Array.isArray(ledger?.entries) ? ledger.entries.map(normalizePointsLedgerEntry).filter(Boolean) : [];

  return [...scored, ...realLife, ...suite].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

export function getPointsAndLevel() {
  const ledger = readJson(STORAGE_KEYS.pointsLedger, { totalPoints: 0, entries: [] });
  const totalPoints = Math.max(0, Number(ledger?.totalPoints) || 0);
  const level = Math.floor(totalPoints / 250) + 1;
  const currentInLevel = totalPoints % 250;
  return {
    totalPoints,
    level,
    currentInLevel,
    nextAt: 250,
    pct: Math.round((currentInLevel / 250) * 100),
  };
}

export function computeStreak(sessions) {
  const activeDays = new Set(sessions.map((s) => dayKey(s.timestamp)).filter(Boolean));
  if (activeDays.size === 0) return 0;

  let streak = 0;
  const cursor = new Date();
  // Allow streak starting today or yesterday
  if (!activeDays.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (activeDays.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function getLast7DaysParticipation(sessions) {
  const counts = {};
  for (const s of sessions) {
    const k = dayKey(s.timestamp);
    if (k) counts[k] = (counts[k] || 0) + 1;
  }
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = dayKey(d);
    days.push({
      key: k,
      label: d.toLocaleDateString(undefined, { weekday: 'short' }),
      count: counts[k] || 0,
    });
  }
  return days;
}

export function getGameSummary(game) {
  const all = getAllNormalizedSessions();
  const sessions = all.filter((s) => s.gameId === game.gameId);

  if (!game.hasScoring) {
    const totalTimeMs = sessions.reduce((sum, s) => sum + s.completionTimeMs, 0);
    return {
      game,
      sessionsPlayed: sessions.length,
      personalBest: null,
      averageAccuracy: null,
      averageTimeMs: sessions.length ? Math.round(totalTimeMs / sessions.length) : 0,
      lastPlayed: sessions[0]?.timestamp || null,
    };
  }

  let personalBest = sessions.length
    ? Math.max(...sessions.map((s) => (s.score != null ? s.score : 0)))
    : 0;
  if (game.gameId === 'Pathkeeper') {
    const pkBests = readJson(STORAGE_KEYS.personalBests, {});
    if (pkBests && typeof pkBests === 'object') {
      Object.values(pkBests).forEach((entry) => {
        if (entry && entry.gameId === 'Pathkeeper' && Number(entry.score) > personalBest) {
          personalBest = Number(entry.score);
        }
      });
    }
  }

  const withAcc = sessions.filter((s) => s.accuracy != null);
  const averageAccuracy = withAcc.length
    ? Math.round(withAcc.reduce((sum, s) => sum + s.accuracy, 0) / withAcc.length)
    : null;
  const averageTimeMs = sessions.length
    ? Math.round(sessions.reduce((sum, s) => sum + (s.completionTimeMs || 0), 0) / sessions.length)
    : 0;

  return {
    game,
    sessionsPlayed: sessions.length,
    personalBest,
    averageAccuracy,
    averageTimeMs,
    lastPlayed: sessions[0]?.timestamp || null,
  };
}

export function computeAchievements(sessions, pointsInfo, streak) {
  const uniqueIds = new Set(sessions.map((s) => s.gameId));
  const realLifeCount = sessions.filter((s) => s.gameId === 'real_life_mode').length;
  const wellbeingCount = sessions.filter((s) =>
    ['breathe-and-bloom', 'colour-my-feelings', 'my-safe-haven'].includes(s.gameId)
  ).length;
  const reasoningCount = sessions.filter((s) =>
    ['detectives-case', 'market-master', 'math-meteor', 'logic-circuit'].includes(s.gameId)
  ).length;
  const memoryCount = sessions.filter((s) =>
    ['Pathkeeper', 'scene_shift', 'signal-search'].includes(s.gameId)
  ).length;

  return [
    { key: 'first_step', icon: '🌟', title: 'First Step', desc: 'Complete your first activity', unlocked: sessions.length >= 1 },
    { key: 'explorer_3', icon: '🧭', title: 'Explorer', desc: 'Try 3 different activities', unlocked: uniqueIds.size >= 3 },
    { key: 'explorer_6', icon: '🚀', title: 'Well-Rounded', desc: 'Try 6 different activities', unlocked: uniqueIds.size >= 6 },
    { key: 'memory_spark', icon: '👁️', title: 'Focus Builder', desc: 'Finish a Memory & Attention game', unlocked: memoryCount >= 1 },
    { key: 'logic_mind', icon: '⚡', title: 'Problem Solver', desc: 'Finish a Reasoning & Maths game', unlocked: reasoningCount >= 1 },
    { key: 'calm_anchor', icon: '🌿', title: 'Mindful Moment', desc: 'Complete an Emotional Regulation tool', unlocked: wellbeingCount >= 1 },
    { key: 'bridge_walker', icon: '🌱', title: 'Bridge Builder', desc: 'Complete a Real Life Mode scenario', unlocked: realLifeCount >= 1 },
    { key: 'streak_3', icon: '🔥', title: '3-Day Rhythm', desc: 'Participate 3 days in a row', unlocked: streak >= 3 },
    { key: 'points_250', icon: '🏆', title: 'Level 2 Reached', desc: 'Earn 250+ MindQuest points', unlocked: pointsInfo.totalPoints >= 250 },
    { key: 'sessions_10', icon: '💎', title: 'Dedicated Learner', desc: 'Complete 10 total sessions', unlocked: sessions.length >= 10 },
  ];
}

export function getRealLifeHistory() {
  const realLifeRaw = readJson(STORAGE_KEYS.realLife, []);
  if (!Array.isArray(realLifeRaw)) return [];
  return realLifeRaw
    .map(normalizeRealLifeSession)
    .filter(Boolean)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function getOverallProgress() {
  const sessions = getAllNormalizedSessions();
  const withAccuracy = sessions.filter((s) => s.accuracy != null);
  const perGame = MINDQUEST_GAMES.map((game) => getGameSummary(game));
  const pointsInfo = getPointsAndLevel();
  const streak = computeStreak(sessions);
  const last7Days = getLast7DaysParticipation(sessions);
  const achievements = computeAchievements(sessions, pointsInfo, streak);

  const totalSessions = sessions.length;
  const uniqueGamesPlayed = new Set(sessions.map((s) => s.gameId)).size;
  const averageAccuracy = withAccuracy.length
    ? Math.round(withAccuracy.reduce((sum, s) => sum + s.accuracy, 0) / withAccuracy.length)
    : 0;
  const totalTimeMs = sessions.reduce((sum, s) => sum + (s.completionTimeMs || 0), 0);

  return {
    totalSessions,
    uniqueGamesPlayed,
    totalGamesAvailable: MINDQUEST_GAMES.length,
    averageAccuracy,
    totalTimeMs,
    streak,
    pointsInfo,
    last7Days,
    achievements,
    perGame,
    recentSessions: sessions.slice(0, 20),
  };
}

export function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  if (totalSeconds === 0) return '—';
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return secs ? `${mins}m ${secs}s` : `${mins}m`;
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function exportProgressJson() {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'MindQuest',
    sessions: readJson(STORAGE_KEYS.sessions, []),
    personalBests: readJson(STORAGE_KEYS.personalBests, {}),
    realLifeSessions: readJson(STORAGE_KEYS.realLife, []),
    pointsLedger: readJson(STORAGE_KEYS.pointsLedger, { totalPoints: 0, entries: [] }),
  };
  return JSON.stringify(payload, null, 2);
}

export function clearGameProgress() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.sessions);
    window.localStorage.removeItem(STORAGE_KEYS.personalBests);
    window.localStorage.removeItem(STORAGE_KEYS.realLife);
    window.localStorage.removeItem(STORAGE_KEYS.pointsLedger);
  } catch {
    // Ignore storage restriction errors
  }
}
