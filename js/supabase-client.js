/**
 * MindQuest Reusable Supabase Client (REST / Auth via native fetch — zero build step)
 *
 * Security rules:
 *   - Uses ONLY the Supabase Project URL and public anon/publishable key.
 *   - NEVER store or use a service_role key in frontend code.
 *   - Gracefully runs in Local Mode when not yet configured.
 */

const CONFIG_KEY = 'mindquest_supabase_config_v1';
const SESSION_KEY = 'mindquest_supabase_session_v1';

export function getSupabaseConfig() {
  if (typeof window !== 'undefined' && window.MINDQUEST_SUPABASE_CONFIG?.url && window.MINDQUEST_SUPABASE_CONFIG?.anonKey) {
    return {
      url: String(window.MINDQUEST_SUPABASE_CONFIG.url).replace(/\/+$/, ''),
      anonKey: String(window.MINDQUEST_SUPABASE_CONFIG.anonKey).trim(),
    };
  }
  try {
    const raw = window.localStorage.getItem(CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.url && parsed?.anonKey) {
      return {
        url: String(parsed.url).replace(/\/+$/, ''),
        anonKey: String(parsed.anonKey).trim(),
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function saveSupabaseConfig(url, anonKey) {
  const cleanUrl = String(url || '').trim().replace(/\/+$/, '');
  const cleanKey = String(anonKey || '').trim();
  if (!cleanUrl || !cleanKey) {
    window.localStorage.removeItem(CONFIG_KEY);
    return null;
  }
  if (/service_role/i.test(cleanKey)) {
    throw new Error('Never paste a service_role key into the browser. Use the public anon key only.');
  }
  const config = { url: cleanUrl, anonKey: cleanKey };
  window.localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  return config;
}

export function isSupabaseConfigured() {
  return Boolean(getSupabaseConfig());
}

export function getStoredAuthSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session?.access_token || !session?.user) return null;
    return session;
  } catch {
    return null;
  }
}

function storeAuthSession(session) {
  if (!session) {
    window.localStorage.removeItem(SESSION_KEY);
    return;
  }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

async function supabaseRequest(path, { method = 'GET', body = null, useAuth = true } = {}) {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    throw new Error('Supabase is not configured yet.');
  }

  const headers = {
    apikey: cfg.anonKey,
    'Content-Type': 'application/json',
  };

  if (useAuth) {
    const session = getStoredAuthSession();
    headers.Authorization = `Bearer ${session?.access_token || cfg.anonKey}`;
  }

  const res = await fetch(`${cfg.url}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    throw new Error(data?.error_description || data?.msg || data?.message || `Supabase error (${res.status})`);
  }

  return data;
}

export async function signUp({ email, password, displayName }) {
  const data = await supabaseRequest('/auth/v1/signup', {
    method: 'POST',
    useAuth: false,
    body: {
      email,
      password,
      data: { display_name: displayName || email.split('@')[0] },
    },
  });
  if (data?.access_token && data?.user) {
    storeAuthSession(data);
  }
  return data;
}

export async function signIn({ email, password }) {
  const data = await supabaseRequest('/auth/v1/token?grant_type=password', {
    method: 'POST',
    useAuth: false,
    body: { email, password },
  });
  if (data?.access_token && data?.user) {
    storeAuthSession(data);
  }
  return data;
}

export async function signOut() {
  const session = getStoredAuthSession();
  try {
    if (session?.access_token) {
      await supabaseRequest('/auth/v1/logout', { method: 'POST', useAuth: true });
    }
  } catch {
    // Still clear local session cleanly
  }
  storeAuthSession(null);
}

export async function syncSessionToCloud(entry) {
  const cfg = getSupabaseConfig();
  const auth = getStoredAuthSession();
  if (!cfg || !auth?.user?.id) {
    return { synced: false, reason: 'local_only' };
  }

  const payload = {
    client_session_id: entry.id,
    user_id: auth.user.id,
    game_id: entry.gameId,
    game_title: entry.gameTitle,
    category: entry.category,
    difficulty: entry.difficulty || 'standard',
    score: entry.score,
    accuracy: entry.accuracy,
    points_earned: entry.pointsEarned || 0,
    completion_time_ms: entry.completionTimeMs || 0,
    detail: entry.detail || 'Completed',
    completed_at: entry.timestamp || new Date().toISOString(),
  };

  await supabaseRequest('/rest/v1/game_sessions?on_conflict=user_id,client_session_id', {
    method: 'POST',
    useAuth: true,
    body: payload,
  });

  return { synced: true };
}

export async function fetchCloudSessions() {
  const cfg = getSupabaseConfig();
  const auth = getStoredAuthSession();
  if (!cfg || !auth?.user?.id) return [];
  return supabaseRequest(
    '/rest/v1/game_sessions?select=*&order=completed_at.desc&limit=50',
    { method: 'GET', useAuth: true }
  );
}
