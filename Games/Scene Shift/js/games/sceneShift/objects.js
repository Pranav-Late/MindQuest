/**
 * Predefined, visually distinct SVG object collection for Scene Shift.
 * Every object has a unique id, label, and high-contrast silhouette/color
 * so no two objects can be confused.
 */
export const SCENE_OBJECTS = [
  {
    id: 'sun',
    name: 'Sun',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="10" fill="#FBBF24"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6M9.9 9.9l4.2 4.2M33.9 33.9l4.2 4.2M38.1 9.9l-4.2 4.2M14.1 33.9l-4.2 4.2" stroke="#FBBF24" stroke-width="3" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'moon',
    name: 'Moon',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M33.5 31.5A14 14 0 0 1 16.5 14.5a14 14 0 1 0 17 17Z" fill="#C4B5FD" stroke="#9B8AFF" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'star',
    name: 'Star',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 6l5.4 11 12.1 1.8-8.8 8.5 2.1 12.1L24 33.7 13.2 39.4l2.1-12.1-8.8-8.5 12.1-1.8L24 6Z" fill="#FDE047" stroke="#EAB308" stroke-width="2" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'heart',
    name: 'Heart',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 40s-14-8.8-14-19a8.5 8.5 0 0 1 14-6.4A8.5 8.5 0 0 1 38 21c0 10.2-14 19-14 19Z" fill="#FB7185" stroke="#F43F5E" stroke-width="2" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'leaf',
    name: 'Leaf',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M38 10C22 10 11 19 11 33c0 2 1 4 4 4 14 0 23-11 23-27Z" fill="#4ADE80" stroke="#22C55E" stroke-width="2.2"/><path d="M12 36L29 19" stroke="#14532D" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'droplet',
    name: 'Droplet',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 7s12 13.5 12 22a12 12 0 1 1-24 0c0-8.5 12-22 12-22Z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.2"/><path d="M18 30a6 6 0 0 0 6 6" stroke="#E0F2FE" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'flame',
    name: 'Flame',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M25 6c3 8-4 11-4 17 0 3 2 5 5 5 4 0 6-4 5-9 5 4 7 9 7 14a14 14 0 1 1-28 0c0-8 6-16 15-27Z" fill="#FB923C" stroke="#EA580C" stroke-width="2" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'diamond',
    name: 'Gem',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M14 10h20l8 11-18 19L6 21l8-11Z" fill="#2DD4BF" stroke="#0D9488" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 21h36M14 10l4 11 6 19 6-19 4-11" stroke="#CCFBF1" stroke-width="1.6"/></svg>`,
  },
  {
    id: 'bell',
    name: 'Bell',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M14 21a10 10 0 1 1 20 0c0 8 4 11 4 11H10s4-3 4-11Z" fill="#FBBF24" stroke="#D97706" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 35a4 4 0 0 0 8 0" stroke="#FBBF24" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'key',
    name: 'Key',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="16" cy="24" r="7" stroke="#FDE047" stroke-width="3.5" fill="none"/><path d="M23 24h17M34 24v6M39 24v4" stroke="#FDE047" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'clock',
    name: 'Clock',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="15" fill="#E2E8F0" stroke="#64748B" stroke-width="3"/><path d="M24 14v10l7 4" stroke="#1E293B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'book',
    name: 'Book',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M10 11a4 4 0 0 1 4-4h22v30H14a4 4 0 0 0-4 4V11Z" fill="#818CF8" stroke="#4F46E5" stroke-width="2.2"/><path d="M10 37a4 4 0 0 1 4-4h22v6H14a4 4 0 0 1-4-2Z" fill="#E0E7FF"/></svg>`,
  },
  {
    id: 'cup',
    name: 'Mug',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M11 16h20v15a7 7 0 0 1-7 7h-6a7 7 0 0 1-7-7V16Z" fill="#F472B6" stroke="#DB2777" stroke-width="2.2"/><path d="M31 19h4a4 4 0 0 1 0 8h-4" stroke="#F472B6" stroke-width="3" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'crown',
    name: 'Crown',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 34L11 14l10 9 3-11 3 11 10-9 3 20H8Z" fill="#FACC15" stroke="#CA8A04" stroke-width="2.2" stroke-linejoin="round"/><rect x="8" y="34" width="32" height="5" rx="2" fill="#EAB308"/></svg>`,
  },
  {
    id: 'cloud',
    name: 'Cloud',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M15 35h20a8 8 0 0 0 1-15.9A10 10 0 0 0 16.5 17 7.5 7.5 0 0 0 15 35Z" fill="#93C5FD" stroke="#3B82F6" stroke-width="2.2" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'bolt',
    name: 'Bolt',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M27 6L12 26h11l-2 16 15-20H25l2-16Z" fill="#FDE047" stroke="#EAB308" stroke-width="2" stroke-linejoin="round"/></svg>`,
  },
  {
    id: 'apple',
    name: 'Apple',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 14c-6-2-13 3-13 12 0 9 6 15 11 15 2 0 3-.8 4-.8s2 .8 4 .8c5 0 11-6 11-15 0-9-7-14-13-12Z" fill="#EF4444" stroke="#B91C1C" stroke-width="2"/><path d="M24 14c0-4 2-7 5-8" stroke="#84CC16" stroke-width="2.8" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'house',
    name: 'House',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 23L24 9l16 14v16H8V23Z" fill="#FCA5A5" stroke="#DC2626" stroke-width="2.2" stroke-linejoin="round"/><rect x="20" y="27" width="8" height="12" rx="1" fill="#7F1D1D"/></svg>`,
  },
  {
    id: 'rocket',
    name: 'Rocket',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 6c7 6 10 15 10 23H14c0-8 3-17 10-23Z" fill="#A78BFA" stroke="#7C3AED" stroke-width="2.2"/><circle cx="24" cy="20" r="3.5" fill="#F5F3FF"/><path d="M14 25l-5 6h5M34 25l5 6h-5M20 33l4 8 4-8" fill="#FB923C"/></svg>`,
  },
  {
    id: 'anchor',
    name: 'Anchor',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="11" r="4" stroke="#38BDF8" stroke-width="3"/><path d="M24 15v24M16 21h16M11 28a13 13 0 0 0 26 0" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'mushroom',
    name: 'Shroom',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M10 24a14 14 0 0 1 28 0H10Z" fill="#F87171" stroke="#DC2626" stroke-width="2.2"/><rect x="19" y="24" width="10" height="14" rx="3" fill="#FDE68A"/><circle cx="19" cy="17" r="2.2" fill="#FEF2F2"/><circle cx="28" cy="15" r="2" fill="#FEF2F2"/></svg>`,
  },
  {
    id: 'music',
    name: 'Note',
    svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M19 34V12l17-3v22" stroke="#34D399" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15" cy="35" r="4.5" fill="#34D399"/><circle cx="32" cy="32" r="4.5" fill="#34D399"/></svg>`,
  },
];

export const OBJECT_BY_ID = Object.fromEntries(SCENE_OBJECTS.map((obj) => [obj.id, obj]));
