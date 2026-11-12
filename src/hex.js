import { GRID_RADIUS } from './config.js';

export const HEX_DIRECTIONS = [
  { q: 1, r: 0 },
  { q: 1, r: -1 },
  { q: 0, r: -1 },
  { q: -1, r: 0 },
  { q: -1, r: 1 },
  { q: 0, r: 1 }
];

export const ISO_SQUASH_Y = 0.84;

export function hexKey(q, r) {
  return `${q},${r}`;
}

export function parseHexKey(key) {
  const [q, r] = key.split(',').map(Number);
  return { q, r };
}

export function hexDistance(a, b) {
  const dq = a.q - b.q;
  const dr = a.r - b.r;
  const ds = (-a.q - a.r) - (-b.q - b.r);
  return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(ds));
}

export function isWithinGrid(q, r, radius = GRID_RADIUS) {
  return Math.abs(q) <= radius && Math.abs(r) <= radius && Math.abs(q + r) <= radius;
}

/**
 * Génère les 19 cellules de l'île triées de l'arrière vers l'avant (algorithme du peintre 3D).
 */
export function generateHexCells(radius = GRID_RADIUS) {
  const cells = [];
  for (let r = -radius; r <= radius; r++) {
    const qMin = Math.max(-radius, -r - radius);
    const qMax = Math.min(radius, -r + radius);
    for (let q = qMin; q <= qMax; q++) {
      cells.push({
        q,
        r,
        key: hexKey(q, r),
        ring: hexDistance({ q: 0, r: 0 }, { q, r })
      });
    }
  }
  cells.sort((a, b) => (a.r !== b.r ? a.r - b.r : a.q - b.q));
  return cells;
}

export function getNeighbors(q, r, radius = GRID_RADIUS) {
  const result = [];
  for (const dir of HEX_DIRECTIONS) {
    const nq = q + dir.q;
    const nr = r + dir.r;
    if (isWithinGrid(nq, nr, radius)) {
      result.push({ q: nq, r: nr, key: hexKey(nq, nr) });
    }
  }
  return result;
}

/**
 * Conversion coordonnées axiales -> pixels écran (pointy-top avec perspective isométrique douce).
 */
export function hexToPixel(q, r, size, centerX, centerY, squashY = ISO_SQUASH_Y) {
  const x = centerX + size * Math.sqrt(3) * (q + r / 2);
  const y = centerY + size * 1.5 * r * squashY;
  return { x, y };
}

/**
 * Conversion exacte pixels écran -> hexagone axial (dé-projection de squashY + arrondi cubique).
 */
export function pixelToHex(px, py, size, centerX, centerY, squashY = ISO_SQUASH_Y) {
  const dx = px - centerX;
  const dy = (py - centerY) / squashY;
  const qFrac = ((Math.sqrt(3) / 3) * dx - (1 / 3) * dy) / size;
  const rFrac = ((2 / 3) * dy) / size;
  return axialRound(qFrac, rFrac);
}

export function axialRound(qFrac, rFrac) {
  const sFrac = -qFrac - rFrac;
  let q = Math.round(qFrac);
  let r = Math.round(rFrac);
  let s = Math.round(sFrac);

  const qDiff = Math.abs(q - qFrac);
  const rDiff = Math.abs(r - rFrac);
  const sDiff = Math.abs(s - sFrac);

  if (qDiff > rDiff && qDiff > sDiff) {
    q = -r - s;
  } else if (rDiff > sDiff) {
    r = -q - s;
  }

  // Normalise -0 en 0
  return { q: q === 0 ? 0 : q, r: r === 0 ? 0 : r };
}

/**
 * Recherche en largeur (BFS) des tuiles identiques connectées à (startQ, startR)
 * en supposant que (startQ, startR) contient `targetTileId`.
 */
export function findConnectedCluster(board, startQ, startR, targetTileId, radius = GRID_RADIUS) {
  const startKey = hexKey(startQ, startR);
  const visited = new Set([startKey]);
  const queue = [{ q: startQ, r: startR, key: startKey }];
  const cluster = [];

  while (queue.length > 0) {
    const current = queue.shift();
    cluster.push(current);

    for (const neighbor of getNeighbors(current.q, current.r, radius)) {
      if (visited.has(neighbor.key)) continue;
      if (board.get(neighbor.key) === targetTileId) {
        visited.add(neighbor.key);
        queue.push(neighbor);
      }
    }
  }

  return cluster;
}
