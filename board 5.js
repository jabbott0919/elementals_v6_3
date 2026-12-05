// board.js — Zoomable 100-Tile Board Renderer, Pinch/Drag Camera & Split-Path Engine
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

  // Camera state (3.5x default zoom, smooth auto-follow + drag/pinch scouting)
  let zoom = 3.5;
  const MIN_ZOOM = 1.0;
  const MAX_ZOOM = 4.5;
  let camNormX = 0.5;
  let camNormY = 0.9;
  let autoFollow = true;

  // Touch / Drag state
  let isDragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartCamX = 0.5;
  let dragStartCamY = 0.9;
  let pinchStartDist = 0;
  let pinchStartZoom = 3.5;

  // Base unzoomed map rectangle
  let baseRect = { x: 0, y: 58, w: 540, h: 788 };

  function initAssets() {
    TILE_TYPES.forEach(type => {
      const img = new Image();
      img.src = `assets/tiles/tile_${type.toLowerCase()}.png?v=1`;
      tileImages[type] = img;
    });

    for (let b = 1; b <= 5; b++) {
      const img = new Image();
      img.src = `assets/boards/bg_board_0${b}.png?v=1`;
      boardImages[b] = img;
    }

    tokenImg = new Image();
    tokenImg.onload = () => {
      if (tokenImg.naturalWidth > 0) tokenLoaded = true;
    };
    tokenImg.onerror = () => {
      // Fallback check for uppercase .PNG extension if uploaded from iOS Photos
      if (!tokenImg.src.includes(".PNG")) {
        tokenImg.src = "assets/tokens/token_shared_party.PNG?v=2";
      }
    };
    tokenImg.src = "assets/tokens/token_shared_party.png?v=2";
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

  function resolveTileImage(typeStr) {
    const upper = (typeStr || "SAFE").toUpperCase();
    if (upper === "MINIBOSS") return tileImages["ELITE"];
    return tileImages[upper] || tileImages["SAFE"];
  }

  function syncFromSave(snapCamera = true) {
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

    const currentTile = getTileById(currentBoardNum, saveData.tileIndex) || tiles[0];
    if (currentTile && snapCamera) {
      camNormX = currentTile.x;
      camNormY = currentTile.y;
      autoFollow = true;
    }

    statusBanner = currentTile
      ? `Board ${currentBoardNum} - Tile ${currentTile.id} (${currentTile.type})`
      : `Board ${currentBoardNum} - Ready`;
  }

  function adjustZoom(delta) {
    zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, +(zoom + delta).toFixed(2)));
  }

  function recenterCamera() {
    autoFollow = true;
    const tiles = getBoardTiles(currentBoardNum);
    const activeId = saveData ? saveData.tileIndex : 1;
    const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];
    if (activeTile) {
      camNormX = activeTile.x;
      camNormY = activeTile.y;
    }
  }

  function rollDice() {
    if (isMoving || awaitingBranch) return;
    const tiles = getBoardTiles(currentBoardNum);
    if (!tiles.length) {
      statusBanner = "Cannot roll: Check boards_data.js";
      return;
    }

    autoFollow = true;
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
      statusBanner = `Path splits! Tap a glowing tile (${stepsRemaining} left)`;
      return;
    }

    const nextId = currentTile.next[0];
    if (saveData) {
      saveData.tileIndex = nextId;
      saveData.xp = (saveData.xp || 0) + 6;
    }
    stepsRemaining--;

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
    autoFollow = true;

    if (saveData) {
      saveData.tileIndex = tileObj.id;
      saveData.xp = (saveData.xp || 0) + 6;
    }
    stepsRemaining--;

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
    syncFromSave(true);
  }

  function computeBaseRect(bg, canvasW, canvasH) {
    const topMargin = 58;
    const bottomMargin = 114;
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

  function mapToScreen(normX, normY, canvasW, canvasH) {
    const viewCenterX = canvasW / 2;
    const viewCenterY = 58 + (canvasH - 58 - 114) / 2;

    const worldX = baseRect.x + normX * baseRect.w;
    const worldY = baseRect.y + normY * baseRect.h;

    const camWorldX = baseRect.x + camNormX * baseRect.w;
    const camWorldY = baseRect.y + camNormY * baseRect.h;

    return {
      x: viewCenterX + (worldX - camWorldX) * zoom,
      y: viewCenterY + (worldY - camWorldY) * zoom
    };
  }

  function clampCamera(canvasW, canvasH) {
    if (zoom <= 1.05) {
      camNormX = 0.5;
      camNormY = 0.5;
      return;
    }
    const viewW = canvasW / zoom;
    const viewH = (canvasH - 58 - 114) / zoom;

    const halfNormW = Math.min(0.5, (viewW / 2) / baseRect.w);
    const halfNormH = Math.min(0.5, (viewH / 2) / baseRect.h);

    camNormX = Math.max(halfNormW, Math.min(1 - halfNormW, camNormX));
    camNormY = Math.max(halfNormH, Math.min(1 - halfNormH, camNormY));
  }

  function handlePointerDown(clientX, clientY, canvas) {
    isDragging = true;
    dragMoved = false;
    dragStartX = clientX;
    dragStartY = clientY;
    dragStartCamX = camNormX;
    dragStartCamY = camNormY;
  }

  function handlePointerMove(clientX, clientY, canvas) {
    if (!isDragging) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const dxCanvas = (clientX - dragStartX) * scaleX;
    const dyCanvas = (clientY - dragStartY) * scaleY;

    if (Math.hypot(dxCanvas, dyCanvas) > 8) {
      dragMoved = true;
      autoFollow = false;
    }

    if (dragMoved) {
      camNormX = dragStartCamX - dxCanvas / (baseRect.w * zoom);
      camNormY = dragStartCamY - dyCanvas / (baseRect.h * zoom);
      clampCamera(canvas.width, canvas.height);
    }
  }

  function handlePointerUp(clientX, clientY, canvas) {
    const wasTap = isDragging && !dragMoved;
    isDragging = false;
    dragMoved = false;

    if (wasTap && awaitingBranch && branchOptions.length > 0) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const clickX = (clientX - rect.left) * scaleX;
      const clickY = (clientY - rect.top) * scaleY;

      for (const opt of branchOptions) {
        const pt = mapToScreen(opt.x, opt.y, canvas.width, canvas.height);
        const hitRadius = Math.max(28, 16 * zoom);
        if (Math.hypot(clickX - pt.x, clickY - pt.y) <= hitRadius) {
          chooseBranch(opt);
          return;
        }
      }
    }
  }

  function handleTouchStart(e, canvas) {
    if (e.touches.length === 2) {
      isDragging = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist = Math.hypot(dx, dy);
      pinchStartZoom = zoom;
    } else if (e.touches.length === 1) {
      handlePointerDown(e.touches[0].clientX, e.touches[0].clientY, canvas);
    }
  }

  function handleTouchMove(e, canvas) {
    if (e.touches.length === 2 && pinchStartDist > 0) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / pinchStartDist;
      zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, +(pinchStartZoom * ratio).toFixed(2)));
      clampCamera(canvas.width, canvas.height);
    } else if (e.touches.length === 1) {
      e.preventDefault();
      handlePointerMove(e.touches[0].clientX, e.touches[0].clientY, canvas);
    }
  }

  function handleTouchEnd(e, canvas) {
    if (e.touches.length === 0) {
      pinchStartDist = 0;
      const changed = e.changedTouches && e.changedTouches[0];
      if (changed) {
        handlePointerUp(changed.clientX, changed.clientY, canvas);
      } else {
        isDragging = false;
      }
    }
  }

  function update(now) {
    if (isMoving && now - stepTimer >= STEP_DELAY) {
      stepTimer = now;
      advanceOneStep();
    }

    if (autoFollow) {
      const tiles = getBoardTiles(currentBoardNum);
      const activeId = saveData ? saveData.tileIndex : 1;
      const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];
      if (activeTile) {
        camNormX += (activeTile.x - camNormX) * 0.16;
        camNormY += (activeTile.y - camNormY) * 0.16;
      }
    }
  }

  function render(ctx, canvas) {
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, w, h);

    const bg = boardImages[currentBoardNum];
    baseRect = computeBaseRect(bg, w, h);
    clampCamera(w, h);

    const topLeft = mapToScreen(0, 0, w, h);
    const drawW = baseRect.w * zoom;
    const drawH = baseRect.h * zoom;

    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, topLeft.x, topLeft.y, drawW, drawH);
    }

    const tiles = getBoardTiles(currentBoardNum);

    if (tiles.length > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 230, 150, 0.38)";
      ctx.lineWidth = Math.max(2, 1.4 * zoom);
      tiles.forEach(t => {
        if (!Array.isArray(t.next)) return;
        const p1 = mapToScreen(t.x, t.y, w, h);
        t.next.forEach(nextId => {
          const target = getTileById(currentBoardNum, nextId);
          if (!target) return;
          const p2 = mapToScreen(target.x, target.y, w, h);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        });
      });
      ctx.restore();

      const medallionSize = 13.5 * zoom;
      tiles.forEach(t => {
        const pt = mapToScreen(t.x, t.y, w, h);
        const img = resolveTileImage(t.type);

        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, pt.x - medallionSize / 2, pt.y - medallionSize / 2, medallionSize, medallionSize);
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 6.5 * zoom, 0, Math.PI * 2);
          ctx.fillStyle = "#334155";
          ctx.fill();
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });

      if (awaitingBranch) {
        const pulse = (10 + Math.sin(performance.now() / 150) * 3) * zoom;
        branchOptions.forEach(opt => {
          const pt = mapToScreen(opt.x, opt.y, w, h);
          ctx.save();
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pulse, 0, Math.PI * 2);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 4;
          ctx.stroke();
          ctx.restore();
        });
      }

      const activeId = saveData ? saveData.tileIndex : 1;
      const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];
      if (activeTile) {
        const pt = mapToScreen(activeTile.x, activeTile.y, w, h);
        const tokenSize = 26 * zoom;
        const py = pt.y - 7 * zoom;

        if (tokenImg && tokenImg.complete && tokenImg.naturalWidth > 0) {
          ctx.drawImage(tokenImg, pt.x - tokenSize / 2, py - tokenSize / 2, tokenSize, tokenSize);
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, py, 9 * zoom, 0, Math.PI * 2);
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

    // Bottom Status Banner
    ctx.fillStyle = "rgba(10, 14, 26, 0.94)";
    ctx.fillRect(0, h - 114, w, 30);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(statusBanner, w / 2, h - 94);
  }

  return {
    initAssets,
    syncFromSave,
    adjustZoom,
    recenterCamera,
    rollDice,
    switchBoard,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    update,
    render,
    getState: () => ({ isMoving, awaitingBranch, lastRoll, zoom })
  };
})();
