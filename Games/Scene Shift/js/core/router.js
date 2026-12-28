/**
 * Lightweight Hash Router for MindQuest SPA
 */
export function createRouter(routes, onNotFound) {
  let currentCleanup = null;

  function getPath() {
    const hash = window.location.hash || '#/';
    return hash.startsWith('#') ? hash.slice(1) : hash;
  }

  function handleRoute() {
    if (typeof currentCleanup === 'function') {
      currentCleanup();
      currentCleanup = null;
    }

    const path = getPath();
    const route = routes[path];
    if (route) {
      currentCleanup = route() || null;
    } else if (onNotFound) {
      currentCleanup = onNotFound(path) || null;
    }
  }

  function navigate(hashRoute) {
    if (window.location.hash === hashRoute) {
      handleRoute();
    } else {
      window.location.hash = hashRoute;
    }
  }

  function start() {
    window.addEventListener('hashchange', handleRoute);
    handleRoute();
  }

  return {
    start,
    navigate,
    getPath,
  };
}
