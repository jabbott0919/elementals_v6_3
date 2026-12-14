// main.js — Core State, CSV Loader, Save System, Framed Portraits & BoardEngine Loop

const SAVE_KEY = "elementals_v6_save";

const GAME_STATE = {
  TITLE: "TITLE",
  BOARD: "BOARD",
  COMBAT: "COMBAT",
  SHOP: "SHOP",
  EVENT: "EVENT",
  REST: "REST",
  LOOT: "LOOT"
};

let currentState = GAME_STATE.TITLE;
window.GAME_STATE = GAME_STATE;
window.currentState = currentState;

const PORTRAIT_MAP = {
  mal: "assets/heroes/portraits/portrait_mal.png",
  gen: "assets/heroes/portraits/portrait_gen.png",
  beefstew: "assets/heroes/portraits/portrait_beefstew.png",
  lambchop: "assets/heroes/portraits/portrait_lambchop.png"
};

window.getHeroPortraitPath = function (heroId) {
  const key = String(heroId || "").toLowerCase().replace(/^hero_/, "");
  return PORTRAIT_MAP[key] || "assets/heroes/portraits/portrait_mal.png";
};

function createDefaultSave() {
  return {
    version: "6.8",
    boardIndex: 1,
    tileIndex: 1,
    level: 1,
    xp: 0,
    rubies: 150,
    audioMuted: false,
    party: [
      {
        id: "mal",
        hero_id: "HERO_MAL",
        name: "Mal",
        title: "Radiant Vanguard",
        primary_element: "Fire",
        secondary_element: "Holy",
        sub_element: "Radiation",
        elements: ["Fire", "Holy"],
        hp: 130,
        maxHp: 130,
        mp: 60,
        maxMp: 60,
        lb: 0,
        atk: 24,
        matk: 24,
        def: 14,
        mres: 14,
        spd: 16,
        portrait: PORTRAIT_MAP.mal,
        weaponId: "WPN_MAL_T01",
        armor: {},
        statuses: []
      },
      {
        id: "gen",
        hero_id: "HERO_GEN",
        name: "Gen",
        title: "Frostwind Ranger",
        primary_element: "Water",
        secondary_element: "Wind",
        sub_element: "Ice",
        elements: ["Water", "Wind"],
        hp: 115,
        maxHp: 115,
        mp: 75,
        maxMp: 75,
        lb: 0,
        atk: 22,
        matk: 22,
        def: 12,
        mres: 16,
        spd: 20,
        portrait: PORTRAIT_MAP.gen,
        weaponId: "WPN_GEN_T01",
        armor: {},
        statuses: []
      },
      {
        id: "beefstew",
        hero_id: "HERO_BEEFSTEW",
        name: "Beefstew",
        title: "Thunderstone Sentinel",
        primary_element: "Earth",
        secondary_element: "Lightning",
        sub_element: "None",
        elements: ["Earth", "Lightning"],
        hp: 165,
        maxHp: 165,
        mp: 45,
        maxMp: 45,
        lb: 0,
        atk: 28,
        matk: 20,
        def: 20,
        mres: 13,
        spd: 12,
        portrait: PORTRAIT_MAP.beefstew,
        weaponId: "WPN_BEEFSTEW_T01",
        armor: {},
        statuses: []
      },
      {
        id: "lambchop",
        hero_id: "HERO_LAMBCHOP",
        name: "Lambchop",
        title: "Voidweaver Cleric",
        primary_element: "Dark",
        secondary_element: "Void",
        sub_element: "None",
        elements: ["Dark", "Void"],
        hp: 110,
        maxHp: 110,
        mp: 80,
        maxMp: 80,
        lb: 0,
        atk: 19,
        matk: 26,
        def: 11,
        mres: 18,
        spd: 18,
        portrait: PORTRAIT_MAP.lambchop,
        weaponId: "WPN_LAMBCHOP_T01",
        armor: {},
        statuses: []
      }
    ],
    inventory: {
      consumables: { CONS_01: 3, CONS_02: 2 },
      weapons: ["WPN_MAL_T01", "WPN_GEN_T01", "WPN_BEEFSTEW_T01", "WPN_LAMBCHOP_T01"],
      armor: [],
      relics: []
    },
    equippedRelics: [],
    armoryUnlocked: {
      WPN_MAL_T01: true,
      WPN_GEN_T01: true,
      WPN_BEEFSTEW_T01: true,
      WPN_LAMBCHOP_T01: true
    },
    slotTemper: {},
    bossesDefeated: {},
    lootedChests: {}
  };
}

