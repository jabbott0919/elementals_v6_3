// ============================================================================
// ELEMENTALS — Board Screen Renderer, Movement, Tile Encounters & Cut-Ins
// GDD v6.6 Architecture
// ============================================================================

const BOARD_META = {
  1: { name: "Verdant Wilds",   bg: "assets/boards/board_1_verdant_wilds.png",   accent: "#22c55e" },
  2: { name: "Ember Wastes",    bg: "assets/boards/board_2_ember_wastes.png",    accent: "#f97316" },
  3: { name: "Tidal Sanctum",   bg: "assets/boards/board_3_tidal_sanctum.png",   accent: "#38bdf8" },
  4: { name: "Gale Highlands",  bg: "assets/boards/board_4_gale_highlands.png",  accent: "#a855f7" },
  5: { name: "Aether Citadel",  bg: "assets/boards/board_5_aether_citadel.png",  accent: "#facc15" }
};

const TILE_COLORS = {
  START:   "#22c55e",
  BATTLE:  "#ef4444",
  ELITE:   "#dc2626",
  BOSS:    "#991b1b",
  CHEST:   "#eab308",
  SHOP:    "#3b82f6",
  REST:    "#10b981",
  EVENT:   "#a855f7",
  PORTAL:  "#06b6d4",
  NORMAL:  "#64748b"
};

const TILE_ICONS = {
  START:  "⚑",
  BATTLE: "⚔",
  ELITE:  "☠",
  BOSS:   "👑",
  CHEST:  "📦",
  SHOP:   "🏪",
  REST:   "🔥",
  EVENT:  "❓",
  PORTAL: "🌀",
  NORMAL: "•"
};

const CUTIN_CONFIG = {
  BATTLE:          { src: "assets/videos/cutin_battle.mp4",           durationMs: 2600 },
  ELITE:           { src: "assets/videos/cutin_elite.mp4",            durationMs: 3000 },
  BOSS:            { src: "assets/videos/cutin_boss.mp4",             durationMs: 3400 },
  BOSS_B5:         { src: "assets/videos/boss_b5_malakor_p1.mp4",     durationMs: 5200 },
  BOSS_B5_P2:      { src: "assets/videos/boss_b5_malakor_p2.mp4",     durationMs: 5200 },
  BOSS_B5_VICTORY: { src: "assets/videos/boss_b5_malakor_defeat.mp4", durationMs: 5500 },
  CHEST:           { src: "assets/videos/cutin_chest.mp4",            durationMs: 2400 },
  SHOP:            { src: "assets/videos/cutin_shop.mp4",             durationMs: 2400 },
  REST:            { src: "assets/videos/cutin_rest.mp4",             durationMs: 2600 },
  EVENT:           { src: "assets/videos/cutin_event.mp4",            durationMs: 2400 },
  PORTAL:          { src: "assets/videos/cutin_portal.mp4",           durationMs: 2800 }
};

let boardState = {
  initialized: false,
  canvas: null,
  ctx: null,
  bgImage: null,
  bgBoardId: null,
  camX: 0,
  camY: 0,
  zoom: 1.0,
  isDragging: false,
  dragStartX: 0,
  dragStartY: 0,
  camStartX: 0,
  camStartY: 0,
  isMoving: false,
  diceValue: null,
  statusBanner: "",
  bannerTimer: 0,
  branchChoice: null,
  fallbackBoards: {}
};

// Procedural 100-tile winding fallback path if boards_data.js is missing or empty
function getOrBuildFallbackBoard(bId) {
  if (boardState.fallbackBoards[bId]) return boardState.fallbackBoards[bId];
  const tiles = [];
  const pattern = ["NORMAL", "BATTLE", "CHEST", "BATTLE", "EVENT", "BATTLE", "SHOP", "BATTLE", "REST", "ELITE"];
  for (let i = 1; i <= 100; i++) {
    const row = Math.floor((i - 1) / 10);
    const colInRow = (i - 1) % 10;
    const col = row % 2 === 0 ? colInRow : (9 - colInRow);
    const x = 120 + col * 106;
    const y = 1660 - row * 165;
    let type = "NORMAL";
    if (i === 1) type = "START";
    else if (i === 100) type = "BOSS";
    else type = pattern[(i + bId) % pattern.length];

    tiles.push({
      id: i,
      x,
      y,
      type,
      next: i < 100 ? [i + 1] : []
    });
  }
  const board = { id: bId, name: BOARD_META[bId]?.name || `Board ${bId}`, tiles };
  boardState.fallbackBoards[bId] = board;
  return board;
}

