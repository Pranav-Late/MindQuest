/**
 * Shared validation, safety, provider detection, and rate-limiting helpers
 * for MindQuest /api/understand and /api/config (local server + Vercel serverless).
 */

const MAX_BODY_BYTES = 6_500_000; // ~6.5 MB hard request cap
const MAX_TEXT_CHARS = 5000;
const MAX_AUDIO_BASE64_CHARS = 6_000_000; // ~4.5 MB decoded audio
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;

const EMOTION_ENUM = [
  'Angry', 'Anxious', 'Sad', 'Frustrated', 'Overwhelmed',
  'Embarrassed', 'Guilty', 'Confused', 'Jealous', 'Hopeful',
];

const RISK_PATTERNS = [
  /\bsuicid/i,
  /\b(kms|kys)\b/i,
  /\b(kill(ing)?|hurt(ing)?|harm(ing)?|cut(ting)?|hang(ing)?|burn(ing)?|drown(ing)?|shoot(ing)?|poison(ing)?|slit(ting)?|strangl(e|ing))\s+my\s?self\b/i,
  /\bself[\s-]?harm/i,
  /\b(want|wanna|wish|going|gonna|ready|need|plan(ning)?|think(ing)?)\s+(to\s+|about\s+)?(die|dying|be dead|disappear forever|hang myself|jump off|end it|end my life)\b/i,
  /\bfeel(ing)?\s+like\s+(dying|killing myself|ending it|giving up on life)\b/i,
  /\b(end|ending)\s+(my\s+life|it\s+all|this\s+life|it\s*(?:$|[.,!?]))/i,
  /\b(can'?t|cannot)\s+(go on|keep going|take (it|this)|do this|live like this)(\s+anymore)?\b/i,
  /\b(don'?t|do not)\s+want\s+to\s+(live|be alive|exist|wake up|go on)\b/i,
  /\b(wish|wishing)\s+i\s+(was|were)\s+(never\s+born|dead|gone)\b/i,
  /\b(never\s+(been|was)\s+born|shouldn'?t\s+be\s+alive|don'?t\s+deserve\s+to\s+live)\b/i,
  /\b(took|taken|swallow(ed)?|ate|eat(ing)?|drank|drink(ing)?)\s+(all\s+(the|my)\s+|too\s+many\s+)?(pills|tablets|meds|medication|poison|bleach)\b/i,
  /\boverdos(e|ed|ing)\b/i,
  /\bno\s+(reason|point)\s+(to|in)\s+(live|living|going on)\b/i,
  /\bbetter\s+off\s+(dead|without me)\b/i,
  /\b(jump(ing)?|leap(ing)?)\s+off\s+(a\s+|the\s+)?(roof|building|bridge|balcony|terrace|cliff)\b/i,
  /\b(someone|he|she|they)\s+(is|are)\s+(going to|gonna)\s+(kill|hurt)\s+me\b/i,
  /\b(marna|mar\s+jana|jaan\s+de(na|ni)?)\s+(chahta|chahti|hai|hun|hoon)?\b/i,
  /\b(jeene|jine)\s+ka\s+(man|mann|dil)\s+nahi\b/i,
  /\bmarne\s+ka\s+(man|mann)\b/i,
  /\b(khudkushi|aatmahatya|phaansi|fansi|galfas|zahar\s+kha|jeev\s+d(e|ya))\b/i,
  /\b(marav[ae]s[ae]|jagav[ae]s[ae]\s+vatat\s+nahi|mar(ay|ay)ch[ae]|jagaych[ae]\s+nahi)\b/i,
  /\b(want\s+to\s+disappear|suicide\s+kar)\b/i,
  /आत्महत्या|खुदकुशी|ख़ुदकुशी|फांसी|फाँसी|ज़हर|जहर/,
  /(मरना|मर जाना|जान देना|जान दे दूँ|जान दे दूं)\s*(चाहता|चाहती|है)?/,
  /(जीने का (मन|दिल) नहीं|जीना नहीं चाहत|खुद को (नुकसान|चोट|खत्म)|मर जाऊ|गला घोंट|लटक जाऊ)/,
  /(मरावंसं|मरावेसे|मरायचं|मरायचे|जीव द्यावा|जीव द्यायचा|जगावंसं वाटत नाही|जगावेसे वाटत नाही|जगायचं नाही|स्वतःला (इजा|संपव)|मरून जा|गळफास)/,
  /\bhopeless\b/i,
];

function normalizeCrisisInput(input) {
  return String(input || '')
    .normalize('NFC')
    .replace(/[\u2018\u2019\u02BC\u2032`\u00B4]/g, "'")
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ');
}

function detectCrisisText(input) {
  const s = normalizeCrisisInput(input);
  if (!s.trim()) return false;
  return RISK_PATTERNS.some((re) => re.test(s));
}

function getActiveProvider(env = process.env) {
  const groqKey = (env.GROQ_API_KEY || '').trim();
  const geminiKey = (env.GEMINI_API_KEY || '').trim();
  const validGroq = Boolean(groqKey && groqKey !== 'paste_your_key_here');
  const validGemini = Boolean(geminiKey && geminiKey !== 'paste_your_key_here');

  if (validGroq) {
    return {
      aiEnabled: true,
      provider: 'groq',
      providerLabel: 'Groq',
      privacyNote: 'Uses Groq Whisper & LLM APIs only after explicit 18+ consent.',
      maxTextChars: MAX_TEXT_CHARS,
      maxBodyBytes: MAX_BODY_BYTES,
    };
  }
  if (validGemini) {
    return {
      aiEnabled: true,
      provider: 'gemini',
      providerLabel: 'Google Gemini',
      privacyNote: 'Uses Google Gemini API only after explicit 18+ consent.',
      maxTextChars: MAX_TEXT_CHARS,
      maxBodyBytes: MAX_BODY_BYTES,
    };
  }
  return {
    aiEnabled: false,
    provider: 'none',
    providerLabel: 'On-device only',
    privacyNote: 'No cloud AI key configured. Brain Dump runs fully on this device.',
    maxTextChars: MAX_TEXT_CHARS,
    maxBodyBytes: MAX_BODY_BYTES,
  };
}

function validateUnderstandPayload(rawBody) {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return { ok: false, status: 400, error: 'invalid_body', message: 'Request body must be a JSON object.' };
  }

  // Enforce explicit 18+ and consent flags server-side as well
  if (rawBody.age18Confirmed !== true || rawBody.consent !== true) {
    return {
      ok: false,
      status: 403,
      error: 'consent_required',
      message: 'Cloud AI is available for users 18+ with explicit consent only. Please use the offline mode on this device.',
    };
  }

  const hasText = rawBody.text != null && String(rawBody.text).trim().length > 0;
  const hasAudio = rawBody.audio != null && String(rawBody.audio).trim().length > 0;

  if (!hasText && !hasAudio) {
    return {
      ok: false,
      status: 400,
      error: 'empty_input',
      message: 'Please provide typed text or a voice recording.',
    };
  }

  const text = hasText ? String(rawBody.text).trim() : '';
  const audio = hasAudio ? String(rawBody.audio).trim() : '';

  if (text.length > MAX_TEXT_CHARS) {
    return {
      ok: false,
      status: 413,
      error: 'text_too_long',
      message: `Text must be ${MAX_TEXT_CHARS} characters or fewer.`,
    };
  }

  if (audio.length > MAX_AUDIO_BASE64_CHARS) {
    return {
      ok: false,
      status: 413,
      error: 'audio_too_large',
      message: 'Audio recording is too large. Please keep recordings under ~2 minutes.',
    };
  }

  if (audio && !/^[A-Za-z0-9+/=\r\n]+$/.test(audio)) {
    return {
      ok: false,
      status: 400,
      error: 'invalid_audio',
      message: 'Audio payload must be valid base64 data.',
    };
  }

  return {
    ok: true,
    value: {
      text,
      audio: audio || null,
      lang: ['en', 'hi', 'mr'].includes(rawBody.lang) ? rawBody.lang : 'en',
    },
  };
}

function sanitizeProviderError(err, provider) {
  // Never expose raw upstream provider messages, keys, or stack traces to users
  const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError';
  if (isTimeout) {
    return {
      status: 504,
      error: 'ai_timeout',
      message: 'The AI service took too long to respond. You can keep using the offline check-in.',
    };
  }
  return {
    status: 502,
    error: 'ai_unavailable',
    message: `Could not reach the ${provider === 'groq' ? 'Groq' : provider === 'gemini' ? 'Google Gemini' : 'AI'} service right now. You can continue offline on this device.`,
  };
}

function getClientIp(req) {
  const fwd = req?.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) return fwd.split(',')[0].trim();
  const realIp = req?.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) return realIp.trim();
  return req?.socket?.remoteAddress || 'unknown';
}

// Best-effort in-memory fallback limiter (per instance)
function createMemoryRateLimiter({ max = RATE_LIMIT_MAX_REQUESTS, windowMs = RATE_LIMIT_WINDOW_MS } = {}) {
  const buckets = new Map();
  return {
    check(key, now = Date.now()) {
      const entry = buckets.get(key);
      if (!entry || now >= entry.resetAt) {
        const next = { count: 1, resetAt: now + windowMs };
        buckets.set(key, next);
        return { allowed: true, remaining: max - 1, resetAt: next.resetAt, mode: 'memory' };
      }
      if (entry.count >= max) {
        return { allowed: false, remaining: 0, resetAt: entry.resetAt, mode: 'memory' };
      }
      entry.count += 1;
      return { allowed: true, remaining: max - entry.count, resetAt: entry.resetAt, mode: 'memory' };
    },
    _reset() {
      buckets.clear();
    },
  };
}

const defaultMemoryLimiter = createMemoryRateLimiter();

/**
 * Cross-instance rate limiter using Upstash Redis REST API when configured
 * (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).
 * Falls back safely to in-memory limiting when those env vars are not set.
 */
async function checkRateLimit(clientKey, { env = process.env, fetchImpl = fetch, memoryLimiter = defaultMemoryLimiter } = {}) {
  const upstashUrl = (env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const upstashToken = (env.UPSTASH_REDIS_REST_TOKEN || '').trim();

  if (upstashUrl && upstashToken) {
    try {
      const windowBucket = Math.floor(Date.now() / RATE_LIMIT_WINDOW_MS);
      const redisKey = `mq:rl:${clientKey}:${windowBucket}`;
      const res = await fetchImpl(`${upstashUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', redisKey],
          ['EXPIRE', redisKey, Math.ceil(RATE_LIMIT_WINDOW_MS / 1000) + 5],
        ]),
        signal: AbortSignal.timeout(4000),
      });
      if (res.ok) {
        const data = await res.json();
        const count = Number(data?.[0]?.result) || 1;
        return {
          allowed: count <= RATE_LIMIT_MAX_REQUESTS,
          remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - count),
          resetAt: (windowBucket + 1) * RATE_LIMIT_WINDOW_MS,
          mode: 'upstash',
        };
      }
    } catch {
      // Fall through to in-memory limiter if Upstash is temporarily unreachable
    }
  }

  return memoryLimiter.check(clientKey);
}

