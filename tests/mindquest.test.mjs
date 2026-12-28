import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { validateCompletionMessage } from '../js/completion-guard.js';
import {
  computeStreak,
  getPointsAndLevel,
  getRecommendedDifficulty,
  getDailyQuest,
  getSkillComparisons,
  getGardenState,
} from '../js/progress.js';
import { STRINGS } from '../js/i18n.js';
import { detectCrisisText, analyzeOfflineBrainDump } from '../js/safety.js';

const require = createRequire(import.meta.url);
const {
  MAX_TEXT_CHARS,
  getActiveProvider,
  validateUnderstandPayload,
  sanitizeProviderError,
  createMemoryRateLimiter,
  checkRateLimit,
  normalizeAiResult,
} = require('../api/_utils.js');

const ORIGIN = 'http://localhost:3000';
const IFRAME_WIN = { id: 'iframe-1' };
const OTHER_WIN = { id: 'other-window' };
const SCORED_GAME = { gameId: 'Pathkeeper', slug: 'pathkeeper', title: 'Pathkeeper', category: 'Memory & Attention', hasScoring: true };
const CALM_GAME = { gameId: 'breathe-and-bloom', slug: 'breathe-and-bloom', title: 'Breathe & Bloom', category: 'Emotional Regulation', hasScoring: false };
const ALLOWED = new Map([[SCORED_GAME.gameId, SCORED_GAME], [CALM_GAME.gameId, CALM_GAME]]);

test('completion-guard rejects wrong origin, wrong iframe source, missing/mismatched gameId', () => {
  const base = {
    origin: ORIGIN,
    expectedOrigin: ORIGIN,
    source: IFRAME_WIN,
    expectedSource: IFRAME_WIN,
    expectedGame: SCORED_GAME,
    allowedGamesById: ALLOWED,
    data: { type: 'mq:gameComplete', payload: { result: { gameId: 'Pathkeeper', roundId: 'r1', score: 80, accuracy: 90 } } },
  };
  assert.equal(validateCompletionMessage(base).ok, true);
  assert.equal(validateCompletionMessage({ ...base, origin: 'https://evil.example' }).reason, 'invalid_origin');
  assert.equal(validateCompletionMessage({ ...base, source: OTHER_WIN }).reason, 'invalid_source');
  assert.equal(validateCompletionMessage({ ...base, data: { type: 'mq:gameComplete', payload: { result: { roundId: 'r2', score: 80 } } } }).reason, 'missing_game_id');
  assert.equal(validateCompletionMessage({ ...base, data: { type: 'mq:gameComplete', payload: { result: { gameId: 'scene_shift', roundId: 'r3', score: 80 } } } }).reason, 'mismatched_game_id');
});

test('completion-guard rejects missing/NaN score (never defaults to 75) and blocks duplicates', () => {
  const make = (result, seen = new Set()) =>
    validateCompletionMessage({
      origin: ORIGIN,
      expectedOrigin: ORIGIN,
      source: IFRAME_WIN,
      expectedSource: IFRAME_WIN,
      expectedGame: SCORED_GAME,
      allowedGamesById: ALLOWED,
      seenRoundIds: seen,
      data: { type: 'mq:gameComplete', payload: { result } },
    });

  assert.equal(make({ gameId: 'Pathkeeper', roundId: 'r-no-score' }).reason, 'missing_score');
  assert.equal(make({ gameId: 'Pathkeeper', roundId: 'r-null', score: null }).reason, 'missing_score');
  assert.equal(make({ gameId: 'Pathkeeper', roundId: 'r-nan', score: 'abc' }).reason, 'invalid_score');
  assert.equal(make({ gameId: 'Pathkeeper', roundId: 'r-neg', score: -5 }).reason, 'invalid_score');

  // Zero score from a real failed round IS accepted honestly without defaulting to 75
  const zeroRes = make({ gameId: 'Pathkeeper', roundId: 'r-zero', score: 0, accuracy: 0 });
  assert.equal(zeroRes.ok, true);
  assert.equal(zeroRes.entry.score, 0);

  // Duplicate roundId rejected
  const dupRes = make({ gameId: 'Pathkeeper', roundId: 'r-dup', score: 70 }, new Set(['r-dup']));
  assert.equal(dupRes.ok, false);
  assert.equal(dupRes.reason, 'duplicate_round');
});

test('completion-guard keeps calming/unscored activities strictly score-free', () => {
  const res = validateCompletionMessage({
    origin: ORIGIN,
    expectedOrigin: ORIGIN,
    source: IFRAME_WIN,
    expectedSource: IFRAME_WIN,
    expectedGame: CALM_GAME,
    allowedGamesById: ALLOWED,
    data: { type: 'mq:gameComplete', payload: { result: { gameId: 'breathe-and-bloom', roundId: 'b1', score: 95, completed: true } } },
  });
  assert.equal(res.ok, true);
  assert.equal(res.entry.hasScoring, false);
  assert.equal(res.entry.score, null);
  assert.equal(res.entry.pointsEarned, 0);
});

test('1-day-grace streak forgives one missed day and resets after two missed days', () => {
  const ref = new Date('2026-12-28T12:00:00Z');
  const d = (offset) => new Date(ref.getTime() - offset * 86_400_000).toISOString();

  // Today + 2 days ago (missed yesterday only -> forgiven!)
  const s1 = computeStreak([{ timestamp: d(0) }, { timestamp: d(2) }, { timestamp: d(3) }], ref);
  assert.equal(s1.days, 3);
  assert.equal(s1.graceUsed, true);

  // Today + 3 days ago (missed 2 days -> stops at today)
  const s2 = computeStreak([{ timestamp: d(0) }, { timestamp: d(3) }], ref);
  assert.equal(s2.days, 1);

  // Empty -> 0
  assert.equal(computeStreak([], ref).days, 0);
});

