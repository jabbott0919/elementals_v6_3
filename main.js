// main.js — GDD v6.6 Architecture: Full 15-CSV Data Loader, Hero Scaling, Title Audio, Board Loop & Combat Bridge

const SAVE_KEY = "elementals_save_v6_6";

const CSV_MANIFEST = {
  arenas: "assets/data/arenas.csv",
  armor: "assets/data/armor.csv",
  combat_and_limit_breaks: "assets/data/combat_and_limit_breaks.csv",
  consumables: "assets/data/consumables.csv",
  enemies: "assets/data/enemies.csv",
  enemy_abilities: "assets/data/enemy_abilities.csv",
  enemy_scaling: "assets/data/enemy_scaling.csv",
  forge_and_economy: "assets/data/forge_and_economy.csv",
  hero_spells: "assets/data/hero_spells.csv",
  heroes: "assets/data/heroes.csv",
  loot_drops: "assets/data/loot_drops.csv",
  primers_and_synergies: "assets/data/primers_and_synergies.csv",
  relics: "assets/data/relics.csv",
  status_effects: "assets/data/status_effects.csv",
  weapons: "assets/data/weapons.csv"
};

window.GameDB = {
  loaded: false,
  tables: {},
  economy: {}
};

const GAME_STATE = {
  TITLE: "TITLE",
  BOARD: "BOARD",
  COMBAT: "COMBAT"
};
let currentState = GAME_STATE.TITLE;
window.GAME_STATE = GAME_STATE;
window.currentState = currentState;

const DEFAULT_HEROES = [
  { id: "mal", name: "Mal", title: "Pyromancer", element: "Fire", hp: 120, maxHp: 120, mp: 60, maxMp: 60, atk: 24, def: 12, int: 28, spd: 16, acc: 95, limitGauge: 0, weapon: null, armor: null, relic1: null, relic2: null },
  { id: "beefstew", name: "Beefstew", title: "Terra Guardian", element: "Earth", hp: 165, maxHp: 165, mp: 40, maxMp: 40, atk: 26, def: 22, int: 10, spd: 11, acc: 92, limitGauge: 0, weapon: null, armor: null, relic1: null, relic2: null },
  { id: "gen", name: "Gen", title: "Frost Ranger", element: "Ice", hp: 115, maxHp: 115, mp: 55, maxMp: 55, atk: 25, def: 13, int: 20, spd: 21, acc: 98, limitGauge: 0, weapon: null, armor: null, relic1: null, relic2: null },
  { id: "lambchop", name: "Lambchop", title: "Void Oracle", element: "Void", hp: 110, maxHp: 110, mp: 75, maxMp: 75, atk: 14, def: 14, int: 30, spd: 18, acc: 96, limitGauge: 0, weapon: null, armor: null, relic1: null, relic2: null }
];

function createDefaultSaveState() {
  const heroes = JSON.parse(JSON.stringify(DEFAULT_HEROES));
  return {
    version: "6.6",
    currentBoard: 1,
    boardIndex: 1,
    currentTile: 1,
    tileIndex: 1,
    rubies: 150,
    partyLevel: 1,
    level: 1,
    partyXp: 0,
    xp: 0,
    heroes: heroes,
    party: heroes,
    inventory: {
      consumables: { "Potion": 3, "Ether": 2 },
      weapons: [],
      armor: [],
      relics: []
    },
    lootedChests: {},
    defeatedBosses: {},
    settings: {
      muted: false
    }
  };
}

let gameState = createDefaultSaveState();
let saveData = gameState;
window.gameState = gameState;
window.saveData = saveData;