function getActiveBoardData() {
  const bId = Number(window.gameState?.currentBoard || 1);
  const raw = window.BOARDS_DATA;
  let found = null;

  if (raw) {
    if (raw[bId] && Array.isArray(raw[bId].tiles) && raw[bId].tiles.length > 0) {
      found = raw[bId];
    } else if (raw[`board_${bId}`] && Array.isArray(raw[`board_${bId}`].tiles)) {
      found = raw[`board_${bId}`];
    } else if (raw[`b${bId}`] && Array.isArray(raw[`b${bId}`].tiles)) {
      found = raw[`b${bId}`];
    } else if (Array.isArray(raw) && raw.length > 0) {
      found = raw.find(b => Number(b.id ?? b.boardId ?? b.board ?? b.board_id) === bId) || raw[bId - 1] || raw[0];
    }
  }

  if (found && Array.isArray(found.tiles) && found.tiles.length > 0) {
    return found;
  }
  return getOrBuildFallbackBoard(bId);
}

function getTileById(boardData, tileId) {
  const tiles = boardData?.tiles || [];
  return tiles.find(t => Number(t.id ?? t.tileId ?? t.tile_id) === Number(tileId)) || tiles[0] || null;
}

function getTileCoords(tile) {
  if (!tile) return { x: 270, y: 480 };
  const x = Number(tile.x ?? tile.posX ?? tile.cx ?? 270);
  const y = Number(tile.y ?? tile.posY ?? tile.cy ?? 480);
  return { x: isNaN(x) ? 270 : x, y: isNaN(y) ? 480 : y };
}

function getTileNextIds(tile) {
  if (!tile) return [];
  const rawNext = tile.next ?? tile.nextTiles ?? tile.connections ?? tile.edges;
  if (Array.isArray(rawNext)) return rawNext.map(Number).filter(n => !isNaN(n));
  if (typeof rawNext === "string" && rawNext.trim() !== "") {
    return rawNext.split(/[,;|]/).map(s => Number(s.trim())).filter(n => !isNaN(n));
  }
  if (typeof rawNext === "number" && !isNaN(rawNext)) return [rawNext];
  const id = Number(tile.id ?? tile.tileId ?? 1);
  return id < 100 ? [id + 1] : [];
}

function setBoardBanner(text, ms = 2600) {
  boardState.statusBanner = text;
  boardState.bannerTimer = Date.now() + ms;
}

window.setBoardBanner = setBoardBanner;

function loadBoardBackground(boardId) {
  if (boardState.bgBoardId === boardId && boardState.bgImage) return;
  boardState.bgBoardId = boardId;
  boardState.bgImage = null;

  const meta = BOARD_META[boardId] || BOARD_META[1];
  const candidates = [
    meta.bg,
    `assets/boards/board_${boardId}.png`,
    `assets/boards/board${boardId}.png`,
    `assets/backgrounds/board_${boardId}.png`
  ];

  let idx = 0;
  const tryNext = () => {
    if (idx >= candidates.length) return;
    const img = new Image();
    img.onload = () => { boardState.bgImage = img; };
    img.onerror = () => { idx++; tryNext(); };
    img.src = `${candidates[idx]}?v=${Date.now()}`;
  };
  tryNext();
}

function ensureCanvasSize() {
  const canvas = boardState.canvas;
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(320, Math.round(rect.width || window.innerWidth || 540));
  const h = Math.max(480, Math.round(rect.height || window.innerHeight || 960));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
}

function centerCameraOnParty() {
  ensureCanvasSize();
  const bData = getActiveBoardData();
  const tile = getTileById(bData, window.gameState?.currentTile || 1);
  if (!tile || !boardState.canvas) return;
  const { x, y } = getTileCoords(tile);
  boardState.camX = x - (boardState.canvas.width / (2 * boardState.zoom));
  boardState.camY = y - (boardState.canvas.height / (2 * boardState.zoom));
}

