/* ==========================================================================
   My Safe Haven — Environments, Palettes & Interactive Cozy Object Catalog
   ========================================================================== */

export const HAVEN_CONFIG = {
  gameId: 'my-safe-haven',
  category: 'emotional-regulation',
  categoryLabel: 'Emotional Regulation',
  languages: [
    { id: 'en', nativeLabel: 'English' },
    { id: 'hi', nativeLabel: 'हिन्दी' },
    { id: 'mr', nativeLabel: 'मराठी' },
  ],
};

export const ENVIRONMENTS = [
  { id: 'forest', daySky: '#d9ead7', nightSky: '#2a3a35', windowView: 'trees', accent: '#6d9276' },
  { id: 'beach', daySky: '#cfe7f5', nightSky: '#1f364d', windowView: 'sea', accent: '#5a8eb0' },
  { id: 'mountain', daySky: '#dfe5f2', nightSky: '#2a2f4a', windowView: 'peaks', accent: '#757ea8' },
  { id: 'reading', daySky: '#f3e7d5', nightSky: '#3b2f2a', windowView: 'city-soft', accent: '#9e7257' },
  { id: 'garden', daySky: '#e4f0e2', nightSky: '#283831', windowView: 'garden', accent: '#789c78' },
  { id: 'rainy', daySky: '#cfd9e3', nightSky: '#232c3d', windowView: 'rain', accent: '#6c7c96' },
];

export const WALL_COLORS = [
  { id: 'beige', hex: '#efe5d6', trim: '#c7b398' },
  { id: 'rose', hex: '#ecd9d9', trim: '#c4a4a4' },
  { id: 'sage', hex: '#d8e3d6', trim: '#a6baa4' },
  { id: 'blue', hex: '#d5e1ea', trim: '#9db4c7' },
  { id: 'lav', hex: '#e2dced', trim: '#b3a8c9' },
  { id: 'linen', hex: '#f4eee6', trim: '#cabba8' },
];

export const AMBIENT_SOUNDS = ['none', 'rain', 'breeze', 'hearth'];

export const ROOM_OBJECTS = [
  { id: 'sofa', category: 'furniture', w: 120, h: 70 },
  { id: 'armchair', category: 'furniture', w: 72, h: 68 },
  { id: 'bookshelf', category: 'furniture', w: 80, h: 112 },
  { id: 'rug', category: 'decor', w: 140, h: 48 },
  { id: 'table', category: 'furniture', w: 78, h: 48 },
  { id: 'lamp', category: 'lighting', w: 50, h: 98 },
  { id: 'candles', category: 'lighting', w: 48, h: 42 },
  { id: 'plant', category: 'plants', w: 52, h: 72 },
  { id: 'hanging', category: 'plants', w: 54, h: 76 },
  { id: 'blanket', category: 'comfort', w: 60, h: 52 },
  { id: 'tea', category: 'comfort', w: 54, h: 40 },
  { id: 'guitar', category: 'comfort', w: 44, h: 88 },
  { id: 'photos', category: 'decor', w: 76, h: 54 },
  { id: 'easel', category: 'comfort', w: 60, h: 86 },
  { id: 'cushion', category: 'comfort', w: 62, h: 42 },
  { id: 'journal', category: 'comfort', w: 46, h: 42 },
];

export const COMFORT_FEATURES = [
  'books', 'music', 'plants', 'lighting', 'blanket', 'photos', 'art', 'nature', 'tea', 'quiet',
];

export const DEFAULT_PLACEMENT = [
  { uid: 'def-rug', objId: 'rug', x: 50, y: 84, scale: 1 },
  { uid: 'def-sofa', objId: 'sofa', x: 48, y: 69, scale: 1 },
  { uid: 'def-plant', objId: 'plant', x: 18, y: 74, scale: 1 },
  { uid: 'def-lamp', objId: 'lamp', x: 80, y: 64, scale: 1 },
];
