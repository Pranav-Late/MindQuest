/**
 * MindQuest — Unified Platform Controller (Source-Backed, Honest Scoring, EN/HI/MR)
 */

import {
  MINDQUEST_GAMES,
  FILTER_GROUPS,
  getGameBySlug,
  getGameById,
} from './game-registry.js';
import {
  getOverallProgress,
  getGameSummary,
  getSeenRoundIds,
  recordVerifiedRound,
  saveMoodLog,
  saveCheckinEntry,
  formatDuration,
  formatDate,
  exportProgressJson,
  clearGameProgress,
} from './progress.js';
import { validateCompletionMessage } from './completion-guard.js';
import { getLang, setLang, t } from './i18n.js';
import { detectCrisisText, HELPLINES, analyzeOfflineBrainDump } from './safety.js';
import { renderGardenSvg, renderQuestieSvg } from './garden.js';
import { navigate, startRouter } from './navigation.js';
import {
  getSupabaseConfig,
  saveSupabaseConfig,
  isSupabaseConfigured,
  getStoredAuthSession,
  signUp,
  signIn,
  signOut,
  syncSessionToCloud,
} from './supabase-client.js';

const THEME_KEY = 'mindquest_hub_theme_v1';
const TEXT_SIZE_KEY = 'mindquest_text_size_v1';
const STILL_KEY = 'mindquest_reduce_motion_v1';
const SOUND_KEY = 'mindquest_sound_muted_v1';

const GAMES_BY_ID = new Map(MINDQUEST_GAMES.map((g) => [g.gameId, g]));
const CALMING_SLUGS = new Set(['breathe-and-bloom', 'colour-my-feelings', 'my-safe-haven']);

const state = {
  lang: getLang(),
  filter: 'all',
  search: '',
  authMode: 'login',
  activeRoute: { view: 'dashboard' },
  activeGame: null,
  activeIframe: null,
  pendingMoodBefore: null,
  providerInfo: { aiEnabled: false, provider: 'none', providerLabel: 'On-device only' },
  providerLoaded: false,
  checkinDraft: '',
  checkinResult: null,
  checkinCrisis: false,
  checkinAge18: false,
  checkinConsent: false,
  checkinError: '',
  checkinBusy: false,
};

const appMain = document.getElementById('mq-main');
const appFooter = document.getElementById('mq-footer');
const modalBackdrop = document.getElementById('mq-modal-backdrop');
const modalTitle = document.getElementById('mq-modal-title');
const modalSubtitle = document.getElementById('mq-modal-subtitle');
const modalBody = document.getElementById('mq-modal-body');
const modalFoot = document.getElementById('mq-modal-foot');
const modalCloseBtn = document.getElementById('mq-modal-close');
const toastEl = document.getElementById('mq-toast');
const themeToggleBtn = document.getElementById('mq-theme-toggle');
const langSelect = document.getElementById('mq-lang-select');

let toastTimer = null;

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 3400);
}

function applyA11yPrefs() {
  let theme = 'dark';
  let size = '100';
  let still = false;
  try {
    theme = window.localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
    size = window.localStorage.getItem(TEXT_SIZE_KEY) || '100';
    still = window.localStorage.getItem(STILL_KEY) === '1';
  } catch {}
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.fontSize = `${size}%`;
  document.documentElement.toggleAttribute('data-still', still);
  document.documentElement.lang = state.lang;
  if (themeToggleBtn) {
    themeToggleBtn.textContent = theme === 'light' ? '🌙' : '☀️';
    themeToggleBtn.setAttribute('aria-label', theme === 'light' ? t('themeDark', state.lang) : t('themeLight', state.lang));
  }
  if (langSelect) langSelect.value = state.lang;
}

function syncChromeText() {
  const set = (id, key) => {
    const el = document.getElementById(id);
    if (el) el.textContent = t(key, state.lang);
  };
  set('mq-brand-sub', 'brandSub');
  set('nav-home', 'navHome');
  set('nav-games', 'navGames');
  set('nav-checkin', 'navCheckin');
  set('nav-progress', 'navProgress');
  set('nav-profile', 'navProfile');
  set('mq-help-label', 'getHelp');
  set('mq-why-link', 'whyLink');
  set('mq-footer-note', 'clinicalDisclaimer');
  set('mnav-home', 'navHome');
  set('mnav-games', 'catAll');
  set('mnav-checkin', 'navCheckin');
  set('mnav-progress', 'navProgress');
  set('mnav-help', 'getHelp');
  const skip = document.querySelector('.mq-skip-link');
  if (skip) skip.textContent = t('skipToContent', state.lang);
  const mnavGames = document.getElementById('mnav-games');
  if (mnavGames) mnavGames.textContent = state.lang === 'en' ? 'Games' : state.lang === 'hi' ? 'खेल' : 'खेळ';
}

function openModal({ title, subtitle = '', bodyHtml, footHtml = null }) {
  modalTitle.textContent = title;
  modalSubtitle.textContent = subtitle;
  modalBody.innerHTML = bodyHtml;
  modalFoot.innerHTML = footHtml || `<button type="button" class="mq-btn mq-btn--primary" id="mq-modal-done">${esc(t('close', state.lang))}</button>`;
  document.getElementById('mq-modal-done')?.addEventListener('click', closeModal);
  modalBackdrop.hidden = false;
  modalCloseBtn?.focus();
}

function closeModal() {
  modalBackdrop.hidden = true;
}

function openHelpModal() {
  openModal({
    title: t('helpTitle', state.lang),
    subtitle: '24/7 India Support',
    bodyHtml: `
      <p>${esc(t('helpBody', state.lang))}</p>
      <div class="mq-helpline-row">
        ${HELPLINES.map((h) => `<a class="mq-call-btn" href="tel:${esc(h.number)}">📞 ${esc(h.label)}</a>`).join('')}
      </div>
    `,
  });
}

