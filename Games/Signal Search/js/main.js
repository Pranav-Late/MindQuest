/**
 * MindQuest Application Entry Point
 */

import { createRouter } from './core/router.js';
import { getGameById } from './core/gameRegistry.js';
import { renderNavbar } from './components/navbar.js';
import { renderGamesHubView } from './components/gamesHubView.js';
import { renderProgressView } from './components/progressView.js';
import { renderGameShell } from './components/gameShell.js';
import { renderSignalSearchView } from './games/signalSearch/signalSearchView.js';

const navbarRoot = document.getElementById('mq-navbar-root');
const mainRoot = document.getElementById('mq-main-root');

let activeCleanup = null;

function cleanupActiveView() {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }
}

const router = createRouter(
  {
    '/': (path) => {
      cleanupActiveView();
      renderNavbar(navbarRoot, path);
      renderGamesHubView(mainRoot, router.navigate);
    },
    '/progress': (path) => {
      cleanupActiveView();
      renderNavbar(navbarRoot, path);
      renderProgressView(mainRoot);
    },
    '/games/signal-search': (path) => {
      cleanupActiveView();
      renderNavbar(navbarRoot, path);
      const game = getGameById('signal-search');
      const mount = renderGameShell(mainRoot, game, () => router.navigate('#/'));
      activeCleanup = renderSignalSearchView(mount, router.navigate);
    },
  },
  () => {
    router.navigate('#/');
  }
);

router.start();
