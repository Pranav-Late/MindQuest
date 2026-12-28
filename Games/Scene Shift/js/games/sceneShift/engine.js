import { SCENE_OBJECTS } from './objects.js';

export const CHANGE_TYPES = {
  DISAPPEARED: 'disappeared',
  APPEARED: 'appeared',
  MOVED: 'moved',
};

export const CHANGE_TYPE_LABELS = {
  [CHANGE_TYPES.DISAPPEARED]: 'Disappeared',
  [CHANGE_TYPES.APPEARED]: 'Appeared',
  [CHANGE_TYPES.MOVED]: 'Moved',
};

export const DIFFICULTY_CONFIGS = {
  easy: {
    id: 'easy',
    label: 'Easy',
    minObjects: 5,
    maxObjects: 6,
    minChanges: 1,
    maxChanges: 1,
    observationSeconds: 8,
    cols: 4,
    rows: 3,
    summary: '5–6 objects · 1 change · 8s',
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    minObjects: 8,
    maxObjects: 10,
    minChanges: 2,
    maxChanges: 2,
    observationSeconds: 7,
    cols: 5,
    rows: 4,
    summary: '8–10 objects · 2 changes · 7s',
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    minObjects: 12,
    maxObjects: 15,
    minChanges: 3,
    maxChanges: 4,
    observationSeconds: 5,
    cols: 5,
    rows: 4,
    summary: '12–15 objects · 3–4 changes · 5s',
  },
};

function randomInt(min, max, rng = Math.random) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function shuffle(array, rng = Math.random) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function manhattanDistance(slotA, slotB, cols) {
  const rowA = Math.floor(slotA / cols);
  const colA = slotA % cols;
  const rowB = Math.floor(slotB / cols);
  const colB = slotB % cols;
  return Math.abs(rowA - rowB) + Math.abs(colA - colB);
}

/**
 * Validates that a generated round has no duplicate objects, no slot collisions,
 * and exact consistency between originalItems, modifiedItems, and expectedChanges.
 */
export function validateRound(round) {
  if (!round) return { valid: false, reason: 'Round is missing.' };

  const origIds = round.originalItems.map((i) => i.objectId);
  const modIds = round.modifiedItems.map((i) => i.objectId);
  const origSlots = round.originalItems.map((i) => i.slot);
  const modSlots = round.modifiedItems.map((i) => i.slot);

  if (new Set(origIds).size !== origIds.length) {
    return { valid: false, reason: 'Duplicate objectId in original scene.' };
  }
  if (new Set(modIds).size !== modIds.length) {
    return { valid: false, reason: 'Duplicate objectId in modified scene.' };
  }
  if (new Set(origSlots).size !== origSlots.length) {
    return { valid: false, reason: 'Slot collision in original scene.' };
  }
  if (new Set(modSlots).size !== modSlots.length) {
    return { valid: false, reason: 'Slot collision in modified scene.' };
  }

  const origMap = new Map(round.originalItems.map((i) => [i.objectId, i]));
  const modMap = new Map(round.modifiedItems.map((i) => [i.objectId, i]));

  for (const change of round.expectedChanges) {
    if (change.type === CHANGE_TYPES.DISAPPEARED) {
      if (!origMap.has(change.objectId) || modMap.has(change.objectId)) {
        return { valid: false, reason: `Invalid disappeared change for ${change.objectId}.` };
      }
    } else if (change.type === CHANGE_TYPES.APPEARED) {
      if (origMap.has(change.objectId) || !modMap.has(change.objectId)) {
        return { valid: false, reason: `Invalid appeared change for ${change.objectId}.` };
      }
    } else if (change.type === CHANGE_TYPES.MOVED) {
      const orig = origMap.get(change.objectId);
      const mod = modMap.get(change.objectId);
      if (!orig || !mod || orig.slot === mod.slot) {
        return { valid: false, reason: `Invalid moved change for ${change.objectId}.` };
      }
    } else {
      return { valid: false, reason: `Unknown change type: ${change.type}` };
    }
  }

  return { valid: true };
}

/**
 * Generates a validated Scene Shift round for the given difficulty.
 */