function openWhyModal() {
  openModal({
    title: t('whyTitle', state.lang),
    subtitle: 'MindQuest · Fest Yuva Nirmaan 2026',
    bodyHtml: `
      <p>${esc(t('whyBody1', state.lang))}</p>
      <p>${esc(t('whyBody2', state.lang))}</p>
      <ul>
        <li><a href="https://www.who.int/news-room/fact-sheets/detail/adolescent-mental-health" target="_blank" rel="noopener" style="text-decoration:underline;">WHO — Adolescent Mental Health</a></li>
        <li><a href="https://www.psychologicalscience.org/publications/brain-training.html" target="_blank" rel="noopener" style="text-decoration:underline;">Simons et al. (2016) — Brain-training evidence limits</a></li>
        <li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947" target="_blank" rel="noopener" style="text-decoration:underline;">Balban et al. (2023) — Structured breathing</a></li>
      </ul>
      <p class="mq-muted" style="font-size:0.86rem;">${esc(t('whyBody3', state.lang))}</p>
    `,
  });
}

function openInstructionsModal(game) {
  openModal({
    title: game.title,
    subtitle: game.category,
    bodyHtml: `
      <p>${esc(game.shortDescription)}</p>
      <div class="mq-game-tags">${game.skills.map((s) => `<span class="mq-pill">${esc(s)}</span>`).join('')}</div>
      <ul>${(game.instructions || []).map((step) => `<li>${esc(step)}</li>`).join('')}</ul>
    `,
  });
}