window.centerCameraOnParty = centerCameraOnParty;

// ============================================================================
// TILE CUT-IN VIDEO PLAYER
// ============================================================================

function playTileCutin(cutinKey, onDone) {
  const cfg = CUTIN_CONFIG[cutinKey];
  const overlay = document.getElementById("cutinOverlay");
  const video = document.getElementById("cutinVideo");

  if (!cfg || !overlay || !video) {
    if (typeof onDone === "function") onDone();
    return;
  }

  let finished = false;
  let fallbackTimer = null;

  const cleanupAndFinish = () => {
    if (finished) return;
    finished = true;
    if (fallbackTimer) clearTimeout(fallbackTimer);
    video.onended = null;
    video.onerror = null;
    overlay.onclick = null;
    overlay.style.opacity = "0";
    setTimeout(() => {
      try {
        video.pause();
        video.removeAttribute("src");
        video.load();
      } catch (e) {}
      overlay.style.display = "none";
      if (typeof onDone === "function") onDone();
    }, 320);
  };

  overlay.style.display = "flex";
  requestAnimationFrame(() => { overlay.style.opacity = "1"; });

  video.muted = true;
  video.playsInline = true;
  video.src = `${cfg.src}?v=${Date.now()}`;
  video.load();

  video.onended = cleanupAndFinish;
  video.onerror = cleanupAndFinish;
  overlay.onclick = cleanupAndFinish;

  fallbackTimer = setTimeout(cleanupAndFinish, cfg.durationMs || 3500);

  video.play().catch(() => {
    cleanupAndFinish();
  });
}

window.playTileCutin = playTileCutin;

// ============================================================================
// DICE ROLL & STEP-BY-STEP MOVEMENT
// ============================================================================

function getStepXpReward() {
  if (typeof window.getEconParam === "function") {
    return Number(window.getEconParam("MOVE_TILE_XP", 6)) || 6;
  }
  return 6;
}

function rollDice() {
  if (boardState.isMoving || boardState.branchChoice) return;
  if (typeof window.playMenuClickSfx === "function") window.playMenuClickSfx();

  const roll = Math.floor(Math.random() * 6) + 1;
  boardState.diceValue = roll;
  boardState.isMoving = true;
  const btnRoll = document.getElementById("btn-roll-dice");
  if (btnRoll) btnRoll.disabled = true;

  setBoardBanner(`Rolled a ${roll}!`, 1400);
  stepMovement(roll);
}

function stepMovement(stepsLeft) {
  if (stepsLeft <= 0) {
    boardState.isMoving = false;
    const btnRoll = document.getElementById("btn-roll-dice");
    if (btnRoll) btnRoll.disabled = false;
    const bData = getActiveBoardData();
    const landedTile = getTileById(bData, window.gameState.currentTile);
    if (landedTile) onLandedOnTile(landedTile);
    return;
  }

  const bData = getActiveBoardData();
  const currTile = getTileById(bData, window.gameState.currentTile);
  if (!currTile) {
    boardState.isMoving = false;
    return;
  }

  const nextIds = getTileNextIds(currTile);

  if (nextIds.length === 0) {
    boardState.isMoving = false;
    const btnRoll = document.getElementById("btn-roll-dice");
    if (btnRoll) btnRoll.disabled = false;
    onLandedOnTile(currTile);
    return;
  }

  if (nextIds.length > 1) {
    boardState.branchChoice = {
      options: nextIds.map(id => getTileById(bData, id)).filter(Boolean),
      stepsRemaining: stepsLeft
    };
    setBoardBanner("Tap a glowing path tile to choose!", 60000);
    return;
  }

  advanceOneTile(nextIds[0], stepsLeft - 1);
}

function advanceOneTile(nextTileId, stepsRemaining) {
  window.gameState.currentTile = Number(nextTileId);
  const stepXp = getStepXpReward();
  if (typeof window.grantPartyXp === "function") {
    const res = window.grantPartyXp(stepXp);
    if (res?.leveledUp) {
      setBoardBanner(`LEVEL UP! Party reached Lv.${res.newLevel}!`, 2600);
    }
  }
  centerCameraOnParty();
  if (typeof window.saveGameState === "function") window.saveGameState();

  if (Number(nextTileId) === 100) {
    setTimeout(() => stepMovement(0), 260);
    return;
  }

  setTimeout(() => stepMovement(stepsRemaining), 260);
}

