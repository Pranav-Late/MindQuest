/* ==========================================================================
   Word Burst — Validation, Scoring, Set Rotation & Persistence Helpers
   Supports English (Latin), Hindi & Marathi (Devanagari NFC normalization,
   nukta/chandrabindu folding, and spelling-variant deduplication).
   ========================================================================== */

import { WORD_BURST_CONFIG, UI_TEXT } from './wordBurstUI.js';
import { EN_PROMPTS, EN_PRACTICE_PROMPT } from './wordBurstEn.js';
import { HI_PROMPTS, HI_PRACTICE_PROMPT } from './wordBurstHi.js';
import { MR_PROMPTS, MR_PRACTICE_PROMPT } from './wordBurstMr.js';

const BANKS = { en: EN_PROMPTS, hi: HI_PROMPTS, mr: MR_PROMPTS };
const PRACTICE = { en: EN_PRACTICE_PROMPT, hi: HI_PRACTICE_PROMPT, mr: MR_PRACTICE_PROMPT };

export function getPracticePrompt(lang) {
  return PRACTICE[lang] || EN_PRACTICE_PROMPT;
}

export function getPromptForSession(lang, mode, difficulty, setIndex = 0) {
  const bank = BANKS[lang] || EN_PROMPTS;
  const list = bank?.[mode]?.[difficulty] || EN_PROMPTS.category.easy;
  return list[Math.abs(setIndex) % list.length];
}

export function getPromptSetCount(lang, mode, difficulty) {
  const bank = BANKS[lang] || EN_PROMPTS;
  return bank?.[mode]?.[difficulty]?.length || 1;
}

/**
 * Normalizes Latin and Devanagari text for consistent, forgiving matching.
 * - Trims punctuation & whitespace
 * - NFC Unicode normalization
 * - Folds Devanagari nukta (़) and chandrabindu (ँ) -> anusvara (ं)
 * - Removes visarga in duplicate keys where appropriate? Keeps core letters
 */
