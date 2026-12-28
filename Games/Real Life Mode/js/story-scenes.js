/**
 * MindQuest Real Life Mode — Animated Story Conversation Engine
 * Comic-style visual storytelling: LESS text, MORE animated back-and-forth dialogue.
 * Pure inline SVG + CSS (zero external APIs, zero paid deps, prefers-reduced-motion safe).
 */

import { escapeHtml } from './utils.js';

const EXPRESSION_DATA = {
  neutral:   { brows: 'M-11 -6 h7 M4 -6 h7', mouth: 'M-7 8 q7 3 14 0', blush: 0.12, extra: '' },
  warm:      { brows: 'M-11 -8 q3 -3 7 0 M4 -8 q3 -3 7 0', mouth: 'M-8 6 q8 9 16 0', blush: 0.45, extra: '' },
  proud:     { brows: 'M-11 -9 q3 -2 7 0 M4 -9 q3 -2 7 0', mouth: 'M-9 5 q9 10 18 0', blush: 0.35, extra: 'sparkles' },
  calm:      { brows: 'M-11 -7 h7 M4 -7 h7', mouth: 'M-7 6 q7 6 14 0', blush: 0.25, extra: '' },
  relieved:  { brows: 'M-11 -8 q3 2 7 0 M4 -8 q3 2 7 0', mouth: 'M-8 6 q8 8 16 0', blush: 0.3, extra: 'sparkles' },
  surprised: { brows: 'M-11 -11 q3 -4 7 0 M4 -11 q3 -4 7 0', mouth: 'M-4 8 a4 5 0 1 0 8 0 a4 5 0 1 0 -8 0', blush: 0.1, extra: '' },
  hurt:      { brows: 'M-11 -5 l7 -3 M4 -8 l7 3', mouth: 'M-7 11 q7 -6 14 0', blush: 0.2, extra: 'tear' },
  anxious:   { brows: 'M-11 -5 l7 -4 M4 -9 l7 4', mouth: 'M-7 9 q3 -3 7 0 q3 3 7 0', blush: 0.15, extra: 'sweat' },
  stressed:  { brows: 'M-11 -6 l7 -3 M4 -9 l7 3', mouth: 'M-8 10 q8 -5 16 0', blush: 0.2, extra: 'sweat' },
  angry:     { brows: 'M-11 -9 l7 4 M4 -5 l7 -4', mouth: 'M-8 11 q8 -6 16 0', blush: 0.42, extra: 'steam' },
  jealous:   { brows: 'M-11 -8 l7 3 M4 -5 l7 -2', mouth: 'M-7 9 l14 -1', blush: 0.1, extra: 'cloud' },
};

const TONES = {
  calm:   { sky1: '#153b35', sky2: '#0e2027', glow: '#2dd4bf', floor: '#122925' },
  warm:   { sky1: '#2a2444', sky2: '#152033', glow: '#a78bfa', floor: '#1c1a31' },
  tense:  { sky1: '#351c2e', sky2: '#181322', glow: '#fb7185', floor: '#221521' },
  night:  { sky1: '#141d36', sky2: '#0c1120', glow: '#fbbf24', floor: '#101627' },
  bright: { sky1: '#183a52', sky2: '#112233', glow: '#38bdf8', floor: '#122738' },
};

