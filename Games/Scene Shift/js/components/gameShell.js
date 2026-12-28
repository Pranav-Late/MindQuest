import { gameDataManager } from '../core/gameDataManager.js';

export function formatDurationMs(ms) {
  const totalSec = Math.max(0, Math.round((ms || 0) / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

/**
 * Shared Game Intro Screen
 */
export function renderGameIntro(container, config) {
  const {
    game,
    rules,
    difficulties,
    selectedDifficulty,
    onSelectDifficulty,
    onStart,
  } = config;

  const stats = gameDataManager.getGameStats(game.id);

  container.innerHTML = `
    <section class="mq-container">
      <div class="mq-page-header">
        <div>
          <div style="display:flex; align-items:center; gap:var(--mq-space-2); margin-bottom:var(--mq-space-2);">
            <a href="#/" class="mq-btn mq-btn-ghost mq-btn-sm">&larr; All Games</a>
            <span class="mq-badge mq-badge-accent">${game.category}</span>
          </div>
          <h1 class="mq-title">${game.title}</h1>
          <p class="mq-subtitle">${game.shortDescription}</p>
        </div>
      </div>

      <div class="mq-grid mq-grid-2" style="align-items:start;">
        <div class="mq-card" style="display:flex; flex-direction:column; gap:var(--mq-space-5);">
          <div>
            <h2 class="mq-section-title" style="margin-bottom:var(--mq-space-2);">How to Play</h2>
            <ol style="margin:0; padding-left:1.25rem; color:var(--mq-text-secondary); display:flex; flex-direction:column; gap:0.5rem;">
              ${rules.map((r) => `<li>${r}</li>`).join('')}
            </ol>
          </div>

          <div>
            <h2 class="mq-section-title" style="margin-bottom:var(--mq-space-3);">Select Difficulty</h2>
            <div class="mq-difficulty-grid" role="radiogroup" aria-label="Difficulty level">
              ${difficulties
                .map(
                  (d) => `
                  <button
                    type="button"
                    class="mq-difficulty-btn ${d.id === selectedDifficulty ? 'is-selected' : ''}"
                    data-difficulty="${d.id}"
                    role="radio"
                    aria-checked="${d.id === selectedDifficulty ? 'true' : 'false'}"
                  >
                    <span class="mq-difficulty-name">${d.label}</span>
                    <span class="mq-difficulty-meta">${d.summary}</span>
                  </button>
                `
                )
                .join('')}
            </div>
          </div>

          <div style="display:flex; align-items:center; gap:var(--mq-space-3); flex-wrap:wrap;">
            <button type="button" id="mq-start-game-btn" class="mq-btn mq-btn-primary">
              Start Session
            </button>
            <a href="#/progress" class="mq-btn mq-btn-ghost">View Progress</a>
          </div>
        </div>

        <div class="mq-card" style="display:flex; flex-direction:column; gap:var(--mq-space-4);">
          <h2 class="mq-section-title" style="margin-bottom:0;">Your ${game.title} Stats</h2>
          <div class="mq-grid mq-grid-2" style="gap:var(--mq-space-3);">
            <div class="mq-stat-card">
              <div class="mq-stat-label">Personal Best</div>
              <div class="mq-stat-value">${stats.personalBest}</div>
            </div>
            <div class="mq-stat-card">
              <div class="mq-stat-label">Average Accuracy</div>
              <div class="mq-stat-value">${stats.averageAccuracy}%</div>
            </div>
            <div class="mq-stat-card">
              <div class="mq-stat-label">Total Attempts</div>
              <div class="mq-stat-value">${stats.totalAttempts}</div>
            </div>
            <div class="mq-stat-card">
              <div class="mq-stat-label">Average Score</div>
              <div class="mq-stat-value">${stats.averageScore}</div>
            </div>
          </div>

          ${
            stats.recentSessions.length > 0
              ? `
                <div>
                  <h3 style="font-size:0.95rem; font-weight:600; margin-bottom:var(--mq-space-2); color:var(--mq-text-secondary);">
                    Last 3 Sessions
                  </h3>
                  <div style="display:flex; flex-direction:column; gap:0.45rem;">
                    ${stats.recentSessions
                      .slice(0, 3)
                      .map(
                        (s) => `
                        <div style="display:flex; justify-content:space-between; align-items:center; padding:0.5rem 0.75rem; background:var(--mq-bg-secondary); border-radius:var(--mq-radius-sm); font-size:0.86rem;">
                          <span><strong style="text-transform:capitalize;">${s.difficulty}</strong> · ${s.accuracy}% acc</span>
                          <span><strong>${s.score}</strong> pts</span>
                        </div>
                      `
                      )
                      .join('')}
                  </div>
                </div>
              `
              : `<p style="color:var(--mq-text-secondary); font-size:0.9rem;">Complete a session to record your first score and track accuracy over time.</p>`
          }
        </div>
      </div>
    </section>
  `;

  container.querySelectorAll('[data-difficulty]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelectDifficulty(btn.dataset.difficulty);
    });
  });

  const startBtn = container.querySelector('#mq-start-game-btn');
  if (startBtn) {
    startBtn.addEventListener('click', onStart);
  }
}

