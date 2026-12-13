// board.js — Retina-Scaled, Aspect-Locked 100-Tile Board Renderer, Dice Roller & Split-Path Engine
const BoardEngine = (() => {
  const TILE_TYPES = ["BATTLE", "SAFE", "REST", "EVENT", "ELITE", "CHEST", "SHOP", "BOSS"];
  const tileImages = {};
  const boardImages = {};
  let tokenImg = null;
  let tokenLoaded = false;

  // Logical coordinate space (matches index.html <canvas width="540" height="960">)
  const LOGICAL_W = 540;
  const LOGICAL_H = 960;

  // Runtime state
  let currentBoardNum = 1;
  let isMoving = false;
  let stepsRemaining = 0;
  let lastRoll = null;
  let awaitingBranch = false;
  let branchOptions = [];
  let statusBanner = "Tap ROLL DICE to begin your journey!";
  let stepTimer = 0;
  const STEP_DELAY = 260;

  // Camera & zoom state
  let zoom = 3.5;
  let MIN_ZOOM = 1.0;
  const MAX_ZOOM = 4.5;
  let camX = 0.5;
  let camY = 0.5;
  let targetCamX = 0.5;
  let targetCamY = 0.5;
  let autoFollow = true;

  // Touch / pointer gesture state
  let controlsBound = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartCamX = 0.5;
  let dragStartCamY = 0.5;
  let touchMovedDist = 0;
  let pinchStartDist = 0;
  let pinchStartZoom = 3.5;

  // Base unzoomed map rectangle inside logical 540x960 space
  let baseRect = { x: 0, y: 58, w: 540, h: 818 };

  function initAssets() {
    TILE_TYPES.forEach(type => {
      const lower = type.toLowerCase();
      const img = new Image();
      img.onerror = () => {
        if (!img.dataset.retriedUpper) {
          img.dataset.retriedUpper = "1";
          img.src = `assets/tiles/tile_${lower}.PNG`;
        }
      };
      img.src = `assets/tiles/tile_${lower}.png`;
      tileImages[type] = img;
    });

    for (let b = 1; b <= 5; b++) {
      const img = new Image();
      img.src = `assets/boards/bg_board_0${b}.png`;
      boardImages[b] = img;
    }

    tokenImg = new Image();
    tokenImg.onload = () => { tokenLoaded = true; };
    tokenImg.onerror = () => {
      if (!tokenImg.dataset.retriedUpper) {
        tokenImg.dataset.retriedUpper = "1";
        tokenImg.src = "assets/tokens/token_shared_party.PNG";
      }
    };
    tokenImg.src = "assets/tokens/token_shared_party.png";

    initControls();
  }

  function ensureRetinaCanvas(canvas, ctx) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.round(LOGICAL_W * dpr);
    const targetH = Math.round(LOGICAL_H * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
  }

  function getBoardTiles(boardNum) {
    if (typeof BOARDS_DATA === "undefined" || !BOARDS_DATA[boardNum]) return [];
    const entry = BOARDS_DATA[boardNum];
    if (Array.isArray(entry)) return entry;
    if (entry && Array.isArray(entry.tiles)) return entry.tiles;
    return [];
  }

  function getTileById(boardNum, id) {
    const tiles = getBoardTiles(boardNum);
    return tiles.find(t => t.id === id) || null;
  }

  function resolveTileTypeKey(tile) {
    if (!tile) return "SAFE";
    // Any split-path junction is strictly a SAFE tile
    if (Array.isArray(tile.next) && tile.next.length > 1) return "SAFE";

    const raw = (tile.type || "SAFE").toUpperCase();
    if (raw === "MINIBOSS") return "ELITE";
    if (TILE_TYPES.includes(raw)) return raw;
    return "SAFE";
  }

  function focusOnTile(tile, instant = false) {
    if (!tile) return;
    targetCamX = tile.x;
    targetCamY = tile.y;
    autoFollow = true;
    if (instant) {
      camX = targetCamX;
      camY = targetCamY;
      clampCamera();
    }
  }

  function syncFromSave() {
    if (!saveData) return;
    currentBoardNum = saveData.boardIndex || 1;
    if (!saveData.tileIndex) saveData.tileIndex = 1;

    isMoving = false;
    awaitingBranch = false;
    branchOptions = [];
    stepsRemaining = 0;

    if (typeof BOARDS_DATA === "undefined") {
      statusBanner = "ERROR: boards_data.js failed to load";
      return;
    }

    const tiles = getBoardTiles(currentBoardNum);
    if (!tiles.length) {
      statusBanner = `Board ${currentBoardNum}: No tiles found`;
      return;
    }

    const currentTile = getTileById(currentBoardNum, saveData.tileIndex) || tiles[0];
    focusOnTile(currentTile, true);

    const displayType = resolveTileTypeKey(currentTile);
    statusBanner = currentTile
      ? `Board ${currentBoardNum} - Tile ${currentTile.id} (${displayType})`
      : `Board ${currentBoardNum} - Ready`;
  }

  function rollDice() {
    if (isMoving || awaitingBranch) return;
    const tiles = getBoardTiles(currentBoardNum);
    if (!tiles.length) {
      statusBanner = "Cannot roll: Check boards_data.js";
      return;
    }

    const roll = Math.floor(Math.random() * 6) + 1;
    lastRoll = roll;
    stepsRemaining = roll;
    isMoving = true;
    autoFollow = true;
    stepTimer = performance.now();
    statusBanner = `Rolled a ${roll}! Moving...`;
  }

  function getStepXpReward() {
    if (typeof window.getEconParam === "function") {
      return Number(window.getEconParam("MOVE_TILE_XP", 6)) || 6;
    }
    return 6;
  }

  function awardStepXp() {
    const stepXp = getStepXpReward();
    if (typeof window.grantPartyXp === "function") {
      window.grantPartyXp(stepXp);
    } else if (saveData) {
      saveData.xp = (saveData.xp || 0) + stepXp;
    }
  }

  function advanceOneStep() {
    const currentId = saveData ? saveData.tileIndex : 1;
    const currentTile = getTileById(currentBoardNum, currentId);

    if (!currentTile || !Array.isArray(currentTile.next) || currentTile.next.length === 0) {
      isMoving = false;
      stepsRemaining = 0;
      statusBanner = `Reached end of Board ${currentBoardNum}!`;
      if (saveData) writeLocalSave(saveData);
      return;
    }

    if (currentTile.next.length > 1) {
      isMoving = false;
      awaitingBranch = true;
      branchOptions = currentTile.next
        .map(nextId => getTileById(currentBoardNum, nextId))
        .filter(Boolean);
      focusOnTile(currentTile, false);
      statusBanner = `Safe Junction - Tap a glowing tile (${stepsRemaining} left)`;
      return;
    }

    const nextId = currentTile.next[0];
    if (saveData) {
      saveData.tileIndex = nextId;
    }
    awardStepXp();
    stepsRemaining--;

    const landedTile = getTileById(currentBoardNum, nextId);
    if (landedTile) focusOnTile(landedTile, false);
    if (landedTile && (
      Number(landedTile.id) === 100 ||
      ['SHOP', 'MERCHANT', 'STORE', 'PEDDLER', 'BOSS', 'GUARDIAN'].includes((landedTile.type || '').toUpperCase())
    )) {
      stepsRemaining = 0;
    }

    if (stepsRemaining <= 0) {
      isMoving = false;
      if (saveData) writeLocalSave(saveData);
      onLandedOnTile(landedTile);
    } else {
      statusBanner = `Moving... (${stepsRemaining} left)`;
    }
  }

  function chooseBranch(tileObj) {
    if (!awaitingBranch || !tileObj) return;
    awaitingBranch = false;
    branchOptions = [];

    if (saveData) {
      saveData.tileIndex = tileObj.id;
    }
    awardStepXp();
    stepsRemaining--;
    focusOnTile(tileObj, false);

    if (
      Number(tileObj.id) === 100 ||
      resolveTileTypeKey(tileObj) === 'SHOP' ||
      ['SHOP', 'MERCHANT', 'STORE', 'PEDDLER', 'BOSS', 'GUARDIAN'].includes((tileObj.type || '').toUpperCase())
    ) {
      stepsRemaining = 0;
    }

    if (stepsRemaining <= 0) {
      isMoving = false;
      if (saveData) writeLocalSave(saveData);
      onLandedOnTile(tileObj);
    } else {
      isMoving = true;
      stepTimer = performance.now();
      statusBanner = `Path chosen! (${stepsRemaining} left)`;
    }
  }

  function onLandedOnTile(tile) {
    if (!tile) return;
    const resolved = resolveTileTypeKey(tile);
    if (Array.isArray(tile.next) && tile.next.length > 1) {
      statusBanner = `Safe Junction (Tile ${tile.id}) - Ready to roll!`;
      return;
    }

    const bNum = Number((saveData && saveData.boardIndex) || currentBoardNum || 1);
    const tNum = Number(tile.id || (saveData && saveData.tileIndex) || 1);
    statusBanner = `Landed on Tile ${tile.id}: ${resolved}!`;

    let cutinKey = resolved;
    if (resolved === 'MINIBOSS') cutinKey = 'ELITE';
    if (Number(tile.id) === 100 || resolved === 'GUARDIAN' || resolved === 'BOSS') cutinKey = 'BOSS';
    if (['SHOP', 'MERCHANT', 'STORE'].includes(resolved)) {
      cutinKey = `SHOP_B${bNum}`;
    }

    if (typeof playTileCutin === 'function') {
      playTileCutin(cutinKey, () => {
        if ((cutinKey === 'BATTLE' || cutinKey === 'ELITE') && typeof window.startCombatEncounter === 'function') {
          window.startCombatEncounter({
            type: cutinKey,
            boardId: bNum,
            tileId: tNum,
            onVictory: (summary) => {
              if (window.LootSystem && typeof window.LootSystem.rollCombatSpoils === 'function') {
                window.LootSystem.rollCombatSpoils(cutinKey, bNum, summary);
              }
              if (typeof writeLocalSave === 'function' && saveData) writeLocalSave(saveData);
              syncFromSave();
              statusBanner = `${cutinKey === 'ELITE' ? 'Elite' : 'Battle'} won! Tap ROLL DICE to continue.`;
            },
            onDefeat: () => {
              if (saveData) {
                saveData.tileIndex = 1;
                if (typeof writeLocalSave === 'function') writeLocalSave(saveData);
              }
              if (typeof window.syncPartyMaxStats === 'function') window.syncPartyMaxStats(true);
              syncFromSave();
              statusBanner = `Party defeated! Returned to Tile 1.`;
            }
          });
        } else if (cutinKey === 'EVENT' && window.eventCardManager) {
          window.eventCardManager.triggerEvent({
            boardIndex: bNum,
            onComplete: (result) => {
              if (saveData) {
                if (result.rubiesDelta) {
                  saveData.rubies = Math.max(0, (saveData.rubies || 0) + result.rubiesDelta);
                }
                if (result.xpDelta) {
                  saveData.xp = (saveData.xp || 0) + result.xpDelta;
                }
                if (result.moveTiles) {
                  const nextTile = Math.max(1, Math.min(100, (saveData.tileIndex || 1) + result.moveTiles));
                  saveData.tileIndex = nextTile;
                }
                writeLocalSave(saveData);
                syncFromSave();
              }
            }
          });
        } else if (cutinKey === 'BOSS') {
          const playBossVictory = () => {
            playTileCutin(`BOSS_B${bNum}_VICTORY`, () => {
              if (window.LootSystem && typeof window.LootSystem.triggerBossVictory === 'function') {
                window.LootSystem.triggerBossVictory(bNum, () => {
                  syncFromSave();
                  statusBanner = `Realm Boss defeated! Spoils collected.`;
                });
              } else if (window.LootSystem && typeof window.LootSystem.rollCombatSpoils === 'function') {
                window.LootSystem.rollCombatSpoils('BOSS', bNum);
                syncFromSave();
                statusBanner = `Realm Boss defeated! Spoils collected.`;
              }
            });
          };

          const launchBossCombat = () => {
            if (typeof window.startCombatEncounter === 'function') {
              window.startCombatEncounter({
                type: 'BOSS',
                boardId: bNum,
                tileId: tNum,
                onVictory: (summary) => {
                  if (window.LootSystem && typeof window.LootSystem.rollCombatSpoils === 'function') {
                    window.LootSystem.rollCombatSpoils('BOSS', bNum, summary);
                  }
                  if (typeof writeLocalSave === 'function' && saveData) writeLocalSave(saveData);
                  playBossVictory();
                },
                onDefeat: () => {
                  if (saveData) {
                    saveData.tileIndex = 1;
                    if (typeof writeLocalSave === 'function') writeLocalSave(saveData);
                  }
                  if (typeof window.syncPartyMaxStats === 'function') window.syncPartyMaxStats(true);
                  syncFromSave();
                  statusBanner = `Defeated by the Realm Guardian! Returned to Tile 1.`;
                }
              });
            } else {
              playBossVictory();
            }
          };

          playTileCutin(`BOSS_B${bNum}`, () => {
            if (bNum === 5) {
              playTileCutin('BOSS_B5_P2', launchBossCombat);
            } else {
              launchBossCombat();
            }
          });

        } else if (cutinKey.startsWith('SHOP')) {
          if (window.ShopModal && typeof window.ShopModal.open === 'function') {
            window.ShopModal.open({ boardIndex: bNum });
          } else {
            statusBanner = "Shop UI missing: check shop.js";
          }
        } else if (cutinKey === 'CHEST') {
          if (window.LootSystem && typeof window.LootSystem.triggerChestTile === 'function') {
            window.LootSystem.triggerChestTile(bNum, () => {
              syncFromSave();
              statusBanner = `Chest looted! Tap ROLL DICE to continue.`;
            });
          } else {
            statusBanner = "Loot UI missing: check loot.js";
          }
        } else if (cutinKey === 'PEDDLER') {
          if (window.LootSystem && typeof window.LootSystem.triggerPeddlerModal === 'function') {
            window.LootSystem.triggerPeddlerModal(bNum, () => {
              syncFromSave();
              statusBanner = `The Mysterious Peddler vanishes back into the rift...`;
            });
          } else {
            statusBanner = "Loot UI missing: check loot.js";
          }
        } else if (cutinKey === 'REST') {
          if (window.RestSystem && typeof window.RestSystem.triggerRestCampfire === 'function') {
            window.RestSystem.triggerRestCampfire(bNum, () => {
              syncFromSave();
              statusBanner = `Party rested at campfire! HP & MP fully restored.`;
            });
          } else {
            statusBanner = "Rest UI missing: check rest.js";
          }
        }
      });
    }
  }

  function switchBoard(delta) {
    isMoving = false;
    awaitingBranch = false;
    branchOptions = [];
    stepsRemaining = 0;

    let nextBoard = currentBoardNum + delta;
    if (nextBoard < 1) nextBoard = 5;
    if (nextBoard > 5) nextBoard = 1;
    currentBoardNum = nextBoard;

    if (saveData) {
      saveData.boardIndex = currentBoardNum;
      saveData.tileIndex = 1;
      writeLocalSave(saveData);
    }
    syncFromSave();
  }

  function adjustZoom(delta) {
    zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, +(zoom + delta).toFixed(2)));
    clampCamera();
  }

  function recenterCamera() {
    const activeId = saveData ? saveData.tileIndex : 1;
    const activeTile = getTileById(currentBoardNum, activeId);
    if (activeTile) {
      focusOnTile(activeTile, false);
    }
  }

  function computeBaseRect(bg) {
    const topMargin = 58;
    const bottomMargin = 84;
    const availW = LOGICAL_W;
    const availH = LOGICAL_H - topMargin - bottomMargin;

    if (!bg || !bg.complete || !bg.naturalWidth || !bg.naturalHeight) {
      MIN_ZOOM = 1.0;
      return { x: 0, y: topMargin, w: availW, h: availH };
    }

    const imgAspect = bg.naturalWidth / bg.naturalHeight;
    const boxAspect = availW / availH;

    let drawW, drawH;
    if (imgAspect > boxAspect) {
      drawW = availW;
      drawH = availW / imgAspect;
    } else {
      drawH = availH;
      drawW = availH * imgAspect;
    }

    // Ensure minimum zoom fills full logical width so no sidebars appear
    MIN_ZOOM = Math.max(1.0, +(availW / drawW).toFixed(2));
    if (zoom < MIN_ZOOM) zoom = MIN_ZOOM;

    const drawX = (availW - drawW) / 2;
    const drawY = topMargin + (availH - drawH) / 2;
    return { x: drawX, y: drawY, w: drawW, h: drawH };
  }

  function getZoomedDrawRect() {
    const topMargin = 58;
    const bottomMargin = 84;
    const viewW = LOGICAL_W;
    const viewH = LOGICAL_H - topMargin - bottomMargin;
    const viewCenterX = viewW / 2;
    const viewCenterY = topMargin + viewH / 2;

    const scaledW = baseRect.w * zoom;
    const scaledH = baseRect.h * zoom;

    const drawX = viewCenterX - camX * scaledW;
    const drawY = viewCenterY - camY * scaledH;

    return { x: drawX, y: drawY, w: scaledW, h: scaledH };
  }

  function clampCamera() {
    const topMargin = 58;
    const bottomMargin = 84;
    const viewW = LOGICAL_W;
    const viewH = LOGICAL_H - topMargin - bottomMargin;

    const scaledW = baseRect.w * zoom;
    const scaledH = baseRect.h * zoom;

    if (scaledW <= viewW) {
      camX = 0.5;
    } else {
      const halfSpanX = (viewW / 2) / scaledW;
      camX = Math.max(halfSpanX, Math.min(1 - halfSpanX, camX));
    }

    if (scaledH <= viewH) {
      camY = 0.5;
    } else {
      const halfSpanY = (viewH / 2) / scaledH;
      camY = Math.max(halfSpanY, Math.min(1 - halfSpanY, camY));
    }
  }

  function worldToScreen(nx, ny, zoomedRect) {
    return {
      x: zoomedRect.x + nx * zoomedRect.w,
      y: zoomedRect.y + ny * zoomedRect.h
    };
  }

  function trySelectBranchAtLogicalPoint(lx, ly) {
    if (!awaitingBranch || branchOptions.length === 0) return false;
    const zRect = getZoomedDrawRect();
    const hitRadius = Math.max(32, 14 * zoom);

    for (const opt of branchOptions) {
      const pt = worldToScreen(opt.x, opt.y, zRect);
      const dist = Math.hypot(lx - pt.x, ly - pt.y);
      if (dist <= hitRadius) {
        chooseBranch(opt);
        return true;
      }
    }
    return false;
  }

  function clientToLogical(clientX, clientY, canvas) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
      y: ((clientY - rect.top) / rect.height) * LOGICAL_H
    };
  }

  function handleCanvasClick(clientX, clientY, canvas) {
    if (touchMovedDist > 14) return;
    const pt = clientToLogical(clientX, clientY, canvas);
    trySelectBranchAtLogicalPoint(pt.x, pt.y);
  }

  function initControls() {
    if (controlsBound) return;
    const canvas = document.getElementById("stage");
    if (!canvas) return;
    controlsBound = true;

    canvas.addEventListener("touchstart", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      if (e.touches.length === 1) {
        isDragging = true;
        autoFollow = false;
        touchMovedDist = 0;
        dragStartX = e.touches[0].clientX;
        dragStartY = e.touches[0].clientY;
        dragStartCamX = camX;
        dragStartCamY = camY;
      } else if (e.touches.length === 2) {
        isDragging = false;
        autoFollow = false;
        touchMovedDist = 999;
        pinchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchStartZoom = zoom;
      }
    }, { passive: true });

    canvas.addEventListener("touchmove", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      if (e.touches.length === 1 && isDragging) {
        const dx = e.touches[0].clientX - dragStartX;
        const dy = e.touches[0].clientY - dragStartY;
        touchMovedDist = Math.max(touchMovedDist, Math.hypot(dx, dy));

        const rect = canvas.getBoundingClientRect();
        const logicalDx = (dx / rect.width) * LOGICAL_W;
        const logicalDy = (dy / rect.height) * LOGICAL_H;

        const scaledW = baseRect.w * zoom;
        const scaledH = baseRect.h * zoom;

        camX = dragStartCamX - logicalDx / scaledW;
        camY = dragStartCamY - logicalDy / scaledH;
        clampCamera();
      } else if (e.touches.length === 2 && pinchStartDist > 0) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const factor = dist / pinchStartDist;
        zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, +(pinchStartZoom * factor).toFixed(2)));
        clampCamera();
      }
    }, { passive: true });

    canvas.addEventListener("touchend", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      if (e.touches.length === 0) {
        isDragging = false;
        pinchStartDist = 0;
      }
    }, { passive: true });

    // Trusted click gesture (required by iOS Safari to allow video.play() on branch selection)
    canvas.addEventListener("click", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      if (touchMovedDist > 14) return;
      const pt = clientToLogical(e.clientX, e.clientY, canvas);
      trySelectBranchAtLogicalPoint(pt.x, pt.y);
    });

    // Desktop / pointer drag fallback
    canvas.addEventListener("mousedown", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      isDragging = true;
      autoFollow = false;
      touchMovedDist = 0;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartCamX = camX;
      dragStartCamY = camY;
    });

    window.addEventListener("mousemove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      touchMovedDist = Math.max(touchMovedDist, Math.hypot(dx, dy));

      const rect = canvas.getBoundingClientRect();
      const logicalDx = (dx / rect.width) * LOGICAL_W;
      const logicalDy = (dy / rect.height) * LOGICAL_H;

      camX = dragStartCamX - logicalDx / (baseRect.w * zoom);
      camY = dragStartCamY - logicalDy / (baseRect.h * zoom);
      clampCamera();
    });

    window.addEventListener("mouseup", () => {
      isDragging = false;
    });

    // Wire optional HUD zoom/recenter buttons if present
    const btnZoomIn = document.getElementById("btn-zoom-in");
    const btnZoomOut = document.getElementById("btn-zoom-out");
    const btnRecenter = document.getElementById("btn-recenter");
    if (btnZoomIn) btnZoomIn.addEventListener("click", () => adjustZoom(0.5));
    if (btnZoomOut) btnZoomOut.addEventListener("click", () => adjustZoom(-0.5));
    if (btnRecenter) btnRecenter.addEventListener("click", () => recenterCamera());
  }

  function update(now) {
    if (isMoving && now - stepTimer >= STEP_DELAY) {
      stepTimer = now;
      advanceOneStep();
    }

    if (autoFollow && !isDragging) {
      camX += (targetCamX - camX) * 0.16;
      camY += (targetCamY - camY) * 0.16;
      clampCamera();
    }
  }

  function render(ctx, canvas) {
    ensureRetinaCanvas(canvas, ctx);

    const w = LOGICAL_W;
    const h = LOGICAL_H;

    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, w, h);

    // 1. Compute base & zoomed map rectangles
    const bg = boardImages[currentBoardNum];
    baseRect = computeBaseRect(bg);
    clampCamera();
    const zRect = getZoomedDrawRect();

    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, zRect.x, zRect.y, zRect.w, zRect.h);
    }

    const tiles = getBoardTiles(currentBoardNum);

    if (tiles.length > 0) {
      // 2. Draw Subtle Path Connectors
      ctx.save();
      ctx.strokeStyle = "rgba(255, 230, 150, 0.38)";
      ctx.lineWidth = Math.max(2, 1.3 * zoom);
      tiles.forEach(t => {
        if (!Array.isArray(t.next)) return;
        const p1 = worldToScreen(t.x, t.y, zRect);
        t.next.forEach(nextId => {
          const target = getTileById(currentBoardNum, nextId);
          if (!target) return;
          const p2 = worldToScreen(target.x, target.y, zRect);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        });
      });
      ctx.restore();

      // 3. Draw Tile Medallions with Circular Anti-Aliased Edge Clip
      const medallionSize = Math.max(18, 13.5 * zoom);
      const clipRadius = medallionSize * 0.465;

      tiles.forEach(t => {
        const pt = worldToScreen(t.x, t.y, zRect);
        const typeKey = resolveTileTypeKey(t);
        let img = tileImages[typeKey];
        if (!img || !img.complete || img.naturalWidth === 0) {
          img = tileImages["SAFE"] || tileImages["REST"];
        }

        if (img && img.complete && img.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, clipRadius, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(
            img,
            pt.x - medallionSize / 2,
            pt.y - medallionSize / 2,
            medallionSize,
            medallionSize
          );
          ctx.restore();

          ctx.save();
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, clipRadius, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(246, 213, 126, 0.55)";
          ctx.lineWidth = 1.25;
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, clipRadius, 0, Math.PI * 2);
          ctx.fillStyle = "#334155";
          ctx.fill();
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });

      // 4. Highlight Branch Options at Split Paths
      if (awaitingBranch) {
        const pulse = medallionSize * 0.62 + Math.sin(performance.now() / 150) * 4;
        branchOptions.forEach(opt => {
          const pt = worldToScreen(opt.x, opt.y, zRect);
          ctx.save();
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pulse, 0, Math.PI * 2);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.restore();
        });
      }

      // 5. Draw Shared Party Token on Active Tile
      const activeId = saveData ? saveData.tileIndex : 1;
      const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];
      if (activeTile) {
        const pt = worldToScreen(activeTile.x, activeTile.y, zRect);
        const tokenSize = Math.max(36, 24 * zoom);
        const drawY = pt.y - tokenSize * 0.24;

        if (tokenLoaded && tokenImg) {
          ctx.drawImage(
            tokenImg,
            pt.x - tokenSize / 2,
            drawY - tokenSize / 2,
            tokenSize,
            tokenSize
          );
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, drawY, tokenSize * 0.32, 0, Math.PI * 2);
          ctx.fillStyle = "#f59e0b";
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }
    }

    // 6. Top HUD Bar
    ctx.fillStyle = "rgba(10, 14, 26, 0.94)";
    ctx.fillRect(0, 0, w, 58);

    ctx.fillStyle = "#f6d57e";
    ctx.font = "bold 16px Georgia";
    ctx.textAlign = "left";
    ctx.fillText(`BOARD ${currentBoardNum}/5`, 14, 24);

    const activeId = saveData ? saveData.tileIndex : 1;
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(`Tile: ${activeId}/100 (${zoom.toFixed(1)}x)`, 14, 46);

    ctx.textAlign = "center";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`LVL ${saveData ? saveData.level : 1} (${saveData ? saveData.xp : 0} XP)`, w / 2, 24);

    ctx.fillStyle = "#fb7185";
    ctx.fillText(`Rubies: ${saveData ? saveData.rubies : 0}`, w / 2, 46);

    // 7. Bottom Status Banner (lifted clear of Roll Dice button)
    ctx.fillStyle = "rgba(10, 14, 26, 0.94)";
    ctx.fillRect(0, h - 122, w, 30);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(statusBanner, w / 2, h - 102);
  }

  return {
    initAssets,
    syncFromSave,
    rollDice,
    switchBoard,
    adjustZoom,
    recenterCamera,
    handleCanvasClick,
    handlePointerDown: () => {},
    handlePointerMove: () => {},
    handlePointerUp: () => {},
    update,
    render,
    getState: () => ({ isMoving, awaitingBranch, lastRoll, zoom })
  };
})();

