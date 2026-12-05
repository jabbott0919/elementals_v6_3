// board.js — Zoomable Camera (1x to 4x), Pinch-to-Zoom, Drag Scouting & 100-Tile Movement Engine
const BoardEngine = (() => {
  const TILE_TYPES = ["BATTLE", "SAFE", "REST", "EVENT", "ELITE", "CHEST", "SHOP", "BOSS"];
  const tileImages = {};
  const boardImages = {};
  let tokenImg = null;
  let tokenLoaded = false;

  // Board & Movement State
  let currentBoardNum = 1;
  let isMoving = false;
  let stepsRemaining = 0;
  let lastRoll = null;
  let awaitingBranch = false;
  let branchOptions = [];
  let statusBanner = "Tap ROLL DICE to begin your journey!";
  let stepTimer = 0;
  const STEP_DELAY = 260;

  // Camera State (1.0x full view up to 4.5x zoomed)
  const MIN_ZOOM = 1.0;
  const MAX_ZOOM = 4.5;
  let cameraZoom = 3.5; // Starts zoomed in so map details pop immediately
  let camCenterX = 0.5; // Normalized map coordinates (0.0 to 1.0)
  let camCenterY = 0.9;
  let autoFollow = true;

  // Pointer / Touch Drag & Pinch State
  let isDragging = false;
  let dragMoved = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let activePointers = new Map();
  let lastPinchDist = null;

  // Base full-map fit rect inside the canvas (at 1.0x zoom)
  let baseRect = { x: 0, y: 58, w: 540, h: 818 };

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

  function snapCameraToActiveTile() {
    const activeId = saveData ? saveData.tileIndex : 1;
    const tile = getTileById(currentBoardNum, activeId) || getBoardTiles(currentBoardNum)[0];
    if (tile) {
      camCenterX = tile.x;
      camCenterY = tile.y;
    }
  }

  function syncFromSave() {
    if (!saveData) return;
    currentBoardNum = saveData.boardIndex || 1;
    if (!saveData.tileIndex) saveData.tileIndex = 1;
    autoFollow = true;
    snapCameraToActiveTile();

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

  function adjustZoom(delta) {
    cameraZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((cameraZoom + delta).toFixed(2))));
    clampCamera();
  }

  function setZoom(level) {
    cameraZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, level));
    clampCamera();
  }

  function clampCamera() {
    // Keep camera inside reasonable bounds of the normalized 0..1 map
    const halfSpanX = Math.min(0.5, 0.5 / cameraZoom);
    const halfSpanY = Math.min(0.5, 0.5 / cameraZoom);
    if (cameraZoom <= 1.05) {
      camCenterX = 0.5;
      camCenterY = 0.5;
    } else {
      camCenterX = Math.max(halfSpanX * 0.6, Math.min(1 - halfSpanX * 0.6, camCenterX));
      camCenterY = Math.max(halfSpanY * 0.4, Math.min(1 - halfSpanY * 0.4, camCenterY));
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
    if (cameraZoom < 2.5) setZoom(3.5);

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
    syncFromSave();
  }

  // Convert normalized (0..1) map coordinates to current zoomed canvas coordinates
  function mapToScreen(nx, ny, canvasW, canvasH) {
    const viewCenterX = canvasW / 2;
    const viewCenterY = 58 + (canvasH - 58 - 84) / 2;

    const scaledW = baseRect.w * cameraZoom;
    const scaledH = baseRect.h * cameraZoom;

    const sx = viewCenterX + (nx - camCenterX) * scaledW;
    const sy = viewCenterY + (ny - camCenterY) * scaledH;
    return { x: sx, y: sy };
  }

  // Pointer & Pinch-to-Zoom Handlers
  function handlePointerDown(e, canvas) {
    canvas.setPointerCapture(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 1) {
      isDragging = true;
      dragMoved = false;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    } else if (activePointers.size === 2) {
      isDragging = false;
      const pts = Array.from(activePointers.values());
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  }

  function handlePointerMove(e, canvas) {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // 2-Finger Pinch to Zoom
    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist && dist > 0) {
        const ratio = dist / lastPinchDist;
        setZoom(cameraZoom * ratio);
      }
      lastPinchDist = dist;
      dragMoved = true;
      return;
    }

    // 1-Finger Drag Scouting
    if (isDragging && activePointers.size === 1) {
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      if (Math.hypot(dx, dy) > 4) {
        dragMoved = true;
        autoFollow = false; // User is freely scouting the map
      }
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      const scaledW = baseRect.w * cameraZoom;
      const scaledH = baseRect.h * cameraZoom;

      camCenterX -= (dx * scaleX) / scaledW;
      camCenterY -= (dy * scaleY) / scaledH;
      clampCamera();
    }
  }

  function handlePointerUp(e, canvas) {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) {
      lastPinchDist = null;
    }
    if (activePointers.size === 0) {
      if (!dragMoved && awaitingBranch && branchOptions.length > 0) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const clickX = (e.clientX - rect.left) * scaleX;
        const clickY = (e.clientY - rect.top) * scaleY;

        for (const opt of branchOptions) {
          const pos = mapToScreen(opt.x, opt.y, canvas.width, canvas.height);
          const dist = Math.hypot(clickX - pos.x, clickY - pos.y);
          if (dist <= 44) {
            chooseBranch(opt);
            break;
          }
        }
      }
      isDragging = false;
    }
  }

  function recenterCamera() {
    autoFollow = true;
    if (cameraZoom < 2.5) setZoom(3.5);
  }

  function update(now) {
    if (isMoving && now - stepTimer >= STEP_DELAY) {
      stepTimer = now;
      advanceOneStep();
    }

    // Smoothly auto-follow active party token when enabled
    if (autoFollow) {
      const activeId = saveData ? saveData.tileIndex : 1;
      const activeTile = getTileById(currentBoardNum, activeId) || getBoardTiles(currentBoardNum)[0];
      if (activeTile) {
        camCenterX += (activeTile.x - camCenterX) * 0.16;
        camCenterY += (activeTile.y - camCenterY) * 0.16;
        clampCamera();
      }
    }
  }

  function computeBaseRect(bg, canvasW, canvasH) {
    const topMargin = 58;
    const bottomMargin = 84;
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
    baseRect = computeBaseRect(bg, w, h);

    // Clip map rendering strictly between top HUD and bottom controls
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 58, w, h - 58 - 84);
    ctx.clip();

    // 1. Draw Zoomed Board Background
    const topLeft = mapToScreen(0, 0, w, h);
    const scaledW = baseRect.w * cameraZoom;
    const scaledH = baseRect.h * cameraZoom;

    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, topLeft.x, topLeft.y, scaledW, scaledH);
    }

    const tiles = getBoardTiles(currentBoardNum);

    if (tiles.length > 0) {
      // 2. Draw Path Connectors
      ctx.strokeStyle = "rgba(255, 230, 150, 0.45)";
      ctx.lineWidth = Math.max(2, 1.8 * cameraZoom);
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

      // 3. Draw Tile Medallions (scaled proportionally with cameraZoom)
      const medallionSize = Math.max(18, 16 * cameraZoom);
      tiles.forEach(t => {
        const pos = mapToScreen(t.x, t.y, w, h);
        if (pos.x < -60 || pos.x > w + 60 || pos.y < 0 || pos.y > h) return;

        const typeKey = (t.type || "SAFE").toUpperCase();
        const img = tileImages[typeKey];

        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, pos.x - medallionSize / 2, pos.y - medallionSize / 2, medallionSize, medallionSize);
        } else {
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, medallionSize * 0.35, 0, Math.PI * 2);
          ctx.fillStyle = "#334155";
          ctx.fill();
          ctx.strokeStyle = "#facc15";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });

      // 4. Highlight Split-Path Branch Choices
      if (awaitingBranch) {
        const pulse = (medallionSize * 0.65) + Math.sin(performance.now() / 150) * 5;
        branchOptions.forEach(opt => {
          const pos = mapToScreen(opt.x, opt.y, w, h);
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, pulse, 0, Math.PI * 2);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 4;
          ctx.stroke();
        });
      }

      // 5. Draw Shared Party Token
      const activeId = saveData ? saveData.tileIndex : 1;
      const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];
      if (activeTile) {
        const pos = mapToScreen(activeTile.x, activeTile.y, w, h);
        const tokenSize = Math.max(32, 26 * cameraZoom);
        const py = pos.y - tokenSize * 0.25;

        if (tokenLoaded && tokenImg) {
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

    ctx.restore(); // End clipped map region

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
    ctx.fillText(`Tile: ${activeId}/100  (${cameraZoom.toFixed(1)}x)`, 14, 46);

    ctx.textAlign = "center";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`LVL ${saveData ? saveData.level : 1} (${saveData ? saveData.xp : 0} XP)`, w / 2 + 25, 24);

    ctx.fillStyle = "#fb7185";
    ctx.fillText(`Rubies: ${saveData ? saveData.rubies : 0}`, w / 2 + 25, 46);

    // 7. Bottom Status Banner
    ctx.fillStyle = "rgba(10, 14, 26, 0.92)";
    ctx.fillRect(0, h - 114, w, 30);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(statusBanner, w / 2, h - 94);
  }

  return {
    initAssets,
    syncFromSave,
    rollDice,
    switchBoard,
    adjustZoom,
    setZoom,
    recenterCamera,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    update,
    render,
    getState: () => ({ isMoving, awaitingBranch, lastRoll, cameraZoom })
  };
})();