export function generateRound(difficultyId = 'easy', options = {}) {
  const config = DIFFICULTY_CONFIGS[difficultyId] || DIFFICULTY_CONFIGS.easy;
  const rng = options.rng || Math.random;
  const forcedChangeType = options.forcedChangeType || null;
  const totalSlots = config.cols * config.rows;

  const objectCount = randomInt(config.minObjects, config.maxObjects, rng);
  const changeCount = randomInt(config.minChanges, config.maxChanges, rng);

  const pool = shuffle(SCENE_OBJECTS, rng);
  const chosenForOriginal = pool.slice(0, objectCount);
  const reservePool = pool.slice(objectCount);

  const allSlots = Array.from({ length: totalSlots }, (_, idx) => idx);
  const shuffledSlots = shuffle(allSlots, rng);

  const originalItems = chosenForOriginal.map((obj, idx) => ({
    objectId: obj.id,
    slot: shuffledSlots[idx],
  }));

  let freeSlots = shuffledSlots.slice(objectCount);
  let modifiedItems = originalItems.map((item) => ({ ...item }));
  const expectedChanges = [];

  // Select which change types to apply this round
  const availableTypes = [
    CHANGE_TYPES.DISAPPEARED,
    CHANGE_TYPES.APPEARED,
    CHANGE_TYPES.MOVED,
  ];

  // Track original objects not yet modified
  const untouchedOriginalIds = shuffle(
    originalItems.map((i) => i.objectId),
    rng
  );

  for (let i = 0; i < changeCount; i++) {
    let type = forcedChangeType || availableTypes[Math.floor(rng() * availableTypes.length)];

    // Ensure feasibility if freeSlots or reservePool are tight
    if (type === CHANGE_TYPES.APPEARED && (freeSlots.length === 0 || reservePool.length === 0)) {
      type = CHANGE_TYPES.DISAPPEARED;
    }
    if (type === CHANGE_TYPES.MOVED && freeSlots.length === 0) {
      type = CHANGE_TYPES.DISAPPEARED;
    }

    if (type === CHANGE_TYPES.DISAPPEARED) {
      const targetId = untouchedOriginalIds.pop();
      if (!targetId) break;
      const targetItem = modifiedItems.find((item) => item.objectId === targetId);
      modifiedItems = modifiedItems.filter((item) => item.objectId !== targetId);
      freeSlots.push(targetItem.slot);
      expectedChanges.push({
        objectId: targetId,
        type: CHANGE_TYPES.DISAPPEARED,
        fromSlot: targetItem.slot,
        toSlot: null,
      });
    } else if (type === CHANGE_TYPES.APPEARED) {
      const newObj = reservePool.shift();
      const targetSlot = freeSlots.shift();
      if (!newObj || targetSlot === undefined) break;
      modifiedItems.push({
        objectId: newObj.id,
        slot: targetSlot,
      });
      expectedChanges.push({
        objectId: newObj.id,
        type: CHANGE_TYPES.APPEARED,
        fromSlot: null,
        toSlot: targetSlot,
      });
    } else if (type === CHANGE_TYPES.MOVED) {
      const targetId = untouchedOriginalIds.pop();
      if (!targetId || freeSlots.length === 0) break;
      const item = modifiedItems.find((m) => m.objectId === targetId);
      const fromSlot = item.slot;

      // Prefer a destination slot with Manhattan distance >= 2 so the move is clear
      const distantSlots = freeSlots.filter((s) => manhattanDistance(fromSlot, s, config.cols) >= 2);
      const candidateSlots = distantSlots.length > 0 ? distantSlots : freeSlots;
      const chosenSlot = candidateSlots[Math.floor(rng() * candidateSlots.length)];

      freeSlots = freeSlots.filter((s) => s !== chosenSlot);
      freeSlots.push(fromSlot);
      item.slot = chosenSlot;

      expectedChanges.push({
        objectId: targetId,
        type: CHANGE_TYPES.MOVED,
        fromSlot,
        toSlot: chosenSlot,
      });
    }
  }

  const round = {
    difficulty: config.id,
    cols: config.cols,
    rows: config.rows,
    observationSeconds: config.observationSeconds,
    originalItems,
    modifiedItems,
    expectedChanges,
  };

  const validation = validateRound(round);
  if (!validation.valid) {
    throw new Error(`Generated invalid round: ${validation.reason}`);
  }

  return round;
}

/**
 * Evaluates player selections against expected changes.
 * Scoring:
 *  - +100 pts per correct (objectId + changeType match)
 *  - -50 pts per incorrect selection (wrong object or wrong change type)
 *  - +50 pts perfect round bonus (all expected found, 0 incorrect)
 *  - Round score floored at 0
 * Accuracy:
 *  - correct / max(expectedCount, correct + incorrect) * 100
 */
export function evaluateRound(round, playerSelections) {
  const expectedMap = new Map(round.expectedChanges.map((c) => [c.objectId, c]));

  // Deduplicate player selections by objectId
  const uniqueSelections = [];
  const seenIds = new Set();
  for (const sel of playerSelections) {
    if (!sel || !sel.objectId || seenIds.has(sel.objectId)) continue;
    seenIds.add(sel.objectId);
    uniqueSelections.push({ objectId: sel.objectId, type: sel.type });
  }

  let correctCount = 0;
  let incorrectCount = 0;
  const details = [];
  const matchedExpectedIds = new Set();

  for (const sel of uniqueSelections) {
    const expected = expectedMap.get(sel.objectId);
    if (expected && expected.type === sel.type) {
      correctCount++;
      matchedExpectedIds.add(sel.objectId);
      details.push({
        objectId: sel.objectId,
        status: 'correct',
        expectedType: expected.type,
        selectedType: sel.type,
        expected,
      });
    } else if (expected) {
      incorrectCount++;
      matchedExpectedIds.add(sel.objectId);
      details.push({
        objectId: sel.objectId,
        status: 'wrong_type',
        expectedType: expected.type,
        selectedType: sel.type,
        expected,
      });
    } else {
      incorrectCount++;
      details.push({
        objectId: sel.objectId,
        status: 'false_positive',
        expectedType: null,
        selectedType: sel.type,
        expected: null,
      });
    }
  }

  let missedCount = 0;
  for (const expected of round.expectedChanges) {
    if (!matchedExpectedIds.has(expected.objectId)) {
      missedCount++;
      details.push({
        objectId: expected.objectId,
        status: 'missed',
        expectedType: expected.type,
        selectedType: null,
        expected,
      });
    }
  }

  const expectedCount = round.expectedChanges.length;
  const denominator = Math.max(expectedCount, correctCount + incorrectCount);
  const accuracy = denominator > 0 ? Math.round((correctCount / denominator) * 100) : 100;

  const isPerfect = correctCount === expectedCount && incorrectCount === 0 && missedCount === 0;
  const rawScore = correctCount * 100 - incorrectCount * 50 + (isPerfect ? 50 : 0);
  const score = Math.max(0, rawScore);

  return {
    correctCount,
    incorrectCount,
    missedCount,
    expectedCount,
    accuracy,
    score,
    isPerfect,
    details,
  };
}