const CUTIN_CONFIG = {
  CHEST:   { src: 'assets/vfx/tile_animation_chest.mp4',   cutoff: 3.5 },
  REST:    { src: 'assets/vfx/tile_animation_rest.mp4',    cutoff: 3.5 },
  BATTLE:  { src: 'assets/vfx/tile_animation_battle.mp4',  cutoff: 3.5 },
  EVENT:   { src: 'assets/vfx/tile_animation_event.mp4',   cutoff: 3.5 },
  SHOP:    { src: 'assets/vfx/tile_animation_shop.mp4',    cutoff: 6.0 },
  SHOP_B1: { src: 'assets/vfx/tile_animation_shop_b1.mp4', cutoff: 6.0 },
  SHOP_B2: { src: 'assets/vfx/tile_animation_shop_b2.mp4', cutoff: 6.0 },
  SHOP_B3: { src: 'assets/vfx/tile_animation_shop_b3.mp4', cutoff: 6.0 },
  SHOP_B4: { src: 'assets/vfx/tile_animation_shop_b4.mp4', cutoff: 6.0 },
  SHOP_B5: { src: 'assets/vfx/tile_animation_shop_b5.mp4', cutoff: 6.0 },
  ELITE:   { src: 'assets/vfx/tile_animation_elite.mp4',   cutoff: 4.0 },
  BOSS:    { src: 'assets/vfx/tile_animation_boss.mp4',    cutoff: 6.5 },

  BOSS_B1: { src: 'assets/videos/boss_b1_treant_intro.mp4', cutoff: 99 },
  BOSS_B2: { src: 'assets/videos/boss_b2_wyrm_intro.mp4', cutoff: 99 },
  BOSS_B3: { src: 'assets/videos/boss_b3_magma_intro.mp4', cutoff: 99 },
  BOSS_B4: { src: 'assets/videos/boss_b4_gryphon_intro.mp4', cutoff: 99 },
  BOSS_B5: { src: 'assets/videos/boss_b5_malakor_p1_intro.mp4', cutoff: 99 },
  BOSS_B5_P2: { src: 'assets/videos/boss_b5_malakor_p2.mp4', cutoff: 99 },
  BOSS_B1_VICTORY: { src: 'assets/videos/boss_b1_victory.mp4', cutoff: 99 },
  BOSS_B2_VICTORY: { src: 'assets/videos/boss_b2_victory.mp4', cutoff: 99 },
  BOSS_B3_VICTORY: { src: 'assets/videos/boss_b3_victory.mp4', cutoff: 99 },
  BOSS_B4_VICTORY: { src: 'assets/videos/boss_b4_victory.mp4', cutoff: 99 },
  BOSS_B5_VICTORY: { src: 'assets/videos/boss_b5_victory.mp4', cutoff: 99 },
  PEDDLER: { src: 'assets/videos/peddler_cutin.mp4', cutoff: 99 },
  MIMIC_FIGHT: { src: 'assets/videos/mimic_fight.mp4', cutoff: 99 },
  MIMIC_PRY: { src: 'assets/videos/mimic_pry.mp4', cutoff: 99 }
};
const BARNABY_DIALOGUE = {
  1: [
    "Whoa there, girls! Look who made it down the forest trail—fresh potions and starter steel, straight off the wagon!",
    "Barnaby's Traveling Goods, at your service! Got Rubies? I've got the gear to get you past the Whispering Woods!",
    "Easy now, Bessie! Step right up travelers—stock up before those forest beasts catch your scent!"
  ],
  2: [
    "Good thing I brought my crystal headlamp! Watch your step by the pools and check out these cavern-grade wares!",
    "Even my mushroom-shell tortoise needed a breather down here! Take a look at what I hauled through the tunnels!",
    "Bioluminescent brews and reinforced shields—hand-picked for surviving the Sunken Mire!"
  ],
  3: [
    "Whew! This caldera heat's brutal, but my lava slug loves it! Come see the fire-forged blades I just loaded up!",
    "Keep your boots off the magma vents, travelers! Got fresh crimson elixirs and masterwork steel right here!",
    "Hot enough for ya? Good thing Barnaby always packs top-shelf gear for the Molten Caldera!"
  ],
  4: [
    "Spotted you through my spyglass miles below! My bugbear hauled these celestial relics all the way up—take your pick!",
    "Thin air up on Skyward Peaks, isn't it? Lucky for you, my wagon's stocked with sky-forged armor and starlight bows!",
    "Hold onto your hats in this wind! Step closer and browse the finest wares above the clouds!"
  ],
  5: [
    "Keep your voices low near Malakor's gates... My void horse is restless, so grab the strongest relics you can carry!",
    "Made it all the way to the Citadel! Only legendary void-forged gear left on the cart—spend those Rubies wisely!",
    "Malakor's army is right beyond that bridge. Let Barnaby outfit your party for the final showdown!"
  ]
};

