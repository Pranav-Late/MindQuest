import { gameDataManager } from './services/gameDataManager.js';
import { mountPathkeeper } from './games/pathkeeper/ui.js';

const root = document.getElementById('app-root');
if (root) {
  mountPathkeeper(root, { dataManager: gameDataManager });
}
