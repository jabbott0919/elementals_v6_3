// board.js — Edge-Locked 100-Tile Board Renderer, Pinch/Drag Scouting & Safe-Junction Split-Path Engine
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

  // Camera state (normalized 0.0 - 1.0 focal point + zoom multiplier)
  let camX = 0.5;
  let camY = 0.9;
  let targetCamX = 0.5;
  let targetCamY = 0.9;
  let zoom = 3.5;
  let minZoom = 1.0;
  const MAX_ZOOM = 5.0;
  let autoFollow = true;

  // Base unzoomed image bounds on canvas
  let baseRect = { x: 0, y: 58, w: 540, h: 818 };

  // Touch / Mouse interaction state
  let controlsInitialized = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragMoved = false;
  let lastPinchDist = 0;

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

  function initControls() {
    if (controlsInitialized) return;
    const canvas = document.getElementById("stage");
    if (!canvas) return;
    controlsInitialized = true;

    // Touch Controls (1-finger drag + tap, 2-finger pinch zoom)
    canvas.addEventListener("touchstart", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      if (e.touches.length === 1) {
        isDragging = true;
        dragMoved = false;
        dragStartX = e.touches[0].clientX;
        dragStartY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        isDragging = false;
        dragMoved = true;
        lastPinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: false });

    canvas.addEventListener("touchmove", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      if (e.touches.length === 1 && isDragging) {
        const dx = (e.touches[0].clientX - dragStartX) * scaleX;
        const dy = (e.touches[0].clientY - dragStartY) * scaleY;
        if (Math.hypot(dx, dy) > 8) {
          dragMoved = true;
          autoFollow = false;
        }
        dragStartX = e.touches[0].clientX;
        dragStartY = e.touches[0].clientY;

        const viewW = baseRect.w * zoom;
        const viewH = baseRect.h * zoom;
        camX -= dx / viewW;
        camY -= dy / viewH;
        clampCamera(canvas.width, canvas.height);
        targetCamX = camX;
        targetCamY = camY;
      } else if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (lastPinchDist > 0) {
          const factor = dist / lastPinchDist;
          setZoom(zoom * factor, canvas.width, canvas.height);
        }
        lastPinchDist = dist;
      }
    }, { passive: false });

    canvas.addEventListener("touchend", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      if (e.touches.length === 0) {
        if (isDragging && !dragMoved && e.changedTouches.length > 0) {
          const t = e.changedTouches[0];
          handleCanvasClick(t.clientX, t.clientY, canvas);
        }
        isDragging = false;
        lastPinchDist = 0;
      }
    });

    // Desktop Mouse Drag + Wheel Support
    canvas.addEventListener("mousedown", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    });

    window.addEventListener("mousemove", (e) => {
      if (!isDragging) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const dx = (e.clientX - dragStartX) * scaleX;
      const dy = (e.clientY - dragStartY) * scaleY;
      if (Math.hypot(dx, dy) > 6) {
        dragMoved = true;
        autoFollow = false;
      }
      dragStartX = e.clientX;
      dragStartY = e.clientY;

      const viewW = baseRect.w * zoom;
      const viewH = baseRect.h * zoom;
      camX -= dx / viewW;
      camY -= dy / viewH;
      clampCamera(canvas.width, canvas.height);
      targetCamX = camX;
      targetCamY = camY;
    });

    window.addEventListener("mouseup", () => {
      isDragging = false;
    });

    canvas.addEventListener("wheel", (e) => {
      if (typeof currentState !== "undefined" && currentState !== GAME_STATE.BOARD) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.35 : -0.35;
      setZoom(zoom + delta, canvas.width, canvas.height);
    }, { passive: false });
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

  function isJunctionTile(tile) {
    return Boolean(tile && Array.isArray(tile.next) && tile.next.length > 1);
  }

  function getEffectiveTileType(tile) {
    if (!tile) return "SAFE";
    if (isJunctionTile(tile)) return "SAFE";
    const raw = (tile.type || "SAFE").toUpperCase();
    if (raw === "MINIBOSS") return "ELITE";
    if (TILE_TYPES.includes(raw)) return raw;
    return "SAFE";
  }

  function resolveTileImage(typeKey) {
    const img = tileImages[typeKey];
    if (img && img.complete && img.naturalWidth > 0) return img;
    const safeImg = tileImages["SAFE"];
    if (safeImg && safeImg.complete && safeImg.naturalWidth > 0) return safeImg;
    const restImg = tileImages["REST"];
    if (restImg && restImg.complete && restImg.naturalWidth > 0) return restImg;
    return null;
  }

  function focusOnCurrentTile(snapImmediately = false) {
    const activeId = saveData ? saveData.tileIndex : 1;
    const activeTile = getTileById(currentBoardNum, activeId) || getBoardTiles(currentBoardNum)[0];
    if (!activeTile) return;
    targetCamX = activeTile.x;
    targetCamY = activeTile.y;
    autoFollow = true;
    if (snapImmediately) {
      camX = targetCamX;
      camY = targetCamY;
    }
  }

  function syncFromSave() {
    if (!saveData) return;
    currentBoardNum = saveData.boardIndex || 1;
    if (!saveData.tileIndex) saveData.tileIndex = 1;
    isMoving = false;
    awaitingBranch = false;
    branchOptions = [];

    if (typeof BOARDS_DATA === "undefined") {
      statusBanner = "ERROR: boards_data.js failed to load";
      return;
    }

    const tiles = getBoardTiles(currentBoardNum);
    if (!tiles.length) {
      statusBanner = `Board ${currentBoardNum}: No tiles found`;
      return;
    }

    focusOnCurrentTile(true);
    const currentTile = getTileById(currentBoardNum, saveData.tileIndex);
    const displayType = getEffectiveTileType(currentTile);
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

    focusOnCurrentTile(false);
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

    // Split path pauses movement at the Safe junction until player chooses a glowing route
    if (isJunctionTile(currentTile)) {
      isMoving = false;
      awaitingBranch = true;
      branchOptions = currentTile.next
        .map(nextId => getTileById(currentBoardNum, nextId))
        .filter(Boolean);
      focusOnCurrentTile(false);
      statusBanner = `Safe Junction — Tap a glowing tile (${stepsRemaining} left)`;
      return;
    }

    const nextId = currentTile.next[0];
    if (saveData) {
      saveData.tileIndex = nextId;
      saveData.xp = (saveData.xp || 0) + 6;
    }
    stepsRemaining--;
    focusOnCurrentTile(false);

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
    focusOnCurrentTile(false);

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
    if (isJunctionTile(tile)) {
      statusBanner = `Safe Junction (Tile ${tile.id}) — Take a breather!`;
      return;
    }
    const displayType = getEffectiveTileType(tile);
    statusBanner = `Landed on Tile ${tile.id}: ${displayType}!`;
  }

  function switchBoard(delta) {
    // Allow switching maps anytime for testing/scouting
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

  function setZoom(newZoom, canvasW = 540, canvasH = 960) {
    zoom = Math.max(minZoom, Math.min(MAX_ZOOM, newZoom));
    clampCamera(canvasW, canvasH);
  }

  function zoomBy(delta) {
    const canvas = document.getElementById("stage");
    setZoom(zoom + delta, canvas ? canvas.width : 540, canvas ? canvas.height : 960);
  }

  function recenter() {
    focusOnCurrentTile(false);
  }

  function computeBaseRect(bg, canvasW, canvasH) {
    const topMargin = 58;
    const bottomMargin = 84;
    const availW = canvasW;
    const availH = canvasH - topMargin - bottomMargin;

    if (!bg || !bg.complete || !bg.naturalWidth || !bg.naturalHeight) {
      minZoom = 1.0;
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

    // Ensure at zoomed levels the map always covers full screen width (prevents left black bar)
    minZoom = Math.max(1.0, availW / drawW);
    if (zoom < minZoom) zoom = minZoom;

    const drawX = (availW - drawW) / 2;
    const drawY = topMargin + (availH - drawH) / 2;
    return { x: drawX, y: drawY, w: drawW, h: drawH };
  }

  function clampCamera(canvasW, canvasH) {
    const topMargin = 58;
    const bottomMargin = 84;
    const availW = canvasW;
    const availH = canvasH - topMargin - bottomMargin;

    const viewW = baseRect.w * zoom;
    const viewH = baseRect.h * zoom;

    if (viewW <= availW) {
      camX = 0.5;
    } else {
      const halfVisX = (availW / 2) / viewW;
      camX = Math.max(halfVisX, Math.min(1 - halfVisX, camX));
    }

    if (viewH <= availH) {
      camY = 0.5;
    } else {
      const halfVisY = (availH / 2) / viewH;
      camY = Math.max(halfVisY, Math.min(1 - halfVisY, camY));
    }
  }

  function worldToScreen(normX, normY, canvasW, canvasH) {
    const topMargin = 58;
    const bottomMargin = 84;
    const availW = canvasW;
    const availH = canvasH - topMargin - bottomMargin;

    const viewW = baseRect.w * zoom;
    const viewH = baseRect.h * zoom;

    const centerX = availW / 2;
    const centerY = topMargin + availH / 2;

    const sx = centerX + (normX - camX) * viewW;
    const sy = centerY + (normY - camY) * viewH;
    return { x: sx, y: sy };
  }

  function handleCanvasClick(clientX, clientY, canvas) {
    if (dragMoved) {
      dragMoved = false;
      return;
    }
    if (!awaitingBranch || branchOptions.length === 0) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (clientX - rect.left) * scaleX;
    const clickY = (clientY - rect.top) * scaleY;

    for (const opt of branchOptions) {
      const pos = worldToScreen(opt.x, opt.y, canvas.width, canvas.height);
      const dist = Math.hypot(clickX - pos.x, clickY - pos.y);
      if (dist <= 44) {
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
      camX += (targetCamX - camX) * 0.14;
      camY += (targetCamY - camY) * 0.14;
    }
  }

  function render(ctx, canvas) {
    const w = canvas.width;
    const h = canvas.height;
    const topMargin = 58;
    const bottomMargin = 84;
    const availH = h - topMargin - bottomMargin;

    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, w, h);

    const bg = boardImages[currentBoardNum];
    baseRect = computeBaseRect(bg, w, h);
    clampCamera(w, h);

    // Clip map rendering cleanly between Top HUD and Bottom Controls
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, topMargin, w, availH);
    ctx.clip();

    // 1. Draw Zoomed Board Background
    const topLeft = worldToScreen(0, 0, w, h);
    const viewW = baseRect.w * zoom;
    const viewH = baseRect.h * zoom;

    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, topLeft.x, topLeft.y, viewW, viewH);
    }

    const tiles = getBoardTiles(currentBoardNum);

    if (tiles.length > 0) {
      // 2. Draw Subtle Path Connectors
      ctx.save();
      ctx.strokeStyle = "rgba(255, 230, 150, 0.35)";
      ctx.lineWidth = Math.max(2, 1.4 * zoom);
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

      // 3. Draw Tile Medallions (Junctions strictly render SAFE medallion)
      const medallionSize = 13.5 * zoom;
      tiles.forEach(t => {
        const pos = worldToScreen(t.x, t.y, w, h);
        if (pos.x < -60 || pos.x > w + 60 || pos.y < topMargin - 60 || pos.y > h - bottomMargin + 60) return;

        const typeKey = getEffectiveTileType(t);
        const img = resolveTileImage(typeKey);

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

      // 4. Highlight Branch Options at a Safe Junction
      if (awaitingBranch) {
        const pulse = (10 * zoom) + Math.sin(performance.now() / 150) * 5;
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

      // 5. Draw Shared Party Token
      const activeId = saveData ? saveData.tileIndex : 1;
      const activeTile = getTileById(currentBoardNum, activeId) || tiles[0];
      if (activeTile) {
        const pos = worldToScreen(activeTile.x, activeTile.y, w, h);
        const tokenSize = 22 * zoom;
        const offsetY = 6 * zoom;

        if (tokenLoaded && tokenImg) {
          ctx.drawImage(tokenImg, pos.x - tokenSize / 2, pos.y - tokenSize / 2 - offsetY, tokenSize, tokenSize);
        } else {
          ctx.beginPath();
          ctx.arc(pos.x, pos.y - offsetY, tokenSize * 0.4, 0, Math.PI * 2);
          ctx.fillStyle = "#f59e0b";
          ctx.fill();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }
    }

    ctx.restore();

    // 6. Top HUD Bar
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

    // 7. Bottom Status Banner (lifted clear above Roll Dice bar)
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
    zoomBy,
    recenter,
    handleCanvasClick,
    update,
    render,
    getState: () => ({ isMoving, awaitingBranch, lastRoll, zoom })
  };
})();