export function normalizeWord(raw, lang = 'en') {
  if (!raw || typeof raw !== 'string') return '';
  let s = raw.normalize('NFC').trim();
  // Strip wrapping punctuation / zero-width chars
  s = s.replace(/[\u200B-\u200D\uFEFF]/g, '');
  s = s.replace(/^[\s.,!?;:'"“”‘’()[\]{}।॥\-–—]+|[\s.,!?;:'"“”‘’()[\]{}।॥\-–—]+$/g, '');
  s = s.replace(/\s+/g, '');

  if (lang === 'en') {
    return s.toLowerCase();
  }
  // Devanagari normalization: fold nukta (U+093C) and chandrabindu (U+0901 -> U+0902)
  s = s.replace(/\u093C/g, '');
  s = s.replace(/\u0901/g, '\u0902');
  return s;
}

/** Returns approximate grapheme/syllable-friendly character count */
export function countChars(word) {
  return Array.from((word || '').normalize('NFC').replace(/\s+/g, '')).length;
}

/** Script check so players clearly get feedback if typing in wrong language script */
export function matchesExpectedScript(word, lang) {
  if (!word) return false;
  if (lang === 'en') {
    return /^[A-Za-z][A-Za-z\-']*$/.test(word.trim());
  }
  // Devanagari Unicode block U+0900–U+097F
  return /[\u0900-\u097F]/.test(word) && !/[A-Za-z]/.test(word);
}

/**
 * Lightweight offline plausibility check so open-vocabulary modes
 * (Letter Sprint, Story Chain, Word Association) accept real words like "men"
 * while filtering obvious keyboard mashing / gibberish.
 */
export function isPlausibleWord(norm, lang) {
  if (!norm) return false;
  if (lang === 'en') {
    // Reject 3+ identical letters in a row (e.g., "mmm", "maaaa")
    if (/(.)\1\1/.test(norm)) return false;
    // English words need a primary vowel (a, e, i, o, u), or be a known y-only English word
    const Y_ONLY_WORDS = new Set([
      'my', 'by', 'try', 'cry', 'dry', 'fly', 'fry', 'ply', 'pry', 'shy', 'sky', 'sly',
      'spy', 'sty', 'thy', 'why', 'gym', 'lynx', 'myth', 'sync', 'spry', 'hymn', 'cyst',
      'crypt', 'glyph', 'lymph', 'nymph', 'pygmy', 'tryst', 'rhythm', 'flyby', 'shyly',
      'slyly', 'dryly', 'wry', 'wryly', 'cwm', 'syzygy', 'gypsy', 'myrrh', 'psych',
    ]);
    if (!/[aeiou]/.test(norm) && !Y_ONLY_WORDS.has(norm)) return false;
    // Reject 5+ consecutive consonants (keyboard mash like "msdfgh")
    if (/[^aeiouy]{5,}/.test(norm)) return false;
    return true;
  }
  // Devanagari: reject 3+ identical characters in a row
  if (/(.)\1\1/.test(norm)) return false;
  // Must contain at least one Devanagari consonant/vowel base letter (U+0905–U+0939)
  return /[\u0905-\u0939]/.test(norm);
}

/**
 * Validates one submitted word against the active prompt, language, mode,
 * restriction, and already-submitted canonical keys.
 */
export function validateWordSubmission({
  rawInput,
  lang,
  mode,
  difficulty,
  prompt,
  seenCanonKeys,
}) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const cleaned = (rawInput || '').trim();
  const norm = normalizeWord(cleaned, lang);

  if (!norm) {
    return { status: 'empty', message: t.feedback.empty };
  }

  if (!matchesExpectedScript(cleaned, lang)) {
    return { status: 'invalid', reason: 'wrong_script', message: t.feedback.wrongScript };
  }

  // Min length check (prompt restriction overrides difficulty default)
  const diffMin = WORD_BURST_CONFIG.difficulties[difficulty]?.minWordLen || 2;
  const minLen =
    prompt.restriction?.type === 'minLen' ? Math.max(diffMin, prompt.restriction.value) : diffMin;
  if (countChars(norm) < minLen) {
    return {
      status: 'invalid',
      reason: 'too_short',
      message: t.feedback.tooShort(minLen),
    };
  }

  // Starting letter rule for Letter Sprint
  if (mode === 'letter') {
    const expectedLetter = normalizeWord(prompt.letter || prompt.target.charAt(0), lang);
    if (!norm.startsWith(expectedLetter)) {
      return {
        status: 'invalid',
        reason: 'wrong_letter',
        message: t.feedback.wrongLetter(prompt.letter || prompt.target.charAt(0)),
      };
    }
  }

  // Build normalized bank & variant map
  const bankSet = new Set((prompt.words || []).map((w) => normalizeWord(w, lang)));
  const variantMap = {};
  Object.entries(prompt.variants || {}).forEach(([k, v]) => {
    variantMap[normalizeWord(k, lang)] = normalizeWord(v, lang);
  });

  // Also accept normalized matches that drop trailing Marathi/Hindi anusvara/halant or simple plural
  let matchedCanon = null;
  let usedVariant = false;

  if (variantMap[norm]) {
    matchedCanon = variantMap[norm];
    usedVariant = true;
  } else if (bankSet.has(norm)) {
    matchedCanon = norm;
  } else if (lang === 'en') {
    if (norm.endsWith('s') && bankSet.has(norm.slice(0, -1))) {
      matchedCanon = norm.slice(0, -1);
      usedVariant = true;
    } else if (norm.endsWith('es') && bankSet.has(norm.slice(0, -2))) {
      matchedCanon = norm.slice(0, -2);
      usedVariant = true;
    }
  }

  // Duplicate check BEFORE non-bank rejection if they already planted it
  const dupKey = matchedCanon || norm;
  if (seenCanonKeys.has(dupKey)) {
    return { status: 'duplicate', word: cleaned, canon: dupKey, message: t.feedback.duplicate(cleaned) };
  }

  // Mode-specific acceptance rules
  if (mode === 'letter') {
    // Accept ANY plausible dictionary-style word starting with the target letter
    // (e.g. "men" for M), while rejecting keyboard-mash gibberish.
    const isVerified = Boolean(matchedCanon);
    if (!isVerified && !isPlausibleWord(norm, lang)) {
      return {
        status: 'invalid',
        reason: 'gibberish',
        message: t.feedback.gibberish(cleaned),
      };
    }
    return {
      status: 'valid',
      word: cleaned,
      canon: dupKey,
      isVerifiedLink: isVerified,
      bonusPoints: isVerified ? 1.0 : 0.9,
      message: t.feedback.valid(cleaned),
    };
  }

  if (mode === 'story' || mode === 'association') {
    // Transparent rule: curated words earn verified blooms;
    // any other plausible dictionary-style word in the target language is also accepted.
    const isVerifiedLink = Boolean(matchedCanon);
    if (!isVerifiedLink && !isPlausibleWord(norm, lang)) {
      return {
        status: 'invalid',
        reason: 'gibberish',
        message: t.feedback.gibberish(cleaned),
      };
    }
    return {
      status: 'valid',
      word: cleaned,
      canon: dupKey,
      isVerifiedLink,
      bonusPoints: isVerifiedLink ? 1.0 : 0.75,
      message:
        mode === 'story' && isVerifiedLink
          ? t.feedback.validStoryLink(cleaned)
          : t.feedback.valid(cleaned),
    };
  }

  if (matchedCanon) {
    return {
      status: 'valid',
      word: cleaned,
      canon: matchedCanon,
      isVerifiedLink: true,
      bonusPoints: 1.0,
      message: usedVariant
        ? t.feedback.validVariant(cleaned, matchedCanon)
        : t.feedback.valid(cleaned),
    };
  }

  return {
    status: 'invalid',
    reason: 'not_in_bank',
    message: t.feedback.notInBank(cleaned),
  };
}

/**
 * Deterministic scoring out of 100 based on:
 * - Valid word goal completion (up to 70 pts)
 * - Accuracy ratio (up to 20 pts)
 * - Fluency pace bonus / streak bonus (up to 10 pts)
 * - Small penalty for hints (-4 pts each)
 */
export function calculateWordBurstScore({
  validCount,
  verifiedCount,
  invalidCount,
  duplicateCount,
  targetGoal,
  timeUsedSeconds,
  timeLimitSeconds,
  hintsUsed,
}) {
  const goalRatio = targetGoal > 0 ? Math.min(1, validCount / targetGoal) : 0;
  const fluencyPts = Math.round(goalRatio * 70);

  const qualityWeight =
    validCount > 0 ? Math.max(0.6, Math.min(1, verifiedCount / validCount)) : 0;
  const adjustedFluencyPts = Math.round(fluencyPts * (0.85 + 0.15 * qualityWeight));

  const totalAttempts = validCount + invalidCount + duplicateCount;
  const accuracy = totalAttempts > 0 ? Math.round((validCount / totalAttempts) * 100) : 0;
  const accuracyPts = Math.round((accuracy / 100) * 20);

  const extraWords = Math.max(0, validCount - targetGoal);
  const paceBonus = Math.min(10, extraWords * 3 + (validCount >= targetGoal && timeUsedSeconds < timeLimitSeconds ? 4 : 0));

  const hintPenalty = hintsUsed * 4;
  const score = Math.max(0, Math.min(100, adjustedFluencyPts + accuracyPts + paceBonus - hintPenalty));

  const wpm =
    timeUsedSeconds > 0 ? Number(((validCount / timeUsedSeconds) * 60).toFixed(1)) : 0;

  return {
    score,
    accuracy,
    wpm,
    gardenStageIndex: Math.min(
      4,
      validCount === 0 ? 0 : validCount < 2 ? 1 : validCount < targetGoal * 0.65 ? 2 : validCount < targetGoal ? 3 : 4
    ),
  };
}

/* ==========================================================================
   Per-User Session History & Word Collection Journal (localStorage)
   ========================================================================== */
const STORAGE_PREFIX = 'mindquest_word_burst_v1_';

function getStorageKey(user) {
  return `${STORAGE_PREFIX}${user?.id || 'guest'}`;
}

export function loadWordBurstHistory(user) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(user));
    if (!raw) return { sessions: [], journal: { en: [], hi: [], mr: [] }, nextSetIndex: {} };
    const parsed = JSON.parse(raw);
    return {
      sessions: Array.isArray(parsed?.sessions) ? parsed.sessions : [],
      journal: {
        en: Array.isArray(parsed?.journal?.en) ? parsed.journal.en : [],
        hi: Array.isArray(parsed?.journal?.hi) ? parsed.journal.hi : [],
        mr: Array.isArray(parsed?.journal?.mr) ? parsed.journal.mr : [],
      },
      nextSetIndex: parsed?.nextSetIndex || {},
    };
  } catch {
    return { sessions: [], journal: { en: [], hi: [], mr: [] }, nextSetIndex: {} };
  }
}

