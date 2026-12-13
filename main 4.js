// ============================================================================
// ELEMENTALS — Master Runtime, Save State, CSV Loader & Encounter Orchestrator
// GDD v6.6 Architecture
// ============================================================================

const SAVE_KEY = "elementals_save_v1";

const DEFAULT_HERO_BASES = {
  mal:      { id: "mal",      name: "Mal",      role: "Berserker", element: "Fire",  baseHp: 110, baseMp: 40, baseAtk: 18, baseDef: 10, baseInt: 6,  baseSpd: 14, baseAcc: 12 },
  beefstew: { id: "beefstew", name: "Beefstew", role: "Guardian",  element: "Earth", baseHp: 140, baseMp: 35, baseAtk: 14, baseDef: 16, baseInt: 5,  baseSpd: 9,  baseAcc: 10 },
  gen:      { id: "gen",      name: "Gen",      role: "Arcanist",  element: "Water", baseHp: 90,  baseMp: 75, baseAtk: 8,  baseDef: 8,  baseInt: 20, baseSpd: 13, baseAcc: 14 },
  lambchop: { id: "lambchop", name: "Lambchop", role: "Cleric",    element: "Wind",  baseHp: 100, baseMp: 65, baseAtk: 10, baseDef: 11, baseInt: 16, baseSpd: 15, baseAcc: 13 }
};

function createDefaultSave() {
  return {
    version: "6.6",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    currentScreen: "TITLE",
    currentBoard: 1,
    currentTile: 1,
    rubies: 150,
    partyLevel: 1,
    partyXp: 0,
    nextLevelXp: 100,
    party: {
      mal:      { hp: 110, maxHp: 110, mp: 40, maxMp: 40, ko: false, statuses: [] },
      beefstew: { hp: 140, maxHp: 140, mp: 35, maxMp: 35, ko: false, statuses: [] },
      gen:      { hp: 90,  maxHp: 90,  mp: 75, maxMp: 75, ko: false, statuses: [] },
      lambchop: { hp: 100, maxHp: 100, mp: 65, maxMp: 65, ko: false, statuses: [] }
    },
    equipped: {
      mal:      { weapon: "wep_mal_t01",      armor: null, helmet: null, boots: null, ring: null, amulet: null, relics: [] },
      beefstew: { weapon: "wep_beefstew_t01", armor: null, helmet: null, boots: null, ring: null, amulet: null, relics: [] },
      gen:      { weapon: "wep_gen_t01",      armor: null, helmet: null, boots: null, ring: null, amulet: null, relics: [] },
      lambchop: { weapon: "wep_lambchop_t01", armor: null, helmet: null, boots: null, ring: null, amulet: null, relics: [] }
    },
    inventory: {
      weapons: ["wep_mal_t01", "wep_beefstew_t01", "wep_gen_t01", "wep_lambchop_t01"],
      armor: [],
      relics: [],
      consumables: [
        { id: "con_hp_pot_s", qty: 3 },
        { id: "con_mp_pot_s", qty: 2 }
      ]
    },
    defeatedBosses: [],
    clearedEvents: [],
    openedChests: [],
    visitedShops: [],
    flags: {}
  };
}

let gameState = createDefaultSave();

window.GameDB = {
  loaded: false,
  arenas: [],
  armor: [],
  combat_and_limit_breaks: [],
  consumables: [],
  enemies: [],
  enemy_abilities: [],
  enemy_scaling: [],
  forge_and_economy: [],
  hero_spells: [],
  heroes: [],
  loot_drops: [],
  primers_and_synergies: [],
  relics: [],
  status_effects: [],
  weapons: [],
  byId: {
    arenas: {},
    armor: {},
    consumables: {},
    enemies: {},
    enemy_abilities: {},
    hero_spells: {},
    heroes: {},
    relics: {},
    status_effects: {},
    weapons: {}
  },
  economy: {}
};

// ============================================================================
// WEB AUDIO MENU CLICK SFX + TITLE BGM
// ============================================================================

let uiAudioCtx = null;

function playMenuClickSfx() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!uiAudioCtx) uiAudioCtx = new AudioCtx();
    if (uiAudioCtx.state === "suspended") uiAudioCtx.resume();

    const osc = uiAudioCtx.createOscillator();
    const gain = uiAudioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, uiAudioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, uiAudioCtx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.18, uiAudioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, uiAudioCtx.currentTime + 0.085);
    osc.connect(gain);
    gain.connect(uiAudioCtx.destination);
    osc.start();
    osc.stop(uiAudioCtx.currentTime + 0.09);
  } catch (e) {}
}