let saveData = createDefaultSave();
window.saveData = saveData;
window.GameState = saveData;
window.gameState = saveData;

window.GameData = {
  ready: false,
  heroes: [],
  weapons: [],
  armor: [],
  relics: [],
  consumables: [],
  heroSpells: [],
  combatRules: [],
  statusEffects: [],
  primers: [],
  enemyScaling: [],
  arenas: [],
  enemies: [],
  enemyAbilities: [],
  lootDrops: [],
  economy: [],
  tables: {}
};

window.GameDB = {
  get tables() {
    return window.GameData.tables;
  }
};

// ==================== CSV PARSER & LOADER ====================
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field.trim());
        field = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && next === "\n") i++;
        row.push(field.trim());
        if (row.some(c => c !== "")) rows.push(row);
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field.trim());
    if (row.some(c => c !== "")) rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.replace(/^\uFEFF/, "").trim());
  return rows.slice(1).map(r => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = r[idx] !== undefined ? r[idx] : ""; });
    return obj;
  });
}

async function fetchCSV(candidates) {
  for (const path of candidates) {
    try {
      const res = await fetch(path);
      if (res.ok) {
        const txt = await res.text();
        if (txt && !txt.trim().startsWith("<!DOCTYPE")) {
          return parseCSV(txt);
        }
      }
    } catch (e) {}
  }
  return [];
}

async function loadAllGameData() {
  const [
    heroes, weapons, armor, relics, consumables,
    heroSpells, combatRules, statusEffects, primers, enemyScaling,
    arenas, enemies, enemyAbilities, lootDrops, economy
  ] = await Promise.all([
    fetchCSV(["assets/data/heroes.csv"]),
    fetchCSV(["assets/data/weapons.csv", "assets/data/elementals_weapons_v6.5.csv"]),
    fetchCSV(["assets/data/armor.csv", "assets/data/elementals_equipment_v6.3.csv"]),
    fetchCSV(["assets/data/relics.csv", "assets/data/elementals_mastery_relics_v6.5.csv"]),
    fetchCSV(["assets/data/consumables.csv", "assets/data/elementals_consumables_v6.2.csv"]),
    fetchCSV(["assets/data/hero_spells.csv"]),
    fetchCSV(["assets/data/combat_and_limit_breaks.csv"]),
    fetchCSV(["assets/data/status_effects.csv"]),
    fetchCSV(["assets/data/primers_and_synergies.csv"]),
    fetchCSV(["assets/data/enemy_scaling.csv"]),
    fetchCSV(["assets/data/arenas.csv"]),
    fetchCSV(["assets/data/enemies.csv"]),
    fetchCSV(["assets/data/enemy_abilities.csv"]),
    fetchCSV(["assets/data/loot_drops.csv", "assets/data/elementals_loot_drops_v6.2.csv"]),
    fetchCSV(["assets/data/forge_and_economy.csv"])
  ]);

  const tablesMap = {
    heroes,
    weapons,
    armor,
    relics,
    consumables,
    hero_spells: heroSpells,
    combat_and_limit_breaks: combatRules,
    status_effects: statusEffects,
    primers_and_synergies: primers,
    enemy_scaling: enemyScaling,
    arenas,
    enemies,
    enemy_abilities: enemyAbilities,
    loot_drops: lootDrops,
    forge_and_economy: economy
  };

  Object.assign(window.GameData, {
    ready: true,
    heroes, weapons, armor, relics, consumables,
    heroSpells, combatRules, statusEffects, primers, enemyScaling,
    arenas, enemies, enemyAbilities, lootDrops, economy,
    tables: tablesMap
  });

  syncPartyMaxStats(false);
}

