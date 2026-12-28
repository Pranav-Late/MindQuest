/**
 * Signal Search Core Engine
 *
 * Pure game-logic module: level progression, grid generation, conditional rule
 * evaluation, accuracy-first scoring, and performance feedback.
 */

import { SYMBOL_FAMILIES, FAMILY_KEYS } from './symbols.js';

export const LEVEL_CONFIGS = [
  {
    level: 1,
    name: 'Basic Search',
    gridSize: 5,
    targetCount: 5,
    mode: 'single',
    similarity: 'low',
    description: 'Small grid with clearly distinguishable distractors.',
  },
  {
    level: 2,
    name: 'Increased Density',
    gridSize: 7,
    targetCount: 10,
    mode: 'single',
    similarity: 'medium',
    description: 'Larger grid with more symbols and varied distractors.',
  },
  {
    level: 3,
    name: 'Visual Similarity',
    gridSize: 8,
    targetCount: 12,
    mode: 'single',
    similarity: 'high',
    description: 'Includes visually similar symbols from the same shape family.',
  },
  {
    level: 4,
    name: 'Multiple Targets',
    gridSize: 9,
    targetCount: 14,
    mode: 'multi',
    similarity: 'high',
    description: 'Identify two distinct target symbols simultaneously.',
  },
  {
    level: 5,
    name: 'Conditional Search',
    gridSize: 10,
    targetCount: 10,
    mode: 'conditional',
    similarity: 'high',
    description: 'Select the primary target only when adjacent to the secondary symbol.',
  },
];

export function getLevelConfig(level) {
  return LEVEL_CONFIGS.find((cfg) => cfg.level === level) || LEVEL_CONFIGS[0];
}

