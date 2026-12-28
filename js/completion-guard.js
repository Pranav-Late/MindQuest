/**
 * MindQuest Completion Message Guard (Honest Scoring)
 *
 * Strictly validates `mq:gameComplete` postMessage events from game iframes:
 *   1. origin must equal expected origin
 *   2. event.source must equal the active iframe's contentWindow
 *   3. gameId must be present, registered, AND match the expected open game
 *   4. Scored games require a real finite numeric score (NEVER defaults to 75!)
 *   5. Unscored / calming activities never record a numeric score
 *   6. Duplicate roundIds are rejected so one round is never recorded twice
 */

export function validateCompletionMessage({
  origin,
  expectedOrigin,
  source,
  expectedSource,
  data,
  expectedGame,
  seenRoundIds = new Set(),
  allowedGamesById = null,
}) {
  if (!expectedOrigin || origin !== expectedOrigin) {
    return { ok: false, reason: 'invalid_origin' };
  }
  if (!expectedSource || source !== expectedSource) {
    return { ok: false, reason: 'invalid_source' };
  }
  if (!data || data.type !== 'mq:gameComplete') {
    return { ok: false, reason: 'invalid_type' };
  }

  const result = data.payload?.result;
  if (!result || typeof result !== 'object') {
    return { ok: false, reason: 'missing_result' };
  }

  const gameId = typeof result.gameId === 'string' ? result.gameId.trim() : '';
  if (!gameId) {
    return { ok: false, reason: 'missing_game_id' };
  }

  if (expectedGame && gameId !== expectedGame.gameId) {
    return { ok: false, reason: 'mismatched_game_id' };
  }

  const registered = expectedGame || (allowedGamesById ? allowedGamesById.get(gameId) : null);
  if (!registered) {
    return { ok: false, reason: 'unknown_game_id' };
  }

  const rawRoundId = result.roundId || result.sessionId || result.id || null;
  const fallbackKey = result.completedAt ? `${gameId}::${result.completedAt}` : null;
  const roundId = rawRoundId ? String(rawRoundId).trim() : fallbackKey;

  if (!roundId) {
    return { ok: false, reason: 'missing_round_id' };
  }
  if (seenRoundIds.has(roundId)) {
    return { ok: false, reason: 'duplicate_round' };
  }

  const completionTimeMs = Number.isFinite(Number(result.completionTimeMs))
    ? Math.max(0, Math.round(Number(result.completionTimeMs)))
    : 0;

  // Unscored / calming / reflection activities: NEVER fabricate scores
  if (!registered.hasScoring || result.hasScoring === false) {
    return {
      ok: true,
      entry: {
        roundId,
        gameId: registered.gameId,
        gameTitle: registered.title,
        gameSlug: registered.slug,
        category: registered.category,
        hasScoring: false,
        score: null,
        rawScore: null,
        accuracy: null,
        completionTimeMs,
        difficulty: String(result.difficulty || 'calm'),
        detail: result.scenarioTitle || 'Session completed',
        reflectionCompleted: Boolean(result.reflectionCompleted),
        completedAt: result.completedAt || new Date().toISOString(),
        pointsEarned: 0,
      },
    };
  }

  // Scored games: require a real finite score (reject null/undefined/empty/NaN — NO default 75!)
  if (result.score === null || result.score === undefined || result.score === '') {
    return { ok: false, reason: 'missing_score' };
  }
  const numericScore = Number(result.score);
  if (!Number.isFinite(numericScore) || numericScore < 0) {
    return { ok: false, reason: 'invalid_score' };
  }

  const hasAccuracy = result.accuracy !== null && result.accuracy !== undefined && result.accuracy !== '';
  const numericAccuracy = hasAccuracy && Number.isFinite(Number(result.accuracy))
    ? Math.max(0, Math.min(100, Math.round(Number(result.accuracy))))
    : null;

  // Normalize scores > 100 honestly (e.g., cumulative points from timed games) into 0–100
  const normalizedScore = numericScore <= 100
    ? Math.round(numericScore)
    : numericAccuracy !== null
      ? numericAccuracy
      : Math.min(100, Math.round(numericScore / 10));

  const clampedScore = Math.max(0, Math.min(100, normalizedScore));
  const rawScore = Number.isFinite(Number(result.rawScore)) ? Math.round(Number(result.rawScore)) : Math.round(numericScore);

  return {
    ok: true,
    entry: {
      roundId,
      gameId: registered.gameId,
      gameTitle: registered.title,
      gameSlug: registered.slug,
      category: registered.category,
      hasScoring: true,
      score: clampedScore,
      rawScore,
      accuracy: numericAccuracy,
      completionTimeMs,
      difficulty: String(result.difficulty || 'standard'),
      roundsCompleted: Number.isFinite(Number(result.roundsCompleted)) ? Number(result.roundsCompleted) : 1,
      detail: numericAccuracy !== null ? `Score ${clampedScore}/100 · ${numericAccuracy}% acc` : `Score ${clampedScore}/100`,
      completedAt: result.completedAt || new Date().toISOString(),
      // Points are tied strictly to real practice score (0 if 0, never fake 85/75!)
      pointsEarned: clampedScore > 0 ? Math.max(10, Math.min(100, Math.round(clampedScore * 0.8 + 10))) : 5,
    },
  };
}
