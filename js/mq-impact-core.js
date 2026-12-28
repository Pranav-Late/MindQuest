/**
 * MindQuest — Gamification, Baseline & Impact Measurement Core (Pure, Testable)
 *
 * Covers ALL mandatory hackathon requirements:
 *   Gamification & Engagement:
 *     - Levels & progressive challenges
 *     - Points & achievement badges (with progress)
 *     - Streaks (1-day grace) & daily challenges
 *     - Difficulty progression (adaptive easy -> medium -> hard)
 *     - Personal performance dashboards
 *     - Milestones & rewards (Questie looks + Growing Garden)
 *     - Progress visualisation data series
 *   Baseline (Before Usage) & Impact Measurement (After Usage):
 *     - Initial cognitive performance baseline (score, accuracy, response time)
 *     - Initial self-reported focus, emotional awareness & well-being (1-5)
 *     - Changes across repeated cognitive activities (delta or "Not enough data yet")
 *     - Improvement in accuracy / task completion & response time
 *     - Consistency of participation (7-day & 14-day active days)
 *     - Changes in self-reported emotional awareness & well-being
 *     - Progress in emotional regulation & mindfulness activities
 *   Honest scope: practice progress only — NOT scientific proof of IQ, grades, or mental health.
 */

export const STORAGE_KEYS = {
  app: 'mindquest.v1',
  daily: 'mqm.v1',
  baseline: 'mindquest_baseline_self_v1',
  checkins: 'mindquest_impact_checkins_v1',
  gameBaselines: 'mindquest_game_baselines_v1',
  sessions: 'mindquest_sessions_v1',
  realLife: 'mindquest_real_life_sessions_v1',
  pointsLedger: 'mindquest_points_ledger_v1_local-preview',
};

const ID_ALIASES = {
  Pathkeeper: 'pathkeeper',
  pathkeeper: 'pathkeeper',
  scene_shift: 'scene-shift',
  'scene-shift': 'scene-shift',
  'signal-search': 'signal-search',
  signal_search: 'signal-search',
  'word-burst': 'word-burst',
  word_burst: 'word-burst',
  'math-meteor': 'math-meteor',
  'logic-circuit': 'logic-circuit',
  'detectives-case': 'detectives-case',
  'market-master': 'market-master',
  'breathe-and-bloom': 'breathe-and-bloom',
  'colour-my-feelings': 'colour-my-feelings',
  'my-safe-haven': 'my-safe-haven',
  real_life_mode: 'real-life-mode',
  'real-life-mode': 'real-life-mode',
};

export const GAME_META = {
  pathkeeper: { id: 'pathkeeper', title: 'Pathkeeper', skill: 'memory', scored: true },
  'scene-shift': { id: 'scene-shift', title: 'Scene Shift', skill: 'attention', scored: true },
  'signal-search': { id: 'signal-search', title: 'Signal Search', skill: 'memory', scored: true },
  'word-burst': { id: 'word-burst', title: 'Word Burst', skill: 'language', scored: true },
  'math-meteor': { id: 'math-meteor', title: 'Math Meteor', skill: 'logic', scored: true },
  'logic-circuit': { id: 'logic-circuit', title: 'Logic Circuit', skill: 'logic', scored: true },
  'detectives-case': { id: 'detectives-case', title: "The Detective's Case", skill: 'logic', scored: true },
  'market-master': { id: 'market-master', title: 'Market Master', skill: 'logic', scored: true },
  'breathe-and-bloom': { id: 'breathe-and-bloom', title: 'Breathe & Bloom', skill: 'calm', scored: false },
  'colour-my-feelings': { id: 'colour-my-feelings', title: 'Colour My Feelings', skill: 'calm', scored: false },
  'my-safe-haven': { id: 'my-safe-haven', title: 'My Safe Haven', skill: 'calm', scored: false },
  'real-life-mode': { id: 'real-life-mode', title: 'Real Life Mode', skill: 'bridge', scored: false },
};

