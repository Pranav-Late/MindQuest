# MindQuest — Think Better. Feel Better. Respond Better.

> **Track 2 Hackathon Submission** — Focused, honest, offline-first youth cognitive & emotional well-being practice web app.

## Problem
Many young people spend hours on passive, endless feeds and lack a calm, private, culturally accessible place (English, Hindi, Marathi) to sort what they feel and practise constructive next steps.

## One User
A student (13–24, using a phone on mobile data) who feels overwhelmed by exams, criticism, or peer dynamics and wants a quick 2-minute private reset — with zero judgement, zero ads, and real human helplines one tap away.

## The Core Loop
1. **Name a feeling** — Type what is on your mind (or record voice if 18+ with explicit consent and a configured AI provider).
2. **Sort what I can & cannot control** — Move chips between *What I can control* and *What I cannot control*.
3. **Pick one small action** — Choose one realistic, safe step to try today.
4. **Check in later** — Rate feeling strength **before → after (0–10)** and save privately in this browser.

Secondary cognitive games (`Pathkeeper`, `Scene Shift` under **Attention**, `Signal Search`, `Word Burst`, `Math Meteor`, `Logic Circuit`, `The Detective's Case`, `Market Master`), calming tools (`Breathe & Bloom`, `Colour My Feelings`, `My Safe Haven`), and `Real Life Mode` remain available under `#/games` and `#/reality`.

---

## How to Run Locally

Requires **Node.js 18+** (zero `npm install` required).

```bash
cd MindQuest
node server.js
```

Open `http://localhost:3000`.

### Environment Variables (optional — copy `env-example.txt` to `.env`)
- `GROQ_API_KEY` — Enables Groq (Whisper + LLM). If set, `GET /api/config` reports `Groq` and the 18+ consent box displays `Groq`.
- `GEMINI_API_KEY` — Enables Google Gemini if `GROQ_API_KEY` is not set.
- `GEMINI_MODEL` — Optional Gemini model override (default: `gemini-2.5-flash`).
- `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` — Optional cross-instance rate limiting on Vercel serverless (`10 req / 60s` per IP). Falls back to per-instance in-memory limiting when unset.

### Deploying to Vercel
- Works directly with `api/config.js`, `api/understand.js`, and `api/_utils.js`.
- `.vercelignore` keeps `index.legacy-bundle.html`, tests, unused alternate shell files, and `supabase/` out of the deployment.
- Keep all API keys in Vercel Project Settings → Environment Variables (never in client code).

---

## Safety, Privacy & Age Gate
- **18+ Cloud AI Gate:** Cloud AI is shown **only** when the profile age band is `18–24`, `25–34`, or `35+` (non-guest) **and** the user explicitly ticks the consent box naming the active provider (`Groq` or `Google Gemini`) returned by `GET /api/config`.
- **Self-Declared Age Notice:** Age is **self-declared** by the user during onboarding; MindQuest does not verify government IDs.
- **Under-13, 13–17, Guest & Unknown Age:** Receive the **100% on-device path** with **no AI checkbox, no voice/audio upload buttons, and zero network requests**.
- **Server-Side Enforcement:** `POST /api/understand` returns `403` without `age18Confirmed: true` and `consent: true`, `413` above size limits (`6.5 MB` body / `5000` chars text), `429` when rate-limited, and sanitized generic error messages on provider failures (`502`/`504`).
- **Crisis Support (Always On):** English, Hindi, Marathi, and romanized self-harm/danger phrases immediately open the human-support screen with **112**, **Tele-MANAS 14416**, and **1-800-891-4416** on both on-device and AI paths.

---

## Running Tests

```bash
node --test "tests/mq-impact.test.mjs" \
  "tests/mindquest.test.mjs" \
  "Games/Pathkeeper/tests/pathkeeper.test.js" \
  "Games/Scene Shift/tests/gameDataManager.test.mjs" \
  "Games/Scene Shift/tests/sceneShiftEngine.test.mjs" \
  "Games/Signal Search/tests/signalSearch.test.mjs"
```

---

## Honest Limits
- MindQuest tracks **practice progress and self-reported check-ins only**. It is **not** therapy, diagnosis, clinical evidence, or proof of improved IQ, exam grades, or mental health.
- Local progress is stored in browser `localStorage` and resets if browser data is cleared.
- Without Upstash Redis configured on Vercel, rate limiting is per serverless instance (best-effort).
- `Games/MindQuestSuite/src/` is unbuilt (`node_modules` not installed); the app serves the prebuilt `Games/MindQuestSuite/dist/` bundle inside the hardened `MQEmbed` listener.
