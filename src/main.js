import { APP_VERSION, TILES, RELICS, getTodayKey } from './config.js';
import { isWithinGrid } from './hex.js';
import {
  createGameState,
  previewPlacement,
  placeTile,
  swapHoldCapsule,
  toggleSunbeamMode,
  selectRelic,
  undoLastMove,
  getNextTierProgress,
  buildShareableGardenText
} from './game-engine.js';
import { SolarpunkAudio } from './audio.js';
import { DioramaRenderer, drawTileIllustration } from './renderer.js';

/* ==========================================================================
   Helpers Top-Layer (<dialog>) : Transitions de sortie & Light-Dismiss Fallback
   ========================================================================== */
let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeTopLayer(dialog) {
  if (!dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400))
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
}

function setupDialogs(onRelicGuard) {
  const allDialogs = document.querySelectorAll('dialog');

  for (const dlg of allDialogs) {
    dlg.addEventListener('close', () => {
      dlg.returnValue = '';
    });

    if (dlg.getAttribute('closedby') === 'any') {
      dlg.addEventListener('cancel', (event) => {
        event.preventDefault();
        closeTopLayer(dlg);
      });
    }
  }

  // Fallback light-dismiss pour les navigateurs sans support natif de closedby (ex. Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dialog)) {
          closeTopLayer(dialog);
        }
      });
    }
  }

  // Boutons de fermeture explicites
  for (const btn of document.querySelectorAll('[data-close-dialog]')) {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-close-dialog'));
      if (target) closeTopLayer(target);
    });
  }

  // Garde sur la modale de choix de Relique (closedby="none")
  const relicDialog = document.getElementById('relic-dialog');
  relicDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    onRelicGuard();
  });
}

/* ==========================================================================
   Persistance locale (Meilleurs scores & Herbier global)
   ========================================================================== */
const STORAGE_KEYS = {
  bestClassic: 'helios_best_classic',
  bestDailyPrefix: 'helios_best_daily_',
  codex: 'helios_discovered_tiles'
};

function loadBestScore(mode, dateKey) {
  try {
    const key = mode === 'daily' ? `${STORAGE_KEYS.bestDailyPrefix}${dateKey}` : STORAGE_KEYS.bestClassic;
    return Number(localStorage.getItem(key) || 0);
  } catch {
    return 0;
  }
}

function saveBestScore(mode, dateKey, score) {
  const prev = loadBestScore(mode, dateKey);
  if (score > prev) {
    try {
      const key =
        mode === 'daily' ? `${STORAGE_KEYS.bestDailyPrefix}${dateKey}` : STORAGE_KEYS.bestClassic;
      localStorage.setItem(key, String(score));
    } catch {
      // Ignore storage errors
    }
    return score;
  }
  return prev;
}

function loadGlobalDiscovered() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS.codex) || '[]');
    return new Set(['rock', 'flora_1', 'water_1', 'solar_1', ...raw]);
  } catch {
    return new Set(['rock', 'flora_1', 'water_1', 'solar_1']);
  }
}

function saveGlobalDiscovered(set) {
  try {
    localStorage.setItem(STORAGE_KEYS.codex, JSON.stringify([...set]));
  } catch {
    // Ignore storage errors
  }
}

/* ==========================================================================
   Contrôleur Principal du Jeu
   ========================================================================== */
const canvas = document.getElementById('island-canvas');
const renderer = new DioramaRenderer(canvas);
const audio = new SolarpunkAudio();

