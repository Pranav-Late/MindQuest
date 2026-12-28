/**
 * Shared MindQuest Navigation Bar
 */
export function renderNavbar(container, currentPath) {
  const isGamesActive = currentPath === '/' || currentPath.startsWith('/games');
  const isProgressActive = currentPath === '/progress';

  container.innerHTML = `
    <nav class="mq-navbar" aria-label="Primary Navigation">
      <div class="mq-container mq-navbar-inner">
        <a href="#/" class="mq-brand">
          <span class="mq-brand-mark" aria-hidden="true">MQ</span>
          <span>MindQuest</span>
        </a>
        <div class="mq-nav-links">
          <a href="#/" class="mq-nav-link ${isGamesActive ? 'is-active' : ''}">Games</a>
          <a href="#/progress" class="mq-nav-link ${isProgressActive ? 'is-active' : ''}">Progress</a>
        </div>
      </div>
    </nav>
  `;
}
