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
 let isBuildingBoard = false;
 let buildStartTime = 0;
 const BUILD_DURATION_MS = 2100;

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

 const CUTIN_CONFIG = {
 BATTLE: { srcs: ["assets/vfx/tile_animation_battle.mp4", "assets/videos/battle_cutin.mp4"], label: "BATTLE!" },
 ELITE: { srcs: ["assets/vfx/tile_animation_elite.mp4", "assets/videos/elite_cutin.mp4"], label: "ELITE FOE!" },
 MINIBOSS: { srcs: ["assets/vfx/tile_animation_elite.mp4", "assets/videos/elite_cutin.mp4"], label: "ELITE FOE!" },
 CHEST: { srcs: ["assets/vfx/tile_animation_chest.mp4"], label: "TREASURE CHEST!" },
 MIMIC_PRY: { srcs: ["assets/videos/mimic_pry.mp4"], label: "MIMIC PRIED OPEN!" },
 MIMIC_FIGHT: { srcs: ["assets/videos/mimic_fight.mp4"], label: "IT'S A MIMIC!" },
 REST: { srcs: ["assets/vfx/tile_animation_rest.mp4"], label: "CAMPFIRE REST" },
 EVENT: { srcs: ["assets/vfx/tile_animation_event.mp4"], label: "ASTRAL EVENT!" },
 SHOP: {
 srcs: ["assets/vfx/tile_animation_shop_b1.mp4"],
 npcPortraits: ["assets/npcs/npc_01_wandering_peddler.png", "assets/npcs/barnaby.png", "assets/ui/npc_01_wandering_peddler.png"],
 speaker: "BARNABY THE WANDERING PEDDLER",
 label: "BARNABY'S EMPORIUM"
 },
 PEDDLER: {
 srcs: ["assets/videos/peddler_cutin.mp4"],
 npcPortraits: ["assets/npcs/npc_10_rift_walker.png", "assets/npcs/npc_01_wandering_peddler.png"],
 speaker: "THE MYSTERIOUS PEDDLER",
 label: "MYSTERIOUS PEDDLER"
 },
 BLACKSMITH: {
 srcs: ["assets/videos/blacksmith_b1.mp4"],
 npcPortraits: ["assets/npcs/npc_02_spectral_blacksmith.png", "assets/npcs/astral_blacksmith.png", "assets/npcs/blacksmith.png", "assets/events/bless_08.png", "assets/events/wild_08.png"],
 speaker: "THE ASTRAL BLACKSMITH",
 label: "ASTRAL FORGE"
 },
 WAYGATE_INTRO: { srcs: ["assets/videos/waygate_intro.mp4"], label: "WAYGATE AWAKENING..." },
 WAYGATE_B1_TO_B2: { srcs: ["assets/videos/waygate_b1_to_b2.mp4", "assets/vfx/waygate_b1_to_b2.mp4"], label: "ASCENDING TO THE CRYSTALLINE CAVERNS..." },
 WAYGATE_B2_TO_B3: { srcs: ["assets/videos/waygate_b2_to_b3.mp4", "assets/vfx/waygate_b2_to_b3.mp4"], label: "ASCENDING TO THE ASHEN CALDERA..." },
 WAYGATE_B3_TO_B4: {
  srcs: [
   "assets/videos/waygate_b3_to_b4.mp4",
   "assets/videos/waygate_b3_to_b4.MP4",
   "assets/vfx/waygate_b3_to_b4.mp4",
   "assets/videos/waygate_3_to_4.mp4",
   "assets/videos/waygate_b3_b4.mp4"
  ],
  label: "ASCENDING TO THE CELESTIAL SKYLANDS..."
 },
 WAYGATE_B4_TO_B5: { srcs: ["assets/videos/waygate_b4_to_b5.mp4", "assets/vfx/waygate_b4_to_b5.mp4"], label: "ASCENDING TO THE VOID CITADEL..." },
 BOARD_DISSOLVE: { srcs: ["assets/videos/board_dissolve_b1.mp4"], label: "REALM UNRAVELING..." },
 BOSS: { srcs: ["assets/vfx/tile_animation_boss.mp4", "assets/videos/boss_cutin.mp4"], label: "BOSS ENCOUNTER!" },
 BOSS_B1: { srcs: ["assets/videos/boss_b1_treant_intro.mp4", "assets/videos/boss_b1_100.mp4"], label: "ELDER THORNBARK!" },
 BOSS_B1_VICTORY: { srcs: ["assets/videos/boss_b1_victory.mp4"], label: "REALM CLEARED!" },
 BOSS_B2: { srcs: ["assets/videos/boss_b2_wyrm_intro.mp4", "assets/videos/boss_b2_100.mp4"], label: "FROSTSCALE WYRM!" },
 BOSS_B2_VICTORY: { srcs: ["assets/videos/boss_b2_victory.mp4"], label: "REALM CLEARED!" },
 BOSS_B3: { srcs: ["assets/videos/boss_b3_magma_intro.mp4", "assets/videos/boss_b3_100.mp4"], label: "MAGMA CORE COLOSSUS!" },
 BOSS_B3_VICTORY: { srcs: ["assets/videos/boss_b3_victory.mp4"], label: "REALM CLEARED!" },
 BOSS_B4: { srcs: ["assets/videos/boss_b4_gryphon_intro.mp4", "assets/videos/boss_b4_100.mp4"], label: "STORM SOVEREIGN GRYPHON!" },
 BOSS_B4_VICTORY: { srcs: ["assets/videos/boss_b4_victory.mp4"], label: "REALM CLEARED!" },
 BOSS_B5: { srcs: ["assets/videos/boss_b5_malakor_p1_intro.mp4", "assets/videos/boss_b5_malakor.mp4"], label: "MALAKOR AWAKENS!" },
 BOSS_B5_P2: { srcs: ["assets/videos/boss_b5_malakor_p2.mp4", "assets/videos/boss_b5_malakor_p2_intro.mp4"], label: "MALAKOR — PHASE II!" },
 BOSS_B5_VICTORY: { srcs: ["assets/videos/boss_b5_victory.mp4", "assets/videos/boss_b5_malakor_victory.mp4"], label: "MALAKOR VANQUISHED!" }
 };

 function getBoardsMap() {
 if (typeof BOARDS_DATA !== "undefined") return BOARDS_DATA;
 return window.BOARDS_DATA || {};
 }

 let _tileMapCacheBoard = null;
 let _tileMapCache = new Map();
 let _cachedCanvasMetrics = { w: 540, h: 960, dpr: 2, ts: 0 };

 if (typeof window !== "undefined") {
  window.addEventListener("resize", () => { _cachedCanvasMetrics.ts = 0; }, { passive: true });
  window.addEventListener("orientationchange", () => { _cachedCanvasMetrics.ts = 0; }, { passive: true });
 }

 function getCurrentBoardData() {
 const map = getBoardsMap();
 return map[currentBoardId] || map[String(currentBoardId)] || { boardId: currentBoardId, totalTiles: 100, tiles: [] };
 }

 function getTileById(boardData, id) {
 if (!boardData || !Array.isArray(boardData.tiles)) return null;
 if (_tileMapCacheBoard !== boardData) {
  _tileMapCacheBoard = boardData;
  _tileMapCache = new Map();
  boardData.tiles.forEach(t => { _tileMapCache.set(Number(t.id), t); });
 }
 return _tileMapCache.get(Number(id)) || null;
 }

 function getTilePixelPos(tile, bw, bh) {
 if (!tile) return { x: bw * 0.5, y: bh * 0.5 };
 const rx = Number(tile.x ?? 0.5);
 const ry = Number(tile.y ?? 0.5);
 return { x: rx <= 1.5 ? rx * bw : rx, y: ry <= 1.5 ? ry * bh : ry };
 }

 function getBoardDimensions(boardData) {
 const bgImg = boardImages[currentBoardId];
 if (bgImg && bgImg._loaded && bgImg.naturalWidth && bgImg.naturalHeight) {
 return { bw: bgImg.naturalWidth, bh: bgImg.naturalHeight };
 }
 return { bw: Number((boardData && boardData.width) || 1080), bh: Number((boardData && boardData.height) || 3840) };
 }

 function loadImageWithFallbacks(candidates, onLoaded) {
 const img = new Image();
 let idx = 0;
 const tryNext = () => { if (idx >= candidates.length) return; img.src = candidates[idx++]; };
 img.onload = () => { img._loaded = true; if (typeof onLoaded === "function") onLoaded(img); };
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
 ], () => { cam.initialized = false; });
 }
 }
 const uniqueMedallions = Array.from(new Set(Object.values(MEDALLION_MAP)));
 uniqueMedallions.forEach(fname => {
 if (!tileMedallions[fname]) {
 tileMedallions[fname] = loadImageWithFallbacks([`assets/tiles/${fname}`, `assets/boards/${fname}`, `assets/ui/${fname}`]);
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

 function getFullMapZoomFactor() {
 const canvas = document.getElementById("stage");
 const rect = canvas ? canvas.getBoundingClientRect() : null;
 const vw = Math.max(320, Math.round((rect && rect.width) || 540));
 const vh = Math.max(480, Math.round((rect && rect.height) || 960));
 const boardData = getCurrentBoardData();
 const { bw, bh } = getBoardDimensions(boardData);
 const widthFit = vw / Math.max(1, bw);
 const fullFit = Math.min(vw / Math.max(1, bw), vh / Math.max(1, bh));
 return Math.min(1.0, Math.max(0.15, +(fullFit / Math.max(0.0001, widthFit)).toFixed(4)));
 }

 function zoomToFullMap() {
 const boardData = getCurrentBoardData();
 const { bw, bh } = getBoardDimensions(boardData);
 cam.targetZoom = getFullMapZoomFactor();
 cam.manualPan = true;
 cam.x = bw * 0.5;
 cam.y = bh * 0.5;
 }

 function bindCameraButtons() {
 const btnIn = document.getElementById("btn-zoom-in");
 const btnOut = document.getElementById("btn-zoom-out");
 const btnFull = document.getElementById("btn-zoom-full");
 const btnRecenter = document.getElementById("btn-recenter");
 if (btnIn && !btnIn._bound) {
 btnIn._bound = true;
 btnIn.addEventListener("click", () => { cam.targetZoom = Math.min(4.5, +(cam.targetZoom + 0.4).toFixed(2)); });
 }
 if (btnOut && !btnOut._bound) {
 btnOut._bound = true;
 btnOut.addEventListener("click", () => { cam.targetZoom = Math.max(getFullMapZoomFactor(), +(cam.targetZoom - 0.4).toFixed(2)); });
 }
 if (btnFull && !btnFull._bound) {
 btnFull._bound = true;
 btnFull.addEventListener("click", zoomToFullMap);
 }
 if (btnRecenter && !btnRecenter._bound) {
 btnRecenter._bound = true;
 btnRecenter.addEventListener("click", () => { cam.targetZoom = 3.5; cam.manualPan = false; cam.initialized = false; });
 }
 }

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
 return { vw: Math.max(1, rect.width || 540), vh: Math.max(1, rect.height || 960), rect };
 }

 function screenToWorld(clientX, clientY) {
 const { vw, vh, rect } = getViewportDimensions();
 const sx = clientX - rect.left;
 const sy = clientY - rect.top;
 return { wx: (sx - vw / 2) / cam.zoom + lastClampedX, wy: (sy - vh / 2) / cam.zoom + lastClampedY, sx, sy };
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
 cam.targetZoom = Math.min(4.5, Math.max(getFullMapZoomFactor(), cam.targetZoom * ratio));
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
 cam.targetZoom = Math.min(4.5, Math.max(getFullMapZoomFactor(), +(cam.targetZoom + delta).toFixed(2)));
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
 if (typeof window.writeLocalSave === "function") window.writeLocalSave(window.saveData);
 }

 function switchBoard(delta) {
 if (isMoving || diceRolling || waitingForBranchChoice || isBuildingBoard) return;
 let next = currentBoardId + Number(delta || 0);
 if (next < 1) next = BOARD_COUNT;
 if (next > BOARD_COUNT) next = 1;
 currentBoardId = next;
 currentTileId = 1;
 cam.manualPan = false;
 cam.initialized = false;
 savePosition();
 if (typeof window.updateBoardHud === "function") window.updateBoardHud();
 if (window.AudioEngine) window.AudioEngine.playBoardBgm(currentBoardId);
 }

 function setBoard(targetId) {
 if (isMoving || diceRolling || waitingForBranchChoice || isBuildingBoard) return;
 const next = Math.min(BOARD_COUNT, Math.max(1, Number(targetId || 1)));
 if (next === currentBoardId) return;
 currentBoardId = next;
 currentTileId = 1;
 cam.manualPan = false;
 cam.initialized = false;
 savePosition();
 if (typeof window.updateBoardHud === "function") window.updateBoardHud();
 if (window.AudioEngine) window.AudioEngine.playBoardBgm(currentBoardId);
 }

 function setRollButtonEnabled(enabled) {
 const btn = document.getElementById("btn-roll-dice");
 if (btn) btn.disabled = !enabled;
 }

 let diceAudioCtx = null;
 function playTabletopDiceSfx(kind = "rattle", intensity = 1.0) {
 if (window.saveData && (window.saveData.audioMuted || window.saveData.sfxMuted)) return;
 const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
 if (sfxMult <= 0) return;
 intensity = intensity * sfxMult;
 try {
 const Ctx = window.AudioContext || window.webkitAudioContext;
 if (!Ctx) return;
 diceAudioCtx = (typeof window.getSharedAudioCtx === "function" ? window.getSharedAudioCtx() : null) || diceAudioCtx || new Ctx();
 if (diceAudioCtx.state === "suspended" || diceAudioCtx.state === "interrupted") diceAudioCtx.resume().catch(() => {});
 const now = diceAudioCtx.currentTime;

 if (kind === "rattle") {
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
 <rect x="16" y="3" width="68" height="13" fill="url(#dcScaleH)" stroke="#083344" stroke-width="1.5"/>
 <rect x="16" y="84" width="68" height="13" fill="url(#dcScaleH)" stroke="#083344" stroke-width="1.5"/>
 <rect x="3" y="16" width="13" height="68" fill="url(#dcScaleV)" stroke="#083344" stroke-width="1.5"/>
 <rect x="84" y="16" width="13" height="68" fill="url(#dcScaleV)" stroke="#083344" stroke-width="1.5"/>
 <rect x="16" y="15.5" width="68" height="1.3" fill="#2dd4bf" opacity="0.85"/>
 <rect x="16" y="83.2" width="68" height="1.3" fill="#2dd4bf" opacity="0.85"/>
 <rect x="15.5" y="16" width="1.3" height="68" fill="#2dd4bf" opacity="0.85"/>
 <rect x="83.2" y="16" width="1.3" height="68" fill="#2dd4bf" opacity="0.85"/>
 <g stroke="#1e293b" stroke-width="1.5">
 <rect x="1.5" y="1.5" width="19" height="19" rx="4.5" fill="url(#dcPewter)"/>
 <rect x="79.5" y="1.5" width="19" height="19" rx="4.5" fill="url(#dcPewter)"/>
 <rect x="1.5" y="79.5" width="19" height="19" rx="4.5" fill="url(#dcPewter)"/>
 <rect x="79.5" y="79.5" width="19" height="19" rx="4.5" fill="url(#dcPewter)"/>
 </g>
 <g fill="none" stroke="#ffffff" stroke-width="1.1" opacity="0.7">
 <path d="M4,17 L4,4 L17,4"/>
 <path d="M82,17 L82,4 L95,4"/>
 <path d="M4,95 L4,82 L17,82"/>
 <path d="M82,95 L82,82 L95,82"/>
 </g>
 <rect x="42" y="75" width="16" height="10" rx="2" fill="#0f766e" stroke="#042f2e" stroke-width="1"/>
 <text x="51.6" y="75.8" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="900" font-size="52" fill="#0d9488" stroke="#042f2e" stroke-width="3.2" paint-order="stroke">${num}</text>
 <text x="50" y="74" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="900" font-size="52" fill="url(#dcNumeral)" stroke="#1e293b" stroke-width="1.8" paint-order="stroke">${num}</text>
 ${underline6}
 </svg>
 `;
 }

 function buildInnerDragonSvg() {
 return `
 <svg class="die-dragon-svg" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
 <path d="M38,38 L10,16 C8,28 11,40 16,50 C22,44 30,43 37,45 Z" fill="#14b8a6" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
 <path d="M42,38 L70,16 C72,28 69,40 64,50 C58,44 50,43 43,45 Z" fill="#0d9488" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
 <path d="M36,38 L15,28 M36,40 L19,39 M44,38 L65,28 M44,40 L61,39" stroke="#cbd5e1" stroke-width="1.5" stroke-linecap="round"/>
 <path d="M24,62 C18,56 22,47 33,46 C42,45 45,37 41,30 C37,24 31,24 28,20 L35,13 L43,16 L49,11 L48,19 C54,24 55,34 49,43 C44,50 48,57 58,56 C54,64 36,68 24,62 Z" fill="#334155" stroke="#cbd5e1" stroke-width="1.8" stroke-linejoin="round"/>
 <path d="M34,48 C41,47 45,40 43,32" fill="none" stroke="#2dd4bf" stroke-width="2.4" stroke-dasharray="2.5 2" stroke-linecap="round"/>
 <circle cx="38" cy="18" r="1.8" fill="#5eead4"/>
 </svg>
 `;
 }

 function populateDragonCageCube(cubeEl) {
 if (!cubeEl || cubeEl._dragonCageBuilt) return;
 cubeEl._dragonCageBuilt = true;
 const dragonSvg = buildInnerDragonSvg();
 const facesHtml = [1, 2, 3, 4, 5, 6].map(n => `<div class="die-face face-${n}">${buildCageFaceSvg(n)}</div>`).join("");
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

 const DIE_FACE_ROTATIONS = {
 1: { rx: 0, ry: 0 },
 2: { rx: 90, ry: 0 },
 3: { rx: 0, ry: -90 },
 4: { rx: 0, ry: 90 },
 5: { rx: -90, ry: 0 },
 6: { rx: 0, ry: 180 }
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
 if (rollBadge) { rollBadge.classList.remove("show"); rollBadge.classList.add("hidden"); }

 const dir = Math.random() < 0.5 ? 1 : -1;
 const cupStartX = -108 * dir;
 const cupStartY = 80;
 const landX = (34 + Math.random() * 26) * dir;
 const landY = -34 + (Math.random() * 24 - 12);

 const faceRot = DIE_FACE_ROTATIONS[baseRoll] || DIE_FACE_ROTATIONS[1];
 const startRx = (Math.random() * 360) | 0;
 const startRy = (Math.random() * 360) | 0;
 const endRx = faceRot.rx + 720;
 const endRy = faceRot.ry + (dir > 0 ? 720 : -720);
 const startRz = -42 * dir;
 const endRz = (Math.random() * 22 - 11);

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
 if (rollBadge) { rollBadge.classList.remove("show"); rollBadge.classList.add("hidden"); }
 if (typeof onComplete === "function") onComplete();
 };

 layer.onclick = () => { if (performance.now() - t0 > 260) finishAnim(); };
 dieMover.style.opacity = "0";
 if (dieShadow) dieShadow.style.opacity = "0";
 cupWrap.style.opacity = "1";

 function tick(now) {
 if (animDone) return;
 const elapsed = now - t0;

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

 if (elapsed >= ROLL_START) {
 const rp = Math.min(1, (elapsed - ROLL_START) / (ROLL_END - ROLL_START));
 const easeOut = 1 - Math.pow(1 - rp, 2.6);
 const mouthX = cupStartX + dir * 44;
 const mouthY = cupStartY - 26;
 const groundX = mouthX + (landX - mouthX) * easeOut;
 const groundY = mouthY + (landY - mouthY) * easeOut;

 let heightAboveBoard = 0;
 if (rp < 0.36) {
 const bp = rp / 0.36;
 heightAboveBoard = 56 * (1 - bp * bp);
 } else if (rp < 0.66) {
 if (!bounceFlags[0]) { bounceFlags[0] = true; playTabletopDiceSfx("bounce", 1.0); }
 heightAboveBoard = Math.sin(((rp - 0.36) / 0.30) * Math.PI) * 30;
 } else if (rp < 0.86) {
 if (!bounceFlags[1]) { bounceFlags[1] = true; playTabletopDiceSfx("bounce", 0.62); }
 heightAboveBoard = Math.sin(((rp - 0.66) / 0.20) * Math.PI) * 12;
 } else if (rp < 0.97) {
 if (!bounceFlags[2]) { bounceFlags[2] = true; playTabletopDiceSfx("bounce", 0.35); }
 heightAboveBoard = Math.sin(((rp - 0.86) / 0.11) * Math.PI) * 4;
 }

 const spinEase = 1 - Math.pow(1 - rp, 2.85);
 const curRx = startRx + (endRx - startRx) * spinEase;
 const curRy = startRy + (endRy - startRy) * spinEase;
 const curRz = startRz + (endRz - startRz) * spinEase;
 const airScale = 1 + (heightAboveBoard / 210);

 dieMover.style.opacity = "1";
 dieMover.style.transform = `translate3d(${groundX.toFixed(1)}px, ${(groundY - heightAboveBoard).toFixed(1)}px, 0) scale(${airScale.toFixed(3)})`;
 dieCube.style.transform = `rotateZ(${curRz.toFixed(1)}deg) rotateX(${curRx.toFixed(1)}deg) rotateY(${curRy.toFixed(1)}deg)`;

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

 if (rp >= 1 && !landedSfxPlayed) {
 landedSfxPlayed = true;
 dieCube.classList.add("landed-glow");
 playTabletopDiceSfx("land", 1.0);
 if (rollBadge) {
 const label = modNotes ? `🎲 ${baseRoll} ${modNotes} → Move ${finalRoll}!` : `🎲 Rolled ${finalRoll}!`;
 rollBadge.textContent = label;
 rollBadge.style.left = `calc(50% + ${landX.toFixed(0)}px)`;
 rollBadge.style.top = `calc(50% + ${landY.toFixed(0)}px)`;
 rollBadge.classList.remove("hidden");
 requestAnimationFrame(() => rollBadge.classList.add("show"));
 }
 }
 }

 if (elapsed >= HOLD_END) { finishAnim(); return; }
 rafId = requestAnimationFrame(tick);
 }

 rafId = requestAnimationFrame(tick);
 }

 function startBuildAnimation() {
 isBuildingBoard = true;
 buildStartTime = performance.now();
 cam.manualPan = false;
 cam.initialized = false;
 setRollButtonEnabled(false);
 const canvas = document.getElementById("stage");
 if (canvas) {
  const allowSkipAt = buildStartTime + 350;
  const skipBuild = () => {
   if (!isBuildingBoard) return;
   if (performance.now() < allowSkipAt) return;
   isBuildingBoard = false;
   setRollButtonEnabled(true);
   canvas.removeEventListener("pointerdown", skipBuild);
  };
  canvas.addEventListener("pointerdown", skipBuild);
 }
 }

 function rollDice() {
 if (isMoving || diceRolling || waitingForBranchChoice) return;
 if (window.currentState && window.currentState !== "BOARD") return;

 cam.manualPan = false;
 diceRolling = true;
 setRollButtonEnabled(false);

 const mods = window.saveData && window.saveData.pendingModifiers;
 const wasForcedRoll = Boolean(mods && Number(mods.forcedNextDiceRoll || 0) >= 1 && Number(mods.forcedNextDiceRoll || 0) <= 6);
 const baseRoll = wasForcedRoll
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
 if (window.AchievementSystem && typeof window.AchievementSystem.recordBoardRoll === "function") {
 window.AchievementSystem.recordBoardRoll(baseRoll, !wasForcedRoll);
 }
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
 if (window.AchievementSystem && typeof window.AchievementSystem.recordBranchChosen === "function") {
 window.AchievementSystem.recordBranchChosen();
 }
 const overlay = document.getElementById("branch-choice-overlay");
 if (overlay) { overlay.classList.add("hidden"); overlay.style.display = "none"; }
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
 overlay.style.cssText = "z-index:85;background:rgba(3,7,18,0.38);align-items:flex-end;padding-bottom:130px;pointer-events:none;";
 const shell = document.getElementById("game-shell") || document.body;
 shell.appendChild(overlay);
 }

 const buttonsHtml = nextOptions.map((targetId, idx) => {
 const destTile = getTileById(boardData, targetId);
 const tType = destTile ? String(destTile.type || "NORMAL").toUpperCase() : "PATH";
 const dirLabel = idx === 0 ? "PATH A" : (idx === 1 ? "PATH B" : `PATH ${idx + 1}`);
 return `<button type="button" class="title-btn ${idx === 0 ? "primary" : "gold"} branch-opt-btn" data-next-id="${targetId}">🧭 ${dirLabel} → Tile #${targetId} (${tType})</button>`;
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
 if (!fromTile) { isMoving = false; remainingMoves = 0; setRollButtonEnabled(true); return; }

 let nextId = forcedNextId;
 if (nextId === null) {
 const nextList = Array.isArray(fromTile.next) ? fromTile.next.map(Number).filter(n => !isNaN(n)) : [];
 if (nextList.length > 1) {
 showBranchChoicePrompt(fromTile, nextList, (chosenId) => { advanceOneStep(chosenId); });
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
 if (!toTile) { isMoving = false; remainingMoves = 0; setRollButtonEnabled(true); return; }
 movingFrom = fromTile;
 movingTo = toTile;
 stepProgress = 0;
 isMoving = true;
 }

 function onPassedStep(tileObj) {
 const baseStepXp = typeof window.getEconParam === "function" ? window.getEconParam("TILE_STEP_XP", 2) : 2;
 const sd = window.saveData;
 const cpStep = (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function")
  ? (window.AchievementSystem.getEquippedCosmeticPassives(sd).stats || {})
  : {};
 const flatBonusXp = Number(cpStep.tileStepXpFlat || 0);
 const stepXp = Math.max(0, baseStepXp + flatBonusXp);
 if (typeof window.grantPartyXp === "function") window.grantPartyXp(stepXp, { source: "tile", midStep: remainingMoves > 0 });

 if (sd && Array.isArray(sd.party)) {
  const stepLb = Number(cpStep.tileStepLbFlat || 0);
  if (stepLb > 0) {
   sd.party.forEach(h => {
    if ((h.hp || 0) > 0) h.lb = Math.min(300, Number(h.lb || 0) + stepLb);
   });
  }
  const safeHealPct = Number(cpStep.safeTileHealPct || 0);
  if (safeHealPct > 0 && tileObj) {
   const isForkNode = Array.isArray(tileObj.next) && tileObj.next.length > 1;
   const tType = String(tileObj.type || "NORMAL").toUpperCase();
   const isSafeOrFork = isForkNode || tType === "SAFE" || tType === "NORMAL" || tType === "EMPTY" || tType === "START";
   if (isSafeOrFork) {
    sd.party.forEach(h => {
     if ((h.hp || 0) > 0) {
      h.hp = Math.min(h.maxHp, h.hp + Math.max(1, Math.round((h.maxHp || 100) * (safeHealPct / 100))));
      h.mp = Math.min(h.maxMp, (h.mp || 0) + Math.max(1, Math.round((h.maxMp || 40) * (safeHealPct / 100))));
     }
    });
   }
  }
 }
 }

 const BARNABY_BARKS = {
 general: [
 '"Step right up! Freshly liberated astral steel—barely even haunted!"',
 '"Rubies burning a hole in your pouch? Barnaby\'s got the cure right here!"',
 '"Finest blades and warded plate across five realms! No refunds if eaten by a Mimic!"',
 '"Ah, my favorite big spenders! Take a peek before the Void taxes us both!"',
 '"Polished these relics myself! Don\'t ask where I found \'em, just admire the shine!"'
 ],
 1: ['"Verdant Wilds got pollen in my velvet coat—buy a sword so I can afford a brush!"', '"Elder Thornbark hates sharp Fire steel, friends. Lucky for you, I brought plenty!"'],
 2: ['"Brrr! Even my rubies are shivering in these Crystalline Caverns—warm up with new gear!"', '"Watch your step around the Frostscale Wyrm! Thick armor keeps the frostbite out!"'],
 3: ['"Ashen Caldera! Great for forging, terrible for my eyebrows—grab some heat-proof plate!"', '"Smells like sulfur and profit! Stock up before the Magma Colossus spots you!"'],
 4: ['"Thin air up here in the Celestial Skylands, thinner margins on my Mythic stock!"', '"Grounded boots, lightning wards, sky-forged steel—everything a gryphon-slayer needs!"'],
 5: ['"Dragging this cart into the Void Citadel was madness... make it worth my while, heroes!"', '"Malakor\'s doorstep! Spend every last Ruby—you can\'t take \'em into singularity!"']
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

 const BARNABY_STAGE_FALLBACKS = {
  "1_1": "Fresh boots on the forest trail! Grab a tonic before the briars start biting back.",
  "1_2": "Halfway through the canopy and still smelling like pine! Got fresh blueprints straight off the caravan.",
  "1_3": "Hear that creaking ahead? Elder Thornbark's close. Stock up on fire-friendly gear—I'll wait by the treeline!",
  "2_1": "Brr! Watch your step on the crystal steps—slippery business down here, unlike my fair prices.",
  "2_2": "Deep enough that even my ledger's frosting over. Warm your hands by a decent potion, eh?",
  "2_3": "That echo isn't wind—the Frostscale Wyrm's nesting just ahead. Last chance for supplies before the big chill!",
  "3_1": "Welcome to the Caldera—mind the vents! I've doubled the wax on my price tags just to survive the heat.",
  "3_2": "Halfway across the ash fields and my velvet coat's ruined. Least my Purifying Herbs aren't scorched!",
  "3_3": "Ground's shaking hard—the Magma Core Colossus is right around the bend. Spend those rubies before they melt!",
  "4_1": "Haul a cart above the clouds, they said! Good thing the view—and the loot—is worth the climb.",
  "4_2": "Static's making my hair stand straight up! Good time to grab something sturdy before the lightning finds you.",
  "4_3": "Feather-shadows overhead—that's the Storm Sovereign Gryphon! Top off now, heroes, it's a long way down.",
  "5_1": "Even my horse wouldn't step inside the Citadel, yet here I am! First-rate goods for the final push.",
  "5_2": "Deep in Malakor's hallway now. Funny—no tax collector's ever followed me this far, so I'm feeling generous.",
  "5_3": "Throne room's just past the next turn. Empty your pockets, grab what you need, and go knock that sovereign off his perch!"
 };
 const barnabyBoardCursors = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

 function getNextBarnabyBark(boardNum = 1, tileNumHint = null) {
  const b = Math.min(5, Math.max(1, Number(boardNum || currentBoardId || 1)));
  const t = Number(tileNumHint ?? currentTileId ?? 25);
  let slot = 1;
  if (t >= 65) slot = 3;
  else if (t >= 40) slot = 2;
  else if (t === 25) slot = 1;
  else {
   barnabyBoardCursors[b] = ((barnabyBoardCursors[b] || 0) % 3) + 1;
   slot = barnabyBoardCursors[b];
  }
  const cueId = `BARN_B${b}_${slot}`;
  const fb = BARNABY_STAGE_FALLBACKS[`${b}_${slot}`] || BARNABY_STAGE_FALLBACKS["1_1"];
  const raw = typeof window.getDialogueLine === "function" ? window.getDialogueLine(cueId, fb) : fb;
  const quoted = `"${String(raw).replace(/^"|"$/g, "")}"`;
  window.lastBarnabyBark = quoted;
  window.lastBarnabyVoiceId = `barn_b${b}_${slot}`;
  return quoted;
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
 if (blacksmithBarkCursors[b] < 0) blacksmithBarkCursors[b] = Math.floor(Math.random() * pool.length);
 else blacksmithBarkCursors[b] = (blacksmithBarkCursors[b] + 1) % pool.length;
 const entry = pool[blacksmithBarkCursors[b]];
 window.lastBlacksmithBark = entry.text;
 window.lastBlacksmithBarkId = entry.id;
 return entry;
 }

 function getNextPeddlerBark(boardNum = 1) {
 const b = Math.min(5, Math.max(1, Number(boardNum || currentBoardId || 1)));
 const csvFallbacks = {
 1: "Shh... stepped out between the roots before the forest noticed. Rubies or lifeblood, travelers—my relics are older than Thornbark, and far less patient.",
 2: "Even the frost won't seal a crack in the Astral Veil. Take a relic while my lantern lasts—pay in glittering stone, or leave your warmth in the ice.",
 3: "Smells like brimstone and desperate bargains down here. Barnaby melts his boots past the first ridge; I only trade in what survives the fire. Coin, or blood?",
 4: "Thin air, high stakes, and nowhere to fall but down. Two doors open in the rift tonight—buy the relic cleanly, or bleed for it above the clouds.",
 5: "Malakor's doorstep is no place for empty hands. I slipped past his gaze once, and I won't stay long—name your toll before the Void shuts the door."
 };
 const line = typeof window.getDialogueLine === "function"
 ? window.getDialogueLine(`PED_B${b}`, csvFallbacks[b] || PEDDLER_RIFT_BARKS[0])
 : (csvFallbacks[b] || PEDDLER_RIFT_BARKS[0]);
 return line ? `"${line.replace(/^"|"$/g, "")}"` : PEDDLER_RIFT_BARKS[0];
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
 dlgCard.style.cssText = "";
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
 candidates = [`assets/vfx/tile_animation_shop_b${bNum}.mp4`, "assets/vfx/tile_animation_shop_b1.mp4"];
 } else if (cutinKey === "BLACKSMITH") {
 candidates = [`assets/videos/blacksmith_b${bNum}.mp4`, `assets/vfx/blacksmith_b${bNum}.mp4`, "assets/videos/blacksmith_cutin.mp4"];
 } else if (cutinKey === "BOARD_DISSOLVE") {
 candidates = [`assets/videos/board_dissolve_b${bNum}.mp4`, `assets/vfx/board_dissolve_b${bNum}.mp4`];
 } else if (/^WAYGATE_B\d_TO_B\d$/.test(cutinKey)) {
 candidates = candidates.map(u => u.includes("?") ? u : `${u}?b=${cutinKey.toLowerCase()}`);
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

 let barkLine = "";
 let barkVoiceAudio = null;
 if (cutinKey === "SHOP") {
 barkLine = getNextBarnabyBark(bNum, currentTileId);
 if (typeof window.playVoiceLine === "function") {
  window.playVoiceLine(window.lastBarnabyVoiceId || `barn_b${bNum}_1`);
 }
 }
 else if (cutinKey === "PEDDLER") {
 barkLine = getNextPeddlerBark(bNum);
 if (typeof window.playVoiceLine === "function") {
  // Probes ped_b{bNum}.mp3 first if uploaded, falling back cleanly to ped_b1.mp3
  window.playVoiceLine(`ped_b${bNum}`);
 }
 }
 else if (cutinKey === "BLACKSMITH") {
 const bsEntry = getNextBlacksmithBarkEntry(bNum);
 barkLine = bsEntry.text;
 if (typeof window.playVoiceLine === "function") {
  // Probes board-specific blacksmith_b{1..5}_0{1..2}.mp3 if uploaded later (allowUnlisted), else plays dia_020.mp3
  const bsCustomKey = `blacksmith_${bsEntry.id}`;
  window.playVoiceLine([bsCustomKey, "dia_020"], { allowUnlisted: true });
 }
 }

 if (dlgCard) {
 dlgCard.classList.toggle("dock-bottom", cutinKey === "BLACKSMITH");
 if (barkLine) {
 if (speakerEl) speakerEl.textContent = cfg.speaker || cfg.label || "MERCHANT";
 if (barkEl) barkEl.textContent = barkLine;
 dlgCard.classList.remove("hidden");
 dlgCard.style.display = "flex";
 } else {
 dlgCard.classList.add("hidden");
 dlgCard.style.display = "none";
 }
 }
 if (npcStage) { npcStage.classList.add("hidden"); npcStage.style.display = "none"; }
 video.style.display = "block";

 let finished = false;
 let srcIdx = 0;
 let fallbackTimer = null;

 const cleanupAndFinish = () => {
 if (finished) return;
 finished = true;
 if (fallbackTimer) clearTimeout(fallbackTimer);
 if (barkVoiceAudio) {
 try { barkVoiceAudio.onerror = null; barkVoiceAudio.pause(); barkVoiceAudio.removeAttribute("src"); } catch (e) {}
 barkVoiceAudio = null;
 }
 video.onended = null;
 video.onerror = null;
 video.pause();
 video.removeAttribute("src");
 video.load();
 if (window.AudioEngine && typeof window.AudioEngine.resumeAllContexts === "function") setTimeout(() => window.AudioEngine.resumeAllContexts(), 40);
 if (npcStage) { npcStage.classList.add("hidden"); npcStage.style.display = "none"; }
 if (dlgCard) { dlgCard.classList.add("hidden"); dlgCard.style.display = "none"; }
 if (opts && opts.keepOverlayOpen) {
 video.style.opacity = "0";
 setTimeout(() => { video.style.opacity = "1"; if (typeof onFinished === "function") onFinished(); }, 120);
 return;
 }
 overlay.style.opacity = "0";
 setTimeout(() => { overlay.classList.add("hidden"); overlay.style.display = "none"; if (typeof onFinished === "function") onFinished(); }, 180);
 };

 const showAnimatedNpcCutinFallback = () => {
 if (finished) return;
 if (!hasNpcFallback || !npcStage || !npcImg) { cleanupAndFinish(); return; }
 video.pause();
 video.style.display = "none";
 npcStage.classList.remove("hidden");
 npcStage.style.display = "flex";
 const pList = cfg.npcPortraits.slice();
 let pIdx = 1;
 npcImg.onerror = () => {
 if (pIdx < pList.length) npcImg.src = pList[pIdx++];
 else {
 npcImg.onerror = null;
 npcImg.src = "data:image/svg+xml;utf8," + encodeURIComponent(
 `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" rx="24" fill="#0f172a" stroke="#fbbf24" stroke-width="6"/><text x="100" y="118" font-size="78" text-anchor="middle">${cutinKey === "BLACKSMITH" ? "🔨" : "🛒"}</text></svg>`
 );
 }
 };
 npcImg.src = pList[0];
 fallbackTimer = setTimeout(() => { if (typeof handleSkipOrEnd === "function") handleSkipOrEnd(); else cleanupAndFinish(); }, 2500);
 };

 const tryPlayCandidate = () => {
 if (finished) return;
 if (srcIdx >= candidates.length) { showAnimatedNpcCutinFallback(); return; }
 const nextSrc = candidates[srcIdx++];
 const sGain = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
 const shouldMute = Boolean((window.saveData && (window.saveData.audioMuted || window.saveData.sfxMuted)) || sGain <= 0);
 video.volume = sGain;
 video.muted = shouldMute;
 video.defaultMuted = shouldMute;
 video.playsInline = true;
 if (shouldMute) video.setAttribute("muted", "");
 else video.removeAttribute("muted");
 video.setAttribute("playsinline", "");
 video.setAttribute("webkit-playsinline", "");
 video.src = nextSrc;
 video.load();
 const playPromise = video.play();
 if (playPromise && typeof playPromise.catch === "function") {
 playPromise.catch((err) => {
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
 overlay.onclick = null;
 if (skipBtn) skipBtn.onclick = null;
 tryPlayCandidate();
 }

 function triggerBoard5MalakorVictoryChain(onDone) {
 playTileCutin("BOSS_B5_VICTORY", () => {
 playTileCutin("BOARD_DISSOLVE", () => { if (typeof onDone === "function") onDone(); }, { boardIndex: 5 });
 }, { boardIndex: 5, keepOverlayOpen: true });
 }

 function handleBossRealmVictory(boardNum, onComplete) {
 const bNum = Math.min(BOARD_COUNT, Math.max(1, Number(boardNum || currentBoardId || 1)));
 if (window.saveData) {
  if (!window.saveData.bossesDefeated) window.saveData.bossesDefeated = {};
  window.saveData.bossesDefeated[`B${bNum}`] = true;
  savePosition();
 }
 const victoryCutinKey = `BOSS_B${bNum}_VICTORY`;
 const advanceRealm = () => {
 if (window.saveData && Array.isArray(window.saveData.party)) window.saveData.party.forEach(h => { h.lb = 0; });
 if (bNum < BOARD_COUNT) {
 const nextBoardId = bNum + 1;
 currentBoardId = nextBoardId;
 currentTileId = 1;
 cam.manualPan = false;
 cam.initialized = false;
 savePosition();
 if (typeof window.updateBoardHud === "function") window.updateBoardHud();
 const transitionKey = `WAYGATE_B${bNum}_TO_B${nextBoardId}`;
 const openNextHaven = () => {
  if (typeof window.showWaygateHaven === "function") {
   window.showWaygateHaven(nextBoardId);
  } else {
   setRollButtonEnabled(true);
  }
  if (typeof onComplete === "function") onComplete();
 };
 playTileCutin(transitionKey, openNextHaven, { boardIndex: nextBoardId });
 return;
 } else {
 if (window.saveData) {
 window.saveData.clearCount = Number(window.saveData.clearCount || 0) + 1;
 window.saveData.seenCutins = {};
 }
 if (typeof window.syncSettingsUi === "function") window.syncSettingsUi();
 if (typeof window.showToast === "function") window.showToast("👑 Malakor Vanquished! T13 Sovereign Relics & New World Tiers Awakened!");
 }
 savePosition();
 if (typeof window.updateBoardHud === "function") window.updateBoardHud();
 setRollButtonEnabled(true);
 if (typeof onComplete === "function") onComplete();
 };

 const visitAstralBlacksmith = () => {
 playTileCutin("BLACKSMITH", () => {
 if (typeof window.openBlacksmithModal === "function") {
 window.openBlacksmithModal({ boardIndex: bNum, keepCutinBark: true, onClose: () => { advanceRealm(); if (bNum >= BOARD_COUNT && window.AudioEngine) window.AudioEngine.playBoardBgm(BOARD_COUNT); } });
 } else advanceRealm();
 }, { boardIndex: bNum });
 };

 const playRealmDissolve = () => {
 playTileCutin("BOARD_DISSOLVE", visitAstralBlacksmith, { boardIndex: bNum, keepOverlayOpen: true });
 };

 playTileCutin(victoryCutinKey, playRealmDissolve, { boardIndex: bNum, keepOverlayOpen: true });
 }

 function onLandedOnTile(tile) {
 savePosition();
 if (typeof window.updateBoardHud === "function") window.updateBoardHud();

 const isForkJunction = tile && Array.isArray(tile.next) && tile.next.length > 1;
 const tType = isForkJunction ? "SAFE" : String(tile && tile.type ? tile.type : "NORMAL").toUpperCase();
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
 window.startCombatEncounter({ type: "BATTLE", boardId: bNum, tileId: tNum, onVictory: finishTurn, onDefeat: finishTurn });
 } else finishTurn();
 });
 return;
 }
 if (tType === "ELITE" || tType === "MINIBOSS") {
 playTileCutin("ELITE", () => {
 if (typeof window.startCombatEncounter === "function") {
 window.startCombatEncounter({ type: "ELITE", boardId: bNum, tileId: tNum, onVictory: finishTurn, onDefeat: finishTurn });
 } else finishTurn();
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
 onVictory: () => { handleBossRealmVictory(bNum); },
 onDefeat: finishTurn
 });
 } else finishTurn();
 };
 playTileCutin("BOSS", () => { playTileCutin(`BOSS_B${bNum}`, startBossFight, { boardIndex: bNum }); }, { boardIndex: bNum, keepOverlayOpen: true });
 return;
 }
 if (tType === "SHOP" || tType === "MERCHANT") {
 playTileCutin("SHOP", () => {
 if (window.ShopModal && typeof window.ShopModal.open === "function") {
 window.ShopModal.open({ boardIndex: bNum, keepCutinBark: true, onClose: finishTurn });
 } else finishTurn();
 }, { boardIndex: bNum });
 return;
 }
 if (tType === "REST") {
 playTileCutin("REST", () => {
 if (window.RestModal && typeof window.RestModal.open === "function") {
 if (window.AudioEngine) window.AudioEngine.play("rest");
 window.RestModal.open({ boardIndex: bNum, tileId: tNum, onClose: () => { if (window.AudioEngine) window.AudioEngine.playBoardBgm(bNum); finishTurn(); } });
 } else {
 if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(true);
 if (typeof window.showToast === "function") window.showToast("⛺ Campfire Rest: Party HP & MP restored!");
 finishTurn();
 }
 });
 return;
 }
 if (tType === "CHEST") {
 if (window.AchievementSystem && typeof window.AchievementSystem.recordChestOpened === "function") {
 window.AchievementSystem.recordChestOpened();
 }
 playTileCutin("CHEST", () => {
 if (window.LootSystem && typeof window.LootSystem.openChest === "function") {
 window.LootSystem.openChest({ boardIndex: bNum, tileId: tNum, skipMimic: true, onClose: finishTurn });
 } else finishTurn();
 });
 return;
 }
 if (tType === "EVENT") {
 playTileCutin("EVENT", () => {
 if (window.EventSystem && typeof window.EventSystem.trigger === "function") {
 window.EventSystem.trigger({ boardIndex: bNum, tileId: tNum, onComplete: finishTurn });
 } else finishTurn();
 });
 return;
 }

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
 if (isBuildingBoard) {
  if (now - buildStartTime >= BUILD_DURATION_MS) {
   isBuildingBoard = false;
   setRollButtonEnabled(true);
  }
 }
 const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
 lastTime = now;
 cam._lastDt = dt;

 if (isMoving && movingFrom && movingTo && !waitingForBranchChoice) {
 const STEP_SPEED = 4.2;
 stepProgress += dt * STEP_SPEED;
 if (stepProgress >= 1) {
 const carry = Math.min(0.35, stepProgress - 1);
 stepProgress = 0;
 currentTileId = Number(movingTo.id);
 remainingMoves = Math.max(0, remainingMoves - 1);
 onPassedStep(movingTo);
 const landedType = String(movingTo.type || "").toUpperCase();
 if (Number(movingTo.id) === 100 || landedType === "BOSS" || landedType === "SHOP" || landedType === "MERCHANT") {
 remainingMoves = 0;
 }
 if (remainingMoves > 0) { advanceOneStep(); if (isMoving) stepProgress = carry; }
 else {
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
 return { x: p1.x + (p2.x - p1.x) * t, y: p1.y + (p2.y - p1.y) * t };
 }
 const cur = getTileById(boardData, currentTileId) || (boardData.tiles && boardData.tiles[0]);
 return getTilePixelPos(cur, bw, bh);
 }

 function syncCanvasHiDpi(canvas) {
 const now = performance.now();
 if (_cachedCanvasMetrics.ts > 0 && (now - _cachedCanvasMetrics.ts) < 500 && canvas.width > 0 && canvas.height > 0) {
  return _cachedCanvasMetrics;
 }
 const rect = canvas.getBoundingClientRect();
 const cssW = Math.max(320, Math.round(rect.width || 540));
 const cssH = Math.max(480, Math.round(rect.height || 960));
 const dpr = Math.min(2.5, Math.max(1, window.devicePixelRatio || 1));
 const targetBufW = Math.round(cssW * dpr);
 const targetBufH = Math.round(cssH * dpr);
 if (canvas.width !== targetBufW || canvas.height !== targetBufH) {
  canvas.width = targetBufW;
  canvas.height = targetBufH;
 }
 _cachedCanvasMetrics = { w: cssW, h: cssH, dpr, ts: now };
 return _cachedCanvasMetrics;
 }

 function render(ctx, canvas) {
 if (!ctx || !canvas) return;
 const { w, h, dpr } = syncCanvasHiDpi(canvas);
 ctx.setTransform(1, 0, 0, 1, 0, 0);
 ctx.clearRect(0, 0, canvas.width, canvas.height);
 ctx.imageSmoothingEnabled = true;
 if ("imageSmoothingQuality" in ctx) ctx.imageSmoothingQuality = "high";

 const boardData = getCurrentBoardData();
 const bgImg = boardImages[currentBoardId];
 const { bw, bh } = getBoardDimensions(boardData);
 const target = getPartyWorldCoords(boardData, bw, bh);
 const minWidthFitZoom = w / bw;
 const minFullFactor = Math.min(1.0, Math.max(0.15, (h / Math.max(1, bh)) / Math.max(0.0001, minWidthFitZoom)));
 const clampedFactor = Math.min(4.5, Math.max(minFullFactor, cam.targetZoom));
 const desiredZoom = minWidthFitZoom * clampedFactor;

 if (!cam.initialized) {
 cam.x = target.x;
 cam.y = target.y;
 cam.zoom = desiredZoom;
 cam.initialized = true;
 } else {
 const dtCam = Math.min(0.05, Math.max(0.004, Number(cam._lastDt || 0.0167)));
 const followAlpha = 1 - Math.exp(-10.5 * dtCam);
 const zoomAlpha = 1 - Math.exp(-11.5 * dtCam);
 if (!cam.manualPan) {
 cam.x += (target.x - cam.x) * followAlpha;
 cam.y += (target.y - cam.y) * followAlpha;
 }
 cam.zoom += (desiredZoom - cam.zoom) * zoomAlpha;
 if (Math.abs(desiredZoom - cam.zoom) < 0.0005) cam.zoom = desiredZoom;
 if (!cam.manualPan && Math.abs(target.x - cam.x) < 0.05) cam.x = target.x;
 if (!cam.manualPan && Math.abs(target.y - cam.y) < 0.05) cam.y = target.y;
 }

 const halfViewW = (w / 2) / cam.zoom;
 const halfViewH = (h / 2) / cam.zoom;
 const clampedX = bw <= halfViewW * 2 ? bw / 2 : Math.max(halfViewW, Math.min(bw - halfViewW, cam.x));
 const clampedY = bh <= halfViewH * 2 ? bh / 2 : Math.max(halfViewH, Math.min(bh - halfViewH, cam.y));
 if (cam.manualPan) { cam.x = clampedX; cam.y = clampedY; }
 lastClampedX = clampedX;
 lastClampedY = clampedY;

 ctx.save();
 ctx.scale(dpr, dpr);
 ctx.translate(w / 2, h / 2);
 ctx.scale(cam.zoom, cam.zoom);
 ctx.translate(-clampedX, -clampedY);

 if (bgImg && bgImg._loaded) ctx.drawImage(bgImg, 0, 0, bw, bh);
 else { ctx.fillStyle = "#111625"; ctx.fillRect(0, 0, bw, bh); }

 const tiles = Array.isArray(boardData.tiles) ? boardData.tiles : [];
 const pulsePhase = (Math.sin(performance.now() * 0.007) + 1) * 0.5;
 const buildProg = isBuildingBoard ? Math.min(1, Math.max(0, (performance.now() - buildStartTime) / BUILD_DURATION_MS)) : 1;
 const visibleTileCount = isBuildingBoard ? Math.max(1, Math.ceil(buildProg * tiles.length)) : tiles.length;

 if (tiles.length > 0) {
 ctx.lineCap = "round";
 ctx.lineJoin = "round";
 tiles.forEach(t => {
 const p1 = getTilePixelPos(t, bw, bh);
 const nextArr = Array.isArray(t.next) ? t.next : [];
 const isFork = nextArr.length > 1;
 nextArr.forEach(nid => {
 if (isBuildingBoard && (Number(t.id) > visibleTileCount || Number(nid) > visibleTileCount)) return;
 const nt = getTileById(boardData, nid);
 if (!nt) return;
 const p2 = getTilePixelPos(nt, bw, bh);
 const isActiveChoiceEdge = waitingForBranchChoice && Number(t.id) === Number(currentTileId) && activeBranchOptions.includes(Number(nid));
 ctx.beginPath();
 ctx.moveTo(p1.x, p1.y);
 ctx.lineTo(p2.x, p2.y);
 ctx.lineWidth = isActiveChoiceEdge ? 7.5 : (isFork ? 5.5 : 4.5);
 ctx.strokeStyle = "rgba(9, 13, 22, 0.55)";
 ctx.stroke();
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

 tiles.forEach(t => {
 const pos = getTilePixelPos(t, bw, bh);
 const isForkNode = Array.isArray(t.next) && t.next.length > 1;
 const rawType = Number(t.id) === 1 ? "START" : (isForkNode ? "SAFE" : String(t.type || "NORMAL").toUpperCase());
 const isCurrent = Number(t.id) === Number(currentTileId);
 const isBranchChoice = waitingForBranchChoice && activeBranchOptions.includes(Number(t.id));
 const medFile = MEDALLION_MAP[rawType] || "tile_safe.png";
 const medImg = tileMedallions[medFile];
 const tileIdxRatio = tiles.length > 1 ? ((Number(t.id) - 1) / (tiles.length - 1)) : 0;
 let buildScale = 1;
 if (isBuildingBoard) {
  const localT = (buildProg - tileIdxRatio) * 8;
  if (localT <= 0) return;
  buildScale = localT >= 1 ? 1 : Math.min(1.18, Math.sin(localT * Math.PI * 0.72) * 1.18);
 }
 const baseTileSize = rawType === "BOSS" ? 56 : (isCurrent ? 46 : 38);
 const size = baseTileSize * buildScale;

 if (medImg && medImg._loaded) {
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

 const tokenSize = isBuildingBoard ? (buildProg > 0.85 ? 64 * ((buildProg - 0.85) / 0.15) : 0) : 64;
 if (tokenSize > 0 && partyTokenLoaded && partyTokenImg && partyTokenImg._loaded) {
 ctx.drawImage(partyTokenImg, target.x - tokenSize / 2, target.y - tokenSize / 2, tokenSize, tokenSize);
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
 zoomToFullMap,
 switchBoard,
 setBoard,
 rollDice,
 startBuildAnimation,
 update,
 render,
 playTileCutin,
 triggerBoard5MalakorVictoryChain,
 handleBossRealmVictory,
 getState: () => ({ currentBoardId, currentTileId, isMoving, waitingForBranchChoice, lastDiceRoll })
 };
})();

window.BoardEngine = BoardEngine;
