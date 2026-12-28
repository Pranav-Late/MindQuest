/**
 * MindQuest Games Hub View
 */

import { GAME_REGISTRY } from '../core/gameRegistry.js';
import { gameDataManager } from '../core/gameDataManager.js';

export function renderGamesHubView(root, navigate) {
  const cardsHtml = GAME_REGISTRY.map((game) => {
    const stats = gameDataManager.getStats({ gameId: game.id });
    return `
      <article class="mq-card mq-card-interactive" style="display:flex;flex-direction:column;gap:1rem;justify-content:space-between;">
        <div style="display:flex;flex-direction:column;gap:0.75rem;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
            <span class="mq-badge mq-badge-accent">${game.cognitiveSkill}</span>
            <span style="font-size:0.8rem;color:var(--mq-text-muted);">${game.levels} Levels · ${game.estimatedMinutes}</span>
          </div>
          <h2 style="font-size:1.3rem;font-weight:700;">
            <span aria-hidden="true" style="color:var(--mq-accent);margin-right:0.35rem;">${game.badgeIcon}</span>
            ${game.title}
          </h2>
          <p style="color:var(--mq-text-secondary);font-size:0.925rem;">${game.shortDescription}</p>
        </div>

        <div style="display:flex;flex-direction:column;gap:0.85rem;">
          <div style="display:flex;gap:1rem;font-size:0.82rem;color:var(--mq-text-muted);border-top:1px solid var(--mq-border);padding-top:0.75rem;">
            <span>Sessions: <strong style="color:var(--mq-text-primary);">${stats.totalSessions}</strong></span>
            <span>Best Score: <strong style="color:var(--mq-text-primary);">${stats.bestScore}</strong></span>
            <span>Avg Accuracy: <strong style="color:var(--mq-text-primary);">${stats.averageAccuracy}%</strong></span>
          </div>
          <button type="button" class="mq-btn mq-btn-primary" data-play-route="${game.route}">
            Play ${game.title}
          </button>
        </div>
      </article>
    `;
  }).join('');

  root.innerHTML = `
    <div class="mq-page-header">
      <h1 class="mq-page-title">Cognitive Training Hub</h1>
      <p class="mq-page-subtitle">Short, focused exercises designed to strengthen attention, reasoning, and mental agility.</p>
    </div>
    <div class="mq-grid-cards">${cardsHtml}</div>
  `;

  root.querySelectorAll('[data-play-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigate(btn.getAttribute('data-play-route'));
    });
  });
}