/**
 * Shared Session Results Screen
 */
export function renderSessionResults(container, config) {
  const {
    game,
    session,
    isNewBest,
    previousBest,
    hasPreviousRecords = previousBest > 0,
    roundsLabel = 'Rounds',
    playAgainLabel = 'Play Again',
    onPlayAgain,
    onChangeDifficulty,
  } = config;

  const diffLabel = session.difficulty.charAt(0).toUpperCase() + session.difficulty.slice(1);

  container.innerHTML = `
    <section class="mq-container">
      <div class="mq-card" style="max-width:760px; margin:0 auto; display:flex; flex-direction:column; gap:var(--mq-space-6);">
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:var(--mq-space-3);">
          <div>
            <span class="mq-badge mq-badge-accent" style="margin-bottom:var(--mq-space-2);">${game.title} · ${diffLabel}</span>
            <h1 class="mq-title" style="font-size:1.75rem;">Session Complete</h1>
          </div>
          ${
            isNewBest
              ? '<span class="mq-badge mq-badge-success">New Personal Best!</span>'
              : hasPreviousRecords
                ? `<span class="mq-badge mq-badge-neutral">Personal Best: ${previousBest}</span>`
                : ''
          }
        </div>

        <div class="mq-grid mq-grid-4" style="gap:var(--mq-space-3);">
          <div class="mq-stat-card">
            <div class="mq-stat-label">Final Score</div>
            <div class="mq-stat-value" style="color:var(--mq-accent-hover);">${session.score}</div>
          </div>
          <div class="mq-stat-card">
            <div class="mq-stat-label">Accuracy</div>
            <div class="mq-stat-value">${session.accuracy}%</div>
          </div>
          <div class="mq-stat-card">
            <div class="mq-stat-label">Completion Time</div>
            <div class="mq-stat-value">${formatDurationMs(session.completionTimeMs)}</div>
          </div>
          <div class="mq-stat-card">
            <div class="mq-stat-label">${roundsLabel}</div>
            <div class="mq-stat-value">${session.roundsCompleted}</div>
          </div>
        </div>

        <div class="mq-panel-secondary" style="display:flex; flex-wrap:wrap; justify-content:space-around; gap:var(--mq-space-4); text-align:center;">
          <div>
            <div class="mq-stat-label">Correct Changes</div>
            <div style="font-size:1.35rem; font-weight:700; color:var(--mq-success);">${session.correctChanges}</div>
          </div>
          <div>
            <div class="mq-stat-label">Incorrect Selections</div>
            <div style="font-size:1.35rem; font-weight:700; color:var(--mq-danger);">${session.incorrectSelections}</div>
          </div>
          <div>
            <div class="mq-stat-label">Missed Changes</div>
            <div style="font-size:1.35rem; font-weight:700; color:var(--mq-warning);">${session.missedChanges}</div>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:var(--mq-space-3);">
          <button type="button" id="mq-play-again-btn" class="mq-btn mq-btn-primary">${playAgainLabel}</button>
          <button type="button" id="mq-change-diff-btn" class="mq-btn mq-btn-secondary">Change Difficulty</button>
          <a href="#/progress" class="mq-btn mq-btn-secondary">View Progress</a>
          <a href="#/" class="mq-btn mq-btn-ghost">Back to Games</a>
        </div>
      </div>
    </section>
  `;

  container.querySelector('#mq-play-again-btn').addEventListener('click', onPlayAgain);
  container.querySelector('#mq-change-diff-btn').addEventListener('click', onChangeDifficulty);
}
