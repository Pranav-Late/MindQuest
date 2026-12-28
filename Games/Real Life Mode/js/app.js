/**
 * Main controller for MindQuest Real Life Mode.
 * Coordinates dynamic JSON loading, view transitions, and shared session tracking.
 */

import { dataManager } from './data-manager.js';
import {
  extractCategories,
  loadScenarioDataset,
  loadScenarioDatasetFromFile
} from './scenario-loader.js';
import {
  renderActivityView,
  renderAlternativePerspectives,
  renderCompletionScreen,
  renderCustomResponse,
  renderDetailedExplanation,
  renderGuidedReflection,
  renderLandingView,
  renderLoadErrorView,
  renderQuickFeedback,
  renderScenarioPresentation
} from './components.js';
import { pickRandom } from './utils.js';
import { startStoryAutoplay } from './story-scenes.js';

let stopActiveStory = () => {};

const rootEl = document.getElementById('app-root');
const navHomeEl = document.getElementById('nav-home');
const navExploreEl = document.getElementById('nav-explore');
const navProgressEl = document.getElementById('nav-progress');
const footerSchemaEl = document.getElementById('footer-schema-info');

const state = {
  scenarios: [],
  categories: [],
  schemaVersion: '',
  view: 'landing', // landing | scenario | feedback | explanation | custom | guided | perspectives | complete | activity | error
  selectedCategory: null,
  currentScenario: null,
  currentOption: null,
  session: null,
  customDraft: '',
  openPerspectiveIds: new Set(),
  perspectiveReturnView: 'feedback',
  loadError: ''
};

function updateNavActive() {
  const isActivity = state.view === 'activity';
  navExploreEl.classList.toggle('is-active', !isActivity && state.view !== 'error');
  navProgressEl.classList.toggle('is-active', isActivity);
}

function scrollTopSmooth() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function startScenario(scenario) {
  if (!scenario) return;
  state.currentScenario = scenario;
  state.currentOption = null;
  state.customDraft = '';
  state.openPerspectiveIds = new Set();
  state.session = dataManager.createSessionRecord(scenario);
  state.view = 'scenario';
  render();
  scrollTopSmooth();
}

function pickNextScenario(category = state.selectedCategory, excludeId = null) {
  let pool = category
    ? state.scenarios.filter((s) => s.category === category)
    : [...state.scenarios];

  if (excludeId && pool.length > 1) {
    pool = pool.filter((s) => s.id !== excludeId);
  }

  const completedIds = dataManager.getCompletedScenarioIds();
  const unexplored = pool.filter((s) => !completedIds.has(s.id));
  if (unexplored.length > 0) {
    return pickRandom(unexplored);
  }
  return pickRandom(pool);
}

function persistActiveSession() {
  if (!state.session) return;
  state.session = dataManager.saveSession(state.session);
}

function completeSession() {
  if (!state.session) return;
  state.session.completion_status = 'completed';
  if (!state.session.completed_at) {
    state.session.completed_at = new Date().toISOString();
  }
  persistActiveSession();

  // Notify parent MindQuest shell (strictly unscored — no points/accuracy/rank!)
  if (typeof window !== 'undefined' && window.parent && window.parent !== window) {
    try {
      window.parent.postMessage(
        {
          type: 'mq:gameComplete',
          payload: {
            result: {
              gameId: 'real_life_mode',
              roundId: state.session.session_id || `rl_${Date.now()}`,
              hasScoring: false,
              score: null,
              accuracy: null,
              completed: true,
              completionTimeMs: Math.max(0, (Number(state.session.time_taken_seconds) || 0) * 1000),
              scenarioTitle: state.currentScenario?.title || 'Scenario completed',
              reflectionCompleted: Boolean(state.session.reflection_completed),
              completedAt: state.session.completed_at,
            },
          },
        },
        window.location.origin
      );
    } catch {
      // Standalone mode or restricted frame
    }
  }

  state.view = 'complete';
  render();
  scrollTopSmooth();
}

