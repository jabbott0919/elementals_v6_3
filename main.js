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
  const key = String(heroId || "").toLowerCase();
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
      { id: "mal", name: "Mal", elements: ["Fire", "Holy"], hp: 130, maxHp: 130, mp: 60, maxMp: 60, lb: 0, atk: 24, matk: 26, def: 14, mres: 14, spd: 16, portrait: PORTRAIT_MAP.mal, weaponId: "WPN_MAL_T01", armor: {} },
      { id: "gen", name: "Gen", elements: ["Water", "Wind"], hp: 115, maxHp: 115, mp: 75, maxMp: 75, lb: 0, atk: 18, matk: 28, def: 12, mres: 18, spd: 20, portrait: PORTRAIT_MAP.gen, weaponId: "WPN_GEN_T01", armor: {} },
      { id: "beefstew", name: "Beefstew", elements: ["Earth", "Lightning"], hp: 165, maxHp: 165, mp: 45, maxMp: 45, lb: 0, atk: 28, matk: 16, def: 20, mres: 13, spd: 12, portrait: PORTRAIT_MAP.beefstew, weaponId: "WPN_BEEFSTEW_T01", armor: {} },
      { id: "lambchop", name: "Lambchop", elements: ["Dark", "Void"], hp: 110, maxHp: 110, mp: 80, maxMp: 80, lb: 0, atk: 17, matk: 30, def: 11, mres: 17, spd: 18, portrait: PORTRAIT_MAP.lambchop, weaponId: "WPN_LAMBCHOP_T01", armor: {} }
    ],
    inventory: {
      consumables: { CON_POTION_S: 3, CON_ETHER_S: 2 },
      weapons: ["WPN_MAL_T01", "WPN_GEN_T01", "WPN_BEEFSTEW_T01", "WPN_LAMBCHOP_T01"],
      armor: [],
      relics: []
    },
    equippedRelics: [],
    armoryUnlocked: {},
    slotTemper: {},
    bossesDefeated: {}
  };
}

let saveData = createDefaultSave();
window.saveData = saveData;
window.GameState = saveData;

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
  economy: []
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
        return parseCSV(txt);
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
    fetchCSV(["assets/data/consumables.csv"]),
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

  Object.assign(window.GameData, {
    ready: true,
    heroes, weapons, armor, relics, consumables,
    heroSpells, combatRules, statusEffects, primers, enemyScaling,
    arenas, enemies, enemyAbilities, lootDrops, economy
  });

  syncPartyMaxStats(false);
}

window.getEconParam = function (ruleId, fallbackVal = 0) {
  const row = (window.GameData.economy || []).find(r => (r.rule_id || r.param_id || "").toUpperCase() === String(ruleId).toUpperCase());
  if (!row) return fallbackVal;
  const num = parseFloat(row.formula_or_value || row.value);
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
      h.name = h.name || defHero.name;
      h.elements = Array.isArray(h.elements) ? h.elements : defHero.elements;
      h.portrait = PORTRAIT_MAP[h.id.toLowerCase()] || defHero.portrait;
    });
  }
  merged.boardIndex = Number(merged.boardIndex) || 1;
  merged.tileIndex = Number(merged.tileIndex) || 1;
  merged.level = Number(merged.level) || 1;
  merged.xp = Number(merged.xp) || 0;
  merged.rubies = Number(merged.rubies ?? 150);
  return merged;
}

