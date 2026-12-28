/**
 * MindQuest On-Device Safety, Crisis Detection & Offline Check-in Helper.
 * Runs 100% locally in the browser with zero network calls.
 * Used for every user — and strictly offline for under-18 or unconsented users.
 */

export const RISK_PATTERNS = [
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

export const HELPLINES = [
  { number: '112', label: 'Emergency 112' },
  { number: '14416', label: 'Tele-MANAS 14416' },
  { number: '18008914416', label: '1-800-891-4416' },
];

export function normalizeCrisisInput(input) {
  return String(input || '')
    .normalize('NFC')
    .replace(/[\u2018\u2019\u02BC\u2032`\u00B4]/g, "'")
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ');
}

export function detectCrisisText(input) {
  const s = normalizeCrisisInput(input);
  if (!s.trim()) return false;
  return RISK_PATTERNS.some((re) => re.test(s));
}

const EMOTION_MATCHERS = {
  Angry: /angry|anger|mad|hate|unfair|furious|gussa|राग|गुस्सा/i,
  Anxious: /anxi|worr|nervous|exam|scared|fear|tension|pressure|चिंता|डर|भीती/i,
  Sad: /sad|cry|lonely|alone|miss|hurt|broke|दुख|उदास|वाईट/i,
  Frustrated: /frustrat|stuck|again|fail|annoy|irritat|परेशान|वैताग/i,
  Overwhelmed: /too much|overwhelm|tired|deadline|can.?t cope|थक/i,
  Embarrassed: /embarrass|ashamed|insult|laughed|शर्म|लाज/i,
  Guilty: /guilt|my fault|sorry|regret|अपराध|माफ़/i,
  Confused: /confus|don.?t know|unsure|decide|गोंधळ|उलझन/i,
  Jealous: /jealous|compar|envy|ईर्ष्या|जलन/i,
  Hopeful: /hope|excited|happy|glad|आशा|खुश|आनंदी/i,
};

const TOPIC_RULES = [
  {
    re: /exam|study|marks|school|college|test|class|teacher|परीक्षा|अभ्यास|पढ़ाई/i,
    control: {
      en: ['My study plan', 'Asking a teacher for help', 'Taking short breaks'],
      hi: ['मेरी पढ़ाई की योजना', 'शिक्षक से मदद माँगना', 'छोटे ब्रेक लेना'],
      mr: ['माझे अभ्यासाचे नियोजन', 'शिक्षकांची मदत मागणे', 'छोटे ब्रेक घेणे'],
    },
    outside: {
      en: ['The exact question paper', 'How others score', 'Past marks'],
      hi: ['प्रश्नपत्र कैसा होगा', 'दूसरों के अंक', 'पुराने अंक'],
      mr: ['प्रश्नपत्रिका कशी असेल', 'इतरांचे गुण', 'जुन्या परीक्षेचे गुण'],
    },
    action: {
      en: 'Pick one small topic and practise it for 15 minutes with your phone away.',
      hi: 'एक छोटा विषय चुनें और फ़ोन दूर रखकर 15 मिनट अभ्यास करें।',
      mr: 'एक छोटा विषय निवडा आणि फोन दूर ठेवून 15 मिनिटे सराव करा.',
    },
  },
  {
    re: /friend|fight|ignored|group|relationship|दोस्त|मित्र/i,
    control: {
      en: ['What I say next', 'Listening to their side', 'My boundaries'],
      hi: ['मैं आगे क्या कहता/कहती हूँ', 'उनकी बात सुनना', 'मेरी सीमाएँ'],
      mr: ['मी पुढे काय बोलतो/बोलते', 'त्यांची बाजू ऐकणे', 'माझ्या मर्यादा'],
    },
    outside: {
      en: ['What they think of me', 'Whether they reply right away', 'What others say'],
      hi: ['वे मेरे बारे में क्या सोचते हैं', 'वे तुरंत जवाब देते हैं या नहीं', 'बाकी लोग क्या कहते हैं'],
      mr: ['ते माझ्याबद्दल काय विचार करतात', 'ते लगेच उत्तर देतात का', 'इतर काय म्हणतात'],
    },
    action: {
      en: 'When calmer, write or send one short message sharing how you felt, without blaming.',
      hi: 'शांत होने पर बिना दोष दिए एक छोटा संदेश लिखें कि आपको कैसा लगा।',
      mr: 'शांत झाल्यावर दोष न देता तुम्हाला काय वाटले याचा एक छोटा संदेश लिहा.',
    },
  },
  {
    re: /mom|dad|parent|family|brother|sister|home|घर|पालक|माता|पिता/i,
    control: {
      en: ['My tone', 'Choosing a calm time to talk', 'Asking clearly for what I need'],
      hi: ['मेरा लहजा', 'बात करने का शांत समय चुनना', 'अपनी ज़रूरत साफ़ बताना'],
      mr: ['माझा बोलण्याचा सूर', 'बोलण्याची शांत वेळ निवडणे', 'माझी गरज स्पष्ट सांगणे'],
    },
    outside: {
      en: ["Others' mood right now", 'Past arguments', 'Sudden rules'],
      hi: ['दूसरों का अभी का मूड', 'पुरानी बहस', 'अचानक बने नियम'],
      mr: ['इतरांचा आत्ताचा मूड', 'जुने वाद', 'अचानक ठरलेले नियम'],
    },
    action: {
      en: 'Pick a calm moment today and share one need starting with "I feel…".',
      hi: 'आज एक शांत समय चुनें और "मुझे महसूस होता है…" से अपनी एक बात कहें।',
      mr: 'आज एक शांत क्षण निवडा आणि "मला असे वाटते…" ने तुमची एक गरज सांगा.',
    },
  },
];

const GENERAL_FALLBACK = {
  control: {
    en: ['My next small step', 'My breathing and rest', 'Asking someone I trust for support'],
    hi: ['मेरा अगला छोटा कदम', 'मेरी साँस और आराम', 'किसी भरोसेमंद से सहारा माँगना'],
    mr: ['माझे पुढचे छोटे पाऊल', 'माझे श्वसन आणि विश्रांती', 'विश्वासू व्यक्तीची मदत घेणे'],
  },
  outside: {
    en: ['What already happened', 'Other people’s reactions', 'Unexpected events'],
    hi: ['जो पहले हो चुका है', 'दूसरों की प्रतिक्रियाएँ', 'अचानक हुई घटनाएँ'],
    mr: ['जे आधीच घडून गेले आहे', 'इतरांच्या प्रतिक्रिया', 'अचानक घडणाऱ्या गोष्टी'],
  },
  action: {
    en: 'Take 3 slow breaths, drink a glass of water, and pick one 10-minute step you can do now.',
    hi: '3 गहरी साँसें लें, एक गिलास पानी पिएँ, और एक 10-मिनट का आसान कदम चुनें।',
    mr: '3 संथ श्वास घ्या, एक ग्लास पाणी प्या, आणि आता करता येईल असे 10 मिनिटांचे छोटे पाऊल निवडा.',
  },
};

export function analyzeOfflineBrainDump(text, lang = 'en') {
  const safeLang = ['en', 'hi', 'mr'].includes(lang) ? lang : 'en';
  const clean = String(text || '').trim();
  const urgent = detectCrisisText(clean);
  if (urgent) {
    return { urgent: true, emotions: [], control: [], outside: [], actions: [], cause: '', offline: true };
  }

  const emotions = Object.keys(EMOTION_MATCHERS).filter((k) => EMOTION_MATCHERS[k].test(clean)).slice(0, 3);
  const matched = TOPIC_RULES.filter((r) => r.re.test(clean));
  const control = [...new Set([
    ...matched.flatMap((m) => m.control[safeLang]),
    ...GENERAL_FALLBACK.control[safeLang],
  ])].slice(0, 5);
  const outside = [...new Set([
    ...matched.flatMap((m) => m.outside[safeLang]),
    ...GENERAL_FALLBACK.outside[safeLang],
  ])].slice(0, 5);
  const action = matched[0]?.action[safeLang] || GENERAL_FALLBACK.action[safeLang];

  return {
    urgent: false,
    offline: true,
    emotions,
    cause: safeLang === 'hi'
      ? 'यह विश्लेषण 100% आपके डिवाइस पर किया गया है।'
      : safeLang === 'mr'
        ? 'हे विश्लेषण 100% तुमच्या डिव्हाइसवर केले आहे.'
        : 'Read privately on this device — zero data left your browser.',
    control: control.map((textItem) => ({ text: textItem })),
    outside: outside.map((textItem) => ({ text: textItem })),
    actions: [action],
  };
}