function openMoodModal({ mode, game, onSelect }) {
  let picked = null;
  openModal({
    title: `${t('moodPromptTitle', state.lang)} (${mode === 'before' ? t('moodBefore', state.lang) : t('moodAfter', state.lang)})`,
    subtitle: game.title,
    bodyHtml: `
      <p>${esc(t('moodPromptDesc', state.lang))}</p>
      <div class="mq-mood-scale" role="radiogroup" aria-label="Mood rating 1 to 5">
        ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="mq-mood-btn" data-mood="${n}" aria-pressed="false">${n}</button>`).join('')}
      </div>
    `,
    footHtml: `
      <button type="button" class="mq-btn" id="mq-mood-skip">${esc(t('moodSkip', state.lang))}</button>
      <button type="button" class="mq-btn mq-btn--primary" id="mq-mood-confirm">${esc(t('moodSave', state.lang))}</button>
    `,
  });
  modalBody.querySelectorAll('[data-mood]').forEach((btn) => {
    btn.addEventListener('click', () => {
      picked = Number(btn.getAttribute('data-mood'));
      modalBody.querySelectorAll('[data-mood]').forEach((b) => {
        const active = Number(b.getAttribute('data-mood')) === picked;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-pressed', String(active));
      });
    });
  });
  document.getElementById('mq-mood-skip')?.addEventListener('click', () => {
    closeModal();
    onSelect(null);
  });
  document.getElementById('mq-mood-confirm')?.addEventListener('click', () => {
    closeModal();
    onSelect(picked);
  });
}

function buildGameLaunchUrl(game, recommendedDiff) {
  const url = new URL(game.entryUrl, window.location.href);
  if (recommendedDiff && ['pathkeeper', 'scene-shift', 'signal-search'].includes(game.slug)) {
    url.searchParams.set('difficulty', recommendedDiff);
  }
  return url.toString();
}

function categoryLabel(filterGroup) {
  const map = {
    all: 'catAll',
    memory: 'catMemory',
    reasoning: 'catReasoning',
    speech: 'catSpeech',
    wellbeing: 'catWellbeing',
    bridge: 'catBridge',
  };
  return t(map[filterGroup] || 'catAll', state.lang);
}

function updateActiveNav(view) {
  document.querySelectorAll('[data-nav]').forEach((link) => {
    const target = link.getAttribute('data-nav');
    const isActive =
      (view === 'dashboard' && target === 'dashboard') ||
      ((view === 'games' || view === 'game' || view === 'bridge') && target === 'games') ||
      (view === 'checkin' && target === 'checkin') ||
      (view === 'progress' && target === 'progress') ||
      (view === 'profile' && target === 'profile');
    link.classList.toggle('is-active', isActive);
  });
  document.body.classList.toggle('is-playing', view === 'game');
}

function renderGameCard(game, allSessions = null) {
  const summary = getGameSummary(game, allSessions);
  const metaHtml = game.hasScoring
    ? `
      <span>${esc(t('played', state.lang))}: <strong>${summary.sessionsPlayed}</strong></span>
      <span>${esc(t('best', state.lang))}: <strong>${summary.personalBest || '—'}</strong></span>
      ${summary.recommendedDifficulty ? `<span>${esc(t('recommendedDiff', state.lang))}: <strong>${esc(summary.recommendedDifficulty)}</strong></span>` : ''}
    `
    : `
      <span>${esc(t('played', state.lang))}: <strong>${summary.sessionsPlayed}</strong></span>
      <span><strong>${esc(t('unscored', state.lang))}</strong></span>
      <span>${esc(t('est', state.lang))}: <strong>${esc(game.estimatedMinutes)}</strong></span>
    `;

  return `
    <article class="mq-game-card" style="--accent:${esc(game.accentColor)};">
      <div class="mq-game-card-top">
        <div class="mq-game-icon" aria-hidden="true">${game.icon}</div>
        <span class="mq-pill mq-pill--accent" style="--accent:${esc(game.accentColor)};">
          ${esc(categoryLabel(game.filterGroup))}
        </span>
      </div>
      <div>
        <h3 class="mq-game-title">${esc(game.title)}</h3>
        <p class="mq-game-desc">${esc(game.shortDescription)}</p>
      </div>
      <div class="mq-game-tags">
        ${game.skills.map((skill) => `<span class="mq-pill">${esc(skill)}</span>`).join('')}
      </div>
      <div class="mq-game-meta">${metaHtml}</div>
      <div class="mq-game-card-actions">
        <a class="mq-btn mq-btn--primary mq-btn--sm" href="#/games/${esc(game.slug)}">${esc(t('playBtn', state.lang))} →</a>
        <button type="button" class="mq-btn mq-btn--sm" data-info-game="${esc(game.slug)}">${esc(t('infoBtn', state.lang))}</button>
      </div>
    </article>
  `;
}

function bindCardInstructions(container) {
  container.querySelectorAll('[data-info-game]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const game = getGameBySlug(btn.getAttribute('data-info-game'));
      if (game) openInstructionsModal(game);
    });
  });
}

function renderDashboard() {
  appFooter.hidden = false;
  appMain.className = 'mq-main mq-main--padded';
  const progress = getOverallProgress();
  const { dailyQuest, garden, streakInfo, pointsInfo } = progress;
  const questieMsg = dailyQuest.allDone
    ? t('questieDone', state.lang)
    : progress.totalSessions === 0
      ? t('questieGreeting0', state.lang)
      : progress.totalSessions < 4
        ? t('questieGreeting1', state.lang)
        : t('questieGreeting2', state.lang);

  const primaryHref = dailyQuest.nextStep
    ? `#/games/${esc(dailyQuest.nextStep.game.slug)}`
    : '#/games';

  appMain.innerHTML = `
    <div class="mq-container">
      <section class="mq-hero" aria-labelledby="mq-hero-title">
        <div>
          <span class="mq-hero-eyebrow">✦ ${esc(t('heroEyebrow', state.lang))}</span>
          <h1 id="mq-hero-title">${esc(t('heroTitle', state.lang))}</h1>
          <p class="mq-hero-lead">${esc(t('heroLead', state.lang))}</p>
          <div class="mq-hero-actions">
            <a class="mq-btn mq-btn--primary" href="${primaryHref}">
              ${dailyQuest.allDone ? esc(t('exploreAll12', state.lang)) : esc(t('playTodaysQuest', state.lang))} →
            </a>
            <a class="mq-btn" href="#/checkin">${esc(t('openCheckin', state.lang))}</a>
          </div>
        </div>
        <div class="mq-hero-stats" aria-label="Summary stats">
          <div class="mq-stat-tile">
            <div class="mq-stat-value">${streakInfo.days}d</div>
            <div class="mq-stat-label">${esc(t('streakLabel', state.lang))}${streakInfo.graceUsed ? ' · ★' : ''}</div>
          </div>
          <div class="mq-stat-tile">
            <div class="mq-stat-value">${progress.totalSessions}</div>
            <div class="mq-stat-label">${esc(t('sessionsLabel', state.lang))}</div>
          </div>
          <div class="mq-stat-tile">
            <div class="mq-stat-value">Lv.${pointsInfo.level}</div>
            <div class="mq-stat-label">${pointsInfo.totalPoints} ${esc(t('pointsLabel', state.lang))}</div>
          </div>
          <div class="mq-stat-tile">
            <div class="mq-stat-value">${dailyQuest.completedCount}/3</div>
            <div class="mq-stat-label">${esc(t('questTitle', state.lang).split(' ')[0])}</div>
          </div>
        </div>
      </section>

      ${dailyQuest.allDone
        ? `<section class="mq-done-banner" role="status">
            <div style="font-size:2.4rem;" aria-hidden="true">🌼</div>
            <h2 style="margin-top:6px;">${esc(t('questDoneTitle', state.lang))}</h2>
            <p class="mq-muted" style="margin:6px auto 14px;max-width:48ch;">${esc(t('questDoneBody', state.lang))}</p>
            <a class="mq-btn mq-btn--sm" href="#/progress">${esc(t('navProgress', state.lang))} →</a>
          </section>`
        : `<section class="mq-quest-card" aria-labelledby="mq-quest-heading">
            <h2 id="mq-quest-heading">${esc(t('questTitle', state.lang))}</h2>
            <p class="mq-muted" style="margin-top:4px;font-size:0.9rem;">${esc(t('questSub', state.lang))} · ${esc(t('streakGraceNote', state.lang))}</p>
            <div class="mq-quest-steps">
              ${dailyQuest.steps.map((s) => {
                const roleLabel = s.role === 'focus' ? t('questStepFocus', state.lang) : s.role === 'think' ? t('questStepThink', state.lang) : t('questStepCalm', state.lang);
                return `
                  <div class="mq-quest-step ${s.done ? 'is-done' : ''}">
                    <span class="mq-quest-role">${esc(roleLabel)}</span>
                    <strong>${s.game.icon} ${esc(s.game.title)}</strong>
                    <a class="mq-btn ${s.done ? '' : 'mq-btn--primary'} mq-btn--sm" href="#/games/${esc(s.game.slug)}">
                      ${s.done ? `✓ ${esc(t('questDone', state.lang))}` : `${esc(t('questStart', state.lang))} →`}
                    </a>
                  </div>
                `;
              }).join('')}
            </div>
          </section>`
      }

      <section class="mq-companion-row">
        <div class="mq-panel">
          <h2 style="font-size:1.2rem;">${esc(t('gardenTitle', state.lang))}</h2>
          <p class="mq-muted" style="font-size:0.86rem;margin-top:4px;">${esc(t(`gardenStage${garden.stage}`, state.lang))}</p>
          ${renderGardenSvg(garden.stage)}
        </div>
        <div class="mq-panel">
          <div class="mq-questie-wrap">
            ${renderQuestieSvg(garden.unlocks, dailyQuest.allDone)}
            <div>
              <h2 style="font-size:1.2rem;">${esc(t('questieTitle', state.lang))}</h2>
              <p class="mq-muted" style="font-size:0.9rem;margin-top:4px;">${esc(questieMsg)}</p>
            </div>
          </div>
          <div class="mq-unlock-row" aria-label="${esc(t('questieLooks', state.lang))}">
            ${garden.unlocks.map((u) => `<span class="mq-unlock-chip ${u.unlocked ? 'is-unlocked' : ''}">${u.icon} ${esc(u.label)}</span>`).join('')}
          </div>
        </div>
      </section>

      <div class="mq-section-head">
        <div>
          <h2>${esc(t('catAll', state.lang))}</h2>
        </div>
        <a class="mq-btn mq-btn--sm" href="#/games">${esc(t('exploreAll12', state.lang))} →</a>
      </div>
      <div class="mq-games-grid mq-games-grid--3">
        ${MINDQUEST_GAMES.slice(0, 6).map((g) => renderGameCard(g)).join('')}
      </div>
    </div>
  `;

  bindCardInstructions(appMain);
}

