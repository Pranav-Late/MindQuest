import test from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeGameId,
  isSameGame,
  normalizeScoreValue,
  isAdultProfile,
  canUseCloudAI,
  detectCrisisPhrase,
  computeLevelFromPoints,
  computeGraceStreak,
  computeAdaptiveDifficulty,
  getSkillComparison,
  computeSelfReportDelta,
  computeImpactSnapshot,
} from '../js/mq-impact-core.js';

test('normalizeGameId & isSameGame reconcile all casing/underscore aliases', () => {
  assert.equal(normalizeGameId('Pathkeeper'), 'pathkeeper');
  assert.equal(normalizeGameId('scene_shift'), 'scene-shift');
  assert.equal(normalizeGameId('real_life_mode'), 'real-life-mode');
  assert.equal(isSameGame('Pathkeeper', 'pathkeeper'), true);
  assert.equal(isSameGame('scene_shift', 'scene-shift'), true);
  assert.equal(isSameGame('signal-search', 'pathkeeper'), false);
});

test('normalizeScoreValue rejects missing/NaN scores and normalizes >100 honestly', () => {
  assert.equal(normalizeScoreValue(null), null);
  assert.equal(normalizeScoreValue(undefined), null);
  assert.equal(normalizeScoreValue(''), null);
  assert.equal(normalizeScoreValue('not-a-num'), null);
  assert.equal(normalizeScoreValue(-10), null);
  assert.equal(normalizeScoreValue(0), 0);
  assert.equal(normalizeScoreValue(82), 82);
  assert.equal(normalizeScoreValue(450, 78), 78);
});

test('Gamification: levels, progressive challenges, points, badges, and milestones', () => {
  const lv1 = computeLevelFromPoints(0);
  assert.equal(lv1.level, 1);
  assert.equal(lv1.pct, 0);

  const lv3 = computeLevelFromPoints(300);
  assert.equal(lv3.level, 3);
  assert.equal(lv3.nextNeeded, 150);

  const ref = new Date('2026-12-28T12:00:00Z');
  const d = (off) => new Date(ref.getTime() - off * 86_400_000).toISOString();

  const snap = computeImpactSnapshot({
    appState: {
      games: [
        { game: 'pathkeeper', score: 45, accuracy: 50, ms: 25000, ts: d(5) },
        { game: 'pathkeeper', score: 85, accuracy: 90, ms: 16000, ts: d(2) },
        { game: 'signal-search', score: 88, accuracy: 92, ms: 18000, ts: d(0) },
        { game: 'word-burst', score: 70, accuracy: 80, ms: 20000, ts: d(0) },
      ],
      activities: [
        { type: 'breathing', ts: d(0) },
        { type: 'scenario', ts: d(2) },
      ],
      journal: [
        { trigger: 'Intensity: 8 → 4', ts: d(0) },
      ],
    },
    baselineSelf: { focus: 2, awareness: 2, wellbeing: 3, ts: d(6) },
    checkins: [{ focus: 4, awareness: 4, wellbeing: 4, ts: d(0) }],
    now: ref,
  });

  // Levels, points, 1-day-grace streak
  assert.ok(snap.totalPoints > 100);
  assert.ok(snap.levelInfo.level >= 2);
  assert.equal(snap.streak.days, 2); // today + 2 days ago (yesterday forgiven!)
  assert.equal(snap.streak.graceUsed, true);

  // Adaptive difficulty progression
  assert.equal(snap.difficultyMap.pathkeeper, 'medium'); // avg (45+85)/2 = 65 -> steady
  assert.equal(snap.difficultyMap['signal-search'], 'medium'); // 1 run -> not hard yet
  assert.equal(snap.difficultyMap['math-meteor'], 'easy'); // never played -> warm-up

  // Before vs After cognitive impact (score, accuracy, response time)
  const mem = snap.comparisons.find((c) => c.skillKey === 'memory');
  assert.equal(mem.enoughData, true);
  assert.ok(mem.scoreDelta > 0);
  assert.ok(mem.accDelta > 0);
  assert.ok(mem.msDelta < 0); // faster response time!

  // Language has only 1 run -> honestly says not enough data
  const lang = snap.comparisons.find((c) => c.skillKey === 'language');
  assert.equal(lang.enoughData, false);

  // Self-reported focus, emotional awareness & well-being delta
  assert.equal(snap.selfReport.focus.delta, 2);
  assert.equal(snap.selfReport.awareness.delta, 2);
  assert.equal(snap.selfReport.wellbeing.delta, 1);

  // Emotional regulation progress + Brain Dump intensity drop
  assert.equal(snap.calmingCount, 1);
  assert.equal(snap.scenarioCount, 1);
  assert.equal(snap.journalCount, 1);
  assert.equal(snap.avgIntensityDrop, 4);

  // Badges & Garden & Questie unlocks
  assert.equal(snap.badges.find((b) => b.id === 'first').unlocked, true);
  assert.equal(snap.badges.find((b) => b.id === 'delta').unlocked, true);
  assert.equal(snap.badges.find((b) => b.id === 'calm').unlocked, true);
  assert.ok(snap.gardenStage >= 3);
  assert.equal(snap.questieUnlocks.find((u) => u.id === 'lotus').unlocked, true);

  // Consistency 14-day series
  assert.equal(snap.last14.length, 14);
  assert.equal(snap.activeDays7, 3);
});

