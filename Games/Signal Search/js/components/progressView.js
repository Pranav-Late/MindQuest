/**
 * MindQuest Progress & Session History View
 */

import { gameDataManager } from '../core/gameDataManager.js';
import { getGameById } from '../core/gameRegistry.js';

function formatDuration(ms) {
  const numeric = Number(ms);
  if (!Number.isFinite(numeric) || numeric < 0) return '0s';
  const totalSec = Math.max(0, Math.round(numeric / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

function formatTimestamp(ts) {
  if (!ts) return '—';
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatHits(session) {
  if (typeof session.correctSelections === 'number') {
    const total =
      session.totalTargets ||
      session.correctSelections + (Number(session.missedTargets) || 0);
    return `${session.correctSelections}/${total}`;
  }
  return '—';
}

export function renderProgressView(root) {
  const stats = gameDataManager.getStats();
  const sessions = gameDataManager.getSessions();

  const rowsHtml =
    sessions.length === 0
      ? `<tr><td colspan="7" style="text-align:center;color:var(--mq-text-muted);padding:2rem;">No completed sessions yet. Play Signal Search to record your first session.</td></tr>`
      : sessions
          .slice(0, 20)
          .map((s) => {
            const game = getGameById(s.gameId);
            const dateStr = formatTimestamp(s.timestamp);
            const hitsStr = formatHits(s);
            return `
              <tr>
                <td><strong>${game ? game.title : s.gameId}</strong></td>
                <td>Level ${s.levelReached || 1}</td>
                <td style="font-family:var(--mq-font-mono);">${Number(s.score) || 0}</td>
                <td style="font-family:var(--mq-font-mono);">${Number(s.accuracy) || 0}%</td>
                <td style="font-family:var(--mq-font-mono);">${hitsStr}</td>
                <td style="font-family:var(--mq-font-mono);">${formatDuration(s.completionTimeMs)}</td>
                <td style="color:var(--mq-text-secondary);">${dateStr}</td>
              </tr>
            `;
          })
          .join('');

  root.innerHTML = `
    <div class="mq-page-header" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:1rem;">
      <div>
        <h1 class="mq-page-title">Your Progress</h1>
        <p class="mq-page-subtitle">Track accuracy, score, and selective-attention growth across sessions.</p>
      </div>
      ${
        sessions.length > 0
          ? `<button type="button" class="mq-btn mq-btn-ghost" id="mq-clear-history-btn">Clear History</button>`
          : ''
      }
    </div>

    <div class="mq-stat-grid" style="margin-bottom:1.5rem;">
      <div class="mq-stat-box">
        <div class="mq-stat-label">Sessions</div>
        <div class="mq-stat-value">${stats.totalSessions}</div>
      </div>
      <div class="mq-stat-box">
        <div class="mq-stat-label">Best Score</div>
        <div class="mq-stat-value">${stats.bestScore}</div>
      </div>
      <div class="mq-stat-box">
        <div class="mq-stat-label">Avg Accuracy</div>
        <div class="mq-stat-value">${stats.averageAccuracy}%</div>
      </div>
      <div class="mq-stat-box">
        <div class="mq-stat-label">Avg Time</div>
        <div class="mq-stat-value">${formatDuration(stats.averageTimeMs)}</div>
      </div>
    </div>

    <div class="mq-card">
      <h2 style="font-size:1.1rem;font-weight:600;margin-bottom:1rem;">Recent Sessions</h2>
      <div class="mq-table-wrap">
        <table class="mq-table">
          <thead>
            <tr>
              <th>Game</th>
              <th>Level</th>
              <th>Score</th>
              <th>Accuracy</th>
              <th>Hits</th>
              <th>Time</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </div>
  `;

  const clearBtn = root.querySelector('#mq-clear-history-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      gameDataManager.clearSessions();
      renderProgressView(root);
    });
  }
}
