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

  let zoom = 3.5;
  const MIN_ZOOM = 1.0;
  const MAX_ZOOM = 4.5;
  let camX = 0.5;
  let camY = 0.9;
  let autoFollow = true;

  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let camStartX = 0;
  let camStartY = 0;
  let totalDragDist = 0;
  let initialPinchDist = null;
  let initialPinchZoom = 3.5;

  let baseRect = { x: 0, y: 0, w: 540, h: 960 };

  function initAssets() {
    TILE_TYPES.forEach(type => {
      const img = new Image();
      const lower = type.toLowerCase();
      img.onerror = () => {
        if (!img.dataset.retried) {
          img.dataset.retried = "true";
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
      if (!tokenImg.dataset.retried) {
        tokenImg.dataset.retried = "true";
        tokenImg.src = "assets/tokens/token_shared_party.PNG";
      }
    };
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

  function resolveTileType(tile) {
    if (!tile) return "SAFE";
    if (Array.isArray(tile.next) && tile.next.length > 1) return "SAFE";
    const raw = (tile.type || "SAFE").toUpperCase().trim();
    if (raw === "MINIBOSS") return "ELITE";
    if (TILE_TYPES.includes(raw)) return raw;
    return "SAFE";
  }

  function centerOnActiveTile(instant = false) {
    const tiles = getBoardTiles(currentBoardNum);
    if (!tiles.length) return;
    const activeId = saveData ? saveData.tileIndex : 1;
    const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];
    if (!activeTile) return;
    if (instant) {
      camX = activeTile.x;
      camY = activeTile.y;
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

    const currentTile = getTileById(currentBoardNum, saveData.tileIndex);
    const displayType = resolveTileType(currentTile);
    statusBanner = currentTile
      ? `Board ${currentBoardNum} - Tile ${currentTile.id} (${displayType})`
      : `Board ${currentBoardNum} - Ready`;
    centerOnActiveTile(true);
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
    const tType = resolveTileType(tile);
    if (tType === "SAFE") {
      statusBanner = `Tile ${tile.id}: Safe Zone - Catch your breath!`;
    } else {
      statusBanner = `Landed on Tile ${tile.id}: ${tType}!`;
    }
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

  function setZoom(newZoom) {
    zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoom));
    if (zoom <= 1.05) {
      camX = 0.5;
      camY = 0.5;
    }
  }

  function adjustZoom(delta) {
    setZoom(zoom + delta);
  }

  function computeBaseRect(bg, canvasW, canvasH) {
    const topMargin = 58;
    const bottomMargin = 88;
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

  function clampCamera(canvasW, canvasH) {
    if (zoom <= 1.01) {
      camX = 0.5;
      camY = 0.5;
      return;
    }
    const topMargin = 58;
    const bottomMargin = 88;
    const viewW = canvasW;
    const viewH = canvasH - topMargin - bottomMargin;
    const scaledW = baseRect.w * zoom;
    const scaledH = baseRect.h * zoom;

    if (scaledW <= viewW) {
      camX = 0.5;
    } else {
      const halfVisX = (viewW / 2) / scaledW;
      camX = Math.max(halfVisX, Math.min(1 - halfVisX, camX));
    }

    if (scaledH <= viewH) {
      camY = 0.5;
    } else {
      const halfVisY = (viewH / 2) / scaledH;
      camY = Math.max(halfVisY, Math.min(1 - halfVisY, camY));
    }
  }

  function worldToScreen(normX, normY, canvasW, canvasH) {
    const topMargin = 58;
    const bottomMargin = 88;
    const viewCenterX = canvasW / 2;
    const viewCenterY = topMargin + (canvasH - topMargin - bottomMargin) / 2;
    const scaledW = baseRect.w * zoom;
    const scaledH = baseRect.h * zoom;

    return {
      x: viewCenterX + (normX - camX) * scaledW,
      y: viewCenterY + (normY - camY) * scaledH
    };
  }

  function checkBranchTap(clientX, clientY, canvas) {
    if (!awaitingBranch || branchOptions.length === 0) return false;
    const rect = canvas.getBoundingClientRect();
    const clickX = (clientX - rect.left) * (canvas.width / rect.width);
    const clickY = (clientY - rect.top) * (canvas.height / rect.height);

    for (const opt of branchOptions) {
      const pos = worldToScreen(opt.x, opt.y, canvas.width, canvas.height);
      const dist = Math.hypot(clickX - pos.x, clickY - pos.y);
      if (dist <= 44) {
        chooseBranch(opt);
        return true;
      }
    }
    return false;
  }

  function handlePointerDown(clientX, clientY, canvas) {
    isDragging = true;
    totalDragDist = 0;
    dragStartX = clientX;
    dragStartY = clientY;
    camStartX = camX;
    camStartY = camY;
  }

  function handlePointerMove(clientX, clientY, canvas) {
    if (!isDragging) return;
    const rect = canvas.getBoundingClientRect();
    const dxPx = (clientX - dragStartX) * (canvas.width / rect.width);
    const dyPx = (clientY - dragStartY) * (canvas.height / rect.height);
    totalDragDist = Math.hypot(dxPx, dyPx);

    if (totalDragDist > 6) {
      autoFollow = false;
      const scaledW = baseRect.w * zoom;
      const scaledH = baseRect.h * zoom;
      camX = camStartX - (dxPx / scaledW);
      camY = camStartY - (dyPx / scaledH);
    }
  }

  function handlePointerUp(clientX, clientY, canvas) {
    if (isDragging && totalDragDist < 12) {
      checkBranchTap(clientX, clientY, canvas);
    }
    isDragging = false;
  }

  function handleTouchStart(e, canvas) {
    if (e.touches.length === 1) {
      handlePointerDown(e.touches[0].clientX, e.touches[0].clientY, canvas);
    } else if (e.touches.length === 2) {
      isDragging = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      initialPinchDist = Math.hypot(dx, dy);
      initialPinchZoom = zoom;
    }
  }

  function handleTouchMove(e, canvas) {
    if (e.touches.length === 1 && isDragging) {
      handlePointerMove(e.touches[0].clientX, e.touches[0].clientY, canvas);
    } else if (e.touches.length === 2 && initialPinchDist) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      setZoom(initialPinchZoom * (dist / initialPinchDist));
    }
  }

  function handleTouchEnd(e, canvas) {
    if (e.touches.length < 2) {
      initialPinchDist = null;
    }
    if (e.touches.length === 0 && e.changedTouches && e.changedTouches.length > 0) {
      handlePointerUp(e.changedTouches[0].clientX, e.changedTouches[0].clientY, canvas);
    }
  }

  function handleCanvasClick(clientX, clientY, canvas) {
    if (totalDragDist < 12) {
      checkBranchTap(clientX, clientY, canvas);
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
        camX += (activeTile.x - camX) * 0.16;
        camY += (activeTile.y - camY) * 0.16;
      }
    }
  }

  function render(ctx, canvas) {
    const w = canvas.width;
    const h = canvas.height;
    const topMargin = 58;
    const bottomMargin = 88;
    const viewH = h - topMargin - bottomMargin;

    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, w, h);

    const bg = boardImages[currentBoardNum];
    baseRect = computeBaseRect(bg, w, h);
    clampCamera(w, h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, topMargin, w, viewH);
    ctx.clip();

    const topLeft = worldToScreen(0, 0, w, h);
    const scaledW = baseRect.w * zoom;
    const scaledH = baseRect.h * zoom;

    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, topLeft.x, topLeft.y, scaledW, scaledH);
    }

    const tiles = getBoardTiles(currentBoardNum);

    if (tiles.length > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 230, 150, 0.42)";
      ctx.lineWidth = Math.max(2, 2.2 * (zoom * 0.6));
      tiles.forEach(t => {
        if (!Array.isArray(t.next)) return;
        const p1 = worldToScreen(t.x, t.y, w, h);
        t.next.forEach(nextId => {
          const target = getTileById(currentBoardNum, nextId);
          if (!target) return;
          const p2 = worldToScreen(target.x, target.y, w, h);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        });
      });
      ctx.restore();

      const medallionSize = 13.5 * zoom;
      tiles.forEach(t => {
        const pos = worldToScreen(t.x, t.y, w, h);
        if (pos.x < -50 || pos.x > w + 50 || pos.y < topMargin - 50 || pos.y > h - bottomMargin + 50) return;

        const typeKey = resolveTileType(t);
        let img = tileImages[typeKey];
        if (!img || !img.complete || img.naturalWidth === 0) {
          img = tileImages["SAFE"] && tileImages["SAFE"].complete && tileImages["SAFE"].naturalWidth > 0
            ? tileImages["SAFE"]
            : tileImages["REST"];
        }

        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, pos.x - medallionSize / 2, pos.y - medallionSize / 2, medallionSize, medallionSize);
        } else {
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, medallionSize * 0.42, 0, Math.PI * 2);
          ctx.fillStyle = "#1e293b";
          ctx.fill();
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });

      if (awaitingBranch) {
        const pulse = (medallionSize * 0.65) + Math.sin(performance.now() / 150) * 5;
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
        const tokenSize = 24 * zoom;
        const py = pos.y - tokenSize * 0.25;

        if (tokenLoaded && tokenImg && tokenImg.naturalWidth > 0) {
          ctx.drawImage(tokenImg, pos.x - tokenSize / 2, py - tokenSize / 2, tokenSize, tokenSize);
        } else {
          ctx.beginPath();
          ctx.arc(pos.x, py, tokenSize * 0.38, 0, Math.PI * 2);
          ctx.fillStyle = "#f59e0b";
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }
    }

    ctx.restore();

    ctx.fillStyle = "rgba(10, 14, 26, 0.94)";
    ctx.fillRect(0, 0, w, topMargin);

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
    centerOnActiveTile,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleCanvasClick,
    update,
    render,
    getState: () => ({ isMoving, awaitingBranch, lastRoll })
  };
})();
