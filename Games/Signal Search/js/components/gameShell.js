/**
 * Shared MindQuest Game Shell
 *
 * Wraps individual cognitive games with consistent header, cognitive skill badge,
 * back navigation, and mount point.
 */

export function renderGameShell(root, game, onBack) {
  root.innerHTML = `
    <section class="mq-game-shell">
      <div class="mq-game-shell-header">
        <div class="mq-game-shell-title-group">
          <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">
            <h1 class="mq-page-title" style="margin:0;">${game.title}</h1>
            <span class="mq-badge mq-badge-accent">${game.cognitiveSkill}</span>
          </div>
          <p class="mq-page-subtitle">${game.shortDescription}</p>
        </div>
        <button type="button" class="mq-btn mq-btn-secondary" id="mq-shell-back-btn">
          ← Back to Games
        </button>
      </div>
      <div id="mq-game-mount"></div>
    </section>
  `;

  const backBtn = root.querySelector('#mq-shell-back-btn');
  if (backBtn && onBack) {
    backBtn.addEventListener('click', onBack);
  }

  return root.querySelector('#mq-game-mount');
}
