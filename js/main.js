/**
 * MindQuest — Central Platform Controller (ALL 12 Games + Companion + Supabase)
 */

import {
  MINDQUEST_GAMES,
  COMPANION_APP,
  FILTER_GROUPS,
  getGameBySlug,
} from './game-registry.js';
import {
  getOverallProgress,
  getGameSummary,
  getRealLifeHistory,
  formatDuration,
  formatDate,
  exportProgressJson,
  clearGameProgress,
} from './progress.js';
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

const state = {
  filter: 'all',
  search: '',
  authMode: 'login',
  activeRoute: { view: 'dashboard' },
};

const appMain = document.getElementById('mq-main');
const appFooter = document.getElementById('mq-footer');
const modalBackdrop = document.getElementById('mq-modal-backdrop');
const modalTitle = document.getElementById('mq-modal-title');
const modalSubtitle = document.getElementById('mq-modal-subtitle');
const modalBody = document.getElementById('mq-modal-body');
const modalCloseBtn = document.getElementById('mq-modal-close');
const modalDoneBtn = document.getElementById('mq-modal-done');
const toastEl = document.getElementById('mq-toast');
const themeToggleBtn = document.getElementById('mq-theme-toggle');

let toastTimer = null;

function escapeHtml(value) {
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
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2800);
}

function initTheme() {
  let saved = null;
  try {
    saved = window.localStorage.getItem(THEME_KEY);
  } catch {
    saved = null;
  }
  applyTheme(saved === 'light' ? 'light' : 'dark');

  themeToggleBtn?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage errors
    }
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  if (themeToggleBtn) {
    themeToggleBtn.textContent = theme === 'light' ? '🌙' : '☀️';
    themeToggleBtn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    themeToggleBtn.title = theme === 'light' ? 'Dark theme' : 'Light theme';
  }
}

function openInstructionsModal(item) {
  modalTitle.textContent = item.title;
  modalSubtitle.textContent = item.category || 'MindQuest Platform';
  const steps = Array.isArray(item.instructions) ? item.instructions : [];
  const tags = Array.isArray(item.skills) && item.skills.length
    ? `<div class="mq-game-tags">${item.skills.map((s) => `<span class="mq-pill">${escapeHtml(s)}</span>`).join('')}</div>`
    : '';

  modalBody.innerHTML = `
    <p>${escapeHtml(item.shortDescription)}</p>
    ${tags}
    <div>
      <strong style="display:block;margin-bottom:8px;color:var(--mq-text);">How to play</strong>
      <ul>${steps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ul>
    </div>
  `;
  modalBackdrop.hidden = false;
  modalCloseBtn?.focus();
}

function closeModal() {
  modalBackdrop.hidden = true;
}

function updateActiveNav(view) {
  document.querySelectorAll('[data-nav]').forEach((link) => {
    const target = link.getAttribute('data-nav');
    const isActive =
      (view === 'dashboard' && target === 'dashboard') ||
      ((view === 'games' || view === 'game') && target === 'games') ||
      (view === 'bridge' && target === 'bridge') ||
      (view === 'progress' && target === 'progress') ||
      (view === 'companion' && target === 'companion') ||
      (view === 'profile' && target === 'profile');
    link.classList.toggle('is-active', isActive);
  });
}

