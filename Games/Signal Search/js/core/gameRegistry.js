/**
 * Central MindQuest Game Registry
 *
 * Registers cognitive games integrated into the MindQuest platform.
 */

export const GAME_REGISTRY = [
  {
    id: 'signal-search',
    title: 'Signal Search',
    cognitiveSkill: 'Selective Attention',
    shortDescription:
      'Scan dense symbol grids to isolate exact targets while filtering out visually similar distractors.',
    levels: 5,
    estimatedMinutes: '3–5 min',
    route: '#/games/signal-search',
    badgeIcon: '✦',
  },
];

export function getGameById(gameId) {
  return GAME_REGISTRY.find((game) => game.id === gameId) || null;
}
