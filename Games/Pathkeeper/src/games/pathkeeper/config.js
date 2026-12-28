export const GAME_ID = 'Pathkeeper';

export const DIFFICULTIES = {
  easy: {
    id: 'easy',
    label: 'Easy',
    description: '4×4 grid, shorter routes, steady pace. Great for warming up spatial recall.',
    gridSize: 4,
    baseLength: 3,
    maxLength: 8,
    roundsPerLengthStep: 2,
    illuminateMs: 650,
    gapMs: 180,
    branchPauseMs: 420,
    baseTurnBias: 0.25,
    maxTurnBias: 0.65,
    branchStartRound: 6,
    secondBranchRound: null,
    maxBranchLength: 2,
    scoreMultiplier: 1,
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    description: '5×5 grid, sharper turns, and branching paths from round 4.',
    gridSize: 5,
    baseLength: 4,
    maxLength: 11,
    roundsPerLengthStep: 2,
    illuminateMs: 500,
    gapMs: 150,
    branchPauseMs: 380,
    baseTurnBias: 0.5,
    maxTurnBias: 0.85,
    branchStartRound: 4,
    secondBranchRound: 9,
    maxBranchLength: 3,
    scoreMultiplier: 1.5,
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    description: '6×6 grid, brisk cadence, complex spatial turns, and early multi-branching.',
    gridSize: 6,
    baseLength: 5,
    maxLength: 14,
    roundsPerLengthStep: 1,
    illuminateMs: 390,
    gapMs: 120,
    branchPauseMs: 340,
    baseTurnBias: 0.7,
    maxTurnBias: 0.92,
    branchStartRound: 3,
    secondBranchRound: 6,
    maxBranchLength: 3,
    scoreMultiplier: 2,
  },
};

/**
 * Computes progressive challenge parameters for a given difficulty and round (1-based).
 */
export function getRoundParameters(difficultyId, round) {
  const cfg = DIFFICULTIES[difficultyId] || DIFFICULTIES.easy;
  const safeRound = Math.max(1, round);

  const lengthIncrease = Math.floor((safeRound - 1) / cfg.roundsPerLengthStep);
  const mainLength = Math.min(cfg.maxLength, cfg.baseLength + lengthIncrease);

  const turnProgress = Math.min(1, (safeRound - 1) / 8);
  const turnBias = cfg.baseTurnBias + (cfg.maxTurnBias - cfg.baseTurnBias) * turnProgress;

  // Slightly tighten illumination only gently, keeping spatial memory as the primary challenge
  const timingReduction = Math.min(60, (safeRound - 1) * 5);
  const illuminateMs = Math.max(320, cfg.illuminateMs - timingReduction);

  const branches = [];
  if (cfg.branchStartRound && safeRound >= cfg.branchStartRound) {
    const firstBranchLen = Math.min(
      cfg.maxBranchLength,
      2 + Math.floor((safeRound - cfg.branchStartRound) / 3)
    );
    branches.push(firstBranchLen);
  }
  if (cfg.secondBranchRound && safeRound >= cfg.secondBranchRound) {
    const secondBranchLen = Math.min(
      cfg.maxBranchLength,
      2 + Math.floor((safeRound - cfg.secondBranchRound) / 4)
    );
    branches.push(secondBranchLen);
  }

  return {
    gridSize: cfg.gridSize,
    mainLength,
    branches,
    turnBias,
    illuminateMs,
    gapMs: cfg.gapMs,
    branchPauseMs: cfg.branchPauseMs,
    scoreMultiplier: cfg.scoreMultiplier,
  };
}
