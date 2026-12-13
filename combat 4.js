// combat.js — GDD v6.6 Interactive Turn-Based Battle Engine with Hero & Enemy Sprites

window.CombatSystem = (() => {
  const ELEMENT_ADVANTAGE = {
    Fire:      { strong: ["Ice", "Wind"],       weak: ["Water", "Earth"] },
    Ice:       { strong: ["Wind", "Earth"],     weak: ["Fire", "Lightning"] },
    Water:     { strong: ["Fire", "Radiation"], weak: ["Lightning", "Ice"] },
    Lightning: { strong: ["Water", "Ice"],      weak: ["Earth", "Wind"] },
    Earth:     { strong: ["Lightning", "Fire"], weak: ["Wind", "Ice"] },
    Wind:      { strong: ["Earth", "Lightning"],weak: ["Fire", "Ice"] },
    Holy:      { strong: ["Dark", "Void"],      weak: ["Radiation"] },
    Dark:      { strong: ["Holy", "Radiation"], weak: ["Void"] },
    Void:      { strong: ["Dark", "Holy"],      weak: ["Radiation"] },
    Radiation: { strong: ["Holy", "Void"],      weak: ["Water", "Dark"] }
  };

  const DEFAULT_HERO_ROSTER = [
    { id: "mal", name: "Mal", title: "Pyromancer", element: "Fire", maxHp: 120, maxMp: 60, atk: 24, def: 12, int: 28, spd: 16, acc: 95 },
    { id: "beefstew", name: "Beefstew", title: "Terra Guardian", element: "Earth", maxHp: 165, maxMp: 40, atk: 26, def: 22, int: 10, spd: 11, acc: 92 },
    { id: "gen", name: "Gen", title: "Frost Ranger", element: "Ice", maxHp: 115, maxMp: 55, atk: 25, def: 13, int: 20, spd: 21, acc: 98 },
    { id: "lambchop", name: "Lambchop", title: "Void Oracle", element: "Void", maxHp: 110, maxMp: 75, atk: 14, def: 14, int: 30, spd: 18, acc: 96 }
  ];

  const FALLBACK_SPELLS = {
    mal: [
      { spell_id: "mal_fire_1", name: "Ember Slash", element: "Fire", mp_cost: 8, power: 1.45, target: "single", primer: "Burn", unlock_level: 1 },
      { spell_id: "mal_holy_1", name: "Solar Flare", element: "Holy", mp_cost: 12, power: 1.65, target: "single", primer: "Radiant", unlock_level: 1 },
      { spell_id: "mal_rad_1", name: "Isotope Wave", element: "Radiation", mp_cost: 16, power: 1.35, target: "all", primer: "Irradiate", unlock_level: 5 }
    ],
    beefstew: [
      { spell_id: "bs_earth_1", name: "Seismic Slam", element: "Earth", mp_cost: 8, power: 1.4, target: "single", primer: "Shatter", unlock_level: 1 },
      { spell_id: "bs_guard_1", name: "Aegis Bastion", element: "Earth", mp_cost: 10, power: 0, target: "party_shield", primer: "", unlock_level: 1 },
      { spell_id: "bs_light_1", name: "Thunderous Roar", element: "Lightning", mp_cost: 14, power: 1.3, target: "all", primer: "Shock", unlock_level: 5 }
    ],
    gen: [
      { spell_id: "gen_ice_1", name: "Frost Piercer", element: "Ice", mp_cost: 8, power: 1.45, target: "single", primer: "Chill", unlock_level: 1 },
      { spell_id: "gen_water_1", name: "Tidal Volley", element: "Water", mp_cost: 12, power: 1.35, target: "all", primer: "Soak", unlock_level: 1 },
      { spell_id: "gen_wind_1", name: "Gale Barrage", element: "Wind", mp_cost: 14, power: 1.65, target: "single", primer: "Gale", unlock_level: 5 }
    ],
    lambchop: [
      { spell_id: "lc_void_1", name: "Void Reap", element: "Void", mp_cost: 9, power: 1.5, target: "single", primer: "Rift", unlock_level: 1 },
      { spell_id: "lc_dark_1", name: "Shadow Mend", element: "Dark", mp_cost: 12, power: 1.4, target: "party_heal", primer: "", unlock_level: 1 },
      { spell_id: "lc_void_2", name: "Abyssal Nova", element: "Void", mp_cost: 18, power: 1.45, target: "all", primer: "Rift", unlock_level: 5 }
    ]
  };

  let state = null;
  let enemyTurnTimer = null;

  function clearTimers() {
    if (enemyTurnTimer) {
      clearTimeout(enemyTurnTimer);
      enemyTurnTimer = null;
    }
  }

  // Ensure every party hero has valid stats even if localStorage had an older save format
  function sanitizePartyHeroes() {
    const rawList = (window.saveData && (window.saveData.party || window.saveData.heroes)) || [];
    const normalized = DEFAULT_HERO_ROSTER.map((def, idx) => {
      const existing = rawList.find(h =>
        h && (
          String(h.id || "").toLowerCase() === def.id ||
          String(h.name || "").toLowerCase() === def.name.toLowerCase()
        )
      ) || rawList[idx] || {};

      const hero = Object.assign({}, def, existing);
      hero.id = def.id;
      hero.name = hero.name || def.name;
      hero.element = hero.element || def.element;

      if (typeof window.getHeroComputedStats === "function") {
        const computed = window.getHeroComputedStats(hero);
        hero.maxHp = Number(computed.maxHp) || def.maxHp;
        hero.maxMp = Number(computed.maxMp) || def.maxMp;
        hero.atk = Number(computed.atk) || def.atk;
        hero.def = Number(computed.def) || def.def;
        hero.int = Number(computed.int) || def.int;
        hero.spd = Number(computed.spd) || def.spd;
        hero.acc = Number(computed.acc) || def.acc;
      } else {
        hero.maxHp = Number(hero.maxHp) || def.maxHp;
        hero.maxMp = Number(hero.maxMp) || def.maxMp;
        hero.atk = Number(hero.atk) || def.atk;
        hero.def = Number(hero.def) || def.def;
        hero.int = Number(hero.int) || def.int;
        hero.spd = Number(hero.spd) || def.spd;
        hero.acc = Number(hero.acc) || def.acc;
      }

      if (typeof hero.hp !== "number" || isNaN(hero.hp)) hero.hp = hero.maxHp;
      if (typeof hero.mp !== "number" || isNaN(hero.mp)) hero.mp = hero.maxMp;
      hero.hp = Math.max(0, Math.min(hero.maxHp, Math.round(hero.hp)));
      hero.mp = Math.max(0, Math.min(hero.maxMp, Math.round(hero.mp)));
      if (typeof hero.limitGauge !== "number" || isNaN(hero.limitGauge)) hero.limitGauge = 0;
      hero.stance = hero.hp > 0 ? "idle" : "ko";
      return hero;
    });

    // If the entire party entered combat at 0 HP due to a stale save, restore them to full HP
    if (!normalized.some(h => h.hp > 0)) {
      normalized.forEach(h => {
        h.hp = h.maxHp;
        h.mp = h.maxMp;
        h.stance = "idle";
      });
    }

    if (window.saveData) {
      window.saveData.heroes = normalized;
      window.saveData.party = normalized;
    }
    return normalized;
  }

  function getHeroSpriteCandidates(hero) {
    const id = String(hero.id || "mal").toLowerCase();
    const stance = hero.hp <= 0 ? "ko" : (hero.stance || "idle");
    return [
      `assets/sprites/heroes/${id}_${stance}.png`,
      `assets/sprites/heroes/${id}_idle.png`,
      `assets/sprites/heroes/hero_${id}_${stance}.png`,
      `assets/sprites/heroes/hero_${id}_idle.png`,
      `assets/heroes/${id}_${stance}.png`,
      `assets/heroes/${id}_idle.png`
    ];
  }

  function getEnemySpriteCandidates(enemy) {
    const rawCsvSprite = String(enemy.spriteFile || "").trim();
    const cleanId = String(enemy.id || "enemy").toLowerCase().replace(/[^a-z0-9_]/g, "_");
    const cleanName = String(enemy.baseName || enemy.name || "enemy").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    const list = [];
    if (rawCsvSprite) {
      if (rawCsvSprite.includes("/")) {
        list.push(rawCsvSprite);
      } else {
        list.push(`assets/sprites/enemies/${rawCsvSprite}`);
        list.push(`assets/enemies/${rawCsvSprite}`);
      }
    }
    list.push(`assets/sprites/enemies/${cleanId}.png`);
    list.push(`assets/sprites/enemies/enemy_${cleanId}.png`);
    list.push(`assets/sprites/enemies/${cleanName}.png`);
    list.push(`assets/sprites/enemies/enemy_${cleanName}.png`);
    list.push(`assets/enemies/${cleanId}.png`);
    list.push(`assets/enemies/${cleanName}.png`);
    return [...new Set(list)];
  }

  window.__combatCycleSprite = function(imgEl) {
    if (!imgEl) return;
    const raw = imgEl.getAttribute("data-fallbacks") || "";
    const list = raw ? raw.split("|") : [];
    const idx = Number(imgEl.getAttribute("data-fb-idx") || 0) + 1;
    if (idx < list.length) {
      imgEl.setAttribute("data-fb-idx", String(idx));
      imgEl.src = list[idx];
    } else {
      imgEl.style.display = "none";
    }
  };

  function getActiveArena(boardId, encounterType) {
    const b = Math.max(1, Math.min(5, Number(boardId) || 1));
    const isBoss = String(encounterType || "").toUpperCase() === "BOSS";
    const variant = isBoss ? "boss" : `0${Math.floor(Math.random() * 3) + 1}`;
    const bgUrl = `assets/arenas/arena_b${b}_${variant}.png`;

    const arenas = (window.GameDB && window.GameDB.tables && window.GameDB.tables.arenas) || [];
    const match = arenas.find(r => Number(r.board || r.board_id || r.board_num) === b) || {};

    return {
      name: match.arena_name || match.name || `Realm ${b} Arena`,
      element: match.field_element || match.element || "Neutral",
      potencyBonus: isBoss ? 0.15 : 0.10,
      bgUrl
    };
  }

  function buildEnemies(boardId, encounterType, customEnemyIds) {
    const b = Math.max(1, Math.min(5, Number(boardId) || 1));
    const type = String(encounterType || "BATTLE").toUpperCase();
    const enemyTable = (window.GameDB && window.GameDB.tables && window.GameDB.tables.enemies) || [];
    const scalingTable = (window.GameDB && window.GameDB.tables && window.GameDB.tables.enemy_scaling) || [];
    const scaleRow = scalingTable.find(r => Number(r.board || r.board_id) === b) || {};

    const hpMult = Number(scaleRow.hp_mult || (1 + (b - 1) * 0.45));
    const atkMult = Number(scaleRow.atk_mult || (1 + (b - 1) * 0.35));
    const defMult = Number(scaleRow.def_mult || (1 + (b - 1) * 0.25));

    let chosenRows = [];

    if (Array.isArray(customEnemyIds) && customEnemyIds.length > 0) {
      customEnemyIds.forEach(id => {
        const found = enemyTable.find(r => String(r.enemy_id || r.id).toUpperCase() === String(id).toUpperCase());
        if (found) chosenRows.push(found);
      });
    }

    if (!chosenRows.length && enemyTable.length > 0) {
      const boardPool = enemyTable.filter(r => {
        const rb = Number(r.board || r.board_id || 1);
        const tier = String(r.tier || r.type || r.enemy_type || "MOB").toUpperCase();
        if (type === "BOSS") return rb === b && tier.includes("BOSS") && !tier.includes("MINI");
        if (type === "ELITE" || type === "MINIBOSS") return rb === b && (tier.includes("ELITE") || tier.includes("MINI"));
        if (type === "MIMIC") return tier.includes("MIMIC");
        return rb === b && (tier.includes("MOB") || tier.includes("NORMAL") || tier === "");
      });

      if (boardPool.length > 0) {
        const count = (type === "BOSS" || type === "MIMIC") ? 1 : (type === "ELITE" ? 1 : (Math.random() < 0.45 ? 2 : 1));
        for (let i = 0; i < count; i++) {
          chosenRows.push(boardPool[Math.floor(Math.random() * boardPool.length)]);
        }
      }
    }

    if (!chosenRows.length) {
      if (type === "BOSS") {
        chosenRows = [{ enemy_id: `BOSS_B${b}`, name: `Realm ${b} Guardian`, element: "Void", hp: 420, atk: 34, def: 18, int: 30, spd: 15, xp_reward: 180 }];
      } else if (type === "ELITE") {
        chosenRows = [{ enemy_id: `ELITE_B${b}`, name: `Alpha Stalker`, element: "Earth", hp: 230, atk: 27, def: 14, int: 18, spd: 16, xp_reward: 95 }];
      } else if (type === "MIMIC") {
        chosenRows = [{ enemy_id: "MIMIC", name: "Ravenous Chest Mimic", element: "Dark", hp: 210, atk: 28, def: 15, int: 20, spd: 17, xp_reward: 90, sprite: "enemy_mimic.png" }];
      } else {
        chosenRows = [
          { enemy_id: `MOB_B${b}_1`, name: `Wild Fang`, element: "Fire", hp: 110, atk: 19, def: 9, int: 12, spd: 14, xp_reward: 35 },
          { enemy_id: `MOB_B${b}_2`, name: `Thorn Sprite`, element: "Wind", hp: 95, atk: 17, def: 8, int: 16, spd: 17, xp_reward: 35 }
        ];
      }
    }

    return chosenRows.map((r, idx) => {
      const baseHp = Number(r.base_hp || r.hp || 110);
      const baseAtk = Number(r.base_atk || r.atk || 18);
      const baseDef = Number(r.base_def || r.def || 9);
      const baseInt = Number(r.base_int || r.int || 14);
      const baseSpd = Number(r.base_spd || r.spd || 14);
      const maxHp = Math.round(baseHp * (r.board ? 1 : hpMult));
      const rawName = r.enemy_name || r.name || "Fiend";
      return {
        uid: `enemy_${idx}_${Date.now()}`,
        id: r.enemy_id || r.id || `ENEMY_${idx}`,
        baseName: rawName,
        name: chosenRows.length > 1 ? `${rawName} ${String.fromCharCode(65 + idx)}` : rawName,
        spriteFile: r.sprite || r.sprite_file || r.image || r.asset || "",
        element: r.element || "Neutral",
        hp: maxHp,
        maxHp,
        atk: Math.round(baseAtk * (r.board ? 1 : atkMult)),
        def: Math.round(baseDef * (r.board ? 1 : defMult)),
        int: Math.round(baseInt * (r.board ? 1 : atkMult)),
        spd: Math.round(baseSpd),
        xpReward: Number(r.xp_reward || r.xp || 40),
        primerTag: null,
        defending: false
      };
    });
  }

  function getHeroSpells(hero) {
    const lvl = (window.saveData && (window.saveData.level || window.saveData.partyLevel)) || 1;
    const table = (window.GameDB && window.GameDB.tables && window.GameDB.tables.hero_spells) || [];
    const matched = table.filter(r => {
      const owner = String(r.hero || r.hero_id || r.hero_name || "").toLowerCase();
      const unlock = Number(r.unlock_level || r.level_req || 1);
      return (owner === String(hero.id).toLowerCase() || owner === String(hero.name).toLowerCase()) && lvl >= unlock;
    });

    if (matched.length > 0) {
      return matched.map(r => ({
        spell_id: r.spell_id || r.id || r.spell_name,
        name: r.spell_name || r.name || "Elemental Burst",
        element: r.element || hero.element || "Neutral",
        mp_cost: Number(r.mp_cost || r.mp || 10),
        power: Number(r.power_mult || r.power || 1.45),
        target: String(r.target_type || r.target || "single").toLowerCase(),
        primer: r.primer || r.applies_primer || ""
      }));
    }

    const fallback = FALLBACK_SPELLS[String(hero.id).toLowerCase()] || FALLBACK_SPELLS.mal;
    return fallback.filter(s => lvl >= (s.unlock_level || 1));
  }

  function rollD20() {
    const roll = Math.floor(Math.random() * 20) + 1;
    if (roll === 20) return { roll, mult: 2.0, label: "NAT 20 CRIT (2.0x)!" };
    if (roll === 1) return { roll, mult: 1.5, label: "NAT 1 WILD CRIT (1.5x)!" };
    return { roll, mult: 1.0, label: `d20: ${roll}` };
  }

  function getElementMultiplier(atkElem, defElem, arena) {
    let mult = 1.0;
    let note = "";
    const chart = ELEMENT_ADVANTAGE[atkElem];
    if (chart) {
      if (chart.strong.includes(defElem)) {
        mult *= 1.35;
        note = "Super Effective!";
      } else if (chart.weak.includes(defElem)) {
        mult *= 0.75;
        note = "Resisted";
      }
    }
    if (arena && arena.element && String(arena.element).toLowerCase() === String(atkElem).toLowerCase()) {
      mult *= (1 + (arena.potencyBonus || 0.10));
    }
    return { mult, note };
  }

  function addLog(msg) {
    if (!state) return;
    state.logs.push(msg);
    if (state.logs.length > 5) state.logs.shift();
  }

  function resetHeroStances() {
    if (!state) return;
    state.heroes.forEach(h => {
      h.stance = h.hp > 0 ? "idle" : "ko";
    });
  }

  function buildTurnQueue() {
    const actors = [];
    state.heroes.forEach(h => {
      if (h.hp > 0) {
        actors.push({ kind: "hero", id: h.id, spd: (h.spd || 15) + Math.random() * 3 });
      }
    });
    state.enemies.forEach(e => {
      if (e.hp > 0) {
        actors.push({ kind: "enemy", id: e.uid, spd: (e.spd || 14) + Math.random() * 3 });
      }
    });
    actors.sort((a, b) => b.spd - a.spd);
    state.turnQueue = actors;
    state.turnIndex = 0;
  }

  function getCurrentActor() {
    if (!state || !state.turnQueue.length) return null;
    while (state.turnIndex < state.turnQueue.length) {
      const entry = state.turnQueue[state.turnIndex];
      if (entry.kind === "hero") {
        const hero = state.heroes.find(h => h.id === entry.id && h.hp > 0);
        if (hero) return { kind: "hero", unit: hero };
      } else {
        const enemy = state.enemies.find(e => e.uid === entry.id && e.hp > 0);
        if (enemy) return { kind: "enemy", unit: enemy };
      }
      state.turnIndex++;
    }
    return null;
  }

  function getSelectedEnemy() {
    const alive = state.enemies.filter(e => e.hp > 0);
    if (!alive.length) return null;
    const found = alive.find(e => e.uid === state.selectedEnemyUid);
    if (found) return found;
    state.selectedEnemyUid = alive[0].uid;
    return alive[0];
  }

  function checkBattleEnd() {
    const anyEnemyAlive = state.enemies.some(e => e.hp > 0);
    const anyHeroAlive = state.heroes.some(h => h.hp > 0);

    if (!anyEnemyAlive) {
      clearTimers();
      state.phase = "VICTORY";
      state.heroes.forEach(h => {
        if (h.hp > 0) h.stance = "victory";
      });
      const totalXp = state.enemies.reduce((sum, e) => sum + (e.xpReward || 35), 0);
      let xpRes = { leveledUp: false, newLevel: (window.saveData && window.saveData.level) || 1 };
      if (typeof window.grantPartyXp === "function") {
        xpRes = window.grantPartyXp(totalXp);
      }
      addLog(`Victory! Earned +${totalXp} Party XP!`);
      render();
      setTimeout(() => {
        const cb = state.onComplete;
        close();
        if (typeof cb === "function") {
          cb({ victory: true, xpGained: totalXp, leveledUp: xpRes.leveledUp, newLevel: xpRes.newLevel });
        }
      }, 950);
      return true;
    }

    if (!anyHeroAlive) {
      clearTimers();
      state.phase = "DEFEAT";
      state.heroes.forEach(h => { h.stance = "ko"; });
      addLog("The party has fallen...");
      render();
      setTimeout(() => {
        const cb = state.onComplete;
        close();
        if (typeof cb === "function") {
          cb({ victory: false, xpGained: 0 });
        }
      }, 1000);
      return true;
    }

    return false;
  }

  function advanceTurn() {
    if (!state || state.phase === "VICTORY" || state.phase === "DEFEAT") return;
    if (checkBattleEnd()) return;

    resetHeroStances();
    state.turnIndex++;
    let next = getCurrentActor();
    if (!next) {
      state.round += 1;
      buildTurnQueue();
      next = getCurrentActor();
    }
    if (!next) return;

    state.subMenu = "MAIN";

    if (next.kind === "hero") {
      next.unit.defending = false;
      state.phase = "PLAYER_INPUT";
      addLog(`Round ${state.round}: ${next.unit.name}'s turn — choose an action.`);
      render();
    } else {
      next.unit.defending = false;
      state.phase = "ENEMY_TURN";
      render();
      clearTimers();
      enemyTurnTimer = setTimeout(() => {
        executeEnemyTurn(next.unit);
      }, 700);
    }
  }

  function executeEnemyTurn(enemy) {
    if (!state || enemy.hp <= 0) {
      advanceTurn();
      return;
    }
    const aliveHeroes = state.heroes.filter(h => h.hp > 0);
    if (!aliveHeroes.length) {
      checkBattleEnd();
      return;
    }

    const weighted = [];
    aliveHeroes.forEach(h => {
      const weight = h.id === "beefstew" ? 3 : 1;
      for (let i = 0; i < weight; i++) weighted.push(h);
    });
    const target = weighted[Math.floor(Math.random() * weighted.length)];

    const crit = rollD20();
    const elemInfo = getElementMultiplier(enemy.element, target.element, state.arena);
    const rawDmg = Math.max(4, (enemy.atk * 1.15) - (target.def * 0.55));
    const guardMult = target.defending ? 0.5 : 1.0;
    const finalDmg = Math.max(1, Math.round(rawDmg * crit.mult * elemInfo.mult * guardMult));

    target.hp = Math.max(0, target.hp - finalDmg);
    target.limitGauge = Math.min(100, (target.limitGauge || 0) + 18);
    target.stance = target.hp > 0 ? "hurt" : "ko";

    addLog(`${enemy.name} strikes ${target.name} for ${finalDmg} dmg (${crit.label})${elemInfo.note ? " • " + elemInfo.note : ""}`);
    render();

    setTimeout(() => {
      advanceTurn();
    }, 600);
  }

  // --- Player Actions ---
  function handleHeroAttack(mode) {
    if (!state || state.phase !== "PLAYER_INPUT") return;
    const actor = getCurrentActor();
    if (!actor || actor.kind !== "hero") return;
    const hero = actor.unit;
    const target = getSelectedEnemy();
    if (!target) return;

    hero.stance = "attack";
    const isPrecision = mode === "PRECISION";
    const hitChance = isPrecision ? 100 : Math.min(99, hero.acc || 95);
    const hitRoll = Math.random() * 100;

    if (hitRoll > hitChance) {
      addLog(`${hero.name} attacks ${target.name}, but misses!`);
      state.phase = "BUSY";
      render();
      setTimeout(advanceTurn, 500);
      return;
    }

    const crit = rollD20();
    const powerMult = isPrecision ? 0.55 : 1.0;
    const rawDmg = Math.max(5, (hero.atk * 1.25 * powerMult) - (target.def * 0.45));
    const finalDmg = Math.max(1, Math.round(rawDmg * crit.mult));

    target.hp = Math.max(0, target.hp - finalDmg);
    hero.limitGauge = Math.min(100, (hero.limitGauge || 0) + 15);

    const label = isPrecision ? "Precision Strike" : "Attack";
    addLog(`${hero.name} uses ${label} on ${target.name} for ${finalDmg} dmg (${crit.label})`);
    state.phase = "BUSY";
    render();
    setTimeout(advanceTurn, 500);
  }

  function handleHeroSpell(spellIndex) {
    if (!state || state.phase !== "PLAYER_INPUT") return;
    const actor = getCurrentActor();
    if (!actor || actor.kind !== "hero") return;
    const hero = actor.unit;
    const spells = getHeroSpells(hero);
    const spell = spells[spellIndex];
    if (!spell) return;

    if ((hero.mp || 0) < spell.mp_cost) {
      addLog(`Not enough MP for ${spell.name}!`);
      render();
      return;
    }

    hero.stance = "cast";
    hero.mp = Math.max(0, hero.mp - spell.mp_cost);
    hero.limitGauge = Math.min(100, (hero.limitGauge || 0) + 20);

    if (spell.target === "party_heal") {
      const healAmt = Math.round((hero.int || 20) * (spell.power || 1.4) + 25);
      state.heroes.forEach(h => {
        if (h.hp > 0) h.hp = Math.min(h.maxHp, h.hp + healAmt);
      });
      addLog(`${hero.name} casts ${spell.name} — party recovers +${healAmt} HP!`);
    } else if (spell.target === "party_shield") {
      state.heroes.forEach(h => {
        if (h.hp > 0) h.defending = true;
      });
      addLog(`${hero.name} casts ${spell.name} — party guard raised!`);
    } else {
      const targets = spell.target === "all"
        ? state.enemies.filter(e => e.hp > 0)
        : [getSelectedEnemy()].filter(Boolean);

      targets.forEach(t => {
        const crit = rollD20();
        const elemInfo = getElementMultiplier(spell.element, t.element, state.arena);
        let synergyMult = 1.0;
        let synergyNote = "";
        if (t.primerTag && spell.primer && t.primerTag !== spell.primer) {
          synergyMult = 1.35;
          synergyNote = ` • SYNERGY DETONATION (${t.primerTag}+${spell.primer})!`;
          t.primerTag = null;
        } else if (spell.primer) {
          t.primerTag = spell.primer;
        }

        const rawDmg = Math.max(8, ((hero.int || 20) * (spell.power || 1.45)) - (t.def * 0.35));
        const finalDmg = Math.max(1, Math.round(rawDmg * crit.mult * elemInfo.mult * synergyMult));
        t.hp = Math.max(0, t.hp - finalDmg);
        addLog(`${hero.name} casts ${spell.name} on ${t.name} for ${finalDmg} dmg (${crit.label})${elemInfo.note ? " • " + elemInfo.note : ""}${synergyNote}`);
      });
    }

    state.phase = "BUSY";
    render();
    setTimeout(advanceTurn, 550);
  }

  function handleHeroItem(itemName) {
    if (!state || state.phase !== "PLAYER_INPUT") return;
    const actor = getCurrentActor();
    if (!actor || actor.kind !== "hero") return;
    const hero = actor.unit;
    const inv = window.saveData && window.saveData.inventory && window.saveData.inventory.consumables;
    if (!inv || !inv[itemName] || inv[itemName] <= 0) return;

    hero.stance = "cast";
    inv[itemName] -= 1;
    if (inv[itemName] <= 0) delete inv[itemName];

    const lower = itemName.toLowerCase();
    if (lower.includes("ether") || lower.includes("mana")) {
      const mpGain = lower.includes("hi") || lower.includes("mega") ? 60 : 30;
      hero.mp = Math.min(hero.maxMp, hero.mp + mpGain);
      addLog(`${hero.name} uses ${itemName} (+${mpGain} MP)!`);
    } else if (lower.includes("phoenix") || lower.includes("revive")) {
      const fallen = state.heroes.find(h => h.hp <= 0);
      if (fallen) {
        fallen.hp = Math.round(fallen.maxHp * 0.5);
        fallen.stance = "idle";
        addLog(`${hero.name} uses ${itemName} — ${fallen.name} is revived!`);
      } else {
        hero.hp = Math.min(hero.maxHp, hero.hp + 50);
        addLog(`${hero.name} uses ${itemName} (+50 HP)!`);
      }
    } else {
      const hpGain = lower.includes("hi") || lower.includes("mega") || lower.includes("elixir") ? 120 : 60;
      hero.hp = Math.min(hero.maxHp, hero.hp + hpGain);
      addLog(`${hero.name} uses ${itemName} (+${hpGain} HP)!`);
    }

    state.phase = "BUSY";
    render();
    setTimeout(advanceTurn, 500);
  }

  function handleHeroDefend() {
    if (!state || state.phase !== "PLAYER_INPUT") return;
    const actor = getCurrentActor();
    if (!actor || actor.kind !== "hero") return;
    const hero = actor.unit;

    hero.defending = true;
    const mpRecover = Math.max(4, Math.round((hero.maxMp || 40) * 0.12));
    hero.mp = Math.min(hero.maxMp, (hero.mp || 0) + mpRecover);
    hero.limitGauge = Math.min(100, (hero.limitGauge || 0) + 12);

    addLog(`${hero.name} takes a defensive stance (+${mpRecover} MP, 50% dmg reduction).`);
    state.phase = "BUSY";
    render();
    setTimeout(advanceTurn, 450);
  }

  function handleHeroLimitBreak() {
    if (!state || state.phase !== "PLAYER_INPUT") return;
    const actor = getCurrentActor();
    if (!actor || actor.kind !== "hero") return;
    const hero = actor.unit;
    if ((hero.limitGauge || 0) < 100) return;

    hero.stance = "cast";
    hero.limitGauge = 0;
    const targets = state.enemies.filter(e => e.hp > 0);
    const baseStat = Math.max(hero.atk || 20, hero.int || 20);

    targets.forEach(t => {
      const elemInfo = getElementMultiplier(hero.element, t.element, state.arena);
      const dmg = Math.max(25, Math.round(baseStat * 2.8 * elemInfo.mult));
      t.hp = Math.max(0, t.hp - dmg);
      addLog(`LIMIT BREAK! ${hero.name} unleashes Ascendant Fury on ${t.name} for ${dmg} dmg!`);
    });

    state.phase = "BUSY";
    render();
    setTimeout(advanceTurn, 650);
  }

  function render() {
    const root = document.getElementById("ui-combat");
    if (!root || !state) return;

    const actor = getCurrentActor();
    const activeHero = actor && actor.kind === "hero" ? actor.unit : null;
    const selectedEnemy = getSelectedEnemy();
    const isPlayerTurn = state.phase === "PLAYER_INPUT" && !!activeHero;

    const enemyCardsHtml = state.enemies.map(e => {
      const alive = e.hp > 0;
      const isSelected = selectedEnemy && selectedEnemy.uid === e.uid && alive;
      const pct = Math.max(0, Math.min(100, Math.round((e.hp / Math.max(1, e.maxHp)) * 100)));
      const spriteCandidates = getEnemySpriteCandidates(e);
      return `
        <div data-select-enemy="${e.uid}" style="flex:1;min-width:140px;padding:8px 10px;border-radius:12px;background:rgba(12,17,30,0.84);border:2px solid ${isSelected ? "#facc15" : "rgba(148,163,184,0.35)"};opacity:${alive ? 1 : 0.38};cursor:${alive ? "pointer" : "default"};display:flex;flex-direction:column;align-items:center;">
          <div style="width:100%;display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:800;color:#f8fafc;font-size:0.86rem;">${e.name}</span>
            <span style="font-size:0.7rem;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,0.12);color:#fde047;">${e.element}</span>
          </div>
          <div style="height:88px;display:flex;align-items:center;justify-content:center;margin:2px 0;">
            <img src="${spriteCandidates[0]}" data-fallbacks="${spriteCandidates.join("|")}" data-fb-idx="0" onerror="window.__combatCycleSprite(this)" alt="${e.name}" style="max-height:84px;max-width:120px;object-fit:contain;filter:drop-shadow(0 4px 10px rgba(0,0,0,0.85));" />
          </div>
          <div style="width:100%;height:8px;background:#1e293b;border-radius:999px;overflow:hidden;margin-bottom:4px;">
            <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#ef4444,#f97316);"></div>
          </div>
          <div style="width:100%;display:flex;justify-content:space-between;font-size:0.74rem;color:#cbd5e1;">
            <span>HP ${e.hp}/${e.maxHp}</span>
            <span>${e.primerTag ? `Primer: ${e.primerTag}` : (isSelected ? "TARGET" : "")}</span>
          </div>
        </div>
      `;
    }).join("");

    const partyCardsHtml = state.heroes.map(h => {
      const alive = h.hp > 0;
      const isActive = activeHero && activeHero.id === h.id;
      const hpPct = Math.max(0, Math.min(100, Math.round((h.hp / Math.max(1, h.maxHp)) * 100)));
      const mpPct = Math.max(0, Math.min(100, Math.round((h.mp / Math.max(1, h.maxMp)) * 100)));
      const lbPct = Math.max(0, Math.min(100, Math.round(h.limitGauge || 0)));
      const heroSprites = getHeroSpriteCandidates(h);
      return `
        <div style="padding:6px 8px;border-radius:10px;background:${isActive ? "rgba(30,41,59,0.95)" : "rgba(10,15,28,0.85)"};border:2px solid ${isActive ? "#38bdf8" : "rgba(148,163,184,0.25)"};opacity:${alive ? 1 : 0.45};display:flex;align-items:center;gap:8px;">
          <img src="${heroSprites[0]}" data-fallbacks="${heroSprites.join("|")}" data-fb-idx="0" onerror="window.__combatCycleSprite(this)" alt="${h.name}" style="width:46px;height:46px;object-fit:contain;flex-shrink:0;filter:drop-shadow(0 2px 6px rgba(0,0,0,0.8));" />
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;font-weight:800;color:${isActive ? "#7dd3fc" : "#f1f5f9"};">
              <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${h.name} ${isActive ? "◀" : ""}</span>
              <span style="font-size:0.68rem;color:#94a3b8;">${h.element}</span>
            </div>
            <div style="font-size:0.7rem;color:#86efac;margin-top:1px;">HP ${h.hp}/${h.maxHp}</div>
            <div style="height:5px;background:#1e293b;border-radius:999px;overflow:hidden;margin:2px 0;">
              <div style="width:${hpPct}%;height:100%;background:#22c55e;"></div>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:0.68rem;color:#93c5fd;">
              <span>MP ${h.mp}/${h.maxMp}</span>
              <span style="color:${lbPct >= 100 ? "#facc15" : "#cbd5e1"};">LB ${lbPct}%</span>
            </div>
            <div style="height:4px;background:#1e293b;border-radius:999px;overflow:hidden;margin-top:2px;">
              <div style="width:${mpPct}%;height:100%;background:#3b82f6;"></div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    let controlsHtml = "";
    if (!isPlayerTurn) {
      controlsHtml = `
        <div style="padding:14px;text-align:center;color:#fde047;font-weight:700;font-size:0.92rem;">
          ${state.phase === "VICTORY" ? "Victory!" : (state.phase === "DEFEAT" ? "Defeat..." : "Enemy acting...")}
        </div>
      `;
    } else if (state.subMenu === "ATTACK") {
      controlsHtml = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button data-act="atk-normal" style="padding:11px;border:none;border-radius:10px;background:#dc2626;color:#fff;font-weight:800;cursor:pointer;">Regular Attack<br><span style="font-size:0.72rem;font-weight:500;">100% DMG • ${activeHero.acc || 95}% ACC</span></button>
          <button data-act="atk-precision" style="padding:11px;border:none;border-radius:10px;background:#d97706;color:#fff;font-weight:800;cursor:pointer;">Precision Strike<br><span style="font-size:0.72rem;font-weight:500;">55% DMG • Never Misses</span></button>
        </div>
        <button data-act="back-main" style="margin-top:8px;width:100%;padding:8px;border:1px solid #475569;border-radius:8px;background:#1e293b;color:#cbd5e1;font-weight:700;cursor:pointer;">← Back</button>
      `;
    } else if (state.subMenu === "SPELLS") {
      const spells = getHeroSpells(activeHero);
      const spellBtns = spells.map((sp, idx) => {
        const canAfford = (activeHero.mp || 0) >= sp.mp_cost;
        return `
          <button data-spell-idx="${idx}" ${canAfford ? "" : "disabled"} style="padding:9px 10px;border:1px solid ${canAfford ? "#38bdf8" : "#334155"};border-radius:9px;background:${canAfford ? "rgba(14,116,144,0.45)" : "rgba(15,23,42,0.6)"};color:${canAfford ? "#f0f9ff" : "#64748b"};text-align:left;cursor:${canAfford ? "pointer" : "not-allowed"};">
            <div style="display:flex;justify-content:space-between;font-weight:800;font-size:0.82rem;">
              <span>${sp.name}</span>
              <span style="color:#7dd3fc;">${sp.mp_cost} MP</span>
            </div>
            <div style="font-size:0.7rem;color:#bae6fd;">${sp.element} • ${sp.target === "all" ? "All Enemies" : (sp.target.startsWith("party") ? "Party" : "Single")}</div>
          </button>
        `;
      }).join("");
      controlsHtml = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;max-height:135px;overflow-y:auto;">${spellBtns}</div>
        <button data-act="back-main" style="margin-top:8px;width:100%;padding:8px;border:1px solid #475569;border-radius:8px;background:#1e293b;color:#cbd5e1;font-weight:700;cursor:pointer;">← Back</button>
      `;
    } else if (state.subMenu === "ITEMS") {
      const inv = (window.saveData && window.saveData.inventory && window.saveData.inventory.consumables) || {};
      const keys = Object.keys(inv).filter(k => inv[k] > 0);
      const itemBtns = keys.length
        ? keys.map(k => `
            <button data-item-name="${k}" style="padding:9px 10px;border:1px solid #34d399;border-radius:9px;background:rgba(6,95,70,0.45);color:#ecfdf5;font-weight:700;font-size:0.82rem;text-align:left;cursor:pointer;">
              ${k} <span style="float:right;color:#6ee7b7;">x${inv[k]}</span>
            </button>
          `).join("")
        : `<div style="grid-column:1/-1;text-align:center;color:#94a3b8;padding:12px;font-size:0.85rem;">No consumable items available.</div>`;
      controlsHtml = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;max-height:135px;overflow-y:auto;">${itemBtns}</div>
        <button data-act="back-main" style="margin-top:8px;width:100%;padding:8px;border:1px solid #475569;border-radius:8px;background:#1e293b;color:#cbd5e1;font-weight:700;cursor:pointer;">← Back</button>
      `;
    } else {
      const lbReady = (activeHero.limitGauge || 0) >= 100;
      controlsHtml = `
        <div style="font-size:0.8rem;font-weight:800;color:#7dd3fc;margin-bottom:6px;text-align:center;">
          ${activeHero.name}'s Turn — Select Action
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button data-act="open-attack" style="padding:11px;border:none;border-radius:10px;background:linear-gradient(180deg,#ef4444,#b91c1c);color:#fff;font-weight:800;font-size:0.9rem;cursor:pointer;">⚔️ Attack</button>
          <button data-act="open-spells" style="padding:11px;border:none;border-radius:10px;background:linear-gradient(180deg,#0284c7,#0369a1);color:#fff;font-weight:800;font-size:0.9rem;cursor:pointer;">✨ Skills & Magic</button>
          <button data-act="open-items" style="padding:10px;border:none;border-radius:10px;background:linear-gradient(180deg,#059669,#047857);color:#fff;font-weight:800;font-size:0.88rem;cursor:pointer;">🧪 Items</button>
          <button data-act="defend" style="padding:10px;border:none;border-radius:10px;background:linear-gradient(180deg,#475569,#334155);color:#fff;font-weight:800;font-size:0.88rem;cursor:pointer;">🛡️ Defend</button>
        </div>
        ${lbReady ? `<button data-act="limit-break" style="margin-top:8px;width:100%;padding:11px;border:2px solid #fef08a;border-radius:10px;background:linear-gradient(90deg,#f59e0b,#eab308);color:#1a1200;font-weight:900;font-size:0.95rem;cursor:pointer;">🔥 LIMIT BREAK (100%) 🔥</button>` : ""}
      `;
    }

    const logHtml = state.logs.map(l => `<div style="padding:2px 0;border-bottom:1px solid rgba(255,255,255,0.06);">${l}</div>`).join("");

    root.innerHTML = `
      <div style="width:100%;height:100%;display:flex;flex-direction:column;justify-content:space-between;padding:10px 12px;box-sizing:border-box;background-image:linear-gradient(180deg,rgba(7,10,20,0.58),rgba(7,10,20,0.82)),url('${state.arena.bgUrl}');background-size:cover;background-position:center;color:#fff;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-radius:10px;background:rgba(10,14,26,0.85);border:1px solid rgba(246,213,126,0.4);margin-bottom:8px;">
            <span style="font-weight:800;color:#f6d57e;font-size:0.85rem;">${state.arena.name}</span>
            <span style="font-size:0.75rem;color:#93c5fd;">Field: ${state.arena.element} (+${Math.round(state.arena.potencyBonus * 100)}%)</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">${enemyCardsHtml}</div>
        </div>

        <div style="background:rgba(9,13,24,0.84);border:1px solid rgba(148,163,184,0.3);border-radius:10px;padding:7px 10px;font-size:0.76rem;line-height:1.3;color:#e2e8f0;max-height:92px;overflow-y:auto;">
          ${logHtml}
        </div>

        <div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">
            ${partyCardsHtml}
          </div>
          <div style="background:rgba(10,15,28,0.92);border:1px solid rgba(246,213,126,0.45);border-radius:12px;padding:9px;">
            ${controlsHtml}
          </div>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-select-enemy]").forEach(el => {
      el.onclick = () => {
        const uid = el.getAttribute("data-select-enemy");
        const target = state.enemies.find(e => e.uid === uid && e.hp > 0);
        if (target) {
          state.selectedEnemyUid = uid;
          render();
        }
      };
    });

    root.querySelectorAll("[data-act]").forEach(btn => {
      btn.onclick = () => {
        const act = btn.getAttribute("data-act");
        if (act === "open-attack") { state.subMenu = "ATTACK"; render(); }
        else if (act === "open-spells") { state.subMenu = "SPELLS"; render(); }
        else if (act === "open-items") { state.subMenu = "ITEMS"; render(); }
        else if (act === "back-main") { state.subMenu = "MAIN"; render(); }
        else if (act === "atk-normal") handleHeroAttack("NORMAL");
        else if (act === "atk-precision") handleHeroAttack("PRECISION");
        else if (act === "defend") handleHeroDefend();
        else if (act === "limit-break") handleHeroLimitBreak();
      };
    });

    root.querySelectorAll("[data-spell-idx]").forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute("data-spell-idx"));
        handleHeroSpell(idx);
      };
    });

    root.querySelectorAll("[data-item-name]").forEach(btn => {
      btn.onclick = () => {
        const name = btn.getAttribute("data-item-name");
        handleHeroItem(name);
      };
    });
  }

  function start(config) {
    clearTimers();
    const opts = config || {};
    const bId = Number(opts.boardId || (window.saveData && window.saveData.boardIndex) || 1);
    const heroes = sanitizePartyHeroes();
    const arena = getActiveArena(bId, opts.type);
    const enemies = buildEnemies(bId, opts.type, opts.enemyIds);

    state = {
      type: opts.type || "BATTLE",
      boardId: bId,
      tileId: opts.tileId || 1,
      arena,
      heroes,
      enemies,
      selectedEnemyUid: enemies[0] ? enemies[0].uid : null,
      turnQueue: [],
      turnIndex: 0,
      round: 1,
      phase: "INIT",
      subMenu: "MAIN",
      logs: [`Encounter started in ${arena.name}!`],
      onComplete: opts.onComplete || null
    };

    buildTurnQueue();
    const first = getCurrentActor();
    if (first && first.kind === "hero") {
      state.phase = "PLAYER_INPUT";
      addLog(`Round 1: ${first.unit.name}'s turn — choose an action.`);
      render();
    } else if (first && first.kind === "enemy") {
      state.phase = "ENEMY_TURN";
      addLog(`Round 1: ${first.unit.name} acts first!`);
      render();
      enemyTurnTimer = setTimeout(() => executeEnemyTurn(first.unit), 700);
    }
  }

  function close() {
    clearTimers();
    const root = document.getElementById("ui-combat");
    if (root) {
      root.innerHTML = "";
      root.style.display = "none";
    }
    state = null;
  }

  return {
    start,
    close
  };
})();
