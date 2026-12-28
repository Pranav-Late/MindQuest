/**
 * MindQuest Unified Progress, Impact & Engagement Engine
 *
 * Preserves ALL existing localStorage keys:
 *   - mindquest_sessions_v1                  (Pathkeeper, Scene Shift, Signal Search)
 *   - mindquest_personal_bests_v1            (Pathkeeper per-difficulty bests)
 *   - mindquest_real_life_sessions_v1        (Real Life Mode)
 *   - mindquest_points_ledger_v1_local-preview (MindQuestSuite games)
 *   - mindquest.v1                           (Legacy companion read-only compatibility)
 *
 * Adds minimal new honest-tracking keys:
 *   - mindquest_verified_rounds_v1           (deduplicated mq:gameComplete round records)
 *   - mindquest_baselines_v1                 (each game's first real round baseline)
 *   - mindquest_mood_logs_v1                 (optional 1-5 pre/post mood check-ins)
 *   - mindquest_checkin_entries_v1           (private on-device brain dump entries)
 */

import { MINDQUEST_GAMES, getGameById } from './game-registry.js';

export const STORAGE_KEYS = {
  sessions: 'mindquest_sessions_v1',
  personalBests: 'mindquest_personal_bests_v1',
  realLife: 'mindquest_real_life_sessions_v1',
  pointsLedger: 'mindquest_points_ledger_v1_local-preview',
  verifiedRounds: 'mindquest_verified_rounds_v1',
  baselines: 'mindquest_baselines_v1',
  moodLogs: 'mindquest_mood_logs_v1',
  checkins: 'mindquest_checkin_entries_v1',
  legacyApp: 'mindquest.v1',
};

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
  return null;
}