function showBarnabyBubble(overlay, boardNum) {
  removeBarnabyBubble();
  const lines = BARNABY_DIALOGUE[boardNum] || BARNABY_DIALOGUE[1];
  const line = lines[Math.floor(Math.random() * lines.length)];

  overlay.style.alignItems = 'flex-start';
  overlay.style.justifyContent = 'center';

  const box = document.createElement('div');
  box.id = 'barnabySpeechBubble';
  box.style.setProperty('position', 'fixed', 'important');
  box.style.setProperty('top', '28px', 'important');
  box.style.setProperty('bottom', 'auto', 'important');
  box.style.setProperty('left', '50%', 'important');
  box.style.setProperty('transform', 'translateX(-50%)', 'important');
  box.style.setProperty('margin', '0', 'important');
  box.style.setProperty('width', '90%', 'important');
  box.style.setProperty('max-width', '460px', 'important');
  box.style.setProperty('background', 'linear-gradient(180deg, rgba(15,23,42,0.92), rgba(9,13,22,0.96))', 'important');
  box.style.setProperty('border', '2px solid #f6d57e', 'important');
  box.style.setProperty('border-radius', '14px', 'important');
  box.style.setProperty('padding', '11px 15px', 'important');
  box.style.setProperty('box-shadow', '0 8px 28px rgba(0,0,0,0.85)', 'important');
  box.style.setProperty('color', '#f8fafc', 'important');
  box.style.setProperty('font-family', 'Georgia, serif', 'important');
  box.style.setProperty('z-index', '99999', 'important');
  box.style.setProperty('pointer-events', 'none', 'important');
  box.style.setProperty('text-align', 'left', 'important');

  box.innerHTML = `<div style="font-size:11px;font-weight:bold;letter-spacing:1.2px;color:#f6d57e;margin-bottom:4px;text-transform:uppercase;">Barnaby &bull; Traveling Merchant</div><div style="font-size:14px;line-height:1.4;color:#f1f5f9;">"${line}"</div>`;
  document.body.appendChild(box);
}

