// board.js — 100-Tile Normalized Graph Board Engine, Split-Path Fork Selector, Camera & Cut-ins (Patched)

const BoardEngine = (() => {
  const BOARD_COUNT = 5;
  const TILES_PER_BOARD = 100;

  const TILE_COLORS = {
    START: "#10b981",
    NORMAL: "#3b82f6",
    EMPTY: "#3b82f6",
    BATTLE: "#ef4444",
    ELITE: "#f97316",
    MINIBOSS: "#f97316",
    BOSS: "#dc2626",
    SHOP: "#eab308",
    MERCHANT: "#eab308",
    REST: "#14b8a6",
    CHEST: "#f59e0b",
    EVENT: "#a855f7"
  };

  let currentBoardId = 1;
  let currentTileId = 1;
  let remainingMoves = 0;
  let stepProgress = 0;
  let movingFrom = null;
  let movingTo = null;
  let isMoving = false;
  let waitingForBranchChoice = false;
  let diceRolling = false;
  let lastDiceRoll = null;
  let lastTime = 0;

  const cam = { x: 0, y: 0, zoom: 1.0, targetZoom: 1.0, initialized: false, manualPan: false };
  const boardImages = {};
  let partyTokenImg = null;
  let partyTokenLoaded = false;

  // Cut-in Video Registry
  const CUTIN_CONFIG = {
    BATTLE: { src: "assets/videos/battle_cutin.mp4", label: "BATTLE!" },
    ELITE: { src: "assets/videos/elite_cutin.mp4", label: "ELITE FOE!" },
    MINIBOSS: { src: "assets/videos/elite_cutin.mp4", label: "ELITE FOE!" },
    BOSS: { src: "assets/videos/boss_cutin.mp4", label: "BOSS ENCOUNTER!" },
    BOSS_B5: { src: "assets/videos/boss_b5_malakor.mp4", label: "MALAKOR AWAKENS!" },
    BOSS_B5_P2: { src: "assets/videos/boss_b5_malakor_p2.mp4", label: "MALAKOR — PHASE II!" },
    BOSS_B5_VICTORY: { src: "assets/videos/boss_b5_malakor_victory.mp4", label: "MALAKOR VANQUISHED!" }
  };

  function getBoardsMap() {
    if (typeof BOARDS_DATA !== "undefined") return BOARDS_DATA;
    return window.BOARDS_DATA || {};
  }

  function getCurrentBoardData() {
    const map = getBoardsMap();
    return map[currentBoardId] || map[String(currentBoardId)] || { boardId: currentBoardId, totalTiles: 100, tiles: [] };
  }

  function getTileById(boardData, id) {
    if (!boardData || !Array.isArray(boardData.tiles)) return null;
    return boardData.tiles.find(t => Number(t.id) === Number(id)) || null;
  }

  // Convert tile coordinates (0..1 normalized in boards_data.js, or pixel fallback if > 1) to board pixel space
  function getTilePixelPos(tile, bw, bh) {
    if (!tile) return { x: bw * 0.5, y: bh * 0.5 };
    const rx = Number(tile.x ?? 0.5);
    const ry = Number(tile.y ?? 0.5);
    return {
      x: rx <= 1.5 ? rx * bw : rx,
      y: ry <= 1.5 ? ry * bh : ry
    };
  }

  function getBoardDimensions(boardData) {
    const bgImg = boardImages[currentBoardId];
    if (bgImg && bgImg._loaded && bgImg.naturalWidth && bgImg.naturalHeight) {
      return { bw: bgImg.naturalWidth, bh: bgImg.naturalHeight };
    }
    return {
      bw: Number((boardData && boardData.width) || 1080),
      bh: Number((boardData && boardData.height) || 1920)
    };
  }

  function initAssets() {
    for (let b = 1; b <= BOARD_COUNT; b++) {
      if (!boardImages[b]) {
        const img = new Image();
        img.src = `assets/boards/bg_board_0${b}.png`;
        img._loaded = false;
        img.onload = () => {
          img._loaded = true;
          cam.initialized = false;
        };
        boardImages[b] = img;
      }
    }
    if (!partyTokenImg) {
      partyTokenImg = new Image();
      partyTokenImg.src = "assets/tokens/token_shared_party.png";
      partyTokenImg.onload = () => { partyTokenLoaded = true; };
    }
    bindCameraButtons();
  }

  function bindCameraButtons() {
    const btnIn = document.getElementById("btn-zoom-in");
    const btnOut = document.getElementById("btn-zoom-out");
    const btnRecenter = document.getElementById("btn-recenter");

    if (btnIn && !btnIn._bound) {
      btnIn._bound = true;
      btnIn.addEventListener("click", () => {
        cam.targetZoom = Math.min(2.2, +(cam.targetZoom + 0.2).toFixed(2));
      });
    }
    if (btnOut && !btnOut._bound) {
      btnOut._bound = true;
      btnOut.addEventListener("click", () => {
        cam.targetZoom = Math.max(0.55, +(cam.targetZoom - 0.2).toFixed(2));
      });
    }
    if (btnRecenter && !btnRecenter._bound) {
      btnRecenter._bound = true;
      btnRecenter.addEventListener("click", () => {
        cam.targetZoom = 1.0;
        cam.manualPan = false;
        cam.initialized = false;
      });
    }
  }

  function syncFromSave() {
    const sd = window.saveData;
    if (!sd) return;
    currentBoardId = Math.min(BOARD_COUNT, Math.max(1, Number(sd.boardIndex || 1)));
    currentTileId = Math.min(TILES_PER_BOARD, Math.max(1, Number(sd.tileIndex || 1)));
    isMoving = false;
    waitingForBranchChoice = false;
    remainingMoves = 0;
    stepProgress = 0;
    movingFrom = null;
    movingTo = null;
    cam.initialized = false;
  }

  function savePosition() {
    if (!window.saveData) return;
    window.saveData.boardIndex = currentBoardId;
    window.saveData.tileIndex = currentTileId;
    if (typeof window.writeLocalSave === "function") {
      window.writeLocalSave(window.saveData);
    }
  }

  function switchBoard(delta) {
    if (isMoving || diceRolling || waitingForBranchChoice) return;
    let next = currentBoardId + Number(delta || 0);
    if (next < 1) next = BOARD_COUNT;
    if (next > BOARD_COUNT) next = 1;
    currentBoardId = next;
    currentTileId = 1;
    cam.initialized = false;
    savePosition();
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();
  }

  function setRollButtonEnabled(enabled) {
    const btn = document.getElementById("btn-roll-dice");
    if (btn) btn.disabled = !enabled;
  }

  function rollDice() {
    if (isMoving || diceRolling || waitingForBranchChoice) return;
    if (window.currentState && window.currentState !== "BOARD") return;

    diceRolling = true;
    setRollButtonEnabled(false);

    let roll = Math.floor(Math.random() * 6) + 1;
    const mods = window.saveData && window.saveData.pendingModifiers;
    if (mods) {
      if (mods.halfNextMove) {
        roll = Math.max(1, Math.ceil(roll / 2));
        mods.halfNextMove = false;
      }
      if (mods.nextMoveBonus) {
        roll = Math.max(1, roll + Number(mods.nextMoveBonus));
        mods.nextMoveBonus = 0;
      }
      if (mods.bonusMoveRollsRemaining > 0) {
        roll = Math.max(1, roll + Number(mods.bonusMoveRollMod || 0));
        mods.bonusMoveRollsRemaining--;
      }
    }
    lastDiceRoll = roll;

    if (typeof window.showToast === "function") {
      window.showToast(`🎲 Rolled ${roll}!`);
    }

    const popup = document.getElementById("dice-popup");
    if (popup) {
      popup.textContent = `🎲 ${roll}`;
      popup.classList.remove("hidden");
      popup.style.display = "block";
    }

    setTimeout(() => {
      if (popup) {
        popup.classList.add("hidden");
        popup.style.display = "none";
      }
      diceRolling = false;
      beginStepMovement(roll);
    }, 450);
  }

  function beginStepMovement(steps) {
    const boardData = getCurrentBoardData();
    if (!boardData || !Array.isArray(boardData.tiles) || boardData.tiles.length === 0) {
      setRollButtonEnabled(true);
      return;
    }
    remainingMoves = Math.max(1, Number(steps || 1));
    advanceOneStep();
  }

  function showBranchChoicePrompt(fromTile, nextOptions, onSelectNextId) {
    waitingForBranchChoice = true;
    const boardData = getCurrentBoardData();

    let overlay = document.getElementById("branch-choice-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "branch-choice-overlay";
      overlay.className = "modal-backdrop";
      overlay.style.zIndex = "85";
      const shell = document.getElementById("game-shell") || document.body;
      shell.appendChild(overlay);
    }

    const buttonsHtml = nextOptions.map((targetId, idx) => {
      const destTile = getTileById(boardData, targetId);
      const tType = destTile ? String(destTile.type || "NORMAL").toUpperCase() : "PATH";
      const dirLabel = idx === 0 ? "PATH A" : (idx === 1 ? "PATH B" : `PATH ${idx + 1}`);
      return `
        <button type="button" class="title-btn ${idx === 0 ? "primary" : "gold"} branch-opt-btn" data-next-id="${targetId}">
          🧭 ${dirLabel} → Tile #${targetId} (${tType})
        </button>
      `;
    }).join("");

    overlay.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <span>🔱 SPLIT PATH AT TILE #${fromTile.id}</span>
          <span class="shop-ruby-badge">${remainingMoves} step${remainingMoves === 1 ? "" : "s"} left</span>
        </div>
        <div class="modal-body">
          <p class="modal-desc">The path forks ahead! Choose which route the party will take:</p>
          <div class="modal-btn-col">${buttonsHtml}</div>
        </div>
      </div>
    `;

    overlay.classList.remove("hidden");
    overlay.style.display = "flex";

    overlay.querySelectorAll(".branch-opt-btn").forEach(btn => {
      btn.onclick = () => {
        const chosenId = Number(btn.dataset.nextId);
        overlay.classList.add("hidden");
        overlay.style.display = "none";
        waitingForBranchChoice = false;
        onSelectNextId(chosenId);
      };
    });
  }

  function advanceOneStep(forcedNextId = null) {
    const boardData = getCurrentBoardData();
    const fromTile = getTileById(boardData, currentTileId);
    if (!fromTile) {
      isMoving = false;
      remainingMoves = 0;
      setRollButtonEnabled(true);
      return;
    }

    let nextId = forcedNextId;
    if (nextId === null) {
      const nextList = Array.isArray(fromTile.next) ? fromTile.next.map(Number).filter(n => !isNaN(n)) : [];
      if (nextList.length > 1) {
        showBranchChoicePrompt(fromTile, nextList, (chosenId) => {
          advanceOneStep(chosenId);
        });
        return;
      } else if (nextList.length === 1) {
        nextId = nextList[0];
      } else {
        nextId = currentTileId >= TILES_PER_BOARD ? 1 : currentTileId + 1;
      }
    }

    const toTile = getTileById(boardData, nextId);
    if (!toTile) {
      isMoving = false;
      remainingMoves = 0;
      setRollButtonEnabled(true);
      return;
    }

    movingFrom = fromTile;
    movingTo = toTile;
    stepProgress = 0;
    isMoving = true;
  }

  function onPassedStep(tile) {
    // Canonical GDD Vol 1 Section 1.3 & forge_and_economy.csv TILE_STEP_XP: +6 XP per tile moved
    const stepXp = typeof window.getEconParam === "function"
      ? window.getEconParam("TILE_STEP_XP", 6)
      : 6;
    if (typeof window.grantPartyXp === "function") {
      window.grantPartyXp(stepXp);
    }

    if (Number(tile.id) === 1 || String(tile.type || "").toUpperCase() === "START") {
      const lapGold = typeof window.getEconParam === "function"
        ? window.getEconParam("START_PASS_GOLD", 500)
        : 500;
      if (window.saveData) {
        window.saveData.rubies = (window.saveData.rubies || 0) + lapGold;
        window.saveData.lap = (window.saveData.lap || 1) + 1;
      }
      if (typeof window.syncPartyMaxStats === "function") {
        window.syncPartyMaxStats(true);
      }
      if (typeof window.showToast === "function") {
        window.showToast(`🏁 Passed START! +${lapGold} Rubies & Party Full Heal!`);
      }
    }
  }

  function playTileCutin(cutinKey, onFinished) {
    const cfg = CUTIN_CONFIG[cutinKey];
    const overlay = document.getElementById("cutinOverlay") || document.getElementById("cutin-overlay");
    const video = document.getElementById("cutinVideo") || document.getElementById("cutin-video");
    const label = document.getElementById("cutin-label");
    const skipBtn = document.getElementById("btn-skip-cutin");

    if (!cfg || !overlay || !video) {
      if (typeof onFinished === "function") onFinished();
      return;
    }

    let finished = false;
    const cleanupAndFinish = () => {
      if (finished) return;
      finished = true;
      video.pause();
      video.removeAttribute("src");
      video.load();
      overlay.style.opacity = "0";
      overlay.classList.add("hidden");
      overlay.style.display = "none";
      if (typeof onFinished === "function") onFinished();
    };

    if (label) label.textContent = cfg.label || "";
    overlay.classList.remove("hidden");
    overlay.style.display = "flex";
    overlay.style.opacity = "1";

    video.onended = cleanupAndFinish;
    video.onerror = cleanupAndFinish;
    overlay.onclick = cleanupAndFinish;
    if (skipBtn) skipBtn.onclick = cleanupAndFinish;

    video.src = cfg.src;
    video.currentTime = 0;
    video.play().catch(() => {
      setTimeout(cleanupAndFinish, 600);
    });
  }

  function triggerBoard5MalakorVictoryChain(onDone) {
    playTileCutin("BOSS_B5_VICTORY", () => {
      if (typeof onDone === "function") onDone();
    });
  }

  function onLandedOnTile(tile) {
    savePosition();
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();

    const tType = String(tile && tile.type ? tile.type : "NORMAL").toUpperCase();
    const bNum = Number(currentBoardId);
    const tNum = Number(tile ? tile.id : currentTileId);

    const finishTurn = () => {
      savePosition();
      if (typeof window.updateBoardHud === "function") window.updateBoardHud();
      setRollButtonEnabled(true);
    };

    if (tType === "BATTLE") {
      playTileCutin("BATTLE", () => {
        if (typeof window.startCombatEncounter === "function") {
          window.startCombatEncounter({
            type: "BATTLE",
            boardId: bNum,
            tileId: tNum,
            onVictory: finishTurn,
            onDefeat: finishTurn
          });
        } else {
          finishTurn();
        }
      });
      return;
    }

    if (tType === "ELITE" || tType === "MINIBOSS") {
      playTileCutin("ELITE", () => {
        if (typeof window.startCombatEncounter === "function") {
          window.startCombatEncounter({
            type: "ELITE",
            boardId: bNum,
            tileId: tNum,
            onVictory: finishTurn,
            onDefeat: finishTurn
          });
        } else {
          finishTurn();
        }
      });
      return;
    }

    if (tType === "BOSS") {
      const startBossFight = () => {
        if (typeof window.startCombatEncounter === "function") {
          window.startCombatEncounter({
            type: "BOSS",
            boardId: bNum,
            tileId: tNum,
            onVictory: () => {
              if (window.saveData && window.saveData.bossesDefeated) {
                window.saveData.bossesDefeated[`B${bNum}`] = true;
              }
              if (bNum === 5) {
                triggerBoard5MalakorVictoryChain(finishTurn);
              } else {
                if (bNum < BOARD_COUNT) {
                  currentBoardId = bNum + 1;
                  currentTileId = 1;
                  cam.initialized = false;
                  if (typeof window.showToast === "function") {
                    window.showToast(`🌟 Realm Cleared! Advancing to Board ${currentBoardId}!`);
                  }
                }
                finishTurn();
              }
            },
            onDefeat: finishTurn
          });
        } else {
          finishTurn();
        }
      };

      playTileCutin("BOSS", () => {
        if (bNum === 5) {
          playTileCutin("BOSS_B5", startBossFight);
        } else {
          startBossFight();
        }
      });
      return;
    }

    if (tType === "SHOP" || tType === "MERCHANT") {
      if (window.ShopModal && typeof window.ShopModal.open === "function") {
        window.ShopModal.open({ boardIndex: bNum, onClose: finishTurn });
      } else {
        finishTurn();
      }
      return;
    }

    if (tType === "REST") {
      if (window.RestModal && typeof window.RestModal.open === "function") {
        window.RestModal.open({ boardIndex: bNum, tileId: tNum, onClose: finishTurn });
      } else {
        if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(true);
        if (typeof window.showToast === "function") window.showToast("⛺ Campfire Rest: Party HP & MP restored!");
        finishTurn();
      }
      return;
    }

    if (tType === "CHEST") {
      if (window.LootSystem && typeof window.LootSystem.triggerChestTile === "function") {
        window.LootSystem.triggerChestTile(bNum, tNum, finishTurn);
      } else if (window.LootSystem && typeof window.LootSystem.openChest === "function") {
        window.LootSystem.openChest({ boardIndex: bNum, tileId: tNum, onClose: finishTurn });
      } else {
        finishTurn();
      }
      return;
    }

    if (tType === "EVENT") {
      if (window.EventSystem && typeof window.EventSystem.trigger === "function") {
        window.EventSystem.trigger({ boardIndex: bNum, tileId: tNum, onComplete: finishTurn });
      } else {
        finishTurn();
      }
      return;
    }

    // START or NORMAL/EMPTY tile
    finishTurn();
  }

  function update(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    if (isMoving && movingFrom && movingTo && !waitingForBranchChoice) {
      const STEP_SPEED = 4.5;
      stepProgress += dt * STEP_SPEED;

      if (stepProgress >= 1) {
        stepProgress = 0;
        currentTileId = Number(movingTo.id);
        remainingMoves = Math.max(0, remainingMoves - 1);

        onPassedStep(movingTo);

        // Mandatory hard-stop on BOSS or SHOP tiles even mid-roll
        const landedType = String(movingTo.type || "").toUpperCase();
        if (landedType === "BOSS" || landedType === "SHOP" || landedType === "MERCHANT") {
          remainingMoves = 0;
        }

        if (remainingMoves > 0) {
          advanceOneStep();
        } else {
          const landedTile = movingTo;
          isMoving = false;
          movingFrom = null;
          movingTo = null;
          onLandedOnTile(landedTile);
        }
      }
    }
  }

  function getPartyWorldCoords(boardData, bw, bh) {
    if (isMoving && movingFrom && movingTo) {
      const p1 = getTilePixelPos(movingFrom, bw, bh);
      const p2 = getTilePixelPos(movingTo, bw, bh);
      const t = Math.min(1, Math.max(0, stepProgress));
      return {
        x: p1.x + (p2.x - p1.x) * t,
        y: p1.y + (p2.y - p1.y) * t
      };
    }
    const cur = getTileById(boardData, currentTileId) || (boardData.tiles && boardData.tiles[0]);
    return getTilePixelPos(cur, bw, bh);
  }

  function render(ctx, canvas) {
    if (!ctx || !canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const boardData = getCurrentBoardData();
    const bgImg = boardImages[currentBoardId];
    const { bw, bh } = getBoardDimensions(boardData);

    const target = getPartyWorldCoords(boardData, bw, bh);
    const baseFitScale = Math.max(w / bw, h / bh);
    const desiredZoom = baseFitScale * cam.targetZoom;

    if (!cam.initialized) {
      cam.x = target.x;
      cam.y = target.y;
      cam.zoom = desiredZoom;
      cam.initialized = true;
    } else {
      cam.x += (target.x - cam.x) * 0.14;
      cam.y += (target.y - cam.y) * 0.14;
      cam.zoom += (desiredZoom - cam.zoom) * 0.14;
    }

    const halfViewW = (w / 2) / cam.zoom;
    const halfViewH = (h / 2) / cam.zoom;
    const clampedX = bw <= halfViewW * 2
      ? bw / 2
      : Math.max(halfViewW, Math.min(bw - halfViewW, cam.x));
    const clampedY = bh <= halfViewH * 2
      ? bh / 2
      : Math.max(halfViewH, Math.min(bh - halfViewH, cam.y));

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-clampedX, -clampedY);

    if (bgImg && bgImg._loaded) {
      ctx.drawImage(bgImg, 0, 0, bw, bh);
    } else {
      ctx.fillStyle = "#111625";
      ctx.fillRect(0, 0, bw, bh);
    }

    // Draw plotted tile graph edges & nodes from boards_data.js
    const tiles = Array.isArray(boardData.tiles) ? boardData.tiles : [];
    if (tiles.length > 0) {
      // 1. Path edges
      tiles.forEach(t => {
        const p1 = getTilePixelPos(t, bw, bh);
        const nextArr = Array.isArray(t.next) ? t.next : [];
        const isFork = nextArr.length > 1;
        nextArr.forEach(nid => {
          const nt = getTileById(boardData, nid);
          if (!nt) return;
          const p2 = getTilePixelPos(nt, bw, bh);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineWidth = isFork ? 4 : 3;
          ctx.strokeStyle = isFork ? "rgba(250, 204, 21, 0.78)" : "rgba(255, 255, 255, 0.45)";
          ctx.stroke();
        });
      });

      // 2. Tile markers
      tiles.forEach(t => {
        const pos = getTilePixelPos(t, bw, bh);
        const tType = Number(t.id) === 1 ? "START" : String(t.type || "NORMAL").toUpperCase();
        const isCurrent = Number(t.id) === Number(currentTileId);
        const radius = tType === "BOSS" ? 16 : (isCurrent ? 13 : 10);

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = TILE_COLORS[tType] || "#3b82f6";
        ctx.fill();
        ctx.lineWidth = isCurrent ? 3 : 2;
        ctx.strokeStyle = isCurrent ? "#ffffff" : "#090d16";
        ctx.stroke();
      });
    }

    // Draw shared party token
    const tokenSize = 54;
    if (partyTokenLoaded && partyTokenImg) {
      ctx.drawImage(
        partyTokenImg,
        target.x - tokenSize / 2,
        target.y - tokenSize / 2,
        tokenSize,
        tokenSize
      );
    } else {
      ctx.beginPath();
      ctx.arc(target.x, target.y, 20, 0, Math.PI * 2);
      ctx.fillStyle = "#ffd166";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#1a1f36";
      ctx.stroke();
    }

    ctx.restore();
  }

  return {
    initAssets,
    syncFromSave,
    switchBoard,
    rollDice,
    update,
    render,
    playTileCutin,
    triggerBoard5MalakorVictoryChain,
    getState: () => ({ currentBoardId, currentTileId, isMoving, waitingForBranchChoice, lastDiceRoll })
  };
})();

window.BoardEngine = BoardEngine;