function renderGamesLibrary() {
  appFooter.hidden = false;
  appMain.className = 'mq-main mq-main--padded';

  const query = state.search.trim().toLowerCase();
  const visible = MINDQUEST_GAMES.filter((g) => {
    const matchGroup = state.filter === 'all' || g.filterGroup === state.filter;
    const matchSearch =
      !query ||
      g.title.toLowerCase().includes(query) ||
      g.shortDescription.toLowerCase().includes(query) ||
      g.skills.some((s) => s.toLowerCase().includes(query));
    return matchGroup && matchSearch;
  });

  appMain.innerHTML = `
    <div class="mq-container">
      <div class="mq-section-head">
        <div>
          <h1 style="font-size:1.85rem;">${esc(t('navGames', state.lang))}</h1>
          <p class="mq-section-sub">${esc(t('heroLead', state.lang))}</p>
        </div>
      </div>

      <div class="mq-search-row">
        <div class="mq-filter-bar" role="tablist" aria-label="Filter games by category">
          ${FILTER_GROUPS.map(
            (group) => `
              <button type="button" role="tab" aria-selected="${state.filter === group.id}"
                class="mq-filter-chip ${state.filter === group.id ? 'is-active' : ''}" data-filter="${group.id}">
                ${esc(categoryLabel(group.id))}
              </button>`
          ).join('')}
        </div>
        <input type="search" id="mq-games-search" class="mq-search-input"
          placeholder="${esc(t('searchPlaceholder', state.lang))}" value="${esc(state.search)}"
          aria-label="${esc(t('searchPlaceholder', state.lang))}" />
      </div>

      ${visible.length
        ? `<div class="mq-games-grid mq-games-grid--3">${visible.map((g) => renderGameCard(g)).join('')}</div>`
        : `<div class="mq-panel mq-empty-state">${esc(t('noGamesMatch', state.lang))}</div>`
      }
    </div>
  `;

  bindCardInstructions(appMain);
  appMain.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.getAttribute('data-filter') || 'all';
      renderGamesLibrary();
    });
  });
  const searchInput = document.getElementById('mq-games-search');
  searchInput?.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderGamesLibrary();
    const ref = document.getElementById('mq-games-search');
    if (ref) {
      ref.focus();
      ref.setSelectionRange(ref.value.length, ref.value.length);
    }
  });
}

function renderPlayer(game) {
  appFooter.hidden = true;
  appMain.className = 'mq-main';
  state.activeGame = game;
  state.pendingMoodBefore = null;

  const summary = getGameSummary(game);
  const launchUrl = buildGameLaunchUrl(game, summary.recommendedDifficulty);

  appMain.innerHTML = `
    <section class="mq-player-view" aria-label="${esc(game.title)} player">
      <div class="mq-player-toolbar">
        <div class="mq-player-info">
          <a class="mq-btn mq-btn--sm" href="#/games">${esc(t('backToGames', state.lang))}</a>
          <span class="mq-player-title">${esc(game.title)}</span>
          ${game.hasScoring && summary.personalBest > 0
            ? `<span class="mq-badge-cta">🏆 ${esc(t('beatYourBest', state.lang))}: ${summary.personalBest}</span>`
            : `<span class="mq-pill">${esc(game.hasScoring ? t('scored', state.lang) : t('unscored', state.lang))}</span>`}
        </div>
        <div class="mq-player-actions">
          <button type="button" class="mq-btn mq-btn--sm" id="mq-player-instructions">${esc(t('instructions', state.lang))}</button>
          <button type="button" class="mq-btn mq-btn--sm" id="mq-player-restart">↻ ${esc(t('restart', state.lang))}</button>
          <button type="button" class="mq-help-btn" id="mq-player-help" aria-label="${esc(t('getHelp', state.lang))}">🆘</button>
        </div>
      </div>

      <div class="mq-player-frame-wrap" id="mq-player-wrap">
        <div class="mq-player-loading" id="mq-player-loading">
          <div style="text-align:center;">
            <div class="mq-spinner" aria-hidden="true"></div>
            <div>${esc(game.title)}…</div>
          </div>
        </div>
        <iframe id="mq-player-iframe" class="mq-player-iframe"
          src="${esc(launchUrl)}" title="${esc(game.title)}" allow="fullscreen; microphone"></iframe>
      </div>
    </section>
  `;

  const iframe = document.getElementById('mq-player-iframe');
  const loading = document.getElementById('mq-player-loading');
  state.activeIframe = iframe;

  iframe?.addEventListener('load', () => loading?.classList.add('is-hidden'));
  document.getElementById('mq-player-instructions')?.addEventListener('click', () => openInstructionsModal(game));
  document.getElementById('mq-player-help')?.addEventListener('click', openHelpModal);
  document.getElementById('mq-player-restart')?.addEventListener('click', () => {
    loading?.classList.remove('is-hidden');
    if (iframe) iframe.src = launchUrl;
  });

  // Optional 1-5 mood check-in before calming tools (zero score, fully skippable)
  if (CALMING_SLUGS.has(game.slug)) {
    openMoodModal({
      mode: 'before',
      game,
      onSelect: (val) => {
        state.pendingMoodBefore = val;
      },
    });
  }
}

async function ensureProviderLoaded() {
  if (state.providerLoaded) return;
  state.providerLoaded = true;
  if (window.location.protocol === 'file:') {
    state.providerInfo = { aiEnabled: false, provider: 'none', providerLabel: 'On-device only' };
    return;
  }
  try {
    const res = await fetch('/api/config', { cache: 'no-store' });
    if (res.ok) {
      state.providerInfo = await res.json();
    }
  } catch {
    state.providerInfo = { aiEnabled: false, provider: 'none', providerLabel: 'On-device only' };
  }
}