window.getEconParam = function (ruleId, fallbackVal = 0) {
  const row = (window.GameData.economy || []).find(
    r => (r.rule_id || r.param_id || "").toUpperCase() === String(ruleId).toUpperCase()
  );
  if (!row) return fallbackVal;
  const raw = row.threshold_value || row.primary_bonus || row.pct_bonus || row.ruby_cost || row.formula_or_value || row.value;
  const num = parseFloat(raw);
  return isNaN(num) ? fallbackVal : num;
};

// ==================== SAVE / LOAD PERSISTENCE ====================
function normalizeSave(raw) {
  const base = createDefaultSave();
  if (!raw || typeof raw !== "object") return base;
  const merged = Object.assign(base, raw);

  if (!Array.isArray(merged.party) || merged.party.length !== 4) {
    merged.party = base.party;
  } else {
    merged.party.forEach((h, i) => {
      const defHero = base.party[i];
      h.id = h.id || defHero.id;
      h.hero_id = h.hero_id || defHero.hero_id;
      h.name = h.name || defHero.name;
      h.title = h.title || defHero.title;
      h.primary_element = defHero.primary_element;
      h.secondary_element = defHero.secondary_element;
      h.sub_element = defHero.sub_element;
      h.elements = defHero.elements;
      h.portrait = PORTRAIT_MAP[h.id.toLowerCase()] || defHero.portrait;
      if (!h.weaponId) h.weaponId = defHero.weaponId;
      if (!h.armor || typeof h.armor !== "object") h.armor = {};
      if (!Array.isArray(h.statuses)) h.statuses = [];
    });
  }

  if (!merged.inventory || typeof merged.inventory !== "object") {
    merged.inventory = base.inventory;
  }
  if (!merged.inventory.consumables || Array.isArray(merged.inventory.consumables)) {
    merged.inventory.consumables = Object.assign({}, base.inventory.consumables);
  }
  if (!Array.isArray(merged.inventory.weapons)) merged.inventory.weapons = base.inventory.weapons.slice();
  if (!Array.isArray(merged.inventory.armor)) merged.inventory.armor = [];
  if (!Array.isArray(merged.inventory.relics)) merged.inventory.relics = [];

  if (Array.isArray(merged.armoryUnlocked)) {
    const map = Object.assign({}, base.armoryUnlocked);
    merged.armoryUnlocked.forEach(id => { if (id) map[id] = true; });
    merged.armoryUnlocked = map;
  } else if (!merged.armoryUnlocked || typeof merged.armoryUnlocked !== "object") {
    merged.armoryUnlocked = Object.assign({}, base.armoryUnlocked);
  }

  if (!merged.slotTemper || typeof merged.slotTemper !== "object") merged.slotTemper = {};
  if (!merged.bossesDefeated || typeof merged.bossesDefeated !== "object") merged.bossesDefeated = {};
  if (!merged.lootedChests || typeof merged.lootedChests !== "object") merged.lootedChests = {};

  merged.boardIndex = Number(merged.boardIndex) || 1;
  merged.tileIndex = Number(merged.tileIndex) || 1;
  merged.level = Math.min(25, Math.max(1, Number(merged.level) || 1));
  merged.xp = Math.min(4575, Math.max(0, Number(merged.xp) || 0));
  merged.rubies = Math.max(0, Number(merged.rubies ?? 150));
  return merged;
}

function bindSaveGlobals(obj) {
  saveData = obj;
  window.saveData = saveData;
  window.GameState = saveData;
  window.gameState = saveData;
}

function writeLocalSave(dataObj) {
  if (dataObj) {
    bindSaveGlobals(normalizeSave(dataObj));
  }
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  } catch (e) {}
  updateContinueButton();
}
window.writeLocalSave = writeLocalSave;
window.saveGame = () => writeLocalSave(saveData);

function readLocalSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return normalizeSave(JSON.parse(raw));
  } catch (e) {
    return null;
  }
}

function updateContinueButton() {
  const btn = document.getElementById("btn-continue");
  if (!btn) return;
  const existing = readLocalSave();
  btn.disabled = !existing;
}

