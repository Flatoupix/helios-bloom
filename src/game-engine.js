import {
  TILES,
  ECO_TIERS,
  RELICS,
  GRID_RADIUS,
  createRng,
  dateKeyToSeed,
  getTodayKey
} from './config.js';
import {
  generateHexCells,
  getNeighbors,
  hexKey,
  hexDistance,
  findConnectedCluster,
  isWithinGrid
} from './hex.js';

export const MAX_SOLAR_CHARGES = 2;
export const MAX_UNDO_CHARGES = 2;

export function createGameState({ mode = 'classic', seedKey = null } = {}) {
  const effectiveDateKey = seedKey || getTodayKey();
  const numericSeed =
    mode === 'daily'
      ? dateKeyToSeed(`helios-daily-${effectiveDateKey}`)
      : (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;

  const rng = createRng(numericSeed);
  const cells = generateHexCells(GRID_RADIUS);
  const board = new Map();

  // Disposition initiale harmonieuse : 2 Monolithes en bordure + 3 jeunes éléments
  const outerCells = cells.filter((c) => c.ring === 2);
  const rockIdxA = Math.floor(rng() * outerCells.length);
  const rockIdxB = (rockIdxA + 5 + Math.floor(rng() * 4)) % outerCells.length;
  board.set(outerCells[rockIdxA].key, 'rock');
  board.set(outerCells[rockIdxB].key, 'rock');

  const innerCells = cells.filter((c) => c.ring === 1 && !board.has(c.key));
  const shuffledInner = [...innerCells].sort(() => rng() - 0.5);
  board.set(shuffledInner[0].key, 'flora_1');
  board.set(shuffledInner[1].key, 'flora_1');
  board.set(shuffledInner[2].key, 'water_1');

  const state = {
    mode,
    dateKey: effectiveDateKey,
    seed: numericSeed,
    rng,
    cells,
    board,
    score: 0,
    turn: 0,
    ecoTier: 1,
    atmosphere: ECO_TIERS[0].atmosphere,
    ecoTitle: ECO_TIERS[0].title,
    solarGauge: 35, // Démarre légèrement chargée pour encourager le joueur
    solarCharges: 0,
    undoCharges: 1,
    undoSnapshot: null,
    heldTile: null,
    currentTile: 'flora_1',
    nextTile: 'flora_1',
    nonFloraStreak: 0,
    relics: [],
    pendingRelicChoices: null,
    sunbeamActive: false,
    isGameOver: false,
    stats: {
      mergesCount: 0,
      maxCascade: 1,
      highestFloraTier: 1,
      rocksPurified: 0,
      discoveredTiles: new Set(['rock', 'flora_1', 'water_1'])
    }
  };

  state.currentTile = rollNextCapsule(state);
  state.nextTile = rollNextCapsule(state);

  return state;
}

export function hasRelic(state, relicId) {
  return state.relics.includes(relicId);
}

function rollNextCapsule(state) {
  if (state.nonFloraStreak >= 3) {
    state.nonFloraStreak = 0;
    return 'flora_1';
  }

  const weights = [
    { id: 'flora_1', weight: 52 },
    { id: 'flora_2', weight: state.ecoTier >= 3 ? 11 : state.ecoTier >= 2 ? 6 : 0 },
    { id: 'water_1', weight: 20 },
    { id: 'solar_1', weight: 18 },
    {
      id: 'pollinator',
      weight: state.ecoTier >= 2 ? (hasRelic(state, 'hive') ? 13 : 6) : 3
    }
  ];

  const totalWeight = weights.reduce((acc, item) => acc + item.weight, 0);
  let pick = state.rng() * totalWeight;
  let chosen = 'flora_1';

  for (const item of weights) {
    if (pick < item.weight) {
      chosen = item.id;
      break;
    }
    pick -= item.weight;
  }

  if (TILES[chosen].family === 'flora') {
    state.nonFloraStreak = 0;
  } else {
    state.nonFloraStreak += 1;
  }

  return chosen;
}

function cloneSnapshot(state) {
  return {
    board: new Map(state.board),
    score: state.score,
    turn: state.turn,
    ecoTier: state.ecoTier,
    atmosphere: state.atmosphere,
    ecoTitle: state.ecoTitle,
    solarGauge: state.solarGauge,
    solarCharges: state.solarCharges,
    heldTile: state.heldTile,
    currentTile: state.currentTile,
    nextTile: state.nextTile,
    nonFloraStreak: state.nonFloraStreak,
    relics: [...state.relics],
    stats: {
      mergesCount: state.stats.mergesCount,
      maxCascade: state.stats.maxCascade,
      highestFloraTier: state.stats.highestFloraTier,
      rocksPurified: state.stats.rocksPurified,
      discoveredTiles: new Set(state.stats.discoveredTiles)
    }
  };
}

function addSolarEnergy(state, amount) {
  const multiplier = hasRelic(state, 'sun_capacitor') ? 1.4 : 1;
  let total = state.solarGauge + Math.round(amount * multiplier);
  let chargesAdded = 0;

  while (total >= 100 && state.solarCharges < MAX_SOLAR_CHARGES) {
    total -= 100;
    state.solarCharges += 1;
    chargesAdded += 1;
  }

  if (state.solarCharges >= MAX_SOLAR_CHARGES) {
    total = Math.min(total, 99);
  }

  state.solarGauge = Math.max(0, total);
  return chargesAdded;
}

function resolveWildcardTarget(board, q, r) {
  const neighbors = getNeighbors(q, r, GRID_RADIUS);
  const candidateIds = new Set();

  for (const n of neighbors) {
    const tId = board.get(n.key);
    if (tId && TILES[tId]?.evolvesTo) {
      candidateIds.add(tId);
    }
  }

  let bestTileId = null;
  let bestValue = -1;

  for (const candidateId of candidateIds) {
    const simulated = new Map(board);
    simulated.set(hexKey(q, r), candidateId);
    const cluster = findConnectedCluster(simulated, q, r, candidateId, GRID_RADIUS);
    if (cluster.length >= 3) {
      const value = TILES[candidateId].mergeScore * cluster.length;
      if (value > bestValue) {
        bestValue = value;
        bestTileId = candidateId;
      }
    }
  }

  return bestTileId || 'flora_1';
}

/**
 * Calcule un aperçu sans effet de bord lorsqu'on survole ou glisse une capsule sur (q, r).
 */
export function previewPlacement(state, q, r) {
  if (!isWithinGrid(q, r, GRID_RADIUS)) {
    return { valid: false, reason: 'out_of_bounds' };
  }

  const key = hexKey(q, r);

  if (state.sunbeamActive) {
    const targetTile = state.board.get(key);
    if (!targetTile) {
      return { valid: false, reason: 'empty_sunbeam' };
    }
    if (targetTile !== 'rock' && !TILES[targetTile]?.evolvesTo) {
      return { valid: false, reason: 'max_tier' };
    }
    const nextId = targetTile === 'rock' ? 'flora_2' : TILES[targetTile].evolvesTo;
    return {
      valid: true,
      isSunbeam: true,
      targetTile,
      resultTile: nextId,
      mergeCluster: [],
      cascadeCount: 1,
      synergyLinks: [],
      estimatedScore: targetTile === 'rock' ? 150 : TILES[nextId].baseScore * 2
    };
  }

  if (state.board.has(key)) {
    return { valid: false, reason: 'occupied' };
  }

  const tempBoard = new Map(state.board);
  let placedId = state.currentTile;
  const synergyLinks = [];
  let estimatedScore = TILES[placedId].baseScore;

  if (placedId === 'pollinator') {
    placedId = resolveWildcardTarget(tempBoard, q, r);
    for (const n of getNeighbors(q, r, GRID_RADIUS)) {
      if (tempBoard.has(n.key) && tempBoard.get(n.key) !== 'rock') {
        synergyLinks.push({ fromKey: key, toKey: n.key, type: 'pollinate' });
        estimatedScore += hasRelic(state, 'hive') ? 55 : 25;
      }
    }
  }

  tempBoard.set(key, placedId);

  if (placedId === 'water_1') {
    for (const n of getNeighbors(q, r, GRID_RADIUS)) {
      const nt = tempBoard.get(n.key);
      if (nt && TILES[nt]?.family === 'flora') {
        synergyLinks.push({ fromKey: key, toKey: n.key, type: 'water' });
        const mult = hasRelic(state, 'mist_catcher') ? 2 : 1;
        estimatedScore += 15 * TILES[nt].tier * mult;
      }
    }
  } else if (placedId === 'solar_1') {
    for (const n of getNeighbors(q, r, GRID_RADIUS)) {
      const nt = tempBoard.get(n.key);
      if (nt && (TILES[nt]?.family === 'flora' || TILES[nt]?.family === 'water')) {
        synergyLinks.push({ fromKey: key, toKey: n.key, type: 'solar' });
        const mult = hasRelic(state, 'stained_glass') ? 2 : 1;
        estimatedScore += 18 * TILES[nt].tier * mult;
      }
    }
  }

  if (hasRelic(state, 'hanging_roots') && hexDistance({ q: 0, r: 0 }, { q, r }) === 2) {
    estimatedScore += 25;
  }

  let activeId = placedId;
  let firstCluster = [];
  let cascadeCount = 0;

  while (TILES[activeId]?.evolvesTo) {
    const cluster = findConnectedCluster(tempBoard, q, r, activeId, GRID_RADIUS);
    if (cluster.length < 3) break;
    cascadeCount += 1;
    if (cascadeCount === 1) {
      firstCluster = cluster.filter((c) => c.key !== key);
    }
    for (const c of cluster) {
      tempBoard.delete(c.key);
    }
    const nextId = TILES[activeId].evolvesTo;
    tempBoard.set(key, nextId);
    estimatedScore += TILES[activeId].mergeScore;
    activeId = nextId;
  }

  return {
    valid: true,
    isSunbeam: false,
    placedId,
    resultTile: activeId,
    mergeCluster: firstCluster,
    cascadeCount,
    synergyLinks,
    estimatedScore: Math.round(estimatedScore)
  };
}

function executeCascadeAt(state, q, r, events) {
  const originKey = hexKey(q, r);
  let activeId = state.board.get(originKey);
  let cascadeStep = 0;
  let totalPoints = 0;

  while (activeId && TILES[activeId]?.evolvesTo) {
    const cluster = findConnectedCluster(state.board, q, r, activeId, GRID_RADIUS);
    if (cluster.length < 3) break;

    cascadeStep += 1;
    const evolvedId = TILES[activeId].evolvesTo;
    const sourceCells = cluster.filter((c) => c.key !== originKey);

    for (const cell of sourceCells) {
      state.board.delete(cell.key);
    }
    state.board.set(originKey, evolvedId);

    state.stats.mergesCount += 1;
    state.stats.maxCascade = Math.max(state.stats.maxCascade, cascadeStep);
    state.stats.discoveredTiles.add(evolvedId);

    if (TILES[evolvedId].family === 'flora') {
      state.stats.highestFloraTier = Math.max(state.stats.highestFloraTier, TILES[evolvedId].tier);
    }

    // Calcul précis des points de fusion et synergies voisines
    let stepPoints = TILES[activeId].mergeScore;
    const extraTiles = cluster.length - 3;
    if (extraTiles > 0) {
      stepPoints *= 1 + extraTiles * 0.4;
    }
    if (cluster.length >= 4 && hasRelic(state, 'mycelium')) {
      stepPoints *= 2;
      addSolarEnergy(state, 35);
    }
    if (TILES[activeId].family === 'flora' && hasRelic(state, 'terracotta_humus')) {
      stepPoints *= 1.4;
    }

    // Auras des Bassins / Sources et Arches Solaires adjacentes
    let waterAura = 1;
    let solarAdjacentBonus = 0;
    for (const neighbor of getNeighbors(q, r, GRID_RADIUS)) {
      const nTileId = state.board.get(neighbor.key);
      if (!nTileId) continue;
      const nDef = TILES[nTileId];
      if (nDef?.auraMultiplier) {
        waterAura = Math.max(waterAura, nDef.auraMultiplier);
        events.push({
          type: 'synergy_beam',
          beamKind: 'water',
          fromKey: neighbor.key,
          toKey: originKey
        });
      }
      if (nDef?.solarHarvestBonus) {
        const sMult = hasRelic(state, 'stained_glass') ? 2 : 1;
        solarAdjacentBonus += nDef.solarHarvestBonus * sMult;
        addSolarEnergy(state, nTileId === 'solar_3' ? 30 : 15);
        events.push({
          type: 'synergy_beam',
          beamKind: 'solar',
          fromKey: neighbor.key,
          toKey: originKey
        });
      }
    }

    stepPoints = stepPoints * waterAura + solarAdjacentBonus;

    // Multiplicateur de réaction en chaîne
    if (cascadeStep >= 2) {
      stepPoints *= 1 + (cascadeStep - 1) * 0.5;
      if (hasRelic(state, 'wind_sails')) {
        stepPoints += 130 * (cascadeStep - 1);
      }
    }

    const roundedStep = Math.round(stepPoints);
    totalPoints += roundedStep;
    addSolarEnergy(state, TILES[activeId].solarCharge || 12);

    events.push({
      type: 'merge',
      q,
      r,
      key: originKey,
      fromTile: activeId,
      toTile: evolvedId,
      sources: sourceCells,
      clusterSize: cluster.length,
      cascadeStep,
      points: roundedStep
    });

    // Purification automatique des monolithes voisins pour les grandes structures
    if (TILES[evolvedId].purifiesAdjacentRock) {
      purifyNeighboringRocks(state, q, r, events);
    }

    activeId = evolvedId;
  }

  return { cascadeStep, totalPoints };
}

function purifyNeighboringRocks(state, q, r, events) {
  for (const neighbor of getNeighbors(q, r, GRID_RADIUS)) {
    if (state.board.get(neighbor.key) === 'rock') {
      state.board.set(neighbor.key, 'flora_2');
      state.stats.rocksPurified += 1;
      state.stats.discoveredTiles.add('flora_2');
      state.stats.highestFloraTier = Math.max(state.stats.highestFloraTier, 2);
      state.score += 150;
      events.push({
        type: 'purify',
        q: neighbor.q,
        r: neighbor.r,
        key: neighbor.key,
        toTile: 'flora_2',
        points: 150
      });
    }
  }
}

function updateProgressionAndGameOver(state, events) {
  // Vérifie le passage de Palier Écologique
  let nextTierObj = ECO_TIERS[0];
  for (const tier of ECO_TIERS) {
    if (state.score >= tier.threshold) {
      nextTierObj = tier;
    }
  }

  if (nextTierObj.level > state.ecoTier) {
    state.ecoTier = nextTierObj.level;
    state.atmosphere = nextTierObj.atmosphere;
    state.ecoTitle = nextTierObj.title;
    state.undoCharges = Math.min(MAX_UNDO_CHARGES, state.undoCharges + 1);

    // Propose 3 reliques Solarpunk non encore acquises
    const availableRelics = RELICS.filter((rel) => !state.relics.includes(rel.id));
    if (availableRelics.length > 0 && state.relics.length < 5) {
      const shuffled = [...availableRelics].sort(() => state.rng() - 0.5);
      state.pendingRelicChoices = shuffled.slice(0, Math.min(3, shuffled.length));
    }

    events.push({
      type: 'tier_up',
      level: state.ecoTier,
      title: state.ecoTitle,
      atmosphere: state.atmosphere
    });
  }

  // Fin de partie uniquement si les 19 cases sont pleines ET aucun Rayon d'Or disponible
  const emptyCount = state.cells.length - state.board.size;
  if (emptyCount === 0 && state.solarCharges === 0) {
    state.isGameOver = true;
    events.push({ type: 'game_over' });
  }
}

/**
 * Pose la capsule courante sur la coordonnée axiale (q, r).
 */
export function placeTile(state, q, r) {
  if (state.isGameOver || state.pendingRelicChoices) {
    return { ok: false, reason: 'blocked', events: [] };
  }

  if (state.sunbeamActive) {
    return useSunbeam(state, q, r);
  }

  const targetKey = hexKey(q, r);
  if (!isWithinGrid(q, r, GRID_RADIUS) || state.board.has(targetKey)) {
    return { ok: false, reason: 'invalid_cell', events: [] };
  }

  state.undoSnapshot = cloneSnapshot(state);
  const events = [];
  const rawTile = state.currentTile;
  let effectiveTile = rawTile;
  let placementPoints = TILES[rawTile].baseScore;

  if (rawTile === 'pollinator') {
    effectiveTile = resolveWildcardTarget(state.board, q, r);
    const perNeighbor = hasRelic(state, 'hive') ? 55 : 25;
    for (const n of getNeighbors(q, r, GRID_RADIUS)) {
      const nt = state.board.get(n.key);
      if (nt && nt !== 'rock') {
        placementPoints += perNeighbor;
        events.push({
          type: 'synergy_beam',
          beamKind: 'pollinate',
          fromKey: targetKey,
          toKey: n.key
        });
      }
    }
    addSolarEnergy(state, 20);
  }

  state.board.set(targetKey, effectiveTile);
  state.stats.discoveredTiles.add(rawTile);
  state.stats.discoveredTiles.add(effectiveTile);
  if (TILES[effectiveTile].family === 'flora') {
    state.stats.highestFloraTier = Math.max(
      state.stats.highestFloraTier,
      TILES[effectiveTile].tier
    );
  }

  // Synergies immédiates de pose
  if (hasRelic(state, 'hanging_roots') && hexDistance({ q: 0, r: 0 }, { q, r }) === 2) {
    placementPoints += 25;
  }

  if (effectiveTile === 'water_1') {
    const mult = hasRelic(state, 'mist_catcher') ? 2 : 1;
    let irrigated = 0;
    for (const n of getNeighbors(q, r, GRID_RADIUS)) {
      const nt = state.board.get(n.key);
      if (nt && TILES[nt]?.family === 'flora') {
        irrigated += 1;
        placementPoints += 15 * TILES[nt].tier * mult;
        events.push({
          type: 'synergy_beam',
          beamKind: 'water',
          fromKey: targetKey,
          toKey: n.key
        });
      }
    }
    addSolarEnergy(state, 10 + (hasRelic(state, 'mist_catcher') && irrigated > 0 ? 15 : irrigated * 4));
  } else if (effectiveTile === 'solar_1') {
    const mult = hasRelic(state, 'stained_glass') ? 2 : 1;
    let connected = 0;
    for (const n of getNeighbors(q, r, GRID_RADIUS)) {
      const nt = state.board.get(n.key);
      if (nt && (TILES[nt]?.family === 'flora' || TILES[nt]?.family === 'water')) {
        connected += 1;
        placementPoints += 18 * TILES[nt].tier * mult;
        events.push({
          type: 'synergy_beam',
          beamKind: 'solar',
          fromKey: targetKey,
          toKey: n.key
        });
      }
    }
    addSolarEnergy(state, 10 + connected * 12);
  } else {
    addSolarEnergy(state, 6);
  }

  events.push({
    type: 'place',
    q,
    r,
    key: targetKey,
    tileId: effectiveTile,
    rawTile,
    points: placementPoints
  });

  const { totalPoints: mergePoints } = executeCascadeAt(state, q, r, events);
  state.score += placementPoints + mergePoints;
  state.turn += 1;

  // Avance la file de capsules
  state.currentTile = state.nextTile;
  state.nextTile = rollNextCapsule(state);

  updateProgressionAndGameOver(state, events);

  return {
    ok: true,
    totalGained: placementPoints + mergePoints,
    events
  };
}

/**
 * Échange la capsule active avec la Réserve Solaire (ou l'y stocke si vide).
 */
export function swapHoldCapsule(state) {
  if (state.isGameOver || state.pendingRelicChoices) return false;
  state.sunbeamActive = false;

  if (!state.heldTile) {
    state.heldTile = state.currentTile;
    state.currentTile = state.nextTile;
    state.nextTile = rollNextCapsule(state);
  } else {
    const temp = state.currentTile;
    state.currentTile = state.heldTile;
    state.heldTile = temp;
  }
  return true;
}

export function toggleSunbeamMode(state) {
  if (state.isGameOver || state.pendingRelicChoices) return false;
  if (state.solarCharges <= 0) {
    state.sunbeamActive = false;
    return false;
  }
  state.sunbeamActive = !state.sunbeamActive;
  return state.sunbeamActive;
}

/**
 * Déclenche le Rayon d'Or sur une case occupée (purifie une friche ou évolue +1 rang + cascade !).
 */
export function useSunbeam(state, q, r) {
  const key = hexKey(q, r);
  if (state.solarCharges <= 0 || !isWithinGrid(q, r, GRID_RADIUS)) {
    state.sunbeamActive = false;
    return { ok: false, reason: 'no_charge', events: [] };
  }

  const targetTile = state.board.get(key);
  if (!targetTile) {
    return { ok: false, reason: 'empty', events: [] };
  }
  if (targetTile !== 'rock' && !TILES[targetTile]?.evolvesTo) {
    return { ok: false, reason: 'max_tier', events: [] };
  }

  state.undoSnapshot = cloneSnapshot(state);
  state.solarCharges -= 1;
  state.sunbeamActive = false;

  const events = [];
  let evolvedId = 'flora_2';
  let beamPoints = 150;

  if (targetTile === 'rock') {
    state.stats.rocksPurified += 1;
    evolvedId = 'flora_2';
    beamPoints = 150;
  } else {
    evolvedId = TILES[targetTile].evolvesTo;
    beamPoints = TILES[evolvedId].baseScore * 2;
  }

  state.board.set(key, evolvedId);
  state.stats.discoveredTiles.add(evolvedId);
  if (TILES[evolvedId].family === 'flora') {
    state.stats.highestFloraTier = Math.max(state.stats.highestFloraTier, TILES[evolvedId].tier);
  }

  events.push({
    type: 'sunbeam_strike',
    q,
    r,
    key,
    fromTile: targetTile,
    toTile: evolvedId,
    points: beamPoints
  });

  if (TILES[evolvedId].purifiesAdjacentRock) {
    purifyNeighboringRocks(state, q, r, events);
  }

  const { totalPoints: cascadePoints } = executeCascadeAt(state, q, r, events);
  state.score += beamPoints + cascadePoints;

  updateProgressionAndGameOver(state, events);

  return {
    ok: true,
    totalGained: beamPoints + cascadePoints,
    events
  };
}

export function selectRelic(state, relicId) {
  if (!state.pendingRelicChoices) return false;
  const exists = state.pendingRelicChoices.some((r) => r.id === relicId);
  if (!exists) return false;

  state.relics.push(relicId);
  state.pendingRelicChoices = null;
  return true;
}

export function undoLastMove(state) {
  if (!state.undoSnapshot || state.undoCharges <= 0 || state.pendingRelicChoices) {
    return false;
  }

  const snap = state.undoSnapshot;
  state.board = new Map(snap.board);
  state.score = snap.score;
  state.turn = snap.turn;
  state.ecoTier = snap.ecoTier;
  state.atmosphere = snap.atmosphere;
  state.ecoTitle = snap.ecoTitle;
  state.solarGauge = snap.solarGauge;
  state.solarCharges = snap.solarCharges;
  state.heldTile = snap.heldTile;
  state.currentTile = snap.currentTile;
  state.nextTile = snap.nextTile;
  state.nonFloraStreak = snap.nonFloraStreak;
  state.relics = [...snap.relics];
  state.stats = {
    mergesCount: snap.stats.mergesCount,
    maxCascade: snap.stats.maxCascade,
    highestFloraTier: snap.stats.highestFloraTier,
    rocksPurified: snap.stats.rocksPurified,
    discoveredTiles: new Set(snap.stats.discoveredTiles)
  };
  state.isGameOver = false;
  state.sunbeamActive = false;
  state.undoSnapshot = null;
  state.undoCharges -= 1;

  return true;
}

export function getNextTierProgress(state) {
  const currentTierIdx = ECO_TIERS.findIndex((t) => t.level === state.ecoTier);
  const currentThreshold = ECO_TIERS[currentTierIdx]?.threshold ?? 0;
  const nextTier = ECO_TIERS[currentTierIdx + 1];

  if (!nextTier) {
    return { ratio: 1, current: state.score, target: state.score, isMax: true };
  }

  const span = Math.max(1, nextTier.threshold - currentThreshold);
  const progress = Math.min(1, Math.max(0, (state.score - currentThreshold) / span));
  return {
    ratio: progress,
    current: state.score,
    target: nextTier.threshold,
    isMax: false
  };
}

/**
 * Génère une carte emoji partageable de l'île (façon Wordle / jardin miniature).
 */
export function buildShareableGardenText(state) {
  const rows = [];
  for (let r = -GRID_RADIUS; r <= GRID_RADIUS; r++) {
    const qMin = Math.max(-GRID_RADIUS, -r - GRID_RADIUS);
    const qMax = Math.min(GRID_RADIUS, -r + GRID_RADIUS);
    const indent = ' '.repeat(Math.abs(r));
    let line = indent;
    for (let q = qMin; q <= qMax; q++) {
      const tileId = state.board.get(hexKey(q, r));
      line += tileId ? TILES[tileId].emoji : '🟫';
    }
    rows.push(line);
  }

  const modeLabel = state.mode === 'daily' ? `Défi du ${state.dateKey}` : 'Expédition Libre';
  return [
    `☀️ HELIOS BLOOM — ${modeLabel}`,
    `🌿 Score : ${state.score.toLocaleString('fr-FR')} pts | Palier ${state.ecoTier} (${state.ecoTitle})`,
    `✨ Cascade max : ×${state.stats.maxCascade}`,
    '',
    ...rows
  ].join('\n');
}