// ============================================================================
// TILE LANDING RESOLUTION
// ============================================================================

function onLandedOnTile(tile) {
  const bNum = Number(window.gameState?.currentBoard || 1);
  const tNum = Number(tile.id ?? tile.tileId ?? window.gameState?.currentTile ?? 1);
  const type = String(tile.type || "NORMAL").toUpperCase();

  if (type === "BATTLE" || type === "ELITE") {
    playTileCutin(type, () => {
      if (typeof window.startCombatEncounter === "function") {
        window.startCombatEncounter({
          type,
          boardId: bNum,
          tileId: tNum,
          onVictory: (summary) => {
            if (window.LootSystem && typeof window.LootSystem.rollCombatSpoils === "function") {
              window.LootSystem.rollCombatSpoils(type, bNum, summary);
            }
            if (typeof window.saveGameState === "function") window.saveGameState();
          },
          onDefeat: () => {
            setBoardBanner("Party defeated! Returned to start of board.", 3200);
            window.gameState.currentTile = 1;
            if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(true);
            centerCameraOnParty();
          }
        });
      }
    });
    return;
  }

  if (type === "BOSS") {
    const startBossCombat = () => {
      if (typeof window.startCombatEncounter === "function") {
        window.startCombatEncounter({
          type: "BOSS",
          boardId: bNum,
          tileId: tNum,
          onVictory: (summary) => {
            const bossKey = `B${bNum}_BOSS`;
            if (!window.gameState.defeatedBosses.includes(bossKey)) {
              window.gameState.defeatedBosses.push(bossKey);
            }
            const finishBossRewards = () => {
              if (window.LootSystem && typeof window.LootSystem.rollCombatSpoils === "function") {
                window.LootSystem.rollCombatSpoils("BOSS", bNum, summary);
              }
              if (typeof window.saveGameState === "function") window.saveGameState();
            };
            if (bNum === 5) {
              playTileCutin("BOSS_B5_VICTORY", finishBossRewards);
            } else {
              finishBossRewards();
            }
          },
          onDefeat: () => {
            setBoardBanner("Defeated by the Realm Guardian! Respawned at Tile 1.", 3200);
            window.gameState.currentTile = 1;
            if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(true);
            centerCameraOnParty();
          }
        });
      }
    };

    if (bNum === 5) {
      playTileCutin("BOSS", () => {
        playTileCutin("BOSS_B5", () => {
          playTileCutin("BOSS_B5_P2", startBossCombat);
        });
      });
    } else {
      playTileCutin("BOSS", startBossCombat);
    }
    return;
  }

  if (type === "CHEST") {
    playTileCutin("CHEST", () => {
      if (window.LootSystem && typeof window.LootSystem.openChest === "function") {
        window.LootSystem.openChest(bNum, tNum);
      } else {
        setBoardBanner("Found a treasure chest!", 2200);
      }
    });
    return;
  }

  if (type === "SHOP") {
    playTileCutin("SHOP", () => {
      if (window.ShopSystem && typeof window.ShopSystem.openShop === "function") {
        window.ShopSystem.openShop(bNum);
      }
    });
    return;
  }

  if (type === "REST") {
    playTileCutin("REST", () => {
      if (window.RestSystem && typeof window.RestSystem.triggerRestCampfire === "function") {
        window.RestSystem.triggerRestCampfire(bNum, () => {
          setBoardBanner("Party rested and restored full HP & MP!", 2600);
        });
      } else {
        if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(true);
        setBoardBanner("Party rested at campfire! Full HP & MP restored.", 2600);
      }
    });
    return;
  }

  if (type === "EVENT") {
    playTileCutin("EVENT", () => {
      if (window.EventSystem && typeof window.EventSystem.triggerRandomEvent === "function") {
        window.EventSystem.triggerRandomEvent(bNum, tNum);
      } else {
        setBoardBanner("A mysterious event unfolds...", 2200);
      }
    });
    return;
  }

  if (type === "PORTAL") {
    playTileCutin("PORTAL", () => {
      const nextBoard = bNum < 5 ? bNum + 1 : 1;
      switchBoard(nextBoard, 1);
      setBoardBanner(`Warped to ${BOARD_META[nextBoard]?.name || "Next Realm"}!`, 2800);
    });
    return;
  }
}

