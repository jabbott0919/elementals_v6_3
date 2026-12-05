const BoardEngine = (() => {
  const TILE_TYPES = ["BATTLE", "SAFE", "REST", "EVENT", "ELITE", "CHEST", "SHOP", "BOSS"];
  const tileImages = {};
  const boardImages = {};
  let tokenImg = null;
  let tokenLoaded = false;

  let currentBoardNum = 1;
  let isMoving = false;
  let stepsRemaining = 0;
  let lastRoll = null;
  let awaitingBranch = false;
  let branchOptions = [];
  let statusBanner = "Tap ROLL DICE to begin your journey!";
  let stepTimer = 0;
  const STEP_DELAY = 260;

  let mapRect = { x: 0, y: 0, w: 540, h: 960 };

  // Camera state (zoom + pan + smooth follow)
  let camZoom = 3.5;
  const MIN_ZOOM = 1.0;
  const MAX_ZOOM = 4.5;
  let camCenterX = 0.5;
  let camCenterY = 0.9;
  let autoFollow = true;

  // Touch / Mouse drag & pinch state
  let isDragging = false;
  let dragMoved = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let initialPinchDist = 0;
  let initialPinchZoom = 3.5;

  function initAssets() {
    TILE_TYPES.forEach(type => {
      const img = new Image();
      img.src = `assets/tiles/tile_${type.toLowerCase()}.png`;
      tileImages[type] = img;
    });

    for (let b = 1; b <= 5; b++) {
      const img = new Image();
      img.src = `assets/boards/bg_board_0${b}.png`;
      boardImages[b] = img;
    }

    tokenImg = new Image();
    tokenImg.onload = () => { tokenLoaded = true; };
    tokenImg.src = "assets/tokens/token_shared_party.png";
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

  function focusOnActiveTile(instant = false) {
    const activeId = saveData ? saveData.tileIndex : 1;
    const tile = getTileById(currentBoardNum, activeId) || getBoardTiles(currentBoardNum)[0];
    if (!tile) return;
    autoFollow = true;
    if (instant) {
      camCenterX = tile.x;
      camCenterY = tile.y;
    }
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

    const currentTile = getTileById(currentBoardNum, saveData.tileIndex);
    focusOnActiveTile(true);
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
      autoFollow = true;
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
    autoFollow = true;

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
    syncFromSave();
  }

  function adjustZoom(delta) {
    camZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +(camZoom + delta).toFixed(2)));
  }

  function recenterCamera() {
    autoFollow = true;
  }

  function getCameraTransform(canvasW, canvasH) {
    const viewTop = 58;
    const viewBottom = canvasH - 124;
    const viewH = viewBottom - viewTop;
    const viewCenterX = canvasW / 2;
    const viewCenterY = viewTop + viewH / 2;

    const targetPxX = mapRect.x + camCenterX * mapRect.w;
    const targetPxY = mapRect.y + camCenterY * mapRect.h;

    let offsetX = viewCenterX - targetPxX * camZoom;
    let offsetY = viewCenterY - targetPxY * camZoom;

    const scaledW = mapRect.w * camZoom;
    const scaledH = mapRect.h * camZoom;

    if (scaledW <= canvasW) {
      offsetX = (canvasW - scaledW) / 2 - mapRect.x * camZoom;
    } else {
      const minX = canvasW - (mapRect.x + mapRect.w) * camZoom;
      const maxX = -mapRect.x * camZoom;
      offsetX = Math.min(maxX, Math.max(minX, offsetX));
    }

    if (scaledH <= viewH) {
      offsetY = viewTop + (viewH - scaledH) / 2 - mapRect.y * camZoom;
    } else {
      const minY = viewBottom - (mapRect.y + mapRect.h) * camZoom;
      const maxY = viewTop - mapRect.y * camZoom;
      offsetY = Math.min(maxY, Math.max(minY, offsetY));
    }

    return { offsetX, offsetY, scale: camZoom };
  }

  function screenToWorld(clientX, clientY, canvas) {
    const rect = canvas.getBoundingClientRect();
    const canvasX = (clientX - rect.left) * (canvas.width / rect.width);
    const canvasY = (clientY - rect.top) * (canvas.height / rect.height);
    const cam = getCameraTransform(canvas.width, canvas.height);
    return {
      x: (canvasX - cam.offsetX) / cam.scale,
      y: (canvasY - cam.offsetY) / cam.scale
    };
  }

  function handlePointerDown(clientX, clientY) {
    isDragging = true;
    dragMoved = false;
    lastPointerX = clientX;
    lastPointerY = clientY;
  }

  function handlePointerMove(clientX, clientY, canvas) {
    if (!isDragging) return;
    const dx = clientX - lastPointerX;
    const dy = clientY - lastPointerY;
    if (Math.hypot(dx, dy) > 4) {
      dragMoved = true;
      autoFollow = false;
    }
    lastPointerX = clientX;
    lastPointerY = clientY;

    if (dragMoved && mapRect.w > 0 && mapRect.h > 0) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      camCenterX -= (dx * scaleX) / (mapRect.w * camZoom);
      camCenterY -= (dy * scaleY) / (mapRect.h * camZoom);
      camCenterX = Math.min(1, Math.max(0, camCenterX));
      camCenterY = Math.min(1, Math.max(0, camCenterY));
    }
  }

  function handlePointerUp(clientX, clientY, canvas) {
    const wasDrag = dragMoved;
    isDragging = false;
    dragMoved = false;
    if (!wasDrag) {
      handleCanvasClick(clientX, clientY, canvas);
    }
  }

  function handleTouchStart(touches) {
    if (touches.length === 2) {
      isDragging = false;
      initialPinchDist = Math.hypot(
        touches[0].clientX - touches[1].clientX,
        touches[0].clientY - touches[1].clientY
      );
      initialPinchZoom = camZoom;
    } else if (touches.length === 1) {
      handlePointerDown(touches[0].clientX, touches[0].clientY);
    }
  }

  function handleTouchMove(touches, canvas) {
    if (touches.length === 2 && initialPinchDist > 0) {
      const currentDist = Math.hypot(
        touches[0].clientX - touches[1].clientX,
        touches[0].clientY - touches[1].clientY
      );
      const ratio = currentDist / initialPinchDist;
      camZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +(initialPinchZoom * ratio).toFixed(2)));
    } else if (touches.length === 1) {
      handlePointerMove(touches[0].clientX, touches[0].clientY, canvas);
    }
  }

  function handleTouchEnd(touches, canvas) {
    if (touches.length < 2) {
      initialPinchDist = 0;
    }
    if (touches.length === 0 && isDragging) {
      handlePointerUp(lastPointerX, lastPointerY, canvas);
    }
  }

  function handleCanvasClick(clientX, clientY, canvas) {
    if (!awaitingBranch || branchOptions.length === 0) return;
    const worldPt = screenToWorld(clientX, clientY, canvas);

    for (const opt of branchOptions) {
      const tx = mapRect.x + opt.x * mapRect.w;
      const ty = mapRect.y + opt.y * mapRect.h;
      const dist = Math.hypot(worldPt.x - tx, worldPt.y - ty);
      if (dist <= 28) {
        chooseBranch(opt);
        return;
      }
    }
  }

  function update(now) {
    if (isMoving && now - stepTimer >= STEP_DELAY) {
      stepTimer = now;
      advanceOneStep();
    }

    if (autoFollow) {
      const activeId = saveData ? saveData.tileIndex : 1;
      const activeTile = getTileById(currentBoardNum, activeId);
      if (activeTile) {
        camCenterX += (activeTile.x - camCenterX) * 0.14;
        camCenterY += (activeTile.y - camCenterY) * 0.14;
      }
    }
  }

  function computeMapRect(bg, canvasW, canvasH) {
    const topMargin = 58;
    const bottomMargin = 124;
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

  function render(ctx, canvas) {
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, w, h);

    const bg = boardImages[currentBoardNum];
    mapRect = computeMapRect(bg, w, h);

    const cam = getCameraTransform(w, h);

    ctx.save();
    ctx.translate(cam.offsetX, cam.offsetY);
    ctx.scale(cam.scale, cam.scale);

    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, mapRect.x, mapRect.y, mapRect.w, mapRect.h);
    }

    const tiles = getBoardTiles(currentBoardNum);

    if (tiles.length > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 230, 150, 0.35)";
      ctx.lineWidth = 1.6;
      tiles.forEach(t => {
        if (!Array.isArray(t.next)) return;
        t.next.forEach(nextId => {
          const target = getTileById(currentBoardNum, nextId);
          if (!target) return;
          ctx.beginPath();
          ctx.moveTo(mapRect.x + t.x * mapRect.w, mapRect.y + t.y * mapRect.h);
          ctx.lineTo(mapRect.x + target.x * mapRect.w, mapRect.y + target.y * mapRect.h);
          ctx.stroke();
        });
      });
      ctx.restore();

      const medallionSize = 15;
      tiles.forEach(t => {
        const cx = mapRect.x + t.x * mapRect.w;
        const cy = mapRect.y + t.y * mapRect.h;
        const typeKey = (t.type || "SAFE").toUpperCase();
        const img = tileImages[typeKey];

        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, cx - medallionSize / 2, cy - medallionSize / 2, medallionSize, medallionSize);
        } else {
          ctx.beginPath();
          ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = "#334155";
          ctx.fill();
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      });

      if (awaitingBranch) {
        const pulse = 11 + Math.sin(performance.now() / 150) * 3.5;
        branchOptions.forEach(opt => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(mapRect.x + opt.x * mapRect.w, mapRect.y + opt.y * mapRect.h, pulse, 0, Math.PI * 2);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.6;
          ctx.stroke();
          ctx.restore();
        });
      }

      const activeId = saveData ? saveData.tileIndex : 1;
      const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];
      if (activeTile) {
        const px = mapRect.x + activeTile.x * mapRect.w;
        const py = mapRect.y + activeTile.y * mapRect.h - 9;
        const tokenSize = 30;

        if (tokenLoaded && tokenImg) {
          ctx.drawImage(tokenImg, px - tokenSize / 2, py - tokenSize / 2, tokenSize, tokenSize);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, 9.5, 0, Math.PI * 2);
          ctx.fillStyle = "#f59e0b";
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }

    ctx.restore();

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
    ctx.fillText(`Tile: ${activeId}/100 (${camZoom.toFixed(1)}x)`, 14, 46);

    ctx.textAlign = "center";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`LVL ${saveData ? saveData.level : 1} (${saveData ? saveData.xp : 0} XP)`, w / 2, 24);

    ctx.fillStyle = "#fb7185";
    ctx.fillText(`Rubies: ${saveData ? saveData.rubies : 0}`, w / 2, 46);

    // Bottom Status Banner (Raised clearly above Roll Dice button)
    ctx.fillStyle = "rgba(10, 14, 26, 0.94)";
    ctx.fillRect(0, h - 124, w, 32);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(statusBanner, w / 2, h - 103);
  }

  return {
    initAssets,
    syncFromSave,
    rollDice,
    switchBoard,
    adjustZoom,
    recenterCamera,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleCanvasClick,
    update,
    render,
    getState: () => ({ isMoving, awaitingBranch, lastRoll, camZoom })
  };
})();