function pickRandom(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getOrthogonalNeighbors(index, gridSize) {
  const row = Math.floor(index / gridSize);
  const col = index % gridSize;
  const neighbors = [];
  if (row > 0) neighbors.push((row - 1) * gridSize + col);
  if (row < gridSize - 1) neighbors.push((row + 1) * gridSize + col);
  if (col > 0) neighbors.push(row * gridSize + (col - 1));
  if (col < gridSize - 1) neighbors.push(row * gridSize + (col + 1));
  return neighbors;
}

function generateConditionalRound(config, rng) {
  const totalCells = config.gridSize * config.gridSize;
  const shuffledFamilies = shuffleInPlace([...FAMILY_KEYS], rng);
  const primaryFamily = shuffledFamilies[0];
  const secondaryFamily = shuffledFamilies[1];
  const otherFamilies = shuffledFamilies.slice(2);

  const primarySymbol = SYMBOL_FAMILIES[primaryFamily][0];
  const secondarySymbol = SYMBOL_FAMILIES[secondaryFamily][0];

  const similarDistractors = SYMBOL_FAMILIES[primaryFamily].slice(1);
  const unrelatedDistractors = otherFamilies.flatMap((key) => SYMBOL_FAMILIES[key].slice(0, 2));

  // Place valid primary+secondary pairs, trap primaries (isolated from secondary), and distractors
  const cells = new Array(totalCells).fill(null);
  const allIndices = shuffleInPlace(
    Array.from({ length: totalCells }, (_, i) => i),
    rng
  );

  // Place ~8-10 secondary anchor symbols first, then attach primary targets adjacent to them
  const anchorCount = 9;
  const anchorIndices = [];
  for (const idx of allIndices) {
    if (anchorIndices.length >= anchorCount) break;
    // Keep anchors slightly spaced so pairs are clean
    const neighbors = getOrthogonalNeighbors(idx, config.gridSize);
    if (neighbors.some((n) => cells[n] === null)) {
      cells[idx] = secondarySymbol.char;
      anchorIndices.push(idx);
    }
  }

  let placedValidTargets = 0;
  for (const anchorIdx of anchorIndices) {
    if (placedValidTargets >= config.targetCount) break;
    const freeNeighbors = getOrthogonalNeighbors(anchorIdx, config.gridSize).filter((n) => cells[n] === null);
    if (freeNeighbors.length > 0) {
      const targetIdx = pickRandom(freeNeighbors, rng);
      cells[targetIdx] = primarySymbol.char;
      placedValidTargets += 1;
    }
  }

  // Place trap primary symbols that have NO orthogonal secondary neighbor
  let trapsPlaced = 0;
  const desiredTraps = 7;
  for (const idx of allIndices) {
    if (trapsPlaced >= desiredTraps) break;
    if (cells[idx] !== null) continue;
    const neighbors = getOrthogonalNeighbors(idx, config.gridSize);
    const touchesSecondary = neighbors.some((n) => cells[n] === secondarySymbol.char);
    if (!touchesSecondary) {
      cells[idx] = primarySymbol.char;
      trapsPlaced += 1;
    }
  }

  // Fill remaining cells with similar & unrelated distractors (never secondarySymbol near traps)
  for (let i = 0; i < totalCells; i += 1) {
    if (cells[i] !== null) continue;
    const useSimilar = rng() < 0.45 && similarDistractors.length > 0;
    const chosen = useSimilar ? pickRandom(similarDistractors, rng) : pickRandom(unrelatedDistractors, rng);
    cells[i] = chosen.char;
  }

  // Compute exact ground-truth targets from the final grid
  const targetIndices = [];
  for (let i = 0; i < totalCells; i += 1) {
    if (cells[i] === primarySymbol.char) {
      const neighbors = getOrthogonalNeighbors(i, config.gridSize);
      if (neighbors.some((n) => cells[n] === secondarySymbol.char)) {
        targetIndices.push(i);
      }
    }
  }

  return {
    level: config.level,
    levelName: config.name,
    mode: config.mode,
    gridSize: config.gridSize,
    cells,
    targets: [primarySymbol.char],
    secondaryTarget: secondarySymbol.char,
    instruction: `Select every ${primarySymbol.char} that is directly next to (up, down, left, or right) a ${secondarySymbol.char}.`,
    targetIndices,
    totalTargets: targetIndices.length,
  };
}

/**
 * Generate a Signal Search round for the given level (1-5).
 * @param {number} level
 * @param {() => number} [rng]
 */
export function generateRound(level = 1, rng = Math.random) {
  const config = getLevelConfig(level);

  if (config.mode === 'conditional') {
    return generateConditionalRound(config, rng);
  }

  const totalCells = config.gridSize * config.gridSize;
  const shuffledFamilies = shuffleInPlace([...FAMILY_KEYS], rng);
  const primaryFamily = shuffledFamilies[0];
  const secondaryFamily = shuffledFamilies[1];
  const otherFamilies = shuffledFamilies.slice(2);

  const primaryTarget = SYMBOL_FAMILIES[primaryFamily][0];
  const targets = [primaryTarget.char];

  let secondTarget = null;
  if (config.mode === 'multi') {
    secondTarget = SYMBOL_FAMILIES[secondaryFamily][0];
    targets.push(secondTarget.char);
  }

  // Build distractor pool based on similarity level
  let distractorPool = [];
  if (config.similarity === 'low') {
    distractorPool = otherFamilies.slice(0, 3).map((key) => SYMBOL_FAMILIES[key][0].char);
  } else if (config.similarity === 'medium') {
    const similar = SYMBOL_FAMILIES[primaryFamily].slice(1, 2).map((s) => s.char);
    const others = otherFamilies.flatMap((key) => SYMBOL_FAMILIES[key].slice(0, 2).map((s) => s.char));
    distractorPool = [...similar, ...others];
  } else {
    const similarPrimary = SYMBOL_FAMILIES[primaryFamily].slice(1).map((s) => s.char);
    const similarSecondary =
      config.mode === 'multi' ? SYMBOL_FAMILIES[secondaryFamily].slice(1).map((s) => s.char) : [];
    const others = otherFamilies.flatMap((key) => SYMBOL_FAMILIES[key].slice(0, 2).map((s) => s.char));
    distractorPool = [...similarPrimary, ...similarPrimary, ...similarSecondary, ...others];
  }

  const cells = [];
  if (config.mode === 'multi') {
    const firstCount = Math.ceil(config.targetCount / 2);
    const secondCount = config.targetCount - firstCount;
    for (let i = 0; i < firstCount; i += 1) cells.push(targets[0]);
    for (let i = 0; i < secondCount; i += 1) cells.push(targets[1]);
  } else {
    for (let i = 0; i < config.targetCount; i += 1) cells.push(targets[0]);
  }

  while (cells.length < totalCells) {
    cells.push(pickRandom(distractorPool, rng));
  }

  shuffleInPlace(cells, rng);

  const targetSet = new Set(targets);
  const targetIndices = [];
  cells.forEach((char, idx) => {
    if (targetSet.has(char)) targetIndices.push(idx);
  });

  const instruction =
    config.mode === 'multi'
      ? `Find and select every ${targets[0]} and every ${targets[1]} in the grid.`
      : `Find and select every ${targets[0]} in the grid.`;

  return {
    level: config.level,
    levelName: config.name,
    mode: config.mode,
    gridSize: config.gridSize,
    cells,
    targets,
    secondaryTarget: null,
    instruction,
    targetIndices,
    totalTargets: targetIndices.length,
  };
}

/**
 * Evaluate player selections for a round.
 * Uses accuracy-first scoring so fast careless clicking is not rewarded.
 */
export function evaluateRound(round, selectedIndices, completionTimeMs = 0) {
  const targetSet = new Set(round.targetIndices);
  const selectedSet = new Set(selectedIndices);

  let correctSelections = 0;
  let incorrectSelections = 0;
  let missedTargets = 0;

  const cellStates = round.cells.map((_, idx) => {
    const isTarget = targetSet.has(idx);
    const isSelected = selectedSet.has(idx);

    if (isTarget && isSelected) {
      correctSelections += 1;
      return 'hit';
    }
    if (!isTarget && isSelected) {
      incorrectSelections += 1;
      return 'false-alarm';
    }
    if (isTarget && !isSelected) {
      missedTargets += 1;
      return 'missed';
    }
    return 'neutral';
  });

  const totalTargets = round.totalTargets;
  const accuracy = Math.round((correctSelections / Math.max(1, totalTargets + incorrectSelections)) * 100);
  const hitRate = Math.round((correctSelections / Math.max(1, totalTargets)) * 100);

  const baseScore = round.level * 150 * (accuracy / 100);
  const hitPoints = correctSelections * 25;
  const penalties = incorrectSelections * 30 + missedTargets * 20;
  const speedBonus =
    accuracy >= 70 ? Math.max(0, Math.round(80 - (Math.max(0, completionTimeMs) / 1000) * 1.2)) : 0;

  const score = Math.max(0, Math.round(baseScore + hitPoints - penalties + speedBonus));

  let feedback = '';
  if (accuracy === 100) {
    feedback = 'Sharp focus! You identified every target with zero false selections.';
  } else if (accuracy >= 85) {
    feedback =
      missedTargets > 0
        ? `Strong selective attention! Only ${missedTargets} target${missedTargets > 1 ? 's' : ''} slipped past.`
        : `Great precision! Watch out for visually similar distractors (${incorrectSelections} false selection${incorrectSelections > 1 ? 's' : ''}).`;
  } else if (accuracy >= 65) {
    feedback =
      'Good effort. Slowing down slightly to double-check similar shapes can boost your accuracy.';
  } else {
    feedback =
      'Dense distractors can be tricky! Scan row by row and verify each symbol before selecting.';
  }

  return {
    level: round.level,
    levelName: round.levelName,
    correctSelections,
    incorrectSelections,
    missedTargets,
    totalTargets,
    accuracy,
    hitRate,
    score,
    completionTimeMs: Math.max(0, Math.round(completionTimeMs)),
    feedback,
    cellStates,
  };
}