const els = {
  version: document.getElementById('app-version'),
  modeBadge: document.getElementById('mode-badge'),
  btnMode: document.getElementById('btn-mode'),
  btnModeLabel: document.getElementById('btn-mode-label'),
  btnCodex: document.getElementById('btn-codex'),
  btnSound: document.getElementById('btn-sound'),
  soundSvgOn: document.getElementById('sound-svg-on'),
  soundSvgOff: document.getElementById('sound-svg-off'),
  btnRestartQuick: document.getElementById('btn-restart-quick'),
  scoreValue: document.getElementById('score-value'),
  bestValue: document.getElementById('best-value'),
  tierTitle: document.getElementById('tier-title'),
  tierTarget: document.getElementById('tier-target'),
  tierFill: document.getElementById('tier-fill'),
  tierProgressbar: document.getElementById('tier-progressbar'),
  relicsStrip: document.getElementById('relics-strip'),
  contextualBanner: document.getElementById('contextual-banner'),
  btnHold: document.getElementById('btn-hold'),
  holdCanvas: document.getElementById('hold-canvas'),
  holdLabel: document.getElementById('hold-label'),
  activeCapsule: document.getElementById('active-capsule'),
  currentCanvas: document.getElementById('current-canvas'),
  currentFamily: document.getElementById('current-family'),
  currentName: document.getElementById('current-name'),
  nextCanvas: document.getElementById('next-canvas'),
  btnSunbeam: document.getElementById('btn-sunbeam'),
  sunbeamLabel: document.getElementById('sunbeam-label'),
  btnUndo: document.getElementById('btn-undo'),
  undoLabel: document.getElementById('undo-label'),
  dragGhost: document.getElementById('drag-ghost'),
  relicDialog: document.getElementById('relic-dialog'),
  relicSubtitle: document.getElementById('relic-subtitle'),
  relicChoices: document.getElementById('relic-choices'),
  relicGuardHint: document.getElementById('relic-guard-hint'),
  codexDialog: document.getElementById('codex-dialog'),
  codexList: document.getElementById('codex-list'),
  gameoverDialog: document.getElementById('gameover-dialog'),
  goScore: document.getElementById('go-score'),
  goTier: document.getElementById('go-tier'),
  goCascade: document.getElementById('go-cascade'),
  goMerges: document.getElementById('go-merges'),
  sharePreview: document.getElementById('share-preview'),
  btnShare: document.getElementById('btn-share'),
  btnPlayAgain: document.getElementById('btn-play-again')
};

els.version.textContent = `v${APP_VERSION}`;

const globalDiscovered = loadGlobalDiscovered();
let state = createGameState({ mode: 'classic' });
let displayedScore = 0;

function syncSoundUi() {
  els.soundSvgOn.hidden = audio.muted;
  els.soundSvgOff.hidden = !audio.muted;
  els.btnSound.setAttribute('aria-pressed', audio.muted ? 'true' : 'false');
}

function drawMiniBadge(canvasEl, tileId, timeSec = 0) {
  const c = canvasEl.getContext('2d');
  const w = canvasEl.width;
  const h = canvasEl.height;
  c.clearRect(0, 0, w, h);

  if (!tileId) {
    c.strokeStyle = 'rgba(176, 125, 35, 0.38)';
    c.lineWidth = 2;
    c.setLineDash([4, 4]);
    c.beginPath();
    c.arc(w * 0.5, h * 0.5, w * 0.34, 0, Math.PI * 2);
    c.stroke();
    return;
  }

  // Halo doux de fond
  c.fillStyle = 'rgba(255, 236, 179, 0.32)';
  c.beginPath();
  c.arc(w * 0.5, h * 0.54, w * 0.38, 0, Math.PI * 2);
  c.fill();

  drawTileIllustration(c, tileId, w * 0.5, h * 0.62, w * 0.42, timeSec);
}

const FAMILY_LABELS = {
  flora: 'Flore',
  water: 'Eau',
  solar: 'Solaire',
  wildcard: 'Symbiose'
};