async function renderCheckin() {
  appFooter.hidden = false;
  appMain.className = 'mq-main mq-main--padded';
  await ensureProviderLoaded();

  const p = state.providerInfo;
  const canUseCloud = Boolean(p.aiEnabled && state.checkinAge18 && state.checkinConsent);
  const res = state.checkinResult;

  appMain.innerHTML = `
    <div class="mq-container" style="max-width:780px;">
      <div class="mq-section-head">
        <div>
          <h1 style="font-size:1.85rem;">${esc(t('checkinTitle', state.lang))}</h1>
          <p class="mq-section-sub">${esc(t('checkinSub', state.lang))}</p>
        </div>
      </div>

      <section class="mq-panel">
        <label for="mq-checkin-text" class="mq-sr-only">${esc(t('checkinPlaceholder', state.lang))}</label>
        <textarea id="mq-checkin-text" class="mq-textarea" maxlength="5000"
          placeholder="${esc(t('checkinPlaceholder', state.lang))}">${esc(state.checkinDraft)}</textarea>

        <div class="mq-consent-box">
          ${p.aiEnabled
            ? `<p style="font-size:0.86rem;color:var(--mq-text-secondary);"><strong>Active AI provider:</strong> ${esc(p.providerLabel)}</p>
               <label class="mq-consent-check">
                 <input type="checkbox" id="mq-age-check" ${state.checkinAge18 ? 'checked' : ''} />
                 <span>${esc(t('age18Label', state.lang))}</span>
               </label>
               <label class="mq-consent-check">
                 <input type="checkbox" id="mq-consent-check" ${state.checkinConsent ? 'checked' : ''} />
                 <span>${esc(t('consentLabelPrefix', state.lang))}<strong>${esc(p.providerLabel)}</strong>${esc(t('consentLabelSuffix', state.lang))}</span>
               </label>`
            : `<p class="mq-muted" style="font-size:0.88rem;">${esc(t('providerOffline', state.lang))}</p>`
          }
          <p class="mq-muted" style="font-size:0.84rem;">${esc(t('offlinePathNote', state.lang))}</p>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="mq-btn mq-btn--primary" id="mq-btn-offline" ${state.checkinBusy ? 'disabled' : ''}>
            ${esc(t('analyzeOfflineBtn', state.lang))}
          </button>
          ${p.aiEnabled
            ? `<button type="button" class="mq-btn mq-btn--violet" id="mq-btn-cloud" ${!canUseCloud || state.checkinBusy ? 'disabled' : ''}>
                ${state.checkinBusy ? '…' : esc(t('analyzeCloudBtn', state.lang))} (${esc(p.providerLabel)})
              </button>`
            : ''
          }
        </div>
        ${state.checkinError ? `<p style="color:var(--mq-rose);margin-top:10px;font-size:0.9rem;">${esc(state.checkinError)}</p>` : ''}
      </section>

      ${state.checkinCrisis
        ? `<section class="mq-crisis-box" role="alert">
            <h2>${esc(t('crisisDetectedTitle', state.lang))}</h2>
            <p style="margin-top:8px;">${esc(t('crisisDetectedBody', state.lang))}</p>
            <div class="mq-helpline-row">
              ${HELPLINES.map((h) => `<a class="mq-call-btn" href="tel:${esc(h.number)}">📞 ${esc(h.label)}</a>`).join('')}
            </div>
          </section>`
        : ''
      }

      ${res && !state.checkinCrisis
        ? `<section class="mq-panel" style="margin-top:18px;">
            <p class="mq-muted" style="font-size:0.84rem;margin-bottom:8px;">${esc(res.cause || '')}</p>
            ${res.emotions?.length
              ? `<div style="margin-bottom:10px;"><strong>${esc(t('feelingsLabel', state.lang))}:</strong>
                  <div class="mq-game-tags" style="margin-top:6px;">${res.emotions.map((em) => `<span class="mq-pill">${esc(em)}</span>`).join('')}</div>
                </div>`
              : ''
            }
            <div class="mq-buckets">
              <div class="mq-bucket mq-bucket--control">
                <h3>${esc(t('controlTitle', state.lang))}</h3>
                <ul>${(res.control || []).map((x) => `<li>${esc(x.text)}</li>`).join('')}</ul>
              </div>
              <div class="mq-bucket mq-bucket--outside">
                <h3>${esc(t('outsideTitle', state.lang))}</h3>
                <ul>${(res.outside || []).map((x) => `<li>${esc(x.text)}</li>`).join('')}</ul>
              </div>
            </div>
            ${res.actions?.[0]
              ? `<div style="margin-top:14px;padding:12px;border-radius:12px;background:rgba(47,158,143,0.14);">
                  <strong>${esc(t('nextStepTitle', state.lang))}:</strong>
                  <p style="margin-top:4px;">${esc(res.actions[0])}</p>
                </div>`
              : ''
            }
            <div style="margin-top:14px;">
              <button type="button" class="mq-btn mq-btn--primary mq-btn--sm" id="mq-save-checkin">${esc(t('saveEntryBtn', state.lang))}</button>
            </div>
          </section>`
        : ''
      }
    </div>
  `;

  document.getElementById('mq-checkin-text')?.addEventListener('input', (e) => {
    state.checkinDraft = e.target.value;
  });
  document.getElementById('mq-age-check')?.addEventListener('change', (e) => {
    state.checkinAge18 = e.target.checked;
    renderCheckin();
  });
  document.getElementById('mq-consent-check')?.addEventListener('change', (e) => {
    state.checkinConsent = e.target.checked;
    renderCheckin();
  });

  document.getElementById('mq-btn-offline')?.addEventListener('click', () => {
    state.checkinError = '';
    const text = state.checkinDraft.trim();
    if (!text) return;
    if (detectCrisisText(text)) {
      state.checkinCrisis = true;
      state.checkinResult = null;
      return renderCheckin();
    }
    state.checkinCrisis = false;
    state.checkinResult = analyzeOfflineBrainDump(text, state.lang);
    renderCheckin();
  });

  document.getElementById('mq-btn-cloud')?.addEventListener('click', async () => {
    if (!canUseCloud) return;
    state.checkinError = '';
    const text = state.checkinDraft.trim();
    if (!text) return;
    // Crisis check runs locally BEFORE any network request!
    if (detectCrisisText(text)) {
      state.checkinCrisis = true;
      state.checkinResult = null;
      return renderCheckin();
    }
    state.checkinBusy = true;
    renderCheckin();
    try {
      const r = await fetch('/api/understand', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal: AbortSignal.timeout(45_000),
        body: JSON.stringify({
          text,
          lang: state.lang,
          age18Confirmed: true,
          consent: true,
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        state.checkinError = j.message || 'Cloud AI unavailable. You can use the offline check-in.';
        state.checkinBusy = false;
        return renderCheckin();
      }
      if (j.urgent) {
        state.checkinCrisis = true;
        state.checkinResult = null;
      } else {
        state.checkinCrisis = false;
        state.checkinResult = j;
      }
    } catch {
      state.checkinError = 'Could not reach the AI service. Use the offline check-in on this device.';
    }
    state.checkinBusy = false;
    renderCheckin();
  });

  document.getElementById('mq-save-checkin')?.addEventListener('click', () => {
    if (!state.checkinResult) return;
    saveCheckinEntry({
      emotions: state.checkinResult.emotions || [],
      action: state.checkinResult.actions?.[0] || '',
      offline: Boolean(state.checkinResult.offline),
    });
    showToast(t('entrySaved', state.lang));
  });
}

function renderProgress() {
  appFooter.hidden = false;
  appMain.className = 'mq-main mq-main--padded';
  const progress = getOverallProgress();
  const maxDay = Math.max(1, ...progress.last7Days.map((d) => d.count));

  appMain.innerHTML = `
    <div class="mq-container">
      <div class="mq-section-head">
        <div>
          <h1 style="font-size:1.85rem;">${esc(t('progressTitle', state.lang))}</h1>
          <p class="mq-section-sub">${esc(t('progressSub', state.lang))}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="mq-btn mq-btn--sm" id="mq-export-progress">↓ ${esc(t('exportJson', state.lang))}</button>
          <button type="button" class="mq-btn mq-btn--sm mq-btn--danger" id="mq-clear-progress">${esc(t('deleteAllData', state.lang))}</button>
        </div>
      </div>

      <section class="mq-stats-row">
        <div class="mq-stat-tile"><div class="mq-stat-value">${progress.totalSessions}</div><div class="mq-stat-label">${esc(t('sessionsLabel', state.lang))}</div></div>
        <div class="mq-stat-tile"><div class="mq-stat-value">${progress.uniqueGamesPlayed}/12</div><div class="mq-stat-label">${esc(t('catAll', state.lang))}</div></div>
        <div class="mq-stat-tile"><div class="mq-stat-value">${progress.streakInfo.days}d</div><div class="mq-stat-label">${esc(t('streakLabel', state.lang))}</div></div>
        <div class="mq-stat-tile"><div class="mq-stat-value">Lv.${progress.pointsInfo.level}</div><div class="mq-stat-label">${progress.pointsInfo.totalPoints} ${esc(t('pointsLabel', state.lang))}</div></div>
      </section>

      <section class="mq-panel" style="margin-bottom:24px;">
        <h2 style="font-size:1.25rem;">${esc(t('baselineTitle', state.lang))}</h2>
        <p class="mq-muted" style="font-size:0.88rem;margin:4px 0 12px;">${esc(t('baselineSub', state.lang))}</p>
        <div class="mq-table-wrap">
          <table class="mq-table">
            <thead>
              <tr>
                <th>${esc(t('baselineColSkill', state.lang))}</th>
                <th>${esc(t('baselineColFirst', state.lang))}</th>
                <th>${esc(t('baselineColNow', state.lang))}</th>
                <th>${esc(t('baselineColDelta', state.lang))}</th>
              </tr>
            </thead>
            <tbody>
              ${progress.comparisons.map((c) => `
                <tr>
                  <td><strong>${esc(t(c.labelKey, state.lang))}</strong></td>
                  <td>${c.enoughData ? `${c.baselineAvg}/100` : `<span class="mq-muted">${esc(t('notEnoughData', state.lang))}</span>`}</td>
                  <td>${c.enoughData ? `${c.recentAvg}/100` : `<span class="mq-muted">${esc(t('baselineNeedMore', state.lang))}</span>`}</td>
                  <td>${c.enoughData ? `<strong>${c.delta > 0 ? `+${c.delta}` : c.delta}</strong>` : '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <p class="mq-disclaimer">${esc(t('clinicalDisclaimer', state.lang))}</p>
      </section>

      <h2 style="font-size:1.25rem;margin-bottom:12px;">${esc(t('skillLevelsTitle', state.lang))}</h2>
      <section class="mq-skill-grid">
        ${progress.skillLevels.map((s) => `
          <div class="mq-panel" style="padding:16px;">
            <div style="font-size:1.35rem;" aria-hidden="true">${s.icon}</div>
            <strong style="display:block;margin-top:4px;">${esc(t(s.labelKey, state.lang))}</strong>
            <div class="mq-muted" style="font-size:0.82rem;margin:4px 0 8px;">Lv.${s.level} · ${s.count} session(s)</div>
            <div class="mq-progress-track"><div class="mq-progress-fill" style="width:${s.pct}%;"></div></div>
          </div>
        `).join('')}
      </section>

      <section class="mq-panel" style="margin-bottom:24px;">
        <h2 style="font-size:1.25rem;">${esc(t('moodTitle', state.lang))}</h2>
        <p class="mq-muted" style="font-size:0.88rem;margin:4px 0 12px;">${esc(t('moodSub', state.lang))}</p>
        ${progress.moodLogs.length
          ? `<div class="mq-table-wrap"><table class="mq-table"><thead><tr><th>Activity</th><th>${esc(t('moodBefore', state.lang))}</th><th>${esc(t('moodAfter', state.lang))}</th><th>Date</th></tr></thead><tbody>
              ${progress.moodLogs.slice(0, 10).map((m) => `
                <tr><td>${esc(getGameById(m.gameId)?.title || m.gameId)}</td><td>${m.before}/5</td><td>${m.after != null ? `${m.after}/5` : '—'}</td><td class="mq-muted">${esc(formatDate(m.timestamp))}</td></tr>
              `).join('')}
            </tbody></table></div>`
          : `<p class="mq-muted">${esc(t('notEnoughData', state.lang))}</p>`
        }
      </section>

      <section class="mq-companion-row">
        <div class="mq-panel">
          <h2 style="font-size:1.2rem;">${esc(t('gardenTitle', state.lang))}</h2>
          <p class="mq-muted" style="font-size:0.86rem;margin-top:4px;">${esc(t(`gardenStage${progress.garden.stage}`, state.lang))}</p>
          ${renderGardenSvg(progress.garden.stage)}
        </div>
        <div class="mq-panel">
          <h2 style="font-size:1.2rem;margin-bottom:10px;">Last 7 Days</h2>
          <div class="mq-days-grid" role="img" aria-label="Last 7 days sessions">
            ${progress.last7Days.map((d) => {
              const pct = d.count > 0 ? Math.max(18, Math.round((d.count / maxDay) * 85)) : 8;
              return `<div class="mq-day-col"><div class="mq-day-bar ${d.count === 0 ? 'is-empty' : ''}" style="height:${pct}%;"></div><span class="mq-day-label">${esc(d.label)}</span></div>`;
            }).join('')}
          </div>
        </div>
      </section>

      <h2 style="font-size:1.25rem;margin-bottom:12px;">${esc(t('badgesTitle', state.lang))}</h2>
      <section class="mq-badges-grid">
        ${progress.achievements.map((b) => `
          <div class="mq-badge-card ${b.unlocked ? 'is-unlocked' : ''}">
            <div class="mq-badge-icon" aria-hidden="true">${b.icon}</div>
            <div class="mq-badge-title">${esc(b.title)}</div>
            <div class="mq-badge-desc">${esc(b.desc)}</div>
          </div>
        `).join('')}
      </section>

      <h2 style="font-size:1.25rem;margin-bottom:12px;">${esc(t('recentTitle', state.lang))}</h2>
      <div class="mq-table-wrap">
        <table class="mq-table">
          <thead><tr><th>Activity</th><th>Summary</th><th>Score</th><th>Acc</th><th>Time</th><th>Date</th></tr></thead>
          <tbody>
            ${progress.recentSessions.length
              ? progress.recentSessions.map((s) => `
                <tr>
                  <td><strong>${esc(s.gameTitle)}</strong></td>
                  <td>${esc(s.detail)}</td>
                  <td>${s.score != null ? `${s.score}/100` : `<span class="mq-muted">${esc(t('unscored', state.lang))}</span>`}</td>
                  <td>${s.accuracy != null ? `${s.accuracy}%` : '—'}</td>
                  <td>${esc(formatDuration(s.completionTimeMs))}</td>
                  <td class="mq-muted">${esc(formatDate(s.timestamp))}</td>
                </tr>`).join('')
              : `<tr><td colspan="6" class="mq-empty-state">${esc(t('noSessionsYet', state.lang))}</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('mq-export-progress')?.addEventListener('click', () => {
    const blob = new Blob([exportProgressJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindquest-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(t('exportDone', state.lang));
  });

  document.getElementById('mq-clear-progress')?.addEventListener('click', () => {
    if (window.confirm(t('deleteConfirm', state.lang))) {
      clearGameProgress();
      showToast(t('dataDeleted', state.lang));
      renderProgress();
    }
  });
}

function renderProfile() {
  appFooter.hidden = false;
  appMain.className = 'mq-main mq-main--padded';
  const cfg = getSupabaseConfig();
  const auth = getStoredAuthSession();
  const configured = isSupabaseConfigured();
  const curSize = window.localStorage.getItem(TEXT_SIZE_KEY) || '100';
  const curStill = window.localStorage.getItem(STILL_KEY) === '1';
  const curMuted = window.localStorage.getItem(SOUND_KEY) === '1';

  appMain.innerHTML = `
    <div class="mq-container">
      <div class="mq-section-head">
        <div>
          <h1 style="font-size:1.85rem;">${esc(t('settingsTitle', state.lang))}</h1>
          <p class="mq-section-sub">${esc(t('settingsSub', state.lang))}</p>
        </div>
      </div>

      <div class="mq-two-col">
        <section class="mq-panel">
          <h2 style="font-size:1.2rem;margin-bottom:12px;">Accessibility &amp; Language</h2>
          <div class="mq-field">
            <label for="mq-set-lang">${esc(t('languageLabel', state.lang))}</label>
            <select id="mq-set-lang" class="mq-select">
              <option value="en" ${state.lang === 'en' ? 'selected' : ''}>English</option>
              <option value="hi" ${state.lang === 'hi' ? 'selected' : ''}>हिंदी (Hindi)</option>
              <option value="mr" ${state.lang === 'mr' ? 'selected' : ''}>मराठी (Marathi)</option>
            </select>
          </div>
          <div class="mq-field">
            <label for="mq-set-size">${esc(t('textSizeLabel', state.lang))}</label>
            <select id="mq-set-size" class="mq-select">
              <option value="100" ${curSize === '100' ? 'selected' : ''}>100%</option>
              <option value="115" ${curSize === '115' ? 'selected' : ''}>115%</option>
              <option value="130" ${curSize === '130' ? 'selected' : ''}>130%</option>
            </select>
          </div>
          <label class="mq-consent-check" style="margin-bottom:10px;">
            <input type="checkbox" id="mq-set-still" ${curStill ? 'checked' : ''} />
            <span>${esc(t('motionLabel', state.lang))}</span>
          </label>
          <label class="mq-consent-check" style="margin-bottom:14px;">
            <input type="checkbox" id="mq-set-mute" ${curMuted ? 'checked' : ''} />
            <span>${esc(t('soundLabel', state.lang))} (${curMuted ? esc(t('soundOff', state.lang)) : esc(t('soundOn', state.lang))})</span>
          </label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="mq-btn mq-btn--sm" id="mq-set-why">${esc(t('whyLink', state.lang))}</button>
            <button type="button" class="mq-btn mq-btn--sm mq-btn--danger" id="mq-set-delete">${esc(t('deleteAllData', state.lang))}</button>
          </div>
        </section>

        <section class="mq-panel">
          <h2 style="font-size:1.2rem;margin-bottom:8px;">Optional Cloud Sync (Supabase)</h2>
          <p class="mq-muted" style="font-size:0.86rem;margin-bottom:12px;">
            ${auth ? `Signed in as ${esc(auth.user.email)}` : 'All 12 games work fully offline in Local Mode.'}
          </p>
          ${auth
            ? `<button type="button" class="mq-btn mq-btn--danger" id="mq-auth-logout">Log Out</button>`
            : `<form id="mq-sb-form">
                <div class="mq-field"><label for="mq-sb-url">Project URL</label><input id="mq-sb-url" type="url" value="${esc(cfg?.url || '')}" placeholder="https://your-project.supabase.co" /></div>
                <div class="mq-field"><label for="mq-sb-key">Public Anon Key</label><input id="mq-sb-key" type="text" value="${esc(cfg?.anonKey || '')}" placeholder="anon key only" /></div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="submit" class="mq-btn mq-btn--violet mq-btn--sm">Save</button>
                  ${configured ? `<button type="button" class="mq-btn mq-btn--sm" id="mq-sb-clear">Disconnect</button>` : ''}
                </div>
              </form>`
          }
          ${configured && !auth
            ? `<form id="mq-auth-form" style="margin-top:16px;padding-top:16px;border-top:1px solid var(--mq-border);">
                <div class="mq-field"><label for="mq-auth-email">Email</label><input id="mq-auth-email" type="email" required /></div>
                <div class="mq-field"><label for="mq-auth-password">Password</label><input id="mq-auth-password" type="password" required minlength="6" /></div>
                <button type="submit" class="mq-btn mq-btn--primary mq-btn--sm">${state.authMode === 'signup' ? 'Sign Up' : 'Log In'}</button>
                <button type="button" class="mq-btn mq-btn--sm" id="mq-auth-toggle">${state.authMode === 'signup' ? 'Log In instead' : 'Create account'}</button>
              </form>`
            : ''
          }
        </section>
      </div>
    </div>
  `;

  document.getElementById('mq-set-lang')?.addEventListener('change', (e) => {
    state.lang = e.target.value;
    setLang(state.lang);
    applyA11yPrefs();
    syncChromeText();
    renderProfile();
  });
  document.getElementById('mq-set-size')?.addEventListener('change', (e) => {
    window.localStorage.setItem(TEXT_SIZE_KEY, e.target.value);
    applyA11yPrefs();
  });
  document.getElementById('mq-set-still')?.addEventListener('change', (e) => {
    window.localStorage.setItem(STILL_KEY, e.target.checked ? '1' : '0');
    applyA11yPrefs();
  });
  document.getElementById('mq-set-mute')?.addEventListener('change', (e) => {
    window.localStorage.setItem(SOUND_KEY, e.target.checked ? '1' : '0');
    renderProfile();
  });
  document.getElementById('mq-set-why')?.addEventListener('click', openWhyModal);
  document.getElementById('mq-set-delete')?.addEventListener('click', () => {
    if (window.confirm(t('deleteConfirm', state.lang))) {
      clearGameProgress();
      showToast(t('dataDeleted', state.lang));
      renderProfile();
    }
  });
  document.getElementById('mq-sb-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      saveSupabaseConfig(document.getElementById('mq-sb-url')?.value, document.getElementById('mq-sb-key')?.value);
      showToast('Saved');
      renderProfile();
    } catch (err) {
      showToast(err.message);
    }
  });
  document.getElementById('mq-sb-clear')?.addEventListener('click', () => {
    saveSupabaseConfig('', '');
    renderProfile();
  });
  document.getElementById('mq-auth-toggle')?.addEventListener('click', () => {
    state.authMode = state.authMode === 'signup' ? 'login' : 'signup';
    renderProfile();
  });
  document.getElementById('mq-auth-logout')?.addEventListener('click', async () => {
    await signOut();
    renderProfile();
  });
  document.getElementById('mq-auth-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const email = document.getElementById('mq-auth-email')?.value?.trim();
      const password = document.getElementById('mq-auth-password')?.value;
      if (state.authMode === 'signup') await signUp({ email, password });
      else await signIn({ email, password });
      renderProfile();
    } catch (err) {
      showToast(err.message || 'Auth failed');
    }
  });
}

function handleRoute(route) {
  state.activeRoute = route;
  state.activeGame = null;
  state.activeIframe = null;
  updateActiveNav(route.view);

  switch (route.view) {
    case 'games':
      renderGamesLibrary();
      break;
    case 'checkin':
      renderCheckin();
      break;
    case 'progress':
      renderProgress();
      break;
    case 'profile':
      renderProfile();
      break;
    case 'bridge':
      navigate('#/games/real-life-mode');
      break;
    case 'game': {
      const game = getGameBySlug(route.slug);
      if (game) renderPlayer(game);
      else navigate('#/games');
      break;
    }
    default:
      renderDashboard();
  }
}

// Strict, honest postMessage completion listener
window.addEventListener('message', async (event) => {
  if (!state.activeGame || !state.activeIframe) return;
  const check = validateCompletionMessage({
    origin: event.origin,
    expectedOrigin: window.location.origin,
    source: event.source,
    expectedSource: state.activeIframe.contentWindow,
    data: event.data,
    expectedGame: state.activeGame,
    seenRoundIds: getSeenRoundIds(),
    allowedGamesById: GAMES_BY_ID,
  });

  if (!check.ok) return;
  const res = recordVerifiedRound(check.entry);
  if (!res.recorded) return;

  if (check.entry.hasScoring) {
    const prevBest = getGameSummary(state.activeGame).personalBest;
    const beatBest = check.entry.score >= prevBest && prevBest > 0;
    showToast(
      beatBest
        ? `🏆 ${t('newBestBanner', state.lang)} ${check.entry.score}/100 · +${check.entry.pointsEarned} pts`
        : `✓ ${check.entry.gameTitle}: ${check.entry.score}/100 · +${check.entry.pointsEarned} pts`
    );
  } else {
    showToast(`✓ ${check.entry.gameTitle} — ${t('questDone', state.lang)}`);
    if (CALMING_SLUGS.has(state.activeGame.slug)) {
      const finishedGame = state.activeGame;
      const beforeVal = state.pendingMoodBefore;
      openMoodModal({
        mode: 'after',
        game: finishedGame,
        onSelect: (afterVal) => {
          if (beforeVal != null || afterVal != null) {
            saveMoodLog({
              gameId: finishedGame.gameId,
              before: beforeVal ?? afterVal,
              after: afterVal,
            });
            showToast(t('moodSaved', state.lang));
          }
          state.pendingMoodBefore = null;
        },
      });
    }
  }

  try {
    await syncSessionToCloud({
      id: check.entry.roundId,
      gameId: check.entry.gameId,
      gameTitle: check.entry.gameTitle,
      category: check.entry.category,
      difficulty: check.entry.difficulty,
      score: check.entry.score,
      accuracy: check.entry.accuracy,
      pointsEarned: check.entry.pointsEarned,
      completionTimeMs: check.entry.completionTimeMs,
      detail: check.entry.detail,
      timestamp: check.entry.completedAt,
    });
  } catch {
    // Cloud sync is best-effort; local honest record is already saved
  }
});

// Global UI bindings
themeToggleBtn?.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  window.localStorage.setItem(THEME_KEY, cur === 'light' ? 'dark' : 'light');
  applyA11yPrefs();
});
langSelect?.addEventListener('change', (e) => {
  state.lang = e.target.value;
  setLang(state.lang);
  applyA11yPrefs();
  syncChromeText();
  handleRoute(state.activeRoute);
});
document.getElementById('mq-help-trigger')?.addEventListener('click', openHelpModal);
document.getElementById('mq-mnav-help')?.addEventListener('click', openHelpModal);
document.getElementById('mq-why-link')?.addEventListener('click', openWhyModal);
modalCloseBtn?.addEventListener('click', closeModal);
modalBackdrop?.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modalBackdrop.hidden) closeModal();
});

applyA11yPrefs();
syncChromeText();
startRouter(handleRoute);
