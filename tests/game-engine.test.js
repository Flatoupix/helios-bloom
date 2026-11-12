import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { APP_VERSION } from '../src/config.js';
import { generateHexCells, hexToPixel, pixelToHex, hexKey } from '../src/hex.js';
import {
  createGameState,
  placeTile,
  useSunbeam,
  undoLastMove,
  swapHoldCapsule
} from '../src/game-engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('SemVer synchronization across package.json, config.js, and index.html', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

  assert.equal(pkg.version, APP_VERSION);
  assert.equal(html.includes(`v${APP_VERSION}`), true);
});

test('Hex grid radius 2 generates 19 cells and round-trips pixel coordinates', () => {
  const cells = generateHexCells(2);
  const sampleCoord = { q: -1, r: 2 };
  const px = hexToPixel(sampleCoord.q, sampleCoord.r, 48, 250, 300);
  const roundTripped = pixelToHex(px.x, px.y, 48, 250, 300);

  assert.equal(cells.length, 19);
  assert.deepEqual(roundTripped, sampleCoord);
});

const EVOLUTION_CASES = [
  {
    name: '3 connected flora_1 evolve into flora_2',
    seedTile: 'flora_1',
    neighborA: [-1, 0, 'flora_1'],
    neighborB: [1, 0, 'flora_1'],
    expectedResult: 'flora_2',
    expectedCascade: 1
  },
  {
    name: '3 connected water_1 evolve into water_2',
    seedTile: 'water_1',
    neighborA: [0, -1, 'water_1'],
    neighborB: [0, 1, 'water_1'],
    expectedResult: 'water_2',
    expectedCascade: 1
  },
  {
    name: 'pollinator wildcard completes 2 adjacent solar_1 into solar_2',
    seedTile: 'pollinator',
    neighborA: [-1, 0, 'solar_1'],
    neighborB: [0, -1, 'solar_1'],
    expectedResult: 'solar_2',
    expectedCascade: 1
  }
];

for (const tc of EVOLUTION_CASES) {
  test(`Merge behavior: ${tc.name}`, () => {
    const state = createGameState({ mode: 'classic' });
    state.board.clear();
    state.board.set(hexKey(tc.neighborA[0], tc.neighborA[1]), tc.neighborA[2]);
    state.board.set(hexKey(tc.neighborB[0], tc.neighborB[1]), tc.neighborB[2]);
    state.currentTile = tc.seedTile;

    const outcome = placeTile(state, 0, 0);

    assert.equal(outcome.ok, true);
    assert.equal(state.board.get(hexKey(0, 0)), tc.expectedResult);
    assert.equal(state.board.size, 1);
    assert.equal(state.stats.maxCascade, tc.expectedCascade);
  });
}

test('Multi-step cascade evolves flora_1 -> flora_2 -> flora_3 in one placement', () => {
  const state = createGameState({ mode: 'classic' });
  state.board.clear();
  // Deux flora_1 adjacentes à (0,0) + deux flora_2 prêtes à fusionner avec la nouvelle flora_2
  state.board.set(hexKey(-1, 0), 'flora_1');
  state.board.set(hexKey(1, 0), 'flora_1');
  state.board.set(hexKey(0, -1), 'flora_2');
  state.board.set(hexKey(0, 1), 'flora_2');
  state.currentTile = 'flora_1';

  const outcome = placeTile(state, 0, 0);

  assert.equal(outcome.ok, true);
  assert.equal(state.board.get(hexKey(0, 0)), 'flora_3');
  assert.equal(state.board.size, 1);
  assert.equal(state.stats.maxCascade, 2);
});

test('Sunbeam purifies a rock monolith into flora_2 and grants 150 harmony points', () => {
  const state = createGameState({ mode: 'classic' });
  state.board.clear();
  state.board.set(hexKey(0, 0), 'rock');
  state.solarCharges = 1;

  const outcome = useSunbeam(state, 0, 0);

  assert.equal(outcome.ok, true);
  assert.equal(state.board.get(hexKey(0, 0)), 'flora_2');
  assert.equal(state.score, 150);
  assert.equal(state.solarCharges, 0);
});

test('Undo restores board, score, and capsule queue cleanly', () => {
  const state = createGameState({ mode: 'classic' });
  state.board.clear();
  state.currentTile = 'flora_1';
  state.nextTile = 'water_1';
  state.undoCharges = 1;

  placeTile(state, 0, 0);
  const restored = undoLastMove(state);

  assert.equal(restored, true);
  assert.equal(state.board.size, 0);
  assert.equal(state.score, 0);
  assert.equal(state.currentTile, 'flora_1');
  assert.equal(state.undoCharges, 0);
});

test('Swap hold capsule stores and swaps active capsule', () => {
  const state = createGameState({ mode: 'classic' });
  state.currentTile = 'solar_1';
  state.nextTile = 'water_1';
  state.heldTile = null;

  swapHoldCapsule(state);
  assert.equal(state.heldTile, 'solar_1');
  assert.equal(state.currentTile, 'water_1');

  swapHoldCapsule(state);
  assert.equal(state.currentTile, 'solar_1');
  assert.equal(state.heldTile, 'water_1');
});

test('Daily Challenge generates identical starting boards for the same date key', () => {
  const runA = createGameState({ mode: 'daily', seedKey: '2026-11-12' });
  const runB = createGameState({ mode: 'daily', seedKey: '2026-11-12' });

  assert.deepEqual([...runA.board.entries()], [...runB.board.entries()]);
  assert.equal(runA.currentTile, runB.currentTile);
  assert.equal(runA.nextTile, runB.nextTile);
});