function syncHud() {
  const isDaily = state.mode === 'daily';
  els.modeBadge.textContent = isDaily ? `Défi du ${state.dateKey}` : 'Expédition Libre';
  els.btnModeLabel.textContent = isDaily ? 'Libre' : 'Défi';

  const best = saveBestScore(state.mode, state.dateKey, state.score);
  els.bestValue.textContent = best.toLocaleString('fr-FR');

  const prog = getNextTierProgress(state);
  els.tierTitle.textContent = `Palier ${state.ecoTier} · ${state.ecoTitle}`;
  els.tierTarget.textContent = prog.isMax
    ? 'Apogée ★'
    : `${state.score.toLocaleString('fr-FR')} / ${prog.target.toLocaleString('fr-FR')}`;
  const pct = Math.round(prog.ratio * 100);
  els.tierFill.style.width = `${pct}%`;
  els.tierProgressbar.setAttribute('aria-valuenow', String(pct));

  // Capsule courante, suivante et réserve
  const curDef = TILES[state.currentTile];
  els.currentFamily.textContent = `${FAMILY_LABELS[curDef.family] || 'Jardin'} · ${curDef.roman || 'I'}`;
  els.currentName.textContent = curDef.shortName;
  els.holdLabel.textContent = state.heldTile ? TILES[state.heldTile].shortName : 'Vide';

  drawMiniBadge(els.currentCanvas, state.currentTile, performance.now() * 0.001);
  drawMiniBadge(els.nextCanvas, state.nextTile, performance.now() * 0.001);
  drawMiniBadge(els.holdCanvas, state.heldTile, performance.now() * 0.001);

  // Rayon d'Or
  const emptyCells = state.cells.length - state.board.size;
  if (state.solarCharges > 0) {
    els.sunbeamLabel.textContent = `Prêt ×${state.solarCharges}`;
    els.btnSunbeam.disabled = false;
  } else {
    els.sunbeamLabel.textContent = `${state.solarGauge}%`;
    els.btnSunbeam.disabled = true;
  }
  els.btnSunbeam.classList.toggle('is-active', state.sunbeamActive);
  els.btnSunbeam.classList.toggle(
    'clutch-rescue',
    emptyCells === 0 && state.solarCharges > 0 && !state.sunbeamActive
  );

  // Bannière contextuelle d'aide en jeu
  if (state.sunbeamActive) {
    els.contextualBanner.hidden = false;
    els.contextualBanner.textContent =
      '★ Touche une tuile pour l’élever (+1 rang) ou purifier un Monolithe !';
  } else if (emptyCells === 0 && state.solarCharges > 0) {
    els.contextualBanner.hidden = false;
    els.contextualBanner.textContent =
      '★ Île complète — Utilise ton Rayon d’Or pour déclencher une fusion salvatrice !';
  } else {
    els.contextualBanner.hidden = true;
  }

  // Bouton Annuler
  const canUndo = Boolean(state.undoSnapshot && state.undoCharges > 0 && !state.pendingRelicChoices);
  els.btnUndo.disabled = !canUndo;
  els.undoLabel.textContent = `×${state.undoCharges}`;

  // Reliques actives
  els.relicsStrip.innerHTML = '';
  for (const relId of state.relics) {
    const rel = RELICS.find((r) => r.id === relId);
    if (!rel) continue;
    const chip = document.createElement('span');
    chip.className = 'relic-chip';
    chip.title = rel.summary;
    chip.textContent = `${rel.icon} ${rel.name}`;
    els.relicsStrip.appendChild(chip);
  }
}

function openRelicModal() {
  if (!state.pendingRelicChoices || state.pendingRelicChoices.length === 0) return;
  els.relicGuardHint.classList.remove('is-visible');
  els.relicSubtitle.textContent = `Palier ${state.ecoTier} (${state.ecoTitle}) atteint ! Choisis une bénédiction :`;
  els.relicChoices.innerHTML = '';

  state.pendingRelicChoices.forEach((rel, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'relic-card';
    if (index === 0) btn.autofocus = true;

    const iconWrap = document.createElement('span');
    iconWrap.className = 'relic-card-icon';
    iconWrap.setAttribute('aria-hidden', 'true');
    const relCanvas = document.createElement('canvas');
    relCanvas.width = 72;
    relCanvas.height = 72;
    relCanvas.className = 'mini-canvas small';
    drawMiniBadge(relCanvas, rel.previewTile || 'solar_1', 1.5);
    iconWrap.appendChild(relCanvas);

    const textWrap = document.createElement('span');
    textWrap.innerHTML = `
      <span class="relic-card-name">${rel.name}</span>
      <span class="relic-card-desc">${rel.summary}</span>
    `;

    btn.append(iconWrap, textWrap);

    btn.addEventListener('click', () => {
      if (selectRelic(state, rel.id)) {
        audio.playSoftTick();
        syncHud();
        closeTopLayer(els.relicDialog);
      }
    });

    els.relicChoices.appendChild(btn);
  });

  if (!els.relicDialog.open) {
    els.relicDialog.showModal();
  }
}

