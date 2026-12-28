/**
 * MindQuest Navigation Bar Component
 */

export function renderNavbar(root, currentPath) {
  const isGames = currentPath === '/' || currentPath.startsWith('/games/');
  const isProgress = currentPath === '/progress';

  root.innerHTML = `
    <nav class="mq-navbar" aria-label="Primary navigation">
      <div class="mq-navbar-inner">
        <a href="#/" class="mq-brand">
          <span class="mq-brand-mark" aria-hidden="true">✦</span>
          <span>MindQuest</span>
        </a>
        <div class="mq-nav-links">
          <a href="#/" class="mq-nav-link ${isGames ? 'is-active' : ''}">Games</a>
          <a href="#/progress" class="mq-nav-link ${isProgress ? 'is-active' : ''}">Progress</a>
        </div>
      </div>
    </nav>
  `;
}