function syncSaveAliases(target) {
  if (!target) return target;
  if (typeof target.boardIndex === "number" && target.boardIndex !== target.currentBoard) {
    target.currentBoard = target.boardIndex;
  } else {
    target.boardIndex = target.currentBoard || 1;
  }

  if (typeof target.tileIndex === "number" && target.tileIndex !== target.currentTile) {
    target.currentTile = target.tileIndex;
  } else {
    target.tileIndex = target.currentTile || 1;
  }

  if (typeof target.level === "number" && target.level !== target.partyLevel) {
    target.partyLevel = target.level;
  } else {
    target.level = target.partyLevel || 1;
  }

  if (typeof target.xp === "number" && target.xp !== target.partyXp) {
    target.partyXp = target.xp;
  } else {
    target.xp = target.partyXp || 0;
  }

  if (Array.isArray(target.heroes)) {
    target.party = target.heroes;
  } else if (Array.isArray(target.party)) {
    target.heroes = target.party;
  }

  gameState = target;
  saveData = target;
  window.gameState = target;
  window.saveData = target;
  return target;
}

// --- CSV Parser ---
function parseCSV(text) {
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n").filter(l => l.trim().length > 0);
  if (lines.length < 2) return [];
  const parseRow = (line) => {
    const out = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const headers = parseRow(lines[0]);
  const rows = [];
  for (let r = 1; r < lines.length; r++) {
    const vals = parseRow(lines[r]);
    const obj = {};
    headers.forEach((h, idx) => {
      const raw = vals[idx] !== undefined ? vals[idx] : "";
      if (raw !== "" && !isNaN(Number(raw))) {
        obj[h] = Number(raw);
      } else {
        obj[h] = raw;
      }
    });
    rows.push(obj);
  }
  return rows;
}

async function loadAllGameData() {
  const entries = Object.entries(CSV_MANIFEST);
  await Promise.all(entries.map(async ([key, url]) => {
    try {
      const res = await fetch(`${url}?v=${Date.now()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      window.GameDB.tables[key] = parseCSV(text);
    } catch (err) {
      console.warn(`[GameDB] Failed to load ${url}:`, err);
      window.GameDB.tables[key] = [];
    }
  }));

  const econRows = window.GameDB.tables.forge_and_economy || [];
  econRows.forEach(row => {
    const k = row.param_key || row.key || row.parameter || row.id;
    const v = row.param_value !== undefined ? row.param_value : (row.value !== undefined ? row.value : row.val);
    if (k) window.GameDB.economy[String(k).trim()] = v;
  });

  window.GameDB.loaded = true;
  syncPartyMaxStats(false);
  console.log("[GameDB] All 15 CSV tables loaded:", Object.keys(window.GameDB.tables));
}

window.getEconParam = function(key, fallback) {
  const val = window.GameDB.economy[key];
  return (val !== undefined && val !== "") ? val : fallback;
};

// --- Hero Stat & XP Scaling ---
window.getHeroComputedStats = function(hero) {
  const lvl = Math.max(1, (gameState && (gameState.level || gameState.partyLevel)) || 1);
  const heroTable = window.GameDB.tables.heroes || [];
  const row = heroTable.find(r =>
    String(r.hero_id || r.id || "").toLowerCase() === String(hero.id).toLowerCase() ||
    String(r.name || r.hero_name || "").toLowerCase() === String(hero.name).toLowerCase()
  );

  const baseHp = row ? Number(row.base_hp || row.hp || hero.maxHp) : hero.maxHp;
  const baseMp = row ? Number(row.base_mp || row.mp || hero.maxMp) : hero.maxMp;
  const baseAtk = row ? Number(row.base_atk || row.atk || hero.atk) : hero.atk;
  const baseDef = row ? Number(row.base_def || row.def || hero.def) : hero.def;
  const baseInt = row ? Number(row.base_int || row.int || hero.int) : hero.int;
  const baseSpd = row ? Number(row.base_spd || row.spd || hero.spd) : hero.spd;
  const baseAcc = row ? Number(row.base_acc || row.acc || hero.acc || 95) : (hero.acc || 95);

  const hpGrowth = row && row.hp_growth !== undefined ? Number(row.hp_growth) : Number(getEconParam("HERO_HP_GROWTH_PER_LVL", 14));
  const mpGrowth = row && row.mp_growth !== undefined ? Number(row.mp_growth) : Number(getEconParam("HERO_MP_GROWTH_PER_LVL", 6));
  const atkGrowth = row && row.atk_growth !== undefined ? Number(row.atk_growth) : Number(getEconParam("HERO_ATK_GROWTH_PER_LVL", 3));
  const defGrowth = row && row.def_growth !== undefined ? Number(row.def_growth) : Number(getEconParam("HERO_DEF_GROWTH_PER_LVL", 2));
  const intGrowth = row && row.int_growth !== undefined ? Number(row.int_growth) : Number(getEconParam("HERO_INT_GROWTH_PER_LVL", 3));
  const spdGrowth = row && row.spd_growth !== undefined ? Number(row.spd_growth) : Number(getEconParam("HERO_SPD_GROWTH_PER_LVL", 1));

  const lvlDelta = lvl - 1;
  const stats = {
    maxHp: Math.round(baseHp + hpGrowth * lvlDelta),
    maxMp: Math.round(baseMp + mpGrowth * lvlDelta),
    atk: Math.round(baseAtk + atkGrowth * lvlDelta),
    def: Math.round(baseDef + defGrowth * lvlDelta),
    int: Math.round(baseInt + intGrowth * lvlDelta),
    spd: Math.round(baseSpd + spdGrowth * lvlDelta),
    acc: Math.round(baseAcc)
  };

  // Add equipped weapon / armor / relic bonuses
  const weapons = window.GameDB.tables.weapons || [];
  const armors = window.GameDB.tables.armor || [];
  const relics = window.GameDB.tables.relics || [];

  if (hero.weapon) {
    const w = weapons.find(x => x.weapon_id === hero.weapon || x.name === hero.weapon || x.weapon_name === hero.weapon);
    if (w) {
      stats.atk += Number(w.atk_bonus || 0);
      stats.int += Number(w.int_bonus || 0);
      stats.def += Number(w.def_bonus || 0);
      stats.maxHp += Number(w.hp_bonus || 0);
      stats.spd += Number(w.spd_bonus || 0);
      stats.acc += Number(w.acc_bonus || 0);
    }
  }
  if (hero.armor) {
    const a = armors.find(x => x.armor_id === hero.armor || x.name === hero.armor || x.armor_name === hero.armor);
    if (a) {
      const pKey = String(a.primary_stat || "").toLowerCase();
      const pVal = Number(a.primary_val || 0);
      const sKey = String(a.secondary_stat || "").toLowerCase();
      const sVal = Number(a.secondary_val || 0);
      if (pKey === "def") stats.def += pVal;
      if (pKey === "hp") stats.maxHp += pVal;
      if (pKey === "atk") stats.atk += pVal;
      if (pKey === "int") stats.int += pVal;
      if (pKey === "spd") stats.spd += pVal;
      if (sKey === "def") stats.def += sVal;
      if (sKey === "hp") stats.maxHp += sVal;
      if (sKey === "atk") stats.atk += sVal;
      if (sKey === "int") stats.int += sVal;
      if (sKey === "spd") stats.spd += sVal;
    }
  }
  [hero.relic1, hero.relic2].forEach(rId => {
    if (!rId) return;
    const r = relics.find(x => x.relic_id === rId || x.relic_name === rId || x.name === rId);
    if (r) {
      const k = String(r.primary_stat_key || "").toLowerCase();
      const v = Number(r.primary_stat_val || 0);
      if (k === "atk") stats.atk += v;
      if (k === "def") stats.def += v;
      if (k === "int") stats.int += v;
      if (k === "hp") stats.maxHp += v;
      if (k === "mp") stats.maxMp += v;
      if (k === "spd") stats.spd += v;
      if (k === "acc") stats.acc += v;
    }
  });

  return stats;
};

window.syncPartyMaxStats = function(fullHeal = false) {
  if (!gameState || !Array.isArray(gameState.heroes)) return;
  gameState.heroes.forEach(h => {
    const computed = window.getHeroComputedStats(h);
    h.maxHp = computed.maxHp;
    h.maxMp = computed.maxMp;
    h.atk = computed.atk;
    h.def = computed.def;
    h.int = computed.int;
    h.spd = computed.spd;
    h.acc = computed.acc;
    if (fullHeal) {
      h.hp = h.maxHp;
      h.mp = h.maxMp;
    } else {
      h.hp = Math.min(h.hp, h.maxHp);
      h.mp = Math.min(h.mp, h.maxMp);
    }
  });
};

window.getXpRequiredForNextLevel = function(lvl) {
  const base = Number(getEconParam("XP_BASE_REQ", 100));
  const mult = Number(getEconParam("XP_LEVEL_SCALING", 1.25));
  return Math.round(base * Math.pow(mult, Math.max(0, lvl - 1)));
};

window.grantPartyXp = function(amount) {
  const xpGain = Math.max(0, Math.round(Number(amount) || 0));
  if (!xpGain) return { leveledUp: false, newLevel: gameState.level };
  syncSaveAliases(gameState);
  gameState.partyXp = (gameState.partyXp || 0) + xpGain;
  gameState.xp = gameState.partyXp;
  let leveledUp = false;
  while (gameState.partyXp >= window.getXpRequiredForNextLevel(gameState.partyLevel)) {
    gameState.partyXp -= window.getXpRequiredForNextLevel(gameState.partyLevel);
    gameState.xp = gameState.partyXp;
    gameState.partyLevel += 1;
    gameState.level = gameState.partyLevel;
    leveledUp = true;
  }
  if (leveledUp) {
    window.syncPartyMaxStats(true);
  }
  saveGame();
  return { leveledUp, newLevel: gameState.partyLevel };
};

// --- Save / Load ---
function saveGame() {
  try {
    syncSaveAliases(gameState);
    localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
    updateContinueButtonState();
  } catch (e) {
    console.warn("Save failed:", e);
  }
}

function writeLocalSave(data) {
  if (data && typeof data === "object") {
    syncSaveAliases(data);
  }
  saveGame();
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    const merged = Object.assign(createDefaultSaveState(), parsed);
    syncSaveAliases(merged);
    window.syncPartyMaxStats(false);
    return true;
  } catch (e) {
    console.warn("Load failed:", e);
    return false;
  }
}

window.saveGame = saveGame;
window.writeLocalSave = writeLocalSave;
window.loadGame = loadGame;

// --- Screen Switching ---
function showScreen(screenName) {
  const upper = String(screenName || "TITLE").toUpperCase();
  currentState = upper;
  window.currentState = upper;

  const titleEl = document.getElementById("ui-title");
  const boardEl = document.getElementById("ui-board");
  const combatEl = document.getElementById("ui-combat");

  if (titleEl) titleEl.style.display = upper === "TITLE" ? "flex" : "none";
  if (boardEl) boardEl.style.display = upper === "BOARD" ? "flex" : "none";
  if (combatEl) combatEl.style.display = upper === "COMBAT" ? "flex" : "none";

  if (upper === "BOARD") {
    if (typeof window.initOrResumeBoard === "function") {
      window.initOrResumeBoard();
    }
  }
}

window.showScreen = showScreen;

// --- Board Engine Loop & Controls Bridge ---
let boardBooted = false;
let boardLoopStarted = false;

function startBoardRenderLoop() {
  if (boardLoopStarted) return;
  boardLoopStarted = true;

  const tick = (now) => {
    const canvas = document.getElementById("stage");
    if (canvas && window.BoardEngine) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        BoardEngine.update(now);
        if (currentState === GAME_STATE.BOARD) {
          BoardEngine.render(ctx, canvas);
        }
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

window.initOrResumeBoard = function() {
  syncSaveAliases(gameState);
  if (typeof BoardEngine !== "undefined") {
    if (!boardBooted) {
      boardBooted = true;
      BoardEngine.initAssets();
    }
    BoardEngine.syncFromSave();
  }
  startBoardRenderLoop();
};

// --- Combat Encounter Bridge ---
window.startCombatEncounter = function(config) {
  const opts = Object.assign({
    type: "BATTLE",
    boardId: gameState.boardIndex || gameState.currentBoard || 1,
    tileId: gameState.tileIndex || gameState.currentTile || 1,
    enemyIds: null,
    onVictory: null,
    onDefeat: null
  }, config || {});

  showScreen("COMBAT");

  if (window.CombatSystem && typeof window.CombatSystem.start === "function") {
    window.CombatSystem.start({
      type: opts.type,
      boardId: opts.boardId,
      tileId: opts.tileId,
      enemyIds: opts.enemyIds,
      onComplete: (result) => {
        showScreen("BOARD");
        if (result && result.victory) {
          if (typeof opts.onVictory === "function") opts.onVictory(result);
        } else {
          if (typeof opts.onDefeat === "function") opts.onDefeat(result);
        }
        saveGame();
      }
    });
  } else {
    console.warn("[Combat] CombatSystem not available yet.");
    showScreen("BOARD");
    if (typeof opts.onVictory === "function") opts.onVictory({ victory: true, xpGained: 25 });
  }
};

// --- Title Audio & Click SFX ---
let titleAudioEl = null;
let audioCtx = null;

function playUiClickSfx() {
  if (gameState.settings && gameState.settings.muted) return;
  try {
    const AudioContextCls = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCls) return;
    if (!audioCtx) audioCtx = new AudioContextCls();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(620, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(920, audioCtx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.075);
  } catch (e) {}
}

function initTitleAudio() {
  if (titleAudioEl) return titleAudioEl;
  const audio = new Audio();
  audio.loop = true;
  audio.volume = 0.55;
  audio.preload = "auto";
  audio.src = "assets/title/bgm_title.mp3";
  audio.addEventListener("error", () => {
    if (!audio.dataset.triedFallback) {
      audio.dataset.triedFallback = "1";
      audio.src = "assets/audio/bgm_title.mp3";
      if (!gameState.settings.muted) audio.play().catch(() => {});
    }
  });
  titleAudioEl = audio;
  return audio;
}

function updateAudioToggleIcon() {
  const btn = document.getElementById("btn-audio-toggle");
  if (!btn) return;
  const muted = !!(gameState.settings && gameState.settings.muted);
  btn.classList.toggle("muted", muted);
  btn.setAttribute("aria-pressed", muted ? "true" : "false");
}

function tryPlayTitleBgm() {
  if (gameState.settings && gameState.settings.muted) return;
  const audio = initTitleAudio();
  if (audio && audio.paused) {
    audio.play().catch(() => {});
  }
}

function stopTitleBgm() {
  if (titleAudioEl && !titleAudioEl.paused) {
    titleAudioEl.pause();
  }
}

function updateContinueButtonState() {
  const btnContinue = document.getElementById("btn-continue");
  if (!btnContinue) return;
  const hasSave = !!localStorage.getItem(SAVE_KEY);
  btnContinue.disabled = !hasSave;
}

// --- Boot Runtime ---
let runtimeBooted = false;

function bootElementalsRuntime() {
  if (runtimeBooted) return;
  runtimeBooted = true;

  loadGame();
  updateContinueButtonState();
  updateAudioToggleIcon();

  const titleVid = document.getElementById("title-bg-video");
  if (titleVid) {
    titleVid.muted = true;
    titleVid.play().catch(() => {});
  }

  // Unlock iOS audio on first tap anywhere on title screen
  const unlockAudioOnce = () => {
    if (document.getElementById("ui-title")?.style.display !== "none") {
      tryPlayTitleBgm();
    }
    document.removeEventListener("pointerdown", unlockAudioOnce);
    document.removeEventListener("touchstart", unlockAudioOnce);
  };
  document.addEventListener("pointerdown", unlockAudioOnce, { passive: true });
  document.addEventListener("touchstart", unlockAudioOnce, { passive: true });

  // Audio toggle button
  const btnAudio = document.getElementById("btn-audio-toggle");
  if (btnAudio) {
    btnAudio.addEventListener("click", (e) => {
      e.stopPropagation();
      gameState.settings.muted = !gameState.settings.muted;
      updateAudioToggleIcon();
      if (gameState.settings.muted) {
        stopTitleBgm();
      } else {
        playUiClickSfx();
        tryPlayTitleBgm();
      }
      saveGame();
    });
  }

  // Continue button
  const btnContinue = document.getElementById("btn-continue");
  if (btnContinue) {
    btnContinue.addEventListener("click", () => {
      playUiClickSfx();
      if (!loadGame()) {
        syncSaveAliases(createDefaultSaveState());
      }
      stopTitleBgm();
      showScreen("BOARD");
    });
  }

  // New Game button
  const btnNewGame = document.getElementById("btn-new-game");
  if (btnNewGame) {
    btnNewGame.addEventListener("click", () => {
      playUiClickSfx();
      const prevMute = gameState.settings ? gameState.settings.muted : false;
      const fresh = createDefaultSaveState();
      fresh.settings.muted = prevMute;
      syncSaveAliases(fresh);
      window.syncPartyMaxStats(true);
      saveGame();
      stopTitleBgm();
      showScreen("BOARD");
    });
  }

  // Menu / Party & Inventory Modal
  const btnMenu = document.getElementById("btn-menu");
  const modalMenu = document.getElementById("modal-menu");
  const btnCloseMenu = document.getElementById("btn-close-menu");
  if (btnMenu && modalMenu) {
    btnMenu.addEventListener("click", () => {
      playUiClickSfx();
      tryPlayTitleBgm();
      modalMenu.style.display = "flex";
    });
  }
  if (btnCloseMenu && modalMenu) {
    btnCloseMenu.addEventListener("click", () => {
      playUiClickSfx();
      modalMenu.style.display = "none";
    });
  }

  // Credits Modal
  const btnCredits = document.getElementById("btn-credits");
  const modalCredits = document.getElementById("modal-credits");
  const btnCloseCredits = document.getElementById("btn-close-credits");
  if (btnCredits && modalCredits) {
    btnCredits.addEventListener("click", () => {
      playUiClickSfx();
      tryPlayTitleBgm();
      modalCredits.style.display = "flex";
    });
  }
  if (btnCloseCredits && modalCredits) {
    btnCloseCredits.addEventListener("click", () => {
      playUiClickSfx();
      modalCredits.style.display = "none";
    });
  }

  // Board HUD controls (matching index.html IDs)
  const btnBackTitle = document.getElementById("btn-back-title");
  if (btnBackTitle) {
    btnBackTitle.addEventListener("click", () => {
      playUiClickSfx();
      saveGame();
      showScreen("TITLE");
      tryPlayTitleBgm();
    });
  }

  const btnRollDice = document.getElementById("btn-roll-dice");
  if (btnRollDice) {
    btnRollDice.addEventListener("click", () => {
      playUiClickSfx();
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.rollDice === "function") {
        BoardEngine.rollDice();
      }
    });
  }

  const btnPrevBoard = document.getElementById("btn-prev-board");
  if (btnPrevBoard) {
    btnPrevBoard.addEventListener("click", () => {
      playUiClickSfx();
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.switchBoard === "function") {
        BoardEngine.switchBoard(-1);
      }
    });
  }

  const btnNextBoard = document.getElementById("btn-next-board");
  if (btnNextBoard) {
    btnNextBoard.addEventListener("click", () => {
      playUiClickSfx();
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.switchBoard === "function") {
        BoardEngine.switchBoard(1);
      }
    });
  }

  const btnCenterCam = document.getElementById("btn-center-cam");
  if (btnCenterCam) {
    btnCenterCam.addEventListener("click", () => {
      playUiClickSfx();
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.recenterCamera === "function") {
        BoardEngine.recenterCamera();
      }
    });
  }

  loadAllGameData();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootElementalsRuntime);
} else {
  bootElementalsRuntime();
}