function openCodexModal() {
  els.codexList.innerHTML = '';
  const orderedIds = [
    'flora_1',
    'flora_2',
    'flora_3',
    'flora_4',
    'flora_5',
    'flora_6',
    'water_1',
    'water_2',
    'water_3',
    'solar_1',
    'solar_2',
    'solar_3',
    'pollinator',
    'rock'
  ];

  for (const id of orderedIds) {
    const def = TILES[id];
    const unlocked = globalDiscovered.has(id) || state.stats.discoveredTiles.has(id);
    const card = document.createElement('div');
    card.className = `codex-item${unlocked ? '' : ' locked'}`;
    card.title = unlocked ? def.description : 'Fusionne des tuiles pour découvrir cette merveille.';

    const badgeCanvas = document.createElement('canvas');
    badgeCanvas.width = 76;
    badgeCanvas.height = 76;
    badgeCanvas.className = 'mini-canvas small';
    if (unlocked) {
      drawMiniBadge(badgeCanvas, id, 1.2);
    } else {
      drawMiniBadge(badgeCanvas, null, 0);
    }

    const meta = document.createElement('div');
    meta.innerHTML = `
      <span class="codex-item-title">${unlocked ? def.name : '??? (À découvrir)'}</span>
      <span class="codex-item-sub">${
        unlocked ? `${FAMILY_LABELS[def.family] || 'Terrain'} ${def.roman || ''}` : 'Inconnu'
      }</span>
    `;

    card.append(badgeCanvas, meta);
    els.codexList.appendChild(card);
  }

  if (!els.codexDialog.open) {
    els.codexDialog.showModal();
  }
}

function openGameOverModal() {
  els.goScore.textContent = `${state.score.toLocaleString('fr-FR')} pts`;
  els.goTier.textContent = `${state.ecoTier} · ${state.ecoTitle}`;
  els.goCascade.textContent = `×${state.stats.maxCascade}`;
  els.goMerges.textContent = String(state.stats.mergesCount);
  els.sharePreview.textContent = buildShareableGardenText(state);
  els.btnShare.textContent = '📋 Copier mon jardin';

  if (!els.gameoverDialog.open) {
    els.gameoverDialog.showModal();
  }
}

function handleActionOutcome(outcome) {
  if (!outcome.ok) return;

  // Met à jour la collection globale
  for (const tId of state.stats.discoveredTiles) {
    globalDiscovered.add(tId);
  }
  saveGlobalDiscovered(globalDiscovered);

  renderer.triggerEvents(outcome.events);

  // Déclenche le retour sonore synchronisé
  const mergeEvents = outcome.events.filter((e) => e.type === 'merge');
  const sunbeamEvent = outcome.events.find((e) => e.type === 'sunbeam_strike');
  const tierUpEvent = outcome.events.find((e) => e.type === 'tier_up');
  const placeEvent = outcome.events.find((e) => e.type === 'place');

  if (sunbeamEvent) {
    audio.playSunbeam();
  } else if (placeEvent) {
    audio.playPlant(TILES[placeEvent.rawTile]?.family || 'flora');
  }

  if (mergeEvents.length > 0) {
    const highestMerge = mergeEvents[mergeEvents.length - 1];
    const targetTier = TILES[highestMerge.toTile]?.tier || 2;
    setTimeout(() => {
      audio.playMerge(highestMerge.cascadeStep, targetTier);
    }, 65);
  }

  if (tierUpEvent) {
    setTimeout(() => {
      audio.playTierUp();
      openRelicModal();
    }, 320);
  } else if (state.isGameOver) {
    setTimeout(() => {
      openGameOverModal();
    }, 520);
  }

  // Vibration haptique légère sur mobile compatible
  if (navigator.vibrate && mergeEvents.length > 0) {
    navigator.vibrate(mergeEvents.length >= 2 ? [18, 30, 25] : 14);
  }

  renderer.hoveredHex = null;
  renderer.currentPreview = null;
  syncHud();
}

function startNewRun(mode = state.mode) {
  state = createGameState({ mode, seedKey: getTodayKey() });
  displayedScore = 0;
  els.scoreValue.textContent = '0';
  renderer.hoveredHex = null;
  renderer.currentPreview = null;
  syncHud();
}

/* ==========================================================================
   Interactions Pointeur : Tactile à un pouce (Tap ou Glisser) + Souris
   ========================================================================== */
