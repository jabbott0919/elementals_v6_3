// board.js — 3.5x Zoom Camera, Pinch/Drag Scouting, Touch Split-Path & Auto-Mapped Tile Medallions
const BoardEngine = (() => {
  const TILE_TYPES = ["BATTLE", "SAFE", "REST", "EVENT", "ELITE", "CHEST", "SHOP", "BOSS"];
  const tileImages = {};
  const boardImages = {};
  let tokenImg = null;
  let tokenLoaded = false;

  // Local runtime state
  let currentBoardNum = 1;
  let isMoving = false;
  let stepsRemaining = 0;
  let lastRoll = null;
  let awaitingBranch = false;
  let branchOptions = [];
  let statusBanner = "Tap ROLL DICE to begin your journey!";
  let stepTimer = 0;
  const STEP_DELAY = 260;

  // Camera state (zoomed in 3.5x by default, centered on party token)
  let zoom = 3.5;
  const MIN_ZOOM = 1.0;
  const MAX_ZOOM = 4.5;
  let camX = 0.5;
  let camY = 0.9;
  let targetCamX = 0.5;
  let targetCamY = 0.9;
  let autoFollow = true;

  // Touch & drag state
  let isDragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragLastX = 0;
  let dragLastY = 0;
  let pinchStartDist = 0;
  let pinchStartZoom = 3.5;

  // Base unzoomed aspect-locked map rect
  let baseRect = { x: 0, y: 58, w: 540, h: 780 };

  function loadImageWithRetry(basePath, onLoaded) {
    const img = new Image();
    img.onload = () => { if (onLoaded) onLoaded(img); };
    img.onerror = () => {
      if (basePath.endsWith(".png")) {
        img.onerror = null;
        img.src = basePath.slice(0, -4) + ".PNG";
      }
    };
    img.src = basePath;
    return img;
  }

  function initAssets() {
    TILE_TYPES.forEach(type => {
      tileImages[type] = loadImageWithRetry(`assets/tiles/tile_${type.toLowerCase()}.png`);
    });

    for (let b = 1; b <= 5; b++) {
      boardImages[b] = loadImageWithRetry(`assets/boards/bg_board_0${b}.png`);
    }

    tokenImg = loadImageWithRetry("assets/tokens/token_shared_party.png", () => {
      tokenLoaded = true;
    });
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

  function resolveTileImage(rawType) {
    const key = (rawType || "SAFE").toUpperCase().trim();
    const mappedKey = (key === "MINIBOSS") ? "ELITE" : (TILE_TYPES.includes(key) ? key : "SAFE");
    const primary = tileImages[mappedKey];
    if (primary && primary.complete && primary.naturalWidth > 0) return primary;

    const safeImg = tileImages["SAFE"];
    if (safeImg && safeImg.complete && safeImg.naturalWidth > 0) return safeImg;

    const restImg = tileImages["REST"];
    if (restImg && restImg.complete && restImg.naturalWidth > 0) return restImg;

    return null;
  }

  function centerOnCurrentTile(snapImmediately = false) {
    const tiles = getBoardTiles(currentBoardNum);
    const activeId = saveData ? saveData.tileIndex : 1;
    const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];
    if (activeTile) {
      targetCamX = activeTile.x;
      targetCamY = activeTile.y;
      if (snapImmediately) {
        camX = activeTile.x;
        camY = activeTile.y;
      }
    }
    autoFollow = true;
  }

  function syncFromSave() {
    if (!saveData) return;
    currentBoardNum = saveData.boardIndex || 1;
    if (!saveData.tileIndex) saveData.tileIndex = 1;

    if (typeof BOARDS_DATA === "undefined") {
      statusBanner = "ERROR: boards_data.js failed to load";
      return;
    }

    const tiles = getBoardTiles(currentBoardNum);
    if (!tiles.length) {
      statusBanner = `Board ${currentBoardNum}: No tiles found`;
      return;
    }

    centerOnCurrentTile(true);
    const currentTile = getTileById(currentBoardNum, saveData.tileIndex);
    statusBanner = currentTile
      ? `Board ${currentBoardNum} - Tile ${currentTile.id} (${currentTile.type})`
      : `Board ${currentBoardNum} - Ready`;
  }

  function rollDice() {
    if (isMoving || awaitingBranch) return;
    const tiles = getBoardTiles(currentBoardNum);
    if (!tiles.length) {
      statusBanner = "Cannot roll: Check boards_data.js";
      return;
    }

    centerOnCurrentTile(false);
    const roll = Math.floor(Math.random() * 6) + 1;
    lastRoll = roll;
    stepsRemaining = roll;
    isMoving = true;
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
      centerOnCurrentTile(false);
      statusBanner = `Path splits! Tap a glowing tile (${stepsRemaining} left)`;
      return;
    }

    const nextId = currentTile.next[0];
    if (saveData) {
      saveData.tileIndex = nextId;
      saveData.xp = (saveData.xp || 0) + 6;
    }
    stepsRemaining--;
    centerOnCurrentTile(false);

    const landedTile = getTileById(currentBoardNum, nextId);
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
    centerOnCurrentTile(false);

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
    statusBanner = `Landed on Tile ${tile.id}: ${tile.type}!`;
  }

  function switchBoard(delta) {
    if (isMoving || awaitingBranch) return;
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
  }

  function recenterCamera() {
    centerOnCurrentTile(false);
  }

  function computeBaseRect(bg, canvasW, canvasH) {
    const topMargin = 58;
    const bottomMargin = 104;
    const availW = canvasW;
    const availH = canvasH - topMargin - bottomMargin;

    if (!bg || !bg.complete || !bg.naturalWidth || !bg.naturalHeight) {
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

    const drawX = (availW - drawW) / 2;
    const drawY = topMargin + (availH - drawH) / 2;
    return { x: drawX, y: drawY, w: drawW, h: drawH };
  }

  function getViewportCenter(canvasW, canvasH) {
    const topMargin = 58;
    const bottomMargin = 104;
    return {
      vx: canvasW / 2,
      vy: topMargin + (canvasH - topMargin - bottomMargin) / 2
    };
  }

  function worldToScreen(normX, normY, canvasW, canvasH) {
    const { vx, vy } = getViewportCenter(canvasW, canvasH);
    const screenX = vx + (normX - camX) * baseRect.w * zoom;
    const screenY = vy + (normY - camY) * baseRect.h * zoom;
    return { x: screenX, y: screenY };
  }

  function clampCamera() {
    camX = Math.max(0.0, Math.min(1.0, camX));
    camY = Math.max(0.0, Math.min(1.0, camY));
  }

  function tryTapBranchAt(clientX, clientY, canvas) {
    if (!awaitingBranch || branchOptions.length === 0) return false;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (clientX - rect.left) * scaleX;
    const clickY = (clientY - rect.top) * scaleY;

    for (const opt of branchOptions) {
      const pos = worldToScreen(opt.x, opt.y, canvas.width, canvas.height);
      const hitRadius = Math.max(32, 16 * zoom);
      const dist = Math.hypot(clickX - pos.x, clickY - pos.y);
      if (dist <= hitRadius) {
        chooseBranch(opt);
        return true;
      }
    }
    return false;
  }

  function attachControls(canvas) {
    canvas.addEventListener("touchstart", (e) => {
      if (currentState !== GAME_STATE.BOARD) return;
      if (e.touches.length === 1) {
        isDragging = true;
        dragMoved = false;
        dragStartX = e.touches[0].clientX;
        dragStartY = e.touches[0].clientY;
        dragLastX = dragStartX;
        dragLastY = dragStartY;
      } else if (e.touches.length === 2) {
        isDragging = false;
        dragMoved = true;
        pinchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchStartZoom = zoom;
      }
    }, { passive: true });

    canvas.addEventListener("touchmove", (e) => {
      if (currentState !== GAME_STATE.BOARD) return;
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      if (e.touches.length === 1 && isDragging) {
        const cx = e.touches[0].clientX;
        const cy = e.touches[0].clientY;
        if (Math.hypot(cx - dragStartX, cy - dragStartY) > 10) {
          dragMoved = true;
          autoFollow = false;
        }
        const dx = (cx - dragLastX) * scaleX;
        const dy = (cy - dragLastY) * scaleY;
        dragLastX = cx;
        dragLastY = cy;

        camX -= dx / (baseRect.w * zoom);
        camY -= dy / (baseRect.h * zoom);
        clampCamera();
      } else if (e.touches.length === 2 && pinchStartDist > 0) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const ratio = dist / pinchStartDist;
        zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, +(pinchStartZoom * ratio).toFixed(2)));
      }
    }, { passive: false });

    canvas.addEventListener("touchend", (e) => {
      if (currentState !== GAME_STATE.BOARD) return;
      if (isDragging && !dragMoved && e.changedTouches.length === 1) {
        const touch = e.changedTouches[0];
        tryTapBranchAt(touch.clientX, touch.clientY, canvas);
      }
      isDragging = false;
      pinchStartDist = 0;
    });

    canvas.addEventListener("mousedown", (e) => {
      if (currentState !== GAME_STATE.BOARD) return;
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
    });

    window.addEventListener("mousemove", (e) => {
      if (!isDragging || currentState !== GAME_STATE.BOARD) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 6) {
        dragMoved = true;
        autoFollow = false;
      }
      const dx = (e.clientX - dragLastX) * scaleX;
      const dy = (e.clientY - dragLastY) * scaleY;
      dragLastX = e.clientX;
      dragLastY = e.clientY;
      camX -= dx / (baseRect.w * zoom);
      camY -= dy / (baseRect.h * zoom);
      clampCamera();
    });

    window.addEventListener("mouseup", (e) => {
      if (isDragging && !dragMoved && currentState === GAME_STATE.BOARD) {
        tryTapBranchAt(e.clientX, e.clientY, canvas);
      }
      isDragging = false;
    });
  }

  function update(now) {
    if (isMoving && now - stepTimer >= STEP_DELAY) {
      stepTimer = now;
      advanceOneStep();
    }

    if (autoFollow) {
      camX += (targetCamX - camX) * 0.14;
      camY += (targetCamY - camY) * 0.14;
    }
  }

  function render(ctx, canvas) {
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, w, h);

    const bg = boardImages[currentBoardNum];
    baseRect = computeBaseRect(bg, w, h);
    const { vx, vy } = getViewportCenter(w, h);

    const drawW = baseRect.w * zoom;
    const drawH = baseRect.h * zoom;
    const drawX = vx - camX * drawW;
    const drawY = vy - camY * drawH;

    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, drawX, drawY, drawW, drawH);
    }

    const tiles = getBoardTiles(currentBoardNum);

    if (tiles.length > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 230, 150, 0.35)";
      ctx.lineWidth = Math.max(2, 1.5 * zoom);
      tiles.forEach(t => {
        if (!Array.isArray(t.next)) return;
        t.next.forEach(nextId => {
          const target = getTileById(currentBoardNum, nextId);
          if (!target) return;
          const p1 = worldToScreen(t.x, t.y, w, h);
          const p2 = worldToScreen(target.x, target.y, w, h);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        });
      });
      ctx.restore();

      const medallionSize = Math.max(16, 13.5 * zoom);
      tiles.forEach(t => {
        const pos = worldToScreen(t.x, t.y, w, h);
        if (pos.x < -50 || pos.x > w + 50 || pos.y < 0 || pos.y > h) return;

        const img = resolveTileImage(t.type);

        if (img) {
          ctx.drawImage(img, pos.x - medallionSize / 2, pos.y - medallionSize / 2, medallionSize, medallionSize);
        } else {
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, medallionSize * 0.42, 0, Math.PI * 2);
          ctx.fillStyle = "#334155";
          ctx.fill();
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });

      if (awaitingBranch) {
        const pulse = (12 + Math.sin(performance.now() / 150) * 3.5) * (zoom * 0.65);
        branchOptions.forEach(opt => {
          const pos = worldToScreen(opt.x, opt.y, w, h);
          ctx.save();
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, pulse, 0, Math.PI * 2);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.restore();
        });
      }

      const activeId = saveData ? saveData.tileIndex : 1;
      const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];
      if (activeTile) {
        const pos = worldToScreen(activeTile.x, activeTile.y, w, h);
        const tokenSize = Math.max(36, 26 * zoom);
        const py = pos.y - tokenSize * 0.25;

        if (tokenLoaded && tokenImg && tokenImg.complete && tokenImg.naturalWidth > 0) {
          ctx.drawImage(tokenImg, pos.x - tokenSize / 2, py - tokenSize / 2, tokenSize, tokenSize);
        } else {
          ctx.beginPath();
          ctx.arc(pos.x, py, tokenSize * 0.35, 0, Math.PI * 2);
          ctx.fillStyle = "#f59e0b";
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }
    }

    // Top HUD Bar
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

    // Bottom Status Banner (raised cleanly above Roll Dice bar)
    ctx.fillStyle = "rgba(10, 14, 26, 0.94)";
    ctx.fillRect(0, h - 128, w, 30);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(statusBanner, w / 2, h - 108);
  }

  return {
    initAssets,
    attachControls,
    syncFromSave,
    rollDice,
    switchBoard,
    adjustZoom,
    recenterCamera,
    update,
    render,
    getState: () => ({ isMoving, awaitingBranch, lastRoll })
  };
})();