// ==================== HERO STATS & PROGRESSION (GDD Vol 1 & Vol 6) ====================
window.getHeroComputedStats = function (hero) {
  const lvl = Math.min(25, Math.max(1, Number(saveData.level || 1)));
  const shortId = String(hero.id || "").toLowerCase().replace(/^hero_/, "");
  const canonicalId = "HERO_" + shortId.toUpperCase();

  const row = (window.GameData.heroes || []).find(
    r => String(r.hero_id || "").toUpperCase() === canonicalId || String(r.hero_name || "").toLowerCase() === shortId
  );

  const baseHp = row ? Number(row.base_hp || 120) : (hero.maxHp || 120);
  const baseMp = row ? Number(row.base_mp || 60) : (hero.maxMp || 60);
  const baseAtk = row ? Number(row.base_atk || 20) : (hero.atk || 20);
  const baseDef = row ? Number(row.base_def || 12) : (hero.def || 12);
  const baseMres = row ? Number(row.base_mres || 12) : (hero.mres || 12);
  const baseSpd = row ? Number(row.base_spd || 15) : (hero.spd || 15);

  const hpGrowth = row && row.hp_growth ? Number(row.hp_growth) : 0.12;
  const mpGrowth = row && row.mp_growth ? Number(row.mp_growth) : 0.08;
  const atkGrowth = row && row.atk_growth ? Number(row.atk_growth) : 0.12;
  const defGrowth = row && row.def_growth ? Number(row.def_growth) : 0.12;
  const mresGrowth = row && row.mres_growth ? Number(row.mres_growth) : 0.12;
  const spdGrowth = row && row.spd_growth ? Number(row.spd_growth) : 0.8;

  const stats = {
    maxHp: Math.round(baseHp * (1 + (lvl - 1) * hpGrowth)),
    maxMp: Math.round(baseMp * (1 + (lvl - 1) * mpGrowth)),
    atk: Math.round(baseAtk * (1 + (lvl - 1) * atkGrowth)),
    matk: Math.round(baseAtk * (1 + (lvl - 1) * atkGrowth)),
    def: Math.round(baseDef * (1 + (lvl - 1) * defGrowth)),
    mres: Math.round(baseMres * (1 + (lvl - 1) * mresGrowth)),
    spd: Math.round(baseSpd + (lvl - 1) * spdGrowth)
  };

  if (hero.weaponId) {
    const wpn = (window.GameData.weapons || []).find(
      w => (w.weapon_id || w.item_id) === hero.weaponId
    );
    if (wpn) {
      const wAtk = Number(wpn.base_atk || wpn.atk_bonus || 0);
      stats.atk += wAtk;
      stats.matk += wAtk;
      const bType = String(wpn.bonus_stat_type || "").toUpperCase();
      const bVal = Number(wpn.bonus_stat_value || 0);
      if (bType === "HP") stats.maxHp += bVal;
      else if (bType === "MP") stats.maxMp += bVal;
      else if (bType === "ATK") stats.atk += bVal;
      else if (bType === "MATK" || bType === "INT") stats.matk += bVal;
      else if (bType === "DEF") stats.def += bVal;
      else if (bType === "MRES") stats.mres += bVal;
      else if (bType === "SPD") stats.spd += bVal;
    }
  }

  return stats;
};

window.syncPartyMaxStats = function (fullHeal = false) {
  if (!saveData || !Array.isArray(saveData.party)) return;
  saveData.party.forEach(h => {
    const st = window.getHeroComputedStats(h);
    h.maxHp = st.maxHp;
    h.maxMp = st.maxMp;
    h.atk = st.atk;
    h.matk = st.matk;
    h.def = st.def;
    h.mres = st.mres;
    h.spd = st.spd;
    if (fullHeal) {
      h.hp = h.maxHp;
      h.mp = h.maxMp;
    } else {
      h.hp = Math.min(h.maxHp, h.hp ?? h.maxHp);
      h.mp = Math.min(h.maxMp, h.mp ?? h.maxMp);
    }
  });
};

// GDD Vol 1 Section 1.3: Level 1-25 XP Curve (4,575 cumulative XP cap)
const MAX_LEVEL = 25;
const MAX_CUMULATIVE_XP = 4575;

function getRequiredXpForLevel(lvl) {
  if (lvl >= MAX_LEVEL) return Infinity;
  return Math.round(75 + (lvl - 1) * 9.5);
}

