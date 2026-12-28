import { createRouter } from './core/router.js';
import { renderNavbar } from './components/navbar.js';
import { renderGamesHub } from './components/gamesHubView.js';
import { renderProgressView } from './components/progressView.js';
import { renderSceneShiftView } from './games/sceneShift/sceneShiftView.js';

const navbarEl = document.getElementById('mq-navbar-root');
const mainEl = document.getElementById('mq-main-root');

function mount(path, renderFn) {
  renderNavbar(navbarEl, path);
  return renderFn(mainEl);
}

const router = createRouter(
  {
    '/': () => mount('/', renderGamesHub),
    '/games': () => mount('/games', renderGamesHub),
    '/games/scene-shift': () => mount('/games/scene-shift', renderSceneShiftView),
    '/progress': () => mount('/progress', renderProgressView),
  },
  () => mount('/', renderGamesHub)
);

router.start();