function render() {
  stopActiveStory();
  stopActiveStory = () => {};
  updateNavActive();

  switch (state.view) {
    case 'error':
      rootEl.innerHTML = renderLoadErrorView(state.loadError);
      break;

    case 'landing':
      rootEl.innerHTML = renderLandingView({
        scenarios: state.scenarios,
        categories: state.categories,
        selectedCategory: state.selectedCategory,
        completedIds: dataManager.getCompletedScenarioIds()
      });
      break;

    case 'scenario':
      rootEl.innerHTML = renderScenarioPresentation(state.currentScenario, state.session);
      stopActiveStory = startStoryAutoplay(rootEl, state.currentScenario);
      break;

    case 'feedback':
      rootEl.innerHTML = renderQuickFeedback(
        state.currentScenario,
        state.currentOption,
        state.session
      );
      break;

    case 'explanation':
      rootEl.innerHTML = renderDetailedExplanation(
        state.currentScenario,
        state.currentOption,
        state.session
      );
      break;

    case 'custom':
      rootEl.innerHTML = renderCustomResponse(
        state.currentScenario,
        state.session,
        state.customDraft
      );
      break;

    case 'guided':
      rootEl.innerHTML = renderGuidedReflection(state.currentScenario, state.session);
      break;

    case 'perspectives': {
      const returnLabelMap = {
        feedback: 'Back to feedback',
        explanation: 'Back to explanation',
        guided: 'Back to guided reflection'
      };
      rootEl.innerHTML = renderAlternativePerspectives(
        state.currentScenario,
        state.openPerspectiveIds,
        returnLabelMap[state.perspectiveReturnView] || 'Back'
      );
      break;
    }

    case 'complete': {
      const completedIds = dataManager.getCompletedScenarioIds();
      const hasMore = state.scenarios.some((s) => !completedIds.has(s.id));
      rootEl.innerHTML = renderCompletionScreen(state.currentScenario, state.session, hasMore);
      break;
    }

    case 'activity': {
      const summary = dataManager.getActivitySummary(state.scenarios);
      rootEl.innerHTML = renderActivityView(summary, state.categories);
      break;
    }

    default:
      state.view = 'landing';
      render();
  }
}

function handleAction(action, target) {
  switch (action) {
    case 'go-home':
      state.view = 'landing';
      render();
      scrollTopSmooth();
      break;

    case 'open-activity':
      state.view = 'activity';
      render();
      scrollTopSmooth();
      break;

    case 'select-category': {
      const category = target.dataset.category;
      state.selectedCategory = state.selectedCategory === category ? null : category;
      render();
      break;
    }

    case 'clear-category':
      state.selectedCategory = null;
      render();
      break;

    case 'start-experience':
      startScenario(pickNextScenario(state.selectedCategory));
      break;

    case 'start-random':
      startScenario(pickNextScenario(null));
      break;

    case 'select-option': {
      const optionId = target.dataset.optionId;
      const option = state.currentScenario?.options.find((opt) => opt.id === optionId);
      if (!option) return;
      state.currentOption = option;
      state.session.selected_option_id = option.id;
      state.session.selected_option_text = option.text;
      state.session.custom_response = null;
      persistActiveSession();
      state.view = 'feedback';
      render();
      scrollTopSmooth();
      break;
    }

    case 'choose-custom':
      state.currentOption = null;
      state.view = 'custom';
      render();
      scrollTopSmooth();
      break;

    case 'edit-custom':
      state.customDraft = state.session?.custom_response || state.customDraft;
      state.view = 'custom';
      render();
      break;

    case 'back-to-scenario':
      state.view = 'scenario';
      render();
      scrollTopSmooth();
      break;

    case 'back-to-feedback':
      state.view = 'feedback';
      render();
      scrollTopSmooth();
      break;

    case 'open-explanation':
      if (state.session) {
        state.session.detailed_explanation_viewed = true;
        persistActiveSession();
      }
      state.view = 'explanation';
      render();
      scrollTopSmooth();
      break;

    case 'open-perspectives':
      if (state.view === 'feedback' || state.view === 'explanation' || state.view === 'guided') {
        state.perspectiveReturnView = state.view;
      }
      if (state.session) {
        state.session.alternative_perspectives_viewed = true;
        persistActiveSession();
      }
      state.view = 'perspectives';
      render();
      scrollTopSmooth();
      break;

    case 'return-from-perspectives':
      state.view = state.perspectiveReturnView || 'feedback';
      render();
      scrollTopSmooth();
      break;

    case 'toggle-perspective': {
      const pid = target.dataset.perspectiveId;
      if (!pid) return;
      if (state.openPerspectiveIds.has(pid)) {
        state.openPerspectiveIds.delete(pid);
      } else {
        state.openPerspectiveIds.add(pid);
        if (state.session && !state.session.alternative_perspectives_explored.includes(pid)) {
          state.session.alternative_perspectives_explored.push(pid);
          state.session.alternative_perspectives_viewed = true;
          persistActiveSession();
        }
      }
      render();
      break;
    }

    case 'finish-scenario':
      completeSession();
      break;

    case 'continue-next': {
      const next = pickNextScenario(null, state.currentScenario?.id);
      if (next) {
        startScenario(next);
      } else {
        state.view = 'landing';
        render();
      }
      break;
    }

    case 'retry-load':
      bootstrap();
      break;

    default:
      break;
  }
}