function renderGameCard(game) {
  const summary = getGameSummary(game);
  const metaHtml = game.hasScoring
    ? `
      <span>Played: <strong>${summary.sessionsPlayed}</strong></span>
      <span>Best: <strong>${summary.personalBest || '—'}</strong></span>
      ${summary.averageAccuracy != null ? `<span>Acc: <strong>${summary.averageAccuracy}%</strong></span>` : ''}
      <span>Est: <strong>${escapeHtml(game.estimatedMinutes)}</strong></span>
    `
    : `
      <span>Completed: <strong>${summary.sessionsPlayed}</strong></span>
      <span>Mode: <strong>Unscored</strong></span>
      <span>Est: <strong>${escapeHtml(game.estimatedMinutes)}</strong></span>
    `;

  return `
    <article class="mq-game-card" style="--accent:${escapeHtml(game.accentColor)};">
      <div class="mq-game-card-top">
        <div class="mq-game-icon" aria-hidden="true">${game.icon}</div>
        <span class="mq-pill mq-pill--accent" style="--accent:${escapeHtml(game.accentColor)};">
          ${escapeHtml(game.category)}
        </span>
      </div>

      <div>
        <h3 class="mq-game-title">${escapeHtml(game.title)}</h3>
        <p class="mq-game-desc">${escapeHtml(game.shortDescription)}</p>
      </div>

      <div class="mq-game-tags">
        ${game.skills.map((skill) => `<span class="mq-pill">${escapeHtml(skill)}</span>`).join('')}
      </div>

      <div class="mq-game-meta">${metaHtml}</div>

      <div class="mq-game-card-actions">
        <a class="mq-btn mq-btn--primary mq-btn--sm" href="#/games/${escapeHtml(game.slug)}">Play →</a>
        <button type="button" class="mq-btn mq-btn--sm" data-info-game="${escapeHtml(game.slug)}">Instructions</button>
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
  const auth = getStoredAuthSession();
  const greetingName = auth?.user?.user_metadata?.display_name || auth?.user?.email?.split('@')[0] || null;
  const maxDayCount = Math.max(1, ...progress.last7Days.map((d) => d.count));

  const featuredCategories = [
    { id: 'memory', title: 'Memory & Attention', sub: 'Spatial recall, visual observation, and selective focus.' },
    { id: 'reasoning', title: 'Reasoning & Maths', sub: 'Deduction mysteries, applied arithmetic, and logic circuits.' },
    { id: 'wellbeing', title: 'Emotional Regulation', sub: 'Gentle breathing, creative expression, and grounding tools.' },
  ];

  appMain.innerHTML = `
    <div class="mq-container">
      <section class="mq-hero" aria-labelledby="mq-hero-title">
        <div>
          <span class="mq-hero-eyebrow">✦ MindQuest Platform${greetingName ? ` · Welcome, ${escapeHtml(greetingName)}` : ''}</span>
          <h1 id="mq-hero-title">Think Better. Feel Better. Respond Better.</h1>
          <p class="mq-hero-lead">
            Explore all <strong>${progress.totalGamesAvailable}</strong> interactive MindQuest games,
            everyday reflection scenarios in the Mind-to-Life Bridge, and your Wellness Companion—all in one place.
          </p>
          <div class="mq-hero-actions">
            <a class="mq-btn mq-btn--primary" href="#/games">Explore All 12 Games</a>
            <a class="mq-btn mq-btn--violet" href="#/bridge">Mind-to-Life Bridge</a>
            <a class="mq-btn" href="#/companion">Wellness Companion</a>
          </div>
        </div>

        <div class="mq-hero-stats" aria-label="Your summary">
          <div class="mq-stat-tile">
            <div class="mq-stat-value">${progress.totalGamesAvailable}</div>
            <div class="mq-stat-label">Activities Ready</div>
          </div>
          <div class="mq-stat-tile">
            <div class="mq-stat-value">${progress.totalSessions}</div>
            <div class="mq-stat-label">Sessions Played</div>
          </div>
          <div class="mq-stat-tile">
            <div class="mq-stat-value">${progress.streak ? `${progress.streak}d` : '0d'}</div>
            <div class="mq-stat-label">Current Streak</div>
          </div>
          <div class="mq-stat-tile">
            <div class="mq-stat-value">Lv.${progress.pointsInfo.level}</div>
            <div class="mq-stat-label">${progress.pointsInfo.totalPoints} pts</div>
          </div>
        </div>
      </section>

      <section class="mq-level-bar-wrap" aria-label="MindQuest level progress">
        <div class="mq-level-bar-head">
          <strong>Level ${progress.pointsInfo.level} · ${progress.pointsInfo.totalPoints} MindQuest Points</strong>
          <span class="mq-muted" style="font-size:0.84rem;">${progress.pointsInfo.currentInLevel} / ${progress.pointsInfo.nextAt} pts to Level ${progress.pointsInfo.level + 1}</span>
        </div>
        <div class="mq-progress-track">
          <div class="mq-progress-fill" style="width:${progress.pointsInfo.pct}%;"></div>
        </div>
      </section>

      ${featuredCategories.map((cat) => {
        const items = MINDQUEST_GAMES.filter((g) => g.filterGroup === cat.id);
        return `
          <section style="margin-bottom:32px;">
            <div class="mq-section-head">
              <div>
                <h2>${escapeHtml(cat.title)}</h2>
                <p class="mq-section-sub">${escapeHtml(cat.sub)}</p>
              </div>
              <a class="mq-btn mq-btn--sm" href="#/games" data-jump-filter="${cat.id}">View category →</a>
            </div>
            <div class="mq-games-grid mq-games-grid--3">
              ${items.map(renderGameCard).join('')}
            </div>
          </section>
        `;
      }).join('')}

      <section style="margin-bottom:32px;">
        <div class="mq-section-head">
          <div>
            <h2>Last 7 Days Activity</h2>
            <p class="mq-section-sub">Real sessions logged across all integrated MindQuest activities.</p>
          </div>
          <a class="mq-btn mq-btn--sm" href="#/progress">Full Progress →</a>
        </div>
        <div class="mq-days-grid" role="img" aria-label="Bar chart of sessions over the last 7 days">
          ${progress.last7Days
            .map((d) => {
              const pct = d.count > 0 ? Math.max(18, Math.round((d.count / maxDayCount) * 85)) : 8;
              return `
                <div class="mq-day-col" title="${d.key}: ${d.count} session(s)">
                  <div class="mq-day-bar ${d.count === 0 ? 'is-empty' : ''}" style="height:${pct}%;"></div>
                  <span class="mq-day-label">${escapeHtml(d.label)}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>

      <section class="mq-companion-banner">
        <div>
          <h3>✨ MindQuest Wellness Companion &amp; Word Burst</h3>
          <p>
            Practice expressive fluency in English, Hindi, or Marathi with Word Burst, or open the original
            Wellness Companion for daily missions, mood journaling, streaks, and the optional AI emotional guide.
          </p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a class="mq-btn" href="#/games/word-burst">Play Word Burst</a>
          <a class="mq-btn mq-btn--violet" href="#/companion">Launch Companion →</a>
        </div>
      </section>
    </div>
  `;

  bindCardInstructions(appMain);
  appMain.querySelectorAll('[data-jump-filter]').forEach((el) => {
    el.addEventListener('click', () => {
      state.filter = el.getAttribute('data-jump-filter') || 'all';
    });
  });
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
      g.skills.some((s) => s.toLowerCase().includes(query)) ||
      g.category.toLowerCase().includes(query);
    return matchGroup && matchSearch;
  });

  appMain.innerHTML = `
    <div class="mq-container">
      <div class="mq-section-head">
        <div>
          <h1 style="font-size:1.95rem;">Games Library</h1>
          <p class="mq-section-sub">All ${MINDQUEST_GAMES.length} cognitive, reasoning, speech, emotional regulation, and reflection activities.</p>
        </div>
      </div>

      <div class="mq-search-row">
        <div class="mq-filter-bar" role="tablist" aria-label="Filter games by category">
          ${FILTER_GROUPS.map(
            (group) => `
            <button
              type="button"
              role="tab"
              aria-selected="${state.filter === group.id}"
              class="mq-filter-chip ${state.filter === group.id ? 'is-active' : ''}"
              data-filter="${group.id}"
            >${escapeHtml(group.label)}</button>`
          ).join('')}
        </div>
        <input
          type="search"
          id="mq-games-search"
          class="mq-search-input"
          placeholder="Search games or skills…"
          value="${escapeHtml(state.search)}"
          aria-label="Search games or skills"
        />
      </div>

      ${visible.length
        ? `<div class="mq-games-grid mq-games-grid--3">${visible.map(renderGameCard).join('')}</div>`
        : `<div class="mq-panel mq-empty-state">No games match "${escapeHtml(state.search)}". Try clearing your search filter.</div>`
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
    const refocused = document.getElementById('mq-games-search');
    if (refocused) {
      refocused.focus();
      refocused.setSelectionRange(refocused.value.length, refocused.value.length);
    }
  });
}

function renderBridge() {
  appFooter.hidden = false;
  appMain.className = 'mq-main mq-main--padded';

  const realLifeGame = getGameBySlug('real-life-mode');
  const history = getRealLifeHistory();

  const skillCounts = {};
  for (const s of history) {
    for (const tag of s.skillTags || []) {
      skillCounts[tag] = (skillCounts[tag] || 0) + 1;
    }
  }
  const topSkills = Object.entries(skillCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);

  appMain.innerHTML = `
    <div class="mq-container">
      <section class="mq-hero">
        <div>
          <span class="mq-hero-eyebrow">🌱 Mind-to-Life Bridge</span>
          <h1>Practice Everyday Decisions &amp; Perspective-Taking</h1>
          <p class="mq-hero-lead">
            Step into realistic daily scenarios, explore multiple choices and consequences, compare alternative
            perspectives, and write personal reflections—with zero right-or-wrong grading.
          </p>
          <div class="mq-hero-actions">
            <a class="mq-btn mq-btn--primary" href="#/games/real-life-mode">Launch Real Life Mode →</a>
            <button type="button" class="mq-btn" id="mq-bridge-info">How it works</button>
          </div>
        </div>
        <div class="mq-hero-stats">
          <div class="mq-stat-tile">
            <div class="mq-stat-value">${history.length}</div>
            <div class="mq-stat-label">Scenarios Completed</div>
          </div>
          <div class="mq-stat-tile">
            <div class="mq-stat-value">${history.filter((h) => h.reflectionCompleted).length}</div>
            <div class="mq-stat-label">Reflections Written</div>
          </div>
        </div>
      </section>

      ${topSkills.length
        ? `<section class="mq-panel" style="margin-bottom:24px;">
            <h2 style="font-size:1.2rem;margin-bottom:12px;">Skills Practiced</h2>
            <div class="mq-game-tags">
              ${topSkills.map(([tag, count]) => `<span class="mq-pill mq-pill--accent" style="--accent:#2dd4bf;">${escapeHtml(tag)} · ${count}</span>`).join('')}
            </div>
          </section>`
        : ''
      }

      <h2 style="font-size:1.3rem;margin-bottom:14px;">Completed Scenario History</h2>
      <div class="mq-table-wrap">
        <table class="mq-table">
          <thead>
            <tr>
              <th>Scenario</th>
              <th>Category</th>
              <th>Reflection</th>
              <th>Time</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            ${history.length
              ? history
                  .map(
                    (h) => `
                  <tr>
                    <td><strong>${escapeHtml(h.detail)}</strong></td>
                    <td>${escapeHtml(h.difficulty)}</td>
                    <td>${h.reflectionCompleted ? 'Completed' : '<span class="mq-muted">Skipped</span>'}</td>
                    <td>${escapeHtml(formatDuration(h.completionTimeMs))}</td>
                    <td class="mq-muted">${escapeHtml(formatDate(h.timestamp))}</td>
                  </tr>`
                  )
                  .join('')
              : `<tr><td colspan="5" class="mq-empty-state">No scenarios completed yet. Launch Real Life Mode to begin reflecting!</td></tr>`
            }
          </tbody>
        </table>
      </div>

      <p class="mq-disclaimer">
        Educational reflection only: Real Life Mode does not score, rank, diagnose, or label your mental health.
      </p>
    </div>
  `;

  document.getElementById('mq-bridge-info')?.addEventListener('click', () => {
    if (realLifeGame) openInstructionsModal(realLifeGame);
  });
}

function renderPlayer(item, isCompanion = false) {
  appFooter.hidden = true;
  appMain.className = 'mq-main';

  const accent = isCompanion ? '#8b5cf6' : item.accentColor;
  const badgeLabel = isCompanion ? 'Wellness Platform' : item.category;

  appMain.innerHTML = `
    <section class="mq-player-view" aria-label="${escapeHtml(item.title)} player">
      <div class="mq-player-toolbar">
        <div class="mq-player-info">
          <a class="mq-btn mq-btn--sm" href="#/games">← Games</a>
          <span class="mq-player-title">${escapeHtml(item.title)}</span>
          <span class="mq-pill mq-pill--accent" style="--accent:${escapeHtml(accent)};">
            ${escapeHtml(badgeLabel)}
          </span>
        </div>

        <div class="mq-player-actions">
          <button type="button" class="mq-btn mq-btn--sm" id="mq-player-instructions">Instructions</button>
          <button type="button" class="mq-btn mq-btn--sm" id="mq-player-restart">↻ Restart</button>
          <button type="button" class="mq-btn mq-btn--sm" id="mq-player-fullscreen">⛶ Fullscreen</button>
        </div>
      </div>

      <div class="mq-player-frame-wrap" id="mq-player-wrap">
        <div class="mq-player-loading" id="mq-player-loading">
          <div style="text-align:center;">
            <div class="mq-spinner" aria-hidden="true"></div>
            <div>Loading ${escapeHtml(item.title)}…</div>
          </div>
        </div>
        <iframe
          id="mq-player-iframe"
          class="mq-player-iframe"
          src="${escapeHtml(item.entryUrl)}"
          title="${escapeHtml(item.title)}"
          allow="fullscreen; microphone"
        ></iframe>
      </div>
    </section>
  `;

  const iframe = document.getElementById('mq-player-iframe');
  const loading = document.getElementById('mq-player-loading');
  const wrap = document.getElementById('mq-player-wrap');

  iframe?.addEventListener('load', () => loading?.classList.add('is-hidden'));

  document.getElementById('mq-player-instructions')?.addEventListener('click', () => openInstructionsModal(item));

  document.getElementById('mq-player-restart')?.addEventListener('click', () => {
    loading?.classList.remove('is-hidden');
    if (iframe) iframe.src = item.entryUrl;
    showToast(`Restarted ${item.title}`);
  });

  document.getElementById('mq-player-fullscreen')?.addEventListener('click', () => {
    if (!document.fullscreenElement && wrap?.requestFullscreen) {
      wrap.requestFullscreen().catch(() => showToast('Fullscreen not available in this browser'));
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  });
}

function renderProgress() {
  appFooter.hidden = false;
  appMain.className = 'mq-main mq-main--padded';

  const progress = getOverallProgress();
  const unlockedCount = progress.achievements.filter((a) => a.unlocked).length;

  appMain.innerHTML = `
    <div class="mq-container">
      <div class="mq-section-head">
        <div>
          <h1 style="font-size:1.95rem;">Progress &amp; Achievements</h1>
          <p class="mq-section-sub">Unified stats across all ${progress.totalGamesAvailable} MindQuest activities.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="mq-btn mq-btn--sm" id="mq-export-progress">↓ Export JSON</button>
          <button type="button" class="mq-btn mq-btn--sm mq-btn--danger" id="mq-clear-progress">Clear Game History</button>
        </div>
      </div>

      <section class="mq-stats-row">
        <div class="mq-stat-tile">
          <div class="mq-stat-value">${progress.totalSessions}</div>
          <div class="mq-stat-label">Total Sessions</div>
        </div>
        <div class="mq-stat-tile">
          <div class="mq-stat-value">${progress.uniqueGamesPlayed}/${progress.totalGamesAvailable}</div>
          <div class="mq-stat-label">Games Explored</div>
        </div>
        <div class="mq-stat-tile">
          <div class="mq-stat-value">${progress.streak}d</div>
          <div class="mq-stat-label">Current Streak</div>
        </div>
        <div class="mq-stat-tile">
          <div class="mq-stat-value">${progress.pointsInfo.totalPoints}</div>
          <div class="mq-stat-label">MindQuest Points</div>
        </div>
      </section>

      <div class="mq-section-head">
        <h2 style="font-size:1.25rem;">Milestones &amp; Achievements (${unlockedCount}/${progress.achievements.length})</h2>
      </div>
      <section class="mq-badges-grid">
        ${progress.achievements
          .map(
            (b) => `
          <div class="mq-badge-card ${b.unlocked ? 'is-unlocked' : ''}">
            <div class="mq-badge-icon" aria-hidden="true">${b.icon}</div>
            <div class="mq-badge-title">${escapeHtml(b.title)}</div>
            <div class="mq-badge-desc">${escapeHtml(b.desc)}</div>
          </div>`
          )
          .join('')}
      </section>

      <h2 style="font-size:1.25rem;margin-bottom:14px;">All Activities Breakdown</h2>
      <section class="mq-progress-grid">
        ${progress.perGame
          .map(({ game, sessionsPlayed, personalBest, averageAccuracy, lastPlayed }) => `
            <article class="mq-progress-card">
              <div class="mq-progress-card-head">
                <div style="display:flex;align-items:center;gap:10px;">
                  <span style="font-size:1.3rem;" aria-hidden="true">${game.icon}</span>
                  <div>
                    <h3 style="font-size:1.02rem;">${escapeHtml(game.title)}</h3>
                    <span class="mq-muted" style="font-size:0.78rem;">${escapeHtml(game.category)}</span>
                  </div>
                </div>
                <a class="mq-btn mq-btn--sm" href="#/games/${escapeHtml(game.slug)}">Play</a>
              </div>
              <div class="mq-progress-metrics">
                <div class="mq-metric-mini"><span>Played</span><strong>${sessionsPlayed}</strong></div>
                <div class="mq-metric-mini"><span>${game.hasScoring ? 'Best' : 'Mode'}</span><strong>${game.hasScoring ? (personalBest || '—') : 'Calm'}</strong></div>
                <div class="mq-metric-mini"><span>${averageAccuracy != null ? 'Avg Acc' : 'Last'}</span><strong style="font-size:${averageAccuracy != null ? '1.05rem' : '0.8rem'};">${averageAccuracy != null ? `${averageAccuracy}%` : (lastPlayed ? escapeHtml(formatDate(lastPlayed).split(',')[0]) : '—')}</strong></div>
              </div>
            </article>
          `)
          .join('')}
      </section>

      <h2 style="font-size:1.25rem;margin-bottom:14px;">Recent Activity</h2>
      <div class="mq-table-wrap">
        <table class="mq-table">
          <thead>
            <tr>
              <th>Activity</th>
              <th>Category</th>
              <th>Summary</th>
              <th>Score / Pts</th>
              <th>Accuracy</th>
              <th>Time</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            ${progress.recentSessions.length
              ? progress.recentSessions
                  .map(
                    (s) => `
                  <tr>
                    <td><strong>${escapeHtml(s.gameTitle)}</strong></td>
                    <td>${escapeHtml(s.category)}</td>
                    <td>${escapeHtml(s.detail)}</td>
                    <td>${s.score != null ? escapeHtml(s.score) : s.pointsEarned ? `+${s.pointsEarned} pts` : '<span class="mq-muted">Unscored</span>'}</td>
                    <td>${s.accuracy != null ? `${escapeHtml(s.accuracy)}%` : '<span class="mq-muted">—</span>'}</td>
                    <td>${escapeHtml(formatDuration(s.completionTimeMs))}</td>
                    <td class="mq-muted">${escapeHtml(formatDate(s.timestamp))}</td>
                  </tr>`
                  )
                  .join('')
              : `<tr><td colspan="7" class="mq-empty-state">No sessions recorded yet. Play any game to start building your real history!</td></tr>`
            }
          </tbody>
        </table>
      </div>

      <p class="mq-disclaimer">
        Note: Progress is saved locally in your browser (and optionally synced to your Supabase account from Profile).
        Game scores track personal practice only and are not clinical proof of cognitive improvement.
      </p>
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
    showToast('Progress exported as JSON');
  });

  document.getElementById('mq-clear-progress')?.addEventListener('click', () => {
    if (window.confirm('Clear all saved game scores, MindQuest points, and Real Life Mode history?')) {
      clearGameProgress();
      showToast('Game progress cleared');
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

  appMain.innerHTML = `
    <div class="mq-container">
      <div class="mq-section-head">
        <div>
          <h1 style="font-size:1.95rem;">Profile &amp; Account</h1>
          <p class="mq-section-sub">Manage your account, Supabase cloud sync, and local data.</p>
        </div>
      </div>

      <div class="mq-two-col">
        <section class="mq-panel">
          <h2 style="font-size:1.25rem;margin-bottom:8px;">
            ${auth ? 'Signed In' : configured ? (state.authMode === 'signup' ? 'Create Account' : 'Log In') : 'Local Mode Active'}
          </h2>
          <p class="mq-muted" style="font-size:0.9rem;margin-bottom:18px;">
            ${auth
              ? `Signed in as ${escapeHtml(auth.user.email)}. New React suite completions automatically sync to Supabase.`
              : configured
                ? 'Sign up or log in with your Supabase account to keep your progress across devices.'
                : 'Connect your Supabase Project URL and public anon key on the right to enable cloud signup & login.'
            }
          </p>

          ${auth
            ? `<button type="button" class="mq-btn mq-btn--danger" id="mq-auth-logout">Log Out</button>`
            : configured
              ? `
                <form id="mq-auth-form">
                  ${state.authMode === 'signup'
                    ? `<div class="mq-field"><label for="mq-auth-name">Display Name</label><input id="mq-auth-name" type="text" placeholder="Your name" /></div>`
                    : ''
                  }
                  <div class="mq-field">
                    <label for="mq-auth-email">Email</label>
                    <input id="mq-auth-email" type="email" required placeholder="you@example.com" />
                  </div>
                  <div class="mq-field">
                    <label for="mq-auth-password">Password</label>
                    <input id="mq-auth-password" type="password" required minlength="6" placeholder="••••••••" />
                  </div>
                  <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
                    <button type="submit" class="mq-btn mq-btn--primary">
                      ${state.authMode === 'signup' ? 'Sign Up' : 'Log In'}
                    </button>
                    <button type="button" class="mq-btn mq-btn--sm" id="mq-auth-toggle">
                      ${state.authMode === 'signup' ? 'Have an account? Log in' : 'Need an account? Sign up'}
                    </button>
                  </div>
                </form>
              `
              : `<div class="mq-pill">All 12 games work fully offline in Local Mode</div>`
          }
        </section>

        <section class="mq-panel">
          <h2 style="font-size:1.25rem;margin-bottom:8px;">Supabase Cloud Configuration</h2>
          <p class="mq-muted" style="font-size:0.88rem;margin-bottom:16px;">
            Run <code>supabase/schema.sql</code> in your Supabase SQL Editor first. Only paste your
            <strong>public anon key</strong>—never a <code>service_role</code> key.
          </p>
          <form id="mq-sb-form">
            <div class="mq-field">
              <label for="mq-sb-url">Project URL</label>
              <input id="mq-sb-url" type="url" value="${escapeHtml(cfg?.url || '')}" placeholder="https://your-project.supabase.co" />
            </div>
            <div class="mq-field">
              <label for="mq-sb-key">Public Anon Key</label>
              <input id="mq-sb-key" type="text" value="${escapeHtml(cfg?.anonKey || '')}" placeholder="eyJhbGciOiJIUzI1NiIs..." />
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="submit" class="mq-btn mq-btn--violet">Save Configuration</button>
              ${configured ? `<button type="button" class="mq-btn mq-btn--sm" id="mq-sb-clear">Disconnect</button>` : ''}
            </div>
          </form>
        </section>
      </div>
    </div>
  `;

  document.getElementById('mq-sb-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const url = document.getElementById('mq-sb-url')?.value;
    const key = document.getElementById('mq-sb-key')?.value;
    try {
      saveSupabaseConfig(url, key);
      showToast('Supabase configuration saved');
      renderProfile();
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('mq-sb-clear')?.addEventListener('click', () => {
    saveSupabaseConfig('', '');
    showToast('Disconnected from Supabase');
    renderProfile();
  });

  document.getElementById('mq-auth-toggle')?.addEventListener('click', () => {
    state.authMode = state.authMode === 'signup' ? 'login' : 'signup';
    renderProfile();
  });

  document.getElementById('mq-auth-logout')?.addEventListener('click', async () => {
    await signOut();
    showToast('Logged out');
    renderProfile();
  });

  document.getElementById('mq-auth-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('mq-auth-email')?.value?.trim();
    const password = document.getElementById('mq-auth-password')?.value;
    const displayName = document.getElementById('mq-auth-name')?.value?.trim();
    try {
      if (state.authMode === 'signup') {
        const res = await signUp({ email, password, displayName });
        showToast(res?.access_token ? 'Account created & signed in!' : 'Account created — check your email to confirm.');
      } else {
        await signIn({ email, password });
        showToast('Signed in successfully!');
      }
      renderProfile();
    } catch (err) {
      showToast(err.message || 'Authentication failed');
    }
  });
}

function handleRoute(route) {
  state.activeRoute = route;
  updateActiveNav(route.view);

  switch (route.view) {
    case 'games':
      renderGamesLibrary();
      break;
    case 'bridge':
      renderBridge();
      break;
    case 'progress':
      renderProgress();
      break;
    case 'profile':
      renderProfile();
      break;
    case 'companion':
      renderPlayer(COMPANION_APP, true);
      break;
    case 'game': {
      const game = getGameBySlug(route.slug);
      if (game) {
        renderPlayer(game, false);
      } else {
        showToast('Game not found — returning to library');
        navigate('#/games');
      }
      break;
    }
    default:
      renderDashboard();
  }
}

function initModal() {
  modalCloseBtn?.addEventListener('click', closeModal);
  modalDoneBtn?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', (event) => {
    if (event.target === modalBackdrop) closeModal();
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modalBackdrop.hidden) closeModal();
  });
}

// Listen for completion events posted by the embedded React games suite
window.addEventListener('message', async (event) => {
  if (event.origin !== window.location.origin) return;
  if (event.data?.type !== 'mq:gameComplete') return;
  const { latestEntry } = event.data.payload || {};
  if (!latestEntry) return;
  showToast(`+${latestEntry.pointsEarned} MindQuest pts · ${latestEntry.gameTitle}`);
  try {
    await syncSessionToCloud({
      id: latestEntry.id,
      gameId: latestEntry.gameId,
      gameTitle: latestEntry.gameTitle,
      category: latestEntry.category,
      score: latestEntry.score,
      accuracy: null,
      pointsEarned: latestEntry.pointsEarned,
      completionTimeMs: 0,
      detail: latestEntry.breakdown,
      timestamp: latestEntry.completedAt,
    });
  } catch {
    // Cloud sync is best-effort; local ledger already saved
  }
});

initTheme();
initModal();
startRouter(handleRoute);
