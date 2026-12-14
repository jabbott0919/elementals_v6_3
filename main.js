// main.js — Elementals v6.8 Core Bridge: BoardEngine Loop, Global saveData, CSV Loader, Audio & Portrait HUD

(function () {
  "use strict";

  const SAVE_KEY = "elementals_save_v6_8";
  const HERO_PORTRAITS = {
    mal: "assets/heroes/portraits/portrait_mal.png",
    gen: "assets/heroes/portraits/portrait_gen.png",
    beefstew: "assets/heroes/portraits/portrait_beefstew.png",
    lambchop: "assets/heroes/portraits/portrait_lambchop.png"
  };

  window.getHeroPortraitPath = function (heroIdOrName) {
    const key = String(heroIdOrName || "").trim().toLowerCase();
    if (HERO_PORTRAITS[key]) return HERO_PORTRAITS[key];
    if (key.includes("mal")) return HERO_PORTRAITS.mal;
    if (key.includes("gen")) return HERO_PORTRAITS.gen;
    if (key.includes("beef")) return HERO_PORTRAITS.beefstew;
    if (key.includes("lamb")) return HERO_PORTRAITS.lambchop;
    return HERO_PORTRAITS.mal;
  };

  window.GAME_STATE = {
    TITLE: "TITLE",
    BOARD: "BOARD",
    COMBAT: "COMBAT"
  };
  window.currentState = window.GAME_STATE.TITLE;

  const DEFAULT_HEROES = [
    { id: "mal", name: "Mal", primary_element: "Fire", secondary_element: "Holy", base_hp: 120, base_mp: 60, base_atk: 24, base_def: 16, base_matk: 26, base_mres: 18, base_spd: 19, hp_growth: 18, mp_growth: 8, atk_growth: 4, def_growth: 3, matk_growth: 5, mres_growth: 3, spd_growth: 2 },
    { id: "gen", name: "Gen", primary_element: "Water", secondary_element: "Wind", base_hp: 105, base_mp: 85, base_atk: 16, base_def: 14, base_matk: 30, base_mres: 24, base_spd: 23, hp_growth: 14, mp_growth: 12, atk_growth: 2, def_growth: 2, matk_growth: 6, mres_growth: 4, spd_growth: 3 },
    { id: "beefstew", name: "Beefstew", primary_element: "Earth", secondary_element: "Lightning", base_hp: 165, base_mp: 45, base_atk: 28, base_def: 26, base_matk: 14, base_mres: 16, base_spd: 14, hp_growth: 26, mp_growth: 6, atk_growth: 5, def_growth: 5, matk_growth: 2, mres_growth: 3, spd_growth: 1 },
    { id: "lambchop", name: "Lambchop", primary_element: "Dark", secondary_element: "Void", base_hp: 110, base_mp: 75, base_atk: 22, base_def: 15, base_matk: 28, base_mres: 22, base_spd: 25, hp_growth: 15, mp_growth: 10, atk_growth: 4, def_growth: 2, matk_growth: 5, mres_growth: 4, spd_growth: 3 }
  ];

  const CSV_MANIFEST = {
    heroes: "assets/data/heroes.csv",
    weapons: "assets/data/weapons.csv",
    armor: "assets/data/armor.csv",
    relics: "assets/data/relics.csv",
    consumables: "assets/data/consumables.csv",
    hero_spells: "assets/data/hero_spells.csv",
    combat_and_limit_breaks: "assets/data/combat_and_limit_breaks.csv",
    status_effects: "assets/data/status_effects.csv",
    primers_and_synergies: "assets/data/primers_and_synergies.csv",
    enemy_scaling: "assets/data/enemy_scaling.csv",
    arenas: "assets/data/arenas.csv",
    enemies: "assets/data/enemies.csv",
    enemy_abilities: "assets/data/enemy_abilities.csv",
    loot_drops: "assets/data/loot_drops.csv",
    forge_and_economy: "assets/data/forge_and_economy.csv",
    events: "assets/data/elementals_events_v6.2.csv"
  };

  window.GameData = {
    loaded: false,
    tables: {},
    economyMap: {}
  };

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
        } else if (ch === "\r" && next === "\n") {
          row.push(field.trim());
          rows.push(row);
          row = [];
          field = "";
          i++;
        } else if (ch === "\n" || ch === "\r") {
          row.push(field.trim());
          rows.push(row);
          row = [];
          field = "";
        } else {
          field += ch;
        }
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field.trim());
      rows.push(row);
    }

    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.replace(/^\uFEFF/, "").trim());
    const out = [];

    for (let r = 1; r < rows.length; r++) {
      if (!rows[r].length || (rows[r].length === 1 && rows[r][0] === "")) continue;
      const obj = {};
      for (let c = 0; c < headers.length; c++) {
        obj[headers[c]] = rows[r][c] !== undefined ? rows[r][c] : "";
      }
      out.push(obj);
    }
    return out;
  }

  async function loadAllGameData() {
    const entries = Object.entries(CSV_MANIFEST);
    await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error("HTTP " + res.status);
          const txt = await res.text();
          window.GameData.tables[key] = parseCSV(txt);
        } catch (err) {
          console.warn("[Elementals] CSV load fallback for " + url + ":", err.message);
          window.GameData.tables[key] = [];
        }
      })
    );

    const econRows = window.GameData.tables.forge_and_economy || [];
    econRows.forEach((r) => {
      if (r.rule_id) {
        window.GameData.economyMap[r.rule_id] = r;
      }
    });

    window.GameData.loaded = true;
    hydratePartyFromCSV();
    updateTopHUD();
  }

  function createFreshState() {
    const party = DEFAULT_HEROES.map((h) => ({
      id: h.id,
      name: h.name,
      primary_element: h.primary_element,
      secondary_element: h.secondary_element,
      portrait: window.getHeroPortraitPath(h.id),
      hp: h.base_hp,
      maxHp: h.base_hp,
      mp: h.base_mp,
      maxMp: h.base_mp,
      atk: h.base_atk,
      def: h.base_def,
      matk: h.base_matk,
      mres: h.base_mres,
      spd: h.base_spd,
      lb: 0,
      statuses: [],
      equipment: {
        weapon: null,
        head: null,
        chest: null,
        hands: null,
        legs: null,
        feet: null,
        neck: null,
        ring1: null,
        ring2: null
      },
      temper: {
        weapon: 0,
        head: 0,
        chest: 0,
        hands: 0,
        legs: 0,
        feet: 0,
        neck: 0,
        ring1: 0,
        ring2: 0
      }
    }));

    return {
      version: "6.8",
      currentBoard: 1,
      boardIndex: 1,
      currentTile: 1,
      tileIndex: 1,
      rubies: 150,
      level: 1,
      xp: 0,
      nextXp: 100,
      party: party,
      inventory: {
        weapons: [],
        armor: [],
        relics: [],
        consumables: [
          { item_id: "CON_01", item_name: "Astral Potion", quantity: 3, effect_type: "heal_hp", formula_or_value: "120" },
          { item_id: "CON_02", item_name: "Ether Vial", quantity: 2, effect_type: "heal_mp", formula_or_value: "60" }
        ]
      },
      equippedRelics: [],
      armoryUnlocked: {},
      bossesDefeated: {},
      activeBuffs: []
    };
  }

  function syncSaveAliases(st) {
    if (!st) return st;
    if (st.currentBoard !== undefined && st.boardIndex === undefined) st.boardIndex = st.currentBoard;
    if (st.boardIndex !== undefined && st.currentBoard === undefined) st.currentBoard = st.boardIndex;
    if (st.currentTile !== undefined && st.tileIndex === undefined) st.tileIndex = st.currentTile;
    if (st.tileIndex !== undefined && st.currentTile === undefined) st.currentTile = st.tileIndex;

    Object.defineProperties(st, {
      boardIndex: {
        get() { return this.currentBoard || 1; },
        set(v) { this.currentBoard = Number(v) || 1; },
        configurable: true
      },
      tileIndex: {
        get() { return this.currentTile || 1; },
        set(v) { this.currentTile = Number(v) || 1; },
        configurable: true
      }
    });

    window.saveData = st;
    window.GameState = st;
    return st;
  }

  window.saveData = syncSaveAliases(createFreshState());
  window.GameState = window.saveData;

  function hydratePartyFromCSV() {
    const heroRows = window.GameData.tables.heroes || [];
    if (!heroRows.length || !window.saveData || !window.saveData.party) return;

    window.saveData.party.forEach((member) => {
      const row = heroRows.find(
        (r) =>
          String(r.hero_id || "").toLowerCase() === member.id ||
          String(r.hero_name || "").toLowerCase() === member.name.toLowerCase()
      );
      if (row) {
        member.primary_element = row.primary_element || member.primary_element;
        member.secondary_element = row.secondary_element || member.secondary_element;
      }
      member.portrait = window.getHeroPortraitPath(member.id);
      const stats = window.getHeroComputedStats(member);
      const hpRatio = member.maxHp > 0 ? member.hp / member.maxHp : 1;
      const mpRatio = member.maxMp > 0 ? member.mp / member.maxMp : 1;
      member.maxHp = stats.maxHp;
      member.maxMp = stats.maxMp;
      member.atk = stats.atk;
      member.def = stats.def;
      member.matk = stats.matk;
      member.mres = stats.mres;
      member.spd = stats.spd;
      member.hp = Math.max(1, Math.min(member.maxHp, Math.round(member.maxHp * hpRatio)));
      member.mp = Math.max(0, Math.min(member.maxMp, Math.round(member.maxMp * mpRatio)));
    });
  }

  window.getHeroComputedStats = function (hero) {
    const heroRows = window.GameData.tables.heroes || [];
    const baseRow =
      heroRows.find(
        (r) =>
          String(r.hero_id || "").toLowerCase() === String(hero.id).toLowerCase() ||
          String(r.hero_name || "").toLowerCase() === String(hero.name).toLowerCase()
      ) ||
      DEFAULT_HEROES.find((d) => d.id === hero.id) ||
      DEFAULT_HEROES[0];

    const lv = Math.max(1, Number((window.saveData && window.saveData.level) || 1));
    const lvOffset = lv - 1;

    const stats = {
      maxHp: Number(baseRow.base_hp || 120) + Number(baseRow.hp_growth || 15) * lvOffset,
      maxMp: Number(baseRow.base_mp || 60) + Number(baseRow.mp_growth || 8) * lvOffset,
      atk: Number(baseRow.base_atk || 20) + Number(baseRow.atk_growth || 4) * lvOffset,
      def: Number(baseRow.base_def || 15) + Number(baseRow.def_growth || 3) * lvOffset,
      matk: Number(baseRow.base_matk || 20) + Number(baseRow.matk_growth || 4) * lvOffset,
      mres: Number(baseRow.base_mres || 15) + Number(baseRow.mres_growth || 3) * lvOffset,
      spd: Number(baseRow.base_spd || 18) + Number(baseRow.spd_growth || 2) * lvOffset
    };

    const applyStatBonus = (statType, val) => {
      const t = String(statType || "").toUpperCase();
      const v = Number(val || 0);
      if (!v) return;
      if (t === "HP" || t === "MAX_HP") stats.maxHp += v;
      else if (t === "MP" || t === "MAX_MP") stats.maxMp += v;
      else if (t === "ATK") stats.atk += v;
      else if (t === "DEF") stats.def += v;
      else if (t === "MATK") stats.matk += v;
      else if (t === "MRES" || t === "MDEF") stats.mres += v;
      else if (t === "SPD") stats.spd += v;
    };

    const equip = hero.equipment || {};
    const temper = hero.temper || {};
    Object.keys(equip).forEach((slot) => {
      const item = equip[slot];
      if (!item) return;
      const temperMult = 1 + Number(temper[slot] || 0) * 0.08;
      if (item.primary_stat_type) {
        applyStatBonus(item.primary_stat_type, Math.round(Number(item.primary_stat_val || 0) * temperMult));
      }
      if (item.bonus_stat_type) {
        applyStatBonus(item.bonus_stat_type, Math.round(Number(item.bonus_stat_val || 0) * temperMult));
      }
      if (item.atk_bonus) stats.atk += Math.round(Number(item.atk_bonus) * temperMult);
      if (item.matk_bonus) stats.matk += Math.round(Number(item.matk_bonus) * temperMult);
      if (item.def_bonus) stats.def += Math.round(Number(item.def_bonus) * temperMult);
      if (item.mres_bonus) stats.mres += Math.round(Number(item.mres_bonus) * temperMult);
      if (item.hp_bonus) stats.maxHp += Math.round(Number(item.hp_bonus) * temperMult);
      if (item.mp_bonus) stats.maxMp += Math.round(Number(item.mp_bonus) * temperMult);
      if (item.spd_bonus) stats.spd += Math.round(Number(item.spd_bonus) * temperMult);
    });

    return stats;
  };

  window.grantPartyXP = function (amount) {
    const gain = Math.max(0, Math.round(Number(amount || 0)));
    if (!gain) return;
    window.saveData.xp += gain;
    let leveledUp = false;

    while (window.saveData.xp >= window.saveData.nextXp) {
      window.saveData.xp -= window.saveData.nextXp;
      window.saveData.level += 1;
      window.saveData.nextXp = Math.round(100 * Math.pow(window.saveData.level, 1.35));
      leveledUp = true;

      window.saveData.party.forEach((hero) => {
        const s = window.getHeroComputedStats(hero);
        hero.maxHp = s.maxHp;
        hero.maxMp = s.maxMp;
        hero.atk = s.atk;
        hero.def = s.def;
        hero.matk = s.matk;
        hero.mres = s.mres;
        hero.spd = s.spd;
        hero.hp = hero.maxHp;
        hero.mp = hero.maxMp;
      });
    }

    if (leveledUp) {
      window.showToast("⭐ PARTY LEVEL UP! Now Lv." + window.saveData.level);
    }
    updateTopHUD();
  };

  window.showToast = function (msg) {
    const container = document.getElementById("toast-container") || document.getElementById("toast");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast-pill";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.classList.add("fade-out");
      setTimeout(() => el.remove(), 350);
    }, 2400);
  };

  window.setScreen = function (screenId) {
    const screens = ["ui-title", "ui-board", "ui-combat"];
    screens.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (id === screenId) {
        el.classList.remove("hidden");
        el.style.display = "flex";
      } else {
        el.classList.add("hidden");
        el.style.display = "none";
      }
    });

    if (screenId === "ui-title") window.currentState = window.GAME_STATE.TITLE;
    else if (screenId === "ui-board") {
      window.currentState = window.GAME_STATE.BOARD;
      if (window.BoardEngine && typeof window.BoardEngine.syncFromSave === "function") {
        window.BoardEngine.syncFromSave();
      }
      updateTopHUD();
    } else if (screenId === "ui-combat") {
      window.currentState = window.GAME_STATE.COMBAT;
    }
  };

  function toggleModal(modalId, show) {
    const el = document.getElementById(modalId);
    if (!el) return;
    if (show) {
      el.classList.remove("hidden");
      el.style.display = "flex";
    } else {
      el.classList.add("hidden");
      el.style.display = "none";
    }
  }

  window.toggleModal = toggleModal;

  function updateTopHUD() {
    const s = window.saveData;
    if (!s) return;

    const bIdx = Number(s.currentBoard || 1);
    const boardMeta = (window.BOARDS_DATA && window.BOARDS_DATA[bIdx]) || { name: "Board " + bIdx };
    const nameEl = document.getElementById("hud-board-name");
    const tileEl = document.getElementById("hud-tile-num");
    const rubiesEl = document.getElementById("hud-rubies");
    const lvEl = document.getElementById("hud-level");

    if (nameEl) nameEl.textContent = boardMeta.name || "Board " + bIdx;
    if (tileEl) tileEl.textContent = String(s.currentTile || 1);
    if (rubiesEl) rubiesEl.textContent = String(s.rubies || 0);
    if (lvEl) lvEl.textContent = String(s.level || 1);

    const strip = document.getElementById("board-party-strip");
    if (strip && Array.isArray(s.party)) {
      strip.innerHTML = s.party
        .map((h) => {
          const hpPct = Math.max(0, Math.min(100, Math.round((h.hp / Math.max(1, h.maxHp)) * 100)));
          const mpPct = Math.max(0, Math.min(100, Math.round((h.mp / Math.max(1, h.maxMp)) * 100)));
          const portraitSrc = h.portrait || window.getHeroPortraitPath(h.id);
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
        })
        .join("");
    }
  }

  window.updateTopHUD = updateTopHUD;
  window.renderBoardHUD = updateTopHUD;

  window.writeLocalSave = function (dataObj) {
    try {
      const target = dataObj || window.saveData;
      const json = JSON.stringify(target);
      localStorage.setItem(SAVE_KEY, json);
      const contBtn = document.getElementById("btn-continue");
      if (contBtn) contBtn.disabled = false;
      return true;
    } catch (e) {
      console.error("[Elementals] Save failed:", e);
      return false;
    }
  };

  window.saveGame = function () {
    return window.writeLocalSave(window.saveData);
  };

  window.loadGame = function () {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.party)) return false;
      window.saveData = syncSaveAliases(Object.assign(createFreshState(), parsed));
      hydratePartyFromCSV();
      return true;
    } catch (e) {
      console.error("[Elementals] Load failed:", e);
      return false;
    }
  };

  window.startCombatEncounter = function (opts) {
    const options = opts || {};
    if (window.CombatEngine && typeof window.CombatEngine.start === "function") {
      window.setScreen("ui-combat");
      window.CombatEngine.start(options);
    } else {
      window.showToast("⚠️ CombatEngine not ready yet.");
    }
  };

  window.openPeddlerModal = function (deals, onComplete) {
    const modal = document.getElementById("modal-peddler");
    const listEl = document.getElementById("peddler-deals-list");
    const rubyEl = document.getElementById("peddler-ruby-val");
    const leaveBtn = document.getElementById("btn-peddler-leave");
    if (!modal || !listEl) {
      if (typeof onComplete === "function") onComplete();
      return;
    }

    const renderDeals = () => {
      if (rubyEl) rubyEl.textContent = String(window.saveData.rubies || 0);
      listEl.innerHTML = (deals || [])
        .map((deal, idx) => {
          const canAfford = (window.saveData.rubies || 0) >= Number(deal.price || 0);
          return `
            <div class="shop-item-row">
              <div class="shop-item-meta">
                <div class="shop-item-title">${deal.name || "Astral Relic"}</div>
                <div class="shop-item-sub">${deal.desc || "Rare smuggled artifact"}</div>
              </div>
              <button type="button" class="cmd-btn skill peddler-buy-btn" data-idx="${idx}" ${deal.sold || !canAfford ? "disabled" : ""}>
                ${deal.sold ? "SOLD" : "◆ " + deal.price}
              </button>
            </div>
          `;
        })
        .join("");

      listEl.querySelectorAll(".peddler-buy-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = Number(btn.getAttribute("data-idx"));
          const d = deals[i];
          if (!d || d.sold || window.saveData.rubies < d.price) return;
          window.saveData.rubies -= Number(d.price);
          d.sold = true;
          if (typeof d.onBuy === "function") d.onBuy();
          window.saveGame();
          updateTopHUD();
          renderDeals();
        });
      });
    };

    renderDeals();
    toggleModal("modal-peddler", true);

    if (leaveBtn) {
      leaveBtn.onclick = () => {
        toggleModal("modal-peddler", false);
        if (typeof onComplete === "function") onComplete();
      };
    }
  };

  function startRenderLoop() {
    const canvas = document.getElementById("stage");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    function frame(now) {
      if (window.currentState === window.GAME_STATE.BOARD && window.BoardEngine) {
        if (typeof window.BoardEngine.update === "function") {
          window.BoardEngine.update(now);
        }
        if (typeof window.BoardEngine.render === "function") {
          window.BoardEngine.render(ctx, canvas);
        }
      }
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  function bindUIEvents() {
    const bgm = document.getElementById("title-bgm");
    const vid = document.getElementById("title-bg-video");
    const audioBtn = document.getElementById("btn-title-audio");
    let audioMuted = false;

    if (vid) {
      vid.play().catch(() => {});
    }

    if (audioBtn) {
      audioBtn.addEventListener("click", () => {
        audioMuted = !audioMuted;
        audioBtn.textContent = audioMuted ? "🔇" : "🔊";
        audioBtn.classList.toggle("muted", audioMuted);
        if (bgm) {
          bgm.muted = audioMuted;
          if (!audioMuted && bgm.paused) bgm.play().catch(() => {});
        }
      });
    }

    const contBtn = document.getElementById("btn-continue");
    if (contBtn) {
      contBtn.disabled = !localStorage.getItem(SAVE_KEY);
      contBtn.addEventListener("click", () => {
        if (window.loadGame()) {
          window.setScreen("ui-board");
          window.showToast("✨ Save Restored!");
        }
      });
    }

    const newBtn = document.getElementById("btn-new-game");
    if (newBtn) {
      newBtn.addEventListener("click", () => {
        window.saveData = syncSaveAliases(createFreshState());
        hydratePartyFromCSV();
        window.saveGame();
        if (bgm && !audioMuted && bgm.paused) bgm.play().catch(() => {});
        window.setScreen("ui-board");
        window.showToast("🎲 New Adventure Started!");
      });
    }

    const boardTitleBtn = document.getElementById("btn-board-title");
    if (boardTitleBtn) {
      boardTitleBtn.addEventListener("click", () => {
        window.saveGame();
        window.setScreen("ui-title");
      });
    }

    const rollBtn = document.getElementById("btn-roll-dice");
    if (rollBtn) {
      rollBtn.addEventListener("click", () => {
        if (window.BoardEngine && typeof window.BoardEngine.rollDice === "function") {
          window.BoardEngine.rollDice();
        }
      });
    }

    const prevBoardBtn = document.getElementById("btn-prev-board");
    const nextBoardBtn = document.getElementById("btn-next-board");
    const recenterBtn = document.getElementById("btn-recenter");
    const zoomInBtn = document.getElementById("btn-zoom-in");
    const zoomOutBtn = document.getElementById("btn-zoom-out");
    const testBattleBtn = document.getElementById("btn-test-battle");

    if (prevBoardBtn) {
      prevBoardBtn.addEventListener("click", () => {
        const cur = Number(window.saveData.currentBoard || 1);
        window.saveData.currentBoard = cur > 1 ? cur - 1 : 5;
        window.saveData.currentTile = 1;
        if (window.BoardEngine) window.BoardEngine.syncFromSave();
        updateTopHUD();
      });
    }

    if (nextBoardBtn) {
      nextBoardBtn.addEventListener("click", () => {
        const cur = Number(window.saveData.currentBoard || 1);
        window.saveData.currentBoard = cur < 5 ? cur + 1 : 1;
        window.saveData.currentTile = 1;
        if (window.BoardEngine) window.BoardEngine.syncFromSave();
        updateTopHUD();
      });
    }

    if (recenterBtn) {
      recenterBtn.addEventListener("click", () => {
        if (window.BoardEngine && typeof window.BoardEngine.recenter === "function") {
          window.BoardEngine.recenter();
        }
      });
    }

    if (zoomInBtn) {
      zoomInBtn.addEventListener("click", () => {
        if (window.BoardEngine && typeof window.BoardEngine.adjustZoom === "function") {
          window.BoardEngine.adjustZoom(0.15);
        }
      });
    }

    if (zoomOutBtn) {
      zoomOutBtn.addEventListener("click", () => {
        if (window.BoardEngine && typeof window.BoardEngine.adjustZoom === "function") {
          window.BoardEngine.adjustZoom(-0.15);
        }
      });
    }

    if (testBattleBtn) {
      testBattleBtn.addEventListener("click", () => {
        window.startCombatEncounter({ type: "BATTLE" });
      });
    }

    const openShopBtn = document.getElementById("btn-open-shop");
    if (openShopBtn) {
      openShopBtn.addEventListener("click", () => {
        if (window.ShopSystem && typeof window.ShopSystem.open === "function") {
          window.ShopSystem.open();
        } else {
          toggleModal("modal-shop", true);
        }
      });
    }

    const openArmoryBtn = document.getElementById("btn-open-armory");
    if (openArmoryBtn) {
      openArmoryBtn.addEventListener("click", () => {
        window.showToast("🛡️ Party & Astral Armory (Step 5) coming next!");
      });
    }

    const menuBtn = document.getElementById("btn-menu");
    const closeMenuBtn = document.getElementById("btn-close-menu");
    if (menuBtn) menuBtn.addEventListener("click", () => toggleModal("modal-menu", true));
    if (closeMenuBtn) closeMenuBtn.addEventListener("click", () => toggleModal("modal-menu", false));

    const exportBtn = document.getElementById("btn-export-save");
    const importBtn = document.getElementById("btn-import-save");
    const codeBox = document.getElementById("save-code-box");
    const statusBox = document.getElementById("save-status");

    if (exportBtn && codeBox) {
      exportBtn.addEventListener("click", () => {
        const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(window.saveData))));
        codeBox.value = b64;
        if (statusBox) statusBox.textContent = "Save string exported! Copy and store safely.";
      });
    }

    if (importBtn && codeBox) {
      importBtn.addEventListener("click", () => {
        try {
          const decoded = decodeURIComponent(escape(atob(codeBox.value.trim())));
          const parsed = JSON.parse(decoded);
          if (!parsed || !Array.isArray(parsed.party)) throw new Error("Invalid save format");
          window.saveData = syncSaveAliases(Object.assign(createFreshState(), parsed));
          hydratePartyFromCSV();
          window.saveGame();
          if (statusBox) statusBox.textContent = "Save imported! Entering board...";
          setTimeout(() => {
            toggleModal("modal-menu", false);
            window.setScreen("ui-board");
          }, 500);
        } catch (err) {
          if (statusBox) statusBox.textContent = "Invalid save code: " + err.message;
        }
      });
    }

    const creditsBtn = document.getElementById("btn-credits");
    const closeCreditsBtn = document.getElementById("btn-close-credits");
    if (creditsBtn) creditsBtn.addEventListener("click", () => toggleModal("modal-credits", true));
    if (closeCreditsBtn) closeCreditsBtn.addEventListener("click", () => toggleModal("modal-credits", false));
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindUIEvents();
    if (window.BoardEngine && typeof window.BoardEngine.initAssets === "function") {
      window.BoardEngine.initAssets();
    }
    startRenderLoop();
    loadAllGameData();
  });
})();