/* Delegated event listeners */
rootEl.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  if (target.dataset.action === 'toggle-reflection') return;
  handleAction(target.dataset.action, target);
});

rootEl.addEventListener('change', async (event) => {
  const target = event.target;

  if (target.matches('[data-action="toggle-reflection"]')) {
    if (state.session) {
      state.session.reflection_completed = Boolean(target.checked);
      persistActiveSession();
    }
    return;
  }

  if (target.id === 'json-file-input' && target.files?.[0]) {
    try {
      const dataset = await loadScenarioDatasetFromFile(target.files[0]);
      applyDataset(dataset);
    } catch (err) {
      state.loadError = err?.message || 'The selected file is not a valid scenario JSON.';
      state.view = 'error';
      render();
    }
  }
});

rootEl.addEventListener('input', (event) => {
  const target = event.target;
  if (target.matches('[data-field="reflection-note"]') && state.session) {
    state.session.reflection_note = target.value;
    persistActiveSession();
  }
  if (target.id === 'custom-response-input') {
    state.customDraft = target.value;
  }
});

rootEl.addEventListener('submit', (event) => {
  if (event.target.id !== 'custom-response-form') return;
  event.preventDefault();
  const input = document.getElementById('custom-response-input');
  const text = (input?.value || '').trim();
  if (!text) {
    input?.focus();
    return;
  }
  state.customDraft = text;
  if (state.session) {
    state.session.custom_response = text;
    state.session.selected_option_id = null;
    state.session.selected_option_text = null;
    persistActiveSession();
  }
  state.view = 'guided';
  render();
  scrollTopSmooth();
});

/* Header navigation */
navHomeEl.addEventListener('click', () => {
  if (state.scenarios.length === 0) return;
  state.view = 'landing';
  render();
  scrollTopSmooth();
});

navExploreEl.addEventListener('click', () => {
  if (state.scenarios.length === 0) return;
  state.view = 'landing';
  render();
  scrollTopSmooth();
});

navProgressEl.addEventListener('click', () => {
  if (state.scenarios.length === 0) return;
  state.view = 'activity';
  render();
  scrollTopSmooth();
});

function applyDataset(dataset) {
  state.scenarios = dataset.scenarios;
  state.categories = extractCategories(dataset.scenarios);
  state.schemaVersion = dataset.schemaVersion;
  state.loadError = '';
  state.view = 'landing';
  if (footerSchemaEl) {
    footerSchemaEl.textContent = `Schema v${dataset.schemaVersion} · ${dataset.scenarios.length} scenarios loaded`;
  }
  render();
}

async function bootstrap() {
  try {
    const dataset = await loadScenarioDataset();
    applyDataset(dataset);
  } catch (err) {
    state.loadError = err?.message || 'Unable to fetch mindquest_real_life_scenarios_v2.json.';
    state.view = 'error';
    render();
  }
}

bootstrap();