function renderCharacter({ x, y, shirt = '#2f9e8f', hair = '#1e293b', skin = '#f3c6a5', mood = 'neutral', name = '', flip = false, wave = false, talking = false, dim = false }) {
  const ex = EXPRESSION_DATA[mood] || EXPRESSION_DATA.neutral;
  const extraSvg =
    ex.extra === 'tear' ? `<path d="M9 1 c3 4 3 8 0 10 c-3 -2 -3 -6 0 -10z" fill="#7dd3fc" class="rls-tear"/>` :
    ex.extra === 'sweat' ? `<path d="M18 -14 c3 4 3 8 0 10 c-3 -2 -3 -6 0 -10z" fill="#bae6fd" class="rls-sweat"/>` :
    ex.extra === 'steam' ? `<path d="M-22 -22 q-4 -6 2 -10 M22 -22 q4 -6 -2 -10" stroke="#fda4af" stroke-width="2.5" fill="none" stroke-linecap="round" class="rls-pulse"/>` :
    ex.extra === 'sparkles' ? `<text x="22" y="-18" font-size="14" fill="#fde68a" class="rls-pulse">✦</text><text x="-28" y="-14" font-size="11" fill="#5eead4" class="rls-pulse">✦</text>` :
    ex.extra === 'cloud' ? `<ellipse cx="0" cy="-36" rx="19" ry="8.5" fill="#94a3b8" opacity="0.7" class="rls-float"/>` : '';

  const armClass = wave ? 'rls-arm-wave' : talking ? 'rls-arm-talk' : 'rls-arm-idle';
  const speakClass = talking ? 'rls-talking' : 'rls-breathe';
  const opacity = dim ? 0.68 : 1;

  return `
    <g transform="translate(${x}, ${y}) scale(${flip ? -1 : 1}, 1)" class="rls-char" style="opacity:${opacity}">
      ${talking ? `<ellipse cx="0" cy="64" rx="28" ry="6" fill="#5eead4" opacity="0.24" class="rls-pulse"/>` : ''}
      <g class="${speakClass}">
        <rect x="-18" y="20" width="36" height="44" rx="14" fill="${shirt}"/>
        <rect x="-25" y="24" width="10" height="28" rx="5" fill="${shirt}" opacity="0.9"/>
        <g transform="translate(20, 26)" class="${armClass}">
          <rect x="-5" y="0" width="10" height="28" rx="5" fill="${shirt}"/>
          <circle cx="0" cy="30" r="5" fill="${skin}"/>
        </g>
        <circle cx="0" cy="0" r="22" fill="${skin}"/>
        <path d="M-22 -4 q2 -22 22 -22 q20 0 22 22 q-8 -10 -22 -10 q-14 0 -22 10z" fill="${hair}"/>
        <g class="rls-eyes">
          <circle cx="-7" cy="-1" r="2.7" fill="#0f172a"/>
          <circle cx="7" cy="-1" r="2.7" fill="#0f172a"/>
        </g>
        <path d="${ex.brows}" stroke="#1e293b" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <ellipse cx="-12" cy="5" rx="4.2" ry="2.5" fill="#fb7185" opacity="${ex.blush}"/>
        <ellipse cx="12" cy="5" rx="4.2" ry="2.5" fill="#fb7185" opacity="${ex.blush}"/>
        <path d="${ex.mouth}" stroke="#0f172a" stroke-width="2.5" fill="none" stroke-linecap="round" class="${talking ? 'rls-mouth-talk' : ''}"/>
        ${extraSvg}
      </g>
      ${name ? `<text x="0" y="79" text-anchor="middle" font-size="11" font-weight="800" fill="${talking ? '#5eead4' : '#cbd5e1'}" transform="scale(${flip ? -1 : 1}, 1)">${escapeHtml(name)}</text>` : ''}
    </g>
  `;
}

function renderSpeechBubble(side, text, tone = 'light', kind = 'say') {
  if (!text) return '';
  const isThought = kind === 'think';
  const isRight = side === 'right';
  const isCenter = side === 'center';
  const bg = tone === 'accent' ? '#2f9e8f' : tone === 'warn' ? '#be123c' : tone === 'violet' ? '#6d28d9' : '#f8fafc';
  const fg = tone === 'light' ? '#0f172a' : '#ffffff';
  const cx = isCenter ? 180 : isRight ? 242 : 118;
  const w = Math.max(108, Math.min(220, text.length * 6.9 + 28));
  const rx = Math.max(10, Math.min(350 - w, cx - w / 2));
  const tailX = isCenter ? 180 : isRight ? 248 : 112;
  const tail = isThought
    ? `<circle cx="${tailX}" cy="64" r="5" fill="${bg}" opacity="0.9"/><circle cx="${tailX + (isRight ? 6 : -6)}" cy="73" r="3" fill="${bg}" opacity="0.8"/>`
    : `<polygon points="${tailX - 7},56 ${tailX + 7},56 ${tailX + (isRight ? 8 : -8)},68" fill="${bg}"/>`;

  return `
    <g class="rls-bubble" key="${escapeHtml(text)}">
      <rect x="${rx}" y="16" width="${w}" height="41" rx="${isThought ? 20 : 16}" fill="${bg}" opacity="0.98"/>
      ${tail}
      <text x="${rx + w / 2}" y="41" text-anchor="middle" font-size="12" font-weight="800" fill="${fg}">${escapeHtml(text)}</text>
    </g>
  `;
}

