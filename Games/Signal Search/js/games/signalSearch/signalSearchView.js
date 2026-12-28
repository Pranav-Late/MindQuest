/**
 * Signal Search UI View
 *
 * Manages gameplay flow: Intro -> Active Round (5 progressive levels) ->
 * Round Evaluation -> Final Performance Summary, with central GameDataManager persistence.
 */

import { LEVEL_CONFIGS, generateRound, evaluateRound } from './engine.js';
import { getSymbolName } from './symbols.js';
import { gameDataManager } from '../../core/gameDataManager.js';

function formatTimer(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function renderSignalSearchView(mount, onNavigate) {
  let audioCtx = null;
  function playTone(freq, ms = 70) {
    try {
      if (localStorage.getItem('mindquest_sound_muted_v1') === '1') return;
      if (matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + ms / 1000);
    } catch {}
  }

  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const reqDiff = urlParams?.get('difficulty');
  const suggestedStartLevel = reqDiff === 'hard' ? 3 : reqDiff === 'medium' ? 2 : 1;

  const state = {
    phase: 'intro', // 'intro' | 'playing' | 'round-result' | 'summary'
    currentLevel: suggestedStartLevel,
    round: null,
    selectedIndices: new Set(),
    roundStartMs: 0,
    elapsedMs: 0,
    timerInterval: null,
    showTimer: true,
    lastEvaluation: null,
    roundHistory: [],
    sessionSaved: false,
    sessionRunId: `sig_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    combo: 0,
    bestCombo: 0,
  };

  function stopTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  function startTimer() {
    stopTimer();
    state.roundStartMs = Date.now();
    state.elapsedMs = 0;
    state.timerInterval = setInterval(() => {
      state.elapsedMs = Date.now() - state.roundStartMs;
      const timerEl = mount.querySelector('#ss-timer-value');
      if (timerEl && state.showTimer) {
        timerEl.textContent = formatTimer(state.elapsedMs);
      }
    }, 250);
  }

  function startRun(startLevel = 1) {
    state.currentLevel = startLevel;
    state.roundHistory = [];
    state.sessionSaved = false;
    state.sessionRunId = `sig_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    state.combo = 0;
    state.bestCombo = 0;
    beginLevel(startLevel);
  }

  function beginLevel(level) {
    state.currentLevel = level;
    state.round = generateRound(level);
    state.selectedIndices = new Set();
    state.lastEvaluation = null;
    state.phase = 'playing';
    render();
    startTimer();
  }

  function submitRound() {
    if (state.phase !== 'playing') return;
    stopTimer();
    state.elapsedMs = Date.now() - state.roundStartMs;
    const evaluation = evaluateRound(state.round, [...state.selectedIndices], state.elapsedMs);
    state.lastEvaluation = evaluation;
    state.roundHistory.push(evaluation);
    if (evaluation.accuracy >= 80) {
      state.combo += 1;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      playTone(540 + Math.min(200, state.combo * 40), 120);
    } else {
      state.combo = 0;
      playTone(260, 140);
    }
    state.phase = 'round-result';

    // Always emit honest single-round completion so even a 1-round quick quest counts!
    if (
      typeof window !== 'undefined' &&
      window.parent &&
      window.parent !== window
    ) {
      const normalizedScore = Math.max(0, Math.min(100, Math.round(evaluation.accuracy * 0.8 + Math.min(20, evaluation.level * 4))));
      try {
        window.parent.postMessage(
          {
            type: 'mq:gameComplete',
            payload: {
              result: {
                gameId: 'signal-search',
                roundId: `${state.sessionRunId}_L${evaluation.level}`,
                hasScoring: true,
                score: normalizedScore,
                rawScore: evaluation.score,
                accuracy: Math.max(0, Math.min(100, Math.round(evaluation.accuracy))),
                completionTimeMs: evaluation.completionTimeMs,
                difficulty: `level-${evaluation.level}`,
                roundsCompleted: 1,
                completedAt: new Date().toISOString(),
              },
            },
          },
          window.location.origin
        );
      } catch {
        // Standalone mode or cross-origin restriction
      }
    }

    if (state.currentLevel >= LEVEL_CONFIGS.length) {
      persistSession('completed');
    }

    render();
  }

  function persistSession(completionStatus = 'completed') {
    if (state.sessionSaved || state.roundHistory.length === 0) return;

    const totals = state.roundHistory.reduce(
      (acc, r) => {
        acc.score += r.score;
        acc.correct += r.correctSelections;
        acc.incorrect += r.incorrectSelections;
        acc.missed += r.missedTargets;
        acc.totalTargets += r.totalTargets;
        acc.timeMs += r.completionTimeMs;
        return acc;
      },
      { score: 0, correct: 0, incorrect: 0, missed: 0, totalTargets: 0, timeMs: 0 }
    );

    const overallAccuracy = Math.round(
      (totals.correct / Math.max(1, totals.totalTargets + totals.incorrect)) * 100
    );

    gameDataManager.saveSession({
      gameId: 'signal-search',
      score: totals.score,
      accuracy: overallAccuracy,
      completionStatus,
      levelReached: state.currentLevel,
      difficulty: `level-${state.currentLevel}`,
      correctSelections: totals.correct,
      incorrectSelections: totals.incorrect,
      missedTargets: totals.missed,
      totalTargets: totals.totalTargets,
      completionTimeMs: totals.timeMs,
      roundsCompleted: state.roundHistory.length,
      metrics: {
        roundBreakdown: state.roundHistory.map((r) => ({
          level: r.level,
          score: r.score,
          accuracy: r.accuracy,
          timeMs: r.completionTimeMs,
        })),
      },
    });

    state.sessionSaved = true;
  }

  function renderIntro() {
    const levelsHtml = LEVEL_CONFIGS.map(
      (cfg) => `
        <div class="ss-level-pill">
          <div class="ss-level-pill-title">Level ${cfg.level}: ${cfg.name}</div>
          <div class="ss-level-pill-desc">${cfg.description}</div>
        </div>
      `
    ).join('');

    mount.innerHTML = `
      <div class="mq-card ss-intro-card">
        <div>
          <span class="mq-badge mq-badge-accent" style="margin-bottom:0.75rem;">5 Progressive Levels</span>
          <h2 style="font-size:1.4rem;font-weight:700;margin-bottom:0.4rem;">How to Play Signal Search</h2>
          <p style="color:var(--mq-text-secondary);max-width:65ch;">
            Each round shows a target symbol at the top. Scan the grid and select every matching symbol while ignoring visually similar distractors. Click a selected cell again to deselect it, then press <strong>Submit Round</strong> when ready.
          </p>
        </div>

        <div class="ss-level-list">${levelsHtml}</div>

        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;">
          <button type="button" class="mq-btn mq-btn-primary" id="ss-start-btn">Start Level ${suggestedStartLevel}</button>
          ${suggestedStartLevel > 1 ? '<button type="button" class="mq-btn mq-btn-secondary" id="ss-start-easy-btn">Warm up (Level 1)</button>' : ''}
        </div>
      </div>
    `;

    mount.querySelector('#ss-start-btn').addEventListener('click', () => startRun(suggestedStartLevel));
    mount.querySelector('#ss-start-easy-btn')?.addEventListener('click', () => startRun(1));
  }

  function renderTargetShowcase(round) {
    if (round.mode === 'conditional') {
      return `
        <div class="ss-target-showcase" aria-label="Conditional target rule">
          <span class="ss-target-chip" title="${getSymbolName(round.targets[0])}">${round.targets[0]}</span>
          <span class="ss-condition-join">next to</span>
          <span class="ss-target-chip ss-target-chip-secondary" title="${getSymbolName(round.secondaryTarget)}">${round.secondaryTarget}</span>
        </div>
      `;
    }

    return `
      <div class="ss-target-showcase" aria-label="Target symbols">
        ${round.targets
          .map(
            (sym) =>
              `<span class="ss-target-chip" title="${getSymbolName(sym)}">${sym}</span>`
          )
          .join('<span class="ss-condition-join">&amp;</span>')}
      </div>
    `;
  }

  function renderPlayingOrReview() {
    const round = state.round;
    const isReview = state.phase === 'round-result';
    const evaluation = state.lastEvaluation;
    const progressPct = Math.round((state.currentLevel / LEVEL_CONFIGS.length) * 100);
    const isDense = round.gridSize >= 8;

    const cellsHtml = round.cells
      .map((char, idx) => {
        const isSelected = state.selectedIndices.has(idx);
        let stateClass = '';
        if (isReview && evaluation) {
          const cellState = evaluation.cellStates[idx];
          if (cellState === 'hit') stateClass = 'is-hit';
          else if (cellState === 'false-alarm') stateClass = 'is-false-alarm';
          else if (cellState === 'missed') stateClass = 'is-missed';
        } else if (isSelected) {
          stateClass = 'is-selected';
        }

        const ariaPressed = isSelected ? 'true' : 'false';
        return `
          <button
            type="button"
            class="ss-cell ${stateClass}"
            data-cell-index="${idx}"
            aria-label="${getSymbolName(char)} at row ${Math.floor(idx / round.gridSize) + 1} column ${(idx % round.gridSize) + 1}"
            aria-pressed="${ariaPressed}"
            ${isReview ? 'disabled' : ''}
          >
            ${char}
          </button>
        `;
      })
      .join('');

    mount.innerHTML = `
      <div class="ss-container">
        <div class="ss-hud">
          <div class="ss-hud-item">
            <span class="ss-hud-label">Level</span>
            <span class="ss-hud-value">${state.currentLevel} / ${LEVEL_CONFIGS.length}</span>
          </div>
          <div class="ss-hud-item">
            <span class="ss-hud-label">Selected</span>
            <span class="ss-hud-value" id="ss-selected-count">${state.selectedIndices.size}</span>
          </div>
          <div class="ss-hud-item">
            <span class="ss-hud-label">Grid</span>
            <span class="ss-hud-value">${round.gridSize}×${round.gridSize}</span>
          </div>
          <div class="ss-hud-item">
            <span class="ss-hud-label">Timer</span>
            <span class="ss-hud-value" id="ss-timer-value">${state.showTimer ? formatTimer(state.elapsedMs) : 'Hidden'}</span>
          </div>
        </div>

        <div class="ss-progress-track" aria-label="Level progress">
          <div class="ss-progress-fill" style="width:${progressPct}%;"></div>
        </div>

        <div class="ss-target-banner">
          <div class="ss-target-info">
            <span class="ss-level-tag">Level ${round.level} · ${round.levelName}</span>
            <p class="ss-instruction-text">${round.instruction}</p>
          </div>
          ${renderTargetShowcase(round)}
        </div>

        ${isReview && evaluation ? renderRoundResultCard(evaluation) : ''}

        <div class="ss-board-card">
          <div
            class="ss-grid ${isDense ? 'is-dense' : ''}"
            style="grid-template-columns:repeat(${round.gridSize}, minmax(0, 1fr));"
            role="grid"
            aria-label="Signal Search symbol grid"
          >
            ${cellsHtml}
          </div>

          <div class="ss-controls">
            <div class="ss-controls-left">
              ${
                isReview
                  ? `<div class="ss-legend">
                      <span class="ss-legend-item"><span class="ss-legend-dot hit"></span>Correct</span>
                      <span class="ss-legend-item"><span class="ss-legend-dot false-alarm"></span>Incorrect</span>
                      <span class="ss-legend-item"><span class="ss-legend-dot missed"></span>Missed Target</span>
                    </div>`
                  : `<button type="button" class="mq-btn mq-btn-ghost" id="ss-mute-btn" aria-label="Toggle sound">
                      ${(typeof localStorage !== 'undefined' && localStorage.getItem('mindquest_sound_muted_v1') === '1') ? '🔇 Sound Off' : '🔊 Sound On'}
                    </button>
                    <button type="button" class="mq-btn mq-btn-ghost" id="ss-toggle-timer-btn">
                      ${state.showTimer ? 'Hide Timer' : 'Show Timer'}
                    </button>
                    <button type="button" class="mq-btn mq-btn-ghost" id="ss-clear-sel-btn">
                      Clear Selection
                    </button>`
              }
            </div>
            <div class="ss-controls-right">
              ${
                isReview
                  ? ''
                  : `<button type="button" class="mq-btn mq-btn-primary" id="ss-submit-btn">
                      Submit Round
                    </button>`
              }
            </div>
          </div>
        </div>
      </div>
    `;

    if (!isReview) {
      mount.querySelectorAll('[data-cell-index]').forEach((cellBtn) => {
        cellBtn.addEventListener('click', () => {
          const idx = Number(cellBtn.getAttribute('data-cell-index'));
          if (state.selectedIndices.has(idx)) {
            state.selectedIndices.delete(idx);
            cellBtn.classList.remove('is-selected');
            cellBtn.setAttribute('aria-pressed', 'false');
            playTone(300, 40);
          } else {
            state.selectedIndices.add(idx);
            cellBtn.classList.add('is-selected');
            cellBtn.setAttribute('aria-pressed', 'true');
            playTone(460, 45);
          }
          const countEl = mount.querySelector('#ss-selected-count');
          if (countEl) countEl.textContent = String(state.selectedIndices.size);
        });
      });

      mount.querySelector('#ss-mute-btn')?.addEventListener('click', () => {
        const muted = localStorage.getItem('mindquest_sound_muted_v1') === '1';
        localStorage.setItem('mindquest_sound_muted_v1', muted ? '0' : '1');
        const btn = mount.querySelector('#ss-mute-btn');
        if (btn) btn.textContent = muted ? '🔊 Sound On' : '🔇 Sound Off';
      });

      mount.querySelector('#ss-toggle-timer-btn').addEventListener('click', () => {
        state.showTimer = !state.showTimer;
        const timerEl = mount.querySelector('#ss-timer-value');
        const toggleBtn = mount.querySelector('#ss-toggle-timer-btn');
        if (timerEl) timerEl.textContent = state.showTimer ? formatTimer(state.elapsedMs) : 'Hidden';
        if (toggleBtn) toggleBtn.textContent = state.showTimer ? 'Hide Timer' : 'Show Timer';
      });

      mount.querySelector('#ss-clear-sel-btn').addEventListener('click', () => {
        state.selectedIndices.clear();
        mount.querySelectorAll('.ss-cell.is-selected').forEach((el) => {
          el.classList.remove('is-selected');
          el.setAttribute('aria-pressed', 'false');
        });
        const countEl = mount.querySelector('#ss-selected-count');
        if (countEl) countEl.textContent = '0';
      });

      mount.querySelector('#ss-submit-btn').addEventListener('click', submitRound);
    } else {
      const nextBtn = mount.querySelector('#ss-next-btn');
      const replayBtn = mount.querySelector('#ss-replay-round-btn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (state.currentLevel < LEVEL_CONFIGS.length) {
            beginLevel(state.currentLevel + 1);
          } else {
            state.phase = 'summary';
            render();
          }
        });
      }
      if (replayBtn) {
        replayBtn.addEventListener('click', () => beginLevel(state.currentLevel));
      }
    }
  }

  function renderRoundResultCard(ev) {
    const isFinalLevel = state.currentLevel >= LEVEL_CONFIGS.length;
    return `
      <div class="ss-results-card" role="status" aria-live="polite">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">
          <div>
            <span class="mq-badge ${ev.accuracy >= 80 ? 'mq-badge-success' : ev.accuracy >= 60 ? 'mq-badge-warning' : 'mq-badge-danger'}">
              Level ${ev.level} Complete
            </span>
            <h2 style="font-size:1.35rem;font-weight:700;margin-top:0.4rem;">Round Results</h2>
          </div>
          <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
            <button type="button" class="mq-btn mq-btn-secondary" id="ss-replay-round-btn">Replay Level</button>
            <button type="button" class="mq-btn mq-btn-primary" id="ss-next-btn">
              ${isFinalLevel ? 'View Final Summary' : `Continue to Level ${state.currentLevel + 1}`}
            </button>
          </div>
        </div>

        <div class="mq-stat-grid">
          <div class="mq-stat-box">
            <div class="mq-stat-label">Round Score</div>
            <div class="mq-stat-value">${ev.score}</div>
          </div>
          <div class="mq-stat-box">
            <div class="mq-stat-label">Accuracy</div>
            <div class="mq-stat-value">${ev.accuracy}%</div>
          </div>
          <div class="mq-stat-box">
            <div class="mq-stat-label">Correct</div>
            <div class="mq-stat-value" style="color:var(--mq-success);">${ev.correctSelections} / ${ev.totalTargets}</div>
          </div>
          <div class="mq-stat-box">
            <div class="mq-stat-label">Incorrect</div>
            <div class="mq-stat-value" style="color:var(--mq-danger);">${ev.incorrectSelections}</div>
          </div>
          <div class="mq-stat-box">
            <div class="mq-stat-label">Missed</div>
            <div class="mq-stat-value" style="color:var(--mq-warning);">${ev.missedTargets}</div>
          </div>
          <div class="mq-stat-box">
            <div class="mq-stat-label">Time Taken</div>
            <div class="mq-stat-value">${formatTimer(ev.completionTimeMs)}</div>
          </div>
        </div>

        <div class="ss-feedback-box">${ev.feedback}</div>
      </div>
    `;
  }

  function renderSummary() {
    const totals = state.roundHistory.reduce(
      (acc, r) => {
        acc.score += r.score;
        acc.correct += r.correctSelections;
        acc.incorrect += r.incorrectSelections;
        acc.missed += r.missedTargets;
        acc.totalTargets += r.totalTargets;
        acc.timeMs += r.completionTimeMs;
        return acc;
      },
      { score: 0, correct: 0, incorrect: 0, missed: 0, totalTargets: 0, timeMs: 0 }
    );

    const overallAccuracy = Math.round(
      (totals.correct / Math.max(1, totals.totalTargets + totals.incorrect)) * 100
    );

    const summaryFeedback =
      overallAccuracy >= 90
        ? 'Outstanding selective attention! You maintained high precision even as visual similarity and rule complexity increased.'
        : overallAccuracy >= 75
          ? 'Great session! Your focus held steady across all 5 levels. Replaying Level 3–5 will sharpen your visual discrimination even further.'
          : 'Session complete! Selective attention improves with practice—try scanning methodically row by row on your next run.';

    const breakdownRows = state.roundHistory
      .map(
        (r) => `
        <tr>
          <td><strong>Level ${r.level}</strong> · ${r.levelName}</td>
          <td style="font-family:var(--mq-font-mono);">${r.score}</td>
          <td style="font-family:var(--mq-font-mono);">${r.accuracy}%</td>
          <td style="font-family:var(--mq-font-mono);">${r.correctSelections}/${r.totalTargets}</td>
          <td style="font-family:var(--mq-font-mono);">${r.incorrectSelections}</td>
          <td style="font-family:var(--mq-font-mono);">${formatTimer(r.completionTimeMs)}</td>
        </tr>
      `
      )
      .join('');

    mount.innerHTML = `
      <div class="ss-results-card">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">
          <div>
            <span class="mq-badge mq-badge-success">Session Saved to MindQuest</span>
            <h2 style="font-size:1.5rem;font-weight:700;margin-top:0.4rem;">Signal Search Summary</h2>
          </div>
          <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
            <button type="button" class="mq-btn mq-btn-secondary" id="ss-view-progress-btn">View Progress</button>
            <button type="button" class="mq-btn mq-btn-primary" id="ss-replay-all-btn">Play Again</button>
          </div>
        </div>

        <div class="mq-stat-grid">
          <div class="mq-stat-box">
            <div class="mq-stat-label">Final Score</div>
            <div class="mq-stat-value">${totals.score}</div>
          </div>
          <div class="mq-stat-box">
            <div class="mq-stat-label">Accuracy</div>
            <div class="mq-stat-value">${overallAccuracy}%</div>
          </div>
          <div class="mq-stat-box">
            <div class="mq-stat-label">Correct</div>
            <div class="mq-stat-value" style="color:var(--mq-success);">${totals.correct}</div>
          </div>
          <div class="mq-stat-box">
            <div class="mq-stat-label">Incorrect</div>
            <div class="mq-stat-value" style="color:var(--mq-danger);">${totals.incorrect}</div>
          </div>
          <div class="mq-stat-box">
            <div class="mq-stat-label">Missed</div>
            <div class="mq-stat-value" style="color:var(--mq-warning);">${totals.missed}</div>
          </div>
          <div class="mq-stat-box">
            <div class="mq-stat-label">Total Time</div>
            <div class="mq-stat-value">${formatTimer(totals.timeMs)}</div>
          </div>
        </div>

        <div class="ss-feedback-box">${summaryFeedback}</div>

        <div class="mq-table-wrap">
          <table class="mq-table">
            <thead>
              <tr>
                <th>Level</th>
                <th>Score</th>
                <th>Accuracy</th>
                <th>Correct</th>
                <th>Incorrect</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>${breakdownRows}</tbody>
          </table>
        </div>
      </div>
    `;

    mount.querySelector('#ss-replay-all-btn').addEventListener('click', () => startRun(1));
    mount.querySelector('#ss-view-progress-btn').addEventListener('click', () => {
      if (window.parent && window.parent !== window) {
        window.parent.location.hash = '#/progress';
      } else {
        onNavigate('#/progress');
      }
    });
  }

  function render() {
    if (state.phase === 'intro') {
      renderIntro();
    } else if (state.phase === 'playing' || state.phase === 'round-result') {
      renderPlayingOrReview();
    } else if (state.phase === 'summary') {
      renderSummary();
    }
  }

  render();

  return () => {
    stopTimer();
  };
}
