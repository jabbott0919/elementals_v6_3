// combat.js — Elementals v6.8 1d20 Dual-Crit Combat Engine, Primers/Synergies, Limit Breaks & Portrait HUD

(function () {
  "use strict";

  const ELEMENT_COLORS = {
    Fire: "#f97316",
    Water: "#38bdf8",
    Earth: "#a3e635",
    Wind: "#2dd4bf",
    Lightning: "#facc15",
    Holy: "#fde047",
    Dark: "#c084fc",
    Void: "#818cf8",
    Physical: "#cbd5e1"
  };

  const DEFAULT_HERO_SPELLS = {
    mal: [
      { spell_id: "SPL_MAL_01", spell_name: "Solar Slash", element: "Fire", mp_cost: 12, target_type: "Single Enemy", damage_type: "Magical", power_mult: 1.55, primer_tag: "Burn", effect_note: "Scorches foe with Fire" },
      { spell_id: "SPL_MAL_02", spell_name: "Radiant Bastion", element: "Holy", mp_cost: 18, target_type: "All Allies", damage_type: "Heal", power_mult: 1.25, primer_tag: "Bless", effect_note: "Heals all allies" }
    ],
    gen: [
      { spell_id: "SPL_GEN_01", spell_name: "Tidal Gale", element: "Water", mp_cost: 14, target_type: "All Enemies", damage_type: "Magical", power_mult: 1.35, primer_tag: "Soak", effect_note: "Drenches all foes" },
      { spell_id: "SPL_GEN_02", spell_name: "Zephyr Mend", element: "Wind", mp_cost: 15, target_type: "Single Ally", damage_type: "Heal", power_mult: 1.8, primer_tag: "Haste", effect_note: "Restores ally HP" }
    ],
    beefstew: [
      { spell_id: "SPL_BEF_01", spell_name: "Tectonic Slam", element: "Earth", mp_cost: 12, target_type: "Single Enemy", damage_type: "Physical", power_mult: 1.65, primer_tag: "Shatter", effect_note: "Crushes armor" },
      { spell_id: "SPL_BEF_02", spell_name: "Thunder Roar", element: "Lightning", mp_cost: 16, target_type: "All Enemies", damage_type: "Magical", power_mult: 1.3, primer_tag: "Shock", effect_note: "Electrifies all foes" }
    ],
    lambchop: [
      { spell_id: "SPL_LMB_01", spell_name: "Eclipse Bolt", element: "Dark", mp_cost: 13, target_type: "Single Enemy", damage_type: "Magical", power_mult: 1.6, primer_tag: "Hex", effect_note: "Curses target" },
      { spell_id: "SPL_LMB_02", spell_name: "Void Rift", element: "Void", mp_cost: 20, target_type: "All Enemies", damage_type: "Magical", power_mult: 1.45, primer_tag: "Rift", effect_note: "Tears dimensional space" }
    ]
  };

  let state = {
    active: false,
    encounterType: "BATTLE",
    arena: null,
    enemies: [],
    turnQueue: [],
    turnIndex: 0,
    round: 1,
    targetedEnemyIdx: 0,
    pendingAction: null,
    subMenu: null,
    onVictoryCallback: null
  };

  function getTables() {
    return (window.GameData && window.GameData.tables) || {};
  }

  function logCombat(text) {
    const box = document.getElementById("combat-log");
    if (!box) return;
    const line = document.createElement("div");
    line.className = "combat-log-line";
    line.textContent = text;
    box.appendChild(line);
    box.scrollTop = box.scrollHeight;
  }

  function clearLog() {
    const box = document.getElementById("combat-log");
    if (box) box.innerHTML = "";
  }

  function resolvePortrait(hero) {
    if (hero && hero.portrait) return hero.portrait;
    if (typeof window.getHeroPortraitPath === "function") {
      return window.getHeroPortraitPath(hero && (hero.id || hero.name));
    }
    const id = String((hero && hero.id) || "mal").toLowerCase();
    return "assets/heroes/portraits/portrait_" + id + ".png";
  }

  function pickArenaForBoard(boardIdx) {
    const arenas = getTables().arenas || [];
    const matching = arenas.filter((r) => Number(r.board_index || r.board || 1) === Number(boardIdx));
    const chosen = matching.length
      ? matching[Math.floor(Math.random() * matching.length)]
      : arenas[0] || {
          arena_id: "ARENA_B1_01",
          arena_name: "Sunlit Meadow",
          favored_elements: "Fire,Earth",
          opposed_elements: "Water",
          field_bonus_pct: "15",
          field_penalty_pct: "10",
          bg_asset: ""
        };

    const favored = String(chosen.favored_elements || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const opposed = String(chosen.opposed_elements || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      id: chosen.arena_id || "ARENA_DEFAULT",
      name: chosen.arena_name || "Astral Field",
      favored: favored,
      opposed: opposed,
      bonusMult: 1 + Number(chosen.field_bonus_pct || 15) / 100,
      penaltyMult: Math.max(0.5, 1 - Number(chosen.field_penalty_pct || 10) / 100),
      bgAsset: chosen.bg_asset || ""
    };
  }

  function getEnemyScalingFactor(boardIdx, encounterType) {
    const lv = Math.max(1, Number((window.GameState && window.GameState.level) || 1));
    const quad = 1 + (lv - 1) * 0.22 + Math.pow(lv - 1, 1.35) * 0.05;
    const tierMult = encounterType === "BOSS" ? 1.35 : encounterType === "ELITE" || encounterType === "MIMIC" ? 1.18 : 1.0;
    return quad * tierMult;
  }

  function pickEnemiesForEncounter(boardIdx, encounterType, forcedEnemyId) {
    const allEnemies = getTables().enemies || [];
    const allAbilities = getTables().enemy_abilities || [];
    const scale = getEnemyScalingFactor(boardIdx, encounterType);

    let pool = [];
    if (forcedEnemyId) {
      pool = allEnemies.filter((r) => String(r.enemy_id) === String(forcedEnemyId));
    } else if (encounterType === "BOSS") {
      pool = allEnemies.filter(
        (r) =>
          Number(r.board_index || 1) === Number(boardIdx) &&
          String(r.enemy_tier || "").toLowerCase().includes("boss")
      );
    } else if (encounterType === "MIMIC") {
      pool = allEnemies.filter((r) => String(r.enemy_name || "").toLowerCase().includes("mimic"));
    } else {
      pool = allEnemies.filter(
        (r) =>
          Number(r.board_index || 1) === Number(boardIdx) &&
          !String(r.enemy_tier || "").toLowerCase().includes("boss")
      );
    }

    let selectedRows = [];
    if (pool.length > 0) {
      if (encounterType === "BOSS" || encounterType === "MIMIC" || forcedEnemyId) {
        selectedRows = [pool[Math.floor(Math.random() * pool.length)]];
      } else {
        const count = encounterType === "ELITE" ? 2 : Math.random() < 0.55 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          selectedRows.push(pool[Math.floor(Math.random() * pool.length)]);
        }
      }
    } else {
      selectedRows = [
        {
          enemy_id: "ENM_FALLBACK_01",
          enemy_name: encounterType === "BOSS" ? "Astral Warden" : encounterType === "MIMIC" ? "Gilded Mimic" : "Aether Slime",
          enemy_tier: encounterType,
          primary_element: "Void",
          base_hp: encounterType === "BOSS" ? 420 : 140,
          base_atk: encounterType === "BOSS" ? 34 : 18,
          base_def: 12,
          base_matk: 28,
          base_mres: 12,
          base_spd: 16,
          base_xp: encounterType === "BOSS" ? 250 : 45,
          base_rubies: encounterType === "BOSS" ? 180 : 25,
          drop_table_id: encounterType === "BOSS" ? "DROP_B" + boardIdx + "_BOSS" : "DROP_B" + boardIdx + "_MOB",
          sprite_asset: ""
        }
      ];
    }

    return selectedRows.map((row, idx) => {
      const abilities = allAbilities.filter((ab) => String(ab.enemy_id) === String(row.enemy_id));
      const suffix = selectedRows.length > 1 ? " " + String.fromCharCode(65 + idx) : "";
      const maxHp = Math.max(30, Math.round(Number(row.base_hp || 120) * scale));
      return {
        uid: "enm_" + idx + "_" + Date.now(),
        enemy_id: row.enemy_id || "ENM_01",
        name: (row.enemy_name || "Shadow Fiend") + suffix,
        tier: row.enemy_tier || encounterType,
        element: row.primary_element || "Void",
        hp: maxHp,
        maxHp: maxHp,
        atk: Math.max(8, Math.round(Number(row.base_atk || 16) * scale)),
        def: Math.max(4, Math.round(Number(row.base_def || 10) * scale)),
        matk: Math.max(8, Math.round(Number(row.base_matk || 16) * scale)),
        mres: Math.max(4, Math.round(Number(row.base_mres || 10) * scale)),
        spd: Math.max(6, Number(row.base_spd || 15)),
        xp: Math.round(Number(row.base_xp || 40) * (1 + (boardIdx - 1) * 0.25)),
        rubies: Math.round(Number(row.base_rubies || 20) * (1 + (boardIdx - 1) * 0.25)),
        dropTableId: row.drop_table_id || "DROP_B" + boardIdx + "_MOB",
        spriteAsset: row.sprite_asset || "",
        introVideo: row.intro_video || "",
        victoryVideo: row.victory_video || "",
        abilities: abilities.map((a) => ({
          id: a.ability_id,
          name: a.ability_name || "Strike",
          element: a.element || row.primary_element || "Physical",
          damageType: a.damage_type || "Physical",
          damageMult: Number(a.damage_mult || 1.25),
          targetType: a.target_type || "Single Hero",
          statusId: a.status_id || "",
          cooldownRounds: Number(a.cooldown_rounds || 0),
          cdRemaining: 0
        })),
        statuses: [],
        primers: []
      };
    });
  }

  function getStatusMeta(statusId) {
    const rows = getTables().status_effects || [];
    const found = rows.find((r) => String(r.status_id).toLowerCase() === String(statusId).toLowerCase());
    if (found) {
      return {
        id: found.status_id,
        name: found.status_name || statusId,
        category: found.category || "Debuff",
        duration: Number(found.default_duration || 2),
        bossCap: String(found.boss_cap || "")
      };
    }
    return { id: statusId, name: statusId, category: "Debuff", duration: 2, bossCap: "5% Max HP" };
  }

  function applyStatus(target, statusId, isBoss) {
    if (!statusId) return;
    const meta = getStatusMeta(statusId);
    const existing = target.statuses.find((s) => s.id === meta.id);
    if (existing) {
      existing.turns = meta.duration;
    } else {
      target.statuses.push({
        id: meta.id,
        name: meta.name,
        category: meta.category,
        turns: meta.duration,
        isBoss: !!isBoss
      });
    }
    logCombat("✨ " + target.name + " is afflicted with " + meta.name + "!");
  }

  function processTurnStatuses(unit, isBoss) {
    if (!unit.statuses || !unit.statuses.length) return true;
    let canAct = true;
    const remaining = [];

    unit.statuses.forEach((st) => {
      const nameLow = String(st.name || st.id).toLowerCase();
      if (nameLow.includes("burn") || nameLow.includes("poison") || nameLow.includes("bleed") || nameLow.includes("doom")) {
        let dot = Math.max(4, Math.round(unit.maxHp * 0.06));
        if (isBoss) {
          dot = Math.min(dot, Math.max(5, Math.round(unit.maxHp * 0.05)));
        }
        unit.hp = Math.max(0, unit.hp - dot);
        logCombat("🔥 " + unit.name + " takes " + dot + " " + st.name + " damage!");
      } else if (nameLow.includes("regen") || nameLow.includes("bless")) {
        const hot = Math.max(5, Math.round(unit.maxHp * 0.07));
        unit.hp = Math.min(unit.maxHp, unit.hp + hot);
        logCombat("💚 " + unit.name + " recovers " + hot + " HP from " + st.name + ".");
      } else if (nameLow.includes("stun") || nameLow.includes("freeze") || nameLow.includes("paralyze")) {
        canAct = false;
        logCombat("❄️ " + unit.name + " is immobilized by " + st.name + "!");
      }

      st.turns -= 1;
      if (st.turns > 0 && unit.hp > 0) {
        remaining.push(st);
      }
    });

    unit.statuses = remaining;
    return canAct && unit.hp > 0;
  }

  function getFieldElementMultiplier(element) {
    if (!state.arena || !element) return 1.0;
    if (state.arena.favored.includes(element)) return state.arena.bonusMult;
    if (state.arena.opposed.includes(element)) return state.arena.penaltyMult;
    return 1.0;
  }

  function roll1d20DualCrit() {
    const roll = Math.floor(Math.random() * 20) + 1;
    if (roll === 20) return { roll: 20, mult: 2.0, label: "NAT 20 MEGA CRIT!" };
    if (roll >= 18) return { roll: roll, mult: 1.5, label: "CRITICAL (" + roll + ")!" };
    if (roll === 1) return { roll: 1, mult: 0.65, label: "GLANCING (1)..." };
    return { roll: roll, mult: 1.0, label: "" };
  }

  function computeDamage(attacker, defender, opts) {
    const options = opts || {};
    const isMagic = String(options.damageType || "Physical").toLowerCase() === "magical";
    const atkStat = isMagic ? Number(attacker.matk || 20) : Number(attacker.atk || 20);
    const defStat = isMagic ? Number(defender.mres || 10) : Number(defender.def || 10);
    const mult = Number(options.powerMult || 1.0);
    const fieldMult = getFieldElementMultiplier(options.element);
    const crit = roll1d20DualCrit();

    const raw = Math.max(4, atkStat * mult * 1.45 - defStat * 0.55);
    const variance = 0.92 + Math.random() * 0.16;
    const total = Math.max(1, Math.round(raw * fieldMult * crit.mult * variance));

    return { damage: total, critLabel: crit.label, fieldMult: fieldMult };
  }

  function checkPrimerSynergy(enemy, newTag) {
    if (!newTag || !enemy) return 0;
    const rows = getTables().primers_and_synergies || [];
    if (!enemy.primers.length) {
      enemy.primers.push(newTag);
      return 0;
    }
    const prevTag = enemy.primers[enemy.primers.length - 1];
    if (prevTag === newTag) return 0;

    const match = rows.find(
      (r) =>
        (String(r.primer_1 || "").toLowerCase() === prevTag.toLowerCase() &&
          String(r.primer_2 || "").toLowerCase() === newTag.toLowerCase()) ||
        (String(r.primer_1 || "").toLowerCase() === newTag.toLowerCase() &&
          String(r.primer_2 || "").toLowerCase() === prevTag.toLowerCase())
    );

    enemy.primers = [];
    const bonusDmg = Math.max(15, Math.round(enemy.maxHp * 0.1));
    const synName = match ? match.synergy_name || "Elemental Detonation" : prevTag + " + " + newTag + " Surge";
    enemy.hp = Math.max(0, enemy.hp - bonusDmg);
    logCombat("⚡ SYNERGY TRIGGERED: " + synName + "! +" + bonusDmg + " bonus burst damage!");
    return bonusDmg;
  }

  function buildTurnQueue() {
    const party = (window.GameState && window.GameState.party) || [];
    const actors = [];

    party.forEach((h, idx) => {
      if (h.hp > 0) {
        actors.push({ side: "hero", index: idx, spd: Number(h.spd || 15), unit: h });
      }
    });

    state.enemies.forEach((e, idx) => {
      if (e.hp > 0) {
        actors.push({ side: "enemy", index: idx, spd: Number(e.spd || 14), unit: e });
      }
    });

    actors.sort((a, b) => b.spd + Math.random() * 3 - (a.spd + Math.random() * 3));
    state.turnQueue = actors;
    state.turnIndex = 0;
  }

  function getCurrentActor() {
    while (state.turnIndex < state.turnQueue.length) {
      const actor = state.turnQueue[state.turnIndex];
      if (actor && actor.unit && actor.unit.hp > 0) return actor;
      state.turnIndex++;
    }
    return null;
  }

  function getAliveEnemies() {
    return state.enemies.filter((e) => e.hp > 0);
  }

  function getAliveHeroes() {
    return ((window.GameState && window.GameState.party) || []).filter((h) => h.hp > 0);
  }

  function ensureTargetedEnemyValid() {
    if (!state.enemies[state.targetedEnemyIdx] || state.enemies[state.targetedEnemyIdx].hp <= 0) {
      const firstAlive = state.enemies.findIndex((e) => e.hp > 0);
      state.targetedEnemyIdx = firstAlive >= 0 ? firstAlive : 0;
    }
  }

  function renderCombatUI() {
    const ui = document.getElementById("ui-combat");
    if (!ui) return;

    if (state.arena && state.arena.bgAsset) {
      ui.style.backgroundImage = 'url("' + state.arena.bgAsset + '")';
    } else {
      ui.style.backgroundImage = "";
    }

    const arenaEl = document.getElementById("combat-arena-name");
    if (arenaEl && state.arena) {
      const favTxt = state.arena.favored.length ? " | ▲ " + state.arena.favored.join("/") : "";
      arenaEl.textContent = "🏟️ " + state.arena.name + favTxt;
    }

    const actor = getCurrentActor();
    const bannerEl = document.getElementById("combat-turn-banner");
    if (bannerEl) {
      if (state.pendingAction) {
        bannerEl.textContent =
          "🎯 Select " +
          (state.pendingAction.targetSide === "enemy" ? "Enemy" : "Ally") +
          " for " +
          state.pendingAction.label;
      } else if (actor) {
        bannerEl.textContent =
          "Round " + state.round + " • " + (actor.side === "hero" ? actor.unit.name + "'s Turn" : actor.unit.name + " Acting...");
      } else {
        bannerEl.textContent = "Round " + state.round;
      }
    }

    ensureTargetedEnemyValid();
    const enemiesEl = document.getElementById("combat-enemies");
    if (enemiesEl) {
      const targetEnemyPulse = state.pendingAction && state.pendingAction.targetSide === "enemy";
      enemiesEl.innerHTML = state.enemies
        .map((en, idx) => {
          const hpPct = Math.max(0, Math.min(100, Math.round((en.hp / Math.max(1, en.maxHp)) * 100)));
          const isTargeted = idx === state.targetedEnemyIdx && en.hp > 0;
          const statusBadges = en.statuses.map((s) => '<span class="status-pill">' + s.name + "</span>").join("");
          const primerBadges = en.primers.map((p) => '<span class="status-pill">⚡' + p + "</span>").join("");
          const spriteHtml = en.spriteAsset
            ? '<img class="enemy-sprite" src="' + en.spriteAsset + '" alt="' + en.name + '" />'
            : '<div class="enemy-sprite" style="display:flex;align-items:center;justify-content:center;font-size:3rem;">👾</div>';

          return `
            <div class="enemy-slot ${en.hp <= 0 ? "defeated" : ""} ${isTargeted ? "targeted" : ""} ${
            targetEnemyPulse && en.hp > 0 ? "targetable-pulse" : ""
          }" data-enemy-idx="${idx}">
              <div class="enemy-name-bar">
                <span class="enemy-name">${en.name}</span>
                <span class="enemy-el-tag">${en.element}</span>
              </div>
              <div class="enemy-hp-wrap"><div class="enemy-hp-fill" style="width:${hpPct}%"></div></div>
              <div class="enemy-hp-text">${en.hp} / ${en.maxHp} HP</div>
              ${spriteHtml}
              <div class="status-row">${statusBadges}${primerBadges}</div>
            </div>
          `;
        })
        .join("");

      enemiesEl.querySelectorAll(".enemy-slot").forEach((card) => {
        card.addEventListener("click", () => {
          const idx = Number(card.getAttribute("data-enemy-idx"));
          if (!state.enemies[idx] || state.enemies[idx].hp <= 0) return;
          state.targetedEnemyIdx = idx;
          if (state.pendingAction && state.pendingAction.targetSide === "enemy") {
            const act = state.pendingAction;
            state.pendingAction = null;
            act.execute(idx);
          } else {
            renderCombatUI();
          }
        });
      });
    }

    const partyEl = document.getElementById("combat-party");
    const party = (window.GameState && window.GameState.party) || [];
    if (partyEl) {
      const targetHeroPulse = state.pendingAction && state.pendingAction.targetSide === "hero";
      partyEl.innerHTML = party
        .map((h, idx) => {
          const hpPct = Math.max(0, Math.min(100, Math.round((h.hp / Math.max(1, h.maxHp)) * 100)));
          const mpPct = Math.max(0, Math.min(100, Math.round((h.mp / Math.max(1, h.maxMp)) * 100)));
          const lbPct = Math.max(0, Math.min(100, Math.round(Number(h.lb || 0))));
          const isTurn = actor && actor.side === "hero" && actor.index === idx;
          const portraitSrc = resolvePortrait(h);
          const statusBadges = (h.statuses || []).map((s) => '<span class="status-pill">' + s.name + "</span>").join("");

          return `
            <div class="hero-slot ${h.hp <= 0 ? "ko" : ""} ${isTurn ? "active-turn" : ""} ${
            targetHeroPulse ? "targetable-pulse" : ""
          }" data-hero-idx="${idx}">
              <div class="hero-card-top">
                <img class="combat-hero-avatar" src="${portraitSrc}" alt="${h.name}" />
                <div class="hero-card-header-meta">
                  <span class="hero-card-name">${h.name}</span>
                  <span class="hero-card-el">${h.primary_element}/${h.secondary_element}</span>
                </div>
              </div>
              <div class="bar-mini hp"><div style="width:${hpPct}%"></div></div>
              <div class="bar-label">HP ${h.hp}/${h.maxHp}</div>
              <div class="bar-mini mp"><div style="width:${mpPct}%"></div></div>
              <div class="bar-label">MP ${h.mp}/${h.maxMp}</div>
              <div class="bar-mini lb"><div style="width:${lbPct}%"></div></div>
              <div class="bar-label">LB ${lbPct}%</div>
              <div class="status-row">${statusBadges}</div>
            </div>
          `;
        })
        .join("");

      partyEl.querySelectorAll(".hero-slot").forEach((card) => {
        card.addEventListener("click", () => {
          const idx = Number(card.getAttribute("data-hero-idx"));
          if (state.pendingAction && state.pendingAction.targetSide === "hero") {
            const act = state.pendingAction;
            state.pendingAction = null;
            act.execute(idx);
          }
        });
      });
    }

    renderCommandDock(actor);
  }

  function renderCommandDock(actor) {
    const dock = document.getElementById("combat-commands");
    if (!dock) return;

    if (!actor || actor.side !== "hero") {
      dock.innerHTML = '<div class="combat-wait-msg">⏳ Enemy turn in progress...</div>';
      return;
    }

    const hero = actor.unit;

    if (state.pendingAction) {
      dock.innerHTML = `
        <button type="button" class="cmd-btn cancel" id="cmd-cancel-target">✖ Cancel Target Selection (${state.pendingAction.label})</button>
      `;
      const cancelBtn = document.getElementById("cmd-cancel-target");
      if (cancelBtn) {
        cancelBtn.onclick = () => {
          state.pendingAction = null;
          renderCombatUI();
        };
      }
      return;
    }

    if (state.subMenu === "skills") {
      const csvSpells = (getTables().hero_spells || []).filter(
        (s) => String(s.hero_id || "").toLowerCase() === String(hero.id).toLowerCase()
      );
      const spells = csvSpells.length ? csvSpells : DEFAULT_HERO_SPELLS[hero.id] || DEFAULT_HERO_SPELLS.mal;

      dock.innerHTML =
        spells
          .map((sp, i) => {
            const cost = Number(sp.mp_cost || 10);
            const disabled = hero.mp < cost;
            return `<button type="button" class="cmd-btn skill spell-pick-btn" data-sp-idx="${i}" ${disabled ? "disabled" : ""}>✨ ${
              sp.spell_name
            } (${cost} MP)</button>`;
          })
          .join("") + '<button type="button" class="cmd-btn cancel" id="cmd-back-root">↩ Back</button>';

      dock.querySelectorAll(".spell-pick-btn").forEach((btn) => {
        btn.onclick = () => {
          const sp = spells[Number(btn.getAttribute("data-sp-idx"))];
          if (sp) initiateSpellCast(hero, sp);
        };
      });
      const backBtn = document.getElementById("cmd-back-root");
      if (backBtn) {
        backBtn.onclick = () => {
          state.subMenu = null;
          renderCombatUI();
        };
      }
      return;
    }

    if (state.subMenu === "items") {
      const items = ((window.GameState && window.GameState.inventory && window.GameState.inventory.consumables) || []).filter(
        (it) => Number(it.quantity || 0) > 0
      );

      if (!items.length) {
        dock.innerHTML = `
          <div class="combat-wait-msg">No consumables in bag!</div>
          <button type="button" class="cmd-btn cancel" id="cmd-back-root">↩ Back</button>
        `;
      } else {
        dock.innerHTML =
          items
            .slice(0, 3)
            .map(
              (it, i) =>
                `<button type="button" class="cmd-btn item item-pick-btn" data-it-idx="${i}">🧪 ${it.item_name} (x${it.quantity})</button>`
            )
            .join("") + '<button type="button" class="cmd-btn cancel" id="cmd-back-root">↩ Back</button>';

        dock.querySelectorAll(".item-pick-btn").forEach((btn) => {
          btn.onclick = () => {
            const it = items[Number(btn.getAttribute("data-it-idx"))];
            if (it) initiateItemUse(hero, it);
          };
        });
      }

      const backBtn = document.getElementById("cmd-back-root");
      if (backBtn) {
        backBtn.onclick = () => {
          state.subMenu = null;
          renderCombatUI();
        };
      }
      return;
    }

    const lbReady = Number(hero.lb || 0) >= 100;
    dock.innerHTML = `
      <button type="button" class="cmd-btn atk" id="cmd-attack">⚔️ Attack</button>
      <button type="button" class="cmd-btn skill" id="cmd-skills">✨ Skills</button>
      <button type="button" class="cmd-btn item" id="cmd-items">🧪 Items</button>
      <button type="button" class="cmd-btn limit" id="cmd-limit" ${lbReady ? "" : "disabled"}>🔥 Limit (${Math.min(
      100,
      Math.round(Number(hero.lb || 0))
    )}%)</button>
    `;

    document.getElementById("cmd-attack").onclick = () => executeHeroAttack(hero);
    document.getElementById("cmd-skills").onclick = () => {
      state.subMenu = "skills";
      renderCombatUI();
    };
    document.getElementById("cmd-items").onclick = () => {
      state.subMenu = "items";
      renderCombatUI();
    };
    document.getElementById("cmd-limit").onclick = () => {
      if (lbReady) executeHeroLimitBreak(hero);
    };
  }

  function executeHeroAttack(hero) {
    ensureTargetedEnemyValid();
    const target = state.enemies[state.targetedEnemyIdx];
    if (!target) return;

    const res = computeDamage(hero, target, {
      damageType: "Physical",
      powerMult: 1.0,
      element: hero.primary_element
    });

    target.hp = Math.max(0, target.hp - res.damage);
    hero.lb = Math.min(100, Number(hero.lb || 0) + 25);
    logCombat(
      "⚔️ " +
        hero.name +
        " strikes " +
        target.name +
        " for " +
        res.damage +
        " dmg! " +
        (res.critLabel ? res.critLabel : "")
    );
    advanceTurn();
  }

  function initiateSpellCast(hero, spell) {
    const tType = String(spell.target_type || "Single Enemy").toLowerCase();
    const isHeal = String(spell.damage_type || "").toLowerCase().includes("heal") || tType.includes("ally");
    const isAll = tType.includes("all");

    const runCast = (targetIdx) => {
      const cost = Number(spell.mp_cost || 10);
      hero.mp = Math.max(0, hero.mp - cost);
      hero.lb = Math.min(100, Number(hero.lb || 0) + 20);
      state.subMenu = null;

      if (isHeal) {
        const recipients = isAll ? getAliveHeroes() : [window.GameState.party[targetIdx]];
        recipients.forEach((ally) => {
          if (!ally || ally.hp <= 0) return;
          const healAmt = Math.max(15, Math.round(Number(hero.matk || 20) * Number(spell.power_mult || 1.4)));
          ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
          logCombat("💚 " + hero.name + " casts " + spell.spell_name + " on " + ally.name + " (+" + healAmt + " HP)!");
        });
      } else {
        const targets = isAll ? getAliveEnemies() : [state.enemies[targetIdx]];
        targets.forEach((en) => {
          if (!en || en.hp <= 0) return;
          const res = computeDamage(hero, en, {
            damageType: spell.damage_type || "Magical",
            powerMult: Number(spell.power_mult || 1.4),
            element: spell.element || hero.primary_element
          });
          en.hp = Math.max(0, en.hp - res.damage);
          logCombat(
            "✨ " +
              hero.name +
              " casts " +
              spell.spell_name +
              " on " +
              en.name +
              " for " +
              res.damage +
              " " +
              (spell.element || "") +
              " dmg! " +
              res.critLabel
          );
          if (en.hp > 0 && spell.primer_tag) {
            checkPrimerSynergy(en, spell.primer_tag);
          }
        });
      }
      advanceTurn();
    };

    if (isAll) {
      runCast(0);
    } else if (isHeal) {
      const alive = getAliveHeroes();
      if (alive.length <= 1) {
        const idx = window.GameState.party.findIndex((h) => h.hp > 0);
        runCast(Math.max(0, idx));
      } else {
        state.pendingAction = { label: spell.spell_name, targetSide: "hero", execute: runCast };
        renderCombatUI();
      }
    } else {
      const alive = getAliveEnemies();
      if (alive.length <= 1) {
        ensureTargetedEnemyValid();
        runCast(state.targetedEnemyIdx);
      } else {
        state.pendingAction = { label: spell.spell_name, targetSide: "enemy", execute: runCast };
        renderCombatUI();
      }
    }
  }

  function initiateItemUse(hero, item) {
    const runItem = (targetIdx) => {
      const ally = window.GameState.party[targetIdx] || hero;
      item.quantity = Math.max(0, Number(item.quantity || 1) - 1);
      state.subMenu = null;

      const eType = String(item.effect_type || "heal_hp").toLowerCase();
      const val = Number(item.formula_or_value || 100);

      if (eType.includes("mp")) {
        ally.mp = Math.min(ally.maxMp, ally.mp + val);
        logCombat("🧪 " + hero.name + " uses " + item.item_name + " on " + ally.name + " (+" + val + " MP)!");
      } else if (eType.includes("revive")) {
        if (ally.hp <= 0) {
          ally.hp = Math.max(1, Math.round(ally.maxHp * 0.5));
          logCombat("🪶 " + hero.name + " revives " + ally.name + " with " + item.item_name + "!");
        }
      } else {
        ally.hp = Math.min(ally.maxHp, ally.hp + val);
        logCombat("🧪 " + hero.name + " uses " + item.item_name + " on " + ally.name + " (+" + val + " HP)!");
      }
      advanceTurn();
    };

    const isRevive = String(item.effect_type || "").toLowerCase().includes("revive");
    if (!isRevive && getAliveHeroes().length <= 1) {
      const idx = window.GameState.party.findIndex((h) => h.hp > 0);
      runItem(Math.max(0, idx));
    } else {
      state.pendingAction = { label: item.item_name, targetSide: "hero", execute: runItem };
      renderCombatUI();
    }
  }

  function executeHeroLimitBreak(hero) {
    hero.lb = 0;
    state.subMenu = null;
    logCombat("🌟 LIMIT BREAK UNLEASHED: " + hero.name + "'s Astral Cataclysm!");

    getAliveEnemies().forEach((en) => {
      const res = computeDamage(hero, en, {
        damageType: "Magical",
        powerMult: 2.6,
        element: hero.primary_element
      });
      en.hp = Math.max(0, en.hp - res.damage);
      logCombat("💥 " + en.name + " takes " + res.damage + " Limit Break damage!");
    });

    advanceTurn();
  }

  function executeEnemyTurn(enemy) {
    const heroes = getAliveHeroes();
    if (!heroes.length) {
      endCombat(false);
      return;
    }

    const target = heroes[Math.floor(Math.random() * heroes.length)];
    const readyAbilities = (enemy.abilities || []).filter((ab) => ab.cdRemaining <= 0);
    const chosenAb = readyAbilities.length ? readyAbilities[Math.floor(Math.random() * readyAbilities.length)] : null;

    if (chosenAb) {
      if (chosenAb.cooldownRounds > 0) chosenAb.cdRemaining = chosenAb.cooldownRounds;
      const isAll = String(chosenAb.targetType || "").toLowerCase().includes("all");
      const targets = isAll ? heroes : [target];

      targets.forEach((h) => {
        const res = computeDamage(enemy, h, {
          damageType: chosenAb.damageType,
          powerMult: chosenAb.damageMult,
          element: chosenAb.element
        });
        h.hp = Math.max(0, h.hp - res.damage);
        h.lb = Math.min(100, Number(h.lb || 0) + 18);
        logCombat("👹 " + enemy.name + " uses " + chosenAb.name + " on " + h.name + " for " + res.damage + " dmg!");
        if (h.hp > 0 && chosenAb.statusId) {
          applyStatus(h, chosenAb.statusId, false);
        }
      });
    } else {
      const res = computeDamage(enemy, target, {
        damageType: "Physical",
        powerMult: 1.0,
        element: enemy.element
      });
      target.hp = Math.max(0, target.hp - res.damage);
      target.lb = Math.min(100, Number(target.lb || 0) + 18);
      logCombat("👹 " + enemy.name + " attacks " + target.name + " for " + res.damage + " dmg!");
    }

    (enemy.abilities || []).forEach((ab) => {
      if (ab.cdRemaining > 0) ab.cdRemaining -= 1;
    });

    advanceTurn();
  }

  function advanceTurn() {
    if (!getAliveEnemies().length) {
      renderCombatUI();
      setTimeout(() => endCombat(true), 550);
      return;
    }
    if (!getAliveHeroes().length) {
      renderCombatUI();
      setTimeout(() => endCombat(false), 550);
      return;
    }

    state.turnIndex += 1;
    let nextActor = getCurrentActor();

    if (!nextActor) {
      state.round += 1;
      buildTurnQueue();
      nextActor = getCurrentActor();
    }

    if (!nextActor) {
      endCombat(getAliveEnemies().length === 0);
      return;
    }

    const isBoss = nextActor.side === "enemy" && String(nextActor.unit.tier || "").toLowerCase().includes("boss");
    const survivedAndReady = processTurnStatuses(nextActor.unit, isBoss);

    if (!getAliveEnemies().length) {
      renderCombatUI();
      setTimeout(() => endCombat(true), 550);
      return;
    }
    if (!getAliveHeroes().length) {
      renderCombatUI();
      setTimeout(() => endCombat(false), 550);
      return;
    }

    renderCombatUI();

    if (!survivedAndReady) {
      setTimeout(() => advanceTurn(), 450);
      return;
    }

    if (nextActor.side === "enemy") {
      setTimeout(() => executeEnemyTurn(nextActor.unit), 650);
    }
  }

  function endCombat(victory) {
    state.active = false;
    state.pendingAction = null;
    state.subMenu = null;

    if (victory) {
      const totalXp = state.enemies.reduce((sum, e) => sum + Number(e.xp || 30), 0);
      const totalRubies = state.enemies.reduce((sum, e) => sum + Number(e.rubies || 15), 0);
      window.GameState.rubies = Number(window.GameState.rubies || 0) + totalRubies;
      if (typeof window.grantPartyXP === "function") window.grantPartyXP(totalXp);

      const primaryEnemy = state.enemies[0] || {};
      const boardIdx = Number(window.GameState.boardIndex || 1);

      const finishReturn = () => {
        if (typeof window.saveGame === "function") window.saveGame();
        window.setScreen("ui-board");
        if (typeof state.onVictoryCallback === "function") {
          state.onVictoryCallback();
        }
      };

      if (state.encounterType === "BOSS") {
        window.GameState.bossesDefeated[primaryEnemy.enemy_id || "BOSS_" + boardIdx] = true;
        if (window.LootSystem && typeof window.LootSystem.grantBossSpoils === "function") {
          window.LootSystem.grantBossSpoils(boardIdx, primaryEnemy.dropTableId, finishReturn);
        } else {
          window.showToast("🏆 Boss Defeated! +" + totalRubies + " Rubies, +" + totalXp + " XP");
          finishReturn();
        }
      } else if (state.encounterType === "MIMIC") {
        if (window.LootSystem && typeof window.LootSystem.grantChestLoot === "function") {
          window.LootSystem.grantChestLoot(boardIdx, finishReturn);
        } else {
          window.showToast("💎 Mimic Defeated! +" + totalRubies + " Rubies, +" + totalXp + " XP");
          finishReturn();
        }
      } else {
        if (window.LootSystem && typeof window.LootSystem.grantCombatLoot === "function") {
          window.LootSystem.grantCombatLoot(boardIdx, primaryEnemy.dropTableId, finishReturn);
        } else {
          window.showToast("⚔️ Victory! +" + totalRubies + " Rubies, +" + totalXp + " XP");
          finishReturn();
        }
      }
    } else {
      // GDD WIPE_01-03: Teleport to Tile 1, deduct 25% Rubies, restore 50% HP/MP, and save
      window.GameState.tileIndex = 1;
      window.GameState.rubies = Math.floor(Number(window.GameState.rubies || 0) * 0.75);
      (window.GameState.party || []).forEach((h) => {
        h.hp = Math.max(1, Math.round(h.maxHp * 0.5));
        h.mp = Math.max(0, Math.round(h.maxMp * 0.5));
        h.statuses = [];
      });
      if (typeof window.saveGame === "function") window.saveGame();
      window.setScreen("ui-board");
      window.showToast("💀 Party Wiped! Returned to Tile 1 (-25% Rubies).");
    }
  }

  window.CombatEngine = {
    start: function (opts) {
      const options = opts || {};
      const boardIdx = Number(options.boardIndex || (window.GameState && window.GameState.boardIndex) || 1);
      state.active = true;
      state.encounterType = String(options.type || "BATTLE").toUpperCase();
      state.arena = pickArenaForBoard(boardIdx);
      state.enemies = pickEnemiesForEncounter(boardIdx, state.encounterType, options.enemyId);
      state.round = 1;
      state.targetedEnemyIdx = 0;
      state.pendingAction = null;
      state.subMenu = null;
      state.onVictoryCallback = options.onVictory || null;

      (window.GameState.party || []).forEach((h) => {
        h.portrait = resolvePortrait(h);
        if (h.hp <= 0) h.hp = 1;
      });

      clearLog();
      logCombat("⚔️ Encounter started in " + state.arena.name + "!");
      buildTurnQueue();
      renderCombatUI();

      const first = getCurrentActor();
      if (first && first.side === "enemy") {
        setTimeout(() => executeEnemyTurn(first.unit), 650);
      }
    }
  };
})();