function updateHoverAtClientPos(clientX, clientY, isTouch = false) {
  const hex = renderer.screenToHex(clientX, clientY);
  if (!isWithinGrid(hex.q, hex.r)) {
    renderer.hoveredHex = null;
    renderer.currentPreview = null;
    return null;
  }

  const changedCell =
    !renderer.hoveredHex || renderer.hoveredHex.q !== hex.q || renderer.hoveredHex.r !== hex.r;

  renderer.hoveredHex = hex;
  renderer.isTouchDrag = isTouch;
  renderer.currentPreview = previewPlacement(state, hex.q, hex.r);

  if (changedCell && isTouch && renderer.currentPreview.valid && renderer.currentPreview.cascadeCount > 0) {
    audio.playSoftTick();
  }

  return hex;
}

let activeCanvasPointerId = null;

canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  if (state.isGameOver || state.pendingRelicChoices) return;

  activeCanvasPointerId = e.pointerId;
  canvas.setPointerCapture(e.pointerId);
  updateHoverAtClientPos(e.clientX, e.clientY, e.pointerType === 'touch');
});

canvas.addEventListener('pointermove', (e) => {
  if (state.isGameOver || state.pendingRelicChoices) return;
  if (e.pointerType === 'mouse' && activeCanvasPointerId === null) {
    updateHoverAtClientPos(e.clientX, e.clientY, false);
    return;
  }
  if (e.pointerId === activeCanvasPointerId) {
    updateHoverAtClientPos(e.clientX, e.clientY, e.pointerType === 'touch');
  }
});

canvas.addEventListener('pointerup', (e) => {
  if (e.pointerId !== activeCanvasPointerId) return;
  activeCanvasPointerId = null;

  const hex = renderer.screenToHex(e.clientX, e.clientY);
  if (isWithinGrid(hex.q, hex.r)) {
    const outcome = placeTile(state, hex.q, hex.r);
    handleActionOutcome(outcome);
  } else {
    renderer.hoveredHex = null;
    renderer.currentPreview = null;
  }
});

canvas.addEventListener('lostpointercapture', () => {
  activeCanvasPointerId = null;
  if (renderer.isTouchDrag) {
    renderer.hoveredHex = null;
    renderer.currentPreview = null;
  }
});

canvas.addEventListener('pointerleave', (e) => {
  if (e.pointerType === 'mouse' && activeCanvasPointerId === null) {
    renderer.hoveredHex = null;
    renderer.currentPreview = null;
  }
});

// Glisser-déposer ergonomique depuis la capsule active vers le plateau
let capsuleStart = null;
let capsuleDragging = false;

els.activeCapsule.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || state.isGameOver || state.pendingRelicChoices) return;
  state.sunbeamActive = false;
  capsuleStart = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
  capsuleDragging = false;
  els.activeCapsule.setPointerCapture(e.pointerId);
});

els.activeCapsule.addEventListener('pointermove', (e) => {
  if (!capsuleStart || !els.activeCapsule.hasPointerCapture(e.pointerId)) return;
  const dist = Math.hypot(e.clientX - capsuleStart.x, e.clientY - capsuleStart.y);
  if (!capsuleDragging && dist < 5) return;

  if (!capsuleDragging) {
    capsuleDragging = true;
    els.activeCapsule.classList.add('dragging');
    drawMiniBadge(els.dragGhost, state.currentTile, performance.now() * 0.001);
    els.dragGhost.hidden = false;
  }

  const liftOffset = e.pointerType === 'touch' ? 46 : 0;
  const targetX = e.clientX;
  const targetY = e.clientY - liftOffset;

  els.dragGhost.style.left = `${targetX}px`;
  els.dragGhost.style.top = `${targetY}px`;
  updateHoverAtClientPos(targetX, targetY, e.pointerType === 'touch');
});

els.activeCapsule.addEventListener('pointerup', (e) => {
  if (!capsuleStart || e.pointerId !== capsuleStart.pointerId) return;
  if (capsuleDragging && renderer.hoveredHex) {
    const { q, r } = renderer.hoveredHex;
    const outcome = placeTile(state, q, r);
    handleActionOutcome(outcome);
  }
  capsuleStart = null;
  capsuleDragging = false;
  els.dragGhost.hidden = true;
  els.activeCapsule.classList.remove('dragging');
});

