/**
 * Generates connected, non-overlapping spatial routes (linear and branching) on an N×N grid.
 */

const DIRECTIONS = [
  { dr: -1, dc: 0 },
  { dr: 1, dc: 0 },
  { dr: 0, dc: -1 },
  { dr: 0, dc: 1 },
];

function cellKey(row, col) {
  return `${row},${col}`;
}

function inBounds(row, col, gridSize) {
  return row >= 0 && row < gridSize && col >= 0 && col < gridSize;
}

function getUnvisitedNeighbors(row, col, gridSize, visited) {
  const result = [];
  for (const dir of DIRECTIONS) {
    const nr = row + dir.dr;
    const nc = col + dir.dc;
    if (inBounds(nr, nc, gridSize) && !visited.has(cellKey(nr, nc))) {
      result.push({ row: nr, col: nc, dr: dir.dr, dc: dir.dc });
    }
  }
  return result;
}

function pickWeightedNeighbor(neighbors, prevDir, turnBias, rng) {
  if (neighbors.length === 1) return neighbors[0];

  const weights = neighbors.map((n) => {
    let w = 1;
    if (prevDir) {
      const isTurn = n.dr !== prevDir.dr || n.dc !== prevDir.dc;
      w *= isTurn ? 0.5 + turnBias * 2.0 : 1.5 - turnBias * 1.1;
    }
    return Math.max(0.1, w);
  });

  const total = weights.reduce((sum, w) => sum + w, 0);
  let r = rng() * total;
  for (let i = 0; i < neighbors.length; i++) {
    r -= weights[i];
    if (r <= 0) return neighbors[i];
  }
  return neighbors[neighbors.length - 1];
}

function growWalk(startRow, startCol, targetLength, gridSize, visited, turnBias, rng) {
  const path = [{ row: startRow, col: startCol }];
  const localVisited = new Set(visited);
  localVisited.add(cellKey(startRow, startCol));

  let prevDir = null;

  while (path.length < targetLength) {
    const curr = path[path.length - 1];
    const neighbors = getUnvisitedNeighbors(curr.row, curr.col, gridSize, localVisited);
    if (neighbors.length === 0) {
      return null;
    }

    // Prefer neighbors that aren't immediate dead ends when more steps remain
    const remaining = targetLength - path.length;
    let candidates = neighbors;
    if (remaining > 1) {
      const nonDeadEnd = neighbors.filter(
        (n) => getUnvisitedNeighbors(n.row, n.col, gridSize, localVisited).length > 0
      );
      if (nonDeadEnd.length > 0) {
        candidates = nonDeadEnd;
      }
    }

    const chosen = pickWeightedNeighbor(candidates, prevDir, turnBias, rng);
    prevDir = { dr: chosen.dr, dc: chosen.dc };
    path.push({ row: chosen.row, col: chosen.col });
    localVisited.add(cellKey(chosen.row, chosen.col));
  }

  return path;
}

function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Generates a route:
 * {
 *   gridSize: number,
 *   steps: Array<{ row: number, col: number, branchId: number, forkFromIndex: number | null }>,
 *   branchCount: number,
 *   mainLength: number
 * }
 */
export function generateRoute({
  gridSize,
  mainLength,
  branches = [],
  turnBias = 0.5,
  rng = Math.random,
}) {
  const maxAttempts = 60;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const startRow = Math.floor(rng() * gridSize);
    const startCol = Math.floor(rng() * gridSize);
    const visited = new Set();

    const mainWalk = growWalk(startRow, startCol, mainLength, gridSize, visited, turnBias, rng);
    if (!mainWalk) continue;

    for (const cell of mainWalk) {
      visited.add(cellKey(cell.row, cell.col));
    }

    const steps = mainWalk.map((cell) => ({
      row: cell.row,
      col: cell.col,
      branchId: 0,
      forkFromIndex: null,
    }));

    let branchCount = 0;
    let allBranchesSucceeded = true;

    for (let b = 0; b < branches.length; b++) {
      const branchLen = branches[b];
      // Prefer interior fork points on the main path (index 1 .. mainWalk.length - 2)
      const interiorIndices = [];
      for (let i = 1; i < mainWalk.length - 1; i++) {
        interiorIndices.push(i);
      }
      shuffleInPlace(interiorIndices, rng);

      let branchWalk = null;
      let forkIndex = null;

      for (const idx of interiorIndices) {
        const forkCell = mainWalk[idx];
        const adj = getUnvisitedNeighbors(forkCell.row, forkCell.col, gridSize, visited);
        shuffleInPlace(adj, rng);

        for (const startNeighbor of adj) {
          const candidate = growWalk(
            startNeighbor.row,
            startNeighbor.col,
            branchLen,
            gridSize,
            visited,
            turnBias,
            rng
          );
          if (candidate) {
            branchWalk = candidate;
            forkIndex = idx;
            break;
          }
        }
        if (branchWalk) break;
      }

      if (!branchWalk) {
        allBranchesSucceeded = false;
        break;
      }

      branchCount += 1;
      for (const cell of branchWalk) {
        visited.add(cellKey(cell.row, cell.col));
        steps.push({
          row: cell.row,
          col: cell.col,
          branchId: branchCount,
          forkFromIndex: forkIndex,
        });
      }
    }

    // If we requested branches and got at least what we needed (or on last attempts accept partial)
    if (allBranchesSucceeded || attempt > maxAttempts - 15) {
      return {
        gridSize,
        steps,
        branchCount,
        mainLength: mainWalk.length,
      };
    }
  }

  // Deterministic fallback: simple snake path
  const fallbackSteps = [];
  for (let r = 0; r < gridSize && fallbackSteps.length < mainLength; r++) {
    for (let c = 0; c < gridSize && fallbackSteps.length < mainLength; c++) {
      const col = r % 2 === 0 ? c : gridSize - 1 - c;
      fallbackSteps.push({ row: r, col, branchId: 0, forkFromIndex: null });
    }
  }
  return {
    gridSize,
    steps: fallbackSteps,
    branchCount: 0,
    mainLength: fallbackSteps.length,
  };
}
