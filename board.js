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
      saveData.xp = (saveData.xp || 0) + 6;
    }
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
      saveData.xp = (saveData.xp || 0) + 6;
    }
          stepsRemaining--;
      focusOnTile(tileObj, false);

          if (
      resolveTileTypeKey(tileObj) === 'SHOP' ||
      ['SHOP', 'MERCHANT', 'STORE', 'PEDDLER'].includes((tileObj.type || '').toUpperCase())
    ) {
      stepsRemaining = 0;
    }


      if (stepsRemaining <= 0) {
        isMoving = false;
        if (savedData) writeLocalSave(savedData);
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

  statusBanner = `Landed on Tile ${tile.id}: ${resolved}!`;
    let cutinKey = resolved;
  if (resolved === 'MINIBOSS') cutinKey = 'ELITE';
      if (Number(tile.id) === 100 || resolved === 'GUARDIAN' || resolved === 'BOSS') cutinKey = 'BOSS';
    if (['SHOP', 'MERCHANT', 'STORE', 'PEDDLER'].includes(resolved)) cutinKey = 'SHOP';



    if (typeof playTileCutin === 'function') {
      playTileCutin(cutinKey, () => {
        if (cutinKey === 'EVENT' && window.eventCardManager) {
          window.eventCardManager.triggerEvent({
                        boardIndex: (saveData && saveData.boardIndex) || 1,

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
          const bNum = (saveData && saveData.boardIndex) || 1;

          playTileCutin(`BOSS_B${bNum}`, () => {
            console.log(`Boss B${bNum} cutscene complete — ready for Boss Combat!`);
            // Next step: launch Boss Combat state here
          });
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
    const hitRadius = Math.max(28, 12 * zoom);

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
    if (touchMovedDist > 12) return;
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
        if (isDragging && touchMovedDist <= 12 && e.changedTouches.length > 0) {
          const t = e.changedTouches[0];
          const pt = clientToLogical(t.clientX, t.clientY, canvas);
          trySelectBranchAtLogicalPoint(pt.x, pt.y);
        }
        isDragging = false;
        pinchStartDist = 0;
      }
    }, { passive: true });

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
      const clipRadius = medallionSize * 0.465; // Trims 1-2px outer background-removal halo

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

          // Subtle crisp gold ring to unify clipped edge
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
    update,
    render,
    getState: () => ({ isMoving, awaitingBranch, lastRoll, zoom })
  };
})();

const CUTIN_CONFIG = {
  CHEST:  { src: 'assets/vfx/tile_animation_chest.mp4',  cutoff: 3.5 },
  REST:   { src: 'assets/vfx/tile_animation_rest.mp4',   cutoff: 3.5 },
  BATTLE: { src: 'assets/vfx/tile_animation_battle.mp4', cutoff: 3.5},
  EVENT:  { src: 'assets/vfx/tile_animation_event.mp4',  cutoff: 3.5 },
  SHOP:   { src: 'assets/vfx/tile_animation_shop.mp4',   cutoff: 6.0 },
  ELITE:  { src: 'assets/vfx/tile_animation_elite.mp4',  cutoff: 4.0 },
  BOSS:   { src: 'assets/vfx/tile_animation_boss.mp4',   cutoff: 6.5 },

    BOSS_B1: { src: 'assets/videos/boss_b1_treant_intro.mp4', cutoff: 99 },
    BOSS_B2: { src: 'assets/videos/boss_b2_wyrm_intro.mp4', cutoff: 99 },
    BOSS_B3: { src: 'assets/videos/boss_b3_magma_intro.mp4', cutoff: 99 },
    BOSS_B4: { src: 'assets/videos/boss_b4_gryphon_intro.mp4', cutoff: 99 },
    BOSS_B5: { src: 'assets/videos/boss_b5_malakor_p1_intro.mp4', cutoff: 99 }
  };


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

  let finished = false;
  let fading = false;
  const FADE_SEC = 0.35;

  const finish = () => {
    if (finished) return;
    finished = true;
    overlay.style.opacity = '0';
    setTimeout(() => {
      video.pause();
      overlay.style.display = 'none';
      if (typeof onComplete === 'function') onComplete();
    }, FADE_SEC * 1000);
  };

    video.src = cfg.src;
  video.load();

  overlay.style.display = 'flex';
  requestAnimationFrame(() => {
    overlay.style.opacity = '1';
  });

  video.ontimeupdate = () => {
    if (!fading && video.currentTime >= cfg.cutoff - FADE_SEC) {
      fading = true;
      finish();
    }
  };

  video.onended = finish;
    overlay.onclick = null;
  setTimeout(() => { if (!finished) overlay.onclick = finish; }, 350);


  video.play().catch(() => {
    overlay.style.display = 'none';
    if (typeof onComplete === 'function') onComplete();
  });
}