window.onLandedOnTile = onLandedOnTile;

window.jumpToTile = function(tileId = 100) {
  window.gameState.currentTile = Number(tileId);
  centerCameraOnParty();
  const bData = getActiveBoardData();
  const tile = getTileById(bData, tileId);
  if (tile) onLandedOnTile(tile);
};

function switchBoard(boardId, startTile = 1) {
  const clamped = Math.max(1, Math.min(5, Number(boardId) || 1));
  window.gameState.currentBoard = clamped;
  window.gameState.currentTile = Number(startTile) || 1;
  boardState.branchChoice = null;
  loadBoardBackground(clamped);
  centerCameraOnParty();
  if (typeof window.saveGameState === "function") window.saveGameState();
}

window.switchBoard = switchBoard;

// ============================================================================
// CANVAS RENDER LOOP & TOUCH/MOUSE PANNING
// ============================================================================

function renderBoardFrame() {
  const { canvas, ctx } = boardState;
  if (!canvas || !ctx) return;

  if (window.gameState?.currentScreen === "BOARD") {
    ensureCanvasSize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Rich terrain backdrop behind board map
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(1, "#090d16");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.scale(boardState.zoom, boardState.zoom);
    ctx.translate(-boardState.camX, -boardState.camY);

    if (boardState.bgImage) {
      ctx.drawImage(boardState.bgImage, 0, 0, 1200, 1800);
    } else {
      // Subtle grid lines when board artwork isn't loaded yet
      ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= 1200; gx += 100) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, 1800); ctx.stroke();
      }
      for (let gy = 0; gy <= 1800; gy += 100) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(1200, gy); ctx.stroke();
      }
    }

    const bData = getActiveBoardData();
    const tiles = bData?.tiles || [];
    const tileMap = {};
    tiles.forEach(t => {
      const id = Number(t.id ?? t.tileId ?? t.tile_id);
      if (!isNaN(id)) tileMap[id] = t;
    });

    // Draw connecting trail paths
    ctx.strokeStyle = "rgba(250, 204, 21, 0.45)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    tiles.forEach(t => {
      const from = getTileCoords(t);
      const nexts = getTileNextIds(t);
      nexts.forEach(nid => {
        const target = tileMap[Number(nid)];
        if (target) {
          const to = getTileCoords(target);
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.stroke();
        }
      });
    });

    // Draw tiles
    const currTileId = Number(window.gameState?.currentTile || 1);
    tiles.forEach(t => {
      const tid = Number(t.id ?? t.tileId ?? t.tile_id);
      const { x, y } = getTileCoords(t);
      const tType = String(t.type || "NORMAL").toUpperCase();
      const color = TILE_COLORS[tType] || TILE_COLORS.NORMAL;
      const isBranchOpt = boardState.branchChoice?.options?.some(o => Number(o.id ?? o.tileId) === tid);

      ctx.beginPath();
      ctx.arc(x, y, isBranchOpt ? 25 : 19, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = isBranchOpt ? 4 : 2.5;
      ctx.strokeStyle = isBranchOpt ? "#fde047" : "#f8fafc";
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(TILE_ICONS[tType] || String(tid), x, y);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(String(tid), x, y + 28);
    });

    // Draw Party Token
    const activeTile = tileMap[currTileId] || tiles[0];
    if (activeTile) {
      const { x, y } = getTileCoords(activeTile);
      const pulse = 1 + Math.sin(Date.now() / 220) * 0.08;
      ctx.beginPath();
      ctx.arc(x, y - 16, 17 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = "#fde047";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#0f172a";
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "900 10px sans-serif";
      ctx.fillText("PARTY", x, y - 16);
    }

    ctx.restore();

    // Top HUD Header
    const bId = Number(window.gameState?.currentBoard || 1);
    const meta = BOARD_META[bId] || BOARD_META[1];
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.fillRect(10, 10, Math.min(340, w - 95), 52);
    ctx.strokeStyle = meta.accent;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 10, Math.min(340, w - 95), 52);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`Board ${bId}: ${meta.name} • Tile ${currTileId}/100`, 18, 30);

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 12px sans-serif";
    const lvl = window.gameState?.partyLevel || 1;
    const xp = window.gameState?.partyXp || 0;
    const nextXp = window.gameState?.nextLevelXp || 100;
    const rubies = window.gameState?.rubies || 0;
    ctx.fillText(`Lv.${lvl} (${xp}/${nextXp} XP)  •  💎 ${rubies} Rubies`, 18, 50);

    // Status Banner
    if (boardState.statusBanner && Date.now() < boardState.bannerTimer) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.fillRect(24, 76, w - 48, 38);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 76, w - 48, 38);

      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(boardState.statusBanner, w / 2, 99);
    }
  }

  requestAnimationFrame(renderBoardFrame);
}

