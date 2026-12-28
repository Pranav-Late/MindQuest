import { DIFFICULTIES } from './config.js';
import { PathkeeperEngine } from './engine.js';

function formatDuration(ms) {
  const safeMs = Math.max(0, Number(ms) || 0);
  const totalSeconds = safeMs / 1000;
  if (totalSeconds < 60) {
    return `${totalSeconds.toFixed(1)}s`;
  }
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export function mountPathkeeper(rootElement, { dataManager } = {}) {
  const urlDiff = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('difficulty')
    : null;
  const engine = new PathkeeperEngine({ dataManager });
  if (urlDiff && DIFFICULTIES[urlDiff]) {
    engine.setDifficulty(urlDiff);
  }
  let liveTimerInterval = null;
  let lastPhase = null;
  let audioCtx = null;

  function playTone(freq, ms = 65) {
    try {
      if (localStorage.getItem('mindquest_sound_muted_v1') === '1') return;
      if (matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.value = 0.045;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + ms / 1000);
    } catch {}
  }

  function stopLiveTimer() {
    if (liveTimerInterval !== null) {
      clearInterval(liveTimerInterval);
      liveTimerInterval = null;
    }
  }

  function startLiveTimer() {
    if (liveTimerInterval !== null) return;
    liveTimerInterval = setInterval(() => {
      const timerEl = rootElement.querySelector('[data-live-timer]');
      const st = engine.getState();
      if (timerEl && st.startTimeMs && st.phase !== 'results' && st.phase !== 'idle') {
        timerEl.textContent = formatDuration(Date.now() - st.startTimeMs);
      }
    }, 200);
  }

  function renderSetup(state) {
    const diffCards = Object.values(DIFFICULTIES)
      .map((cfg) => {
        const isSelected = state.difficulty === cfg.id;
        const pb = engine.dataManager.getPersonalBest('Pathkeeper', cfg.id);
        const pbText = pb
          ? `Best: Round ${pb.highestRoundCompleted} (${pb.score} pts)`
          : 'No record yet';

        return `
          <button
            type="button"
            class="pk-diff-card ${isSelected ? 'is-selected' : ''}"
            data-difficulty="${cfg.id}"
            aria-pressed="${isSelected}"
          >
            <div class="pk-diff-header">
              <span class="pk-diff-name">${cfg.label}</span>
              <span class="pk-diff-grid-tag">${cfg.gridSize}×${cfg.gridSize}</span>
            </div>
            <p class="pk-diff-desc">${cfg.description}</p>
            <div class="pk-diff-best">${pbText}</div>
          </button>
        `;
      })
      .join('');

    rootElement.innerHTML = `
      <div class="pk-container">
        <section class="pk-card">
          <div class="pk-hero">
            <h1 class="pk-title">Pathkeeper</h1>
            <p class="pk-subtitle">
              Train your spatial memory by watching an illuminated route across the grid and reproducing the exact sequence from memory.
            </p>
          </div>

          <div class="pk-how-grid">
            <div class="pk-how-item">
              <div class="pk-how-step">01 · Observe</div>
              <h3>Watch the Sequence</h3>
              <p>Cells illuminate one by one. Focus on spatial positions and order.</p>
            </div>
            <div class="pk-how-item">
              <div class="pk-how-step">02 · Reproduce</div>
              <h3>Retrace the Route</h3>
              <p>Select the exact cells in order once the illuminated trail disappears.</p>
            </div>
            <div class="pk-how-item">
              <div class="pk-how-step">03 · Branching</div>
              <h3>Follow Forks</h3>
              <p>In later rounds, trace the main path first, then each branch from its amber fork.</p>
            </div>
          </div>

          <div class="pk-section-label">Select Difficulty</div>
          <div class="pk-difficulty-grid" role="radiogroup" aria-label="Difficulty selection">
            ${diffCards}
          </div>

          <div class="pk-setup-actions">
            <button type="button" class="mq-btn mq-btn-primary pk-start-btn" data-action="start">
              Start Challenge
            </button>
          </div>
        </section>
      </div>
    `;

    rootElement.querySelectorAll('[data-difficulty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        engine.setDifficulty(btn.dataset.difficulty);
      });
    });

    rootElement.querySelector('[data-action="start"]')?.addEventListener('click', () => {
      engine.startRun(engine.getState().difficulty);
    });
  }

  function renderGameplay(state) {
    const cfg = DIFFICULTIES[state.difficulty];
    const route = state.currentRoute;
    const totalSteps = route ? route.steps.length : 0;
    const completedSteps = state.playerSelections.length;

    const phaseLabels = {
      observing: 'Observe Phase',
      reproducing: 'Reproduce Phase',
      evaluating: 'Evaluating',
    };

    const progressPct =
      state.phase === 'observing'
        ? state.illuminatedIndex >= 0 && totalSteps > 0
          ? Math.round(((state.illuminatedIndex + 1) / totalSteps) * 100)
          : 0
        : totalSteps > 0
          ? Math.round((completedSteps / totalSteps) * 100)
          : 0;

    const progressText =
      state.phase === 'observing'
        ? `Step ${Math.max(0, state.illuminatedIndex + 1)} / ${totalSteps}`
        : `Selected ${completedSteps} / ${totalSteps}`;

    const feedbackType = state.feedback?.type || 'info';
    const feedbackMsg = state.feedback?.message || '';

    const isLocked = state.phase !== 'reproducing';
    const elapsedNow = state.startTimeMs ? Date.now() - state.startTimeMs : 0;

    // Build cells
    const cellsHtml = [];
    for (let r = 0; r < state.gridSize; r++) {
      for (let c = 0; c < state.gridSize; c++) {
        const classes = ['pk-cell'];
        let badgeText = '';

        const litStep =
          state.phase === 'observing' && state.illuminatedIndex >= 0 && route
            ? route.steps[state.illuminatedIndex]
            : null;

        if (litStep && litStep.row === r && litStep.col === c) {
          classes.push(litStep.branchId > 0 ? 'is-illuminated-branch' : 'is-illuminated-main');
          badgeText = String(state.illuminatedIndex + 1);
        }

        const forkStep =
          state.forkHighlightIndex >= 0 && route
            ? route.steps[state.forkHighlightIndex]
            : null;
        if (forkStep && forkStep.row === r && forkStep.col === c) {
          classes.push('is-fork-anchor');
        }

        const selected = state.playerSelections.find((s) => s.row === r && s.col === c);
        if (selected) {
          classes.push(selected.branchId > 0 ? 'is-selected-branch' : 'is-selected');
          badgeText = String(selected.stepIndex + 1);
        }

        const wrongCell = state.feedback?.wrongCell;
        if (wrongCell && wrongCell.row === r && wrongCell.col === c) {
          classes.push('is-wrong');
          badgeText = '✕';
        }

        const expectedCell = state.feedback?.expectedCell;
        if (expectedCell && expectedCell.row === r && expectedCell.col === c) {
          classes.push('is-expected');
          badgeText = String(completedSteps + 1);
        }

        const disabledAttr = isLocked || Boolean(selected) ? 'disabled' : '';

        cellsHtml.push(`
          <button
            type="button"
            class="${classes.join(' ')}"
            data-row="${r}"
            data-col="${c}"
            aria-label="Grid row ${r + 1} column ${c + 1}${badgeText ? `, step ${badgeText}` : ''}"
            ${disabledAttr}
          >
            <span class="pk-cell-badge">${badgeText}</span>
          </button>
        `);
      }
    }

    rootElement.innerHTML = `
      <div class="pk-container">
        <div class="pk-hud">
          <div class="pk-hud-left">
            <span class="pk-hud-title">Pathkeeper</span>
            <span class="pk-badge">${cfg.label}</span>
          </div>
          <div class="pk-hud-stats">
            <div class="pk-stat">
              <span class="pk-stat-label">Round</span>
              <span class="pk-stat-value">${state.round}</span>
            </div>
            <div class="pk-stat">
              <span class="pk-stat-label">Score</span>
              <span class="pk-stat-value">${state.score}</span>
            </div>
            <div class="pk-stat">
              <span class="pk-stat-label">Accuracy</span>
              <span class="pk-stat-value">${state.accuracy}%</span>
            </div>
            <div class="pk-stat">
              <span class="pk-stat-label">Time</span>
              <span class="pk-stat-value" data-live-timer>${formatDuration(elapsedNow)}</span>
            </div>
            <button type="button" class="mq-btn mq-btn-ghost" data-action="toggle-mute" aria-label="Toggle sound">
              ${(typeof localStorage !== 'undefined' && localStorage.getItem('mindquest_sound_muted_v1') === '1') ? '🔇' : '🔊'}
            </button>
            <button type="button" class="mq-btn mq-btn-ghost" data-action="end-run">
              End Run
            </button>
          </div>
        </div>

        <section class="pk-stage-card">
          <div class="pk-phase-bar">
            <span class="pk-phase-pill pk-phase-${state.phase}">
              <span class="pk-phase-dot" aria-hidden="true"></span>
              ${phaseLabels[state.phase] || state.phase}
            </span>
            <div class="pk-progress-wrap">
              <span class="pk-progress-text">${progressText}</span>
              <div class="pk-progress-track" aria-hidden="true">
                <div class="pk-progress-fill" style="width: ${progressPct}%"></div>
              </div>
            </div>
          </div>

          <div class="pk-feedback-banner is-${feedbackType}" role="status">
            ${feedbackMsg}
          </div>

          <div class="pk-grid-wrapper">
            <div
              class="pk-grid ${isLocked ? 'is-locked' : ''}"
              style="--pk-grid-size: ${state.gridSize}"
              role="grid"
              aria-label="Pathkeeper ${state.gridSize} by ${state.gridSize} grid"
            >
              ${cellsHtml.join('')}
            </div>
          </div>
        </section>
      </div>
    `;

    rootElement.querySelector('[data-action="toggle-mute"]')?.addEventListener('click', (e) => {
      const muted = localStorage.getItem('mindquest_sound_muted_v1') === '1';
      localStorage.setItem('mindquest_sound_muted_v1', muted ? '0' : '1');
      e.currentTarget.textContent = muted ? '🔊' : '🔇';
    });

    rootElement.querySelector('[data-action="end-run"]')?.addEventListener('click', () => {
      engine.endRun('ended');
    });

    if (!isLocked) {
      rootElement.querySelectorAll('.pk-cell').forEach((cellBtn) => {
        cellBtn.addEventListener('click', () => {
          const row = Number(cellBtn.dataset.row);
          const col = Number(cellBtn.dataset.col);
          const beforeCorrect = engine.getState().totalCorrectSelections;
          engine.selectCell(row, col);
          if (engine.getState().totalCorrectSelections > beforeCorrect) {
            playTone(460 + Math.min(260, engine.getState().playerSelections.length * 35), 65);
          } else if (engine.getState().feedback?.type === 'error') {
            playTone(210, 140);
          }
        });
      });
    }
  }

  function renderResults(state) {
    const cfg = DIFFICULTIES[state.difficulty];
    const pb = state.personalBest;

    const pbHtml = pb
      ? `
        <div class="pk-pb-box">
          <span>Personal Best (${cfg.label})</span>
          <strong>Round ${pb.highestRoundCompleted} · ${pb.score} pts · ${pb.accuracy}% accuracy</strong>
        </div>
      `
      : `
        <div class="pk-pb-box">
          <span>Personal Best (${cfg.label})</span>
          <strong>Complete at least 1 round to set a personal best.</strong>
        </div>
      `;

    rootElement.innerHTML = `
      <div class="pk-container">
        <section class="pk-card">
          <div class="pk-results-header">
            ${state.isNewBest ? '<div class="pk-best-banner">★ New Personal Best</div>' : ''}
            <h1 class="pk-title">${state.outcome === 'ended' ? 'Run Ended' : 'Challenge Complete'}</h1>
            <p class="pk-subtitle">
              Difficulty: <strong>${cfg.label}</strong> (${cfg.gridSize}×${cfg.gridSize} grid)
            </p>
          </div>

          <div class="pk-results-grid">
            <div class="pk-result-tile">
              <div class="pk-result-label">Normalized Score</div>
              <div class="pk-result-value">${state.normalizedScore ?? 0}/100</div>
            </div>
            <div class="pk-result-tile">
              <div class="pk-result-label">Highest Round</div>
              <div class="pk-result-value">${state.highestRoundCompleted}</div>
            </div>
            <div class="pk-result-tile">
              <div class="pk-result-label">Correct Challenges</div>
              <div class="pk-result-value">${state.totalCorrectChallenges}</div>
            </div>
            <div class="pk-result-tile">
              <div class="pk-result-label">Accuracy</div>
              <div class="pk-result-value">${state.accuracy}%</div>
            </div>
            <div class="pk-result-tile">
              <div class="pk-result-label">Completion Time</div>
              <div class="pk-result-value">${formatDuration(state.completionTimeMs)}</div>
            </div>
            <div class="pk-result-tile">
              <div class="pk-result-label">Raw Points</div>
              <div class="pk-result-value">${state.score}</div>
            </div>
          </div>

          <p class="pk-subtitle" style="text-align:center;margin:10px 0 14px;">
            ${state.highestRoundCompleted > 0
              ? `Nice focus! You cleared ${state.highestRoundCompleted} round(s) with ${state.accuracy}% step accuracy.`
              : 'Every run builds familiarity — try watching the corner turns first on your next round.'}
          </p>

          ${pbHtml}

          <div class="pk-results-actions">
            <button type="button" class="mq-btn mq-btn-primary" data-action="restart">
              Play Again (${cfg.label})
            </button>
            <button type="button" class="mq-btn mq-btn-secondary" data-action="setup">
              Change Difficulty
            </button>
          </div>
        </section>
      </div>
    `;

    rootElement.querySelector('[data-action="restart"]')?.addEventListener('click', () => {
      engine.restartRun();
    });

    rootElement.querySelector('[data-action="setup"]')?.addEventListener('click', () => {
      engine.returnToSetup();
    });
  }

  const unsubscribe = engine.subscribe((state) => {
    if (state.phase !== lastPhase) {
      lastPhase = state.phase;
      if (state.phase === 'idle' || state.phase === 'results') {
        stopLiveTimer();
      } else {
        startLiveTimer();
      }
    }

    if (state.phase === 'idle') {
      renderSetup(state);
    } else if (state.phase === 'results') {
      renderResults(state);
    } else {
      renderGameplay(state);
    }
  });

  return {
    engine,
    unmount() {
      stopLiveTimer();
      unsubscribe();
      engine.destroy();
    },
  };
}