export const LEVEL_TITLES = [
  { level: 1, minPts: 0, en: 'Seedling', hi: 'अंकुर', mr: 'अंकुर' },
  { level: 2, minPts: 100, en: 'Explorer', hi: 'खोजी', mr: 'शोधक' },
  { level: 3, minPts: 250, en: 'Focus Builder', hi: 'ध्यान साधक', mr: 'लक्ष साधक' },
  { level: 4, minPts: 450, en: 'Mind Sculptor', hi: 'मन शिल्पी', mr: 'मन शिल्पी' },
  { level: 5, minPts: 700, en: 'Calm Strategist', hi: 'शांत रणनीतिकार', mr: 'शांत नियोजक' },
  { level: 6, minPts: 1000, en: 'MindQuest Guide', hi: 'MindQuest मार्गदर्शक', mr: 'MindQuest मार्गदर्शक' },
];

export const DIFFICULTY_TIERS = [
  { id: 'easy', level: 1, en: 'Lv.1 Warm-Up', hi: 'स्तर 1 आसान', mr: 'स्तर 1 सोपे' },
  { id: 'medium', level: 2, en: 'Lv.2 Steady', hi: 'स्तर 2 मध्यम', mr: 'स्तर 2 मध्यम' },
  { id: 'hard', level: 3, en: 'Lv.3 Challenge', hi: 'स्तर 3 चुनौती', mr: 'स्तर 3 आव्हान' },
];

export function normalizeGameId(rawId) {
  if (!rawId || typeof rawId !== 'string') return '';
  const trimmed = rawId.trim();
  return ID_ALIASES[trimmed] || trimmed.toLowerCase().replace(/_/g, '-');
}

export function isSameGame(incomingId, expectedId) {
  const a = normalizeGameId(incomingId);
  const b = normalizeGameId(expectedId);
  return Boolean(a && b && a === b);
}

export const ADULT_AGE_BANDS = new Set(['18–24', '25–34', '35+', '18-24', '25-34']);

/**
 * Returns true ONLY when the user has a non-guest profile with a self-declared 18+ age band.
 * Under 13, 13–17, guest, missing, or unknown age all return false.
 */
export function isAdultProfile(profile) {
  if (!profile || typeof profile !== 'object') return false;
  if (profile.guest === true) return false;
  const age = typeof profile.age === 'string' ? profile.age.trim() : '';
  return ADULT_AGE_BANDS.has(age);
}

export function canUseCloudAI({ profile, providerInfo, consentChecked }) {
  return Boolean(
    isAdultProfile(profile) &&
    providerInfo?.aiEnabled === true &&
    consentChecked === true
  );
}