function writeLocalSave(dataObj) {
  if (dataObj) {
    saveData = normalizeSave(dataObj);
    window.saveData = saveData;
    window.GameState = saveData;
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

// ==================== HERO STATS & PROGRESSION ====================
window.getHeroComputedStats = function (hero) {
  const lvl = Math.max(1, Number(saveData.level || 1));
  const row = (window.GameData.heroes || []).find(r => (r.hero_id || "").toLowerCase() === String(hero.id).toLowerCase());

  const baseHp = row ? Number(row.base_hp || 120) : (hero.maxHp || 120);
  const baseMp = row ? Number(row.base_mp || 60) : (hero.maxMp || 60);
  const baseAtk = row ? Number(row.base_atk || 20) : (hero.atk || 20);
  const baseMatk = row ? Number(row.base_matk || 20) : (hero.matk || 20);
  const baseDef = row ? Number(row.base_def || 12) : (hero.def || 12);
  const baseMres = row ? Number(row.base_mres || 12) : (hero.mres || 12);
  const baseSpd = row ? Number(row.base_spd || 15) : (hero.spd || 15);

  const growthMult = 1 + (lvl - 1) * 0.12;
  const stats = {
    maxHp: Math.round(baseHp * growthMult),
    maxMp: Math.round(baseMp * (1 + (lvl - 1) * 0.08)),
    atk: Math.round(baseAtk * growthMult),
    matk: Math.round(baseMatk * growthMult),
    def: Math.round(baseDef * growthMult),
    mres: Math.round(baseMres * growthMult),
    spd: Math.round(baseSpd + (lvl - 1) * 0.8)
  };

  if (hero.weaponId) {
    const wpn = (window.GameData.weapons || []).find(w => w.weapon_id === hero.weaponId);
    if (wpn) {
      stats.atk += Number(wpn.atk_bonus || 0);
      stats.matk += Number(wpn.matk_bonus || 0);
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

window.grantPartyXp = function (amount) {
  const gain = Math.max(0, Math.round(Number(amount || 0)));
  if (!gain || !saveData) return;
  saveData.xp = (saveData.xp || 0) + gain;
  let nextReq = Math.round(100 * Math.pow(saveData.level || 1, 1.35));
  let leveled = false;
  while (saveData.xp >= nextReq) {
    saveData.xp -= nextReq;
    saveData.level = (saveData.level || 1) + 1;
    leveled = true;
    nextReq = Math.round(100 * Math.pow(saveData.level, 1.35));
  }
  if (leveled) {
    window.syncPartyMaxStats(true);
    window.showToast(`🎉 Party reached Level ${saveData.level}! HP & MP restored!`);
  }
  updateBoardHud();
};

// ==================== SCREEN & HUD MANAGEMENT ====================
const BOARD_NAMES = {
  1: "Board 1: Verdant Realm",
  2: "Board 2: Sunken Mire",
  3: "Board 3: Molten Caldera",
  4: "Board 4: Skyward Peaks",
  5: "Board 5: Astral Citadel"
};

function setScreen(nextScreen) {
  currentState = nextScreen;
  window.currentState = currentState;

  const uiTitle = document.getElementById("ui-title");
  const uiBoard = document.getElementById("ui-board");
  const uiCombat = document.getElementById("ui-combat");

  if (uiTitle) uiTitle.style.display = nextScreen === GAME_STATE.TITLE ? "flex" : "none";
  if (uiBoard) uiBoard.style.display = nextScreen === GAME_STATE.BOARD ? "flex" : "none";
  if (uiCombat) uiCombat.style.display = nextScreen === GAME_STATE.COMBAT ? "flex" : "none";

  if (nextScreen === GAME_STATE.BOARD) {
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
          <div class="shop-item-sub">${d.desc || "Rare Astral Relic"}</div>
        </div>
        <button type="button" class="hud-chip-btn peddler-buy-btn" data-idx="${idx}" ${d.sold || (saveData.rubies || 0) < d.price ? "disabled" : ""}>
          ${d.sold ? "SOLD" : `◆ ${d.price}`}
        </button>
      </div>
    `).join("");

    list.querySelectorAll(".peddler-buy-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const deal = deals[Number(btn.dataset.idx)];
        if (!deal || deal.sold || (saveData.rubies || 0) < deal.price) return;
        saveData.rubies -= deal.price;
        deal.sold = true;
        if (deal.id && saveData.inventory && Array.isArray(saveData.inventory.relics)) {
          saveData.inventory.relics.push(deal.id);
        }
        writeLocalSave(saveData);
        updateBoardHud();
        window.showToast(`Purchased ${deal.name}!`);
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

  // Title video & audio autoplay unlock on first touch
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

  // Title Buttons
  const btnAudio = document.getElementById("btn-title-audio");
  if (btnAudio) btnAudio.addEventListener("click", toggleAudio);

  const btnNewGame = document.getElementById("btn-new-game");
  if (btnNewGame) {
    btnNewGame.addEventListener("click", () => {
      saveData = createDefaultSave();
      window.saveData = saveData;
      window.GameState = saveData;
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
      saveData = loaded;
      window.saveData = saveData;
      window.GameState = saveData;
      window.syncPartyMaxStats(false);
      if (bgm) bgm.pause();
      setScreen(GAME_STATE.BOARD);
    });
  }

  // Save / Load Modal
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

  // Credits Modal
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

  // Board HUD Controls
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
      window.showToast("🛡️ Astral Armory (Step 5) — Coming next!");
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
