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
      // Mysterious Peddler Event Rift Encounter cut-in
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
    BLACKSMITH: {
      // Progressive Post-Boss Astral Blacksmith animations: assets/videos/blacksmith_b1.mp4 .. b5.mp4
      srcs: [
        "assets/videos/blacksmith_b1.mp4"
      ],
      npcPortraits: [
        "assets/npcs/npc_02_spectral_blacksmith.png",
        "assets/npcs/astral_blacksmith.png",
        "assets/npcs/blacksmith.png",
        "assets/events/bless_08.png",
        "assets/events/wild_08.png"
      ],
      speaker: "THE ASTRAL BLACKSMITH",
      label: "ASTRAL FORGE"
    },
    BOARD_DISSOLVE: {
      // Post-Boss Realm Dissolve Transitions into Astral Forge: assets/videos/board_dissolve_b1.mp4 .. b5.mp4
      srcs: [
        "assets/videos/board_dissolve_b1.mp4"
      ],
      label: "REALM UNRAVELING..."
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
        boardImages[b] = loadImageWithFallbacks([
          `assets/boards/bg_board_0${b}.png`,
          `assets/boards/bg_board_0${b}.jpg`,
          `assets/boards/bg_board_0${b}.webp`
        ], () => {
          cam.initialized = false;
        });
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

  // ==================== TABLETOP CUP-SHAKE & HOLLOW DRAGON-CAGE 3D DIE ====================
  let diceAudioCtx = null;
  function playTabletopDiceSfx(kind = "rattle", intensity = 1.0) {
    if (window.saveData && window.saveData.audioMuted) return;
    const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    if (sfxMult <= 0) return;
    intensity = intensity * sfxMult;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!diceAudioCtx) diceAudioCtx = new Ctx();
      if (diceAudioCtx.state === "suspended") diceAudioCtx.resume();
      const now = diceAudioCtx.currentTime;

      if (kind === "rattle") {
        // Heavy cast-metal die clanking inside pewter cup (low body thud + metallic ring)
        const osc1 = diceAudioCtx.createOscillator();
        const osc2 = diceAudioCtx.createOscillator();
        const gain = diceAudioCtx.createGain();
        osc1.type = "triangle";
        osc2.type = "sine";
        const f = 360 + Math.random() * 190;
        osc1.frequency.setValueAtTime(f, now);
        osc1.frequency.exponentialRampToValueAtTime(150, now + 0.048);
        osc2.frequency.setValueAtTime(f * 3.1, now);
        osc2.frequency.exponentialRampToValueAtTime(f * 1.8, now + 0.038);
        gain.gain.setValueAtTime(0.11 * intensity, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(diceAudioCtx.destination);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.055);
        osc2.stop(now + 0.055);
      } else if (kind === "bounce") {
        // Heavy hollow metal cage die striking tabletop (deep board thud + crisp silver overtone)
        const thud = diceAudioCtx.createOscillator();
        const clink = diceAudioCtx.createOscillator();
        const gThud = diceAudioCtx.createGain();
        const gClink = diceAudioCtx.createGain();

        thud.type = "sine";
        thud.frequency.setValueAtTime(185 + 55 * intensity, now);
        thud.frequency.exponentialRampToValueAtTime(58, now + 0.075);
        gThud.gain.setValueAtTime(0.20 * intensity, now);
        gThud.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        clink.type = "triangle";
        clink.frequency.setValueAtTime(1320 + 240 * intensity, now);
        clink.frequency.exponentialRampToValueAtTime(780, now + 0.055);
        gClink.gain.setValueAtTime(0.075 * intensity, now);
        gClink.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

        thud.connect(gThud);
        gThud.connect(diceAudioCtx.destination);
        clink.connect(gClink);
        gClink.connect(diceAudioCtx.destination);

        thud.start(now);
        clink.start(now);
        thud.stop(now + 0.085);
        clink.stop(now + 0.065);
      } else if (kind === "land") {
        // Crystalline teal-dragon resonance lock-in chime
        const osc = diceAudioCtx.createOscillator();
        const gain = diceAudioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880.0, now + 0.06);
        gain.gain.setValueAtTime(0.11 * sfxMult, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(diceAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.23);
      }
    } catch (e) {}
  }

  function buildCageFaceSvg(num) {
    // Hollow 100x100 SVG frame:
    // - Open transparent interior (x=15..85, y=15..85) so map & inner dragon show straight through
    // - 4 dragon-scale bars filled with teal-patina recesses & silver scale highlights
    // - 4 heavy brushed-pewter corner caps (22x22) with beveled highlights
    // - Sculpted brushed-silver numeral (1-6) anchored into the lower cage bar with cyan-patina 3D extrusion
    const underline6 = num === 6
      ? `<rect x="36" y="79" width="28" height="4.2" rx="1.5" fill="url(#dcPewter)" stroke="#083344" stroke-width="1.2"/>`
      : "";
    return `
      <svg class="die-cage-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="dcPewter" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f8fafc"/>
            <stop offset="35%" stop-color="#cbd5e1"/>
            <stop offset="72%" stop-color="#94a3b8"/>
            <stop offset="100%" stop-color="#475569"/>
          </linearGradient>
          <linearGradient id="dcNumeral" x1="0%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="45%" stop-color="#e2e8f0"/>
            <stop offset="85%" stop-color="#94a3b8"/>
            <stop offset="100%" stop-color="#64748b"/>
          </linearGradient>
          <pattern id="dcScaleH" width="10" height="8" patternUnits="userSpaceOnUse">
            <rect width="10" height="8" fill="#0d9488"/>
            <path d="M0,0 L10,0 L10,8 L0,8 Z" fill="#0f766e"/>
            <ellipse cx="5" cy="3.2" rx="3.9" ry="2.5" fill="#cbd5e1" stroke="#042f2e" stroke-width="0.9"/>
            <ellipse cx="0" cy="7.2" rx="3.7" ry="2.3" fill="#94a3b8" stroke="#042f2e" stroke-width="0.8"/>
            <ellipse cx="10" cy="7.2" rx="3.7" ry="2.3" fill="#94a3b8" stroke="#042f2e" stroke-width="0.8"/>
            <circle cx="5" cy="2.6" r="1.1" fill="#f8fafc" opacity="0.75"/>
          </pattern>
          <pattern id="dcScaleV" width="8" height="10" patternUnits="userSpaceOnUse">
            <rect width="8" height="10" fill="#0d9488"/>
            <ellipse cx="3.2" cy="5" rx="2.5" ry="3.9" fill="#cbd5e1" stroke="#042f2e" stroke-width="0.9"/>
            <ellipse cx="7.2" cy="0" rx="2.3" ry="3.7" fill="#94a3b8" stroke="#042f2e" stroke-width="0.8"/>
            <ellipse cx="7.2" cy="10" rx="2.3" ry="3.7" fill="#94a3b8" stroke="#042f2e" stroke-width="0.8"/>
            <circle cx="2.6" cy="5" r="1.1" fill="#f8fafc" opacity="0.75"/>
          </pattern>
        </defs>

        <!-- 4 Dragon-Scale Cage Bars (Top, Bottom, Left, Right — center 16..84 is 100% open/hollow!) -->
        <rect x="16" y="3" width="68" height="13" fill="url(#dcScaleH)" stroke="#083344" stroke-width="1.5"/>
        <rect x="16" y="84" width="68" height="13" fill="url(#dcScaleH)" stroke="#083344" stroke-width="1.5"/>
        <rect x="3" y="16" width="13" height="68" fill="url(#dcScaleV)" stroke="#083344" stroke-width="1.5"/>
        <rect x="84" y="16" width="13" height="68" fill="url(#dcScaleV)" stroke="#083344" stroke-width="1.5"/>

        <!-- Cyan Verdigris Inner Rim Highlights -->
        <rect x="16" y="15.5" width="68" height="1.3" fill="#2dd4bf" opacity="0.85"/>
        <rect x="16" y="83.2" width="68" height="1.3" fill="#2dd4bf" opacity="0.85"/>
        <rect x="15.5" y="16" width="1.3" height="68" fill="#2dd4bf" opacity="0.85"/>
        <rect x="83.2" y="16" width="1.3" height="68" fill="#2dd4bf" opacity="0.85"/>

        <!-- 4 Heavy Brushed-Pewter Corner Blocks -->
        <g stroke="#1e293b" stroke-width="1.5">
          <rect x="1.5" y="1.5" width="19" height="19" rx="4.5" fill="url(#dcPewter)"/>
          <rect x="79.5" y="1.5" width="19" height="19" rx="4.5" fill="url(#dcPewter)"/>
          <rect x="1.5" y="79.5" width="19" height="19" rx="4.5" fill="url(#dcPewter)"/>
          <rect x="79.5" y="79.5" width="19" height="19" rx="4.5" fill="url(#dcPewter)"/>
        </g>
        <!-- Corner Bevel Sheen -->
        <g fill="none" stroke="#ffffff" stroke-width="1.1" opacity="0.7">
          <path d="M4,17 L4,4 L17,4"/>
          <path d="M82,17 L82,4 L95,4"/>
          <path d="M4,95 L4,82 L17,82"/>
          <path d="M82,95 L82,82 L95,82"/>
        </g>

        <!-- Supporting Metal Strut Anchoring Numeral to Lower Cage Bar -->
        <rect x="42" y="75" width="16" height="10" rx="2" fill="#0f766e" stroke="#042f2e" stroke-width="1"/>

        <!-- Sculpted 3D Pewter & Cyan-Patina Cutout Numeral (extruded teal back + brushed silver front) -->
        <text x="51.6" y="75.8" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="900" font-size="52" fill="#0d9488" stroke="#042f2e" stroke-width="3.2" paint-order="stroke">${num}</text>
        <text x="50" y="74" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="900" font-size="52" fill="url(#dcNumeral)" stroke="#1e293b" stroke-width="1.8" paint-order="stroke">${num}</text>
        ${underline6}
      </svg>
    `;
  }

  function buildInnerDragonSvg() {
    // Coiled WingedPewter & Cyan-Verdigris Dragon Figurine suspended inside the hollow cage
    return `
      <svg class="die-dragon-svg" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
        <!-- Spread Dragon Wings (Dark Gunmetal Frame + Glowing Turquoise Wing Membranes) -->
        <path d="M38,38 L10,16 C8,28 11,40 16,50 C22,44 30,43 37,45 Z" fill="#14b8a6" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M42,38 L70,16 C72,28 69,40 64,50 C58,44 50,43 43,45 Z" fill="#0d9488" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
        <!-- Wing Bone Ribs -->
        <path d="M36,38 L15,28 M36,40 L19,39 M44,38 L65,28 M44,40 L61,39" stroke="#cbd5e1" stroke-width="1.5" stroke-linecap="round"/>
        <!-- Coiled Scaled Body, Tail & Crested Dragon Head -->
        <path d="M24,62 C18,56 22,47 33,46 C42,45 45,37 41,30 C37,24 31,24 28,20 L35,13 L43,16 L49,11 L48,19 C54,24 55,34 49,43 C44,50 48,57 58,56 C54,64 36,68 24,62 Z" fill="#334155" stroke="#cbd5e1" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Glowing Cyan Scale Belly & Eye -->
        <path d="M34,48 C41,47 45,40 43,32" fill="none" stroke="#2dd4bf" stroke-width="2.4" stroke-dasharray="2.5 2" stroke-linecap="round"/>
        <circle cx="38" cy="18" r="1.8" fill="#5eead4"/>
      </svg>
    `;
  }

  function populateDragonCageCube(cubeEl) {
    if (!cubeEl || cubeEl._dragonCageBuilt) return;
    cubeEl._dragonCageBuilt = true;
    const dragonSvg = buildInnerDragonSvg();
    const facesHtml = [1, 2, 3, 4, 5, 6]
      .map(n => `<div class="die-face face-${n}">${buildCageFaceSvg(n)}</div>`)
      .join("");
    const coreHtml = `
      <div class="die-dragon-plane plane-a">${dragonSvg}</div>
      <div class="die-dragon-plane plane-b">${dragonSvg}</div>
      <div class="die-dragon-plane plane-c">${dragonSvg}</div>
    `;
    cubeEl.innerHTML = coreHtml + facesHtml;
  }

  function ensureTabletopDiceDom() {
    let layer = document.getElementById("tabletop-dice-layer");
    if (!layer) {
      const uiBoard = document.getElementById("ui-board") || document.getElementById("game-shell") || document.body;
      layer = document.createElement("div");
      layer.id = "tabletop-dice-layer";
      layer.className = "tabletop-dice-layer hidden";
      layer.innerHTML = `
        <div id="tabletop-cup-wrap" class="tabletop-cup-wrap">
          <div class="tabletop-cup-shadow"></div>
          <div class="tabletop-cup-body">
            <div class="tabletop-cup-band"></div>
            <div class="tabletop-cup-rim"></div>
          </div>
        </div>
        <div id="tabletop-die-shadow" class="tabletop-die-shadow">
          <div class="die-shadow-ambient"></div>
          <div class="die-shadow-core"></div>
        </div>
        <div id="tabletop-die-mover" class="tabletop-die-mover">
          <div id="tabletop-die-cube" class="tabletop-die-cube"></div>
        </div>
        <div id="tabletop-roll-badge" class="tabletop-roll-badge hidden"></div>
      `;
      uiBoard.appendChild(layer);
    }

    const dieShadow = document.getElementById("tabletop-die-shadow");
    if (dieShadow && !dieShadow.querySelector(".die-shadow-core")) {
      dieShadow.innerHTML = `<div class="die-shadow-ambient"></div><div class="die-shadow-core"></div>`;
    }

    const dieCube = document.getElementById("tabletop-die-cube");
    populateDragonCageCube(dieCube);

    return {
      layer,
      cupWrap: document.getElementById("tabletop-cup-wrap"),
      dieShadow,
      shadowCore: dieShadow ? dieShadow.querySelector(".die-shadow-core") : null,
      dieMover: document.getElementById("tabletop-die-mover"),
      dieCube,
      rollBadge: document.getElementById("tabletop-roll-badge")
    };
  }

  // Exact face-up (+Z toward player) cube Euler targets matching .face-1..6 CSS transforms
  const DIE_FACE_ROTATIONS = {
    1: { rx: 0,   ry: 0 },
    2: { rx: 90,  ry: 0 },
    3: { rx: 0,   ry: -90 },
    4: { rx: 0,   ry: 90 },
    5: { rx: -90, ry: 0 },
    6: { rx: 0,   ry: 180 }
  };

  function playTabletopDiceAnimation(baseRoll, finalRoll, modNotes, onComplete) {
    const { layer, cupWrap, dieShadow, shadowCore, dieMover, dieCube, rollBadge } = ensureTabletopDiceDom();
    if (!layer || !cupWrap || !dieMover || !dieCube) {
      if (typeof onComplete === "function") onComplete();
      return;
    }

    layer.classList.remove("hidden");
    layer.style.display = "block";
    dieCube.classList.remove("landed-glow");
    if (rollBadge) {
      rollBadge.classList.remove("show");
      rollBadge.classList.add("hidden");
    }

    // Randomize left-to-right or right-to-left tabletop toss so every roll feels organic
    const dir = Math.random() < 0.5 ? 1 : -1;
    const cupStartX = -108 * dir;
    const cupStartY = 80;
    const landX = (34 + Math.random() * 26) * dir;
    const landY = -34 + (Math.random() * 24 - 12);

    const faceRot = DIE_FACE_ROTATIONS[baseRoll] || DIE_FACE_ROTATIONS[1];
    const startRx = (Math.random() * 360) | 0;
    const startRy = (Math.random() * 360) | 0;
    const endRx = faceRot.rx + 720; // 2 full forward tumbles onto exact face
    const endRy = faceRot.ry + (dir > 0 ? 720 : -720); // 2 full lateral tumbles onto exact face
    const startRz = -42 * dir;
    const endRz = (Math.random() * 22 - 11); // natural slight tabletop yaw angle when settled

    const SHAKE_END = 520;
    const POUR_END = 720;
    const ROLL_START = 560;
    const ROLL_END = 1440;
    const HOLD_END = 1940;

    let animDone = false;
    let rafId = null;
    let lastRattleStep = -1;
    let bounceFlags = [false, false, false];
    let landedSfxPlayed = false;
    const t0 = performance.now();

    const finishAnim = () => {
      if (animDone) return;
      animDone = true;
      if (rafId) cancelAnimationFrame(rafId);
      layer.onclick = null;
      layer.classList.add("hidden");
      layer.style.display = "none";
      dieCube.classList.remove("landed-glow");
      if (rollBadge) {
        rollBadge.classList.remove("show");
        rollBadge.classList.add("hidden");
      }
      if (typeof onComplete === "function") onComplete();
    };

    layer.onclick = () => {
      if (performance.now() - t0 > 260) {
        finishAnim();
      }
    };

    dieMover.style.opacity = "0";
    if (dieShadow) dieShadow.style.opacity = "0";
    cupWrap.style.opacity = "1";

    function tick(now) {
      if (animDone) return;
      const elapsed = now - t0;

      // 1. CUP SHAKE & POUR PHASE
      if (elapsed <= SHAKE_END) {
        const p = elapsed / SHAKE_END;
        const enterEase = Math.min(1, p / 0.22);
        const shakeWave = Math.sin(p * Math.PI * 7.5);
        const vertWave = Math.cos(p * Math.PI * 15);
        const cx = cupStartX + shakeWave * 22 * dir;
        const cy = cupStartY + (1 - enterEase) * 70 + vertWave * 9;
        const rot = shakeWave * 19;

        cupWrap.style.opacity = String(enterEase);
        cupWrap.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;

        const rattleIdx = Math.floor(p * 7);
        if (rattleIdx !== lastRattleStep) {
          lastRattleStep = rattleIdx;
          playTabletopDiceSfx("rattle", 0.78 + 0.22 * Math.random());
        }
      } else if (elapsed <= POUR_END + 220) {
        const p = Math.min(1, (elapsed - SHAKE_END) / (POUR_END - SHAKE_END));
        const retreat = Math.max(0, (elapsed - POUR_END) / 220);
        const tipAngle = dir * (p * 108);
        const cx = cupStartX + dir * (p * 26 - retreat * 68);
        const cy = cupStartY - p * 34 + retreat * 28;
        cupWrap.style.opacity = String(Math.max(0, 1 - retreat));
        cupWrap.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) rotate(${tipAngle.toFixed(1)}deg)`;
      } else {
        cupWrap.style.opacity = "0";
      }

      // 2. HOLLOW DRAGON-CAGE DIE DROP, BOUNCE, GROUND SHADOW & ROLL
      if (elapsed >= ROLL_START) {
        const rp = Math.min(1, (elapsed - ROLL_START) / (ROLL_END - ROLL_START));
        const easeOut = 1 - Math.pow(1 - rp, 2.6);
        const mouthX = cupStartX + dir * 44;
        const mouthY = cupStartY - 26;

        const groundX = mouthX + (landX - mouthX) * easeOut;
        const groundY = mouthY + (landY - mouthY) * easeOut;

        // 3 decaying physical bounces above the board surface
        let heightAboveBoard = 0;
        if (rp < 0.36) {
          const bp = rp / 0.36;
          heightAboveBoard = 56 * (1 - bp * bp);
        } else if (rp < 0.66) {
          if (!bounceFlags[0]) {
            bounceFlags[0] = true;
            playTabletopDiceSfx("bounce", 1.0);
          }
          const bp = (rp - 0.36) / 0.30;
          heightAboveBoard = Math.sin(bp * Math.PI) * 30;
        } else if (rp < 0.86) {
          if (!bounceFlags[1]) {
            bounceFlags[1] = true;
            playTabletopDiceSfx("bounce", 0.62);
          }
          const bp = (rp - 0.66) / 0.20;
          heightAboveBoard = Math.sin(bp * Math.PI) * 12;
        } else if (rp < 0.97) {
          if (!bounceFlags[2]) {
            bounceFlags[2] = true;
            playTabletopDiceSfx("bounce", 0.35);
          }
          const bp = (rp - 0.86) / 0.11;
          heightAboveBoard = Math.sin(bp * Math.PI) * 4;
        } else {
          heightAboveBoard = 0;
        }

        const spinEase = 1 - Math.pow(1 - rp, 2.85);
        const curRx = startRx + (endRx - startRx) * spinEase;
        const curRy = startRy + (endRy - startRy) * spinEase;
        const curRz = startRz + (endRz - startRz) * spinEase;

        const airScale = 1 + (heightAboveBoard / 210);

        dieMover.style.opacity = "1";
        dieMover.style.transform = `translate3d(${groundX.toFixed(1)}px, ${(groundY - heightAboveBoard).toFixed(1)}px, 0) scale(${airScale.toFixed(3)})`;
        dieCube.style.transform = `rotateZ(${curRz.toFixed(1)}deg) rotateX(${curRx.toFixed(1)}deg) rotateY(${curRy.toFixed(1)}deg)`;

        // Directional Tabletop Shadow Beneath the Die:
        // - Tracks groundX/groundY on the board terrain
        // - Spreads wider/softer & shifts slightly down-right while airborne, then locks crisp & dark directly underneath on contact!
        if (dieShadow) {
          const lightOffsetX = 4 + heightAboveBoard * 0.18;
          const lightOffsetY = 26 + heightAboveBoard * 0.12;
          const ambientScale = 0.92 + (heightAboveBoard / 150);
          const shadowOpacity = Math.max(0.32, 0.94 - heightAboveBoard / 115);

          dieShadow.style.opacity = String(shadowOpacity.toFixed(2));
          dieShadow.style.transform = `translate3d(${(groundX + lightOffsetX).toFixed(1)}px, ${(groundY + lightOffsetY).toFixed(1)}px, 0) scale(${ambientScale.toFixed(2)})`;

          if (shadowCore) {
            const coreScale = Math.max(0.5, 1.0 - heightAboveBoard / 95);
            shadowCore.style.transform = `rotate(${curRz.toFixed(1)}deg) scale(${coreScale.toFixed(2)})`;
            shadowCore.style.opacity = String(Math.max(0.18, 0.95 - heightAboveBoard / 72).toFixed(2));
          }
        }

        // 3. SETTLED FACE-UP HIGHLIGHT & MODIFIER BADGE
        if (rp >= 1 && !landedSfxPlayed) {
          landedSfxPlayed = true;
          dieCube.classList.add("landed-glow");
          playTabletopDiceSfx("land", 1.0);

          if (rollBadge) {
            const label = modNotes
              ? `🎲 ${baseRoll} ${modNotes} → Move ${finalRoll}!`
              : `🎲 Rolled ${finalRoll}!`;
            rollBadge.textContent = label;
            rollBadge.style.left = `calc(50% + ${landX.toFixed(0)}px)`;
            rollBadge.style.top = `calc(50% + ${landY.toFixed(0)}px)`;
            rollBadge.classList.remove("hidden");
            requestAnimationFrame(() => rollBadge.classList.add("show"));
          }
        }
      }

      if (elapsed >= HOLD_END) {
        finishAnim();
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }

  function rollDice() {
    if (isMoving || diceRolling || waitingForBranchChoice) return;
    if (window.currentState && window.currentState !== "BOARD") return;

    cam.manualPan = false; // Auto-follow party when rolling
    diceRolling = true;
    setRollButtonEnabled(false);

    const mods = window.saveData && window.saveData.pendingModifiers;
    const baseRoll = (mods && Number(mods.forcedNextDiceRoll || 0) >= 1 && Number(mods.forcedNextDiceRoll || 0) <= 6)
      ? Number(mods.forcedNextDiceRoll)
      : (Math.floor(Math.random() * 6) + 1);
    if (mods && mods.forcedNextDiceRoll) {
      mods.forcedNextDiceRoll = 0;
    }

    let finalRoll = baseRoll;
    const modParts = [];
    if (mods) {
      if (mods.halfNextMove) {
        finalRoll = Math.max(1, Math.ceil(finalRoll / 2));
        mods.halfNextMove = false;
        modParts.push("÷2");
      }
      if (mods.nextMoveBonus) {
        const b = Number(mods.nextMoveBonus);
        finalRoll = Math.max(1, finalRoll + b);
        mods.nextMoveBonus = 0;
        modParts.push(b >= 0 ? `+${b}` : `${b}`);
      }
      if (mods.bonusMoveRollsRemaining > 0) {
        const b = Number(mods.bonusMoveRollMod || 0);
        finalRoll = Math.max(1, finalRoll + b);
        mods.bonusMoveRollsRemaining--;
        if (b !== 0) modParts.push(b > 0 ? `+${b}` : `${b}`);
      }
    }
    lastDiceRoll = finalRoll;
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();

    playTabletopDiceAnimation(baseRoll, finalRoll, modParts.join(" "), () => {
      diceRolling = false;
      beginStepMovement(finalRoll);
    });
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

  const BLACKSMITH_BARKS = {
    1: [
      { id: "b1_01", text: '"Elder Thornbark has fallen, I see. Lay your worn arms upon the anvil—mortal iron dulls quickly, so let us temper your steel in true starlight."' },
      { id: "b1_02", text: '"A worthy first victory, travelers. The Crystalline Caverns ahead bite deep with unnatural frost—step forward, and I shall forge celestial warmth into your armor."' }
    ],
    2: [
      { id: "b2_01", text: '"You shattered the Frostscale Wyrm without yielding an inch. Commit your gear to the astral flame before the Ashen Caldera tests its limits."' },
      { id: "b2_02", text: '"That wyrm\'s final roar echoed clear across the veil. Set your weapons down—it is time we etched caldera-worthy wards into every plate and blade."' }
    ],
    3: [
      { id: "b3_01", text: '"Hah! Even the Magma Colossus could not break my handiwork. Offer up your Ruby spoils, and watch mortal plate awaken into mythic armament."' },
      { id: "b3_02", text: '"Cinder and ash cling heavy to your steel. Lay it across the runes—we forge sky-bound tempers fit for the Celestial Skylands."' }
    ],
    4: [
      { id: "b4_01", text: '"You brought the Storm Sovereign to earth! Only the Void Citadel remains—let us temper every slot to its sovereign peak before you face Malakor."' },
      { id: "b4_02", text: '"Your armaments already hum with tempest lightning, champions. Grant me one strike of the star-hammer, and your steel will strike with the weight of a falling star."' }
    ],
    5: [
      { id: "b5_01", text: '"Malakor lies broken before you! Do not let those hard-won Rubies sit idle—bind them into the anvil now, and carry sovereign steel into the next cycle."' },
      { id: "b5_02", text: '"The singularity is silenced, the realms endure, and still you return to my forge. Step closer—let us seal one final astral blessing into your kit for the road ahead."' }
    ]
  };

  const blacksmithBarkCursors = { 1: -1, 2: -1, 3: -1, 4: -1, 5: -1 };

  function getNextBlacksmithBarkEntry(boardNum = 1) {
    const b = Math.min(5, Math.max(1, Number(boardNum || 1)));
    const pool = BLACKSMITH_BARKS[b] || BLACKSMITH_BARKS[1];
    if (blacksmithBarkCursors[b] < 0) {
      blacksmithBarkCursors[b] = Math.floor(Math.random() * pool.length);
    } else {
      blacksmithBarkCursors[b] = (blacksmithBarkCursors[b] + 1) % pool.length;
    }
    const entry = pool[blacksmithBarkCursors[b]];
    window.lastBlacksmithBark = entry.text;
    window.lastBlacksmithBarkId = entry.id;
    return entry;
  }

  function getNextPeddlerBark() {
    peddlerBarkCursor = (peddlerBarkCursor + 1) % PEDDLER_RIFT_BARKS.length;
    return PEDDLER_RIFT_BARKS[peddlerBarkCursor];
  }

  window.getNextBarnabyBark = getNextBarnabyBark;
  window.getNextBlacksmithBarkEntry = getNextBlacksmithBarkEntry;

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
    } else if (cutinKey === "BLACKSMITH") {
      candidates = [
        `assets/videos/blacksmith_b${bNum}.mp4`,
        `assets/vfx/blacksmith_b${bNum}.mp4`,
        "assets/videos/blacksmith_cutin.mp4"
      ];
    } else if (cutinKey === "BOARD_DISSOLVE") {
      candidates = [
        `assets/videos/board_dissolve_b${bNum}.mp4`,
        `assets/vfx/board_dissolve_b${bNum}.mp4`
      ];
    }
    const hasNpcFallback = Boolean(cfg && Array.isArray(cfg.npcPortraits) && cfg.npcPortraits.length > 0);

    const cutinToken = (cutinKey === "SHOP" || cutinKey === "BLACKSMITH" || cutinKey === "BOARD_DISSOLVE")
      ? `TILE_${cutinKey}_B${bNum}`
      : `TILE_${cutinKey}`;
    if (typeof window.shouldSkipSeenCutin === "function" && window.shouldSkipSeenCutin(cutinToken)) {
      if (typeof onFinished === "function") onFinished();
      return;
    }

    if (!cfg || (candidates.length === 0 && !hasNpcFallback) || !overlay || !video) {
      if (typeof onFinished === "function") onFinished();
      return;
    }
    if (typeof window.markCutinSeen === "function") window.markCutinSeen(cutinToken);

    const { npcStage, npcImg, dlgCard, speakerEl, barkEl } = ensureCutinSubElements(overlay);

    // Determine rotating dialogue bark for Barnaby (SHOP), Mysterious Peddler (PEDDLER), or Astral Blacksmith (BLACKSMITH)
    let barkLine = "";
    let barkVoiceAudio = null;
    if (cutinKey === "SHOP") {
      barkLine = getNextBarnabyBark(bNum);
    } else if (cutinKey === "PEDDLER") {
      barkLine = getNextPeddlerBark();
    } else if (cutinKey === "BLACKSMITH") {
      const bsEntry = getNextBlacksmithBarkEntry(bNum);
      barkLine = bsEntry.text;
      const mGainVoice = typeof window.getMusicVolumeGain === "function" ? window.getMusicVolumeGain() : 1;
      if (!(window.saveData && window.saveData.audioMuted) && mGainVoice > 0) {
        try {
          const voiceCandidates = [
            `assets/audio/blacksmith_${bsEntry.id}.mp3`,
            `assets/audio/vo_blacksmith_${bsEntry.id}.mp3`,
            `assets/videos/blacksmith_${bsEntry.id}.mp3`
          ];
          let vIdx = 0;
          barkVoiceAudio = new Audio();
          barkVoiceAudio.volume = mGainVoice;
          const tryVoice = () => {
            if (!barkVoiceAudio || vIdx >= voiceCandidates.length) return;
            barkVoiceAudio.src = voiceCandidates[vIdx++];
            barkVoiceAudio.play().catch(() => {});
          };
          barkVoiceAudio.onerror = tryVoice;
          tryVoice();
        } catch (e) {
          barkVoiceAudio = null;
        }
      }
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
      if (barkVoiceAudio) {
        try {
          barkVoiceAudio.onerror = null;
          barkVoiceAudio.pause();
          barkVoiceAudio.removeAttribute("src");
        } catch (e) {}
        barkVoiceAudio = null;
      }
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
      if (opts && opts.keepOverlayOpen) {
        video.style.opacity = "0";
        setTimeout(() => {
          video.style.opacity = "1";
          if (typeof onFinished === "function") onFinished();
        }, 120);
        return;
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
            `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" rx="24" fill="#0f172a" stroke="#fbbf24" stroke-width="6"/><text x="100" y="118" font-size="78" text-anchor="middle">${cutinKey === "BLACKSMITH" ? "🔨" : "🛒"}</text></svg>`
          );
        }
      };
      npcImg.src = pList[0];

      // Hold Barnaby's animated cut-in & rotating bark on screen for 2.5s (or until tapped)
      fallbackTimer = setTimeout(() => { if (typeof handleSkipOrEnd === 'function') handleSkipOrEnd(); else cleanupAndFinish(); }, 2500);
    };

    const tryPlayCandidate = () => {
      if (finished) return;
      if (srcIdx >= candidates.length) {
        showAnimatedNpcCutinFallback();
        return;
      }
      const nextSrc = candidates[srcIdx++];
      const mGain = typeof window.getMusicVolumeGain === "function" ? window.getMusicVolumeGain() : 1;
      const shouldMute = Boolean((window.saveData && window.saveData.audioMuted) || mGain <= 0);
      video.volume = mGain;
      video.muted = shouldMute;
      video.defaultMuted = shouldMute;
      video.playsInline = true;
      if (shouldMute) {
        video.setAttribute("muted", "");
      } else {
        video.removeAttribute("muted");
      }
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
          if (!shouldMute && !video.muted && (err && (err.name === "NotAllowedError" || err.name === "NotSupportedError"))) {
            video.muted = true;
            video.defaultMuted = true;
            video.play().catch(() => {});
            return;
          }
          tryPlayCandidate();
        });
      }
    };

    if (label) label.textContent = cfg.label || "";
    video.style.transition = "opacity 0.22s ease";
    video.style.opacity = "1";
    overlay.style.transition = "opacity 0.35s ease";
    overlay.classList.remove("hidden");
    overlay.style.display = "flex";
    overlay.style.opacity = "1";

    const fadeCtrl = typeof window.attachUnifiedCutinFade === "function"
      ? window.attachUnifiedCutinFade({
          overlay,
          video,
          extraAudioGetter: () => barkVoiceAudio,
          keepOverlayOpen: Boolean(opts && opts.keepOverlayOpen),
          onComplete: cleanupAndFinish
        })
      : null;

    const handleSkipOrEnd = () => {
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (fadeCtrl) fadeCtrl.triggerFadeOut();
      else cleanupAndFinish();
    };

    video.onended = () => {
      if (fadeCtrl && !fadeCtrl.isFading()) fadeCtrl.triggerFadeOut();
      else if (!fadeCtrl) cleanupAndFinish();
    };
    video.onerror = tryPlayCandidate;
    overlay.onclick = handleSkipOrEnd;
    if (skipBtn) skipBtn.onclick = handleSkipOrEnd;

    tryPlayCandidate();
  }

  function triggerBoard5MalakorVictoryChain(onDone) {
    playTileCutin("BOSS_B5_VICTORY", () => {
      playTileCutin("BOARD_DISSOLVE", () => {
        if (typeof onDone === "function") onDone();
      }, { boardIndex: 5 });
    }, { boardIndex: 5, keepOverlayOpen: true });
  }

  function handleBossRealmVictory(boardNum, onComplete) {
    const bNum = Math.min(BOARD_COUNT, Math.max(1, Number(boardNum || currentBoardId || 1)));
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
          window.saveData.seenCutins = {};
        }
        if (typeof window.syncSettingsUi === "function") window.syncSettingsUi();
        if (typeof window.showToast === "function") {
          window.showToast("👑 Malakor Vanquished! T13 Sovereign Relics & New World Tiers Awakened!");
        }
      }
      savePosition();
      if (typeof window.updateBoardHud === "function") window.updateBoardHud();
      setRollButtonEnabled(true);
      if (typeof onComplete === "function") onComplete();
    };

    const visitAstralBlacksmith = () => {
      playTileCutin("BLACKSMITH", () => {
        if (typeof window.openBlacksmithModal === "function") {
          window.openBlacksmithModal({
            boardIndex: bNum,
            keepCutinBark: true,
            onClose: advanceRealm
          });
        } else {
          advanceRealm();
        }
      }, { boardIndex: bNum });
    };

    const playRealmDissolve = () => {
      playTileCutin("BOARD_DISSOLVE", visitAstralBlacksmith, {
        boardIndex: bNum,
        keepOverlayOpen: true
      });
    };

    playTileCutin(victoryCutinKey, playRealmDissolve, {
      boardIndex: bNum,
      keepOverlayOpen: true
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
              handleBossRealmVictory(bNum, finishTurn);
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

    // START or NORMAL/SAFE/EMPTY tile — Story difficulty heals +25% Max HP/MP on Safe Tiles
    if ((tType === "SAFE" || tType === "NORMAL") && window.saveData && Array.isArray(window.saveData.party)) {
      const diff = typeof window.getActiveDifficulty === "function" ? window.getActiveDifficulty(window.saveData) : null;
      if (diff && diff.difficulty_id === "diff_story") {
        window.saveData.party.forEach(h => {
          if ((h.hp || 0) > 0) {
            h.hp = Math.min(h.maxHp, h.hp + Math.max(1, Math.round((h.maxHp || 100) * 0.25)));
            h.mp = Math.min(h.maxMp, (h.mp || 0) + Math.max(1, Math.round((h.maxMp || 40) * 0.25)));
          }
        });
        if (typeof window.writeLocalSave === "function") window.writeLocalSave(window.saveData);
        if (typeof window.updateBoardHud === "function") window.updateBoardHud();
        if (typeof window.showToast === "function") window.showToast("🌿 Safe Tile (Story): Party recovered +25% HP & MP!");
      }
    }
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
    handleBossRealmVictory,
    getState: () => ({ currentBoardId, currentTileId, isMoving, waitingForBranchChoice, lastDiceRoll })
  };
})();

window.BoardEngine = BoardEngine;