function renderEnvironment(env, tone) {
  const t = TONES[tone] || TONES.calm;
  let props = '';
  if (env === 'desk' || env === 'marks') {
    props = `
      <rect x="44" y="140" width="272" height="10" rx="5" fill="#334155"/>
      <rect x="64" y="150" width="9" height="42" fill="#1e293b"/>
      <rect x="287" y="150" width="9" height="42" fill="#1e293b"/>
      <rect x="148" y="118" width="58" height="22" rx="4" fill="#f8fafc" transform="rotate(-3 177 129)"/>
      ${env === 'marks' ? `<text x="177" y="133" text-anchor="middle" font-size="11" font-weight="900" fill="#e11d48">54 / 100</text>` : `<line x1="158" y1="126" x2="196" y2="125" stroke="#94a3b8" stroke-width="2"/>`}
      <path d="M88 140 v-28 l18 -14" stroke="#fbbf24" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="108" cy="96" r="24" fill="#fbbf24" opacity="0.16" class="rls-pulse"/>
    `;
  } else if (env === 'stage') {
    props = `
      <polygon points="180,0 60,196 300,196" fill="#fde68a" opacity="0.12" class="rls-pulse"/>
      <rect x="0" y="160" width="360" height="36" fill="#2b2139"/>
      <rect x="178" y="102" width="4" height="60" fill="#cbd5e1"/>
      <circle cx="180" cy="98" r="7" fill="#94a3b8"/>
    `;
  } else if (env === 'phone' || env === 'excluded') {
    props = `
      <rect x="152" y="74" width="56" height="86" rx="11" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
      <rect x="158" y="83" width="44" height="60" rx="5" fill="#1e293b"/>
      <rect x="163" y="92" width="34" height="9" rx="4" fill="#38bdf8" opacity="0.8" class="rls-pulse"/>
      <rect x="163" y="106" width="24" height="7" rx="3.5" fill="#a78bfa" opacity="0.65"/>
      <circle cx="180" cy="151" r="2.8" fill="#64748b"/>
    `;
  } else if (env === 'balance') {
    props = `
      <rect x="38" y="142" width="84" height="10" rx="4" fill="#475569"/>
      <rect x="52" y="118" width="32" height="24" rx="3" fill="#3b82f6"/>
      <rect x="56" y="102" width="26" height="16" rx="3" fill="#2dd4bf"/>
      <circle cx="180" cy="88" r="19" fill="#1e293b" stroke="#fbbf24" stroke-width="2.8"/>
      <line x1="180" y1="88" x2="180" y2="75" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="180" y1="88" x2="191" y2="91" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round" class="rls-spin-slow"/>
      <text x="292" y="138" text-anchor="middle" font-size="28" class="rls-float">🎸</text>
    `;
  } else if (env === 'jealousy') {
    props = `
      <rect x="150" y="116" width="60" height="64" rx="6" fill="#475569"/>
      <text x="180" y="108" text-anchor="middle" font-size="28" class="rls-float">🏆</text>
      <circle cx="180" cy="96" r="28" fill="#fbbf24" opacity="0.16" class="rls-pulse"/>
    `;
  } else {
    props = `<rect x="28" y="152" width="304" height="8" rx="4" fill="#334155" opacity="0.5"/>`;
  }

  return `
    <defs>
      <linearGradient id="rls-bg-${env}-${tone}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${t.sky1}"/>
        <stop offset="100%" stop-color="${t.sky2}"/>
      </linearGradient>
    </defs>
    <rect width="360" height="204" rx="20" fill="url(#rls-bg-${env}-${tone})"/>
    <ellipse cx="180" cy="190" rx="192" ry="30" fill="${t.floor}"/>
    ${props}
  `;
}