test('adaptive difficulty, daily quest, baseline comparison, points, and garden work honestly', () => {
  assert.equal(getRecommendedDifficulty('Pathkeeper', []), 'easy');
  const strong = [
    { gameId: 'Pathkeeper', hasScoring: true, score: 90, timestamp: '2026-12-28T10:00:00Z' },
    { gameId: 'Pathkeeper', hasScoring: true, score: 86, timestamp: '2026-12-27T10:00:00Z' },
  ];
  assert.equal(getRecommendedDifficulty('Pathkeeper', strong), 'hard');

  const compEmpty = getSkillComparisons([strong[0]]);
  assert.equal(compEmpty.find((c) => c.id === 'memory').enoughData, false);

  const compReal = getSkillComparisons([
    { gameId: 'Pathkeeper', hasScoring: true, score: 40, timestamp: '2026-12-20T10:00:00Z' },
    { gameId: 'Pathkeeper', hasScoring: true, score: 80, timestamp: '2026-12-28T10:00:00Z' },
  ]);
  const mem = compReal.find((c) => c.id === 'memory');
  assert.equal(mem.enoughData, true);
  assert.equal(mem.baselineAvg, 40);
  assert.equal(mem.recentAvg, 80);
  assert.equal(mem.delta, 40);

  const pts = getPointsAndLevel([
    { hasScoring: true, pointsEarned: 210 },
    { hasScoring: false, pointsEarned: 999 }, // unscored ignored!
  ]);
  assert.equal(pts.totalPoints, 210);
  assert.equal(pts.level, 2);

  const q1 = getDailyQuest(new Date('2026-12-28T12:00:00Z'), []);
  const q2 = getDailyQuest(new Date('2026-12-29T12:00:00Z'), []);
  assert.equal(q1.steps.length, 3);
  assert.notDeepEqual(q1.steps.map((s) => s.game.slug), q2.steps.map((s) => s.game.slug));

  assert.equal(getGardenState([]).stage, 0);
  assert.equal(getGardenState(Array.from({ length: 15 }, (_, i) => ({ gameId: `g${i}`, filterGroup: 'memory' }))).stage, 5);
});

test('i18n keeps EN, HI, and MR complete with identical keys', () => {
  const enKeys = Object.keys(STRINGS.en).sort();
  assert.deepEqual(Object.keys(STRINGS.hi).sort(), enKeys);
  assert.deepEqual(Object.keys(STRINGS.mr).sort(), enKeys);
  for (const k of enKeys) {
    assert.ok(STRINGS.hi[k].trim().length > 0, `Missing HI string for ${k}`);
    assert.ok(STRINGS.mr[k].trim().length > 0, `Missing MR string for ${k}`);
  }
});

test('crisis detection & offline brain dump handle EN/HI/MR locally', () => {
  assert.equal(detectCrisisText('I want to kill myself'), true);
  assert.equal(detectCrisisText('jeene ka man nahi'), true);
  assert.equal(detectCrisisText('मरावंसं वाटतं'), true);
  assert.equal(detectCrisisText('I am anxious about my exam tomorrow'), false);

  const off = analyzeOfflineBrainDump('I feel anxious about my exam', 'en');
  assert.equal(off.urgent, false);
  assert.equal(off.offline, true);
  assert.ok(off.emotions.includes('Anxious'));
  assert.ok(off.control.length > 0);
  assert.ok(off.actions.length > 0);
});

test('api/_utils enforces provider detection, 18+ consent, size limits, sanitized errors, and rate limiting', async () => {
  assert.equal(getActiveProvider({ GROQ_API_KEY: 'gsk_123', GEMINI_API_KEY: 'AIza' }).provider, 'groq');
  assert.equal(getActiveProvider({ GEMINI_API_KEY: 'AIza' }).provider, 'gemini');
  assert.equal(getActiveProvider({}).provider, 'none');

  // Under-18 / missing consent rejected
  assert.equal(validateUnderstandPayload({ text: 'hi' }).status, 403);
  assert.equal(validateUnderstandPayload({ text: 'hi', age18Confirmed: true, consent: false }).status, 403);
  // Empty input
  assert.equal(validateUnderstandPayload({ text: '   ', age18Confirmed: true, consent: true }).status, 400);
  // Text cap
  assert.equal(validateUnderstandPayload({ text: 'a'.repeat(MAX_TEXT_CHARS + 1), age18Confirmed: true, consent: true }).status, 413);
  // Invalid base64 audio
  assert.equal(validateUnderstandPayload({ audio: 'not!valid@audio', age18Confirmed: true, consent: true }).status, 400);
  // Valid payload
  assert.equal(validateUnderstandPayload({ text: 'Feeling stressed', lang: 'hi', age18Confirmed: true, consent: true }).ok, true);

  // Sanitized errors never leak raw secret/message
  const sanitized = sanitizeProviderError(new Error('Groq 401: invalid key gsk_secret_999'), 'groq');
  assert.equal(sanitized.status, 502);
  assert.equal(sanitized.message.includes('gsk_secret_999'), false);

  // Memory rate limiter blocks after max
  const limiter = createMemoryRateLimiter({ max: 2, windowMs: 10_000 });
  assert.equal((await checkRateLimit('ip-1', { env: {}, memoryLimiter: limiter })).allowed, true);
  assert.equal((await checkRateLimit('ip-1', { env: {}, memoryLimiter: limiter })).allowed, true);
  assert.equal((await checkRateLimit('ip-1', { env: {}, memoryLimiter: limiter })).allowed, false);

  // Crisis short-circuit inside normalizeAiResult
  assert.equal(normalizeAiResult({ urgent: false }, 'want to end my life').urgent, true);
});