function removeBarnabyBubble() {
  const existing = document.getElementById('barnabySpeechBubble');
  if (existing) existing.remove();
}
window.playTileCutin = playTileCutin;
function playTileCutin(tileType, onComplete) {
  const cfg = CUTIN_CONFIG[tileType];
  if (!cfg) {
    if (typeof onComplete === 'function') onComplete();
    return;
  }

  const overlay = document.getElementById('cutinOverlay');
  const video = document.getElementById('cutinVideo');
  if (!overlay || !video) {
    if (typeof onComplete === 'function') onComplete();
    return;
  }

  // Clear any stale listeners & timestamps from a previous chained video before binding new ones
  video.ontimeupdate = null;
  video.onended = null;
  video.onerror = null;
  video.onloadedmetadata = null;
  overlay.onclick = null;
  try { video.pause(); } catch (e) {}

  // Enforce iOS Safari inline & muted playback so forced-stop tiles (SHOP/BOSS) never get blocked
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');

  let finished = false;
  let fading = false;
  let readyForCutoff = false;
  const FADE_SEC = 0.35;

  const finish = () => {
    if (finished) return;
    finished = true;
    video.ontimeupdate = null;
    video.onended = null;
    video.onerror = null;
    video.onloadedmetadata = null;
    overlay.onclick = null;
    overlay.style.opacity = '0';
    setTimeout(() => {
      try { video.pause(); } catch (e) {}
      removeBarnabyBubble();
      overlay.style.display = 'none';
      if (typeof onComplete === 'function') onComplete();
    }, FADE_SEC * 1000);
  };

  if (tileType.startsWith('SHOP_B')) {
    const bNum = Number(tileType.replace('SHOP_B', '')) || 1;
    showBarnabyBubble(overlay, bNum);
  } else {
    removeBarnabyBubble();
  }

  // Build candidate source list (handles .mp4, .MP4, and generic shop fallback)
  const candidates = [cfg.src];
  if (cfg.src.endsWith('.mp4')) {
    candidates.push(cfg.src.replace(/\.mp4$/, '.MP4'));
  }
  if (tileType === 'BOSS_B5_P2') {
    candidates.push('assets/videos/boss_b5_malakor_p2_intro.mp4');
    candidates.push('assets/videos/boss_b5_malakor_p2_intro.MP4');
  }
  if (tileType.startsWith('SHOP_B')) {
    const bNum = Number(tileType.replace('SHOP_B', '')) || 1;
    candidates.push(`assets/vfx/tile_animation_shop_${bNum}.mp4`);
    candidates.push(`assets/vfx/tile_animation_shop_${bNum}.MP4`);
    candidates.push('assets/vfx/tile_animation_shop.mp4');
    candidates.push('assets/vfx/tile_animation_shop.MP4');
  }

  let candidateIdx = 0;

  const tryNextCandidate = () => {
    if (finished) return;
    if (candidateIdx >= candidates.length) {
      finish();
      return;
    }
    readyForCutoff = false;
    const nextSrc = candidates[candidateIdx++];
    video.src = nextSrc;
    try { video.currentTime = 0; } catch (e) {}
    video.load();
    video.play().catch(() => {
      tryNextCandidate();
    });
  };

  video.onloadedmetadata = () => {
    try { video.currentTime = 0; } catch (e) {}
    readyForCutoff = true;
  };

  video.onerror = () => {
    tryNextCandidate();
  };

  overlay.style.display = 'flex';
  requestAnimationFrame(() => {
    if (!finished) overlay.style.opacity = '1';
  });

  video.ontimeupdate = () => {
    if (!readyForCutoff) return;
    if (!fading && video.currentTime >= cfg.cutoff - FADE_SEC) {
      fading = true;
      finish();
    }
  };

  video.onended = finish;
  setTimeout(() => { if (!finished) overlay.onclick = finish; }, 450);

  tryNextCandidate();
}