// Conversation-first storyboards: short snappy dialogue lines, 4 animated frames per scenario!
const c = (youMood, otherMood, who, text, bTone = 'light', kind = 'say', otherName = 'Friend', youWave = false) =>
  ({ you: { mood: youMood, name: 'You', wave: youWave }, other: otherName ? { mood: otherMood, name: otherName } : null, who, text, bTone, kind });

export const STORY_SCRIPTS = {
  scenario_01: {
    env: 'desk', tone: 'warm',
    beats: [
      c('proud', 'neutral', 'left', 'I stayed up finishing this!', 'accent', 'say', 'Lead', true),
      c('surprised', 'angry', 'right', 'Hmm… this part needs a rework.', 'warn', 'say', 'Lead'),
      c('hurt', 'neutral', 'left', 'Wait… did I miss the point?', 'light', 'think', 'Lead'),
      c('stressed', 'neutral', 'center', 'Your turn — how do you reply?', 'violet', 'say', 'Lead'),
    ],
  },
  scenario_02: {
    env: 'balance', tone: 'night',
    beats: [
      c('stressed', 'neutral', 'left', 'Exam tomorrow AND chores?!', 'warn', 'think', null),
      c('anxious', 'neutral', 'left', 'Haven’t touched my hobby all week.', 'light', 'think', null),
      c('stressed', 'neutral', 'center', 'Clock is ticking fast…', 'warn', 'say', null),
      c('calm', 'neutral', 'center', 'Pause. What comes first?', 'violet', 'say', null),
    ],
  },
  scenario_03: {
    env: 'room', tone: 'tense',
    beats: [
      c('neutral', 'angry', 'right', 'You never listen to me!', 'warn', 'say', 'Close one'),
      c('angry', 'hurt', 'left', 'That’s not fair at all!', 'warn', 'say', 'Close one'),
      c('stressed', 'hurt', 'left', 'If I yell back, it’ll explode.', 'light', 'think', 'Close one'),
      c('calm', 'hurt', 'center', 'One breath changes the room.', 'violet', 'say', 'Close one'),
    ],
  },
  scenario_04: {
    env: 'desk', tone: 'warm',
    beats: [
      c('warm', 'proud', 'right', 'Let’s just use my idea!', 'light', 'say', 'Teammate'),
      c('neutral', 'neutral', 'left', 'Hey, what if we also try—', 'accent', 'say', 'Teammate'),
      c('hurt', 'proud', 'right', 'Okay cool, moving on!', 'warn', 'say', 'Teammate'),
      c('anxious', 'neutral', 'left', 'Should I speak up again?', 'violet', 'think', 'Teammate'),
    ],
  },
  scenario_05: {
    env: 'phone', tone: 'tense',
    beats: [
      c('warm', 'neutral', 'left', 'Haha classic you 😂', 'accent', 'say', 'Friend'),
      c('surprised', 'hurt', 'right', 'Wait… why would you say that?', 'warn', 'say', 'Friend'),
      c('anxious', 'hurt', 'left', 'Oh no, it sounded harsh!', 'light', 'think', 'Friend'),
      c('calm', 'hurt', 'center', 'How do you clear the air?', 'violet', 'say', 'Friend'),
    ],
  },
  scenario_06: {
    env: 'room', tone: 'night',
    beats: [
      c('neutral', 'hurt', 'left', 'Hey… you’ve been quiet today.', 'accent', 'say', 'Friend'),
      c('warm', 'anxious', 'right', 'Nothing, I’m fine really.', 'light', 'say', 'Friend'),
      c('warm', 'hurt', 'left', 'They don’t seem okay…', 'light', 'think', 'Friend'),
      c('calm', 'hurt', 'center', 'What helps right now?', 'violet', 'say', 'Friend'),
    ],
  },
  scenario_07: {
    env: 'desk', tone: 'night',
    beats: [
      c('stressed', 'warm', 'right', 'Just copy mine, quick!', 'warn', 'say', 'Friend'),
      c('anxious', 'warm', 'left', 'I’m so tired… it’d be easy.', 'light', 'think', 'Friend'),
      c('neutral', 'warm', 'right', 'Nobody will ever know.', 'light', 'say', 'Friend'),
      c('calm', 'neutral', 'center', 'What feels right to you?', 'violet', 'say', 'Friend'),
    ],
  },
  scenario_08: {
    env: 'balance', tone: 'bright',
    beats: [
      c('surprised', 'warm', 'right', 'Two big events, same day!', 'accent', 'say', 'Mentor'),
      c('stressed', 'neutral', 'left', 'I really want BOTH…', 'light', 'think', 'Mentor'),
      c('anxious', 'calm', 'right', 'Which matters more long-term?', 'light', 'say', 'Mentor'),
      c('calm', 'calm', 'center', 'How do you decide?', 'violet', 'say', 'Mentor'),
    ],
  },
  scenario_09: {
    env: 'marks', tone: 'tense',
    beats: [
      c('proud', 'neutral', 'left', 'I really gave this a shot!', 'accent', 'say', null),
      c('surprised', 'neutral', 'left', 'Oh… it didn’t work out.', 'warn', 'say', null),
      c('hurt', 'neutral', 'left', 'Maybe I’m not cut out for it.', 'light', 'think', null),
      c('calm', 'neutral', 'center', 'What’s your next move?', 'violet', 'say', null),
    ],
  },
  scenario_10: {
    env: 'stage', tone: 'bright',
    beats: [
      c('neutral', 'warm', 'right', 'Next speaker — you’re up!', 'accent', 'say', 'Host'),
      c('anxious', 'neutral', 'left', 'My heart is racing so fast…', 'warn', 'think', 'Host'),
      c('stressed', 'neutral', 'left', 'What if I forget every word?', 'light', 'think', 'Host'),
      c('calm', 'warm', 'center', 'One breath. What now?', 'violet', 'say', 'Host'),
    ],
  },
  scenario_11: {
    env: 'excluded', tone: 'tense',
    beats: [
      c('neutral', 'proud', 'right', 'Best evening with the gang! 📸', 'light', 'say', 'Group'),
      c('surprised', 'proud', 'left', 'Wait… nobody asked me?', 'warn', 'think', 'Group'),
      c('hurt', 'neutral', 'left', 'Did they forget me on purpose?', 'light', 'think', 'Group'),
      c('calm', 'neutral', 'center', 'How do you respond?', 'violet', 'say', 'Group'),
    ],
  },
  scenario_12: {
    env: 'marks', tone: 'night',
    beats: [
      c('proud', 'neutral', 'left', 'Studied all week for this!', 'accent', 'say', 'Teacher'),
      c('surprised', 'neutral', 'right', 'Here’s your paper: 54 / 100.', 'warn', 'say', 'Teacher'),
      c('hurt', 'warm', 'left', 'All that effort… for this?', 'light', 'think', 'Teacher'),
      c('calm', 'warm', 'center', 'What do you do next?', 'violet', 'say', 'Teacher'),
    ],
  },
  scenario_13: {
    env: 'room', tone: 'warm',
    beats: [
      c('neutral', 'proud', 'right', 'Dare you to film that prank!', 'warn', 'say', 'Peers'),
      c('anxious', 'proud', 'left', 'Everyone’s staring at me…', 'light', 'think', 'Peers'),
      c('stressed', 'surprised', 'right', 'Come on, don’t be boring!', 'warn', 'say', 'Peers'),
      c('calm', 'neutral', 'center', 'Your call — stand firm?', 'violet', 'say', 'Peers'),
    ],
  },
  scenario_14: {
    env: 'jealousy', tone: 'warm',
    beats: [
      c('neutral', 'proud', 'right', 'I won first place!!', 'accent', 'say', 'Peer', true),
      c('jealous', 'proud', 'left', 'I trained just as hard…', 'light', 'think', 'Peer'),
      c('hurt', 'warm', 'right', 'Thanks! Want to celebrate?', 'light', 'say', 'Peer'),
      c('calm', 'warm', 'center', 'What do you say back?', 'violet', 'say', 'Peer'),
    ],
  },
};