window.grantPartyXp = function (amount) {
  const gain = Math.max(0, Math.round(Number(amount || 0)));
  if (!gain || !saveData) return { xpGained: 0, leveledUp: false, newLevel: saveData.level || 1 };

  const prevLevel = Number(saveData.level || 1);
  saveData.xp = Math.min(MAX_CUMULATIVE_XP, (saveData.xp || 0) + gain);

  let leveled = false;
  while ((saveData.level || 1) < MAX_LEVEL) {
    const req = getRequiredXpForLevel(saveData.level || 1);
    const cumulativeThreshold = Math.round(((saveData.level || 1) / MAX_LEVEL) * MAX_CUMULATIVE_XP);
    if (saveData.xp >= cumulativeThreshold && saveData.xp >= req) {
      saveData.level = (saveData.level || 1) + 1;
      leveled = true;
    } else {
      break;
    }
  }

  if (leveled) {
    window.syncPartyMaxStats(true);
    window.showToast(`🎉 Party reached Level ${saveData.level}! HP & MP restored!`);
  }
  updateBoardHud();
  return { xpGained: gain, leveledUp: leveled, newLevel: saveData.level || prevLevel };
};
window.grantPartyXP = window.grantPartyXp;

// ==================== COMBAT BRIDGE (board.js & loot.js -> CombatEngine) ====================
window.startCombatEncounter = function (opts = {}) {
  const bId = Number(opts.boardId || opts.boardIndex || (saveData && saveData.boardIndex) || 1);
  const encType = String(opts.type || "BATTLE").toUpperCase();
  const forcedEnemyId = opts.enemyId || (Array.isArray(opts.enemyIds) && opts.enemyIds[0]) || null;

  setScreen(GAME_STATE.COMBAT);

  if (window.CombatEngine && typeof window.CombatEngine.start === "function") {
    window.CombatEngine.start({
      type: encType,
      boardIndex: bId,
      tileId: Number(opts.tileId || (saveData && saveData.tileIndex) || 1),
      enemyId: forcedEnemyId,
      onVictory: opts.onVictory,
      onDefeat: opts.onDefeat
    });
  } else {
    window.showToast("⚠️ CombatEngine missing: check combat.js");
    setScreen(GAME_STATE.BOARD);
  }
};

// ==================== SCREEN & HUD MANAGEMENT ====================
const BOARD_NAMES = {
  1: "Board 1: Verdant Wilds",
  2: "Board 2: Sunken Mire",
  3: "Board 3: Molten Caldera",
  4: "Board 4: Celestial Skylands",
  5: "Board 5: The Void Citadel"
};

function setScreen(nextScreen) {
  let normalized = String(nextScreen || GAME_STATE.TITLE).toUpperCase();
  if (normalized === "UI-TITLE") normalized = GAME_STATE.TITLE;
  if (normalized === "UI-BOARD") normalized = GAME_STATE.BOARD;
  if (normalized === "UI-COMBAT") normalized = GAME_STATE.COMBAT;

  currentState = normalized;
  window.currentState = currentState;

  const uiTitle = document.getElementById("ui-title");
  const uiBoard = document.getElementById("ui-board");
  const uiCombat = document.getElementById("ui-combat");

  if (uiTitle) uiTitle.style.display = nextScreen === GAME_STATE.TITLE || normalized === GAME_STATE.TITLE ? "flex" : "none";
  if (uiBoard) uiBoard.style.display = nextScreen === GAME_STATE.BOARD || normalized === GAME_STATE.BOARD ? "flex" : "none";
  if (uiCombat) uiCombat.style.display = nextScreen === GAME_STATE.COMBAT || normalized === GAME_STATE.COMBAT ? "flex" : "none";

  if (normalized === GAME_STATE.BOARD) {
    updateBoardHud();
    if (typeof BoardEngine !== "undefined" && typeof BoardEngine.syncFromSave === "function") {
      BoardEngine.syncFromSave();
    }
  }
}
window.setScreen = setScreen;

