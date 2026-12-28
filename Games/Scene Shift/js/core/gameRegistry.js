/**
 * Central MindQuest Game Registry
 * Add new games here so navigation, the games hub, and progress tracking discover them automatically.
 */
export const MINDQUEST_GAMES = [
  {
    id: 'scene_shift',
    slug: 'scene-shift',
    title: 'Scene Shift',
    category: 'Cognitive Development',
    skills: ['Visual Observation', 'Short-Term Memory', 'Attention to Detail'],
    shortDescription:
      'Observe a scene of objects, remember their positions, and spot what disappeared, appeared, or moved.',
    route: '#/games/scene-shift',
    accentColor: '#9B8AFF',
    estimatedMinutes: '2–4 min',
    status: 'playable',
  },
];

export function getGameBySlug(slug) {
  return MINDQUEST_GAMES.find((g) => g.slug === slug) || null;
}

export function getGameById(id) {
  return MINDQUEST_GAMES.find((g) => g.id === id) || null;
}
