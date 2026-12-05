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

  let zoom = 3.5;
  const MIN_ZOOM = 1.0;
  const MAX_ZOOM = 4.5;
  let camX = 270;
  let camY = 480;
  let targetCamX = 270;
  let targetCamY = 480;
  let autoFollow = true;

  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragCamStartX = 0;
  let dragCamStartY = 0;
  let touchMoved = false;
  let initialPinchDist = 0;
  let initialPinchZoom = 3.5;

  function loadImageWithFallback(basePath) {
    const img = new Image();
    img.dataset.triedUpper = "0";
    img.onerror = () => {
      if (img.dataset.triedUpper === "0") {
        img.dataset.triedUpper = "1";
        img.src = basePath.replace(/\.png$/i, ".PNG");
      }
    };
    img.src = basePath;
    return img;
  }

  function initAssets() {
    TILE_TYPES.forEach(type => {
      tileImages[type] = loadImageWithFallback(`assets/tiles/tile_${type.toLowerCase()}.png`);
    });

    for (let b = 1; b <= 5; b++) {
      boardImages[b] = loadImageWithFallback(`assets/boards/bg_board_0${b}.png`);
    }

    tokenImg = new Image();
    tokenImg.onload = () => { tokenLoaded = true; };
    tokenImg.onerror = () => {
      if (tokenImg.dataset.triedUpper !== "1") {
        tokenImg.dataset.triedUpper = "1";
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

  function isForkTile(tile) {
    return tile && Array.isArray(tile.next) && tile.next.length > 1;
  }

  function resolveTileType(tile) {
    if (!tile) return "SAFE";
    if (isForkTile(tile)) return "SAFE";
    const raw = (tile.type || "SAFE").toUpperCase().trim();
    if (raw === "MINIBOSS") return "ELITE";
    if (TILE_TYPES.includes(raw)) return raw;
    return "SAFE";
  }

  function getTileWorldPos(tile) {
    return {
      x: mapRect.x + tile.x * mapRect.w,
      y: mapRect.y + tile.y * mapRect.h
    };
  }

  function clampCamera(canvasW, canvasH) {
    const halfViewW = (canvasW / 2) / zoom;
    const halfViewH = (canvasH / 2) / zoom;

    const minX = Math.min(canvasW / 2, halfViewW);
    const maxX = Math.max(canvasW / 2, canvasW - halfViewW);
    const minY = Math.min(canvasH / 2, halfViewH);
    const maxY = Math.max(canvasH / 2, canvasH - halfViewH);

    camX = Math.max(minX, Math.min(maxX, camX));
    camY = Math.max(minY, Math.min(maxY, camY));
  }

  function centerOnActiveTile(instant = false) {
    const tiles = getBoardTiles(currentBoardNum);
    if (!tiles.length) return;
    const activeId = saveData ? saveData.tileIndex : 1;
    const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];
    if (!activeTile) return;

    const pos = getTileWorldPos(activeTile);
    targetCamX = pos.x;
    targetCamY = pos.y;
    if (instant) {
      camX = targetCamX;
      camY = targetCamY;
    }
    autoFollow = true;
  }

  function syncFromSave() {
    if (!saveData) return;
    currentBoardNum = saveData.boardIndex || 1;
    if (!saveData.tileIndex) saveData.tileIndex = 1;

    const bg = boardImages[currentBoardNum];
    mapRect = computeMapRect(bg, 540, 960);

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
    const effectiveType = resolveTileType(currentTile);
    statusBanner = currentTile
      ? `Board ${currentBoardNum} - Tile ${currentTile.id} (${effectiveType})`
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

    if (isForkTile(currentTile)) {
      isMoving = false;
      awaitingBranch = true;
      branchOptions = currentTile.next
        .map(nextId => getTileById(currentBoardNum, nextId))
        .filter(Boolean);
      statusBanner = `Safe Junction — Tap a glowing tile (${stepsRemaining} left)`;
      centerOnActiveTile(false);
      return;
    }

    const nextId = currentTile.next[0];
    if (saveData) {
      saveData.tileIndex = nextId;
      saveData.xp = (saveData.xp || 0) + 6;
    }
    stepsRemaining--;
    centerOnActiveTile(false);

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
    centerOnActiveTile(false);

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
    if (isForkTile(tile)) {
      awaitingBranch = true;
      branchOptions = tile.next
        .map(nextId => getTileById(currentBoardNum, nextId))
        .filter(Boolean);
      statusBanner = "Safe Junction — Tap a glowing tile on next roll";
      return;
    }
    const effectiveType = resolveTileType(tile);
    statusBanner = `Landed on Tile ${tile.id}: ${effectiveType}!`;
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
  }

  function zoomBy(delta) {
    setZoom(zoom + delta);
  }

  function screenToWorld(clientX, clientY, canvas) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const sx = (clientX - rect.left) * scaleX;
    const sy = (clientY - rect.top) * scaleY;

    const wx = (sx - canvas.width / 2) / zoom + camX;
    const wy = (sy - canvas.height / 2) / zoom + camY;
    return { x: wx, y: wy };
  }

  function checkBranchTap(clientX, clientY, canvas) {
    if (!awaitingBranch || branchOptions.length === 0) return false;
    const worldPt = screenToWorld(clientX, clientY, canvas);
    const hitRadius = Math.max(26, 44 / zoom);

    for (const opt of branchOptions) {
      const pos = getTileWorldPos(opt);
      const dist = Math.hypot(worldPt.x - pos.x, worldPt.y - pos.y);
      if (dist <= hitRadius) {
        chooseBranch(opt);
        return true;
      }
    }
    return false;
  }

  function handleCanvasClick(clientX, clientY, canvas) {
    if (touchMoved) {
      touchMoved = false;
      return;
    }
    checkBranchTap(clientX, clientY, canvas);
  }

  function bindControls(canvas) {
    canvas.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        touchMoved = false;
        dragStartX = e.touches[0].clientX;
        dragStartY = e.touches[0].clientY;
        dragCamStartX = camX;
        dragCamStartY = camY;
      } else if (e.touches.length === 2) {
        isDragging = false;
        touchMoved = true;
        initialPinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        initialPinchZoom = zoom;
      }
    }, { passive: true });

    canvas.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1 && isDragging) {
        const dx = e.touches[0].clientX - dragStartX;
        const dy = e.touches[0].clientY - dragStartY;
        if (Math.hypot(dx, dy) > 8) {
          touchMoved = true;
          autoFollow = false;
        }
        if (touchMoved) {
          const rect = canvas.getBoundingClientRect();
          const scaleX = canvas.width / rect.width;
          const scaleY = canvas.height / rect.height;
          camX = dragCamStartX - (dx * scaleX) / zoom;
          camY = dragCamStartY - (dy * scaleY) / zoom;
        }
      } else if (e.touches.length === 2 && initialPinchDist > 0) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        setZoom(initialPinchZoom * (dist / initialPinchDist));
      }
    }, { passive: true });

    canvas.addEventListener("touchend", (e) => {
      if (!touchMoved && e.changedTouches && e.changedTouches.length === 1) {
        const t = e.changedTouches[0];
        checkBranchTap(t.clientX, t.clientY, canvas);
      }
      isDragging = false;
      initialPinchDist = 0;
    }, { passive: true });

    canvas.addEventListener("mousedown", (e) => {
      isDragging = true;
      touchMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragCamStartX = camX;
      dragCamStartY = camY;
    });

    window.addEventListener("mousemove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (Math.hypot(dx, dy) > 6) {
        touchMoved = true;
        autoFollow = false;
      }
      if (touchMoved) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        camX = dragCamStartX - (dx * scaleX) / zoom;
        camY = dragCamStartY - (dy * scaleY) / zoom;
      }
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

    if (autoFollow) {
      camX += (targetCamX - camX) * 0.16;
      camY += (targetCamY - camY) * 0.16;
    }
  }

  function computeMapRect(bg, canvasW, canvasH) {
    const topMargin = 58;
    const bottomMargin = 94;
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

  function drawPartyCrestFallback(ctx, px, py) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, 12, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const gems = [
      { dx: -4, dy: -4, color: "#ef4444" },
      { dx: 4, dy: -4, color: "#38bdf8" },
      { dx: -4, dy: 4, color: "#22c55e" },
      { dx: 4, dy: 4, color: "#e879f9" }
    ];
    gems.forEach(g => {
      ctx.beginPath();
      ctx.arc(px + g.dx, py + g.dy, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = g.color;
      ctx.fill();
    });
    ctx.restore();
  }

  function render(ctx, canvas) {
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, w, h);

    const bg = boardImages[currentBoardNum];
    mapRect = computeMapRect(bg, w, h);
    clampCamera(w, h);

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);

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

      const medallionSize = 13.5;
      tiles.forEach(t => {
        const cx = mapRect.x + t.x * mapRect.w;
        const cy = mapRect.y + t.y * mapRect.h;
        const typeKey = resolveTileType(t);
        const img = tileImages[typeKey];

        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, cx - medallionSize / 2, cy - medallionSize / 2, medallionSize, medallionSize);
        } else {
          ctx.beginPath();
          ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = "#334155";
          ctx.fill();
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });

      if (awaitingBranch) {
        const pulse = 11 + Math.sin(performance.now() / 150) * 3;
        branchOptions.forEach(opt => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(mapRect.x + opt.x * mapRect.w, mapRect.y + opt.y * mapRect.h, pulse, 0, Math.PI * 2);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.restore();
        });
      }

      const activeId = saveData ? saveData.tileIndex : 1;
      const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];
      if (activeTile) {
        const px = mapRect.x + activeTile.x * mapRect.w;
        const py = mapRect.y + activeTile.y * mapRect.h - 7;
        const tokenSize = 26;

        if (tokenLoaded && tokenImg && tokenImg.naturalWidth > 0) {
          ctx.drawImage(tokenImg, px - tokenSize / 2, py - tokenSize / 2, tokenSize, tokenSize);
        } else {
          drawPartyCrestFallback(ctx, px, py);
        }
      }
    }

    ctx.restore();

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

    ctx.fillStyle = "rgba(10, 14, 26, 0.94)";
    ctx.fillRect(0, h - 124, w, 30);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(statusBanner, w / 2, h - 104);
  }

  return {
    initAssets,
    bindControls,
    syncFromSave,
    rollDice,
    switchBoard,
    zoomBy,
    centerOnActiveTile,
    handleCanvasClick,
    update,
    render,
    getState: () => ({ isMoving, awaitingBranch, lastRoll })
  };
})();
