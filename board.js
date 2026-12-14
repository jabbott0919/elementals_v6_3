// board.js — Elementals v7.0 100-Tile Normalized Graph Board Engine, 8 Retina Medallions, Split-Path Fork Selector, Touch Pan/Zoom & Cut-ins

const BoardEngine = (() => {
  const BOARD_COUNT = 5;
  const TILES_PER_BOARD = 100;

  const TILE_COLORS = {
    START: "#10b981",
    NORMAL: "#3b82f6",
    SAFE: "#3b82f6",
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

  // GDD Vol 1 §1.2: 8 Visual Medallions (MINIBOSS -> tile_elite.png, NORMAL/START -> tile_safe.png)
  const MEDALLION_MAP = {
    START: "tile_safe.png",
    NORMAL: "tile_safe.png",
    SAFE: "tile_safe.png",
    EMPTY: "tile_safe.png",
    BATTLE: "tile_battle.png",
    ELITE: "tile_elite.png",
    MINIBOSS: "tile_elite.png",
    BOSS: "tile_boss.png",
    SHOP: "tile_shop.png",
    MERCHANT: "tile_shop.png",
    REST: "tile_rest.png",
    CHEST: "tile_chest.png",
    EVENT: "tile_event.png"
  };

  let currentBoardId = 1;
  let currentTileId = 1;
  let remainingMoves = 0;
  let stepProgress = 0;
  let movingFrom = null;
  let movingTo = null;
  let isMoving = false;
  let waitingForBranchChoice = false;
  let activeBranchOptions = [];
  let activeBranchCallback = null;
  let diceRolling = false;
  let lastDiceRoll = null;
  let lastTime = 0;

  // GDD Vol 1 §1.2 Camera spec: width-locked MIN_ZOOM = w/bw (1.0x factor), MAX_ZOOM = 4.5x, default = 3.5x
  const cam = {
    x: 0,
    y: 0,
    zoom: 1.0,
    targetZoom: 3.5,
    initialized: false,
    manualPan: false
  };

  let lastClampedX = 540;
  let lastClampedY = 960;

  const boardImages = {};
  const tileMedallions = {};
  let partyTokenImg = null;
  let partyTokenLoaded = false;

  // Cut-in Video Registry with ordered fallback candidates (GDD Vol 1 §1.2 & Vol 4 §4.3)
  const CUTIN_CONFIG = {
    BATTLE: {
      srcs: ["assets/vfx/tile_animation_battle.mp4", "assets/videos/battle_cutin.mp4"],
      label: "BATTLE!"
    },
    ELITE: {
      srcs: ["assets/vfx/tile_animation_elite.mp4", "assets/videos/elite_cutin.mp4"],
      label: "ELITE FOE!"
    },
    MINIBOSS: {
      srcs: ["assets/vfx/tile_animation_elite.mp4", "assets/videos/elite_cutin.mp4"],
      label: "ELITE FOE!"
    },
    CHEST: {
      srcs: ["assets/vfx/tile_animation_chest.mp4"],
      label: "TREASURE CHEST!"
    },
    MIMIC_PRY: {
      srcs: ["assets/videos/mimic_pry.mp4"],
      label: "MIMIC PRIED OPEN!"
    },
    MIMIC_FIGHT: {
      srcs: ["assets/videos/mimic_fight.mp4"],
      label: "IT'S A MIMIC!"
    },
    REST: {
      srcs: ["assets/vfx/tile_animation_rest.mp4"],
      label: "CAMPFIRE REST"
    },
    EVENT: {
      srcs: ["assets/vfx/tile_animation_event.mp4"],
      label: "ASTRAL EVENT!"
    },
    SHOP: {
      // Dynamic per-board Barnaby animations: assets/vfx/tile_animation_shop_b1.mp4 .. b5.mp4
      srcs: [
        "assets/vfx/tile_animation_shop_b1.mp4"
      ],
      npcPortraits: [
        "assets/npcs/npc_01_wandering_peddler.png",
        "assets/npcs/barnaby.png",
        "assets/ui/npc_01_wandering_peddler.png"
      ],
      speaker: "BARNABY THE WANDERING PEDDLER",
      label: "BARNABY'S EMPORIUM"
    },
    PEDDLER: {
      // Mysterious Peddler 25% Rest Encounter cut-in
      srcs: [
        "assets/videos/peddler_cutin.mp4"
      ],
      npcPortraits: [
        "assets/npcs/npc_10_rift_walker.png",
        "assets/npcs/npc_01_wandering_peddler.png"
      ],
      speaker: "THE MYSTERIOUS PEDDLER",
      label: "MYSTERIOUS PEDDLER"
    },
    BOSS: {
      srcs: ["assets/vfx/tile_animation_boss.mp4", "assets/videos/boss_cutin.mp4"],
      label: "BOSS ENCOUNTER!"
    },
    BOSS_B1: {
      srcs: ["assets/videos/boss_b1_treant_intro.mp4", "assets/videos/boss_b1_100.mp4"],
      label: "ELDER THORNBARK!"
    },
    BOSS_B1_VICTORY: {
      srcs: ["assets/videos/boss_b1_victory.mp4"],
      label: "REALM CLEARED!"
    },
    BOSS_B2: {
      srcs: ["assets/videos/boss_b2_wyrm_intro.mp4", "assets/videos/boss_b2_100.mp4"],
      label: "FROSTSCALE WYRM!"
    },
    BOSS_B2_VICTORY: {
      srcs: ["assets/videos/boss_b2_victory.mp4"],
      label: "REALM CLEARED!"
    },
    BOSS_B3: {
      srcs: ["assets/videos/boss_b3_magma_intro.mp4", "assets/videos/boss_b3_100.mp4"],
      label: "MAGMA CORE COLOSSUS!"
    },
    BOSS_B3_VICTORY: {
      srcs: ["assets/videos/boss_b3_victory.mp4"],
      label: "REALM CLEARED!"
    },
    BOSS_B4: {
      srcs: ["assets/videos/boss_b4_gryphon_intro.mp4", "assets/videos/boss_b4_100.mp4"],
      label: "STORM SOVEREIGN GRYPHON!"
    },
    BOSS_B4_VICTORY: {
      srcs: ["assets/videos/boss_b4_victory.mp4"],
      label: "REALM CLEARED!"
    },
    BOSS_B5: {
      srcs: ["assets/videos/boss_b5_malakor_p1_intro.mp4", "assets/videos/boss_b5_malakor.mp4"],
      label: "MALAKOR AWAKENS!"
    },
    BOSS_B5_P2: {
      srcs: ["assets/videos/boss_b5_malakor_p2.mp4", "assets/videos/boss_b5_malakor_p2_intro.mp4"],
      label: "MALAKOR — PHASE II!"
    },
    BOSS_B5_VICTORY: {
      srcs: ["assets/videos/boss_b5_victory.mp4", "assets/videos/boss_b5_malakor_victory.mp4"],
      label: "MALAKOR VANQUISHED!"
    }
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
      bh: Number((boardData && boardData.height) || 3840)
    };
  }

  function loadImageWithFallbacks(candidates, onLoaded) {
    const img = new Image();
    let idx = 0;
    const tryNext = () => {
      if (idx >= candidates.length) return;
      img.src = candidates[idx++];
    };
    img.onload = () => {
      img._loaded = true;
      if (typeof onLoaded === "function") onLoaded(img);
    };
    img.onerror = tryNext;
    tryNext();
    return img;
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

    // Preload 8 carved stone tile medallions across common asset subfolders
    const uniqueMedallions = Array.from(new Set(Object.values(MEDALLION_MAP)));
    uniqueMedallions.forEach(fname => {
      if (!tileMedallions[fname]) {
        tileMedallions[fname] = loadImageWithFallbacks([
          `assets/tiles/${fname}`,
          `assets/boards/${fname}`,
          `assets/ui/${fname}`
        ]);
      }
    });

    if (!partyTokenImg) {
      partyTokenImg = loadImageWithFallbacks([
        "assets/tokens/token_shared_party.png",
        "assets/tokens/party_token.png",
        "assets/ui/token_shared_party.png"
      ], () => { partyTokenLoaded = true; });
    }
    bindCameraButtons();
    bindCanvasInteractions();
  }

  function bindCameraButtons() {
    const btnIn = document.getElementById("btn-zoom-in");
    const btnOut = document.getElementById("btn-zoom-out");
    const btnRecenter = document.getElementById("btn-recenter");

    if (btnIn && !btnIn._bound) {
      btnIn._bound = true;
      btnIn.addEventListener("click", () => {
        cam.targetZoom = Math.min(4.5, +(cam.targetZoom + 0.4).toFixed(2));
      });
    }
    if (btnOut && !btnOut._bound) {
      btnOut._bound = true;
      btnOut.addEventListener("click", () => {
        cam.targetZoom = Math.max(1.0, +(cam.targetZoom - 0.4).toFixed(2));
      });
    }
    if (btnRecenter && !btnRecenter._bound) {
      btnRecenter._bound = true;
      btnRecenter.addEventListener("click", () => {
        cam.targetZoom = 3.5;
        cam.manualPan = false;
        cam.initialized = false;
      });
    }
  }

  // 1-finger drag scouting, 2-finger pinch-to-zoom, wheel zoom, and direct canvas tap on pulsing split-path nodes
  function bindCanvasInteractions() {
    const canvas = document.getElementById("stage");
    if (!canvas || canvas._boardInteractiveBound) return;
    canvas._boardInteractiveBound = true;

    const pointers = new Map();
    let lastPanCenter = null;
    let lastPinchDist = null;
    let tapStart = null;
    let draggedDist = 0;

    function getViewportDimensions() {
      const rect = canvas.getBoundingClientRect();
      return {
        vw: Math.max(1, rect.width || 540),
        vh: Math.max(1, rect.height || 960),
        rect
      };
    }

    function screenToWorld(clientX, clientY) {
      const { vw, vh, rect } = getViewportDimensions();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return {
        wx: (sx - vw / 2) / cam.zoom + lastClampedX,
        wy: (sy - vh / 2) / cam.zoom + lastClampedY,
        sx,
        sy
      };
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (window.currentState && window.currentState !== "BOARD") return;
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        lastPanCenter = { x: e.clientX, y: e.clientY };
        tapStart = { x: e.clientX, y: e.clientY };
        draggedDist = 0;
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        lastPanCenter = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1 && lastPanCenter) {
        const dx = e.clientX - lastPanCenter.x;
        const dy = e.clientY - lastPanCenter.y;
        draggedDist += Math.hypot(dx, dy);
        if (draggedDist > 6) {
          cam.manualPan = true;
          cam.x -= dx / cam.zoom;
          cam.y -= dy / cam.zoom;
        }
        lastPanCenter = { x: e.clientX, y: e.clientY };
      } else if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const center = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        if (lastPinchDist && lastPinchDist > 10) {
          const ratio = dist / lastPinchDist;
          cam.targetZoom = Math.min(4.5, Math.max(1.0, cam.targetZoom * ratio));
        }
        if (lastPanCenter) {
          cam.manualPan = true;
          cam.x -= (center.x - lastPanCenter.x) / cam.zoom;
          cam.y -= (center.y - lastPanCenter.y) / cam.zoom;
        }
        lastPinchDist = dist;
        lastPanCenter = center;
      }
    });

    const endPointer = (e) => {
      if (pointers.size === 1 && draggedDist <= 8 && tapStart && waitingForBranchChoice && activeBranchOptions.length > 1) {
        // Check if player tapped directly on a blue pulsing split-path tile on the board
        const boardData = getCurrentBoardData();
        const { bw, bh } = getBoardDimensions(boardData);
        const { wx, wy } = screenToWorld(e.clientX, e.clientY);
        const hitRadius = 50;
        for (const optId of activeBranchOptions) {
          const optTile = getTileById(boardData, optId);
          if (!optTile) continue;
          const pos = getTilePixelPos(optTile, bw, bh);
          if (Math.hypot(wx - pos.x, wy - pos.y) <= hitRadius) {
            if (typeof window.playUiTap === "function") window.playUiTap();
            resolveBranchSelection(optId);
            break;
          }
        }
      }
      pointers.delete(e.pointerId);
      if (pointers.size === 1) {
        const remaining = Array.from(pointers.values())[0];
        lastPanCenter = { x: remaining.x, y: remaining.y };
        lastPinchDist = null;
      } else if (pointers.size === 0) {
        lastPanCenter = null;
        lastPinchDist = null;
      }
    };

    canvas.addEventListener("pointerup", endPointer);
    canvas.addEventListener("pointercancel", endPointer);

    canvas.addEventListener("wheel", (e) => {
      if (window.currentState && window.currentState !== "BOARD") return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      cam.targetZoom = Math.min(4.5, Math.max(1.0, +(cam.targetZoom + delta).toFixed(2)));
    }, { passive: false });
  }

  function syncFromSave() {
    const sd = window.saveData;
    if (!sd) return;
    currentBoardId = Math.min(BOARD_COUNT, Math.max(1, Number(sd.boardIndex || 1)));
    currentTileId = Math.min(TILES_PER_BOARD, Math.max(1, Number(sd.tileIndex || 1)));
    isMoving = false;
    waitingForBranchChoice = false;
    activeBranchOptions = [];
    activeBranchCallback = null;
    remainingMoves = 0;
    stepProgress = 0;
    movingFrom = null;
    movingTo = null;
    cam.manualPan = false;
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
    cam.manualPan = false;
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

    cam.manualPan = false; // Auto-follow party when rolling
    diceRolling = true;
    setRollButtonEnabled(false);

    const mods = window.saveData && window.saveData.pendingModifiers;
    let roll = (mods && Number(mods.forcedNextDiceRoll || 0) >= 1 && Number(mods.forcedNextDiceRoll || 0) <= 6)
      ? Number(mods.forcedNextDiceRoll)
      : (Math.floor(Math.random() * 6) + 1);
    if (mods && mods.forcedNextDiceRoll) {
      mods.forcedNextDiceRoll = 0;
    }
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

  function resolveBranchSelection(chosenId) {
    const overlay = document.getElementById("branch-choice-overlay");
    if (overlay) {
      overlay.classList.add("hidden");
      overlay.style.display = "none";
    }
    const cb = activeBranchCallback;
    waitingForBranchChoice = false;
    activeBranchOptions = [];
    activeBranchCallback = null;
    cam.manualPan = false;
    if (typeof cb === "function") cb(Number(chosenId));
  }

  function showBranchChoicePrompt(fromTile, nextOptions, onSelectNextId) {
    waitingForBranchChoice = true;
    activeBranchOptions = nextOptions.slice();
    activeBranchCallback = onSelectNextId;
    const boardData = getCurrentBoardData();

    let overlay = document.getElementById("branch-choice-overlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "branch-choice-overlay";
      overlay.className = "modal-backdrop";
      // Position card docked cleanly at top/bottom without obscuring the pulsing blue canvas nodes
      overlay.style.cssText = "z-index:85;background:rgba(3,7,18,0.38);align-items:flex-end;padding-bottom:130px;pointer-events:none;";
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
      <div class="modal-card" style="pointer-events:auto;">
        <div class="modal-header">
          <span>🔱 SPLIT PATH AT TILE #${fromTile.id}</span>
          <span class="shop-ruby-badge">${remainingMoves} step${remainingMoves === 1 ? "" : "s"} left</span>
        </div>
        <div class="modal-body">
          <p class="modal-desc">Tap a pulsing blue tile on the map (or choose below):</p>
          <div class="modal-btn-col">${buttonsHtml}</div>
        </div>
      </div>
    `;

    overlay.classList.remove("hidden");
    overlay.style.display = "flex";

    overlay.querySelectorAll(".branch-opt-btn").forEach(btn => {
      btn.onclick = () => resolveBranchSelection(Number(btn.dataset.nextId));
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
        if (currentTileId >= TILES_PER_BOARD) {
          isMoving = false;
          remainingMoves = 0;
          onLandedOnTile(fromTile);
          return;
        }
        nextId = currentTileId + 1;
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

  function onPassedStep() {
    // Canonical GDD Vol 1 Section 1.3 & forge_and_economy.csv TILE_STEP_XP: +6 XP per tile moved
    const stepXp = typeof window.getEconParam === "function"
      ? window.getEconParam("TILE_STEP_XP", 6)
      : 6;
    if (typeof window.grantPartyXp === "function") {
      window.grantPartyXp(stepXp);
    }
  }

  // GDD Vol 4 §4.5: Barnaby's Rotating Realm & Emporium Barks + Mysterious Peddler's 5 Rotating Rift Lines
  const BARNABY_BARKS = {
    general: [
      '"Step right up! Freshly liberated astral steel—barely even haunted!"',
      '"Rubies burning a hole in your pouch? Barnaby\'s got the cure right here!"',
      '"Finest blades and warded plate across five realms! No refunds if eaten by a Mimic!"',
      '"Ah, my favorite big spenders! Take a peek before the Void taxes us both!"',
      '"Polished these relics myself! Don\'t ask where I found \'em, just admire the shine!"'
    ],
    1: [
      '"Verdant Wilds got pollen in my velvet coat—buy a sword so I can afford a brush!"',
      '"Elder Thornbark hates sharp Fire steel, friends. Lucky for you, I brought plenty!"'
    ],
    2: [
      '"Brrr! Even my rubies are shivering in these Crystalline Caverns—warm up with new gear!"',
      '"Watch your step around the Frostscale Wyrm! Thick armor keeps the frostbite out!"'
    ],
    3: [
      '"Ashen Caldera! Great for forging, terrible for my eyebrows—grab some heat-proof plate!"',
      '"Smells like sulfur and profit! Stock up before the Magma Colossus spots you!"'
    ],
    4: [
      '"Thin air up here in the Celestial Skylands, thinner margins on my Mythic stock!"',
      '"Grounded boots, lightning wards, sky-forged steel—everything a gryphon-slayer needs!"'
    ],
    5: [
      '"Dragging this cart into the Void Citadel was madness... make it worth my while, heroes!"',
      '"Malakor\'s doorstep! Spend every last Ruby—you can\'t take \'em into singularity!"'
    ]
  };

  const PEDDLER_RIFT_BARKS = [
    '"Shh... slipped through a crack in the Astral Veil. Two bargains, take them or leave."',
    '"Rubies or lifeblood—every relic demands a toll beyond the Rift."',
    '"Barnaby sells what is legal in the realms. I smuggle what survives the Void."',
    '"A sealed Astral Crate, or a Shadow Bargain at 1 HP... how bold is your party?"',
    '"The rift closes in moments, travelers. Choose before the veil snaps shut."'
  ];

  let barnabyBarkCursor = -1;
  let peddlerBarkCursor = -1;

  function getNextBarnabyBark(boardNum = 1) {
    const realmLines = BARNABY_BARKS[boardNum] || [];
    const pool = realmLines.concat(BARNABY_BARKS.general);
    barnabyBarkCursor = (barnabyBarkCursor + 1) % pool.length;
    const line = pool[barnabyBarkCursor];
    window.lastBarnabyBark = line;
    return line;
  }

  function getNextPeddlerBark() {
    peddlerBarkCursor = (peddlerBarkCursor + 1) % PEDDLER_RIFT_BARKS.length;
    return PEDDLER_RIFT_BARKS[peddlerBarkCursor];
  }

  window.getNextBarnabyBark = getNextBarnabyBark;

  function ensureCutinSubElements(overlay) {
    if (!overlay) return {};
    let npcStage = document.getElementById("cutin-npc-stage");
    if (!npcStage) {
      npcStage = document.createElement("div");
      npcStage.id = "cutin-npc-stage";
      npcStage.className = "cutin-npc-stage hidden";
      npcStage.innerHTML = `<div class="cutin-npc-halo"></div><img id="cutin-npc-img" class="cutin-npc-img" src="" alt="NPC Cut-in" />`;
      overlay.appendChild(npcStage);
    }
    let dlgCard = document.getElementById("cutin-dialogue-card");
    if (!dlgCard) {
      dlgCard = document.createElement("div");
      dlgCard.id = "cutin-dialogue-card";
      dlgCard.className = "cutin-dialogue-card hidden";
      dlgCard.style.cssText = "position:absolute;left:50%;top:calc(18px + env(safe-area-inset-top));bottom:auto;transform:translateX(-50%);width:92%;max-width:460px;z-index:8;pointer-events:none;";
      dlgCard.innerHTML = `<div id="cutin-speaker-badge" class="cutin-speaker-badge"></div><p id="cutin-bark-text" class="cutin-bark-text"></p>`;
      overlay.appendChild(dlgCard);
    }
    return {
      npcStage,
      npcImg: document.getElementById("cutin-npc-img"),
      dlgCard,
      speakerEl: document.getElementById("cutin-speaker-badge"),
      barkEl: document.getElementById("cutin-bark-text")
    };
  }

  function playTileCutin(cutinKey, onFinished, opts = {}) {
    const cfg = CUTIN_CONFIG[cutinKey];
    const overlay = document.getElementById("cutinOverlay") || document.getElementById("cutin-overlay");
    const video = document.getElementById("cutinVideo") || document.getElementById("cutin-video");
    const label = document.getElementById("cutin-label");
    const skipBtn = document.getElementById("btn-skip-cutin");

    const bNum = Math.min(5, Math.max(1, Number(opts.boardIndex || currentBoardId || 1)));
    let candidates = cfg ? (Array.isArray(cfg.srcs) ? cfg.srcs.slice() : (cfg.src ? [cfg.src] : [])) : [];
    if (cutinKey === "SHOP") {
      candidates = [
        `assets/vfx/tile_animation_shop_b${bNum}.mp4`,
        "assets/vfx/tile_animation_shop_b1.mp4"
      ];
    }
    const hasNpcFallback = Boolean(cfg && Array.isArray(cfg.npcPortraits) && cfg.npcPortraits.length > 0);

    if (!cfg || (candidates.length === 0 && !hasNpcFallback) || !overlay || !video) {
      if (typeof onFinished === "function") onFinished();
      return;
    }

    const { npcStage, npcImg, dlgCard, speakerEl, barkEl } = ensureCutinSubElements(overlay);

    // Determine rotating dialogue bark for Barnaby (SHOP) or Mysterious Peddler (PEDDLER)
    let barkLine = "";
    if (cutinKey === "SHOP") {
      barkLine = getNextBarnabyBark(bNum);
    } else if (cutinKey === "PEDDLER") {
      barkLine = getNextPeddlerBark();
    }

    if (dlgCard) {
      if (barkLine) {
        if (speakerEl) speakerEl.textContent = cfg.speaker || cfg.label || "MERCHANT";
        if (barkEl) barkEl.textContent = barkLine;
        dlgCard.classList.remove("hidden");
        dlgCard.style.display = "block";
      } else {
        dlgCard.classList.add("hidden");
        dlgCard.style.display = "none";
      }
    }

    if (npcStage) {
      npcStage.classList.add("hidden");
      npcStage.style.display = "none";
    }
    video.style.display = "block";

    let finished = false;
    let srcIdx = 0;
    let fallbackTimer = null;

    const cleanupAndFinish = () => {
      if (finished) return;
      finished = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      video.onended = null;
      video.onerror = null;
      video.pause();
      video.removeAttribute("src");
      video.load();
      if (npcStage) {
        npcStage.classList.add("hidden");
        npcStage.style.display = "none";
      }
      if (dlgCard) {
        dlgCard.classList.add("hidden");
        dlgCard.style.display = "none";
      }
      overlay.style.opacity = "0";
      setTimeout(() => {
        overlay.classList.add("hidden");
        overlay.style.display = "none";
        if (typeof onFinished === "function") onFinished();
      }, 180);
    };

    const showAnimatedNpcCutinFallback = () => {
      if (finished) return;
      if (!hasNpcFallback || !npcStage || !npcImg) {
        cleanupAndFinish();
        return;
      }
      video.pause();
      video.style.display = "none";
      npcStage.classList.remove("hidden");
      npcStage.style.display = "flex";

      const pList = cfg.npcPortraits.slice();
      let pIdx = 1;
      npcImg.onerror = () => {
        if (pIdx < pList.length) {
          npcImg.src = pList[pIdx++];
        } else {
          npcImg.onerror = null;
          npcImg.src = "data:image/svg+xml;utf8," + encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" rx="24" fill="#0f172a" stroke="#fbbf24" stroke-width="6"/><text x="100" y="118" font-size="78" text-anchor="middle">🛒</text></svg>`
          );
        }
      };
      npcImg.src = pList[0];

      // Hold Barnaby's animated cut-in & rotating bark on screen for 2.5s (or until tapped)
      fallbackTimer = setTimeout(cleanupAndFinish, 2500);
    };

    const tryPlayCandidate = () => {
      if (finished) return;
      if (srcIdx >= candidates.length) {
        showAnimatedNpcCutinFallback();
        return;
      }
      const nextSrc = candidates[srcIdx++];
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.setAttribute("muted", "");
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
      video.src = nextSrc;
      video.load();
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err) => {
          // Ignore AbortError caused by rapid load; advance candidate only on real media/source failure
          if (finished) return;
          if (err && err.name === "AbortError") return;
          tryPlayCandidate();
        });
      }
    };

    if (label) label.textContent = cfg.label || "";
    overlay.classList.remove("hidden");
    overlay.style.display = "flex";
    overlay.style.opacity = "1";

    video.onended = cleanupAndFinish;
    video.onerror = tryPlayCandidate;
    overlay.onclick = cleanupAndFinish;
    if (skipBtn) skipBtn.onclick = cleanupAndFinish;

    tryPlayCandidate();
  }

  function triggerBoard5MalakorVictoryChain(onDone) {
    playTileCutin("BOSS_B5_VICTORY", () => {
      if (typeof onDone === "function") onDone();
    });
  }

  function onLandedOnTile(tile) {
    savePosition();
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();

    // GDD Vol 1 §1.2: Split-path fork junctions (next.length > 1) resolve strictly as a SAFE tile
    const isForkJunction = tile && Array.isArray(tile.next) && tile.next.length > 1;
    const tType = isForkJunction
      ? "SAFE"
      : String(tile && tile.type ? tile.type : "NORMAL").toUpperCase();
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
              const victoryCutinKey = `BOSS_B${bNum}_VICTORY`;
              const advanceRealm = () => {
                // LBG_01: Limit Gauge persists across battles on the same board and resets on board clear
                if (window.saveData && Array.isArray(window.saveData.party)) {
                  window.saveData.party.forEach(h => { h.lb = 0; });
                }
                if (bNum < BOARD_COUNT) {
                  currentBoardId = bNum + 1;
                  currentTileId = 1;
                  cam.manualPan = false;
                  cam.initialized = false;
                  if (typeof window.showToast === "function") {
                    window.showToast(`🌟 Realm Cleared! Advancing to Board ${currentBoardId}!`);
                  }
                } else {
                  if (window.saveData) {
                    window.saveData.clearCount = Number(window.saveData.clearCount || 0) + 1;
                  }
                  if (typeof window.showToast === "function") {
                    window.showToast("👑 Malakor Vanquished! Campaign Complete!");
                  }
                }
                finishTurn();
              };
              playTileCutin(victoryCutinKey, advanceRealm);
            },
            onDefeat: finishTurn
          });
        } else {
          finishTurn();
        }
      };

      playTileCutin("BOSS", () => {
        playTileCutin(`BOSS_B${bNum}`, startBossFight);
      });
      return;
    }

    if (tType === "SHOP" || tType === "MERCHANT") {
      playTileCutin("SHOP", () => {
        if (window.ShopModal && typeof window.ShopModal.open === "function") {
          window.ShopModal.open({ boardIndex: bNum, keepCutinBark: true, onClose: finishTurn });
        } else {
          finishTurn();
        }
      }, { boardIndex: bNum });
      return;
    }

    if (tType === "REST") {
      playTileCutin("REST", () => {
        if (window.RestModal && typeof window.RestModal.open === "function") {
          window.RestModal.open({ boardIndex: bNum, tileId: tNum, onClose: finishTurn });
        } else {
          if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(true);
          if (typeof window.showToast === "function") window.showToast("⛺ Campfire Rest: Party HP & MP restored!");
          finishTurn();
        }
      });
      return;
    }

    if (tType === "CHEST") {
      playTileCutin("CHEST", () => {
        if (window.LootSystem && typeof window.LootSystem.openChest === "function") {
          window.LootSystem.openChest({ boardIndex: bNum, tileId: tNum, skipMimic: true, onClose: finishTurn });
        } else {
          finishTurn();
        }
      });
      return;
    }

    if (tType === "EVENT") {
      playTileCutin("EVENT", () => {
        if (window.EventSystem && typeof window.EventSystem.trigger === "function") {
          window.EventSystem.trigger({ boardIndex: bNum, tileId: tNum, onComplete: finishTurn });
        } else {
          finishTurn();
        }
      });
      return;
    }

    // START or NORMAL/SAFE/EMPTY tile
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

        // Mandatory hard-stop on BOSS or SHOP tiles even mid-roll (GDD Vol 1 §1.2)
        const landedType = String(movingTo.type || "").toUpperCase();
        if (Number(movingTo.id) === 100 || landedType === "BOSS" || landedType === "SHOP" || landedType === "MERCHANT") {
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

  // Sync backing buffer to devicePixelRatio (up to 3x Retina) so medallions, lines & map render razor-sharp
  function syncCanvasHiDpi(canvas) {
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(320, Math.round(rect.width || 540));
    const cssH = Math.max(480, Math.round(rect.height || 960));
    const dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    const targetBufW = Math.round(cssW * dpr);
    const targetBufH = Math.round(cssH * dpr);

    if (canvas.width !== targetBufW || canvas.height !== targetBufH) {
      canvas.width = targetBufW;
      canvas.height = targetBufH;
    }
    return { w: cssW, h: cssH, dpr };
  }

  function render(ctx, canvas) {
    if (!ctx || !canvas) return;
    const { w, h, dpr } = syncCanvasHiDpi(canvas);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.imageSmoothingEnabled = true;
    if ("imageSmoothingQuality" in ctx) {
      ctx.imageSmoothingQuality = "high";
    }

    const boardData = getCurrentBoardData();
    const bgImg = boardImages[currentBoardId];
    const { bw, bh } = getBoardDimensions(boardData);

    const target = getPartyWorldCoords(boardData, bw, bh);
    // GDD Vol 1 §1.2: Width-locked MIN_ZOOM = w / bw so map width fills viewport with zero sidebars
    const minWidthFitZoom = w / bw;
    const clampedFactor = Math.min(4.5, Math.max(1.0, cam.targetZoom));
    const desiredZoom = minWidthFitZoom * clampedFactor;

    if (!cam.initialized) {
      cam.x = target.x;
      cam.y = target.y;
      cam.zoom = desiredZoom;
      cam.initialized = true;
    } else {
      if (!cam.manualPan) {
        cam.x += (target.x - cam.x) * 0.14;
        cam.y += (target.y - cam.y) * 0.14;
      }
      cam.zoom += (desiredZoom - cam.zoom) * 0.16;
      // Snap to exact zoom once settled to prevent fractional subpixel shimmer
      if (Math.abs(desiredZoom - cam.zoom) < 0.0005) cam.zoom = desiredZoom;
      if (!cam.manualPan && Math.abs(target.x - cam.x) < 0.05) cam.x = target.x;
      if (!cam.manualPan && Math.abs(target.y - cam.y) < 0.05) cam.y = target.y;
    }

    const halfViewW = (w / 2) / cam.zoom;
    const halfViewH = (h / 2) / cam.zoom;
    const clampedX = bw <= halfViewW * 2
      ? bw / 2
      : Math.max(halfViewW, Math.min(bw - halfViewW, cam.x));
    const clampedY = bh <= halfViewH * 2
      ? bh / 2
      : Math.max(halfViewH, Math.min(bh - halfViewH, cam.y));

    if (cam.manualPan) {
      cam.x = clampedX;
      cam.y = clampedY;
    }
    lastClampedX = clampedX;
    lastClampedY = clampedY;

    ctx.save();
    ctx.scale(dpr, dpr);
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
    const pulsePhase = (Math.sin(performance.now() * 0.007) + 1) * 0.5;

    if (tiles.length > 0) {
      // 1. Crisp Path Edges (subtle dark outline + bright inner line)
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      tiles.forEach(t => {
        const p1 = getTilePixelPos(t, bw, bh);
        const nextArr = Array.isArray(t.next) ? t.next : [];
        const isFork = nextArr.length > 1;
        nextArr.forEach(nid => {
          const nt = getTileById(boardData, nid);
          if (!nt) return;
          const p2 = getTilePixelPos(nt, bw, bh);
          const isActiveChoiceEdge = waitingForBranchChoice && Number(t.id) === Number(currentTileId) && activeBranchOptions.includes(Number(nid));

          // Outer contrast casing for crisp legibility over painted terrain
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineWidth = isActiveChoiceEdge ? 7.5 : (isFork ? 5.5 : 4.5);
          ctx.strokeStyle = "rgba(9, 13, 22, 0.55)";
          ctx.stroke();

          // Crisp inner stroke
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineWidth = isActiveChoiceEdge ? 5 : (isFork ? 3.5 : 2.6);
          ctx.strokeStyle = isActiveChoiceEdge
            ? `rgba(56, 189, 248, ${0.8 + pulsePhase * 0.2})`
            : (isFork ? "rgba(250, 204, 21, 0.9)" : "rgba(248, 250, 252, 0.72)");
          ctx.stroke();
        });
      });

      // 2. Larger, Razor-Sharp Tile Medallions (38px base / 46px current / 56px boss) + blue pulsing fork rings
      tiles.forEach(t => {
        const pos = getTilePixelPos(t, bw, bh);
        const isForkNode = Array.isArray(t.next) && t.next.length > 1;
        const rawType = Number(t.id) === 1 ? "START" : (isForkNode ? "SAFE" : String(t.type || "NORMAL").toUpperCase());
        const isCurrent = Number(t.id) === Number(currentTileId);
        const isBranchChoice = waitingForBranchChoice && activeBranchOptions.includes(Number(t.id));

        const medFile = MEDALLION_MAP[rawType] || "tile_safe.png";
        const medImg = tileMedallions[medFile];
        const size = rawType === "BOSS" ? 56 : (isCurrent ? 46 : 38);

        if (medImg && medImg._loaded) {
          // Subtle ground contact shadow so larger medallions pop cleanly off the stone path
          ctx.beginPath();
          ctx.arc(pos.x, pos.y + 1.5, size * 0.44, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(3, 7, 18, 0.42)";
          ctx.fill();

          ctx.drawImage(medImg, pos.x - size / 2, pos.y - size / 2, size, size);

          if (isCurrent) {
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, size * 0.52, 0, Math.PI * 2);
            ctx.lineWidth = 2.2;
            ctx.strokeStyle = "rgba(253, 224, 71, 0.9)";
            ctx.stroke();
          }
        } else {
          const radius = rawType === "BOSS" ? 22 : (isCurrent ? 18 : 15);
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = TILE_COLORS[rawType] || "#3b82f6";
          ctx.fill();
          ctx.lineWidth = isCurrent ? 3 : 2.2;
          ctx.strokeStyle = isCurrent ? "#ffffff" : "#090d16";
          ctx.stroke();
        }

        // GDD Vol 1 §1.2: Blue pulsing rings on valid split-path next nodes
        if (isBranchChoice) {
          const ringR = 25 + pulsePhase * 9;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, ringR, 0, Math.PI * 2);
          ctx.lineWidth = 4;
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.6 + pulsePhase * 0.4})`;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 20, 0, Math.PI * 2);
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = "#e0f2fe";
          ctx.stroke();
        }
      });
    }

    // Draw shared party token proportionally sized above larger medallions
    const tokenSize = 64;
    if (partyTokenLoaded && partyTokenImg && partyTokenImg._loaded) {
      ctx.drawImage(
        partyTokenImg,
        target.x - tokenSize / 2,
        target.y - tokenSize / 2,
        tokenSize,
        tokenSize
      );
    } else {
      ctx.beginPath();
      ctx.arc(target.x, target.y, 21, 0, Math.PI * 2);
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
