/**
 * MindQuest — Uncluttered Bento Dashboard, Before/After Impact,
 * Standout Badges/Streaks/Points & 3-Pillar Home Spotlight.
 */

import {
  STORAGE_KEYS,
  GAME_META,
  DIFFICULTY_TIERS,
  normalizeGameId,
  isSameGame,
  normalizeScoreValue,
  computeImpactSnapshot,
} from './mq-impact-core.js';

const L = {
  en: {
    loopTitle: 'Your 2-Minute Daily Loop',
    loopSub: 'Start with a calm check-in. Games and Real Life Missions stand right below.',
    loopS1: '1. Name feeling',
    loopS2: '2. Sort control',
    loopS3: '3. One small step',
    loopS4: '4. Check in later',
    loopCta: 'Start Check-in Loop →',
    pControlTitle: 'Control Sorting',
    pControlDesc: 'Separate what you can influence from what you cannot.',
    pControlCta: 'Open Brain Dump →',
    pGamesTitle: 'Cognitive Games',
    pGamesDesc: 'Pathkeeper, Scene Shift (Attention), Signal Search, Logic & Words.',
    pGamesCta: 'Play Games →',
    pRealTitle: 'Real Life Missions',
    pRealDesc: 'Animated everyday stories with choices & reflections — unscored.',
    pRealCta: 'Launch Stories →',
    loopStrengthTitle: 'Loop Before → After',
    loopStrengthNone: 'Not enough data yet',
    baselineCtaTitle: 'Day-1 Baseline (30 sec)',
    baselineCtaBody: 'Save your starting focus, emotional awareness & well-being (1–5) to compare real change later.',
    baselineBtn: 'Set Baseline',
    followupBtn: 'Log Follow-up',
    tabImpact: 'Before vs. After',
    tabRewards: 'Badges & Streaks',
    tabSkills: 'Games & Skills',
    rankLabel: 'MindQuest Rank',
    points: 'XP',
    toNextLevel: 'XP to next level',
    streakTitle: 'Active Streak',
    streakSub: '1 rest day forgiven automatically — zero guilt.',
    sessions: 'Real sessions',
    active7: 'Active (7d)',
    active14: 'Active (14d)',
    diffTitle: 'Adaptive Difficulty Progression',
    diffSub: 'Moves gently from Warm-Up → Steady → Challenge using real accuracy.',
    beforeAfterTitle: 'Before vs. After (Cognitive Practice)',
    beforeAfterSub: 'First real rounds compared with your latest rounds.',
    before: 'Before',
    after: 'After',
    notEnough: 'Not enough data yet (play 2+ real rounds)',
    selfReportTitle: 'Self-Reported Shift (1–5)',
    focus: 'Focus',
    awareness: 'Emotional awareness',
    wellbeing: 'Well-being',
    calmProgressTitle: 'Control Sorting & Real Life Progress',
    calmCount: 'Calming tools',
    scenarioCount: 'Real Life missions',
    journalCount: 'Control loops',
    intensityDrop: 'Avg relief',
    consistencyTitle: '14-Day Rhythm',
    badgesTitle: 'Achievement Badges',
    skillLevelsTitle: 'Per-Skill Levels',
    gardenTitle: 'Growing Garden & Questie Looks',
    exportBtn: 'Export JSON',
    deleteBtn: 'Reset Impact Data',
    save: 'Save',
    close: 'Close',
    disclaimer: 'Practice progress only — game scores do not scientifically prove higher IQ, grades, or mental health. Not therapy or diagnosis.',
    skills: { memory: 'Memory', attention: 'Attention', logic: 'Maths & Logic', language: 'Language', calm: 'Emotional Regulation', bridge: 'Real Life Missions' },
    badges: {
      first: 'First Step', focus: 'Focus Starter', memory3: 'Memory Keeper', logic3: 'Pattern Pro',
      word: 'Word Weaver', calm: 'Calm Anchor', bridge: 'Story Walker', journal: 'Control Sorter',
      streak3: '3-Day Flow', week: 'Steady Week', delta: 'First Lift', explorer: 'Mind Explorer',
    },
    looks: { sprout: 'Sprout Hat', explorer: 'Explorer Cap', lotus: 'Lotus Crown', glasses: 'Focus Glasses', scarf: 'Garden Scarf' },
  },
  hi: {
    loopTitle: 'आपका 2-मिनट दैनिक लूप',
    loopSub: 'शांत चेक-इन से शुरू करें। खेल और असली जीवन मिशन ठीक नीचे हैं।',
    loopS1: '1. भावना पहचानें',
    loopS2: '2. नियंत्रण छाँटें',
    loopS3: '3. छोटा कदम',
    loopS4: '4. बाद में जाँचें',
    loopCta: 'चेक-इन लूप शुरू करें →',
    pControlTitle: 'नियंत्रण छँटाई',
    pControlDesc: 'क्या आपके बस में है और क्या नहीं, साफ़ अलग करें।',
    pControlCta: 'ब्रेन डंप खोलें →',
    pGamesTitle: 'दिमागी खेल',
    pGamesDesc: 'Pathkeeper, Scene Shift (ध्यान), Signal Search, तर्क और शब्द।',
    pGamesCta: 'खेल खेलें →',
    pRealTitle: 'असली जीवन मिशन',
    pRealDesc: 'एनिमेटेड कहानियाँ, विकल्प और चिंतन — बिना अंक के।',
    pRealCta: 'कहानियाँ शुरू करें →',
    loopStrengthTitle: 'लूप पहले → बाद में',
    loopStrengthNone: 'अभी पर्याप्त डेटा नहीं',
    baselineCtaTitle: 'दिन-1 बेसलाइन (30 सेकंड)',
    baselineCtaBody: 'शुरुआती ध्यान, भावनात्मक समझ और स्वास्थ्य (1–5) दर्ज करें।',
    baselineBtn: 'बेसलाइन सेट करें',
    followupBtn: 'फ़ॉलो-अप दर्ज करें',
    tabImpact: 'पहले बनाम बाद में',
    tabRewards: 'बैज और स्ट्रीक',
    tabSkills: 'खेल और कौशल',
    rankLabel: 'MindQuest रैंक',
    points: 'XP',
    toNextLevel: 'XP अगले लेवल तक',
    streakTitle: 'सक्रिय स्ट्रीक',
    streakSub: '1 आराम का दिन स्वतः माफ़ — कोई दबाव नहीं।',
    sessions: 'असली सत्र',
    active7: 'सक्रिय (7 दिन)',
    active14: 'सक्रिय (14 दिन)',
    diffTitle: 'अनुकूली कठिनाई प्रगति',
    diffSub: 'असली सटीकता के आधार पर आसान → मध्यम → चुनौती।',
    beforeAfterTitle: 'पहले बनाम बाद में (संज्ञानात्मक अभ्यास)',
    beforeAfterSub: 'शुरुआती और हालिया असली राउंड की तुलना।',
    before: 'पहले',
    after: 'बाद में',
    notEnough: 'अभी पर्याप्त डेटा नहीं (2+ असली राउंड खेलें)',
    selfReportTitle: 'स्व-रिपोर्ट बदलाव (1–5)',
    focus: 'ध्यान',
    awareness: 'भावनात्मक समझ',
    wellbeing: 'कुशल-क्षेम',
    calmProgressTitle: 'नियंत्रण छँटाई और असली जीवन प्रगति',
    calmCount: 'शांत उपकरण',
    scenarioCount: 'असली जीवन मिशन',
    journalCount: 'नियंत्रण लूप',
    intensityDrop: 'औसत राहत',
    consistencyTitle: '14-दिन लय',
    badgesTitle: 'उपलब्धि बैज',
    skillLevelsTitle: 'कौशल-वार लेवल',
    gardenTitle: 'बढ़ता बगीचा और क्वेस्टी रूप',
    exportBtn: 'JSON निर्यात',
    deleteBtn: 'इम्पैक्ट डेटा रीसेट',
    save: 'सहेजें',
    close: 'बंद करें',
    disclaimer: 'केवल अभ्यास प्रगति — खेल स्कोर IQ, अंक या मानसिक स्वास्थ्य का वैज्ञानिक प्रमाण नहीं हैं। थेरेपी या निदान नहीं।',
    skills: { memory: 'याददाश्त', attention: 'ध्यान', logic: 'गणित व तर्क', language: 'भाषा', calm: 'भावनात्मक संतुलन', bridge: 'असली जीवन मिशन' },
    badges: {
      first: 'पहला कदम', focus: 'ध्यान शुरुआत', memory3: 'स्मृति रक्षक', logic3: 'पैटर्न प्रो',
      word: 'शब्द बुनकर', calm: 'शांत सहारा', bridge: 'कहानी यात्री', journal: 'नियंत्रण साधक',
      streak3: '3-दिन लय', week: 'नियमित सप्ताह', delta: 'पहला सुधार', explorer: 'माइंड एक्सप्लोरर',
    },
    looks: { sprout: 'अंकुर टोपी', explorer: 'खोजी टोपी', lotus: 'कमल मुकुट', glasses: 'फ़ोकस चश्मा', scarf: 'गार्डन स्कार्फ़' },
  },
  mr: {
    loopTitle: 'तुमचा 2-मिनिट दैनिक लूप',
    loopSub: 'शांत चेक-इनपासून सुरू करा. खेळ आणि खरे आयुष्य मिशन खाली आहेत.',
    loopS1: '1. भावना ओळखा',
    loopS2: '2. नियंत्रण निवडा',
    loopS3: '3. छोटे पाऊल',
    loopS4: '4. नंतर तपासा',
    loopCta: 'चेक-इन लूप सुरू करा →',
    pControlTitle: 'नियंत्रण वर्गीकरण',
    pControlDesc: 'तुमच्या हातात काय आहे आणि काय नाही हे स्पष्ट वेगळे करा.',
    pControlCta: 'ब्रेन डंप उघडा →',
    pGamesTitle: 'बौद्धिक खेळ',
    pGamesDesc: 'Pathkeeper, Scene Shift (लक्ष), Signal Search, तर्क व शब्द.',
    pGamesCta: 'खेळ खेळा →',
    pRealTitle: 'खरे आयुष्य मिशन',
    pRealDesc: 'ॲनिमेटेड कथा, पर्याय आणि चिंतन — गुणांशिवाय.',
    pRealCta: 'कथा सुरू करा →',
    loopStrengthTitle: 'लूप आधी → नंतर',
    loopStrengthNone: 'अजून पुरेशी माहिती नाही',
    baselineCtaTitle: 'दिवस-1 बेसलाइन (30 सेकंद)',
    baselineCtaBody: 'सुरुवातीचे लक्ष, भावनिक समज व स्वास्थ्य (1–5) नोंदवा.',
    baselineBtn: 'बेसलाइन सेट करा',
    followupBtn: 'फॉलो-अप नोंदवा',
    tabImpact: 'आधी वि. नंतर',
    tabRewards: 'बॅज व सातत्य',
    tabSkills: 'खेळ व कौशल्ये',
    rankLabel: 'MindQuest रँक',
    points: 'XP',
    toNextLevel: 'XP पुढील लेव्हलसाठी',
    streakTitle: 'सक्रिय सातत्य',
    streakSub: '1 विश्रांतीचा दिवस आपोआप माफ — कोणताही दबाव नाही.',
    sessions: 'खरी सत्रे',
    active7: 'सक्रिय (7 दिवस)',
    active14: 'सक्रिय (14 दिवस)',
    diffTitle: 'अनुकूल काठिण्य प्रगती',
    diffSub: 'खऱ्या अचूकतेनुसार सोपे → मध्यम → आव्हान.',
    beforeAfterTitle: 'आधी वि. नंतर (बौद्धिक सराव)',
    beforeAfterSub: 'सुरुवातीचे व अलीकडील खरे राउंड यांची तुलना.',
    before: 'आधी',
    after: 'नंतर',
    notEnough: 'अजून पुरेशी माहिती नाही (2+ खरे राउंड खेळा)',
    selfReportTitle: 'स्व-नोंदवलेला बदल (1–5)',
    focus: 'लक्ष',
    awareness: 'भावनिक समज',
    wellbeing: 'स्वास्थ्य',
    calmProgressTitle: 'नियंत्रण वर्गीकरण व खरे आयुष्य प्रगती',
    calmCount: 'शांत साधने',
    scenarioCount: 'खरे आयुष्य मिशन',
    journalCount: 'नियंत्रण लूप',
    intensityDrop: 'सरासरी आराम',
    consistencyTitle: '14-दिवस लय',
    badgesTitle: 'यशचिन्हे',
    skillLevelsTitle: 'कौशल्यनिहाय लेव्हल',
    gardenTitle: 'वाढती बाग व क्वेस्टी रूपे',
    exportBtn: 'JSON निर्यात',
    deleteBtn: 'इम्पैक्ट डेटा रीसेट',
    save: 'जतन करा',
    close: 'बंद करा',
    disclaimer: 'केवळ सराव प्रगती — खेळाचे गुण IQ, गुण किंवा मानसिक आरोग्याचा वैज्ञानिक पुरावा नाहीत. थेरपी किंवा निदान नाही.',
    skills: { memory: 'स्मरणशक्ती', attention: 'लक्ष', logic: 'गणित व तर्क', language: 'भाषा', calm: 'भावनिक संतुलन', bridge: 'खरे आयुष्य मिशन' },
    badges: {
      first: 'पहिले पाऊल', focus: 'लक्ष सुरुवात', memory3: 'स्मृती रक्षक', logic3: 'पॅटर्न प्रो',
      word: 'शब्द विणकर', calm: 'शांत आधार', bridge: 'कथा यात्री', journal: 'नियंत्रण साधक',
      streak3: '3-दिवस लय', week: 'नियमित आठवडा', delta: 'पहिली सुधारणा', explorer: 'माइंड एक्सप्लोरर',
    },
    looks: { sprout: 'अंकुर टोपी', explorer: 'शोधक टोपी', lotus: 'कमळ मुकुट', glasses: 'फोकस चष्मा', scarf: 'गार्डन स्कार्फ' },
  },
};