export function getStoryScript(scenario) {
  return STORY_SCRIPTS[scenario?.id] || {
    env: 'room', tone: 'calm',
    beats: [
      c('neutral', 'neutral', 'left', scenario?.title || 'Watch closely…', 'accent', 'say', 'Other'),
      c('anxious', 'neutral', 'left', 'Hmm, this feels tricky.', 'light', 'think', 'Other'),
      c('calm', 'neutral', 'center', 'How would you respond?', 'violet', 'say', 'Other'),
    ],
  };
}

export function renderStoryFrame({ env, tone, you = {}, other = null, who = 'center', text = '', bTone = 'light', kind = 'say' }) {
  const hasOther = Boolean(other);
  const youX = hasOther ? 104 : 180;
  const otherX = 256;
  const youTalking = who === 'left';
  const otherTalking = who === 'right';
  const bubbleSide = !hasOther ? 'center' : who;

  return `
    <svg class="rls-svg" viewBox="0 0 360 204" role="img" aria-label="${escapeHtml(text || 'Animated story scene')}">
      ${renderEnvironment(env, tone)}
      ${renderCharacter({ x: youX, y: 114, shirt: '#2f9e8f', hair: '#1e293b', skin: '#f3c6a5', ...you, talking: youTalking, dim: otherTalking, name: you.name || 'You' })}
      ${hasOther ? renderCharacter({ x: otherX, y: 114, shirt: '#7c3aed', hair: '#3b261d', skin: '#e8b48f', flip: true, ...other, talking: otherTalking, dim: youTalking }) : ''}
      ${text ? renderSpeechBubble(bubbleSide, text, bTone, kind) : ''}
    </svg>
  `;
}

