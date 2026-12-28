import { MINDQUEST_GAMES } from '../core/gameRegistry.js';
import { gameDataManager } from '../core/gameDataManager.js';

function formatDurationShort(ms) {
  if (!ms) return '0s';
  const totalSec = Math.round(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

/**
 * Shared MindQuest Games Hub View
 */
export function renderGamesHub(container) {
  const overall = gameDataManager.getOverallStats();

  const gamesCardsHtml = MINDQUEST_GAMES.map((game) => {
    const stats = gameDataManager.getGameStats(game.id);
    return `
      <article class="mq-card mq-card-interactive" style="display:flex; flex-direction:column; justify-content:space-between; gap:var(--mq-space-4);">
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:var(--mq-space-2); margin-bottom:var(--mq-space-3);">
            <span class="mq-badge mq-badge-accent">${game.category}</span>
            <span class="mq-badge mq-badge-neutral">${game.estimatedMinutes}</span>
          </div>
          <h2 style="font-size:1.35rem; font-weight:700; margin-bottom:var(--mq-space-2);">${game.title}</h2>
          <p style="color:var(--mq-text-secondary); font-size:0.95rem; margin-bottom:var(--mq-space-4);">
            ${game.shortDescription}
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:0.4rem;">
            ${game.skills.map((skill) => `<span class="mq-badge mq-badge-neutral">${skill}</span>`).join('')}
          </div>
        </div>

        <div style="border-top:1px solid var(--mq-border); padding-top:var(--mq-space-4); display:flex; align-items:center; justify-content:space-between; gap:var(--mq-space-3); flex-wrap:wrap;">
          <div style="font-size:0.84rem; color:var(--mq-text-secondary);">
            ${
              stats.totalAttempts > 0
                ? `Best: <strong style="color:var(--mq-text-primary);">${stats.personalBest}</strong> · Avg Acc: <strong style="color:var(--mq-text-primary);">${stats.averageAccuracy}%</strong>`
                : 'No sessions yet — ready to play'
            }
          </div>
          <a href="${game.route}" class="mq-btn mq-btn-primary">Play ${game.title}</a>
        </div>
      </article>
    `;
  }).join('');

  container.innerHTML = `
    <section class="mq-container">
      <div class="mq-page-header">
        <div>
          <span class="mq-badge mq-badge-accent" style="margin-bottom:var(--mq-space-3);">MindPlay Platform</span>
          <h1 class="mq-title">Cognitive &amp; Well-Being Activities</h1>
          <p class="mq-subtitle">
            Interactive exercises designed to help you practice focus, observation, memory, and emotional regulation at your own pace.
          </p>
        </div>
        <a href="#/progress" class="mq-btn mq-btn-secondary">View Progress</a>
      </div>

      <div class="mq-grid mq-grid-4" style="margin-bottom:var(--mq-space-8);">
        <div class="mq-stat-card">
          <div class="mq-stat-label">Total Sessions</div>
          <div class="mq-stat-value">${overall.totalGamesPlayed}</div>
          <div class="mq-stat-hint">Across MindQuest</div>
        </div>
        <div class="mq-stat-card">
          <div class="mq-stat-label">Personal Best Score</div>
          <div class="mq-stat-value">${overall.personalBestScore}</div>
          <div class="mq-stat-hint">Highest session score</div>
        </div>
        <div class="mq-stat-card">
          <div class="mq-stat-label">Average Accuracy</div>
          <div class="mq-stat-value">${overall.averageAccuracy}%</div>
          <div class="mq-stat-hint">All completed runs</div>
        </div>
        <div class="mq-stat-card">
          <div class="mq-stat-label">Total Practice Time</div>
          <div class="mq-stat-value">${formatDurationShort(overall.totalTimeMs)}</div>
          <div class="mq-stat-hint">Active gameplay</div>
        </div>
      </div>

      <h2 class="mq-section-title">Available Activities</h2>
      <div class="mq-grid mq-grid-2">
        ${gamesCardsHtml}
      </div>
    </section>
  `;
}