let activeTab = 'impact';

function read(k, fb = null) {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : fb;
  } catch {
    return fb;
  }
}
function write(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
}
function lang() {
  const l = read(STORAGE_KEYS.app, {})?.profile?.lang;
  return L[l] ? l : 'en';
}
function esc(v) {
  return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function isCurrentUserAdult() {
  const p = read(STORAGE_KEYS.app, {})?.profile;
  if (!p || p.guest === true) return false;
  return ['18–24', '25–34', '35+', '18-24', '25-34'].includes(String(p.age || '').trim());
}

function getSnapshot() {
  return computeImpactSnapshot({
    appState: read(STORAGE_KEYS.app, {}),
    sessionsV1: read(STORAGE_KEYS.sessions, []),
    realLifeV1: read(STORAGE_KEYS.realLife, []),
    baselineSelf: read(STORAGE_KEYS.baseline, null),
    checkins: read(STORAGE_KEYS.checkins, []),
    gameBaselines: read(STORAGE_KEYS.gameBaselines, {}),
  });
}

// Global hooks used by patched MQEmbed inside index.html
window.MQ_PROVIDER_INFO = { aiEnabled: false, provider: 'none', providerLabel: 'On-device only' };
window.MQ_SEEN_ROUNDS = new Set();
window.MQ_IS_SAME_GAME = (incoming, expected) => isSameGame(incoming, expected);
window.MQ_NORMALIZE_SCORE = (score, acc) => normalizeScoreValue(score, acc);
window.MQ_DIFFICULTY_FOR = (gameId) => getSnapshot().difficultyMap[normalizeGameId(gameId)] || 'easy';
window.MQ_RECORD_BASELINE = (gameId, score, accuracy, ms) => {
  const id = normalizeGameId(gameId);
  if (!GAME_META[id]?.scored) return;
  const bases = read(STORAGE_KEYS.gameBaselines, {});
  if (!bases[id]) {
    bases[id] = { gameId: id, score: Number(score), accuracy: accuracy != null ? Number(accuracy) : null, ms: Number(ms) || 0, ts: new Date().toISOString() };
    write(STORAGE_KEYS.gameBaselines, bases);
  }
};

async function loadProviderConfig() {
  if (location.protocol === 'file:' || !isCurrentUserAdult()) return;
  try {
    const r = await fetch('/api/config', { cache: 'no-store' });
    if (r.ok) {
      window.MQ_PROVIDER_INFO = await r.json();
      updateConsentLabels();
    }
  } catch {}
}

function updateConsentLabels() {
  if (!isCurrentUserAdult()) return;
  const p = window.MQ_PROVIDER_INFO;
  const label = p?.aiEnabled ? p.providerLabel : 'On-device only';
  document.querySelectorAll('.mqin label').forEach((lbl) => {
    if (lbl.querySelector('input[type=checkbox]') && !lbl.dataset.mqp) {
      lbl.dataset.mqp = '1';
      const note = document.createElement('small');
      note.style.cssText = 'display:block;font-weight:700;color:#2f9e8f;margin-top:4px;';
      note.textContent = p?.aiEnabled
        ? `Active AI provider: ${label} (self-declared 18+ explicit consent required)`
        : 'Offline mode: No cloud AI key active — data stays on this device.';
      lbl.appendChild(note);
    }
  });
}

function openSelfReportModal(mode) {
  const tr = L[lang()];
  const vals = { focus: 3, awareness: 3, wellbeing: 3 };
  const d = document.createElement('dialog');
  d.className = 'mqd';
  const rows = [['focus', tr.focus], ['awareness', tr.awareness], ['wellbeing', tr.wellbeing]];
  d.innerHTML = `
    <h2>${esc(mode === 'baseline' ? tr.baselineBtn : tr.followupBtn)}</h2>
    <p>${esc(tr.selfReportTitle)}</p>
    ${rows.map(([k, lbl]) => `
      <div class="mqi-scale-row">
        <strong>${esc(lbl)}</strong>
        <div class="mqi-scale-btns" data-k="${k}">
          ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="mqi-scale-btn ${n === 3 ? 'is-sel' : ''}" data-v="${n}">${n}</button>`).join('')}
        </div>
      </div>
    `).join('')}
    <div class="mqi-actions">
      <button type="button" class="mqi-btn" id="mqi-sr-save">${esc(tr.save)}</button>
      <button type="button" class="mqi-btn is-soft" id="mqi-sr-close">${esc(tr.close)}</button>
    </div>
  `;
  d.querySelectorAll('.mqi-scale-btns').forEach((grp) => {
    const k = grp.dataset.k;
    grp.querySelectorAll('button').forEach((btn) => {
      btn.onclick = () => {
        vals[k] = Number(btn.dataset.v);
        grp.querySelectorAll('button').forEach((b) => b.classList.toggle('is-sel', b === btn));
      };
    });
  });
  d.querySelector('#mqi-sr-save').onclick = () => {
    const entry = { ...vals, ts: new Date().toISOString() };
    if (mode === 'baseline') write(STORAGE_KEYS.baseline, entry);
    else {
      const list = read(STORAGE_KEYS.checkins, []);
      list.push(entry);
      write(STORAGE_KEYS.checkins, list);
    }
    d.close();
    renderAll(true);
  };
  d.querySelector('#mqi-sr-close').onclick = () => d.close();
  d.onclose = () => d.remove();
  document.body.appendChild(d);
  d.showModal();
}

function renderConsistencySvg(last14) {
  const max = Math.max(1, ...last14.map((d) => d.count));
  const bars = last14.map((d, i) => {
    const h = d.count > 0 ? Math.max(12, Math.round((d.count / max) * 58)) : 5;
    const x = 6 + i * 22;
    const y = 66 - h;
    const fill = d.count > 0 ? '#2f9e8f' : '#cbd5e1';
    return `<rect x="${x}" y="${y}" width="16" height="${h}" rx="4" fill="${fill}" opacity="${d.count > 0 ? 1 : 0.4}"><title>${esc(d.key)}: ${d.count}</title></rect>`;
  }).join('');
  return `<svg class="mqi-chart-svg" viewBox="0 0 320 76" role="img" aria-label="14-day participation rhythm">${bars}</svg>`;
}

function renderGardenSvg(stage) {
  const s = Math.max(0, Math.min(5, stage));
  return `
    <svg class="mqi-chart-svg" viewBox="0 0 300 92" role="img" aria-label="Progress garden stage ${s} of 5">
      <rect width="300" height="92" rx="16" fill="#2f9e8f" opacity="0.1"/>
      <path d="M0 74 Q75 66 150 72 T300 70 L300 92 L0 92 Z" fill="#2f9e8f" opacity="0.38"/>
      ${s >= 1 ? `<path d="M150 74 V46" stroke="#1f7a4d" stroke-width="4" stroke-linecap="round"/><ellipse cx="139" cy="56" rx="10" ry="5" transform="rotate(-24 139 56)" fill="#5eead4"/><ellipse cx="161" cy="53" rx="10" ry="5" transform="rotate(24 161 53)" fill="#34d399"/>` : ''}
      ${s >= 2 ? `<path d="M90 74 V54" stroke="#1f7a4d" stroke-width="3"/><ellipse cx="82" cy="60" rx="8" ry="4" fill="#4ade80"/><path d="M210 74 V52" stroke="#1f7a4d" stroke-width="3"/><ellipse cx="218" cy="58" rx="8" ry="4" fill="#34d399"/>` : ''}
      ${s >= 3 ? `<circle cx="150" cy="42" r="8" fill="#c4b5fd"/><circle cx="90" cy="50" r="5" fill="#fbbf24"/><circle cx="210" cy="48" r="5" fill="#fb7185"/>` : ''}
      ${s >= 4 ? `<circle cx="150" cy="40" r="12" fill="#8b5cf6"/><circle cx="150" cy="40" r="4" fill="#fde68a"/>` : ''}
      ${s >= 5 ? `<circle cx="52" cy="26" r="7" fill="#fde68a"/><circle cx="248" cy="24" r="6" fill="#fde68a"/>` : ''}
    </svg>`;
}

let lastSig = '';
function renderAll(force = false) {
  const main = document.querySelector('main');
  const appState = read(STORAGE_KEYS.app, {});
  if (!main || !appState?.profile) return;
  updateConsentLabels();

  const hash = location.hash || '#/home';
  const tr = L[lang()];
  const snap = getSnapshot();
  const sig = `${hash}|${lang()}|${activeTab}|${snap.totalRealSessions}|${snap.totalPoints}|${snap.selfReport.hasBaseline}|${snap.selfReport.hasFollowup}`;
  if (!force && sig === lastSig && (document.getElementById('mq-impact-root') || document.getElementById('mqi-loop-card'))) return;
  lastSig = sig;

  // 0) Sidebar Quick Check-in Widget (desktop <aside> rail — keeps Home completely uncluttered!)
  const aside = document.querySelector('aside');
  if (aside && window.innerWidth >= 1024) {
    let sb = document.getElementById('mqi-sidebar-widget');
    if (!sb) {
      sb = document.createElement('div');
      sb.id = 'mqi-sidebar-widget';
      sb.className = 'mqi-sb-widget';
      aside.appendChild(sb);
    }
    const unlockedCount = snap.badges.filter((b) => b.unlocked).length;
    sb.innerHTML = `
      <div class="mqi-sb-stats">
        <span>🔥 ${snap.streak.days}d</span>
        <span>Lv.${snap.levelInfo.level}</span>
        <span>🏅 ${unlockedCount}</span>
      </div>
      <div class="mqi-bar-track" style="height:7px;margin:4px 0 8px;"><div class="mqi-bar-fill" style="width:${snap.levelInfo.pct}%"></div></div>
      <button type="button" class="mqi-sb-btn" id="mqi-sb-base">
        ${snap.selfReport.hasBaseline ? '🧭 ' + esc(tr.followupBtn) : '📋 ' + esc(tr.baselineBtn)}
      </button>
    `;
    sb.querySelector('#mqi-sb-base').onclick = () => openSelfReportModal(snap.selfReport.hasBaseline ? 'followup' : 'baseline');
  } else {
    document.getElementById('mqi-sidebar-widget')?.remove();
  }

  // 1) Home: ONE slim, calm bar (Zero big stacked banners! Baseline lives in sidebar / progress.)
  if (/^#\/?(home)?$/.test(hash)) {
    document.getElementById('mqi-pillars')?.remove();
    document.getElementById('mqi-home-cta')?.remove();
    const unlockedCount = snap.badges.filter((b) => b.unlocked).length;
    let bar = document.getElementById('mqi-loop-card');
    if (!bar) {
      bar = document.createElement('section');
      bar.id = 'mqi-loop-card';
      bar.className = 'mqi-slim-bar';
      main.prepend(bar);
    }
    bar.innerHTML = `
      <div class="mqi-slim-left">
        <a class="mqi-btn" href="#/brain" style="display:inline-flex;align-items:center;text-decoration:none;">💚 ${esc(tr.loopCta)}</a>
        <div class="mqi-slim-links">
          <a class="mqi-quick-pill is-control" href="#/brain">🧺 ${esc(tr.pControlTitle)}</a>
          <a class="mqi-quick-pill is-games" href="#/games">🎮 ${esc(tr.pGamesTitle)}</a>
          <a class="mqi-quick-pill is-reality" href="#/reality">🎬 ${esc(tr.pRealTitle)}</a>
        </div>
      </div>
      <div class="mqi-reward-ribbon">
        <span class="mqi-ribbon-chip is-fire">🔥 ${snap.streak.days}d</span>
        <span class="mqi-ribbon-chip is-xp">Lv.${snap.levelInfo.level} · ${snap.totalPoints} ${esc(tr.points)}</span>
        <span class="mqi-ribbon-chip is-badge">🏅 ${unlockedCount}/${snap.badges.length}</span>
      </div>
    `;
  } else {
    document.getElementById('mqi-loop-card')?.remove();
    document.getElementById('mqi-pillars')?.remove();
    document.getElementById('mqi-home-cta')?.remove();
  }

  // 2) Reality Integration quick banner
  if (/^#\/?reality/.test(hash)) {
    if (!document.getElementById('mqi-rl-cta')) {
      const box = document.createElement('div');
      box.id = 'mqi-rl-cta';
      box.className = 'mqi-home-banner';
      box.innerHTML = `<strong>🎬 ${esc(tr.pRealTitle)}</strong><p style="margin:4px 0 8px;font-size:.84rem;">${esc(tr.pRealDesc)}</p><a class="mqi-btn" href="./Games/Real%20Life%20Mode/index.html" style="display:inline-flex;align-items:center;text-decoration:none;">${esc(tr.pRealCta)}</a>`;
      main.prepend(box);
    }
  } else {
    document.getElementById('mqi-rl-cta')?.remove();
  }

  // 3) Progress Dashboard: Clean Unique Bento + Segmented Tabs (Zero Clutter!)
  if (!/^#\/?progress/.test(hash)) {
    document.getElementById('mq-impact-root')?.remove();
    return;
  }

  let root = document.getElementById('mq-impact-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'mq-impact-root';
    main.prepend(root);
  }

  const fmtDelta = (d, unit = '') => {
    if (d == null) return '';
    if (d === 0) return `<span class="mqi-delta is-flat">• 0${unit}</span>`;
    return `<span class="mqi-delta ${d > 0 ? 'is-pos' : 'is-neg'}">${d > 0 ? '▲ +' : '▼ '}${d}${unit}</span>`;
  };
  const last7 = snap.last14.slice(-7);
  const unlockedCount = snap.badges.filter((b) => b.unlocked).length;

  const impactPanel = `
    <section class="mqi-card">
      <h3>📈 ${esc(tr.beforeAfterTitle)}</h3>
      <p class="mqi-sub">${esc(tr.beforeAfterSub)}</p>
      <div class="mqi-compare-grid">
        ${snap.comparisons.map((c) => `
          <div class="mqi-compare-item">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong>${esc(tr.skills[c.skillKey])}</strong>
              ${c.enoughData ? fmtDelta(c.scoreDelta) : ''}
            </div>
            ${c.enoughData
              ? `<div class="mqi-dual-meter">
                  <div class="mqi-meter-row"><span>${esc(tr.before)}</span><div class="mqi-meter-bar is-before"><i style="width:${c.baselineScore}%"></i></div><strong>${c.baselineScore}</strong></div>
                  <div class="mqi-meter-row"><span>${esc(tr.after)}</span><div class="mqi-meter-bar is-after"><i style="width:${c.recentScore}%"></i></div><strong>${c.recentScore}</strong></div>
                </div>`
              : `<p style="font-size:.8rem;opacity:.75;margin:8px 0 0;">${esc(tr.notEnough)}</p>`
            }
          </div>
        `).join('')}
      </div>
    </section>

    <section class="mqi-card">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
        <div>
          <h3 style="margin:0;">🧭 ${esc(tr.selfReportTitle)}</h3>
          <p class="mqi-sub" style="margin:2px 0 0;">${esc(tr.loopStrengthTitle)}: ${snap.intensitySamples > 0 ? `<strong>${snap.avgIntensityDrop > 0 ? `-${snap.avgIntensityDrop}` : snap.avgIntensityDrop}</strong>` : esc(tr.loopStrengthNone)}</p>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${!snap.selfReport.hasBaseline ? `<button type="button" class="mqi-btn" id="mqi-btn-base">${esc(tr.baselineBtn)}</button>` : ''}
          <button type="button" class="mqi-btn ${snap.selfReport.hasBaseline ? '' : 'is-soft'}" id="mqi-btn-follow">${esc(tr.followupBtn)}</button>
        </div>
      </div>
      <div class="mqi-compare-grid">
        ${[['focus', tr.focus], ['awareness', tr.awareness], ['wellbeing', tr.wellbeing]].map(([k, lbl]) => {
          const p = snap.selfReport[k];
          const baseVal = read(STORAGE_KEYS.baseline, null)?.[k];
          return `<div class="mqi-compare-item">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${esc(lbl)}</strong>
              ${p ? fmtDelta(p.delta) : ''}
            </div>
            <div style="margin-top:6px;font-size:.92rem;">
              ${p ? `${p.before}/5 → <strong>${p.after}/5</strong>` : baseVal ? `${baseVal}/5 → <small>${esc(tr.loopStrengthNone)}</small>` : `<small>${esc(tr.loopStrengthNone)}</small>`}
            </div>
          </div>`;
        }).join('')}
      </div>
    </section>

    <section class="mqi-card">
      <h3>🌿 ${esc(tr.calmProgressTitle)}</h3>
      <div class="mqi-kpis">
        <div class="mqi-kpi"><strong>${snap.journalCount}</strong><span>${esc(tr.journalCount)}</span></div>
        <div class="mqi-kpi"><strong>${snap.scenarioCount}</strong><span>${esc(tr.scenarioCount)}</span></div>
        <div class="mqi-kpi"><strong>${snap.calmingCount}</strong><span>${esc(tr.calmCount)}</span></div>
        <div class="mqi-kpi"><strong>${snap.avgIntensityDrop != null ? `${snap.avgIntensityDrop > 0 ? '-' : ''}${Math.abs(snap.avgIntensityDrop)}` : '—'}</strong><span>${esc(tr.intensityDrop)}</span></div>
      </div>
    </section>
  `;

  const rewardsPanel = `
    <section class="mqi-card">
      <h3>🏅 ${esc(tr.badgesTitle)} (${unlockedCount}/${snap.badges.length})</h3>
      <p class="mqi-sub">${esc(tr.streakSub)}</p>
      <div class="mqi-badges">
        ${snap.badges.map((b) => `
          <div class="mqi-badge ${b.unlocked ? 'is-on' : ''}">
            <div class="mqi-badge-ring">${b.icon}</div>
            <strong>${esc(tr.badges[b.id])}</strong>
            <small>${b.unlocked ? 'Unlocked' : `${b.cur}/${b.goal}`}</small>
          </div>
        `).join('')}
      </div>
    </section>

    <section class="mqi-card">
      <h3>🌻 ${esc(tr.gardenTitle)}</h3>
      ${renderGardenSvg(snap.gardenStage)}
      <div class="mqi-actions">
        ${snap.questieUnlocks.map((u) => `<span class="mqi-pill ${u.unlocked ? 'is-med' : ''}">${u.icon} ${esc(tr.looks[u.id])}</span>`).join('')}
      </div>
    </section>
  `;

  const skillsPanel = `
    <section class="mqi-card">
      <h3>🎯 ${esc(tr.diffTitle)}</h3>
      <p class="mqi-sub">${esc(tr.diffSub)}</p>
      <div class="mqi-diff-row">
        ${Object.entries(snap.difficultyMap).map(([id, tier]) => {
          const meta = GAME_META[id];
          const tObj = DIFFICULTY_TIERS.find((x) => x.id === tier) || DIFFICULTY_TIERS[0];
          const cls = tier === 'hard' ? 'is-hard' : tier === 'medium' ? 'is-med' : 'is-easy';
          return `<span class="mqi-pill ${cls}">${esc(meta?.title || id)}: ${esc(tObj[lang()])}</span>`;
        }).join('')}
      </div>
    </section>

    <section class="mqi-card">
      <h3>📊 ${esc(tr.consistencyTitle)}</h3>
      ${renderConsistencySvg(snap.last14)}
      <div class="mqi-compare-grid" style="margin-top:14px;">
        ${snap.skillLevels.map((s) => `
          <div class="mqi-compare-item">
            <strong>${s.icon} ${esc(tr.skills[s.key])} · Lv.${s.level}</strong>
            <div class="mqi-bar-track"><div class="mqi-bar-fill" style="width:${s.pct}%"></div></div>
            <small>${s.inLevel}/3 → Lv.${s.level + 1}</small>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  root.innerHTML = `
    <section class="mqi-bento-hero">
      <div class="mqi-rank-card">
        <div class="mqi-rank-head">
          <div class="mqi-shield">Lv.${snap.levelInfo.level}</div>
          <div>
            <div style="font-size:.76rem;text-transform:uppercase;letter-spacing:.08em;opacity:.8;">${esc(tr.rankLabel)}</div>
            <div style="font-size:1.35rem;font-weight:900;">${esc(snap.levelInfo.title[lang()])}</div>
            <div style="font-size:.86rem;opacity:.9;">⚡ ${snap.totalPoints} ${esc(tr.points)} ${snap.levelInfo.nextNeeded ? `· ${snap.levelInfo.nextNeeded} ${esc(tr.toNextLevel)}` : '· MAX'}</div>
          </div>
        </div>
        <div class="mqi-xp-track"><div class="mqi-xp-fill" style="width:${snap.levelInfo.pct}%"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:.78rem;opacity:.88;">
          <span>${snap.totalRealSessions} ${esc(tr.sessions)}</span>
          <span>🏅 ${unlockedCount}/${snap.badges.length}</span>
          <span>${snap.activeDays14}/14 ${esc(tr.active14)}</span>
        </div>
      </div>

      <div class="mqi-streak-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div>
            <div style="font-size:.76rem;text-transform:uppercase;letter-spacing:.06em;font-weight:800;opacity:.75;">${esc(tr.streakTitle)}</div>
            <div class="mqi-streak-big">🔥 ${snap.streak.days}d</div>
          </div>
          <span class="mqi-pill" style="background:rgba(255,255,255,.7);color:#9a3412;border-color:#fdba74;">${snap.activeDays7}/7 ${esc(tr.active7)}</span>
        </div>
        <div class="mqi-week-dots" aria-label="Last 7 days">
          ${last7.map((d) => `<div class="mqi-wdot ${d.count > 0 ? 'is-active' : ''}" title="${esc(d.key)}: ${d.count}">${esc(d.label.slice(0, 1))}</div>`).join('')}
        </div>
        <div style="font-size:.78rem;opacity:.82;">${esc(tr.streakSub)}</div>
      </div>
    </section>

    <div class="mqi-tabs" role="tablist" aria-label="Dashboard sections">
      <button type="button" role="tab" aria-selected="${activeTab === 'impact'}" class="mqi-tab ${activeTab === 'impact' ? 'is-active' : ''}" data-tab="impact">${esc(tr.tabImpact)}</button>
      <button type="button" role="tab" aria-selected="${activeTab === 'rewards'}" class="mqi-tab ${activeTab === 'rewards' ? 'is-active' : ''}" data-tab="rewards">${esc(tr.tabRewards)}</button>
      <button type="button" role="tab" aria-selected="${activeTab === 'skills'}" class="mqi-tab ${activeTab === 'skills' ? 'is-active' : ''}" data-tab="skills">${esc(tr.tabSkills)}</button>
    </div>

    ${activeTab === 'impact' ? impactPanel : activeTab === 'rewards' ? rewardsPanel : skillsPanel}

    <section class="mqi-card" style="padding:14px 18px;">
      <div class="mqi-disclaimer">⚠️ ${esc(tr.disclaimer)}</div>
      <div class="mqi-actions">
        <button type="button" class="mqi-btn is-soft" id="mqi-export">↓ ${esc(tr.exportBtn)}</button>
        <button type="button" class="mqi-btn is-danger" id="mqi-delete">${esc(tr.deleteBtn)}</button>
      </div>
    </section>
  `;

  root.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.onclick = () => {
      activeTab = btn.dataset.tab;
      renderAll(true);
    };
  });
  root.querySelector('#mqi-btn-base')?.addEventListener('click', () => openSelfReportModal('baseline'));
  root.querySelector('#mqi-btn-follow')?.addEventListener('click', () => openSelfReportModal('followup'));
  root.querySelector('#mqi-export')?.addEventListener('click', () => {
    const payload = JSON.stringify({
      exportedAt: new Date().toISOString(),
      disclaimer: tr.disclaimer,
      snapshot: snap,
      baselineSelf: read(STORAGE_KEYS.baseline, null),
      checkins: read(STORAGE_KEYS.checkins, []),
      gameBaselines: read(STORAGE_KEYS.gameBaselines, {}),
    }, null, 2);
    const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `mindquest-impact-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });
  root.querySelector('#mqi-delete')?.addEventListener('click', () => {
    if (confirm('Delete saved baseline, follow-up check-ins, and game baseline snapshots?')) {
      localStorage.removeItem(STORAGE_KEYS.baseline);
      localStorage.removeItem(STORAGE_KEYS.checkins);
      localStorage.removeItem(STORAGE_KEYS.gameBaselines);
      renderAll(true);
    }
  });
}

loadProviderConfig();
renderAll(true);
setInterval(() => renderAll(false), 800);
window.addEventListener('hashchange', () => renderAll(true));
