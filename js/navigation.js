/**
 * MindQuest Hash Router
 *
 * Routes:
 *   #/                 -> Dashboard
 *   #/games            -> Full Games Library (all 12 games + search/filter)
 *   #/games/<slug>     -> Embedded Game Player
 *   #/bridge           -> Mind-to-Life Bridge (Real Life Mode hub & history)
 *   #/progress         -> Progress, Streaks & Achievements
 *   #/profile          -> Account (Supabase Auth), Settings & Data
 *   #/companion        -> Original MindQuest (14).html Wellness Companion
 */

export function parseRoute(hash = window.location.hash) {
  const cleaned = (hash || '#/').replace(/^#/, '') || '/';
  const normalized = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;

  if (normalized === '/' || normalized === '/dashboard') return { view: 'dashboard' };
  if (normalized === '/games') return { view: 'games' };
  if (normalized === '/bridge') return { view: 'bridge' };
  if (normalized === '/progress') return { view: 'progress' };
  if (normalized === '/profile') return { view: 'profile' };
  if (normalized === '/companion') return { view: 'companion' };

  const gameMatch = normalized.match(/^\/games\/([a-z0-9-]+)\/?$/i);
  if (gameMatch) return { view: 'game', slug: gameMatch[1].toLowerCase() };

  return { view: 'dashboard' };
}

export function navigate(hash) {
  if (window.location.hash === hash) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  window.location.hash = hash;
}

export function startRouter(onRoute) {
  const handle = () => onRoute(parseRoute(window.location.hash));
  window.addEventListener('hashchange', handle);
  handle();
  return () => window.removeEventListener('hashchange', handle);
}