function normalizeAiResult(raw, transcript = '') {
  const strings = (v) => (Array.isArray(v) ? v : []).map((x) => String(x?.text ?? x).trim()).filter(Boolean).slice(0, 5);
  const emotions = strings(raw?.emotions).filter((e) => EMOTION_ENUM.includes(e)).slice(0, 3);
  const urgent = raw?.urgent === true || raw?.urgent === 'true' || detectCrisisText(transcript);
  return {
    transcript: String(transcript || raw?.transcript || ''),
    cause: String(raw?.cause || '').slice(0, 400),
    urgent,
    emotions,
    control: strings(raw?.control).map((t) => ({ text: t.slice(0, 140) })),
    outside: strings(raw?.outside).map((t) => ({ text: t.slice(0, 140) })),
    actions: strings(raw?.actions).map((t) => t.slice(0, 280)),
  };
}

module.exports = {
  MAX_BODY_BYTES,
  MAX_TEXT_CHARS,
  MAX_AUDIO_BASE64_CHARS,
  RATE_LIMIT_WINDOW_MS,
  RATE_LIMIT_MAX_REQUESTS,
  EMOTION_ENUM,
  detectCrisisText,
  getActiveProvider,
  validateUnderstandPayload,
  sanitizeProviderError,
  getClientIp,
  createMemoryRateLimiter,
  checkRateLimit,
  normalizeAiResult,
};