export function renderStoryPlayerHtml(scenario, beatIndex = 0) {
  const script = getStoryScript(scenario);
  const idx = Math.max(0, Math.min(script.beats.length - 1, beatIndex));
  const beat = script.beats[idx];
  return `
    <div class="rls-stage" data-rls-scenario="${escapeHtml(scenario.id)}">
      <div class="rls-progress-strip">
        ${script.beats.map((_, i) => `<div class="rls-seg ${i <= idx ? 'is-filled' : ''}" data-beat-bar="${i}"></div>`).join('')}
      </div>
      <div class="rls-viewport">
        ${renderStoryFrame({ env: script.env, tone: script.tone, ...beat })}
      </div>
      <div class="rls-caption-bar">
        <div class="rls-controls">
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="rls-ctrl-btn" data-rls-prev aria-label="Previous scene">‹</button>
            <button type="button" class="rls-ctrl-btn is-main" data-rls-toggle aria-label="Play or pause">❚❚</button>
            <button type="button" class="rls-ctrl-btn" data-rls-next aria-label="Next scene">›</button>
          </div>
          <span class="rls-step-label" data-rls-step>${idx + 1} / ${script.beats.length}</span>
          <button type="button" class="mq-btn mq-btn-ghost mq-btn-sm" data-rls-replay>↻ Replay</button>
        </div>
      </div>
    </div>
  `;
}