function renderBoardPartyStrip() {
  const strip = document.getElementById("board-party-strip");
  if (!strip || !saveData || !Array.isArray(saveData.party)) return;

  strip.innerHTML = saveData.party.map(h => {
    const hpPct = Math.max(0, Math.min(100, Math.round(((h.hp || 0) / Math.max(1, h.maxHp || 1)) * 100)));
    const mpPct = Math.max(0, Math.min(100, Math.round(((h.mp || 0) / Math.max(1, h.maxMp || 1)) * 100)));
    const portraitSrc = window.getHeroPortraitPath(h.id);
    return `
      <div class="board-hero-chip ${h.hp <= 0 ? "ko" : ""}">
        <img class="board-hero-avatar" src="${portraitSrc}" alt="${h.name}" />
        <div class="board-hero-info">
          <div class="board-hero-name">${h.name}</div>
          <div class="mini-bar hp"><div style="width:${hpPct}%"></div></div>
          <div class="mini-bar mp"><div style="width:${mpPct}%"></div></div>
        </div>
      </div>
    `;
  }).join("");
}

function updateBoardHud() {
  if (!saveData) return;
  const bNum = Number(saveData.boardIndex || 1);
  const elBoard = document.getElementById("hud-board-name");
  const elTile = document.getElementById("hud-tile-num");
  const elRubies = document.getElementById("hud-rubies");
  const elLevel = document.getElementById("hud-level");

  if (elBoard) elBoard.textContent = BOARD_NAMES[bNum] || `Board ${bNum}`;
  if (elTile) elTile.textContent = String(saveData.tileIndex || 1);
  if (elRubies) elRubies.textContent = String(saveData.rubies ?? 0);
  if (elLevel) elLevel.textContent = String(saveData.level || 1);

  renderBoardPartyStrip();
}
window.updateBoardHud = updateBoardHud;

// ==================== TOAST & PEDDLER BRIDGE ====================
window.showToast = function (msg) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const pill = document.createElement("div");
  pill.className = "toast-pill";
  pill.textContent = msg;
  container.appendChild(pill);
  setTimeout(() => {
    pill.classList.add("fade-out");
    setTimeout(() => pill.remove(), 350);
  }, 2400);
};

window.openPeddlerModal = function (deals, onComplete) {
  const modal = document.getElementById("modal-peddler");
  const list = document.getElementById("peddler-deals-list");
  const rubyVal = document.getElementById("peddler-ruby-val");
  const leaveBtn = document.getElementById("btn-peddler-leave");
  if (!modal || !list) {
    if (typeof onComplete === "function") onComplete();
    return;
  }

  const refreshDeals = () => {
    if (rubyVal) rubyVal.textContent = String(saveData.rubies || 0);
    list.innerHTML = (deals || []).map((d, idx) => `
      <div class="shop-item-row">
        <div>
          <div class="shop-item-title">${d.name}</div>
          <div class="shop-item-sub">${d.desc || "Rare Astral Bargain"}</div>
        </div>
        <button type="button" class="hud-chip-btn peddler-buy-btn" data-idx="${idx}" ${d.sold || (saveData.rubies || 0) < d.price ? "disabled" : ""}>
          ${d.sold ? "TAKEN" : (d.price === 0 ? "ACCEPT" : `◆ ${d.price}`)}
        </button>
      </div>
    `).join("");

    list.querySelectorAll(".peddler-buy-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const deal = deals[Number(btn.dataset.idx)];
        if (!deal || deal.sold || (saveData.rubies || 0) < deal.price) return;
        saveData.rubies -= deal.price;
        deal.sold = true;
        if (typeof deal.onAccept === "function") {
          deal.onAccept();
        } else if (deal.id && saveData.inventory && Array.isArray(saveData.inventory.relics)) {
          saveData.inventory.relics.push(deal.id);
          saveData.armoryUnlocked[deal.id] = true;
        }
        writeLocalSave(saveData);
        updateBoardHud();
        window.showToast(`Claimed ${deal.name}!`);
        refreshDeals();
      });
    });
  };

  refreshDeals();
  modal.classList.remove("hidden");
  modal.style.display = "flex";

  if (leaveBtn) {
    leaveBtn.onclick = () => {
      modal.classList.add("hidden");
      modal.style.display = "none";
      if (typeof onComplete === "function") onComplete();
    };
  }
};