els.activeCapsule.addEventListener('lostpointercapture', () => {
  capsuleStart = null;
  capsuleDragging = false;
  els.dragGhost.hidden = true;
  els.activeCapsule.classList.remove('dragging');
  renderer.hoveredHex = null;
  renderer.currentPreview = null;
});

/* ==========================================================================
   Boutons HUD, Clavier & Cycle de Rendu
   ========================================================================== */
els.btnHold.addEventListener('click', () => {
  if (swapHoldCapsule(state)) {
    audio.playSwap();
    syncHud();
  }
});

els.btnSunbeam.addEventListener('click', () => {
  toggleSunbeamMode(state);
  audio.playSoftTick();
  syncHud();
});

els.btnUndo.addEventListener('click', () => {
  if (undoLastMove(state)) {
    audio.playSwap();
    syncHud();
  }
});

els.btnSound.addEventListener('click', () => {
  audio.toggleMute();
  syncSoundUi();
});

els.btnCodex.addEventListener('click', () => {
  audio.playSoftTick();
  openCodexModal();
});

els.btnMode.addEventListener('click', () => {
  const nextMode = state.mode === 'classic' ? 'daily' : 'classic';
  audio.playSwap();
  startNewRun(nextMode);
});

els.btnRestartQuick.addEventListener('click', () => {
  audio.playSwap();
  startNewRun(state.mode);
});

els.btnPlayAgain.addEventListener('click', () => {
  closeTopLayer(els.gameoverDialog);
  startNewRun(state.mode);
});

  els.btnShare.addEventListener('click', async () => {
  const text = buildShareableGardenText(state);
  try {
    await navigator.clipboard.writeText(text);
    els.btnShare.textContent = '★ Copié dans le presse-papiers !';
  } catch {
    els.btnShare.textContent = '★ Sélectionne le texte ci-dessus';
  }
});

window.addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]')) return;
  if (e.key === 'r' || e.key === 'R' || e.key === ' ') {
    e.preventDefault();
    if (swapHoldCapsule(state)) {
      audio.playSwap();
      syncHud();
    }
  } else if (e.key === 'e' || e.key === 'E') {
    e.preventDefault();
    toggleSunbeamMode(state);
    audio.playSoftTick();
    syncHud();
  } else if ((e.key === 'z' || e.key === 'Z') && !e.metaKey && !e.ctrlKey) {
    if (undoLastMove(state)) {
      audio.playSwap();
      syncHud();
    }
  }
});

setupDialogs(() => {
  els.relicGuardHint.classList.add('is-visible');
  const firstRelicBtn = els.relicChoices.querySelector('button');
  if (firstRelicBtn) {
    firstRelicBtn.setAttribute('aria-describedby', 'relic-guard-hint');
    firstRelicBtn.focus();
  }
});

window.addEventListener('resize', () => {
  renderer.resize();
});

// Boucle d'animation économe en batterie (pause automatique quand l'onglet est en arrière-plan)
let rafId = null;
let lastTimestamp = performance.now();

function frame(now) {
  const dt = (now - lastTimestamp) / 1000;
  lastTimestamp = now;

  // Compteur de score fluide
  if (displayedScore !== state.score) {
    const diff = state.score - displayedScore;
    const step = Math.sign(diff) * Math.max(1, Math.ceil(Math.abs(diff) * 0.22));
    displayedScore += step;
    if (Math.abs(state.score - displayedScore) <= 1) {
      displayedScore = state.score;
    }
    els.scoreValue.textContent = displayedScore.toLocaleString('fr-FR');
  }

  renderer.update(dt);
  renderer.render(state, now * 0.001);

  // Anime subtilement la capsule active (ex: ailes du bourdon ou moulin)
  if (state.currentTile === 'pollinator' || state.currentTile === 'flora_4') {
    drawMiniBadge(els.currentCanvas, state.currentTile, now * 0.001);
  }

  rafId = requestAnimationFrame(frame);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  } else if (rafId === null) {
    lastTimestamp = performance.now();
    rafId = requestAnimationFrame(frame);
  }
});

syncSoundUi();
renderer.resize();
syncHud();
rafId = requestAnimationFrame(frame);