export function renderReactionSceneHtml(scenario, option) {
  const script = getStoryScript(scenario);
  const txt = `${option?.id || ''} ${option?.text || ''} ${option?.feedback || ''}`.toLowerCase();
  const isCalm = /breath|pause|calm|ask|listen|talk|boundar|plan|step|reflect|congrat|honest|support|help/.test(txt);
  const isAvoid = /avoid|silent|ignore|hide|quit|ghost|skip|copy|agree anyway|mute/.test(txt);
  const isSharp = /yell|snap|blame|arguing|angry|storm|lash|revenge|mean|post an annoyed/.test(txt);

  const tone = isCalm ? 'calm' : isSharp ? 'tense' : isAvoid ? 'night' : 'warm';
  const other = script.beats[0]?.other ? { mood: isCalm ? 'warm' : isSharp ? 'angry' : 'neutral', name: script.beats[0].other.name } : null;
  const line = isCalm
    ? 'Let’s slow down and talk.'
    : isSharp
      ? 'Whoa — things heated up!'
      : isAvoid
        ? 'Quiet for now… still unresolved.'
        : 'Thanks for pausing to reflect.';

  return `
    <div class="rls-stage rls-stage-reaction">
      <div class="rls-viewport">
        ${renderStoryFrame({
          env: script.env,
          tone,
          you: { mood: isCalm ? 'relieved' : isSharp ? 'stressed' : isAvoid ? 'hurt' : 'warm', wave: isCalm },
          other,
          who: isCalm ? 'left' : other ? 'right' : 'center',
          text: line,
          bTone: isCalm ? 'accent' : isSharp ? 'warn' : 'light',
        })}
      </div>
    </div>
  `;
}

export function renderPerspectiveSceneHtml(scenario) {
  const script = getStoryScript(scenario);
  const otherName = script.beats[0]?.other?.name || 'Other';
  return `
    <div class="rls-stage rls-stage-reaction">
      <div class="rls-viewport">
        ${renderStoryFrame({
          env: script.env,
          tone: 'bright',
          you: { mood: 'surprised', name: otherName },
          other: { mood: 'calm', name: 'You' },
          who: 'left',
          text: 'How might this feel to me?',
          bTone: 'violet',
          kind: 'think',
        })}
      </div>
    </div>
  `;
}

export function startStoryAutoplay(rootEl, scenario) {
  const stage = rootEl.querySelector('.rls-stage');
  if (!stage) return () => {};
  const script = getStoryScript(scenario);
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idx = 0;
  let timer = null;
  let playing = !reduced;

  const paint = (i) => {
    idx = Math.max(0, Math.min(script.beats.length - 1, i));
    const vp = stage.querySelector('.rls-viewport');
    const step = stage.querySelector('[data-rls-step]');
    if (vp) vp.innerHTML = renderStoryFrame({ env: script.env, tone: script.tone, ...script.beats[idx] });
    if (step) step.textContent = `${idx + 1} / ${script.beats.length}`;
    stage.querySelectorAll('[data-beat-bar]').forEach((seg, k) => seg.classList.toggle('is-filled', k <= idx));
  };

  const toggleBtn = stage.querySelector('[data-rls-toggle]');
  const syncPlayBtn = () => { if (toggleBtn) toggleBtn.textContent = playing ? '❚❚' : '▶'; };

  const stop = () => {
    if (timer) { clearInterval(timer); timer = null; }
    playing = false;
    syncPlayBtn();
  };

  const start = () => {
    stop();
    playing = true;
    syncPlayBtn();
    timer = setInterval(() => {
      if (idx + 1 >= script.beats.length) {
        stop();
        return;
      }
      paint(idx + 1);
    }, 2000);
  };

  stage.querySelector('[data-rls-prev]')?.addEventListener('click', () => { stop(); paint(idx - 1); });
  stage.querySelector('[data-rls-next]')?.addEventListener('click', () => { stop(); paint(idx + 1); });
  stage.querySelector('[data-rls-toggle]')?.addEventListener('click', () => {
    if (playing) stop();
    else {
      if (idx + 1 >= script.beats.length) paint(0);
      start();
    }
  });
  stage.querySelector('[data-rls-replay]')?.addEventListener('click', () => { paint(0); if (!reduced) start(); });

  syncPlayBtn();
  if (!reduced) start();
  return stop;
}