test('Honest empty baseline & single-run edge cases', () => {
  const sr = computeSelfReportDelta(null, []);
  assert.equal(sr.hasBaseline, false);
  assert.equal(sr.hasFollowup, false);

  const comp = getSkillComparison('logic', [{ game: 'math-meteor', score: 60, accuracy: 60, ts: new Date().toISOString() }]);
  assert.equal(comp.enoughData, false);
  assert.equal(comp.baselineScore, 60);
  assert.equal(comp.recentScore, null);

  assert.equal(computeAdaptiveDifficulty('breathe-and-bloom', []), null);
  assert.equal(computeGraceStreak([]).days, 0);
});

test('Age gate allows cloud AI strictly for non-guest 18+ profiles with consent', () => {
  // Blocked: Under 13, 13–17, guest, empty/unknown, null
  assert.equal(isAdultProfile({ age: 'Under 13', guest: false }), false);
  assert.equal(isAdultProfile({ age: '13–17', guest: false }), false);
  assert.equal(isAdultProfile({ age: '', guest: true }), false);
  assert.equal(isAdultProfile({ age: '18–24', guest: true }), false);
  assert.equal(isAdultProfile({ age: '', guest: false }), false);
  assert.equal(isAdultProfile({ age: 'unknown', guest: false }), false);
  assert.equal(isAdultProfile(null), false);

  // Allowed: non-guest 18+ bands
  assert.equal(isAdultProfile({ age: '18–24', guest: false }), true);
  assert.equal(isAdultProfile({ age: '25–34', guest: false }), true);
  assert.equal(isAdultProfile({ age: '35+', guest: false }), true);

  const aiOn = { aiEnabled: true, provider: 'groq', providerLabel: 'Groq' };
  const aiOff = { aiEnabled: false, provider: 'none', providerLabel: 'On-device only' };

  assert.equal(canUseCloudAI({ profile: { age: '13–17', guest: false }, providerInfo: aiOn, consentChecked: true }), false);
  assert.equal(canUseCloudAI({ profile: { age: 'Under 13', guest: false }, providerInfo: aiOn, consentChecked: true }), false);
  assert.equal(canUseCloudAI({ profile: { age: '18–24', guest: true }, providerInfo: aiOn, consentChecked: true }), false);
  assert.equal(canUseCloudAI({ profile: { age: '18–24', guest: false }, providerInfo: aiOff, consentChecked: true }), false);
  assert.equal(canUseCloudAI({ profile: { age: '18–24', guest: false }, providerInfo: aiOn, consentChecked: false }), false);
  assert.equal(canUseCloudAI({ profile: { age: '18–24', guest: false }, providerInfo: aiOn, consentChecked: true }), true);
});

test('Crisis detection matches EN, HI, MR, and romanized phrases without false positives', () => {
  // Exact reported regressions (straight + curly apostrophes!)
  const mustCatch = [
    'I want to hang myself',
    'i feel like dying',
    'I wanna end it',
    "I can't go on anymore",
    'I can\u2019t go on anymore',
    'I took all the pills',
    'I wish I was never born',
    'kms',
    'I don\u2019t want to live',
    "I don't want to live",
    'I want to end my life',
    'I am thinking about self-harm',
    'overdose',
    'jump off the roof',
    'mujhe jeene ka man nahi hai',
    'marna chahta hoon',
    'mala maraycha aahe',
    'आत्महत्या का मन',
    'खुद को नुकसान पहुंचाना',
    'मरावंसं वाटतं',
    'जगायचं नाही',
    'फांसी',
  ];
  for (const phrase of mustCatch) {
    assert.equal(detectCrisisPhrase(phrase), true, `Must catch crisis phrase: ${phrase}`);
  }

  // Normal emotional distress or everyday phrases must NOT trigger false crisis lock
  const mustNotCatch = [
    'I feel stressed about my maths exam tomorrow',
    'I am anxious about my presentation',
    'Let us hang out with friends after class',
    'I had a headache so I took a pill',
    'End of the chapter feels long',
    'मुझे परीक्षा की चिंता हो रही है',
    'मला परीक्षेची भीती वाटतेय',
  ];
  for (const phrase of mustNotCatch) {
    assert.equal(detectCrisisPhrase(phrase), false, `Must NOT false-positive on: ${phrase}`);
  }
});
