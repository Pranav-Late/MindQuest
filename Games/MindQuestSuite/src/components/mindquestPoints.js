/* ==========================================================================
   Shared MindQuest Points & Progress Ledger (localStorage per user)
   Awards MindQuest Points transparently across all 8 games.
   ========================================================================== */

const STORAGE_PREFIX = 'mindquest_points_ledger_v1_';

function keyFor(user) {
  return `${STORAGE_PREFIX}${user?.id || 'guest'}`;
}

export function loadPointsLedger(user) {
  try {
    const raw = window.localStorage.getItem(keyFor(user));
    if (!raw) return { totalPoints: 0, entries: [] };
    const parsed = JSON.parse(raw);
    return {
      totalPoints: Number(parsed?.totalPoints) || 0,
      entries: Array.isArray(parsed?.entries) ? parsed.entries : [],
    };
  } catch {
    return { totalPoints: 0, entries: [] };
  }
}

export function getLevelInfo(totalPoints) {
  const pts = Math.max(0, Number(totalPoints) || 0);
  const level = Math.floor(pts / 250) + 1;
  const currentInLevel = pts % 250;
  return { level, currentInLevel, nextAt: 250, pct: Math.round((currentInLevel / 250) * 100) };
}

/**
 * Computes MindQuest Points earned for any completed game payload.
 * Emotional Regulation games reward mindful completion gently without
 * rewarding forced longer sessions.
 */
export function computePointsForResult(result) {
  if (!result) return { totalEarned: 0, breakdown: '' };
  const base = Math.max(15, Math.min(100, Math.round(result.score || 0)));

  if (result.gameId === 'word-burst') {
    const uniqueBonus = Number(result.uniqueBonusPoints) || 0;
    const totalEarned = base + uniqueBonus;
    return {
      totalEarned,
      breakdown: uniqueBonus > 0 ? `${base} base + ${uniqueBonus} unique word bonus` : `${base} session pts`,
    };
  }

  if (['breathe-and-bloom', 'colour-my-feelings', 'my-safe-haven'].includes(result.gameId)) {
    const mindfulPts = Math.min(50, Math.max(25, Math.round(base * 0.5)));
    return { totalEarned: mindfulPts, breakdown: `${mindfulPts} mindful practice pts` };
  }

  return { totalEarned: base, breakdown: `${base} session pts` };
}

export function recordGamePoints(user, result) {
  const ledger = loadPointsLedger(user);
  const { totalEarned, breakdown } = computePointsForResult(result);

  const entry = {
    id: `pts-${Date.now()}`,
    gameId: result.gameId,
    gameTitle: result.gameTitle || result.gameName || result.gameId,
    category: result.category || 'mindquest',
    pointsEarned: totalEarned,
    breakdown,
    score: result.score ?? null,
    completedAt: result.completedAt || new Date().toISOString(),
  };

  const next = {
    totalPoints: ledger.totalPoints + totalEarned,
    entries: [entry, ...ledger.entries].slice(0, 30),
  };

  try {
    window.localStorage.setItem(keyFor(user), JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }

  return { ledger: next, latestEntry: entry };
}
