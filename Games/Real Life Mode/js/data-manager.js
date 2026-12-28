/**
 * Shared MindQuest Data Manager for Real Life Mode.
 *
 * Integration contract:
 * - If the host MindQuest website provides `window.MindQuestHost.dataManager`
 *   with `saveSession(session)` / `getSessions(gameId)` / `getUserId()`,
 *   this module delegates directly to it so no duplicate database is created.
 * - Otherwise (standalone / offline mode), sessions persist in localStorage
 *   using the same structured session schema.
 *
 * Note: Intentionally excludes scoring, right/wrong flags, and MindPoints (MP).
 */

const GAME_ID = 'real_life_mode';
const STORAGE_KEY = 'mindquest_real_life_sessions_v1';
const USER_KEY = 'mindquest_local_user_id_v1';

function generateId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function getHostManager() {
  const host = typeof window !== 'undefined' ? window.MindQuestHost : null;
  if (host && host.dataManager && typeof host.dataManager.saveSession === 'function') {
    return host.dataManager;
  }
  return null;
}

function readLocalSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalSessions(sessions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    return true;
  } catch {
    return false;
  }
}

export class MindQuestDataManager {
  constructor() {
    this.gameId = GAME_ID;
  }

  getUserId() {
    const host = getHostManager();
    if (host && typeof host.getUserId === 'function') {
      const hostUserId = host.getUserId();
      if (hostUserId) return hostUserId;
    }

    try {
      let userId = localStorage.getItem(USER_KEY);
      if (!userId) {
        userId = generateId('mq_user');
        localStorage.setItem(USER_KEY, userId);
      }
      return userId;
    } catch {
      return 'mq_guest';
    }
  }

  createSessionRecord(scenario) {
    const now = new Date().toISOString();
    return {
      session_id: generateId('rl_sess'),
      game_id: this.gameId,
      user_id: this.getUserId(),
      scenario_id: scenario.id,
      scenario_title: scenario.title,
      scenario_category: scenario.category,
      skill_tags: Array.isArray(scenario.skill_tags) ? [...scenario.skill_tags] : [],
      selected_option_id: null,
      selected_option_text: null,
      custom_response: null,
      detailed_explanation_viewed: false,
      alternative_perspectives_viewed: false,
      alternative_perspectives_explored: [],
      reflection_completed: false,
      reflection_note: '',
      completion_status: 'in_progress',
      started_at: now,
      completed_at: null,
      time_taken_seconds: 0
    };
  }

  saveSession(session) {
    const startedMs = new Date(session.started_at).getTime();
    const endMs = session.completed_at ? new Date(session.completed_at).getTime() : Date.now();
    const record = {
      ...session,
      game_id: this.gameId,
      user_id: session.user_id || this.getUserId(),
      time_taken_seconds: Number.isFinite(startedMs) ? Math.max(0, Math.round((endMs - startedMs) / 1000)) : 0
    };

    const host = getHostManager();
    if (host) {
      host.saveSession(record);
      return record;
    }

    const sessions = readLocalSessions();
    const existingIndex = sessions.findIndex((item) => item.session_id === record.session_id);
    if (existingIndex >= 0) {
      sessions[existingIndex] = record;
    } else {
      sessions.push(record);
    }
    writeLocalSessions(sessions);
    return record;
  }

  getSessions() {
    const host = getHostManager();
    if (host && typeof host.getSessions === 'function') {
      const result = host.getSessions(this.gameId);
      return Array.isArray(result) ? result : [];
    }
    return readLocalSessions();
  }

  getCompletedScenarioIds() {
    const ids = new Set();
    for (const session of this.getSessions()) {
      if (session.completion_status === 'completed' && session.scenario_id) {
        ids.add(session.scenario_id);
      }
    }
    return ids;
  }

  /**
   * Computes non-clinical engagement indicators from saved sessions.
   * Never computes psychological scores, rankings, or accuracy.
   */
  getActivitySummary(availableScenarios = []) {
    const completed = this.getSessions().filter((s) => s.completion_status === 'completed');
    const byCategory = {};
    const bySkill = {};
    const uniqueScenarios = new Set();
    const byDate = {};

    let reflectionsCompleted = 0;
    let detailedViewed = 0;
    let perspectivesExplored = 0;
    let customResponsesCount = 0;

    for (const session of completed) {
      uniqueScenarios.add(session.scenario_id);

      const cat = session.scenario_category || 'general';
      byCategory[cat] = (byCategory[cat] || 0) + 1;

      if (Array.isArray(session.skill_tags)) {
        for (const tag of session.skill_tags) {
          bySkill[tag] = (bySkill[tag] || 0) + 1;
        }
      }

      if (session.reflection_completed) reflectionsCompleted += 1;
      if (session.detailed_explanation_viewed) detailedViewed += 1;
      if (session.alternative_perspectives_viewed) perspectivesExplored += 1;
      if (session.custom_response) customResponsesCount += 1;

      const dayKey = (session.completed_at || session.started_at || '').slice(0, 10);
      if (dayKey) {
        byDate[dayKey] = (byDate[dayKey] || 0) + 1;
      }
    }

    const topSkills = Object.entries(bySkill)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([tag, count]) => ({ tag, count }));

    const recentSessions = [...completed]
      .sort((a, b) => new Date(b.completed_at || b.started_at) - new Date(a.completed_at || a.started_at))
      .slice(0, 8);

    const participationDays = Object.entries(byDate)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-7)
      .map(([date, count]) => ({ date, count }));

    return {
      totalCompleted: completed.length,
      uniqueCompleted: uniqueScenarios.size,
      totalAvailable: availableScenarios.length,
      byCategory,
      topSkills,
      reflectionsCompleted,
      detailedViewed,
      perspectivesExplored,
      customResponsesCount,
      recentSessions,
      participationDays
    };
  }
}

export const dataManager = new MindQuestDataManager();

// Expose for seamless integration with existing MindQuest pages/scripts.
if (typeof window !== 'undefined') {
  window.MindQuestRealLifeDataManager = dataManager;
}