// ==================== AUDIO & TITLE MEDIA ====================
function toggleAudio() {
  saveData.audioMuted = !saveData.audioMuted;
  const bgm = document.getElementById("title-bgm");
  const vid = document.getElementById("title-bg-video");
  const btn = document.getElementById("btn-title-audio");

  if (bgm) {
    bgm.muted = saveData.audioMuted;
    if (!saveData.audioMuted && currentState === GAME_STATE.TITLE) {
      bgm.play().catch(() => {});
    }
  }
  if (vid) vid.muted = true;
  if (btn) {
    btn.textContent = saveData.audioMuted ? "🔇" : "🔊";
    btn.classList.toggle("muted", saveData.audioMuted);
  }
  writeLocalSave(saveData);
}

// ==================== MAIN RENDER LOOP ====================
let loopStarted = false;
function startRenderLoop() {
  if (loopStarted) return;
  loopStarted = true;

  const canvas = document.getElementById("stage");
  const ctx = canvas ? canvas.getContext("2d") : null;

  function frame(now) {
    if (canvas && ctx && typeof BoardEngine !== "undefined") {
      BoardEngine.update(now);
      BoardEngine.render(ctx, canvas);
    }
    if (currentState === GAME_STATE.BOARD) {
      const elTile = document.getElementById("hud-tile-num");
      const elRubies = document.getElementById("hud-rubies");
      const elLevel = document.getElementById("hud-level");
      if (elTile && saveData && elTile.textContent !== String(saveData.tileIndex || 1)) {
        elTile.textContent = String(saveData.tileIndex || 1);
      }
      if (elRubies && saveData && elRubies.textContent !== String(saveData.rubies ?? 0)) {
        elRubies.textContent = String(saveData.rubies ?? 0);
      }
      if (elLevel && saveData && elLevel.textContent !== String(saveData.level || 1)) {
        elLevel.textContent = String(saveData.level || 1);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// ==================== DOM BOOTSTRAP ====================
document.addEventListener("DOMContentLoaded", async () => {
  await loadAllGameData();
  updateContinueButton();

  if (typeof BoardEngine !== "undefined" && typeof BoardEngine.initAssets === "function") {
    BoardEngine.initAssets();
    BoardEngine.syncFromSave();
  }

  startRenderLoop();

  const vid = document.getElementById("title-bg-video");
  const bgm = document.getElementById("title-bgm");
  if (vid) vid.play().catch(() => {});
  const unlockMedia = () => {
    if (vid && vid.paused) vid.play().catch(() => {});
    if (bgm && bgm.paused && !saveData.audioMuted && currentState === GAME_STATE.TITLE) {
      bgm.play().catch(() => {});
    }
    document.removeEventListener("pointerdown", unlockMedia);
  };
  document.addEventListener("pointerdown", unlockMedia);

  const btnAudio = document.getElementById("btn-title-audio");
  if (btnAudio) btnAudio.addEventListener("click", toggleAudio);

  const btnNewGame = document.getElementById("btn-new-game");
  if (btnNewGame) {
    btnNewGame.addEventListener("click", () => {
      bindSaveGlobals(createDefaultSave());
      window.syncPartyMaxStats(true);
      writeLocalSave(saveData);
      if (bgm) bgm.pause();
      setScreen(GAME_STATE.BOARD);
    });
  }

  const btnContinue = document.getElementById("btn-continue");
  if (btnContinue) {
    btnContinue.addEventListener("click", () => {
      const loaded = readLocalSave();
      if (!loaded) return;
      bindSaveGlobals(loaded);
      window.syncPartyMaxStats(false);
      if (bgm) bgm.pause();
      setScreen(GAME_STATE.BOARD);
    });
  }

  const modalMenu = document.getElementById("modal-menu");
  const btnMenu = document.getElementById("btn-menu");
  const btnCloseMenu = document.getElementById("btn-close-menu");
  const btnExport = document.getElementById("btn-export-save");
  const btnImport = document.getElementById("btn-import-save");
  const saveBox = document.getElementById("save-code-box");
  const saveStatus = document.getElementById("save-status");

  if (btnMenu && modalMenu) {
    btnMenu.addEventListener("click", () => {
      modalMenu.classList.remove("hidden");
      modalMenu.style.display = "flex";
      if (saveBox) saveBox.value = btoa(unescape(encodeURIComponent(JSON.stringify(saveData))));
      if (saveStatus) saveStatus.textContent = "";
    });
  }
  if (btnCloseMenu && modalMenu) {
    btnCloseMenu.addEventListener("click", () => {
      modalMenu.classList.add("hidden");
      modalMenu.style.display = "none";
    });
  }
  if (btnExport && saveBox) {
    btnExport.addEventListener("click", () => {
      saveBox.value = btoa(unescape(encodeURIComponent(JSON.stringify(saveData))));
      if (saveStatus) saveStatus.textContent = "✅ Save code exported!";
    });
  }
  if (btnImport && saveBox) {
    btnImport.addEventListener("click", () => {
      try {
        const decoded = JSON.parse(decodeURIComponent(escape(atob(saveBox.value.trim()))));
        writeLocalSave(decoded);
        window.syncPartyMaxStats(false);
        if (saveStatus) saveStatus.textContent = "✅ Save code imported! Tap CONTINUE.";
      } catch (e) {
        if (saveStatus) saveStatus.textContent = "❌ Invalid save code.";
      }
    });
  }

  const modalCredits = document.getElementById("modal-credits");
  const btnCredits = document.getElementById("btn-credits");
  const btnCloseCredits = document.getElementById("btn-close-credits");
  if (btnCredits && modalCredits) {
    btnCredits.addEventListener("click", () => {
      modalCredits.classList.remove("hidden");
      modalCredits.style.display = "flex";
    });
  }
  if (btnCloseCredits && modalCredits) {
    btnCloseCredits.addEventListener("click", () => {
      modalCredits.classList.add("hidden");
      modalCredits.style.display = "none";
    });
  }

  const btnBoardTitle = document.getElementById("btn-board-title");
  if (btnBoardTitle) {
    btnBoardTitle.addEventListener("click", () => {
      writeLocalSave(saveData);
      setScreen(GAME_STATE.TITLE);
      if (bgm && !saveData.audioMuted) bgm.play().catch(() => {});
    });
  }

  const btnRoll = document.getElementById("btn-roll-dice");
  if (btnRoll) {
    btnRoll.addEventListener("click", () => {
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.rollDice === "function") {
        BoardEngine.rollDice();
      }
    });
  }

  const btnPrevBoard = document.getElementById("btn-prev-board");
  const btnNextBoard = document.getElementById("btn-next-board");
  if (btnPrevBoard) {
    btnPrevBoard.addEventListener("click", () => {
      if (typeof BoardEngine !== "undefined") BoardEngine.switchBoard(-1);
      updateBoardHud();
    });
  }
  if (btnNextBoard) {
    btnNextBoard.addEventListener("click", () => {
      if (typeof BoardEngine !== "undefined") BoardEngine.switchBoard(1);
      updateBoardHud();
    });
  }

  const btnOpenShop = document.getElementById("btn-open-shop");
  if (btnOpenShop) {
    btnOpenShop.addEventListener("click", () => {
      if (window.ShopModal && typeof window.ShopModal.open === "function") {
        window.ShopModal.open({ boardIndex: Number(saveData.boardIndex || 1) });
      }
    });
  }

  const btnOpenArmory = document.getElementById("btn-open-armory");
  if (btnOpenArmory) {
    btnOpenArmory.addEventListener("click", () => {
      if (window.ArmoryModal && typeof window.ArmoryModal.open === "function") {
        window.ArmoryModal.open();
      } else {
        window.showToast("🛡️ Astral Armory (Step 5) — Coming next!");
      }
    });
  }

  const btnTestBattle = document.getElementById("btn-test-battle");
  if (btnTestBattle) {
    btnTestBattle.addEventListener("click", () => {
      if (typeof window.startCombatEncounter === "function") {
        window.startCombatEncounter({
          type: "BATTLE",
          boardId: Number(saveData.boardIndex || 1),
          tileId: Number(saveData.tileIndex || 1)
        });
      }
    });
  }
});