export function saveWordBurstSession(user, result, bloomedWords) {
  const current = loadWordBurstHistory(user);
  const rotationKey = `${result.language}_${result.mode}_${result.difficulty}`;
  const langJournal = new Set(current.journal[result.language] || []);
  bloomedWords.forEach((w) => langJournal.add(w));

  const updated = {
    sessions: [
      {
        language: result.language,
        mode: result.mode,
        difficulty: result.difficulty,
        promptId: result.promptId,
        setIndex: result.setIndex,
        score: result.score,
        validWords: result.validWords,
        accuracy: result.accuracy,
        wpm: result.wpm,
        confidenceBefore: result.confidenceBefore,
        confidenceAfter: result.confidenceAfter,
        sharpnessBefore: result.sharpnessBefore,
        completedAt: result.completedAt,
      },
      ...current.sessions,
    ].slice(0, 40),
    journal: {
      ...current.journal,
      [result.language]: Array.from(langJournal).slice(-120),
    },
    nextSetIndex: {
      ...current.nextSetIndex,
      [rotationKey]: (current.nextSetIndex[rotationKey] || 0) + 1,
    },
  };

  try {
    window.localStorage.setItem(getStorageKey(user), JSON.stringify(updated));
  } catch {
    // Ignore quota errors
  }
  return updated;
}

export function getPreviousComparableSession(history, language, mode, difficulty) {
  if (!history?.sessions?.length) return null;
  // Prefer same language + mode + difficulty, else same language
  return (
    history.sessions.find(
      (s) => s.language === language && s.mode === mode && s.difficulty === difficulty
    ) ||
    history.sessions.find((s) => s.language === language) ||
    null
  );
}

export function getPersonalBest(history, language) {
  const sameLang = (history?.sessions || []).filter((s) => s.language === language);
  if (sameLang.length === 0) return 0;
  return Math.max(...sameLang.map((s) => s.score || 0));
}
