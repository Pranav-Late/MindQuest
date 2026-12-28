import { MINDQUEST_GAMES, getGameById } from '../core/gameRegistry.js';
import { gameDataManager } from '../core/gameDataManager.js';

function formatTimeMs(ms) {
  const totalSec = Math.max(0, Math.round((ms || 0) / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function renderTrendBadge(trend) {
  if (trend === 'improving') return '<span class="mq-badge mq-badge-success">Improving</span>';
  if (trend === 'declining') return '<span class="mq-badge mq-badge-warning">Needs Focus</span>';
  if (trend === 'steady') return '<span class="mq-badge mq-badge-info">Steady</span>';
  return '<span class="mq-badge mq-badge-neutral">New</span>';
}

/**
 * Shared MindQuest Progress Dashboard
 */
export function renderProgressView(container) {
  const overall = gameDataManager.getOverallStats();
  const sessions = gameDataManager.getSessions();

  const perGameHtml = MINDQUEST_GAMES.map((game) => {
    const stats = gameDataManager.getGameStats(game.id);
    return `
      <div class="mq-card" style="display:flex; flex-direction:column; gap:var(--mq-space-3);">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:var(--mq-space-2);">
          <h3 style="font-size:1.1rem; font-weight:700;">${game.title}</h3>
          ${renderTrendBadge(stats.trend)}
        </div>
        <div class="mq-grid mq-grid-4" style="gap:var(--mq-space-3);">
          <div class="mq-stat-card">
            <div class="mq-stat-label">Attempts</div>
            <div class="mq-stat-value">${stats.totalAttempts}</div>
          </div>
          <div class="mq-stat-card">
            <div class="mq-stat-label">Personal Best</div>
            <div class="mq-stat-value">${stats.personalBest}</div>
          </div>
          <div class="mq-stat-card">
            <div class="mq-stat-label">Avg Accuracy</div>
            <div class="mq-stat-value">${stats.averageAccuracy}%</div>
          </div>
          <div class="mq-stat-card">
            <div class="mq-stat-label">Avg Time</div>
            <div class="mq-stat-value">${formatTimeMs(stats.averageTimeMs)}</div>
          </div>
        </div>
        <div>
          <a href="${game.route}" class="mq-btn mq-btn-secondary mq-btn-sm">Play ${game.title}</a>
        </div>
      </div>
    `;
  }).join('');

  const historyRowsHtml = sessions
    .slice(0, 20)
    .map((s) => {
      const game = getGameById(s.gameId);
      const diffLabel = s.difficulty.charAt(0).toUpperCase() + s.difficulty.slice(1);
      return `
        <tr>
          <td><strong>${game ? game.title : s.gameId}</strong></td>
          <td><span class="mq-badge mq-badge-neutral">${diffLabel}</span></td>
          <td><strong>${s.score}</strong></td>
          <td>${s.accuracy}%</td>
          <td>${s.correctChanges} / ${s.correctChanges + s.missedChanges}</td>
          <td>${s.incorrectSelections}</td>
          <td>${formatTimeMs(s.completionTimeMs)}</td>
          <td style="color:var(--mq-text-secondary);">${formatDate(s.timestamp)}</td>
        </tr>
      `;
    })
    .join('');

  container.innerHTML = `
    <section class="mq-container">
      <div class="mq-page-header">
        <div>
          <h1 class="mq-title">Your Progress</h1>
          <p class="mq-subtitle">
            Track your scores, accuracy, and practice consistency across MindQuest activities.
          </p>
        </div>
        <div style="display:flex; gap:var(--mq-space-2); flex-wrap:wrap;">
          <a href="#/" class="mq-btn mq-btn-secondary">Back to Games</a>
          ${
            sessions.length > 0
              ? '<button type="button" id="mq-clear-history" class="mq-btn mq-btn-ghost">Clear History</button>'
              : ''
          }
        </div>
      </div>

      <div class="mq-grid mq-grid-4" style="margin-bottom:var(--mq-space-6);">
        <div class="mq-stat-card">
          <div class="mq-stat-label">Total Games Played</div>
          <div class="mq-stat-value">${overall.totalGamesPlayed}</div>
        </div>
        <div class="mq-stat-card">
          <div class="mq-stat-label">Personal Best</div>
          <div class="mq-stat-value">${overall.personalBestScore}</div>
        </div>
        <div class="mq-stat-card">
          <div class="mq-stat-label">Average Accuracy</div>
          <div class="mq-stat-value">${overall.averageAccuracy}%</div>
        </div>
        <div class="mq-stat-card">
          <div class="mq-stat-label">Total Time</div>
          <div class="mq-stat-value">${formatTimeMs(overall.totalTimeMs)}</div>
        </div>
      </div>

      <h2 class="mq-section-title">Activity Breakdown</h2>
      <div style="display:flex; flex-direction:column; gap:var(--mq-space-4); margin-bottom:var(--mq-space-8);">
        ${perGameHtml}
      </div>

      <h2 class="mq-section-title">Recent Session History</h2>
      <div class="mq-card">
        ${
          sessions.length > 0
            ? `
              <div class="mq-history-table-wrap">
                <table class="mq-history-table">
                  <thead>
                    <tr>
                      <th>Game</th>
                      <th>Difficulty</th>
                      <th>Score</th>
                      <th>Accuracy</th>
                      <th>Found</th>
                      <th>Wrong</th>
                      <th>Time</th>
                      <th>Played</th>
                    </tr>
                  </thead>
                  <tbody>${historyRowsHtml}</tbody>
                </table>
              </div>
            `
            : `
              <div class="mq-empty-state">
                <p style="margin-bottom:var(--mq-space-3);">No sessions recorded yet. Play a game to start tracking your progress.</p>
                <a href="#/games/scene-shift" class="mq-btn mq-btn-primary">Play Scene Shift</a>
              </div>
            `
        }
      </div>
    </section>
  `;

  const clearBtn = container.querySelector('#mq-clear-history');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      gameDataManager.clearAll();
      renderProgressView(container);
    });
  }
}