export const CRISIS_PATTERNS = [
  /\bsuicid/i,
  /\b(kms|kys)\b/i,
  /\b(kill(ing)?|hurt(ing)?|harm(ing)?|cut(ting)?|hang(ing)?|burn(ing)?|drown(ing)?|shoot(ing)?|poison(ing)?|slit(ting)?|strangl(e|ing))\s+my\s?self\b/i,
  /\bself[\s-]?harm/i,
  /\b(want|wanna|wish|going|gonna|ready|need|plan(ning)?|think(ing)?)\s+(to\s+|about\s+)?(die|dying|be dead|disappear forever|hang myself|jump off|end it|end my life)\b/i,
  /\bfeel(ing)?\s+like\s+(dying|killing myself|ending it|giving up on life)\b/i,
  /\b(end|ending)\s+(my\s+life|it\s+all|this\s+life|it\s*(?:$|[.,!?]))/i,
  /\b(can'?t|cannot)\s+(go on|keep going|take (it|this)|do this|live like this)(\s+anymore)?\b/i,
  /\b(don'?t|do not)\s+want\s+to\s+(live|be alive|exist|wake up|go on)\b/i,
  /\b(wish|wishing)\s+i\s+(was|were)\s+(never\s+born|dead|gone)\b/i,
  /\b(never\s+(been|was)\s+born|shouldn'?t\s+be\s+alive|don'?t\s+deserve\s+to\s+live)\b/i,
  /\b(took|taken|swallow(ed)?|ate|eat(ing)?|drank|drink(ing)?)\s+(all\s+(the|my)\s+|too\s+many\s+)?(pills|tablets|meds|medication|poison|bleach)\b/i,
  /\boverdos(e|ed|ing)\b/i,
  /\bno\s+(reason|point)\s+(to|in)\s+(live|living|going on)\b/i,
  /\bbetter\s+off\s+(dead|without me)\b/i,
  /\b(jump(ing)?|leap(ing)?)\s+off\s+(a\s+|the\s+)?(roof|building|bridge|balcony|terrace|cliff)\b/i,
  /\b(someone|he|she|they)\s+(is|are)\s+(going to|gonna)\s+(kill|hurt)\s+me\b/i,
  /\b(marna|mar\s+jana|jaan\s+de(na|ni)?)\s+(chahta|chahti|hai|hun|hoon)?\b/i,
  /\b(jeene|jine)\s+ka\s+(man|mann|dil)\s+nahi\b/i,
  /\bmarne\s+ka\s+(man|mann)\b/i,
  /\b(khudkushi|aatmahatya|phaansi|fansi|galfas|zahar\s+kha|jeev\s+d(e|ya))\b/i,
  /\b(marav[ae]s[ae]|jagav[ae]s[ae]\s+vatat\s+nahi|mar(ay|ay)ch[ae]|jagaych[ae]\s+nahi)\b/i,
  /\b(want\s+to\s+disappear|suicide\s+kar)\b/i,
  /आत्महत्या|खुदकुशी|ख़ुदकुशी|फांसी|फाँसी|ज़हर|जहर/,
  /(मरना|मर जाना|जान देना|जान दे दूँ|जान दे दूं)\s*(चाहता|चाहती|है)?/,
  /(जीने का (मन|दिल) नहीं|जीना नहीं चाहत|खुद को (नुकसान|चोट|खत्म)|मर जाऊ|गला घोंट|लटक जाऊ)/,
  /(मरावंसं|मरावेसे|मरायचं|मरायचे|जीव द्यावा|जीव द्यायचा|जगावंसं वाटत नाही|जगावेसे वाटत नाही|जगायचं नाही|स्वतःला (इजा|संपव)|मरून जा|गळफास)/,
  /\bhopeless\b/i,
];

export function normalizeCrisisInput(text) {
  return String(text || '')
    .normalize('NFC')
    .replace(/[\u2018\u2019\u02BC\u2032`\u00B4]/g, "'")
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ');
}

export function detectCrisisPhrase(text) {
  const s = normalizeCrisisInput(text);
  if (!s.trim()) return false;
  return CRISIS_PATTERNS.some((re) => re.test(s));
}

export function toDayKey(dateLike = new Date()) {
  const d = new Date(dateLike);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function normalizeScoreValue(rawScore, rawAccuracy = null) {
  if (rawScore === null || rawScore === undefined || rawScore === '') return null;
  const num = Number(rawScore);
  if (!Number.isFinite(num) || num < 0) return null;
  if (num <= 100) return Math.round(num);
  if (rawAccuracy != null && Number.isFinite(Number(rawAccuracy))) {
    return Math.max(0, Math.min(100, Math.round(Number(rawAccuracy))));
  }
  return Math.min(100, Math.round(num / 10));
}

export function computeLevelFromPoints(totalPoints) {
  const pts = Math.max(0, Math.round(Number(totalPoints) || 0));
  let current = LEVEL_TITLES[0];
  let next = LEVEL_TITLES[1] || null;
  for (let i = 0; i < LEVEL_TITLES.length; i++) {
    if (pts >= LEVEL_TITLES[i].minPts) {
      current = LEVEL_TITLES[i];
      next = LEVEL_TITLES[i + 1] || null;
    }
  }
  if (!next) {
    return { level: current.level, title: current, totalPoints: pts, currentInLevel: pts - current.minPts, nextNeeded: 0, pct: 100 };
  }
  const span = next.minPts - current.minPts;
  const into = pts - current.minPts;
  return {
    level: current.level,
    title: current,
    nextTitle: next,
    totalPoints: pts,
    currentInLevel: into,
    nextNeeded: span - into,
    nextThreshold: next.minPts,
    pct: Math.max(0, Math.min(100, Math.round((into / span) * 100))),
  };
}

export function computeGraceStreak(timestamps, referenceDate = new Date()) {
  const activeDays = new Set((timestamps || []).map((ts) => toDayKey(ts)).filter(Boolean));
  if (activeDays.size === 0) return { days: 0, graceUsed: false, todayDone: false, activeDays: 0 };

  const today = new Date(referenceDate);
  const todayDone = activeDays.has(toDayKey(today));
  const cursor = new Date(today);
  if (!todayDone) cursor.setDate(cursor.getDate() - 1);

  let days = 0;
  let graceLeft = 1;
  let graceUsed = false;

  for (let i = 0; i < 365; i++) {
    const k = toDayKey(cursor);
    if (activeDays.has(k)) {
      days += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (graceLeft > 0) {
      const prev = new Date(cursor);
      prev.setDate(prev.getDate() - 1);
      if (activeDays.has(toDayKey(prev))) {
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
  return { days, graceUsed, todayDone, activeDays: activeDays.size };
}

export function computeAdaptiveDifficulty(gameId, gameRecords) {
  const id = normalizeGameId(gameId);
  const meta = GAME_META[id];
  if (!meta || !meta.scored) return null;

  const recent = (gameRecords || [])
    .filter((g) => normalizeGameId(g.game) === id && Number.isFinite(Number(g.score)))
    .sort((a, b) => new Date(b.ts || 0).getTime() - new Date(a.ts || 0).getTime())
    .slice(0, 3);

  if (recent.length === 0) return 'easy';
  const avgScore = recent.reduce((s, x) => s + Number(x.score), 0) / recent.length;
  const accList = recent.map((x) => Number(x.accuracy)).filter(Number.isFinite);
  const avgAcc = accList.length ? accList.reduce((s, x) => s + x, 0) / accList.length : avgScore;

  if (recent.length >= 2 && avgScore >= 80 && avgAcc >= 80) return 'hard';
  if (avgScore >= 60 && avgAcc >= 60) return 'medium';
  return 'easy';
}

export function getSkillComparison(skillKey, gameRecords, customBaselines = {}) {
  const scoredIds = Object.values(GAME_META)
    .filter((g) => g.skill === skillKey && g.scored)
    .map((g) => g.id);

  const runs = (gameRecords || [])
    .filter((g) => scoredIds.includes(normalizeGameId(g.game)) && Number.isFinite(Number(g.score)))
    .sort((a, b) => new Date(a.ts || 0).getTime() - new Date(b.ts || 0).getTime());

  if (runs.length === 0) {
    return {
      skillKey,
      count: 0,
      enoughData: false,
      baselineScore: null,
      recentScore: null,
      scoreDelta: null,
      baselineAcc: null,
      recentAcc: null,
      accDelta: null,
      baselineMs: null,
      recentMs: null,
      msDelta: null,
    };
  }

  // Use immutable first-run baseline when available, or earliest runs
  const firstRun = runs[0];
  const storedBase = scoredIds.map((id) => customBaselines?.[id]).filter(Boolean);

  if (runs.length < 2) {
    const baseScore = storedBase.length
      ? Math.round(storedBase.reduce((s, b) => s + Number(b.score), 0) / storedBase.length)
      : Math.round(Number(firstRun.score));
    return {
      skillKey,
      count: runs.length,
      enoughData: false,
      baselineScore: baseScore,
      recentScore: null,
      scoreDelta: null,
      baselineAcc: Number.isFinite(Number(firstRun.accuracy)) ? Math.round(Number(firstRun.accuracy)) : null,
      recentAcc: null,
      accDelta: null,
      baselineMs: Number.isFinite(Number(firstRun.ms)) && Number(firstRun.ms) > 0 ? Math.round(Number(firstRun.ms)) : null,
      recentMs: null,
      msDelta: null,
    };
  }

  const sliceSize = Math.max(1, Math.min(3, Math.floor(runs.length / 2)));
  const early = runs.slice(0, sliceSize);
  const recent = runs.slice(-sliceSize);
  const avg = (arr, fn) => {
    const vals = arr.map(fn).filter((v) => Number.isFinite(v));
    return vals.length ? Math.round(vals.reduce((s, x) => s + x, 0) / vals.length) : null;
  };

  const baselineScore = avg(early, (x) => Number(x.score));
  const recentScore = avg(recent, (x) => Number(x.score));
  const baselineAcc = avg(early, (x) => (x.accuracy != null ? Number(x.accuracy) : NaN));
  const recentAcc = avg(recent, (x) => (x.accuracy != null ? Number(x.accuracy) : NaN));
  const baselineMs = avg(early, (x) => (Number(x.ms) > 0 ? Number(x.ms) : NaN));
  const recentMs = avg(recent, (x) => (Number(x.ms) > 0 ? Number(x.ms) : NaN));

  return {
    skillKey,
    count: runs.length,
    enoughData: true,
    baselineScore,
    recentScore,
    scoreDelta: baselineScore != null && recentScore != null ? recentScore - baselineScore : null,
    baselineAcc,
    recentAcc,
    accDelta: baselineAcc != null && recentAcc != null ? recentAcc - baselineAcc : null,
    baselineMs,
    recentMs,
    msDelta: baselineMs != null && recentMs != null ? recentMs - baselineMs : null, // negative = faster
  };
}

export function computeSelfReportDelta(baselineSelf, checkins = []) {
  if (!baselineSelf || !Array.isArray(checkins) || checkins.length === 0) {
    return { hasBaseline: Boolean(baselineSelf), hasFollowup: false, focus: null, awareness: null, wellbeing: null };
  }
  const latest = [...checkins].sort((a, b) => new Date(b.ts || 0).getTime() - new Date(a.ts || 0).getTime())[0];
  const pair = (k) => {
    const b = Number(baselineSelf[k]);
    const a = Number(latest[k]);
    if (!Number.isFinite(b) || !Number.isFinite(a)) return null;
    return { before: b, after: a, delta: a - b };
  };
  return {
    hasBaseline: true,
    hasFollowup: true,
    baselineDate: baselineSelf.ts,
    latestDate: latest.ts,
    focus: pair('focus'),
    awareness: pair('awareness'),
    wellbeing: pair('wellbeing'),
  };
}

export function computeImpactSnapshot({ appState = {}, sessionsV1 = [], realLifeV1 = [], baselineSelf = null, checkins = [], gameBaselines = {}, now = new Date() }) {
  const games = Array.isArray(appState.games) ? appState.games : [];
  const activities = Array.isArray(appState.activities) ? appState.activities : [];
  const journal = Array.isArray(appState.journal) ? appState.journal : [];

  // Combine mindquest.v1 games with verified mindquest_sessions_v1 (deduplicated)
  const seenKey = new Set(games.map((g) => `${normalizeGameId(g.game)}::${g.ts || g.day}`));
  const combinedGames = [...games];
  for (const s of sessionsV1 || []) {
    const gid = normalizeGameId(s.gameId || s.game_id);
    if (!gid || !GAME_META[gid]?.scored) continue;
    const score = normalizeScoreValue(s.metadata?.normalizedScore ?? s.score, s.accuracy);
    if (score === null) continue;
    const ts = s.completedAt || s.timestamp || s.startedAt;
    const key = `${gid}::${ts}`;
    if (seenKey.has(key)) continue;
    seenKey.add(key);
    combinedGames.push({ game: gid, score, accuracy: Number.isFinite(Number(s.accuracy)) ? Math.round(Number(s.accuracy)) : score, ms: Number(s.completionTimeMs) || 0, ts });
  }

  const calmingCount = activities.filter((a) => ['breathing', 'creative'].includes(a.type)).length;
  const scenarioCount =
    activities.filter((a) => a.type === 'scenario').length +
    (Array.isArray(realLifeV1) ? realLifeV1.filter((r) => r?.completion_status === 'completed').length : 0);
  const missionCount = activities.filter((a) => a.type === 'mission').length;
  const journalCount = journal.length;

  // Compute Brain Dump pre/post intensity drops when recorded as "Intensity: X → Y"
  const intensityDrops = journal
    .map((j) => {
      const m = String(j.trigger || '').match(/(\d+)\s*[→>-]+\s*(\d+)/);
      if (!m) return null;
      return { before: Number(m[1]), after: Number(m[2]), drop: Number(m[1]) - Number(m[2]) };
    })
    .filter(Boolean);
  const avgIntensityDrop = intensityDrops.length
    ? Number((intensityDrops.reduce((s, x) => s + x.drop, 0) / intensityDrops.length).toFixed(1))
    : null;

  // Points (honest, transparent, real sessions only)
  const gamePoints = combinedGames.reduce((sum, g) => sum + Math.max(5, Math.min(35, Math.round((Number(g.score) || 0) * 0.25 + 10))), 0);
  const totalPoints = gamePoints + activities.length * 15 + journalCount * 20;
  const levelInfo = computeLevelFromPoints(totalPoints);

  // Streak & 14-day participation consistency
  const allTimestamps = [
    ...combinedGames.map((g) => g.ts).filter(Boolean),
    ...activities.map((a) => a.ts).filter(Boolean),
    ...journal.map((j) => j.ts).filter(Boolean),
    ...(realLifeV1 || []).filter((r) => r?.completed_at).map((r) => r.completed_at),
  ];
  const streak = computeGraceStreak(allTimestamps, now);
  const dayCounts = {};
  for (const ts of allTimestamps) {
    const k = toDayKey(ts);
    if (k) dayCounts[k] = (dayCounts[k] || 0) + 1;
  }
  const last14 = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const k = toDayKey(d);
    last14.push({ key: k, label: d.toLocaleDateString(undefined, { weekday: 'short' }), count: dayCounts[k] || 0 });
  }
  const activeDays7 = last14.slice(-7).filter((d) => d.count > 0).length;
  const activeDays14 = last14.filter((d) => d.count > 0).length;

  // Skill comparisons (Before vs After)
  const comparisons = ['memory', 'attention', 'logic', 'language'].map((k) => getSkillComparison(k, combinedGames, gameBaselines));
  const improvedAny = comparisons.some((c) => c.enoughData && (c.scoreDelta > 0 || c.accDelta > 0));

  // Skill levels
  const skillLevels = [
    { key: 'memory', icon: '🧭', count: combinedGames.filter((g) => GAME_META[normalizeGameId(g.game)]?.skill === 'memory').length },
    { key: 'attention', icon: '👁️', count: combinedGames.filter((g) => GAME_META[normalizeGameId(g.game)]?.skill === 'attention').length },
    { key: 'logic', icon: '⚡', count: combinedGames.filter((g) => GAME_META[normalizeGameId(g.game)]?.skill === 'logic').length },
    { key: 'language', icon: '🌸', count: combinedGames.filter((g) => GAME_META[normalizeGameId(g.game)]?.skill === 'language').length },
    { key: 'calm', icon: '🌿', count: calmingCount + journalCount },
    { key: 'bridge', icon: '🌱', count: scenarioCount },
  ].map((s) => ({
    ...s,
    level: Math.floor(s.count / 3) + 1,
    inLevel: s.count % 3,
    pct: Math.round(((s.count % 3) / 3) * 100),
  }));

  // Difficulty progression per game
  const difficultyMap = {};
  for (const meta of Object.values(GAME_META).filter((m) => m.scored)) {
    difficultyMap[meta.id] = computeAdaptiveDifficulty(meta.id, combinedGames);
  }

  const totalRealSessions = combinedGames.length + calmingCount + scenarioCount + missionCount + journalCount;
  const uniqueActivities = new Set([
    ...combinedGames.map((g) => normalizeGameId(g.game)),
    ...activities.map((a) => a.type),
    ...(journalCount > 0 ? ['brain-dump'] : []),
  ]);

  const focusCount = skillLevels[0].count + skillLevels[1].count;
  const logicCount = skillLevels[2].count;
  const langCount = skillLevels[3].count;

  // 12 Honest Achievement Badges with real progress
  const badges = [
    { id: 'first', icon: '🌟', cur: Math.min(1, totalRealSessions), goal: 1, unlocked: totalRealSessions >= 1 },
    { id: 'focus', icon: '🧭', cur: Math.min(1, focusCount), goal: 1, unlocked: focusCount >= 1 },
    { id: 'memory3', icon: '👁️', cur: Math.min(3, focusCount), goal: 3, unlocked: focusCount >= 3 },
    { id: 'logic3', icon: '⚡', cur: Math.min(3, logicCount), goal: 3, unlocked: logicCount >= 3 },
    { id: 'word', icon: '🌸', cur: Math.min(1, langCount), goal: 1, unlocked: langCount >= 1 },
    { id: 'calm', icon: '🌿', cur: Math.min(1, calmingCount), goal: 1, unlocked: calmingCount >= 1 },
    { id: 'bridge', icon: '🌱', cur: Math.min(1, scenarioCount), goal: 1, unlocked: scenarioCount >= 1 },
    { id: 'journal', icon: '📓', cur: Math.min(1, journalCount), goal: 1, unlocked: journalCount >= 1 },
    { id: 'streak3', icon: '🔥', cur: Math.min(3, streak.days), goal: 3, unlocked: streak.days >= 3 },
    { id: 'week', icon: '📅', cur: Math.min(5, activeDays7), goal: 5, unlocked: activeDays7 >= 5 },
    { id: 'delta', icon: '📈', cur: improvedAny ? 1 : 0, goal: 1, unlocked: improvedAny },
    { id: 'explorer', icon: '🏆', cur: Math.min(6, uniqueActivities.size), goal: 6, unlocked: uniqueActivities.size >= 6 },
  ];

  // Milestones & Questie Rewards
  const gardenStage = totalRealSessions === 0 ? 0 : totalRealSessions < 2 ? 1 : totalRealSessions < 5 ? 2 : totalRealSessions < 9 ? 3 : totalRealSessions < 14 ? 4 : 5;
  const questieUnlocks = [
    { id: 'sprout', icon: '🌱', unlocked: totalRealSessions >= 1 },
    { id: 'explorer', icon: '🧢', unlocked: uniqueActivities.size >= 3 },
    { id: 'lotus', icon: '🪷', unlocked: calmingCount >= 1 },
    { id: 'glasses', icon: '👓', unlocked: focusCount >= 2 },
    { id: 'scarf', icon: '🧣', unlocked: totalRealSessions >= 8 },
  ];

  const selfReport = computeSelfReportDelta(baselineSelf, checkins);

  return {
    totalRealSessions,
    totalGames: combinedGames.length,
    calmingCount,
    scenarioCount,
    missionCount,
    journalCount,
    avgIntensityDrop,
    intensitySamples: intensityDrops.length,
    totalPoints,
    levelInfo,
    streak,
    activeDays7,
    activeDays14,
    last14,
    comparisons,
    skillLevels,
    difficultyMap,
    badges,
    gardenStage,
    questieUnlocks,
    selfReport,
    uniqueActivitiesCount: uniqueActivities.size,
  };
}
