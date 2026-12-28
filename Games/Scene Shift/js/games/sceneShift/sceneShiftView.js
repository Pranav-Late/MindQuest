import { getGameById } from '../../core/gameRegistry.js';
import { gameDataManager } from '../../core/gameDataManager.js';
import { renderGameIntro, renderSessionResults } from '../../components/gameShell.js';
import { OBJECT_BY_ID } from './objects.js';
import {
  CHANGE_TYPES,
  CHANGE_TYPE_LABELS,
  DIFFICULTY_CONFIGS,
  generateRound,
  evaluateRound,
} from './engine.js';

const TRANSITION_MS = 1200;

export function renderSceneShiftView(container) {
  const game = getGameById('scene_shift');
  const difficulties = Object.values(DIFFICULTY_CONFIGS);

  const urlDiff = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('difficulty')
    : null;
  const initialDiff = urlDiff && DIFFICULTY_CONFIGS[urlDiff] ? urlDiff : 'easy';

  let audioCtx = null;
  function playTone(freq, ms = 90, type = 'sine') {
    try {
      if (localStorage.getItem('mindquest_sound_muted_v1') === '1') return;
      if (matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = 0.05;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + ms / 1000);
    } catch {}
  }

  const state = {
    phase: 'intro', // 'intro' | 'observing' | 'transition' | 'identifying' | 'feedback' | 'results'
    difficulty: initialDiff,
    roundIndex: 0,
    round: null,
    activeObjectId: null,
    selections: [], // [{ objectId, type }]
    roundEvaluation: null,
    roundResults: [],
    totalActiveMs: 0,
    observeRemainingMs: 0,
    isSubmitting: false,
    runEnded: false,
    sessionSaved: false,
    savedSession: null,
    previousBest: 0,
    hasPreviousRecords: false,
    isNewBest: false,
    combo: 0,
    bestCombo: 0,
  };

  let observeIntervalId = null;
  let transitionTimeoutId = null;

  function clearTimers() {
    if (observeIntervalId !== null) {
      clearInterval(observeIntervalId);
      observeIntervalId = null;
    }
    if (transitionTimeoutId !== null) {
      clearTimeout(transitionTimeoutId);
      transitionTimeoutId = null;
    }
  }

  function startSession() {
    clearTimers();
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
    const existingStats = gameDataManager.getGameStats(game.id);
    state.previousBest = existingStats.personalBest;
    state.hasPreviousRecords = existingStats.totalAttempts > 0;
    state.roundIndex = 0;
    state.roundResults = [];
    state.totalActiveMs = 0;
    state.runEnded = false;
    state.sessionSaved = false;
    state.savedSession = null;
    state.isNewBest = false;
    state.combo = 0;
    state.bestCombo = 0;
    startRound();
  }

  function startRound() {
    clearTimers();
    state.round = generateRound(state.difficulty);
    state.activeObjectId = null;
    state.selections = [];
    state.roundEvaluation = null;
    state.isSubmitting = false;
    state.runEnded = false;
    state.phase = 'observing';

    const totalMs = state.round.observationSeconds * 1000;
    state.observeRemainingMs = totalMs;
    const deadline = Date.now() + totalMs;

    render();

    observeIntervalId = setInterval(() => {
      const remaining = Math.max(0, deadline - Date.now());
      state.observeRemainingMs = remaining;
      updateObserveTimerUI(remaining, totalMs);

      if (remaining <= 0) {
        clearTimers();
        beginTransition();
      }
    }, 80);
  }

  function updateObserveTimerUI(remainingMs, totalMs) {
    const labelEl = container.querySelector('#ss-timer-label');
    const fillEl = container.querySelector('#ss-timer-fill');
    if (labelEl) {
      labelEl.textContent = `${(remainingMs / 1000).toFixed(1)}s`;
    }
    if (fillEl) {
      const pct = totalMs > 0 ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0;
      fillEl.style.width = `${pct}%`;
      fillEl.classList.toggle('is-urgent', remainingMs <= 2000);
    }
  }

  function beginTransition() {
    clearTimers();
    state.phase = 'transition';
    render();

    transitionTimeoutId = setTimeout(() => {
      transitionTimeoutId = null;
      state.phase = 'identifying';
      state.identifyStartMs = Date.now();
      render();
    }, TRANSITION_MS);
  }

  function selectObject(objectId) {
    if (state.phase !== 'identifying') return;
    state.activeObjectId = objectId;
    render();
  }

  function assignChangeType(changeType) {
    if (state.phase !== 'identifying' || !state.activeObjectId) return;

    const existingIdx = state.selections.findIndex((s) => s.objectId === state.activeObjectId);
    if (existingIdx >= 0) {
      state.selections[existingIdx] = { objectId: state.activeObjectId, type: changeType };
    } else {
      state.selections.push({ objectId: state.activeObjectId, type: changeType });
    }
    state.activeObjectId = null;
    render();
  }

  function removeSelection(objectId) {
    if (state.phase !== 'identifying') return;
    state.selections = state.selections.filter((s) => s.objectId !== objectId);
    if (state.activeObjectId === objectId) {
      state.activeObjectId = null;
    }
    render();
  }

  function submitRound() {
    if (state.phase !== 'identifying' || state.isSubmitting) return;
    state.isSubmitting = true;
    clearTimers();

    const roundIdentifyMs = Math.max(0, Date.now() - state.identifyStartMs);
    state.totalActiveMs += state.round.observationSeconds * 1000 + roundIdentifyMs;

    const evaluation = evaluateRound(state.round, state.selections);
    state.roundEvaluation = evaluation;
    if (evaluation.isPerfect) {
      state.combo += 1;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      playTone(520 + Math.min(220, state.combo * 45), 140, 'triangle');
    } else {
      state.combo = 0;
      playTone(220, 180, 'sine');
    }
    state.roundResults.push({
      roundNumber: state.roundIndex + 1,
      evaluation,
      timeMs: roundIdentifyMs,
    });

    // Endless rule: continue only if every change was identified with 0 errors
    state.runEnded = !evaluation.isPerfect;
    state.phase = 'feedback';
    render();
  }

  function advanceAfterFeedback() {
    if (!state.runEnded) {
      state.roundIndex += 1;
      startRound();
    } else {
      finishSession();
    }
  }

  function finishSession() {
    clearTimers();
    state.phase = 'results';

    if (!state.sessionSaved) {
      const totalScore = state.roundResults.reduce((sum, r) => sum + r.evaluation.score, 0);
      const totalCorrect = state.roundResults.reduce((sum, r) => sum + r.evaluation.correctCount, 0);
      const totalIncorrect = state.roundResults.reduce((sum, r) => sum + r.evaluation.incorrectCount, 0);
      const totalMissed = state.roundResults.reduce((sum, r) => sum + r.evaluation.missedCount, 0);
      const totalExpected = state.roundResults.reduce((sum, r) => sum + r.evaluation.expectedCount, 0);
      const denom = Math.max(totalExpected, totalCorrect + totalIncorrect);
      const overallAccuracy = denom > 0 ? Math.round((totalCorrect / denom) * 100) : 100;
      const highestRoundReached = state.roundIndex + 1;

      state.isNewBest = state.hasPreviousRecords
        ? totalScore > state.previousBest
        : totalScore > 0;

      state.savedSession = gameDataManager.saveSession({
        gameId: game.id,
        score: totalScore,
        accuracy: overallAccuracy,
        difficulty: state.difficulty,
        correctChanges: totalCorrect,
        incorrectSelections: totalIncorrect,
        missedChanges: totalMissed,
        completionTimeMs: state.totalActiveMs,
        roundsCompleted: highestRoundReached,
      });
      state.sessionSaved = true;

      // Only notify parent MindQuest shell when at least 1 real round was submitted
      if (
        state.roundResults.length > 0 &&
        typeof window !== 'undefined' &&
        window.parent &&
        window.parent !== window
      ) {
        const normalizedScore = Math.max(0, Math.min(100, Math.round(
          overallAccuracy * 0.7 + Math.min(30, state.roundResults.filter((r) => r.evaluation.isPerfect).length * 10)
        )));
        try {
          window.parent.postMessage(
            {
              type: 'mq:gameComplete',
              payload: {
                result: {
                  gameId: game.id,
                  roundId: state.savedSession?.sessionId || `ss_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                  hasScoring: true,
                  score: normalizedScore,
                  rawScore: totalScore,
                  accuracy: Math.max(0, Math.min(100, overallAccuracy)),
                  completionTimeMs: state.totalActiveMs,
                  difficulty: state.difficulty,
                  roundsCompleted: highestRoundReached,
                  bestCombo: state.bestCombo,
                  completedAt: new Date().toISOString(),
                },
              },
            },
            window.location.origin
          );
        } catch {
          // Ignore cross-origin frame restriction errors
        }
      }
    }

    render();
  }

  function exitToIntro() {
    clearTimers();
    state.phase = 'intro';
    render();
  }

  function renderHud() {
    const currentScore = state.roundResults.reduce((sum, r) => sum + r.evaluation.score, 0);
    const totalCorrect = state.roundResults.reduce((sum, r) => sum + r.evaluation.correctCount, 0);
    const diffLabel = DIFFICULTY_CONFIGS[state.difficulty].label;
    return `
      <div class="mq-game-hud">
        <div class="mq-hud-metrics">
          <div class="mq-hud-item">
            <span class="mq-hud-label">Round</span>
            <span class="mq-hud-value">${state.roundIndex + 1}</span>
          </div>
          <div class="mq-hud-item">
            <span class="mq-hud-label">Difficulty</span>
            <span class="mq-hud-value">${diffLabel}</span>
          </div>
          <div class="mq-hud-item">
            <span class="mq-hud-label">Score</span>
            <span class="mq-hud-value">${currentScore}</span>
          </div>
          <div class="mq-hud-item">
            <span class="mq-hud-label">Streak</span>
            <span class="mq-hud-value">${state.combo > 0 ? `🔥 ${state.combo}` : '—'}</span>
          </div>
          <div class="mq-hud-item">
            <span class="mq-hud-label">Correct</span>
            <span class="mq-hud-value">${totalCorrect}</span>
          </div>
        </div>
        <div style="display:flex; gap:var(--mq-space-2);">
          <button type="button" id="ss-mute-btn" class="mq-btn mq-btn-ghost mq-btn-sm" aria-label="Toggle sound">${(typeof localStorage !== 'undefined' && localStorage.getItem('mindquest_sound_muted_v1') === '1') ? '🔇' : '🔊'}</button>
          <button type="button" id="ss-restart-btn" class="mq-btn mq-btn-ghost mq-btn-sm">Restart</button>
          <button type="button" id="ss-exit-btn" class="mq-btn mq-btn-ghost mq-btn-sm">Exit</button>
        </div>
      </div>
    `;
  }

  function renderPhaseBanner() {
    if (state.phase === 'observing' || state.phase === 'transition') {
      return `
        <div class="ss-phase-banner">
          <div>
            <h2 class="ss-phase-title">Memorize the Scene</h2>
            <p class="ss-phase-hint">Pay attention to each object and where it is placed.</p>
          </div>
          <span class="mq-badge mq-badge-accent">${state.round.originalItems.length} objects</span>
        </div>
      `;
    }
    if (state.phase === 'identifying') {
      return `
        <div class="ss-phase-banner">
          <div>
            <h2 class="ss-phase-title">What Changed?</h2>
            <p class="ss-phase-hint">
              Find <strong>${state.round.expectedChanges.length}</strong> change${state.round.expectedChanges.length > 1 ? 's' : ''}. Click an object in the scene or tray, then choose its change type.
            </p>
          </div>
          <span class="mq-badge mq-badge-neutral">${state.round.expectedChanges.length} expected</span>
        </div>
      `;
    }
    if (state.phase === 'feedback') {
      return `
        <div class="ss-phase-banner">
          <div>
            <h2 class="ss-phase-title">Modified Scene Review</h2>
            <p class="ss-phase-hint">
              ${
                state.runEnded
                  ? 'An incorrect or missed change ended this endless run.'
                  : 'All changes identified! Continue to the next round.'
              }
            </p>
          </div>
          ${
            state.runEnded
              ? '<span class="mq-badge mq-badge-danger">Run Ended</span>'
              : '<span class="mq-badge mq-badge-success">Round Cleared</span>'
          }
        </div>
      `;
    }
    return '';
  }

  function renderSceneGrid(items, interactive, feedbackMap = null) {
    const totalSlots = state.round.cols * state.round.rows;
    const slotMap = new Map(items.map((item) => [item.slot, item]));
    const selectionMap = new Map(state.selections.map((s) => [s.objectId, s]));

    const slotsHtml = [];
    for (let slot = 0; slot < totalSlots; slot++) {
      const item = slotMap.get(slot);
      if (!item) {
        slotsHtml.push(`<div class="ss-slot" aria-hidden="true"></div>`);
        continue;
      }

      const obj = OBJECT_BY_ID[item.objectId];
      const sel = selectionMap.get(item.objectId);
      const isActive = state.activeObjectId === item.objectId;
      const fb = feedbackMap ? feedbackMap.get(item.objectId) : null;

      let statusClass = '';
      let tagText = '';
      if (fb) {
        if (fb.status === 'correct') {
          statusClass = 'is-correct';
          tagText = 'Correct';
        } else if (fb.status === 'wrong_type' || fb.status === 'false_positive') {
          statusClass = 'is-incorrect';
          tagText = 'Wrong';
        } else if (fb.status === 'missed') {
          statusClass = 'is-missed';
          tagText = 'Missed';
        }
      } else if (isActive) {
        statusClass = 'is-active-pick';
      } else if (sel) {
        statusClass = 'is-selected';
        tagText = CHANGE_TYPE_LABELS[sel.type];
      }

      slotsHtml.push(`
        <div class="ss-slot has-object ${statusClass}">
          ${tagText ? `<span class="ss-slot-tag">${tagText}</span>` : ''}
          <button
            type="button"
            class="ss-object-btn"
            data-object-id="${obj.id}"
            ${interactive ? '' : 'disabled'}
            aria-label="${obj.name}${sel ? `, marked as ${CHANGE_TYPE_LABELS[sel.type]}` : ''}"
          >
            <span class="ss-object-icon">${obj.svg}</span>
            <span class="ss-object-label">${obj.name}</span>
          </button>
        </div>
      `);
    }

    return `
      <div class="ss-board-shell">
        <div class="ss-scene-grid" style="--ss-cols:${state.round.cols};">
          ${slotsHtml.join('')}
        </div>
        ${
          state.phase === 'transition'
            ? `
              <div class="ss-curtain" role="status" aria-live="polite">
                <div class="ss-curtain-spinner" aria-hidden="true"></div>
                <strong style="font-size:1.1rem;">Scene Shifting...</strong>
                <span style="color:var(--mq-text-secondary); font-size:0.9rem;">Get ready to spot the changes</span>
              </div>
            `
            : ''
        }
      </div>
    `;
  }

  function renderReferenceTray() {
    if (state.phase === 'observing' || state.phase === 'transition') {
      return `
        <div class="mq-panel-secondary ss-tray-placeholder">
          <span><strong>Original Objects Reference Tray</strong> will appear here after the scene shifts.</span>
          <span class="mq-badge mq-badge-neutral">Memorizing</span>
        </div>
      `;
    }

    if (state.phase === 'feedback') {
      return '';
    }

    // Alphabetical order so spatial positions from original scene are not leaked
    const originalObjects = state.round.originalItems
      .map((item) => OBJECT_BY_ID[item.objectId])
      .sort((a, b) => a.name.localeCompare(b.name));

    const selectionMap = new Map(state.selections.map((s) => [s.objectId, s]));

    return `
      <div class="mq-panel-secondary">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:var(--mq-space-2);">
          <h3 style="font-size:0.95rem; font-weight:600;">Original Objects Reference Tray</h3>
          <span class="mq-badge mq-badge-neutral">${originalObjects.length} objects</span>
        </div>
        <p style="font-size:0.82rem; color:var(--mq-text-secondary); margin-top:0.25rem;">
          Select an object here if it <strong>Disappeared</strong> (or moved) from the scene.
        </p>
        <div class="ss-tray-grid">
          ${originalObjects
            .map((obj) => {
              const sel = selectionMap.get(obj.id);
              const isActive = state.activeObjectId === obj.id;
              return `
                <button
                  type="button"
                  class="ss-tray-item ${isActive ? 'is-active-pick' : ''} ${sel ? 'is-selected' : ''}"
                  data-object-id="${obj.id}"
                  aria-label="${obj.name} in reference tray${sel ? `, marked as ${CHANGE_TYPE_LABELS[sel.type]}` : ''}"
                >
                  <span class="ss-object-icon">${obj.svg}</span>
                  <span class="ss-object-label">${obj.name}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  function renderObservingSidePanel() {
    const totalMs = state.round.observationSeconds * 1000;
    const pct = totalMs > 0 ? Math.max(0, Math.min(100, (state.observeRemainingMs / totalMs) * 100)) : 0;

    return `
      <div class="mq-card" style="display:flex; flex-direction:column; gap:var(--mq-space-4);">
        <div class="ss-timer-wrap" style="margin-bottom:0;">
          <div class="ss-timer-meta">
            <span>Observation Time</span>
            <strong id="ss-timer-label">${(state.observeRemainingMs / 1000).toFixed(1)}s</strong>
          </div>
          <div class="ss-timer-track">
            <div id="ss-timer-fill" class="ss-timer-fill ${state.observeRemainingMs <= 2000 ? 'is-urgent' : ''}" style="width:${pct}%;"></div>
          </div>
        </div>
        <div style="color:var(--mq-text-secondary); font-size:0.9rem; display:flex; flex-direction:column; gap:0.4rem;">
          <strong style="color:var(--mq-text-primary);">Endless Challenge</strong>
          <span>Get all changes right to advance to Round ${state.roundIndex + 2}. Any incorrect or missed answer ends the run.</span>
        </div>
      </div>
    `;
  }

  function renderIdentifyingSidePanel() {
    const activeObj = state.activeObjectId ? OBJECT_BY_ID[state.activeObjectId] : null;
    const activeSelection = activeObj
      ? state.selections.find((s) => s.objectId === activeObj.id)
      : null;

    const expectedCount = state.round.expectedChanges.length;

    return `
      <div class="ss-picker-card">
        ${
          activeObj
            ? `
              <div class="ss-picker-header">
                <span class="ss-object-icon" style="width:32px; height:32px;">${activeObj.svg}</span>
                <div>
                  <div style="font-weight:700;">${activeObj.name}</div>
                  <div style="font-size:0.8rem; color:var(--mq-text-secondary);">What happened to this object?</div>
                </div>
              </div>
              <div class="ss-change-options">
                ${Object.values(CHANGE_TYPES)
                  .map(
                    (type) => `
                    <button
                      type="button"
                      class="ss-change-btn ${activeSelection?.type === type ? 'is-active' : ''}"
                      data-change-type="${type}"
                    >
                      ${CHANGE_TYPE_LABELS[type]}
                    </button>
                  `
                  )
                  .join('')}
              </div>
            `
            : `
              <div style="color:var(--mq-text-secondary); font-size:0.9rem;">
                <strong style="color:var(--mq-text-primary); display:block; margin-bottom:0.25rem;">
                  Select an object to label it
                </strong>
                Click any object on the modified scene or in the reference tray, then choose whether it <strong>Disappeared</strong>, <strong>Appeared</strong>, or <strong>Moved</strong>.
              </div>
            `
        }
      </div>

      <div class="mq-panel-secondary">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--mq-space-3);">
          <h3 style="font-size:0.95rem; font-weight:600;">Your Selections</h3>
          <span class="mq-badge mq-badge-accent">${state.selections.length} / ${expectedCount} expected</span>
        </div>

        ${
          state.selections.length > 0
            ? `
              <div class="ss-answer-list">
                ${state.selections
                  .map((sel) => {
                    const obj = OBJECT_BY_ID[sel.objectId];
                    return `
                      <div class="ss-answer-chip">
                        <div class="ss-answer-chip-info">
                          <span class="ss-answer-chip-icon">${obj.svg}</span>
                          <span><strong>${obj.name}</strong> &middot; ${CHANGE_TYPE_LABELS[sel.type]}</span>
                        </div>
                        <button
                          type="button"
                          class="ss-answer-remove"
                          data-remove-id="${obj.id}"
                          aria-label="Remove ${obj.name}"
                        >&times;</button>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            `
            : `<p style="color:var(--mq-text-muted); font-size:0.85rem;">No changes marked yet.</p>`
        }

        <div style="margin-top:var(--mq-space-4);">
          <button
            type="button"
            id="ss-submit-btn"
            class="mq-btn mq-btn-primary"
            style="width:100%;"
            ${state.isSubmitting ? 'disabled' : ''}
          >
            Submit Answers
          </button>
        </div>
      </div>
    `;
  }

  function renderFeedbackPanel() {
    const ev = state.roundEvaluation;

    const statusBadge = (status) => {
      if (status === 'correct') return '<span class="mq-badge mq-badge-success">Correct</span>';
      if (status === 'wrong_type') return '<span class="mq-badge mq-badge-danger">Wrong Type</span>';
      if (status === 'false_positive') return '<span class="mq-badge mq-badge-danger">Unchanged</span>';
      return '<span class="mq-badge mq-badge-warning">Missed</span>';
    };

    const describeDetail = (d) => {
      if (d.status === 'correct') {
        return `Identified as <strong>${CHANGE_TYPE_LABELS[d.expectedType]}</strong>`;
      }
      if (d.status === 'wrong_type') {
        return `You marked <strong>${CHANGE_TYPE_LABELS[d.selectedType]}</strong> — actual change: <strong>${CHANGE_TYPE_LABELS[d.expectedType]}</strong>`;
      }
      if (d.status === 'false_positive') {
        return `You marked <strong>${CHANGE_TYPE_LABELS[d.selectedType]}</strong> — this object did not change`;
      }
      return `Actual change: <strong>${CHANGE_TYPE_LABELS[d.expectedType]}</strong>`;
    };

    return `
      <div class="mq-card" style="display:flex; flex-direction:column; gap:var(--mq-space-4);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:var(--mq-space-2);">
          <h2 class="mq-section-title" style="margin:0;">Round ${state.roundIndex + 1} Feedback</h2>
          ${
            ev.isPerfect
              ? `<span class="mq-badge mq-badge-success">Perfect! +${ev.score} pts</span>`
              : `<span class="mq-badge mq-badge-danger">Run Ended · +${ev.score} pts</span>`
          }
        </div>

        <div class="mq-grid mq-grid-3" style="gap:var(--mq-space-3);">
          <div class="mq-stat-card">
            <div class="mq-stat-label">Correct</div>
            <div class="mq-stat-value" style="color:var(--mq-success);">${ev.correctCount}</div>
          </div>
          <div class="mq-stat-card">
            <div class="mq-stat-label">Incorrect</div>
            <div class="mq-stat-value" style="color:var(--mq-danger);">${ev.incorrectCount}</div>
          </div>
          <div class="mq-stat-card">
            <div class="mq-stat-label">Missed</div>
            <div class="mq-stat-value" style="color:var(--mq-warning);">${ev.missedCount}</div>
          </div>
        </div>

        <div>
          <h3 style="font-size:0.95rem; font-weight:600;">Change Breakdown</h3>
          <div class="ss-feedback-list">
            ${ev.details
              .map((d) => {
                const obj = OBJECT_BY_ID[d.objectId];
                return `
                  <div class="ss-feedback-item">
                    <div style="display:flex; align-items:center; gap:var(--mq-space-3); min-width:0;">
                      <span class="ss-answer-chip-icon">${obj.svg}</span>
                      <div>
                        <div style="font-weight:600;">${obj.name}</div>
                        <div style="font-size:0.82rem; color:var(--mq-text-secondary);">${describeDetail(d)}</div>
                      </div>
                    </div>
                    ${statusBadge(d.status)}
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end;">
          <button type="button" id="ss-next-round-btn" class="mq-btn mq-btn-primary">
            ${state.runEnded ? 'View Final Results' : 'Next Round'}
          </button>
        </div>
      </div>
    `;
  }

  function ensureStageShell() {
    if (container.querySelector('.ss-stage')) return;
    container.innerHTML = `
      <section class="mq-container ss-stage">
        <div id="ss-hud-slot"></div>
        <div id="ss-banner-slot" class="ss-banner-slot"></div>
        <div class="ss-workspace">
          <div class="ss-main-col">
            <div id="ss-board-slot"></div>
            <div id="ss-tray-slot"></div>
          </div>
          <div id="ss-side-slot" class="ss-side-panel"></div>
        </div>
      </section>
    `;
  }

  function bindGameplayEvents() {
    const muteBtn = container.querySelector('#ss-mute-btn');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        const muted = localStorage.getItem('mindquest_sound_muted_v1') === '1';
        localStorage.setItem('mindquest_sound_muted_v1', muted ? '0' : '1');
        muteBtn.textContent = muted ? '🔊' : '🔇';
      });
    }

    const restartBtn = container.querySelector('#ss-restart-btn');
    if (restartBtn) restartBtn.addEventListener('click', startSession);

    const exitBtn = container.querySelector('#ss-exit-btn');
    if (exitBtn) exitBtn.addEventListener('click', exitToIntro);

    container.querySelectorAll('[data-object-id]').forEach((btn) => {
      btn.addEventListener('click', () => selectObject(btn.dataset.objectId));
    });

    container.querySelectorAll('[data-change-type]').forEach((btn) => {
      btn.addEventListener('click', () => assignChangeType(btn.dataset.changeType));
    });

    container.querySelectorAll('[data-remove-id]').forEach((btn) => {
      btn.addEventListener('click', () => removeSelection(btn.dataset.removeId));
    });

    const submitBtn = container.querySelector('#ss-submit-btn');
    if (submitBtn) submitBtn.addEventListener('click', submitRound);

    const nextBtn = container.querySelector('#ss-next-round-btn');
    if (nextBtn) nextBtn.addEventListener('click', advanceAfterFeedback);
  }

  function render() {
    if (state.phase === 'intro') {
      renderGameIntro(container, {
        game,
        rules: [
          'Observe the objects and their exact positions before the countdown finishes.',
          'The scene will briefly disappear and return with one or more changes.',
          'Spot every object that <strong>Disappeared</strong>, <strong>Appeared</strong>, or <strong>Moved</strong>.',
          'Use the Original Objects Reference Tray to mark objects that disappeared.',
          '<strong>Endless Challenge:</strong> Advance to the next round whenever you identify every change correctly. One incorrect or missed answer ends the run.',
        ],
        difficulties,
        selectedDifficulty: state.difficulty,
        onSelectDifficulty: (diffId) => {
          state.difficulty = diffId;
          render();
        },
        onStart: startSession,
      });
      return;
    }

    if (state.phase === 'results') {
      renderSessionResults(container, {
        game,
        session: state.savedSession,
        isNewBest: state.isNewBest,
        previousBest: state.previousBest,
        hasPreviousRecords: state.hasPreviousRecords,
        roundsLabel: 'Highest Round',
        playAgainLabel: 'Restart Challenge',
        onPlayAgain: startSession,
        onChangeDifficulty: exitToIntro,
      });
      return;
    }

    // Active gameplay phases: update slots in-place without wiping the outer stage
    ensureStageShell();

    const hudSlot = container.querySelector('#ss-hud-slot');
    const bannerSlot = container.querySelector('#ss-banner-slot');
    const boardSlot = container.querySelector('#ss-board-slot');
    const traySlot = container.querySelector('#ss-tray-slot');
    const sideSlot = container.querySelector('#ss-side-slot');

    hudSlot.innerHTML = renderHud();
    bannerSlot.innerHTML = renderPhaseBanner();

    if (state.phase === 'observing' || state.phase === 'transition') {
      boardSlot.innerHTML = renderSceneGrid(state.round.originalItems, false);
      traySlot.innerHTML = renderReferenceTray();
      sideSlot.innerHTML = renderObservingSidePanel();
    } else if (state.phase === 'identifying') {
      boardSlot.innerHTML = renderSceneGrid(state.round.modifiedItems, true);
      traySlot.innerHTML = renderReferenceTray();
      sideSlot.innerHTML = renderIdentifyingSidePanel();
    } else if (state.phase === 'feedback') {
      const feedbackMap = new Map(state.roundEvaluation.details.map((d) => [d.objectId, d]));
      boardSlot.innerHTML = renderSceneGrid(state.round.modifiedItems, false, feedbackMap);
      traySlot.innerHTML = renderReferenceTray();
      sideSlot.innerHTML = renderFeedbackPanel();
    }

    bindGameplayEvents();
  }

  render();

  return () => {
    clearTimers();
  };
}
