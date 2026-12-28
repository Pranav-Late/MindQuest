/**
 * MindQuest Hash Router
 *
 * Routes:
 *   #/                 -> Home (Daily 5-minute quest, Garden, Questie)
 *   #/games            -> Full Games Library (all 12 games + search/filter)
 *   #/games/<slug>     -> Fullscreen Embedded Game Player
 *   #/checkin          -> Emotional Check-in / Brain Dump (18+ AI or Offline)
 *   #/bridge           -> Mind-to-Life Bridge (Real Life Mode hub & history)
 *   #/progress         -> Impact, Baselines, Mood Logs, Badges & Garden
 *   #/profile          -> Settings, Safety, Data Export/Delete & Supabase
 */

export function parseRoute(hash = window.location.hash) {
  const cleaned = (hash || '#/').replace(/^#/, '') || '/';
  const normalized = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;

  if (normalized === '/' || normalized === '/dashboard' || normalized === '/home') return { view: 'dashboard' };
  if (normalized === '/games') return { view: 'games' };
  if (normalized === '/checkin') return { view: 'checkin' };
  if (normalized === '/bridge') return { view: 'bridge' };
  if (normalized === '/progress') return { view: 'progress' };
  if (normalized === '/profile' || normalized === '/settings') return { view: 'profile' };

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
