/**
 * Central MindQuest Game Registry — ALL 12 Games + Wellness Companion
 *
 * Groups every existing game found across the workspace:
 *   - 4 vanilla ES-module games in ./Games/
 *   - 8 React/Vite games built in ./Games/MindQuestSuite/dist/
 *   - 1 MindQuest Wellness Companion app (./MindQuest (14).html)
 */

const SUITE_URL = (gameId) => `./Games/MindQuestSuite/dist/index.html?game=${encodeURIComponent(gameId)}&embed=1`;

export const MINDQUEST_GAMES = [
  // ---- Memory & Attention (3) ----
  {
    slug: 'pathkeeper',
    gameId: 'Pathkeeper',
    storageType: 'sessions_v1',
    title: 'Pathkeeper',
    category: 'Memory & Attention',
    filterGroup: 'memory',
    icon: '🧭',
    accentColor: '#38bdf8',
    estimatedMinutes: '3–5 min',
    hasScoring: true,
    entryUrl: './Games/Pathkeeper/index.html',
    skills: ['Spatial Memory', 'Route Recall', 'Sequential Planning'],
    shortDescription:
      'Observe glowing routes across a grid, hold the sequence in memory, and reproduce increasingly complex linear and branching paths.',
    instructions: [
      'Choose a difficulty level and press Start to begin a round.',
      'Watch carefully as the route illuminates cell by cell across the grid.',
      'Once the preview ends, click or tap the cells to recreate the exact path.',
      'Complete rounds accurately to progress to longer and branching routes.',
    ],
  },
  {
    slug: 'scene-shift',
    gameId: 'scene_shift',
    storageType: 'sessions_v1',
    title: 'Scene Shift',
    category: 'Memory & Attention',
    filterGroup: 'memory',
    icon: '👁️',
    accentColor: '#9b8aff',
    estimatedMinutes: '2–4 min',
    hasScoring: true,
    entryUrl: './Games/Scene%20Shift/index.html#/games/scene-shift',
    skills: ['Visual Observation', 'Short-Term Memory', 'Attention to Detail'],
    shortDescription:
      'Study a scene of arranged objects, remember where everything belongs, and spot what disappeared, appeared, or shifted position.',
    instructions: [
      'Select your preferred difficulty and begin observing the scene.',
      'Memorize each object and its position before the brief transition.',
      'Select every object that disappeared, appeared, or moved.',
      'Submit your selections to review hits, missed changes, and score.',
    ],
  },
  {
    slug: 'signal-search',
    gameId: 'signal-search',
    storageType: 'sessions_v1',
    title: 'Signal Search',
    category: 'Memory & Attention',
    filterGroup: 'memory',
    icon: '✦',
    accentColor: '#fbbf24',
    estimatedMinutes: '3–5 min',
    hasScoring: true,
    entryUrl: './Games/Signal%20Search/index.html#/games/signal-search',
    skills: ['Selective Attention', 'Visual Scanning', 'Focus'],
    shortDescription:
      'Scan dense grids of symbols to isolate exact targets while filtering out visually similar distractors across 5 progressive levels.',
    instructions: [
      'Read the target rule shown at the top of each level carefully.',
      'Tap or click every symbol in the grid matching the target condition.',
      'Level 5 introduces conditional search next to a secondary symbol.',
      'Submit to review exact hits, false alarms, and missed targets.',
    ],
  },

  // ---- Reasoning & Maths (4) ----
  {
    slug: 'detectives-case',
    gameId: 'detectives-case',
    storageType: 'points_ledger',
    title: "The Detective's Case",
    category: 'Reasoning & Maths',
    filterGroup: 'reasoning',
    icon: '🔎',
    accentColor: '#f43f5e',
    estimatedMinutes: '4–7 min',
    hasScoring: true,
    entryUrl: SUITE_URL('detectives-case'),
    skills: ['Logical Deduction', 'Evidence Analysis', 'Critical Thinking'],
    shortDescription:
      'Investigate engaging mystery cases, inspect clues and testimonies, and deduce the correct conclusion from the evidence.',
    instructions: [
      'Select a case file and carefully read the scenario and clues.',
      'Eliminate contradictions using deductive reasoning.',
      'Submit your conclusion to reveal the solution and earn MindQuest points.',
    ],
  },
  {
    slug: 'market-master',
    gameId: 'market-master',
    storageType: 'points_ledger',
    title: 'Market Master',
    category: 'Reasoning & Maths',
    filterGroup: 'reasoning',
    icon: '🛒',
    accentColor: '#10b981',
    estimatedMinutes: '3–6 min',
    hasScoring: true,
    entryUrl: SUITE_URL('market-master'),
    skills: ['Mental Arithmetic', 'Budgeting', 'Smart Decisions'],
    shortDescription:
      'Calculate totals, make change, and solve practical everyday market challenges to sharpen applied math fluency.',
    instructions: [
      'Read each shopper request or market pricing problem carefully.',
      'Compute totals, discounts, or change accurately.',
      'Complete rounds to earn MindQuest points and track your progress.',
    ],
  },
  {
    slug: 'math-meteor',
    gameId: 'math-meteor',
    storageType: 'points_ledger',
    title: 'Math Meteor',
    category: 'Reasoning & Maths',
    filterGroup: 'reasoning',
    icon: '☄️',
    accentColor: '#f59e0b',
    estimatedMinutes: '2–4 min',
    hasScoring: true,
    entryUrl: SUITE_URL('math-meteor'),
    skills: ['Number Fluency', 'Processing Speed', 'Arithmetic'],
    shortDescription:
      'Solve fast-paced arithmetic challenges before meteors land to build quick, confident mental calculation habits.',
    instructions: [
      'Choose a difficulty tier and press Play.',
      'Answer each incoming math prompt quickly and accurately.',
      'Finish the session to log your score and MindQuest points.',
    ],
  },
  {
    slug: 'logic-circuit',
    gameId: 'logic-circuit',
    storageType: 'points_ledger',
    title: 'Logic Circuit',
    category: 'Reasoning & Maths',
    filterGroup: 'reasoning',
    icon: '⚡',
    accentColor: '#3b82f6',
    estimatedMinutes: '3–6 min',
    hasScoring: true,
    entryUrl: SUITE_URL('logic-circuit'),
    skills: ['Boolean Logic', 'Pattern Recognition', 'Problem Solving'],
    shortDescription:
      'Wire and solve interactive logic gate puzzles to light up target outputs and strengthen structured thinking.',
    instructions: [
      'Inspect the inputs, gates, and target output of the circuit.',
      'Toggle inputs or configure logic nodes to satisfy the puzzle goal.',
      'Verify your circuit to advance and earn MindQuest points.',
    ],
  },

  // ---- Speech & Fluency (1) ----
  {
    slug: 'word-burst',
    gameId: 'word-burst',
    storageType: 'points_ledger',
    title: 'Word Burst',
    category: 'Speech & Fluency',
    filterGroup: 'speech',
    icon: '🌸',
    accentColor: '#a855f7',
    estimatedMinutes: '3–5 min',
    hasScoring: true,
    entryUrl: SUITE_URL('word-burst'),
    skills: ['Vocabulary', 'Word Retrieval', 'Multilingual (EN/HI/MR)'],
    shortDescription:
      'Generate words and expand expressive fluency with multilingual prompts across English, Hindi, and Marathi.',
    instructions: [
      'Pick your language (English, Hindi, or Marathi) and start a prompt.',
      'Enter valid, unique words fitting the category or rule.',
      'Unique words earn bonus MindQuest points!',
    ],
  },

  // ---- Emotional Regulation (3) ----
  {
    slug: 'breathe-and-bloom',
    gameId: 'breathe-and-bloom',
    storageType: 'points_ledger',
    title: 'Breathe & Bloom',
    category: 'Emotional Regulation',
    filterGroup: 'wellbeing',
    icon: '🌿',
    accentColor: '#4ade80',
    estimatedMinutes: '2–5 min',
    hasScoring: false,
    entryUrl: SUITE_URL('breathe-and-bloom'),
    skills: ['Paced Breathing', 'Relaxation', 'Multilingual (EN/HI/MR)'],
    shortDescription:
      'Follow gentle animated breathing cycles with optional soothing audio to help slow down and settle your nervous system.',
    instructions: [
      'Select a breathing rhythm and optional ambient audio.',
      'Inhale, hold, and exhale gently alongside the blooming flower.',
      'Complete a mindful session to earn calm practice points.',
    ],
  },
  {
    slug: 'colour-my-feelings',
    gameId: 'colour-my-feelings',
    storageType: 'points_ledger',
    title: 'Colour My Feelings',
    category: 'Emotional Regulation',
    filterGroup: 'wellbeing',
    icon: '🎨',
    accentColor: '#c084fc',
    estimatedMinutes: '3–5 min',
    hasScoring: false,
    entryUrl: SUITE_URL('colour-my-feelings'),
    skills: ['Emotional Awareness', 'Creative Expression', 'Multilingual (EN/HI/MR)'],
    shortDescription:
      'Express how you feel using colors, strokes, and gentle reflection prompts on an interactive creative canvas.',
    instructions: [
      'Choose colors and brushes that match your current mood or feelings.',
      'Paint freely on the canvas at your own pace.',
      'Save or complete your reflection to record your mindful check-in.',
    ],
  },
  {
    slug: 'my-safe-haven',
    gameId: 'my-safe-haven',
    storageType: 'points_ledger',
    title: 'My Safe Haven',
    category: 'Emotional Regulation',
    filterGroup: 'wellbeing',
    icon: '🏡',
    accentColor: '#fb923c',
    estimatedMinutes: '3–6 min',
    hasScoring: false,
    entryUrl: SUITE_URL('my-safe-haven'),
    skills: ['Grounding', 'Self-Comfort', 'Multilingual (EN/HI/MR)'],
    shortDescription:
      'Design and personalize your own comforting virtual room with calming objects, lighting, and atmosphere.',
    instructions: [
      'Browse the catalog of cozy room items and soothing decorations.',
      'Place and arrange elements to build a space that feels calm to you.',
      'Finish your sanctuary session to log your mindful practice.',
    ],
  },

  // ---- Mind-to-Life Bridge (1) ----
  {
    slug: 'real-life-mode',
    gameId: 'real_life_mode',
    storageType: 'real_life_v1',
    title: 'Real Life Mode',
    category: 'Mind-to-Life Bridge',
    filterGroup: 'bridge',
    icon: '🌱',
    accentColor: '#2dd4bf',
    estimatedMinutes: '3–6 min',
    hasScoring: false,
    entryUrl: './Games/Real%20Life%20Mode/index.html',
    skills: ['Perspective Taking', 'Decision-Making', 'Emotional Awareness'],
    shortDescription:
      'Explore realistic everyday scenarios, compare multiple perspectives, and write personal reflections without right-or-wrong scoring.',
    instructions: [
      'Choose an everyday situation from the scenario library.',
      'Select how you might respond, or write your own custom approach.',
      'Read explanations and alternative perspectives, then add an optional reflection.',
      'No right/wrong scores or clinical labels — focused purely on reflection.',
    ],
  },
];

export const COMPANION_APP = {
  slug: 'companion',
  title: 'MindQuest Wellness Companion',
  entryUrl: './MindQuest%20(14).html',
  shortDescription:
    'Daily missions, mood journaling, habit streaks, multilingual support (English, Hindi, Marathi), and optional AI emotional guide.',
  instructions: [
    'Opens your original MindQuest (14).html application directly inside MindQuest.',
    'Daily missions, journal entries, streaks, and settings stay saved in localStorage.',
    'The optional AI emotional guide requires running files (1)/server.js with a GEMINI_API_KEY.',
  ],
};

export const FILTER_GROUPS = [
  { id: 'all', label: 'All (12)' },
  { id: 'memory', label: 'Memory & Attention' },
  { id: 'reasoning', label: 'Reasoning & Maths' },
  { id: 'speech', label: 'Speech & Fluency' },
  { id: 'wellbeing', label: 'Emotional Regulation' },
  { id: 'bridge', label: 'Mind-to-Life Bridge' },
];

export function getGameBySlug(slug) {
  return MINDQUEST_GAMES.find((g) => g.slug === slug) || null;
}

export function getGameById(gameId) {
  return MINDQUEST_GAMES.find((g) => g.gameId === gameId) || null;
}