function initOrResumeBoard() {
  const bId = Number(window.gameState?.currentBoard || 1);
  loadBoardBackground(bId);

  if (!boardState.initialized) {
    boardState.initialized = true;
    boardState.canvas = document.getElementById("stage");
    boardState.ctx = boardState.canvas?.getContext("2d");
    ensureCanvasSize();

    window.addEventListener("resize", () => {
      if (window.gameState?.currentScreen === "BOARD") {
        centerCameraOnParty();
      }
    });

    const canvas = boardState.canvas;
    if (canvas) {
      canvas.addEventListener("pointerdown", (e) => {
        if (window.gameState?.currentScreen !== "BOARD") return;
        const rect = canvas.getBoundingClientRect();
        const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
        const sy = (e.clientY - rect.top) * (canvas.height / rect.height);

        if (boardState.branchChoice) {
          const wx = sx / boardState.zoom + boardState.camX;
          const wy = sy / boardState.zoom + boardState.camY;
          const picked = boardState.branchChoice.options.find(opt => {
            const c = getTileCoords(opt);
            return Math.hypot(c.x - wx, c.y - wy) <= 36;
          });
          if (picked) {
            const rem = boardState.branchChoice.stepsRemaining - 1;
            const pickedId = Number(picked.id ?? picked.tileId);
            boardState.branchChoice = null;
            boardState.bannerTimer = 0;
            advanceOneTile(pickedId, rem);
            return;
          }
        }

        boardState.isDragging = true;
        boardState.dragStartX = sx;
        boardState.dragStartY = sy;
        boardState.camStartX = boardState.camX;
        boardState.camStartY = boardState.camY;
      });

      canvas.addEventListener("pointermove", (e) => {
        if (!boardState.isDragging) return;
        const rect = canvas.getBoundingClientRect();
        const sx = (e.clientX - rect.left) * (canvas.width / rect.width);
        const sy = (e.clientY - rect.top) * (canvas.height / rect.height);
        boardState.camX = boardState.camStartX - (sx - boardState.dragStartX) / boardState.zoom;
        boardState.camY = boardState.camStartY - (sy - boardState.dragStartY) / boardState.zoom;
      });

      const endDrag = () => { boardState.isDragging = false; };
      canvas.addEventListener("pointerup", endDrag);
      canvas.addEventListener("pointercancel", endDrag);
    }

    document.getElementById("btn-roll-dice")?.addEventListener("click", rollDice);
    document.getElementById("btn-zoom-in")?.addEventListener("click", () => {
      boardState.zoom = Math.min(2.0, +(boardState.zoom + 0.15).toFixed(2));
      centerCameraOnParty();
    });
    document.getElementById("btn-zoom-out")?.addEventListener("click", () => {
      boardState.zoom = Math.max(0.55, +(boardState.zoom - 0.15).toFixed(2));
      centerCameraOnParty();
    });
    document.getElementById("btn-center-cam")?.addEventListener("click", () => centerCameraOnParty());
    document.getElementById("btn-prev-board")?.addEventListener("click", () => {
      const prev = Math.max(1, (window.gameState?.currentBoard || 1) - 1);
      switchBoard(prev, 1);
    });
    document.getElementById("btn-next-board")?.addEventListener("click", () => {
      const next = Math.min(5, (window.gameState?.currentBoard || 1) + 1);
      switchBoard(next, 1);
    });

    requestAnimationFrame(renderBoardFrame);
  }

  setTimeout(centerCameraOnParty, 50);
}

window.initOrResumeBoard = initOrResumeBoard;