window.playMenuClickSfx = playMenuClickSfx;

// ============================================================================
// CSV PARSER & LOADER (All 15 tables in assets/data/)
// ============================================================================

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (c === '"' && next === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        inQuotes = false;
      } else {
        field += c;
      }
    } else {
      if (c === '"') {
        inQuotes = true;
      } else if (c === ",") {
        row.push(field.trim());
        field = "";
      } else if (c === "\r" && next === "\n") {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = "";
        i++;
      } else if (c === "\n" || c === "\r") {
        row.push(field.trim());
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += c;
      }
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }
  if (rows.length < 2) return [];

  const headers = rows[0].map(h => h.replace(/^\uFEFF/, "").trim());
  const out = [];
  for (let r = 1; r < rows.length; r++) {
    const vals = rows[r];
    if (vals.length === 1 && vals[0] === "") continue;
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      const key = headers[c];
      let val = vals[c] !== undefined ? vals[c] : "";
      if (val !== "" && !isNaN(val) && !/^0\d+/.test(val)) {
        val = Number(val);
      }
      obj[key] = val;
    }
    out.push(obj);
  }
  return out;
}

async function loadAllGameCSVs() {
  const manifest = [
    { key: "arenas",                  file: "assets/data/arenas.csv",                  idCol: "arena_id" },
    { key: "armor",                   file: "assets/data/armor.csv",                   idCol: "item_id" },
    { key: "combat_and_limit_breaks", file: "assets/data/combat_and_limit_breaks.csv", idCol: null },
    { key: "consumables",             file: "assets/data/consumables.csv",             idCol: "item_id" },
    { key: "enemies",                 file: "assets/data/enemies.csv",                 idCol: "enemy_id" },
    { key: "enemy_abilities",         file: "assets/data/enemy_abilities.csv",         idCol: "ability_id" },
    { key: "enemy_scaling",           file: "assets/data/enemy_scaling.csv",           idCol: null },
    { key: "forge_and_economy",       file: "assets/data/forge_and_economy.csv",       idCol: null },
    { key: "hero_spells",             file: "assets/data/hero_spells.csv",             idCol: "spell_id" },
    { key: "heroes",                  file: "assets/data/heroes.csv",                  idCol: "hero_id" },
    { key: "loot_drops",              file: "assets/data/loot_drops.csv",              idCol: null },
    { key: "primers_and_synergies",   file: "assets/data/primers_and_synergies.csv",   idCol: null },
    { key: "relics",                  file: "assets/data/relics.csv",                  idCol: "relic_id" },
    { key: "status_effects",          file: "assets/data/status_effects.csv",          idCol: "status_id" },
    { key: "weapons",                 file: "assets/data/weapons.csv",                 idCol: "weapon_id" }
  ];

  const bust = Date.now();
  await Promise.all(manifest.map(async entry => {
    try {
      const res = await fetch(`${entry.file}?v=${bust}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const rows = parseCSV(text);
      window.GameDB[entry.key] = rows;
      if (entry.idCol && window.GameDB.byId[entry.key]) {
        const map = {};
        rows.forEach(r => {
          const id = r[entry.idCol];
          if (id) map[String(id).trim()] = r;
        });
        window.GameDB.byId[entry.key] = map;
      }
    } catch (err) {
      console.warn(`[GameDB] Failed to load ${entry.file}:`, err);
    }
  }));

  const econ = {};
  (window.GameDB.forge_and_economy || []).forEach(r => {
    const k = r.param_key || r.key || r.rule_key || r.id || r.setting;
    const v = r.param_val !== undefined ? r.param_val : (r.value !== undefined ? r.value : r.val);
    if (k) econ[String(k).trim()] = v;
  });
  window.GameDB.economy = econ;

  window.GameDB.loaded = true;
  syncPartyMaxStats(false);
  window.dispatchEvent(new CustomEvent("gamedb:ready", { detail: window.GameDB }));
}

window.getEconParam = function(key, fallback) {
  if (window.GameDB && window.GameDB.economy && window.GameDB.economy[key] !== undefined && window.GameDB.economy[key] !== "") {
    const v = Number(window.GameDB.economy[key]);
    return isNaN(v) ? window.GameDB.economy[key] : v;
  }
  return fallback;
};

// ============================================================================
// HERO STAT SCALING & EQUIPMENT AGGREGATION (GDD v6.6)
// ============================================================================

function getHeroCSVRow(heroId) {
  const id = String(heroId || "").toLowerCase();
  if (window.GameDB && window.GameDB.byId && window.GameDB.byId.heroes) {
    if (window.GameDB.byId.heroes[id]) return window.GameDB.byId.heroes[id];
    const match = (window.GameDB.heroes || []).find(h =>
      String(h.hero_id || h.id || h.name || "").toLowerCase() === id
    );
    if (match) return match;
  }
  return null;
}

function getHeroComputedStats(heroId) {
  const id = String(heroId || "").toLowerCase();
  const base = DEFAULT_HERO_BASES[id] || { id, name: id, role: "Hero", element: "Neutral", baseHp: 100, baseMp: 50, baseAtk: 12, baseDef: 10, baseInt: 12, baseSpd: 12, baseAcc: 12 };
  const row = getHeroCSVRow(id);
  const lvl = Math.max(1, Number(gameState.partyLevel) || 1);
  const lvlDelta = lvl - 1;

  let hp      = Number(row?.base_hp  ?? row?.hp  ?? base.baseHp);
  let mp      = Number(row?.base_mp  ?? row?.mp  ?? base.baseMp);
  let atk     = Number(row?.base_atk ?? row?.atk ?? base.baseAtk);
  let def     = Number(row?.base_def ?? row?.def ?? base.baseDef);
  let intStat = Number(row?.base_int ?? row?.int ?? base.baseInt);
  let spd     = Number(row?.base_spd ?? row?.spd ?? base.baseSpd);
  let acc     = Number(row?.base_acc ?? row?.acc ?? base.baseAcc);

  hp      += Math.round(lvlDelta * Number(row?.hp_per_lvl  ?? row?.hp_growth  ?? getEconParam("LVL_HP_GROWTH", 14)));
  mp      += Math.round(lvlDelta * Number(row?.mp_per_lvl  ?? row?.mp_growth  ?? getEconParam("LVL_MP_GROWTH", 6)));
  atk     += Math.round(lvlDelta * Number(row?.atk_per_lvl ?? row?.atk_growth ?? getEconParam("LVL_ATK_GROWTH", 2.5)));
  def     += Math.round(lvlDelta * Number(row?.def_per_lvl ?? row?.def_growth ?? getEconParam("LVL_DEF_GROWTH", 2)));
  intStat += Math.round(lvlDelta * Number(row?.int_per_lvl ?? row?.int_growth ?? getEconParam("LVL_INT_GROWTH", 2.5)));
  spd     += Math.round(lvlDelta * Number(row?.spd_per_lvl ?? row?.spd_growth ?? getEconParam("LVL_SPD_GROWTH", 1)));
  acc     += Math.round(lvlDelta * Number(row?.acc_per_lvl ?? row?.acc_growth ?? getEconParam("LVL_ACC_GROWTH", 1)));

  const eq = (gameState.equipped && gameState.equipped[id]) || {};
  const addStat = (statKey, val) => {
    const n = Number(val) || 0;
    if (!n || !statKey) return;
    const k = String(statKey).toUpperCase();
    if (k === "HP" || k === "MAX_HP") hp += n;
    else if (k === "MP" || k === "MAX_MP") mp += n;
    else if (k === "ATK") atk += n;
    else if (k === "DEF") def += n;
    else if (k === "INT") intStat += n;
    else if (k === "SPD") spd += n;
    else if (k === "ACC") acc += n;
  };

  if (eq.weapon && window.GameDB?.byId?.weapons?.[eq.weapon]) {
    const w = window.GameDB.byId.weapons[eq.weapon];
    atk     += Number(w.atk_bonus || 0);
    intStat += Number(w.int_bonus || 0);
    def     += Number(w.def_bonus || 0);
    hp      += Number(w.hp_bonus  || 0);
    spd     += Number(w.spd_bonus || 0);
    acc     += Number(w.acc_bonus || 0);
  }

  ["armor", "helmet", "boots", "ring", "amulet"].forEach(slot => {
    const itemId = eq[slot];
    if (itemId && window.GameDB?.byId?.armor?.[itemId]) {
      const a = window.GameDB.byId.armor[itemId];
      addStat(a.primary_stat, a.primary_val);
      addStat(a.secondary_stat, a.secondary_val);
    }
  });

  (eq.relics || []).forEach(relId => {
    if (relId && window.GameDB?.byId?.relics?.[relId]) {
      const r = window.GameDB.byId.relics[relId];
      addStat(r.primary_stat_key, r.primary_stat_val);
    }
  });

  return {
    id,
    name: row?.hero_name || row?.name || base.name,
    role: row?.role || row?.class || base.role,
    element: row?.element || base.element,
    maxHp: Math.max(1, hp),
    maxMp: Math.max(0, mp),
    atk: Math.max(1, atk),
    def: Math.max(0, def),
    int: Math.max(1, intStat),
    spd: Math.max(1, spd),
    acc: Math.max(1, acc)
  };
}

function syncPartyMaxStats(fullHeal = false) {
  if (!gameState.party) gameState.party = createDefaultSave().party;
  ["mal", "beefstew", "gen", "lambchop"].forEach(id => {
    const stats = getHeroComputedStats(id);
    if (!gameState.party[id]) {
      gameState.party[id] = { hp: stats.maxHp, maxHp: stats.maxHp, mp: stats.maxMp, maxMp: stats.maxMp, ko: false, statuses: [] };
    }
    const p = gameState.party[id];
    const hpDiff = stats.maxHp - (p.maxHp || stats.maxHp);
    const mpDiff = stats.maxMp - (p.maxMp || stats.maxMp);
    p.maxHp = stats.maxHp;
    p.maxMp = stats.maxMp;
    if (fullHeal) {
      p.hp = stats.maxHp;
      p.mp = stats.maxMp;
      p.ko = false;
      p.statuses = [];
    } else {
      if (hpDiff > 0 && !p.ko) p.hp = Math.min(p.maxHp, (p.hp || 0) + hpDiff);
      if (mpDiff > 0) p.mp = Math.min(p.maxMp, (p.mp || 0) + mpDiff);
      if (p.hp > p.maxHp) p.hp = p.maxHp;
      if (p.mp > p.maxMp) p.mp = p.maxMp;
    }
  });
}

function getNextLevelXp(level) {
  const base = getEconParam("XP_BASE", 100);
  const mult = getEconParam("XP_LEVEL_MULT", 1.35);
  return Math.round(base * Math.pow(mult, Math.max(0, level - 1)));
}

function grantPartyXp(amount) {
  const xp = Math.max(0, Math.round(Number(amount) || 0));
  if (!xp) return { leveledUp: false, levelsGained: 0 };
  gameState.partyXp = (Number(gameState.partyXp) || 0) + xp;
  gameState.nextLevelXp = getNextLevelXp(gameState.partyLevel || 1);

  let levelsGained = 0;
  const maxLvl = getEconParam("MAX_PARTY_LEVEL", 50);
  while (gameState.partyLevel < maxLvl && gameState.partyXp >= gameState.nextLevelXp) {
    gameState.partyXp -= gameState.nextLevelXp;
    gameState.partyLevel += 1;
    levelsGained += 1;
    gameState.nextLevelXp = getNextLevelXp(gameState.partyLevel);
  }

  if (levelsGained > 0) syncPartyMaxStats(true);
  saveGameState();
  return { leveledUp: levelsGained > 0, levelsGained, newLevel: gameState.partyLevel };
}

window.getHeroComputedStats = getHeroComputedStats;
window.syncPartyMaxStats = syncPartyMaxStats;
window.grantPartyXp = grantPartyXp;

window.startCombatEncounter = function(options = {}) {
  const {
    type = "BATTLE",
    boardId = gameState.currentBoard || 1,
    tileId = gameState.currentTile || 1,
    enemyIds = null,
    isMimic = false,
    onVictory = null,
    onDefeat = null
  } = options;

  syncPartyMaxStats(false);

  if (window.CombatSystem && typeof window.CombatSystem.start === "function") {
    window.CombatSystem.start({
      type,
      boardId,
      tileId,
      enemyIds,
      isMimic,
      onVictory: (summary) => {
        saveGameState();
        if (typeof onVictory === "function") onVictory(summary);
      },
      onDefeat: (summary) => {
        saveGameState();
        if (typeof onDefeat === "function") onDefeat(summary);
      }
    });
  } else {
    console.warn("[Combat] CombatSystem not loaded yet; resolving fallback.");
    if (typeof onVictory === "function") onVictory({ fallback: true });
  }
};

// ============================================================================
// SAVE / LOAD / EXPORT / IMPORT
// ============================================================================

function saveGameState() {
  try {
    gameState.updatedAt = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
    const btnCont = document.getElementById("btn-continue");
    if (btnCont) btnCont.disabled = false;
  } catch (e) {
    console.warn("Save failed:", e);
  }
}

function loadGameState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return false;
    const base = createDefaultSave();
    gameState = {
      ...base,
      ...parsed,
      party: { ...base.party, ...(parsed.party || {}) },
      equipped: { ...base.equipped, ...(parsed.equipped || {}) },
      inventory: {
        ...base.inventory,
        ...(parsed.inventory || {})
      }
    };
    return true;
  } catch (e) {
    console.warn("Load failed:", e);
    return false;
  }
}

window.saveGameState = saveGameState;
window.loadGameState = loadGameState;
Object.defineProperty(window, "gameState", {
  get() { return gameState; },
  set(v) { gameState = v; }
});

// ============================================================================
// SCREEN NAVIGATION & TITLE BGM SYNC
// ============================================================================

function updateAudioButtonVisual() {
  const btnAudio = document.getElementById("btn-title-audio");
  const bgm = document.getElementById("title-bgm");
  if (!btnAudio || !bgm) return;
  const isPlaying = !bgm.paused && !bgm.muted;
  btnAudio.classList.toggle("muted", !isPlaying);
  btnAudio.setAttribute("aria-pressed", isPlaying ? "true" : "false");
}

function tryStartTitleBgm() {
  const bgm = document.getElementById("title-bgm");
  if (!bgm || bgm.dataset.userMuted === "1") {
    updateAudioButtonVisual();
    return;
  }
  bgm.muted = false;
  bgm.volume = 0.75;
  const p = bgm.play();
  if (p && typeof p.then === "function") {
    p.then(updateAudioButtonVisual).catch(() => {
      updateAudioButtonVisual();
    });
  } else {
    updateAudioButtonVisual();
  }
}

function showScreen(screenName) {
  gameState.currentScreen = screenName;
  const titleEl = document.getElementById("ui-title");
  const boardEl = document.getElementById("ui-board");
  const combatEl = document.getElementById("ui-combat");

  if (titleEl) titleEl.classList.toggle("active", screenName === "TITLE");
  if (boardEl) boardEl.classList.toggle("active", screenName === "BOARD");
  if (combatEl && screenName !== "COMBAT") combatEl.style.display = "none";

  const bgm = document.getElementById("title-bgm");
  if (bgm) {
    if (screenName === "TITLE") {
      tryStartTitleBgm();
    } else {
      bgm.pause();
    }
  }

  if (screenName === "BOARD" && typeof window.initOrResumeBoard === "function") {
    window.initOrResumeBoard();
  }
}

window.showScreen = showScreen;

// ============================================================================
// INITIALIZATION (Runs immediately if DOM is already loaded!)
// ============================================================================

let runtimeBooted = false;

function bootElementalsRuntime() {
  if (runtimeBooted) return;
  runtimeBooted = true;

  const hasSave = loadGameState();
  const btnContinue = document.getElementById("btn-continue");
  const btnNewGame  = document.getElementById("btn-new-game");
  const btnMenu     = document.getElementById("btn-menu");
  const btnCredits  = document.getElementById("btn-credits");
  const btnAudio    = document.getElementById("btn-title-audio");
  const bgm         = document.getElementById("title-bgm");
  const titleVideo  = document.getElementById("title-bg-video");

  // Ensure looping title video plays smoothly on mobile Safari
  if (titleVideo) {
    titleVideo.muted = true;
    titleVideo.playsInline = true;
    titleVideo.play().catch(() => {});
  }

  if (btnContinue) {
    btnContinue.disabled = !hasSave;
    btnContinue.addEventListener("click", () => {
      playMenuClickSfx();
      if (loadGameState()) {
        syncPartyMaxStats(false);
        showScreen("BOARD");
      }
    });
  }

  if (btnNewGame) {
    btnNewGame.addEventListener("click", () => {
      playMenuClickSfx();
      gameState = createDefaultSave();
      syncPartyMaxStats(true);
      saveGameState();
      showScreen("BOARD");
    });
  }

  if (btnAudio && bgm) {
    // Default to muted icon until audio actually starts playing
    updateAudioButtonVisual();
    bgm.addEventListener("play", updateAudioButtonVisual);
    bgm.addEventListener("pause", updateAudioButtonVisual);

    btnAudio.addEventListener("click", (e) => {
      e.stopPropagation();
      playMenuClickSfx();
      if (bgm.paused || bgm.muted) {
        delete bgm.dataset.userMuted;
        bgm.muted = false;
        bgm.volume = 0.75;
        bgm.play().then(updateAudioButtonVisual).catch(() => {
          // Fallback path if user stored bgm_title.mp3 under assets/audio/
          if (!bgm.dataset.triedFallback) {
            bgm.dataset.triedFallback = "1";
            bgm.src = "assets/audio/bgm_title.mp3";
            bgm.load();
            bgm.play().then(updateAudioButtonVisual).catch(updateAudioButtonVisual);
          }
        });
      } else {
        bgm.dataset.userMuted = "1";
        bgm.pause();
        updateAudioButtonVisual();
      }
    });

    // Unlock audio on first user tap anywhere on the title screen (unless user explicitly muted it)
    const unlockOnFirstTap = () => {
      if (gameState.currentScreen === "TITLE" && bgm.paused && bgm.dataset.userMuted !== "1") {
        tryStartTitleBgm();
      }
      document.removeEventListener("pointerdown", unlockOnFirstTap);
      document.removeEventListener("touchstart", unlockOnFirstTap);
    };
    document.addEventListener("pointerdown", unlockOnFirstTap, { passive: true });
    document.addEventListener("touchstart", unlockOnFirstTap, { passive: true });
  }

  // Menu Modal (Export / Import Save)
  const modalMenu = document.getElementById("modal-menu");
  const saveBox   = document.getElementById("save-code-box");
  const saveStat  = document.getElementById("save-status");

  if (btnMenu && modalMenu) {
    btnMenu.addEventListener("click", () => {
      playMenuClickSfx();
      if (saveStat) saveStat.textContent = "";
      modalMenu.classList.remove("hidden");
    });
  }
  document.getElementById("btn-close-menu")?.addEventListener("click", () => {
    playMenuClickSfx();
    modalMenu?.classList.add("hidden");
  });
  document.getElementById("btn-export-save")?.addEventListener("click", () => {
    playMenuClickSfx();
    try {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(gameState))));
      if (saveBox) {
        saveBox.value = code;
        saveBox.select();
      }
      navigator.clipboard?.writeText(code).catch(() => {});
      if (saveStat) saveStat.textContent = "Save code copied to clipboard!";
    } catch (e) {
      if (saveStat) saveStat.textContent = "Failed to export save code.";
    }
  });
  document.getElementById("btn-import-save")?.addEventListener("click", () => {
    playMenuClickSfx();
    try {
      const raw = (saveBox?.value || "").trim();
      if (!raw) return;
      const json = decodeURIComponent(escape(atob(raw)));
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed !== "object") throw new Error("Invalid save");
      gameState = { ...createDefaultSave(), ...parsed };
      syncPartyMaxStats(false);
      saveGameState();
      if (saveStat) saveStat.textContent = "Save loaded successfully!";
    } catch (e) {
      if (saveStat) saveStat.textContent = "Invalid save code.";
    }
  });

  // Credits Modal
  const modalCredits = document.getElementById("modal-credits");
  btnCredits?.addEventListener("click", () => {
    playMenuClickSfx();
    modalCredits?.classList.remove("hidden");
  });
  document.getElementById("btn-close-credits")?.addEventListener("click", () => {
    playMenuClickSfx();
    modalCredits?.classList.add("hidden");
  });

  // Board -> Title button
  document.getElementById("btn-board-title")?.addEventListener("click", () => {
    playMenuClickSfx();
    saveGameState();
    showScreen("TITLE");
  });

  // Load all 15 CSV tables in assets/data/
  loadAllGameCSVs();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootElementalsRuntime);
} else {
  bootElementalsRuntime();
}
