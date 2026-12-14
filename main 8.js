// main.js — GDD v6.7 Architecture: Full 15-CSV Data Loader, Hero Scaling, Title Audio, Board Loop, Combat Bridge, Peddler & Toast Hooks

var SAVE_KEY = "elementals_save_v6_6";

var CSV_MANIFEST = {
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

window.GameDB = window.GameDB || {
  loaded: false,
  tables: {},
  economy: {}
};

var GAME_STATE = {
  TITLE: "TITLE",
  BOARD: "BOARD",
  COMBAT: "COMBAT"
};
var currentState = GAME_STATE.TITLE;
window.GAME_STATE = GAME_STATE;
window.currentState = currentState;

var DEFAULT_HEROES = [
  { id: "mal", name: "Mal", title: "Radiant Vanguard", element: "Fire", hp: 120, maxHp: 120, mp: 60, maxMp: 60, atk: 24, def: 12, mres: 14, int: 28, spd: 16, acc: 95, limitGauge: 0, weapon: null, armor: null, relic1: null, relic2: null },
  { id: "beefstew", name: "Beefstew", title: "Thunderstone Sentinel", element: "Earth", hp: 165, maxHp: 165, mp: 40, maxMp: 40, atk: 26, def: 22, mres: 16, int: 10, spd: 11, acc: 92, limitGauge: 0, weapon: null, armor: null, relic1: null, relic2: null },
  { id: "gen", name: "Gen", title: "Frostwind Ranger", element: "Water", hp: 115, maxHp: 115, mp: 55, maxMp: 55, atk: 25, def: 13, mres: 15, int: 20, spd: 21, acc: 98, limitGauge: 0, weapon: null, armor: null, relic1: null, relic2: null },
  { id: "lambchop", name: "Lambchop", title: "Voidweaver Cleric", element: "Dark", hp: 110, maxHp: 110, mp: 75, maxMp: 75, atk: 14, def: 14, mres: 24, int: 30, spd: 18, acc: 96, limitGauge: 0, weapon: null, armor: null, relic1: null, relic2: null }
];

function createDefaultSaveState() {
  var heroes = JSON.parse(JSON.stringify(DEFAULT_HEROES));
  return {
    version: "6.7",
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

var gameState = createDefaultSaveState();
var saveData = gameState;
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

// --- Toast Notification Helper (Targets #toast-container from index.html) ---
window.showToast = function(msg, durationMs) {
  var text = String(msg || "").trim();
  if (!text) return;
  var container = document.getElementById("toast-container") || document.getElementById("toast");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.style.cssText = "position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:120;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none;width:90%;max-width:420px;";
    document.body.appendChild(container);
  }
  var item = document.createElement("div");
  item.className = "toast-banner";
  item.textContent = text;
  item.style.cssText = "background:rgba(15,23,42,0.94);color:#fde047;border:1px solid #f59e0b;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:700;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,0.65);opacity:1;transition:opacity 0.25s ease;";
  container.appendChild(item);

  var ttl = Number(durationMs) || 2600;
  setTimeout(function() {
    item.style.opacity = "0";
    setTimeout(function() {
      if (item.parentNode) item.parentNode.removeChild(item);
    }, 280);
  }, ttl);
};

// --- Peddler Modal Bridge (Used by loot.js when PEDDLER tile triggers) ---
window.openPeddlerModal = function(deals, onComplete) {
  var modal = document.getElementById("modal-peddler");
  var listEl = document.getElementById("peddler-deals-list");
  var rubyEl = document.getElementById("peddler-ruby-val");
  var subEl = document.getElementById("peddler-sub");
  var leaveBtn = document.getElementById("btn-peddler-leave");

  if (!modal || !listEl) {
    if (typeof onComplete === "function") onComplete();
    return;
  }

  var refreshRubyHud = function() {
    if (rubyEl) rubyEl.textContent = String((gameState && gameState.rubies) || 0);
  };
  refreshRubyHud();

  if (subEl) {
    subEl.textContent = "Two rare relics smuggled from beyond the Astral Veil. Choose wisely!";
  }

  listEl.innerHTML = "";
  var offerList = Array.isArray(deals) ? deals : [];
  if (!offerList.length) {
    listEl.innerHTML = '<div style="text-align:center;color:#94a3b8;padding:12px;">The Peddler has no wares left today.</div>';
  } else {
    offerList.forEach(function(deal) {
      var name = deal.relic_name || deal.item_name || deal.name || "Mystery Relic";
      var desc = deal.passive_effect || deal.description || "Rare passive bonus";
      var price = Math.max(1, Number(deal.price || deal.shop_price_rubies || 100));

      var card = document.createElement("div");
      card.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;margin-bottom:8px;background:rgba(30,41,59,0.9);border:1px solid #475569;border-radius:10px;";

      var info = document.createElement("div");
      info.style.cssText = "flex:1;min-width:0;";
      info.innerHTML =
        '<div style="font-weight:800;color:#fde047;font-size:13px;">' + name + '</div>' +
        '<div style="color:#cbd5e1;font-size:11px;line-height:1.3;margin-top:2px;">' + desc + '</div>';

      var buyBtn = document.createElement("button");
      buyBtn.type = "button";
      buyBtn.textContent = price + " ◆";
      buyBtn.style.cssText = "padding:8px 12px;border:none;border-radius:8px;background:linear-gradient(180deg,#f59e0b,#d97706);color:#111827;font-weight:900;font-size:12px;cursor:pointer;white-space:nowrap;";

      var syncBtnState = function() {
        var curRubies = (gameState && gameState.rubies) || 0;
        if (deal._purchased) {
          buyBtn.textContent = "BOUGHT";
          buyBtn.disabled = true;
          buyBtn.style.opacity = "0.55";
        } else if (curRubies < price) {
          buyBtn.disabled = true;
          buyBtn.style.opacity = "0.5";
        }
      };
      syncBtnState();

      buyBtn.addEventListener("click", function() {
        if (deal._purchased) return;
        if ((gameState.rubies || 0) < price) {
          window.showToast("Not enough Rubies!");
          return;
        }
        playUiClickSfx();
        gameState.rubies -= price;
        deal._purchased = true;
        if (window.LootSystem && typeof window.LootSystem.grantDropToParty === "function") {
          window.LootSystem.grantDropToParty({
            category: deal.category || "Relic",
            item_name: name,
            quantity: 1
          });
        } else {
          if (!gameState.inventory) gameState.inventory = { consumables: {}, weapons: [], armor: [], relics: [] };
          gameState.inventory.relics.push(name);
        }
        saveGame();
        refreshRubyHud();
        window.showToast("Purchased " + name + "!");
        Array.from(listEl.querySelectorAll("button")).forEach(function(b) {
          if (b === buyBtn) {
            b.textContent = "BOUGHT";
            b.disabled = true;
            b.style.opacity = "0.55";
          }
        });
      });

      card.appendChild(info);
      card.appendChild(buyBtn);
      listEl.appendChild(card);
    });
  }

  var closePeddler = function() {
    modal.classList.add("hidden");
    modal.style.display = "none";
    if (typeof onComplete === "function") onComplete();
  };

  if (leaveBtn) {
    leaveBtn.onclick = function() {
      playUiClickSfx();
      closePeddler();
    };
  }

  modal.classList.remove("hidden");
  modal.style.display = "flex";
};

// --- Ensure boards_data.js is loaded even if omitted from index.html script list ---
function ensureBoardsDataLoaded(callback) {
  if (typeof BOARDS_DATA !== "undefined" && BOARDS_DATA && BOARDS_DATA[1]) {
    if (typeof callback === "function") callback();
    return;
  }
  if (document.querySelector('script[data-boards-data="1"]')) {
    setTimeout(function() { ensureBoardsDataLoaded(callback); }, 100);
    return;
  }
  var s = document.createElement("script");
  s.src = "boards_data.js?v=" + Date.now();
  s.dataset.boardsData = "1";
  s.onload = function() {
    if (typeof BoardEngine !== "undefined" && typeof BoardEngine.syncFromSave === "function") {
      BoardEngine.syncFromSave();
    }
    if (typeof callback === "function") callback();
  };
  s.onerror = function() {
    console.warn("[Elementals] Failed to load boards_data.js");
  };
  document.head.appendChild(s);
}

// --- CSV Parser ---
function parseCSV(text) {
  var lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n").filter(function(l) { return l.trim().length > 0; });
  if (lines.length < 2) return [];
  var parseRow = function(line) {
    var out = [];
    var cur = "";
    var inQuotes = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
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

  var headers = parseRow(lines[0]);
  var rows = [];
  for (var r = 1; r < lines.length; r++) {
    var vals = parseRow(lines[r]);
    var obj = {};
    headers.forEach(function(h, idx) {
      var raw = vals[idx] !== undefined ? vals[idx] : "";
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
  var entries = Object.entries(CSV_MANIFEST);
  await Promise.all(entries.map(async function(pair) {
    var key = pair[0];
    var url = pair[1];
    try {
      var res = await fetch(url + "?v=" + Date.now());
      if (!res.ok) throw new Error("HTTP " + res.status);
      var text = await res.text();
      window.GameDB.tables[key] = parseCSV(text);
    } catch (err) {
      console.warn("[GameDB] Failed to load " + url + ":", err);
      window.GameDB.tables[key] = [];
    }
  }));

  var econRows = window.GameDB.tables.forge_and_economy || [];
  econRows.forEach(function(row) {
    var k = row.rule_id || row.param_key || row.key || row.parameter || row.id;
    var v = row.threshold_value !== undefined && row.threshold_value !== ""
      ? row.threshold_value
      : (row.pct_bonus !== undefined && row.pct_bonus !== ""
        ? row.pct_bonus
        : (row.ruby_cost !== undefined && row.ruby_cost !== "" ? row.ruby_cost : row.param_value));
    if (k) window.GameDB.economy[String(k).trim()] = v;
  });

  window.GameDB.loaded = true;
  syncPartyMaxStats(false);
}

window.getEconParam = function(key, fallback) {
  var val = window.GameDB.economy[key];
  return (val !== undefined && val !== "") ? val : fallback;
};

// --- Hero Stat & XP Scaling ---
window.getHeroComputedStats = function(hero) {
  var lvl = Math.max(1, (gameState && (gameState.level || gameState.partyLevel)) || 1);
  var heroTable = window.GameDB.tables.heroes || [];
  var row = heroTable.find(function(r) {
    return String(r.hero_id || r.id || "").toLowerCase().indexOf(String(hero.id).toLowerCase()) !== -1 ||
           String(r.name || r.hero_name || "").toLowerCase() === String(hero.name).toLowerCase();
  });

  var baseHp = row ? Number(row.base_hp || row.hp || hero.maxHp) : hero.maxHp;
  var baseMp = row ? Number(row.base_mp || row.mp || hero.maxMp) : hero.maxMp;
  var baseAtk = row ? Number(row.base_atk || row.atk || hero.atk) : hero.atk;
  var baseDef = row ? Number(row.base_def || row.def || hero.def) : hero.def;
  var baseMres = row ? Number(row.base_mres || row.mres || hero.mres || 14) : (hero.mres || 14);
  var baseInt = row ? Number(row.base_int || row.int || hero.int || baseMres) : (hero.int || baseMres);
  var baseSpd = row ? Number(row.base_spd || row.spd || hero.spd) : hero.spd;
  var baseAcc = row ? Number(row.base_acc || row.acc || hero.acc || 95) : (hero.acc || 95);

  var hpGrowth = row && row.hp_growth !== undefined ? Number(row.hp_growth) : Number(getEconParam("HERO_HP_GROWTH_PER_LVL", 14));
  var mpGrowth = row && row.mp_growth !== undefined ? Number(row.mp_growth) : Number(getEconParam("HERO_MP_GROWTH_PER_LVL", 6));
  var atkGrowth = row && row.atk_growth !== undefined ? Number(row.atk_growth) : Number(getEconParam("HERO_ATK_GROWTH_PER_LVL", 3));
  var defGrowth = row && row.def_growth !== undefined ? Number(row.def_growth) : Number(getEconParam("HERO_DEF_GROWTH_PER_LVL", 2));
  var mresGrowth = row && row.mres_growth !== undefined ? Number(row.mres_growth) : Number(getEconParam("HERO_MRES_GROWTH_PER_LVL", 2));
  var intGrowth = row && row.int_growth !== undefined ? Number(row.int_growth) : mresGrowth;
  var spdGrowth = row && row.spd_growth !== undefined ? Number(row.spd_growth) : Number(getEconParam("HERO_SPD_GROWTH_PER_LVL", 1));

  var lvlDelta = lvl - 1;
  var stats = {
    maxHp: Math.round(baseHp + hpGrowth * lvlDelta),
    maxMp: Math.round(baseMp + mpGrowth * lvlDelta),
    atk: Math.round(baseAtk + atkGrowth * lvlDelta),
    def: Math.round(baseDef + defGrowth * lvlDelta),
    mres: Math.round(baseMres + mresGrowth * lvlDelta),
    int: Math.round(baseInt + intGrowth * lvlDelta),
    spd: Math.round(baseSpd + spdGrowth * lvlDelta),
    acc: Math.round(baseAcc)
  };

  var weapons = window.GameDB.tables.weapons || [];
  var armors = window.GameDB.tables.armor || [];
  var relics = window.GameDB.tables.relics || [];

  if (hero.weapon) {
    var w = weapons.find(function(x) { return x.weapon_id === hero.weapon || x.name === hero.weapon || x.weapon_name === hero.weapon; });
    if (w) {
      stats.atk += Number(w.base_atk || w.atk_bonus || 0);
      var bType = String(w.bonus_stat_type || "").toLowerCase();
      var bVal = Number(w.bonus_stat_value || 0);
      if (bType === "atk") stats.atk += bVal;
      if (bType === "int" || bType === "mres" || bType === "m.res") { stats.int += bVal; stats.mres += bVal; }
      if (bType === "def") stats.def += bVal;
      if (bType === "hp") stats.maxHp += bVal;
      if (bType === "mp") stats.maxMp += bVal;
      if (bType === "spd") stats.spd += bVal;
    }
  }
  if (hero.armor) {
    var a = armors.find(function(x) { return x.item_id === hero.armor || x.armor_id === hero.armor || x.name === hero.armor || x.item_name === hero.armor; });
    if (a) {
      var pKey = String(a.primary_stat_type || a.primary_stat || "").toLowerCase();
      var pVal = Number(a.primary_stat_value || a.primary_val || 0);
      var sKey = String(a.secondary_stat_type || a.secondary_stat || "").toLowerCase();
      var sVal = Number(a.secondary_stat_value || a.secondary_val || 0);
      [[pKey, pVal], [sKey, sVal]].forEach(function(pair) {
        var k = pair[0], v = pair[1];
        if (k === "def") stats.def += v;
        if (k === "mres" || k === "m.res") { stats.mres += v; stats.int += v; }
        if (k === "hp") stats.maxHp += v;
        if (k === "mp") stats.maxMp += v;
        if (k === "atk") stats.atk += v;
        if (k === "int") stats.int += v;
        if (k === "spd") stats.spd += v;
      });
    }
  }
  [hero.relic1, hero.relic2].forEach(function(rId) {
    if (!rId) return;
    var r = relics.find(function(x) { return x.relic_id === rId || x.relic_name === rId || x.name === rId; });
    if (r) {
      var k = String(r.primary_stat_key || "").toLowerCase();
      var v = Number(r.primary_stat_val || 0);
      if (k === "atk") stats.atk += v;
      if (k === "def") stats.def += v;
      if (k === "mres" || k === "m.res") { stats.mres += v; stats.int += v; }
      if (k === "int") stats.int += v;
      if (k === "hp") stats.maxHp += v;
      if (k === "mp") stats.maxMp += v;
      if (k === "spd") stats.spd += v;
      if (k === "acc") stats.acc += v;
    }
  });

  return stats;
};

window.syncPartyMaxStats = function(fullHeal) {
  if (!gameState || !Array.isArray(gameState.heroes)) return;
  gameState.heroes.forEach(function(h) {
    var computed = window.getHeroComputedStats(h);
    h.maxHp = computed.maxHp;
    h.maxMp = computed.maxMp;
    h.atk = computed.atk;
    h.def = computed.def;
    h.mres = computed.mres;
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
  var base = Number(getEconParam("XP_BASE_REQ", 100));
  var mult = Number(getEconParam("XP_LEVEL_SCALING", 1.15));
  return Math.round(base * Math.pow(mult, Math.max(0, lvl - 1)));
};

window.grantPartyXp = function(amount) {
  var xpGain = Math.max(0, Math.round(Number(amount) || 0));
  if (!xpGain) return { leveledUp: false, newLevel: gameState.level };
  syncSaveAliases(gameState);
  gameState.partyXp = (gameState.partyXp || 0) + xpGain;
  gameState.xp = gameState.partyXp;
  var leveledUp = false;
  while (gameState.partyLevel < 25 && gameState.partyXp >= window.getXpRequiredForNextLevel(gameState.partyLevel)) {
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
  return { leveledUp: leveledUp, newLevel: gameState.partyLevel };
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
    var raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    var parsed = JSON.parse(raw);
    var merged = Object.assign(createDefaultSaveState(), parsed);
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
  var upper = String(screenName || "TITLE").toUpperCase();
  currentState = upper;
  window.currentState = upper;

  var titleEl = document.getElementById("ui-title");
  var boardEl = document.getElementById("ui-board");
  var combatEl = document.getElementById("ui-combat");

  if (titleEl) titleEl.style.display = upper === "TITLE" ? "flex" : "none";
  if (boardEl) boardEl.style.display = upper === "BOARD" ? "flex" : "none";
  if (combatEl) combatEl.style.display = upper === "COMBAT" ? "flex" : "none";

  var canvas = getStageCanvas();
  if (canvas) {
    canvas.style.display = upper === "BOARD" ? "block" : "none";
  }

  if (upper === "BOARD") {
    if (typeof window.initOrResumeBoard === "function") {
      window.initOrResumeBoard();
    }
  }
}

window.showScreen = showScreen;

// --- Board Engine Loop & Controls Bridge ---
var boardBooted = false;
var boardLoopStarted = false;

function getStageCanvas() {
  return document.getElementById("stage") ||
         document.getElementById("boardCanvas") ||
         document.querySelector("canvas");
}

function startBoardRenderLoop() {
  if (boardLoopStarted) return;
  boardLoopStarted = true;

  var tick = function(now) {
    var canvas = getStageCanvas();
    if (canvas && typeof BoardEngine !== "undefined") {
      var ctx = canvas.getContext("2d");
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
  ensureBoardsDataLoaded(function() {
    if (typeof BoardEngine !== "undefined") {
      if (!boardBooted) {
        boardBooted = true;
        BoardEngine.initAssets();
      }
      BoardEngine.syncFromSave();
    }
  });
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
  var opts = Object.assign({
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
      onComplete: function(result) {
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
    showScreen("BOARD");
    if (typeof opts.onVictory === "function") opts.onVictory({ victory: true, xpGained: 25 });
  }
};

// --- Debug Random Encounter Button (Repeatable Arena & Enemy Tester) ---
function injectDebugBattleButton() {
  if (document.getElementById("btn-debug-random-battle")) return;
  var btn = document.createElement("button");
  btn.id = "btn-debug-random-battle";
  btn.textContent = "⚔️ TEST BATTLE";
  btn.title = "Debug: Launch random arena & enemy encounter";
  btn.style.cssText = [
    "position:fixed",
    "top:58px",
    "left:12px",
    "z-index:90",
    "padding:6px 10px",
    "border:1px solid #f59e0b",
    "border-radius:8px",
    "background:rgba(15,23,42,0.88)",
    "color:#fde047",
    "font-size:0.72rem",
    "font-weight:800",
    "letter-spacing:0.4px",
    "cursor:pointer",
    "box-shadow:0 4px 12px rgba(0,0,0,0.5)"
  ].join(";");

  btn.addEventListener("click", function(e) {
    e.stopPropagation();
    playUiClickSfx();

    var randBoard = Math.floor(Math.random() * 5) + 1;
    var types = ["BATTLE", "BATTLE", "ELITE", "BOSS", "MIMIC"];
    var randType = types[Math.floor(Math.random() * types.length)];

    if (typeof window.syncPartyMaxStats === "function") {
      window.syncPartyMaxStats(true);
    }

    var chosenIds = null;
    var enemyTable = (window.GameDB && window.GameDB.tables && window.GameDB.tables.enemies) || [];
    if (enemyTable.length > 0) {
      var pool = enemyTable.filter(function(r) {
        var tier = String(r.enemy_tier || "").toLowerCase();
        if (randType === "BOSS") return tier === "boss";
        return tier !== "boss";
      });
      if (!pool.length) pool = enemyTable;
      var count = (randType === "BOSS" || randType === "MIMIC") ? 1 : (Math.random() < 0.5 ? 2 : 1);
      chosenIds = [];
      for (var i = 0; i < count; i++) {
        var row = pool[Math.floor(Math.random() * pool.length)];
        var eid = row.enemy_id || row.id;
        if (eid) chosenIds.push(eid);
      }
    }

    stopTitleBgm();
    window.startCombatEncounter({
      type: randType,
      boardId: randBoard,
      tileId: (gameState && (gameState.tileIndex || gameState.currentTile)) || 1,
      enemyIds: chosenIds
    });
  });

  document.body.appendChild(btn);
}

// --- Title Audio & Click SFX ---
var titleAudioEl = null;
var audioCtx = null;

function playUiClickSfx() {
  if (gameState.settings && gameState.settings.muted) return;
  try {
    var AudioContextCls = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCls) return;
    if (!audioCtx) audioCtx = new AudioContextCls();
    if (audioCtx.state === "suspended") audioCtx.resume();
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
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
  var domAudio = document.getElementById("title-bgm");
  var audio = domAudio || new Audio();
  audio.loop = true;
  audio.volume = 0.55;
  audio.preload = "auto";
  if (!audio.src) audio.src = "assets/title/bgm_title.mp3";
  audio.addEventListener("error", function() {
    if (!audio.dataset.triedFallback) {
      audio.dataset.triedFallback = "1";
      audio.src = "assets/audio/bgm_title.mp3";
      if (!gameState.settings.muted) audio.play().catch(function() {});
    }
  });
  titleAudioEl = audio;
  return audio;
}

function updateAudioToggleIcon() {
  var btn = document.getElementById("btn-title-audio") || document.getElementById("btn-audio-toggle");
  if (!btn) return;
  var muted = !!(gameState.settings && gameState.settings.muted);
  btn.classList.toggle("muted", muted);
  btn.setAttribute("aria-pressed", muted ? "true" : "false");
}

function tryPlayTitleBgm() {
  if (gameState.settings && gameState.settings.muted) return;
  var audio = initTitleAudio();
  if (audio && audio.paused) {
    audio.play().catch(function() {});
  }
}

function stopTitleBgm() {
  if (titleAudioEl && !titleAudioEl.paused) {
    titleAudioEl.pause();
  }
}

function updateContinueButtonState() {
  var btnContinue = document.getElementById("btn-continue");
  if (!btnContinue) return;
  var hasSave = !!localStorage.getItem(SAVE_KEY);
  btnContinue.disabled = !hasSave;
}

// --- Boot Runtime ---
var runtimeBooted = false;

function bootElementalsRuntime() {
  if (runtimeBooted) return;
  runtimeBooted = true;

  loadGame();
  ensureBoardsDataLoaded();
  updateContinueButtonState();
  updateAudioToggleIcon();

  var titleVid = document.getElementById("title-bg-video");
  if (titleVid) {
    titleVid.muted = true;
    titleVid.play().catch(function() {});
  }

  var unlockAudioOnce = function() {
    var titleScreen = document.getElementById("ui-title");
    if (titleScreen && titleScreen.style.display !== "none") {
      tryPlayTitleBgm();
    }
    document.removeEventListener("pointerdown", unlockAudioOnce);
    document.removeEventListener("touchstart", unlockAudioOnce);
  };
  document.addEventListener("pointerdown", unlockAudioOnce, { passive: true });
  document.addEventListener("touchstart", unlockAudioOnce, { passive: true });

  // Fix #6: Bind #btn-title-audio (with fallback to #btn-audio-toggle)
  var btnAudio = document.getElementById("btn-title-audio") || document.getElementById("btn-audio-toggle");
  if (btnAudio) {
    btnAudio.addEventListener("click", function(e) {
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

  var btnContinue = document.getElementById("btn-continue");
  if (btnContinue) {
    btnContinue.addEventListener("click", function() {
      playUiClickSfx();
      if (!loadGame()) {
        syncSaveAliases(createDefaultSaveState());
      }
      stopTitleBgm();
      showScreen("BOARD");
    });
  }

  var btnNewGame = document.getElementById("btn-new-game");
  if (btnNewGame) {
    btnNewGame.addEventListener("click", function() {
      playUiClickSfx();
      var prevMute = gameState.settings ? gameState.settings.muted : false;
      var fresh = createDefaultSaveState();
      fresh.settings.muted = prevMute;
      syncSaveAliases(fresh);
      window.syncPartyMaxStats(true);
      saveGame();
      stopTitleBgm();
      showScreen("BOARD");
    });
  }

  // Fix #7: Toggle both .hidden class and style.display on #modal-menu & #modal-credits
  var btnMenu = document.getElementById("btn-menu");
  var modalMenu = document.getElementById("modal-menu");
  var btnCloseMenu = document.getElementById("btn-close-menu");
  if (btnMenu && modalMenu) {
    btnMenu.addEventListener("click", function() {
      playUiClickSfx();
      tryPlayTitleBgm();
      modalMenu.classList.remove("hidden");
      modalMenu.style.display = "flex";
    });
  }
  if (btnCloseMenu && modalMenu) {
    btnCloseMenu.addEventListener("click", function() {
      playUiClickSfx();
      modalMenu.classList.add("hidden");
      modalMenu.style.display = "none";
    });
  }

  var btnExportSave = document.getElementById("btn-export-save");
  var btnImportSave = document.getElementById("btn-import-save");
  var saveCodeBox = document.getElementById("save-code-box");
  var saveStatus = document.getElementById("save-status");
  if (btnExportSave && saveCodeBox) {
    btnExportSave.addEventListener("click", function() {
      playUiClickSfx();
      try {
        var encoded = btoa(unescape(encodeURIComponent(JSON.stringify(gameState))));
        saveCodeBox.value = encoded;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(encoded).catch(function() {});
        }
        if (saveStatus) saveStatus.textContent = "Save code copied to box!";
      } catch (err) {
        if (saveStatus) saveStatus.textContent = "Export failed.";
      }
    });
  }
  if (btnImportSave && saveCodeBox) {
    btnImportSave.addEventListener("click", function() {
      playUiClickSfx();
      try {
        var raw = saveCodeBox.value.trim();
        if (!raw) return;
        var decoded = decodeURIComponent(escape(atob(raw)));
        var parsed = JSON.parse(decoded);
        var merged = Object.assign(createDefaultSaveState(), parsed);
        syncSaveAliases(merged);
        window.syncPartyMaxStats(false);
        saveGame();
        if (saveStatus) saveStatus.textContent = "Save restored successfully!";
      } catch (err) {
        if (saveStatus) saveStatus.textContent = "Invalid save code.";
      }
    });
  }

  var btnCredits = document.getElementById("btn-credits");
  var modalCredits = document.getElementById("modal-credits");
  var btnCloseCredits = document.getElementById("btn-close-credits");
  if (btnCredits && modalCredits) {
    btnCredits.addEventListener("click", function() {
      playUiClickSfx();
      tryPlayTitleBgm();
      modalCredits.classList.remove("hidden");
      modalCredits.style.display = "flex";
    });
  }
  if (btnCloseCredits && modalCredits) {
    btnCloseCredits.addEventListener("click", function() {
      playUiClickSfx();
      modalCredits.classList.add("hidden");
      modalCredits.style.display = "none";
    });
  }

  // Fix #6: Bind #btn-board-title (with fallback to #btn-back-title / #btn-title)
  var btnBackTitle = document.getElementById("btn-board-title") || document.getElementById("btn-back-title") || document.getElementById("btn-title");
  if (btnBackTitle) {
    btnBackTitle.addEventListener("click", function() {
      playUiClickSfx();
      saveGame();
      showScreen("TITLE");
      tryPlayTitleBgm();
    });
  }

  var btnRollDice = document.getElementById("btn-roll-dice") || document.getElementById("rollDiceBtn");
  if (btnRollDice) {
    btnRollDice.addEventListener("click", function() {
      playUiClickSfx();
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.rollDice === "function") {
        BoardEngine.rollDice();
      }
    });
  }

  var btnPrevBoard = document.getElementById("btn-prev-board");
  if (btnPrevBoard) {
    btnPrevBoard.addEventListener("click", function() {
      playUiClickSfx();
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.switchBoard === "function") {
        BoardEngine.switchBoard(-1);
      }
    });
  }

  var btnNextBoard = document.getElementById("btn-next-board");
  if (btnNextBoard) {
    btnNextBoard.addEventListener("click", function() {
      playUiClickSfx();
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.switchBoard === "function") {
        BoardEngine.switchBoard(1);
      }
    });
  }

  var btnZoomIn = document.getElementById("btn-zoom-in");
  if (btnZoomIn) {
    btnZoomIn.addEventListener("click", function() {
      playUiClickSfx();
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.zoomCamera === "function") {
        BoardEngine.zoomCamera(0.15);
      }
    });
  }

  var btnZoomOut = document.getElementById("btn-zoom-out");
  if (btnZoomOut) {
    btnZoomOut.addEventListener("click", function() {
      playUiClickSfx();
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.zoomCamera === "function") {
        BoardEngine.zoomCamera(-0.15);
      }
    });
  }

  var btnCenterCam = document.getElementById("btn-center-cam") || document.getElementById("btn-recenter");
  if (btnCenterCam) {
    btnCenterCam.addEventListener("click", function() {
      playUiClickSfx();
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.recenterCamera === "function") {
        BoardEngine.recenterCamera();
      }
    });
  }

  loadAllGameData();
  injectDebugBattleButton();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootElementalsRuntime);
} else {
  bootElementalsRuntime();
}
