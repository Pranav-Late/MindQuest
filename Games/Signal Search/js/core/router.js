/**
 * Lightweight Hash Router for MindQuest SPA
 */

export function createRouter(routes, onNotFound) {
  function getCurrentPath() {
    const hash = window.location.hash || '#/';
    const normalized = hash.startsWith('#') ? hash.slice(1) : hash;
    return normalized || '/';
  }

  function navigate(path) {
    const target = path.startsWith('#') ? path : `#${path}`;
    if (window.location.hash === target) {
      handleRouteChange();
      return;
    }
    window.location.hash = target;
  }

  function handleRouteChange() {
    const path = getCurrentPath();
    const handler = routes[path];
    if (handler) {
      handler(path);
    } else if (onNotFound) {
      onNotFound(path);
    }
  }

  function start() {
    window.addEventListener('hashchange', handleRouteChange);
    handleRouteChange();
  }

  return {
    start,
    navigate,
    getCurrentPath,
  };
}
