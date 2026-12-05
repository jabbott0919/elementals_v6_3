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

  let baseRect = { x: 0, y: 0, w: 540, h: 960 };
  let camZoom = 3.5;
  const MIN_ZOOM = 1.0;
  const MAX_ZOOM = 4.5;
  let camOffsetX = 0;
  let camOffsetY = 0;
  let autoFollow = true;

  let isDragging = false;
  let dragMoved = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let lastDragX = 0;
  let lastDragY = 0;
  let initialPinchDist = 0;
  let initialPinchZoom = 3.5;
  let inputBound = false;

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

  function syncFromSave() {
    if (!saveData) return;
    currentBoardNum = saveData.boardIndex || 1;
    if (!saveData.tileIndex) saveData.tileIndex = 1;
    autoFollow = true;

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
    autoFollow = true;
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

  function worldToScreen(normX, normY, canvas) {
    const viewCenterX = canvas.width / 2;
    const viewCenterY = 58 + (canvas.height - 58 - 110) / 2;

    const worldX = baseRect.x + normX * baseRect.w;
    const worldY = baseRect.y + normY * baseRect.h;

    const screenX = viewCenterX + (worldX - camOffsetX) * camZoom;
    const screenY = viewCenterY + (worldY - camOffsetY) * camZoom;
    return { x: screenX, y: screenY };
  }

  function handleTap(clientX, clientY, canvas) {
    if (!awaitingBranch || branchOptions.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const tapX = (clientX - rect.left) * scaleX;
    const tapY = (clientY - rect.top) * scaleY;

    let closest = null;
    let closestDist = Infinity;

    for (const opt of branchOptions) {
      const pos = worldToScreen(opt.x, opt.y, canvas);
      const dist = Math.hypot(tapX - pos.x, tapY - pos.y);
      if (dist < closestDist) {
        closestDist = dist;
        closest = opt;
      }
    }

    const hitRadius = Math.max(46, 24 * camZoom);
    if (closest && closestDist <= hitRadius) {
      chooseBranch(closest);
    }
  }

  function handleCanvasClick(clientX, clientY, canvas) {
    if (dragMoved) {
      dragMoved = false;
      return;
    }
    handleTap(clientX, clientY, canvas);
  }

  function bindCanvasInput(canvas) {
    if (inputBound || !canvas) return;
    inputBound = true;

    canvas.addEventListener("touchstart", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      if (e.touches.length === 1) {
        isDragging = true;
        dragMoved = false;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        lastDragX = touchStartX;
        lastDragY = touchStartY;
      } else if (e.touches.length === 2) {
        isDragging = false;
        dragMoved = true;
        initialPinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        initialPinchZoom = camZoom;
      }
    }, { passive: false });

    canvas.addEventListener("touchmove", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      if (e.touches.length === 1 && isDragging) {
        const cx = e.touches[0].clientX;
        const cy = e.touches[0].clientY;
        if (Math.hypot(cx - touchStartX, cy - touchStartY) > 10) {
          dragMoved = true;
          autoFollow = false;
        }
        if (dragMoved) {
          const dx = (cx - lastDragX) * scaleX;
          const dy = (cy - lastDragY) * scaleY;
          camOffsetX -= dx / camZoom;
          camOffsetY -= dy / camZoom;
        }
        lastDragX = cx;
        lastDragY = cy;
      } else if (e.touches.length === 2 && initialPinchDist > 0) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const ratio = dist / initialPinchDist;
        camZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +(initialPinchZoom * ratio).toFixed(2)));
      }
    }, { passive: false });

    canvas.addEventListener("touchend", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      if (e.touches.length === 0) {
        if (!dragMoved && e.changedTouches && e.changedTouches.length > 0) {
          const t = e.changedTouches[0];
          handleTap(t.clientX, t.clientY, canvas);
        }
        isDragging = false;
        initialPinchDist = 0;
      }
    });

    canvas.addEventListener("mousedown", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      isDragging = true;
      dragMoved = false;
      touchStartX = e.clientX;
      touchStartY = e.clientY;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
    });

    window.addEventListener("mousemove", (e) => {
      if (!isDragging) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      if (Math.hypot(e.clientX - touchStartX, e.clientY - touchStartY) > 8) {
        dragMoved = true;
        autoFollow = false;
      }
      if (dragMoved) {
        camOffsetX -= ((e.clientX - lastDragX) * scaleX) / camZoom;
        camOffsetY -= ((e.clientY - lastDragY) * scaleY) / camZoom;
      }
      lastDragX = e.clientX;
      lastDragY = e.clientY;
    });

    window.addEventListener("mouseup", () => {
      isDragging = false;
    });
  }

  function update(now) {
    if (isMoving && now - stepTimer >= STEP_DELAY) {
      stepTimer = now;
      advanceOneStep();
    }
  }

  function computeBaseRect(bg, canvasW, canvasH) {
    const topMargin = 58;
    const bottomMargin = 110;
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

  function clampCamera(canvas) {
    const halfViewW = canvas.width / (2 * camZoom);
    const viewH = canvas.height - 58 - 110;
    const halfViewH = viewH / (2 * camZoom);

    const minX = baseRect.x + Math.min(halfViewW, baseRect.w / 2);
    const maxX = baseRect.x + baseRect.w - Math.min(halfViewW, baseRect.w / 2);
    const minY = baseRect.y + Math.min(halfViewH, baseRect.h / 2);
    const maxY = baseRect.y + baseRect.h - Math.min(halfViewH, baseRect.h / 2);

    camOffsetX = Math.min(maxX, Math.max(minX, camOffsetX));
    camOffsetY = Math.min(maxY, Math.max(minY, camOffsetY));
  }

  function render(ctx, canvas) {
    bindCanvasInput(canvas);
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, w, h);

    const bg = boardImages[currentBoardNum];
    baseRect = computeBaseRect(bg, w, h);

    const tiles = getBoardTiles(currentBoardNum);
    const activeId = saveData ? saveData.tileIndex : 1;
    const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];

    if (activeTile) {
      const targetX = baseRect.x + activeTile.x * baseRect.w;
      const targetY = baseRect.y + activeTile.y * baseRect.h;
      if (autoFollow) {
        if (camOffsetX === 0 && camOffsetY === 0) {
          camOffsetX = targetX;
          camOffsetY = targetY;
        } else {
          camOffsetX += (targetX - camOffsetX) * 0.16;
          camOffsetY += (targetY - camOffsetY) * 0.16;
        }
      }
    } else if (camOffsetX === 0 && camOffsetY === 0) {
      camOffsetX = baseRect.x + baseRect.w / 2;
      camOffsetY = baseRect.y + baseRect.h / 2;
    }

    clampCamera(canvas);

    const viewCenterX = w / 2;
    const viewCenterY = 58 + (h - 58 - 110) / 2;

    ctx.save();
    ctx.translate(viewCenterX, viewCenterY);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-camOffsetX, -camOffsetY);

    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, baseRect.x, baseRect.y, baseRect.w, baseRect.h);
    }

    if (tiles.length > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 230, 150, 0.45)";
      ctx.lineWidth = 1.6;
      tiles.forEach(t => {
        if (!Array.isArray(t.next)) return;
        t.next.forEach(nextId => {
          const target = getTileById(currentBoardNum, nextId);
          if (!target) return;
          ctx.beginPath();
          ctx.moveTo(baseRect.x + t.x * baseRect.w, baseRect.y + t.y * baseRect.h);
          ctx.lineTo(baseRect.x + target.x * baseRect.w, baseRect.y + target.y * baseRect.h);
          ctx.stroke();
        });
      });
      ctx.restore();

      const medallionSize = 13.5;
      tiles.forEach(t => {
        const cx = baseRect.x + t.x * baseRect.w;
        const cy = baseRect.y + t.y * baseRect.h;
        let typeKey = (t.type || "SAFE").toUpperCase();
        if (typeKey === "MINIBOSS") typeKey = "ELITE";
        const img = tileImages[typeKey];

        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, cx - medallionSize / 2, cy - medallionSize / 2, medallionSize, medallionSize);
        } else {
          ctx.beginPath();
          ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = "#334155";
          ctx.fill();
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      });

      if (awaitingBranch) {
        const pulse = 9.5 + Math.sin(performance.now() / 140) * 2.5;
        branchOptions.forEach(opt => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(baseRect.x + opt.x * baseRect.w, baseRect.y + opt.y * baseRect.h, pulse, 0, Math.PI * 2);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.4;
          ctx.stroke();
          ctx.restore();
        });
      }

      if (activeTile) {
        const px = baseRect.x + activeTile.x * baseRect.w;
        const py = baseRect.y + activeTile.y * baseRect.h - 6;
        const tokenSize = 24;

        if (tokenLoaded && tokenImg) {
          ctx.drawImage(tokenImg, px - tokenSize / 2, py - tokenSize / 2, tokenSize, tokenSize);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, 8, 0, Math.PI * 2);
          ctx.fillStyle = "#f59e0b";
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.8;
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

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(`Tile: ${activeId}/100 (${camZoom.toFixed(1)}x)`, 14, 46);

    ctx.textAlign = "center";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`LVL ${saveData ? saveData.level : 1} (${saveData ? saveData.xp : 0} XP)`, w / 2, 24);

    ctx.fillStyle = "#fb7185";
    ctx.fillText(`Rubies: ${saveData ? saveData.rubies : 0}`, w / 2, 46);

    // Bottom Status Banner (raised cleanly above Roll Dice bar)
    ctx.fillStyle = "rgba(10, 14, 26, 0.94)";
    ctx.fillRect(0, h - 122, w, 32);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(statusBanner, w / 2, h - 101);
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
    getState: () => ({ isMoving, awaitingBranch, lastRoll })
  };
})();