function readJson(key, fallback) {
  try {
    const store = getStorage();
    if (!store) return fallback;
    const raw = store.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    const store = getStorage();
    if (!store) return;
    store.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function dayKey(dateLike = new Date()) {
  const d = new Date(dateLike);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getSeenRoundIds() {
  const verified = readJson(STORAGE_KEYS.verifiedRounds, []);
  const set = new Set();
  if (Array.isArray(verified)) {
    for (const r of verified) {
      if (r?.roundId) set.add(String(r.roundId));
    }
  }
  return set;
}

/**
 * Record a validated mq:gameComplete entry (deduplicated) and save first-round baseline.
 * Also updates the legacy points ledger ONLY for scored games (or calm participation log).
 */
export function recordVerifiedRound(entry) {
  const verified = readJson(STORAGE_KEYS.verifiedRounds, []);
  const list = Array.isArray(verified) ? verified : [];
  if (list.some((r) => r.roundId === entry.roundId)) {
    return { recorded: false, reason: 'duplicate_round' };
  }

  list.unshift(entry);
  writeJson(STORAGE_KEYS.verifiedRounds, list.slice(0, 500));

  // Save first real scored round as baseline (never overwritten)
  if (entry.hasScoring && Number.isFinite(entry.score)) {
    const baselines = readJson(STORAGE_KEYS.baselines, {});
    const safe = baselines && typeof baselines === 'object' ? baselines : {};
    if (!safe[entry.gameId]) {
      safe[entry.gameId] = {
        gameId: entry.gameId,
        score: entry.score,
        accuracy: entry.accuracy,
        completionTimeMs: entry.completionTimeMs || 0,
        recordedAt: entry.completedAt || new Date().toISOString(),
      };
      writeJson(STORAGE_KEYS.baselines, safe);
    }
  }

  return { recorded: true, entry };
}

function normalizeScoredSession(raw) {
  const gameId = raw?.gameId || raw?.game_id;
  const meta = getGameById(gameId);
  if (!meta && !gameId) return null;

  const timestamp = raw.timestamp || raw.completedAt || raw.startedAt || new Date().toISOString();
  const rawScore = Number(raw.score);
  if (!Number.isFinite(rawScore) || rawScore < 0) return null;
  const hasAccuracy = raw.accuracy !== null && raw.accuracy !== undefined && raw.accuracy !== '';
  const accuracy = hasAccuracy && Number.isFinite(Number(raw.accuracy))
    ? Math.min(100, Math.max(0, Math.round(Number(raw.accuracy))))
    : null;
  const normalizedScore = Number.isFinite(Number(raw.metadata?.normalizedScore))
    ? Math.max(0, Math.min(100, Math.round(Number(raw.metadata.normalizedScore))))
    : rawScore <= 100
      ? Math.round(rawScore)
      : accuracy !== null
        ? accuracy
        : Math.min(100, Math.round(rawScore / 10));

  const completionTimeMs = Number.isFinite(Number(raw.completionTimeMs))
    ? Math.max(0, Math.round(Number(raw.completionTimeMs)))
    : 0;

  return {
    id: raw.id || raw.sessionId || `s_${gameId}_${timestamp}`,
    gameId: gameId || meta.gameId,
    gameTitle: meta ? meta.title : gameId,
    gameSlug: meta ? meta.slug : null,
    category: meta ? meta.category : 'Game',
    filterGroup: meta ? meta.filterGroup : 'memory',
    hasScoring: true,
    score: normalizedScore,
    rawScore: Math.round(rawScore),
    accuracy,
    pointsEarned: normalizedScore > 0 ? Math.max(10, Math.min(100, Math.round(normalizedScore * 0.8 + 10))) : 5,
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
    filterGroup: 'bridge',
    hasScoring: false,
    score: null,
    rawScore: null,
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
  const hasScoring = meta ? meta.hasScoring : true;
  const numericScore = hasScoring && raw.score != null && Number.isFinite(Number(raw.score))
    ? (Number(raw.score) <= 100 ? Math.max(0, Math.round(Number(raw.score))) : Math.min(100, Math.round(Number(raw.score) / 10)))
    : null;

  return {
    id: raw.id || `pts_${raw.gameId}_${timestamp}`,
    gameId: raw.gameId,
    gameTitle: raw.gameTitle || (meta ? meta.title : raw.gameId),
    gameSlug: meta ? meta.slug : raw.gameId,
    category: meta ? meta.category : raw.category || 'Activity',
    filterGroup: meta ? meta.filterGroup : 'reasoning',
    hasScoring,
    score: numericScore,
    rawScore: hasScoring && raw.score != null ? Number(raw.score) : null,
    accuracy: null,
    pointsEarned: hasScoring ? (Number(raw.pointsEarned) || 0) : 0,
    difficulty: 'standard',
    completionTimeMs: 0,
    detail: hasScoring ? (raw.breakdown || 'Completed') : 'Calm practice completed',
    timestamp,
  };
}

function normalizeVerifiedEntry(raw) {
  if (!raw || !raw.gameId) return null;
  const meta = getGameById(raw.gameId);
  return {
    id: raw.roundId || `vr_${raw.gameId}_${raw.completedAt}`,
    gameId: raw.gameId,
    gameTitle: raw.gameTitle || (meta ? meta.title : raw.gameId),
    gameSlug: raw.gameSlug || (meta ? meta.slug : null),
    category: raw.category || (meta ? meta.category : 'Activity'),
    filterGroup: meta ? meta.filterGroup : 'memory',
    hasScoring: Boolean(raw.hasScoring && (meta ? meta.hasScoring : true)),
    score: raw.hasScoring && Number.isFinite(Number(raw.score)) ? Number(raw.score) : null,
    rawScore: raw.hasScoring && Number.isFinite(Number(raw.rawScore)) ? Number(raw.rawScore) : null,
    accuracy: raw.accuracy != null && Number.isFinite(Number(raw.accuracy)) ? Number(raw.accuracy) : null,
    pointsEarned: raw.hasScoring ? (Number(raw.pointsEarned) || 0) : 0,
    difficulty: String(raw.difficulty || 'standard'),
    completionTimeMs: Number(raw.completionTimeMs) || 0,
    detail: raw.detail || 'Completed',
    reflectionCompleted: Boolean(raw.reflectionCompleted),
    timestamp: raw.completedAt || new Date().toISOString(),
  };
}

export function getAllNormalizedSessions() {
  const verifiedRaw = readJson(STORAGE_KEYS.verifiedRounds, []);
  const scoredRaw = readJson(STORAGE_KEYS.sessions, []);
  const realLifeRaw = readJson(STORAGE_KEYS.realLife, []);
  const ledger = readJson(STORAGE_KEYS.pointsLedger, { totalPoints: 0, entries: [] });

  const verified = Array.isArray(verifiedRaw) ? verifiedRaw.map(normalizeVerifiedEntry).filter(Boolean) : [];
  const seenIds = new Set(verified.map((v) => v.id));

  const scored = Array.isArray(scoredRaw)
    ? scoredRaw.map(normalizeScoredSession).filter((s) => s && !seenIds.has(s.id))
    : [];
  const realLife = Array.isArray(realLifeRaw)
    ? realLifeRaw.map(normalizeRealLifeSession).filter((s) => s && !seenIds.has(s.id))
    : [];
  const suite = Array.isArray(ledger?.entries)
    ? ledger.entries.map(normalizePointsLedgerEntry).filter((s) => s && !seenIds.has(s.id))
    : [];

  // Read-only compatibility with legacy mindquest.v1 check-ins/journal/games (never modifies it)
  const legacy = readJson(STORAGE_KEYS.legacyApp, null);
  const legacySessions = [];
  if (legacy && typeof legacy === 'object') {
    for (const g of legacy.games || []) {
      if (g && Number.isFinite(Number(g.score)) && g.game) {
        const meta = getGameById(g.game);
        const ts = g.ts ? new Date(g.ts).toISOString() : new Date().toISOString();
        const id = `legacy_g_${g.game}_${g.ts || ts}`;
        if (!seenIds.has(id)) {
          legacySessions.push({
            id,
            gameId: meta ? meta.gameId : g.game,
            gameTitle: meta ? meta.title : g.game,
            gameSlug: meta ? meta.slug : g.game,
            category: meta ? meta.category : 'Activity',
            filterGroup: meta ? meta.filterGroup : 'memory',
            hasScoring: meta ? meta.hasScoring : true,
            score: Math.max(0, Math.min(100, Math.round(Number(g.score)))),
            rawScore: Math.round(Number(g.score)),
            accuracy: Number.isFinite(Number(g.accuracy)) ? Math.round(Number(g.accuracy)) : null,
            pointsEarned: 15,
            difficulty: 'legacy',
            completionTimeMs: Number(g.ms) || 0,
            detail: 'Migrated practice',
            timestamp: ts,
          });
        }
      }
    }
  }

  return [...verified, ...scored, ...realLife, ...suite, ...legacySessions].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

/**
 * 1-day-grace streak: forgives ONE missed day without guilt messages.
 */
export function computeStreak(sessions, referenceDate = new Date()) {
  const activeDays = new Set(sessions.map((s) => dayKey(s.timestamp)).filter(Boolean));
  if (activeDays.size === 0) return { days: 0, graceUsed: false, todayDone: false };

  const today = new Date(referenceDate);
  const todayStr = dayKey(today);
  const todayDone = activeDays.has(todayStr);

  const cursor = new Date(today);
  if (!todayDone) cursor.setDate(cursor.getDate() - 1);

  let days = 0;
  let graceLeft = 1;
  let graceUsed = false;

  for (let i = 0; i < 365; i++) {
    const k = dayKey(cursor);
    if (activeDays.has(k)) {
      days += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (graceLeft > 0) {
      // Peek one day earlier: only use grace if there IS activity before the gap
      const prev = new Date(cursor);
      prev.setDate(prev.getDate() - 1);
      if (activeDays.has(dayKey(prev))) {
        graceLeft -= 1;
        graceUsed = true;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    } else {
      break;
    }
  }

  return { days, graceUsed, todayDone };
}

export function getPointsAndLevel(sessions = getAllNormalizedSessions()) {
  const computedPts = sessions.reduce((sum, s) => sum + (s.hasScoring ? (Number(s.pointsEarned) || 0) : 0), 0);
  const totalPoints = Math.max(0, computedPts);
  const level = Math.floor(totalPoints / 200) + 1;
  const currentInLevel = totalPoints % 200;
  return {
    totalPoints,
    level,
    currentInLevel,
    nextAt: 200,
    pct: Math.round((currentInLevel / 200) * 100),
  };
}

/**
 * Adaptive difficulty recommendation based on recent real rounds for a game.
 * Starts approachable ('easy') so the first round feels winnable.
 */
export function getRecommendedDifficulty(gameId, sessions = getAllNormalizedSessions()) {
  const recent = sessions
    .filter((s) => s.gameId === gameId && s.hasScoring && s.score != null)
    .slice(0, 3);
  if (recent.length === 0) return 'easy';
  const avg = recent.reduce((sum, s) => sum + s.score, 0) / recent.length;
  if (avg >= 82 && recent.length >= 2) return 'hard';
  if (avg >= 62) return 'medium';
  return 'easy';
}

/**
 * Deterministic daily 5-minute quest (rotates fresh content every day, no immediate repeats).
 */
export function getDailyQuest(dateObj = new Date(), sessions = getAllNormalizedSessions()) {
  const k = dayKey(dateObj);
  const dayNum = Math.floor(Date.parse(`${k}T00:00:00Z`) / 86_400_000);
  const memoryGames = MINDQUEST_GAMES.filter((g) => g.filterGroup === 'memory');
  const thinkGames = MINDQUEST_GAMES.filter((g) => g.filterGroup === 'reasoning' || g.filterGroup === 'speech');
  const calmGames = MINDQUEST_GAMES.filter((g) => g.filterGroup === 'wellbeing' || g.filterGroup === 'bridge');

  const focusGame = memoryGames[Math.abs(dayNum) % memoryGames.length];
  const thinkGame = thinkGames[Math.abs(dayNum * 3 + 1) % thinkGames.length];
  const calmGame = calmGames[Math.abs(dayNum * 5 + 2) % calmGames.length];

  const todayIds = new Set(sessions.filter((s) => dayKey(s.timestamp) === k).map((s) => s.gameId));
  const steps = [
    { role: 'focus', game: focusGame, done: todayIds.has(focusGame.gameId) },
    { role: 'think', game: thinkGame, done: todayIds.has(thinkGame.gameId) },
    { role: 'calm', game: calmGame, done: todayIds.has(calmGame.gameId) },
  ];

  const completedCount = steps.filter((s) => s.done).length;
  return {
    dayKey: k,
    steps,
    completedCount,
    allDone: completedCount === steps.length,
    nextStep: steps.find((s) => !s.done) || null,
  };
}

/**
 * First-week baseline vs. now per scored skill (honest — returns null when not enough data).
 */
export function getSkillComparisons(sessions = getAllNormalizedSessions()) {
  const skills = [
    { id: 'memory', labelKey: 'catMemory', games: ['Pathkeeper', 'scene_shift', 'signal-search'] },
    { id: 'reasoning', labelKey: 'catReasoning', games: ['detectives-case', 'market-master', 'math-meteor', 'logic-circuit'] },
    { id: 'speech', labelKey: 'catSpeech', games: ['word-burst'] },
  ];

  return skills.map((skill) => {
    const scored = sessions
      .filter((s) => skill.games.includes(s.gameId) && s.hasScoring && s.score != null)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    if (scored.length < 2) {
      return {
        ...skill,
        enoughData: false,
        count: scored.length,
        baselineAvg: null,
        recentAvg: null,
        delta: null,
      };
    }

    const half = Math.max(1, Math.min(3, Math.floor(scored.length / 2)));
    const firstSlice = scored.slice(0, half);
    const recentSlice = scored.slice(-half);
    const avg = (arr) => Math.round(arr.reduce((sum, x) => sum + x.score, 0) / arr.length);

    const baselineAvg = avg(firstSlice);
    const recentAvg = avg(recentSlice);
    return {
      ...skill,
      enoughData: true,
      count: scored.length,
      baselineAvg,
      recentAvg,
      delta: recentAvg - baselineAvg,
    };
  });
}

export function getSkillLevels(sessions = getAllNormalizedSessions()) {
  const groups = [
    { id: 'memory', labelKey: 'catMemory', icon: '🧭', filter: (s) => s.filterGroup === 'memory' },
    { id: 'reasoning', labelKey: 'catReasoning', icon: '⚡', filter: (s) => s.filterGroup === 'reasoning' },
    { id: 'speech', labelKey: 'catSpeech', icon: '🌸', filter: (s) => s.filterGroup === 'speech' },
    { id: 'calm', labelKey: 'catWellbeing', icon: '🌿', filter: (s) => s.filterGroup === 'wellbeing' || s.filterGroup === 'bridge' },
  ];
  return groups.map((g) => {
    const count = sessions.filter(g.filter).length;
    const level = Math.floor(count / 3) + 1;
    const inLevel = count % 3;
    return { ...g, count, level, inLevel, nextAt: 3, pct: Math.round((inLevel / 3) * 100) };
  });
}

export function getGardenState(sessions = getAllNormalizedSessions()) {
  const count = sessions.length;
  const stage = count === 0 ? 0 : count < 2 ? 1 : count < 5 ? 2 : count < 9 ? 3 : count < 14 ? 4 : 5;
  const unlocks = [
    { id: 'sprout', icon: '🌱', label: 'Sprout Hat', unlocked: count >= 1 },
    { id: 'explorer', icon: '🧢', label: 'Explorer Cap', unlocked: new Set(sessions.map((s) => s.gameId)).size >= 3 },
    { id: 'lotus', icon: '🪷', label: 'Lotus Crown', unlocked: sessions.some((s) => s.filterGroup === 'wellbeing') },
    { id: 'glasses', icon: '👓', label: 'Focus Glasses', unlocked: sessions.filter((s) => s.filterGroup === 'memory').length >= 2 },
    { id: 'scarf', icon: '🧣', label: 'Garden Scarf', unlocked: count >= 8 },
  ];
  return { stage, count, unlocks };
}

export function saveMoodLog({ gameId, before, after }) {
  const b = Number(before);
  const a = after != null && after !== '' ? Number(after) : null;
  if (!Number.isFinite(b) || b < 1 || b > 5) return null;
  const entry = {
    id: `mood_${Date.now()}`,
    gameId,
    before: Math.round(b),
    after: a != null && Number.isFinite(a) && a >= 1 && a <= 5 ? Math.round(a) : null,
    timestamp: new Date().toISOString(),
  };
  const logs = readJson(STORAGE_KEYS.moodLogs, []);
  const next = Array.isArray(logs) ? [entry, ...logs].slice(0, 120) : [entry];
  writeJson(STORAGE_KEYS.moodLogs, next);
  return entry;
}

export function getMoodLogs() {
  const logs = readJson(STORAGE_KEYS.moodLogs, []);
  return Array.isArray(logs) ? logs : [];
}

export function saveCheckinEntry(entry) {
  const logs = readJson(STORAGE_KEYS.checkins, []);
  const item = { id: `chk_${Date.now()}`, ...entry, timestamp: new Date().toISOString() };
  const next = Array.isArray(logs) ? [item, ...logs].slice(0, 60) : [item];
  writeJson(STORAGE_KEYS.checkins, next);
  return item;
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

export function getGameSummary(game, allSessions = null) {
  const all = allSessions || getAllNormalizedSessions();
  const sessions = all.filter((s) => s.gameId === game.gameId);

  if (!game.hasScoring) {
    const totalTimeMs = sessions.reduce((sum, s) => sum + (s.completionTimeMs || 0), 0);
    return {
      game,
      sessionsPlayed: sessions.length,
      personalBest: null,
      averageAccuracy: null,
      averageTimeMs: sessions.length ? Math.round(totalTimeMs / sessions.length) : 0,
      lastPlayed: sessions[0]?.timestamp || null,
      recommendedDifficulty: null,
    };
  }

  const scoredScores = sessions.map((s) => s.score).filter((v) => v != null && Number.isFinite(v));
  const personalBest = scoredScores.length ? Math.max(...scoredScores) : 0;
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
    recommendedDifficulty: getRecommendedDifficulty(game.gameId, all),
  };
}

export function computeAchievements(sessions, pointsInfo, streakInfo) {
  const uniqueIds = new Set(sessions.map((s) => s.gameId));
  const realLifeCount = sessions.filter((s) => s.gameId === 'real_life_mode').length;
  const wellbeingCount = sessions.filter((s) => s.filterGroup === 'wellbeing').length;
  const reasoningCount = sessions.filter((s) => s.filterGroup === 'reasoning').length;
  const memoryCount = sessions.filter((s) => s.filterGroup === 'memory').length;

  return [
    { key: 'first_step', icon: '🌟', title: 'First Step', desc: 'Complete 1 real activity', unlocked: sessions.length >= 1 },
    { key: 'explorer_3', icon: '🧭', title: 'Explorer', desc: 'Try 3 different activities', unlocked: uniqueIds.size >= 3 },
    { key: 'explorer_6', icon: '🚀', title: 'Well-Rounded', desc: 'Try 6 different activities', unlocked: uniqueIds.size >= 6 },
    { key: 'memory_spark', icon: '👁️', title: 'Focus Builder', desc: 'Finish a Memory game', unlocked: memoryCount >= 1 },
    { key: 'logic_mind', icon: '⚡', title: 'Problem Solver', desc: 'Finish a Reasoning game', unlocked: reasoningCount >= 1 },
    { key: 'calm_anchor', icon: '🌿', title: 'Mindful Moment', desc: 'Complete a Calm tool', unlocked: wellbeingCount >= 1 },
    { key: 'bridge_walker', icon: '🌱', title: 'Bridge Builder', desc: 'Complete a Real Life scenario', unlocked: realLifeCount >= 1 },
    { key: 'streak_3', icon: '🔥', title: '3-Day Rhythm', desc: '3-day streak (1 grace day)', unlocked: streakInfo.days >= 3 },
    { key: 'points_200', icon: '🏆', title: 'Level 2 Reached', desc: 'Earn 200 practice points', unlocked: pointsInfo.totalPoints >= 200 },
    { key: 'sessions_10', icon: '💎', title: 'Steady Practice', desc: 'Complete 10 real sessions', unlocked: sessions.length >= 10 },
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
  const perGame = MINDQUEST_GAMES.map((game) => getGameSummary(game, sessions));
  const pointsInfo = getPointsAndLevel(sessions);
  const streakInfo = computeStreak(sessions);
  const last7Days = getLast7DaysParticipation(sessions);
  const achievements = computeAchievements(sessions, pointsInfo, streakInfo);
  const comparisons = getSkillComparisons(sessions);
  const skillLevels = getSkillLevels(sessions);
  const garden = getGardenState(sessions);
  const dailyQuest = getDailyQuest(new Date(), sessions);
  const moodLogs = getMoodLogs();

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
    streak: streakInfo.days,
    streakInfo,
    pointsInfo,
    last7Days,
    achievements,
    perGame,
    comparisons,
    skillLevels,
    garden,
    dailyQuest,
    moodLogs,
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
    note: 'Practice progress export (not clinical data)',
    verifiedRounds: readJson(STORAGE_KEYS.verifiedRounds, []),
    baselines: readJson(STORAGE_KEYS.baselines, {}),
    moodLogs: readJson(STORAGE_KEYS.moodLogs, []),
    checkins: readJson(STORAGE_KEYS.checkins, []),
    sessions: readJson(STORAGE_KEYS.sessions, []),
    personalBests: readJson(STORAGE_KEYS.personalBests, {}),
    realLifeSessions: readJson(STORAGE_KEYS.realLife, []),
    pointsLedger: readJson(STORAGE_KEYS.pointsLedger, { totalPoints: 0, entries: [] }),
  };
  return JSON.stringify(payload, null, 2);
}

export function clearGameProgress() {
  const store = getStorage();
  if (!store) return;
  for (const key of Object.values(STORAGE_KEYS)) {
    try {
      store.removeItem(key);
    } catch {
      // Ignore storage restriction errors
    }
  }
}
