// combat.js — GDD v6.8 Turn-Based Combat Engine (540x960 Portrait, 1d20 Dual-Crit, Arenas, Primers & Wipe Rules) (Patched)

const CombatEngine = (() => {
  // GDD Vol 2 & combat_and_limit_breaks.csv CMB_04: 1.5x Strong / 1.0x Neutral / 0.5x Resistant
  // Ice uses Water profile; Radiation uses Holy profile
  const ELEMENT_MATRIX = {
    Fire:      { Wind: 1.5, Ice: 1.5, Earth: 0.5, Water: 0.5 },
    Water:     { Fire: 1.5, Earth: 1.5, Lightning: 0.5, Wind: 0.5 },
    Ice:       { Fire: 1.5, Earth: 1.5, Lightning: 0.5, Wind: 0.5 },
    Earth:     { Lightning: 1.5, Fire: 1.5, Wind: 0.5, Water: 0.5 },
    Wind:      { Earth: 1.5, Water: 1.5, Fire: 0.5, Ice: 0.5 },
    Lightning: { Water: 1.5, Ice: 1.5, Earth: 0.5 },
    Holy:      { Dark: 1.5, Void: 1.5 },
    Radiation: { Dark: 1.5, Void: 1.5 },
    Dark:      { Holy: 1.5, Void: 1.5 },
    Void:      { Holy: 1.5, Dark: 1.5 }
  };

  const MAX_ELEMENTAL_RES = 0.70; // GDD Vol 2: 70% Elemental Resistance Cap

  let state = {
    active: false,
    type: "BATTLE",
    boardIndex: 1,
    tileId: 1,
    round: 1,
    arena: null,
    turnQueue: [],
    turnIndex: 0,
    enemies: [],
    selectedTargetIdx: 0,
    phase: "IDLE",
    onVictory: null,
    onDefeat: null,
    malakorPhase2Triggered: false
  };

  function getTables() {
    return (window.GameData && window.GameData.tables) || {};
  }

  function getSave() {
    return window.saveData || window.GameState;
  }

  function roll1d20() {
    return Math.floor(Math.random() * 20) + 1;
  }

  function getElementMultiplier(atkElem, defElem) {
    if (!atkElem || !defElem || atkElem === "Physical" || atkElem === "Neutral") return 1.0;
    const row = ELEMENT_MATRIX[atkElem];
    if (row && row[defElem]) return row[defElem];
    return 1.0;
  }

  // Canonical arenas.csv lookup: boosted_element_1/2, weakened_element_1/2, boost_mult, weaken_mult
  function pickArenaForBoard(boardIndex, tileId, isBoss) {
    const arenas = getTables().arenas || [];
    if (arenas.length === 0) return null;
    if (isBoss) {
      const bossArena = arenas.find(a => Number(a.board_index) === Number(boardIndex) && String(a.is_boss_arena).toLowerCase() === "true");
      if (bossArena) return bossArena;
    }
    const matching = arenas.find(a =>
      Number(a.board_index) === Number(boardIndex) &&
      Number(tileId) >= Number(a.tile_min || 1) &&
      Number(tileId) <= Number(a.tile_max || 100)
    );
    return matching || arenas.find(a => Number(a.board_index) === Number(boardIndex)) || arenas[0];
  }

  function getArenaFieldMultiplier(arena, element) {
    if (!arena || !element) return 1.0;
    const el = String(element).toLowerCase();
    const boosted = [arena.boosted_element_1, arena.boosted_element_2]
      .filter(Boolean).map(e => String(e).toLowerCase());
    const weakened = [arena.weakened_element_1, arena.weakened_element_2]
      .filter(Boolean).map(e => String(e).toLowerCase());
    if (boosted.includes(el)) {
      return Number(arena.boost_mult ?? (String(arena.is_boss_arena).toLowerCase() === "true" ? 1.15 : 1.10));
    }
    if (weakened.includes(el)) {
      return Number(arena.weaken_mult ?? (String(arena.is_boss_arena).toLowerCase() === "true" ? 0.85 : 0.90));
    }
    return 1.0;
  }

  function getUnitElementalResistance(unit, element) {
    if (!unit || !element) return 0;
    const el = String(element).toLowerCase();
    const sd = getSave();
    let res = 0;

    if (unit.side === "HERO" && sd && Array.isArray(sd.equippedRelics)) {
      const relics = getTables().relics || [];
      sd.equippedRelics.forEach(rid => {
        const rel = relics.find(r => (r.relic_id || r.item_id) === rid);
        if (!rel) return;
        const key = String(rel.primary_stat_key || "").toLowerCase();
        const val = Number(rel.primary_stat_val || 0);
        if (key === `${el}_res_pct` || key === "all_ele_res_pct") {
          res += val;
        }
      });
    }

    return Math.min(MAX_ELEMENTAL_RES, Math.max(0, res));
  }

  function logCombat(msg) {
    const logBox = document.getElementById("combat-log") || document.getElementById("combat-log-text");
    if (!logBox) return;
    const line = document.createElement("div");
    line.className = "combat-log-line";
    line.textContent = msg;
    logBox.appendChild(line);
    while (logBox.children.length > 20) {
      logBox.removeChild(logBox.firstChild);
    }
    logBox.scrollTop = logBox.scrollHeight;
  }

  function spawnPopup(targetEl, text, color = "#ffd166") {
    if (!targetEl) return;
    const pop = document.createElement("div");
    pop.className = "combat-dmg-popup";
    pop.style.cssText = "position:absolute;top:8px;left:50%;transform:translateX(-50%);font-weight:900;font-size:0.88rem;pointer-events:none;text-shadow:0 2px 6px #000;z-index:20;";
    pop.textContent = text;
    pop.style.color = color;
    targetEl.style.position = "relative";
    targetEl.appendChild(pop);
    setTimeout(() => pop.remove(), 950);
  }

  // Canonical enemy_scaling.csv ELVL_01-05 & SCALE_01-04
  function computeEnemyLevel(boardIndex, tileId, isBoss) {
    const sd = getSave();
    const partyLv = Number((sd && sd.level) || 1);
    const b = Number(boardIndex || 1);
    const t = Number(tileId || 1);
    const brackets = {
      1: { min: 1, max: 6, boss: 6, offset: -1 },
      2: { min: 6, max: 11, boss: 11, offset: -1 },
      3: { min: 11, max: 16, boss: 16, offset: -1 },
      4: { min: 16, max: 21, boss: 21, offset: 0 },
      5: { min: 21, max: 25, boss: 25, offset: 0 }
    };
    const cfg = brackets[b] || brackets[1];
    if (isBoss) return cfg.boss;
    const rawLv = partyLv + cfg.offset + Math.floor(t / 34);
    return Math.min(cfg.max, Math.max(cfg.min, rawLv));
  }

  // Match enemy_abilities.csv using entity_id, enemy_name, or ENEMY_B<board>_0<slot> / BOSS_B<board>_100
  function getAbilitiesForEnemy(rawEnemy, boardNum, slotIdx, isBoss) {
    const allAbilities = getTables().enemy_abilities || [];
    if (allAbilities.length === 0) return [];

    const eid = String(rawEnemy.entity_id || rawEnemy.enemy_id || "").trim();
    let matches = allAbilities.filter(a => String(a.entity_id || "").trim() === eid);
    if (matches.length > 0) return matches;

    const ename = String(rawEnemy.enemy_name || "").trim().toLowerCase();
    matches = allAbilities.filter(a => String(a.enemy_name || "").trim().toLowerCase() === ename);
    if (matches.length > 0) return matches;

    const fallbackKey = isBoss
      ? `BOSS_B${boardNum}_100`
      : `ENEMY_B${boardNum}_0${(slotIdx % 9) + 1}`;
    return allAbilities.filter(a => String(a.entity_id || "").trim() === fallbackKey);
  }

  function buildEncounterEnemies(opts) {
    const tables = getTables();
    const allEnemies = tables.enemies || [];
    const boardNum = Number(opts.boardIndex || 1);
    const tileId = Number(opts.tileId || 1);
    const encType = String(opts.type || "BATTLE").toUpperCase();
    const isBoss = encType === "BOSS";
    const isElite = encType === "ELITE" || encType === "MIMIC";

    let chosen = [];
    if (opts.enemyId) {
      const exact = allEnemies.find(e => (e.entity_id || e.enemy_id) === opts.enemyId);
      if (exact) chosen = [exact];
    }

    if (chosen.length === 0) {
      const boardPool = allEnemies.filter(e => {
        const b = Number(e.board_index || 1);
        const rowBoss = String(e.is_boss || "").toLowerCase() === "true";
        if (isBoss) return b === boardNum && rowBoss && !String(e.entity_id || "").includes("_p2");
        return b === boardNum && !rowBoss;
      });

      const pool = boardPool.length > 0 ? boardPool : allEnemies;
      if (isBoss || isElite) {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) chosen = [pick];
      } else {
        const count = Math.min(3, Math.max(1, Math.floor(Math.random() * 2) + 2));
        for (let i = 0; i < count; i++) {
          const pick = pool[Math.floor(Math.random() * pool.length)];
          if (pick) chosen.push(pick);
        }
      }
    }

    if (chosen.length === 0) {
      chosen = [{
        entity_id: "mob_fallback",
        enemy_name: isBoss ? `Board ${boardNum} Guardian` : "Astral Wraith",
        element_primary: "Void",
        hp_base: isBoss ? 180 : 42,
        str: 12,
        int: 12,
        p_def: 7,
        m_def: 7,
        spd: 10,
        eva: 6,
        acc: 8,
        xp_reward: isBoss ? 120 : 20,
        ruby_drop: isBoss ? 200 : 20
      }];
    }

    const enemyLv = computeEnemyLevel(boardNum, tileId, isBoss);
    const lvDelta = Math.max(0, enemyLv - 1);
    // enemy_scaling.csv SCALE_01..04
    const hpMult = 1 + 0.14 * lvDelta + 0.008 * lvDelta * lvDelta;
    const atkMult = 1 + 0.11 * lvDelta + 0.004 * lvDelta * lvDelta;
    const defMult = 1 + 0.10 * lvDelta;
    const typeBoost = isBoss ? 1.35 : (isElite ? 1.25 : 1.0);

    return chosen.map((raw, idx) => {
      const rawHp = Number(raw.hp_base || 40);
      const rawStr = Number(raw.str || 10);
      const rawInt = Number(raw.int || rawStr);
      const rawPdef = Number(raw.p_def || 6);
      const rawMdef = Number(raw.m_def || rawPdef);
      const rawSpd = Number(raw.spd || 9);

      const maxHp = Math.max(20, Math.round(rawHp * hpMult * typeBoost));
      const atk = Math.max(5, Math.round(rawStr * atkMult * typeBoost));
      const matk = Math.max(5, Math.round(rawInt * atkMult * typeBoost));
      const def = Math.max(2, Math.round(rawPdef * defMult));
      const mres = Math.max(2, Math.round(rawMdef * defMult));
      const spd = Math.max(4, Math.round(rawSpd + lvDelta * 1.5));
      const eva = Math.min(35, Number(raw.eva || 6)); // SCALE_04 35% EVA cap

      const eid = raw.entity_id || `ENM_${idx}`;
      const spritePath = `assets/enemies/${eid}.png`;
      const baseName = encType === "MIMIC" ? "Treasure Mimic" : (raw.enemy_name || "Foe");

      return {
        uid: `enm_${idx}_${Date.now()}`,
        entity_id: eid,
        enemy_id: eid,
        name: chosen.length > 1 ? `${baseName} ${String.fromCharCode(65 + idx)}` : baseName,
        level: enemyLv,
        isBoss,
        element: raw.element_primary || "Neutral",
        secondaryElement: raw.element_secondary || "None",
        hp: maxHp,
        maxHp,
        atk,
        matk,
        def,
        mres,
        spd,
        eva,
        acc: Number(raw.acc || 8),
        xp_reward: Number(raw.xp_reward || 20),
        gold_reward: Number(raw.ruby_drop || 15),
        loot_table_id: isBoss ? `DROP_B${boardNum}_BOSS` : (encType === "MIMIC" ? "DROP_MIMIC" : (isElite ? "DROP_ELITE" : `DROP_B${boardNum}_MOB`)),
        sprite: spritePath,
        abilities: getAbilitiesForEnemy(raw, boardNum, idx, isBoss),
        cooldowns: {},
        primer: null,
        statuses: []
      };
    });
  }

  function start(opts = {}) {
    const sd = getSave();
    if (!sd) return;

    state.active = true;
    state.type = String(opts.type || "BATTLE").toUpperCase();
    state.boardIndex = Number(opts.boardIndex || sd.boardIndex || 1);
    state.tileId = Number(opts.tileId || sd.tileIndex || 1);
    state.round = 1;
    state.onVictory = typeof opts.onVictory === "function" ? opts.onVictory : null;
    state.onDefeat = typeof opts.onDefeat === "function" ? opts.onDefeat : null;
    state.malakorPhase2Triggered = false;

    const isBoss = state.type === "BOSS";
    state.arena = pickArenaForBoard(state.boardIndex, state.tileId, isBoss);

    const uiCombat = document.getElementById("ui-combat");
    if (uiCombat && state.arena && state.arena.bg_asset) {
      uiCombat.style.backgroundImage = `url('${state.arena.bg_asset}')`;
    }

    const arenaBanner = document.getElementById("combat-arena-name");
    if (arenaBanner) {
      const aName = state.arena ? `${state.arena.realm_name} (${state.arena.boosted_element_1}/${state.arena.boosted_element_2} +)` : `Board ${state.boardIndex}`;
      arenaBanner.textContent = `${state.type} • ${aName}`;
    }

    state.enemies = buildEncounterEnemies(opts);
    state.selectedTargetIdx = 0;

    // Reset transient combat statuses on heroes
    (sd.party || []).forEach(h => { h.statuses = []; });

    // Consume pending event deck encounter buffs
    const mods = sd.pendingModifiers || {};
    if (mods.autoPrimeEnemiesNext) {
      const elems = ["Fire", "Water", "Earth", "Wind", "Lightning", "Holy", "Dark", "Void"];
      state.enemies.forEach(e => { e.primer = elems[Math.floor(Math.random() * elems.length)]; });
      mods.autoPrimeEnemiesNext = false;
    }

    buildTurnQueue(Boolean(opts.ambush));
    renderCombatScene();
    logCombat(`Round ${state.round} begins!${opts.ambush ? " (AMBUSH!)" : ""}`);
    advanceTurn();
  }

  // combat_and_limit_breaks.csv CMB_07: SPD + 1d6_Tiebreaker
  function buildTurnQueue(enemyAmbushFirst = false) {
    const sd = getSave();
    const queue = [];
    const mods = (sd && sd.pendingModifiers) || {};
    const heroFirst = mods.firstTurnBattles > 0 && !enemyAmbushFirst;
    if (mods.firstTurnBattles > 0) mods.firstTurnBattles--;

    (sd.party || []).forEach((h, idx) => {
      if ((h.hp || 0) > 0) {
        const tie = Math.floor(Math.random() * 6) + 1;
        const spdBonus = mods.spdEncounters > 0 ? Number(mods.spdMod || 0) : 0;
        const init = (heroFirst ? 500 : 0) + Number(h.spd || 10) + spdBonus + tie;
        queue.push({ side: "HERO", index: idx, spd: init, id: h.id });
      }
    });
    state.enemies.forEach((e, idx) => {
      if (e.hp > 0) {
        const tie = Math.floor(Math.random() * 6) + 1;
        const init = (enemyAmbushFirst ? 500 : 0) + Number(e.spd || 10) + tie;
        queue.push({ side: "ENEMY", index: idx, spd: init, id: e.uid });
      }
    });
    queue.sort((a, b) => b.spd - a.spd);
    state.turnQueue = queue;
    state.turnIndex = 0;
  }

  function getActiveActor() {
    if (!state.turnQueue.length) return null;
    return state.turnQueue[state.turnIndex] || null;
  }

  function processEndOfTurnDoTs(unit) {
    if (!unit || unit.hp <= 0 || !Array.isArray(unit.statuses)) return;
    for (let i = unit.statuses.length - 1; i >= 0; i--) {
      const st = unit.statuses[i];
      if (st.id === "sts_burn" || st.id === "sts_irradiate") {
        let dot = Math.max(1, Math.round((st.casterAtk || 18) * 0.08));
        // SCALE_06: 5% Max HP Boss DoT cap
        if (unit.isBoss) {
          dot = Math.min(dot, Math.max(1, Math.round(unit.maxHp * 0.05)));
        }
        unit.hp = Math.max(0, unit.hp - dot);
        logCombat(`${unit.name} suffers ${dot} ${st.name} DoT!`);
      }
      st.turns--;
      if (st.turns <= 0) {
        unit.statuses.splice(i, 1);
      }
    }
  }

  function applyStatus(unit, statusId, duration = 2, casterAtk = 18) {
    if (!unit || !statusId || statusId === "none") return;
    if (!Array.isArray(unit.statuses)) unit.statuses = [];
    const meta = (getTables().status_effects || []).find(s => s.status_id === statusId);
    const name = meta ? meta.status_name : statusId.replace(/^sts_/, "");
    const existing = unit.statuses.find(s => s.id === statusId);
    if (existing) {
      existing.turns = Math.max(existing.turns, duration);
    } else {
      unit.statuses.push({ id: statusId, name, turns: duration, casterAtk });
    }
  }

  function advanceTurn() {
    if (!state.active) return;

    if (state.enemies.every(e => e.hp <= 0)) {
      handleVictory();
      return;
    }
    const sd = getSave();
    if ((sd.party || []).every(h => (h.hp || 0) <= 0)) {
      handleDefeat();
      return;
    }

    while (state.turnIndex < state.turnQueue.length) {
      const actor = state.turnQueue[state.turnIndex];
      if (actor.side === "HERO") {
        const hero = sd.party[actor.index];
        if (hero && hero.hp > 0) {
          const stun = (hero.statuses || []).find(s => s.id === "sts_stun");
          if (stun) {
            logCombat(`${hero.name} is Stunned and loses their turn!`);
            processEndOfTurnDoTs(hero);
            state.turnIndex++;
            continue;
          }
          state.phase = "HERO_INPUT";
          renderCombatScene();
          showHeroActionMenu(hero);
          return;
        }
      } else {
        const enemy = state.enemies[actor.index];
        if (enemy && enemy.hp > 0) {
          const stun = (enemy.statuses || []).find(s => s.id === "sts_stun");
          if (stun) {
            logCombat(`${enemy.name} is Stunned and loses its turn!`);
            processEndOfTurnDoTs(enemy);
            state.turnIndex++;
            continue;
          }
          state.phase = "ENEMY_TURN";
          renderCombatScene();
          setTimeout(() => executeEnemyTurn(enemy), 650);
          return;
        }
      }
      state.turnIndex++;
    }

    state.round++;
    buildTurnQueue(false);
    logCombat(`Round ${state.round}`);
    advanceTurn();
  }

  function nextActor(actingUnit) {
    if (actingUnit) processEndOfTurnDoTs(actingUnit);
    state.turnIndex++;
    advanceTurn();
  }

  function ensureValidTarget() {
    if (state.enemies[state.selectedTargetIdx] && state.enemies[state.selectedTargetIdx].hp > 0) {
      return state.enemies[state.selectedTargetIdx];
    }
    const aliveIdx = state.enemies.findIndex(e => e.hp > 0);
    state.selectedTargetIdx = aliveIdx >= 0 ? aliveIdx : 0;
    return state.enemies[state.selectedTargetIdx] || null;
  }

  // Canonical 1d20 Dual-Crit & CMB_01/CMB_02/CMB_05/CMB_06 Damage Formula
  function calculateDamage({ mult = 1.0, atkStat, defStat, atkElem, defElem, targetUnit, isMagical = false, synergyRole = "None", accBonus = 0, attackerAcc = 2 }) {
    const sd = getSave();
    const mods = (sd && sd.pendingModifiers) || {};
    let d20 = roll1d20();
    if (mods.forcedNat20NextAttack && targetUnit && targetUnit.side !== "HERO") {
      d20 = 20;
      mods.forcedNat20NextAttack = false;
    }

    let critMult = 1.0;
    let label = "";

    // CRT_01 & CRT_02: Natural 1 = 1.5x Normal Crit (fumbles disabled); Natural 20 = 2.0x Super Crit; both bypass EVA
    if (d20 === 20) {
      critMult = 2.0;
      label = "NAT 20 SUPER CRIT!";
    } else if (d20 === 1) {
      critMult = 1.5;
      label = "NAT 1 CRIT!";
    } else {
      const targetEva = Number((targetUnit && targetUnit.eva) || 6);
      if ((d20 + attackerAcc + accBonus) < targetEva) {
        return { dmg: 0, d20, isCrit: false, label: `EVADED! (${d20})` };
      }
    }

    const elemMult = getElementMultiplier(atkElem, defElem);
    const fieldMult = getArenaFieldMultiplier(state.arena, atkElem);
    const resPct = getUnitElementalResistance(targetUnit, atkElem);
    const freezeMult = (isMagical && targetUnit && (targetUnit.statuses || []).some(s => s.id === "sts_freeze")) ? 1.10 : 1.0;

    let primerBonus = 1.0;
    let primerTriggered = null;
    let bonusStatusId = null;
    let bonusStatusDur = 2;

    if (targetUnit && atkElem && atkElem !== "Neutral" && atkElem !== "Physical") {
      if (targetUnit.primer && targetUnit.primer !== atkElem && (synergyRole === "Detonate" || synergyRole === "None")) {
        const primers = getTables().primers_and_synergies || [];
        const a = atkElem.toLowerCase();
        const b = targetUnit.primer.toLowerCase();
        const match = primers.find(p => {
          const e1 = String(p.primer_element || "").toLowerCase();
          const e2 = String(p.detonator_element || "").toLowerCase();
          return (e1 === a && e2 === b) || (e1 === b && e2 === a);
        }) || primers.find(p => String(p.synergy_id || "") === "SYN_10");

        primerBonus = match ? Number(match.bonus_damage_mult || 1.35) : 1.35;
        primerTriggered = match ? `${match.combo_name}!` : "ELEMENTAL DETONATION!";
        if (match && match.bonus_status_id && match.bonus_status_id !== "none") {
          bonusStatusId = match.bonus_status_id;
          bonusStatusDur = Number(match.status_duration || 2);
        }
        targetUnit.primer = null;
      } else if (synergyRole === "Primer" || !targetUnit.primer) {
        targetUnit.primer = atkElem;
      }
    }

    const raw = Math.max(1, (atkStat * mult) - (defStat * 0.5));
    const dmg = Math.max(1, Math.round(raw * elemMult * fieldMult * freezeMult * (1 - resPct) * critMult * primerBonus));
    return {
      dmg,
      d20,
      isCrit: d20 === 1 || d20 === 20,
      elemMult,
      fieldMult,
      label,
      primerTriggered,
      bonusStatusId,
      bonusStatusDur
    };
  }

  function applyDamageToEnemy(enemy, result, casterAtk = 18) {
    enemy.hp = Math.max(0, enemy.hp - result.dmg);
    if (result.bonusStatusId) {
      applyStatus(enemy, result.bonusStatusId, result.bonusStatusDur, casterAtk);
    }

    const card = document.querySelector(`.enemy-slot[data-uid="${enemy.uid}"]`);
    if (result.dmg === 0) {
      spawnPopup(card, result.label || "EVADED!", "#94a3b8");
    } else {
      const tag = result.primerTriggered ? `${result.dmg} 💥` : `${result.dmg}`;
      spawnPopup(card, tag, result.isCrit ? "#ff6b6b" : "#ffd166");
    }

    // Board 5 Malakor Phase 2 transition at 50% HP using canonical boss_b5_malakor_p2 row
    if (
      state.type === "BOSS" &&
      state.boardIndex === 5 &&
      !state.malakorPhase2Triggered &&
      enemy.hp > 0 &&
      enemy.hp <= enemy.maxHp * 0.5
    ) {
      state.malakorPhase2Triggered = true;
      const p2Row = (getTables().enemies || []).find(e => e.entity_id === "boss_b5_malakor_p2");
      const lvDelta = 24;
      const hpMult = 1 + 0.14 * lvDelta + 0.008 * lvDelta * lvDelta;
      const atkMult = 1 + 0.11 * lvDelta + 0.004 * lvDelta * lvDelta;
      enemy.entity_id = "boss_b5_malakor_p2";
      enemy.name = p2Row ? p2Row.enemy_name : "Malakor, Ascendant Singularity (Phase 2)";
      enemy.maxHp = p2Row ? Math.round(Number(p2Row.hp_base) * hpMult * 1.35) : Math.round(enemy.maxHp * 1.35);
      enemy.hp = enemy.maxHp;
      enemy.atk = p2Row ? Math.round(Number(p2Row.str) * atkMult * 1.35) : Math.round(enemy.atk * 1.25);
      enemy.matk = p2Row ? Math.round(Number(p2Row.int) * atkMult * 1.35) : Math.round(enemy.matk * 1.25);
      enemy.sprite = "assets/enemies/boss_b5_malakor_p2.png";
      enemy.abilities = getAbilitiesForEnemy(enemy, 5, 0, true);

      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") {
        BoardEngine.playTileCutin("BOSS_B5_P2", () => {
          logCombat(`🔥 ${enemy.name} awakens!`);
          renderCombatScene();
        });
      }
    }
  }

  // LBG_01..05: Limit Gauge up to 300 Max (100 Normal, 200 Super, 300 Hyper)
  function addLimitGauge(hero, amount) {
    hero.lb = Math.min(300, Math.max(0, (hero.lb || 0) + amount));
  }

  function heroBasicAttack(hero) {
    const target = ensureValidTarget();
    if (!target) return;

    const elem = hero.primary_element || "Fire";
    const res = calculateDamage({
      mult: 1.0,
      atkStat: Number(hero.atk || 18),
      defStat: Number(target.def || 8),
      atkElem: elem,
      defElem: target.element,
      targetUnit: target,
      isMagical: false,
      synergyRole: "None",
      attackerAcc: Number(hero.acc || 2)
    });

    addLimitGauge(hero, 15 + (res.isCrit ? 20 : 0) + (res.primerTriggered ? 5 : 0));
    if (hero.id === "lambchop" && res.dmg > 0) {
      // Lambchop passive: restores 4% Max MP on basic scythe hits
      hero.mp = Math.min(hero.maxMp, (hero.mp || 0) + Math.max(1, Math.round(hero.maxMp * 0.04)));
    }

    applyDamageToEnemy(target, res, hero.atk);
    logCombat(`${hero.name} attacks ${target.name} for ${res.dmg} dmg! ${res.label} ${res.primerTriggered || ""}`);
    renderCombatScene();
    setTimeout(() => nextActor(hero), 650);
  }

  function normalizeSpell(s) {
    return {
      id: s.ability_id || s.spell_id || "SPL_CUSTOM",
      actionType: s.action_type || "Spell",
      name: s.ability_name || s.spell_name || "Elemental Strike",
      element: s.element || "Fire",
      mpCost: Number(s.mp_cost ?? 0),
      targetType: String(s.target_type || "Single_Enemy"),
      hitCount: Math.max(1, Number(s.hit_count || 1)),
      scalingStat: String(s.scaling_stat || "INT").toUpperCase(),
      mult: Number(s.skill_mult ?? s.base_power_mult ?? 1.4),
      accBonus: Number(s.accuracy_bonus || 0),
      synergyRole: s.synergy_role || "None",
      statusId: (s.status_id && s.status_id !== "none") ? s.status_id : null,
      statusChance: Number(s.status_chance ?? 0.8),
      statusDuration: Number(s.status_duration || 2)
    };
  }

  function heroCastSpell(hero, rawSpell) {
    const sp = normalizeSpell(rawSpell);
    if ((hero.mp || 0) < sp.mpCost) {
      window.showToast("Not enough MP!");
      return;
    }
    hero.mp -= sp.mpCost;
    let totalLbGain = 15;

    const tType = sp.targetType.toUpperCase();
    const isMagical = sp.scalingStat === "INT" || sp.scalingStat === "WIS";
    const offStat = sp.scalingStat === "ATK" ? Number(hero.atk || 18) : (sp.scalingStat === "WIS" ? Number(hero.wis || 14) : Number(hero.matk || 18));

    if (tType.includes("ALLY") || tType === "SELF") {
      const sd = getSave();
      const targets = tType === "SELF" ? [hero] : (sd.party || []);
      const healAmt = sp.mult > 0 ? Math.max(10, Math.round(Number(hero.wis || 14) * sp.mult)) : 0;

      targets.forEach(ally => {
        if (sp.id === "spl_lmb_drk_04" && ally.hp <= 0) {
          ally.hp = Math.max(1, Math.round(ally.maxHp * 0.35));
        }
        if (ally.hp > 0) {
          if (healAmt > 0) ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
          if (sp.statusId) applyStatus(ally, sp.statusId, sp.statusDuration, hero.atk);
        }
      });
      addLimitGauge(hero, totalLbGain);
      logCombat(`${hero.name} casts ${sp.name}!${healAmt > 0 ? ` Restores ${healAmt} HP!` : ""}`);
    } else if (tType.includes("ALL_ENEMIES")) {
      state.enemies.forEach(enm => {
        if (enm.hp > 0) {
          let totalDmg = 0;
          for (let h = 0; h < sp.hitCount; h++) {
            const res = calculateDamage({
              mult: sp.mult,
              atkStat: offStat,
              defStat: isMagical ? Number(enm.mres || 8) : Number(enm.def || 8),
              atkElem: sp.element,
              defElem: enm.element,
              targetUnit: enm,
              isMagical,
              synergyRole: sp.synergyRole,
              accBonus: sp.accBonus,
              attackerAcc: Number(hero.acc || 2)
            });
            totalDmg += res.dmg;
            if (res.isCrit) totalLbGain += 20;
            if (res.primerTriggered) totalLbGain += 5;
            applyDamageToEnemy(enm, res, hero.atk);
          }
          if (totalDmg > 0 && sp.statusId && Math.random() < sp.statusChance) {
            applyStatus(enm, sp.statusId, sp.statusDuration, hero.atk);
          }
        }
      });
      addLimitGauge(hero, totalLbGain);
      logCombat(`${hero.name} unleashes ${sp.name} across all enemies!`);
    } else {
      const target = ensureValidTarget();
      if (target) {
        let totalDmg = 0;
        let lastLabel = "";
        let lastPrimer = "";
        for (let h = 0; h < sp.hitCount; h++) {
          if (target.hp <= 0) break;
          const res = calculateDamage({
            mult: sp.mult,
            atkStat: offStat,
            defStat: isMagical ? Number(target.mres || 8) : Number(target.def || 8),
            atkElem: sp.element,
            defElem: target.element,
            targetUnit: target,
            isMagical,
            synergyRole: sp.synergyRole,
            accBonus: sp.accBonus,
            attackerAcc: Number(hero.acc || 2)
          });
          totalDmg += res.dmg;
          if (res.label) lastLabel = res.label;
          if (res.primerTriggered) lastPrimer = res.primerTriggered;
          if (res.isCrit) totalLbGain += 20;
          if (res.primerTriggered) totalLbGain += 5;
          applyDamageToEnemy(target, res, hero.atk);
        }
        if (totalDmg > 0 && sp.statusId && Math.random() < sp.statusChance) {
          applyStatus(target, sp.statusId, sp.statusDuration, hero.atk);
        }
        addLimitGauge(hero, totalLbGain);
        logCombat(`${hero.name} casts ${sp.name} on ${target.name} for ${totalDmg} dmg! ${lastLabel} ${lastPrimer}`);
      }
    }

    renderCombatScene();
    setTimeout(() => nextActor(hero), 700);
  }

  function heroLimitBreak(hero) {
    const lb = Number(hero.lb || 0);
    if (lb < 100) return;

    // Determine highest unlocked Limit Break tier (100 Normal, 200 Super, 300 Hyper)
    const tier = lb >= 300 ? 3 : (lb >= 200 ? 2 : 1);
    const gaugeCost = tier * 100;
    hero.lb = Math.max(0, lb - gaugeCost);

    const shortMap = { mal: "MAL", gen: "GEN", beefstew: "BEF", lambchop: "LMB" };
    const code = shortMap[hero.id] || "MAL";
    const ruleId = `LB_${code}_0${tier}`;
    const lbRows = getTables().combat_and_limit_breaks || [];
    const lbRow = lbRows.find(r => String(r.rule_id || "").toUpperCase() === ruleId);
    const lbName = lbRow ? lbRow.name : "ASTRAL OVERDRIVE";

    const multMap = {
      LB_MAL_01: 3.5, LB_MAL_02: 4.2, LB_MAL_03: 6.0,
      LB_GEN_01: 3.5, LB_GEN_02: 4.0, LB_GEN_03: 6.2,
      LB_BEF_01: 3.2, LB_BEF_02: 3.8, LB_BEF_03: 5.8,
      LB_LMB_01: 3.5, LB_LMB_02: 4.2, LB_LMB_03: 6.5
    };
    const mult = multMap[ruleId] || 3.5;
    const isSingle = ["LB_MAL_01", "LB_MAL_03", "LB_GEN_01", "LB_LMB_01", "LB_LMB_03"].includes(ruleId);
    const elem = tier === 3 && hero.sub_element && hero.sub_element !== "None"
      ? hero.sub_element
      : (tier === 2 ? hero.secondary_element : hero.primary_element);

    const targets = isSingle ? [ensureValidTarget()].filter(Boolean) : state.enemies.filter(e => e.hp > 0);
    targets.forEach(enm => {
      const res = calculateDamage({
        mult,
        atkStat: Math.max(Number(hero.atk || 20), Number(hero.matk || 20)),
        defStat: Number(enm.def || 8) * (ruleId === "LB_MAL_03" ? 0.5 : 1.0),
        atkElem: elem,
        defElem: enm.element,
        targetUnit: enm,
        isMagical: true,
        synergyRole: "Detonate",
        accBonus: 25,
        attackerAcc: Number(hero.acc || 2)
      });
      applyDamageToEnemy(enm, res, hero.atk);
      if (code === "MAL") applyStatus(enm, tier === 1 ? "sts_burn" : "sts_irradiate", 3, hero.atk);
      if (code === "GEN") applyStatus(enm, "sts_freeze", 2, hero.atk);
      if (code === "LMB" && tier === 1) applyStatus(enm, "sts_void_hex", 3, hero.atk);
    });

    if (code === "BEF") {
      (getSave().party || []).forEach(ally => {
        if (ally.hp > 0) applyStatus(ally, "sts_stone_guard", 3, hero.atk);
      });
    }

    logCombat(`⚡ ${hero.name} unleashes ${lbName} (Tier ${tier})!`);
    renderCombatScene();
    setTimeout(() => nextActor(hero), 850);
  }

  function heroUseConsumable(hero, itemId) {
    const sd = getSave();
    const bag = sd.inventory && sd.inventory.consumables;
    if (!bag || !bag[itemId] || bag[itemId] <= 0) return;

    const meta = (getTables().consumables || []).find(c => (c.item_id || c.id) === itemId) || {};
    const name = meta.item_name || meta.name || itemId;

    bag[itemId] = Math.max(0, bag[itemId] - 1);
    if (bag[itemId] === 0) delete bag[itemId];

    // Canonical consumables from elementals_consumables_v6.2.csv
    if (itemId === "itm_hp_01") {
      hero.hp = Math.min(hero.maxHp, hero.hp + Math.round(hero.maxHp * 0.35));
    } else if (itemId === "itm_hp_02") {
      hero.hp = Math.min(hero.maxHp, hero.hp + Math.round(hero.maxHp * 0.70));
    } else if (itemId === "itm_hp_03") {
      hero.hp = hero.maxHp;
    } else if (itemId === "itm_mp_01") {
      hero.mp = Math.min(hero.maxMp, hero.mp + Math.round(hero.maxMp * 0.35));
    } else if (itemId === "itm_mp_02") {
      hero.mp = Math.min(hero.maxMp, hero.mp + Math.round(hero.maxMp * 0.70));
    } else if (itemId === "itm_hybrid_01") {
      hero.hp = Math.min(hero.maxHp, hero.hp + Math.round(hero.maxHp * 0.50));
      hero.mp = Math.min(hero.maxMp, hero.mp + Math.round(hero.maxMp * 0.50));
    } else if (itemId === "itm_revive_01") {
      const koAlly = (sd.party || []).find(a => a.hp <= 0) || hero;
      koAlly.hp = Math.max(1, Math.round(koAlly.maxHp * 0.50));
      koAlly.mp = Math.max(koAlly.mp, Math.round(koAlly.maxMp * 0.25));
    } else if (itemId === "itm_revive_02") {
      (sd.party || []).forEach(a => {
        a.hp = a.maxHp;
        a.mp = a.maxMp;
      });
    } else if (itemId === "itm_cure_01") {
      hero.statuses = [];
    } else if (itemId === "itm_cure_02") {
      (sd.party || []).forEach(a => { a.statuses = []; });
    } else if (itemId === "itm_tact_01") {
      addLimitGauge(hero, 50);
    } else if (itemId === "itm_tact_03" && state.type !== "BOSS") {
      state.active = false;
      window.showToast("💨 Shadow Smoke Bomb! 100% Escape!");
      if (typeof window.setScreen === "function") window.setScreen("BOARD");
      if (typeof state.onDefeat === "function") state.onDefeat();
      return;
    } else {
      hero.hp = Math.min(hero.maxHp, hero.hp + Math.round(hero.maxHp * 0.35));
    }

    logCombat(`${hero.name} uses ${name}!`);
    renderCombatScene();
    setTimeout(() => nextActor(hero), 600);
  }

  function executeEnemyTurn(enemy) {
    if (!state.active || enemy.hp <= 0) {
      nextActor(enemy);
      return;
    }
    const sd = getSave();
    const aliveHeroes = (sd.party || []).filter(h => (h.hp || 0) > 0);
    if (!aliveHeroes.length) {
      handleDefeat();
      return;
    }

    // Tick enemy cooldowns
    Object.keys(enemy.cooldowns || {}).forEach(k => {
      if (enemy.cooldowns[k] > 0) enemy.cooldowns[k]--;
    });

    // Pick weighted ready ability from enemy_abilities.csv
    const readyAbilities = (enemy.abilities || []).filter(a =>
      a.slot_type !== "Boss_Limit_Break" && (!enemy.cooldowns[a.ability_id] || enemy.cooldowns[a.ability_id] <= 0)
    );
    let chosenAbility = null;
    if (readyAbilities.length > 0) {
      const totalWeight = readyAbilities.reduce((s, a) => s + Number(a.ai_weight || 50), 0);
      let r = Math.random() * totalWeight;
      for (const a of readyAbilities) {
        r -= Number(a.ai_weight || 50);
        if (r <= 0) { chosenAbility = a; break; }
      }
      if (!chosenAbility) chosenAbility = readyAbilities[0];
      const cd = Number(chosenAbility.cooldown || 0);
      if (cd > 0) enemy.cooldowns[chosenAbility.ability_id] = cd;
    }

    const mult = chosenAbility ? Number(chosenAbility.skill_mult ?? 1.0) : 1.0;
    const abName = chosenAbility ? chosenAbility.ability_name : "Attack";
    const abElem = chosenAbility ? (chosenAbility.element || enemy.element) : enemy.element;
    const isMagical = chosenAbility && String(chosenAbility.scaling_stat || "").toUpperCase() === "INT";
    const targetType = chosenAbility ? String(chosenAbility.target_type || "Single_Hero") : "Single_Hero";
    const hits = chosenAbility ? Math.max(1, Number(chosenAbility.hit_count || 1)) : 1;

    if (targetType === "Self" || targetType === "All_Enemies") {
      if (chosenAbility && chosenAbility.status_id && chosenAbility.status_id !== "none") {
        applyStatus(enemy, chosenAbility.status_id, Number(chosenAbility.status_duration || 2), enemy.atk);
      }
      logCombat(`${enemy.name} uses ${abName}!`);
      renderCombatScene();
      setTimeout(() => nextActor(enemy), 700);
      return;
    }

    const targets = targetType === "All_Heroes"
      ? aliveHeroes
      : [aliveHeroes[Math.floor(Math.random() * aliveHeroes.length)]];

    targets.forEach(target => {
      target.side = "HERO";
      let totalDmg = 0;
      for (let h = 0; h < hits; h++) {
        if (target.hp <= 0) break;
        const res = calculateDamage({
          mult: mult || 1.0,
          atkStat: isMagical ? Number(enemy.matk || 12) : Number(enemy.atk || 12),
          defStat: isMagical ? Number(target.mres || 10) : Number(target.def || 10),
          atkElem: abElem,
          defElem: target.primary_element,
          targetUnit: target,
          isMagical,
          synergyRole: "None",
          accBonus: Number((chosenAbility && chosenAbility.accuracy_bonus) || 0),
          attackerAcc: Number(enemy.acc || 8)
        });
        totalDmg += res.dmg;
        target.hp = Math.max(0, (target.hp || 0) - res.dmg);
        addLimitGauge(target, res.isCrit ? 20 : 10);
      }

      if (totalDmg > 0 && chosenAbility && chosenAbility.status_id && chosenAbility.status_id !== "none") {
        const sChance = Number(chosenAbility.status_chance ?? 0.5);
        if (Math.random() < sChance) {
          applyStatus(target, chosenAbility.status_id, Number(chosenAbility.status_duration || 2), enemy.atk);
        }
      }

      const heroCard = document.querySelector(`.hero-slot[data-hero-id="${target.id}"]`);
      spawnPopup(heroCard, totalDmg === 0 ? "EVADED!" : `-${totalDmg}`, "#ff4d6d");
    });

    logCombat(`${enemy.name} uses ${abName}!`);
    renderCombatScene();
    setTimeout(() => nextActor(enemy), 700);
  }

  function handleVictory() {
    state.active = false;
    state.phase = "VICTORY";
    const sd = getSave();

    // WIPE_01 (Single-Hero KO): Fallen heroes revive at 1 HP after victory with full XP earned
    if (sd && Array.isArray(sd.party)) {
      sd.party.forEach(h => {
        if ((h.hp || 0) <= 0) h.hp = 1;
        h.statuses = [];
      });
    }

    const totalXp = state.enemies.reduce((sum, e) => sum + Number(e.xp_reward || 20), 0);
    const totalGold = state.enemies.reduce((sum, e) => sum + Number(e.gold_reward || 15), 0);

    const primaryLootTable = state.enemies[0] ? state.enemies[0].loot_table_id : `DROP_B${state.boardIndex}_MOB`;
    const finishAndExit = () => {
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
      if (typeof window.setScreen === "function") window.setScreen("BOARD");
      if (typeof state.onVictory === "function") state.onVictory();
    };

    if (window.LootSystem && typeof window.LootSystem.grantCombatSpoils === "function") {
      window.LootSystem.grantCombatSpoils({
        encounterType: state.type,
        boardIndex: state.boardIndex,
        lootTableId: primaryLootTable,
        xpGained: totalXp,
        goldGained: totalGold,
        onClose: finishAndExit
      });
    } else {
      if (sd) sd.rubies = (sd.rubies || 0) + totalGold;
      if (typeof window.grantPartyXp === "function") window.grantPartyXp(totalXp);
      window.showToast(`🏆 Victory! +${totalXp} XP, +${totalGold} Rubies`);
      finishAndExit();
    }
  }

  // Canonical GDD Vol 1 Section 1.4 WIPE_02 & WIPE_03:
  // Retreat to Tile 1 of current board at 100% HP and 100% MP; retain 100% Rubies, Levels, XP, Consumables, Armory & Tempers.
  function handleDefeat() {
    state.active = false;
    state.phase = "DEFEAT";
    const sd = getSave();

    if (sd) {
      sd.tileIndex = 1;
      (sd.party || []).forEach(h => {
        h.hp = Number(h.maxHp || 100);
        h.mp = Number(h.maxMp || 50);
        h.statuses = [];
      });
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    }

    window.showToast("💀 Party wiped! Retreated to Tile 1 at 100% HP & MP (all Rubies & gear retained).");
    if (typeof window.setScreen === "function") window.setScreen("BOARD");
    if (typeof state.onDefeat === "function") state.onDefeat();
  }

  function showHeroActionMenu(hero) {
    const turnBanner = document.getElementById("combat-turn-banner");
    if (turnBanner) turnBanner.textContent = `Round ${state.round} • ${hero.name}'s Turn`;

    const dock = document.getElementById("combat-commands");
    if (!dock) return;

    const lb = Number(hero.lb || 0);
    const lbTierLabel = lb >= 300 ? "HYPER LB (300)" : (lb >= 200 ? "SUPER LB (200)" : `LIMIT BREAK (${lb}/100)`);
    const silenced = (hero.statuses || []).some(s => s.id === "sts_silence");

    dock.innerHTML = `
      <button type="button" id="btn-combat-attack" class="cmd-btn atk">⚔️ ATTACK</button>
      <button type="button" id="btn-combat-skills" class="cmd-btn skill" ${silenced ? "disabled" : ""}>✨ SKILLS</button>
      <button type="button" id="btn-combat-items" class="cmd-btn item">🧪 ITEMS</button>
      <button type="button" id="btn-combat-lb" class="cmd-btn limit" ${lb < 100 ? "disabled" : ""}>⚡ ${lbTierLabel}</button>
    `;

    document.getElementById("btn-combat-attack").onclick = () => heroBasicAttack(hero);
    document.getElementById("btn-combat-lb").onclick = () => heroLimitBreak(hero);

    document.getElementById("btn-combat-skills").onclick = () => {
      const shortId = String(hero.id || "").toLowerCase().replace(/^hero_/, "");
      const canonicalId = `hero_${shortId}`;
      const partyLv = Number((getSave() && getSave().level) || 1);

      const spells = (getTables().hero_spells || []).filter(s =>
        String(s.hero_id || "").toLowerCase() === canonicalId &&
        String(s.action_type || "") === "Spell" &&
        Number(s.unlock_level || 1) <= partyLv
      );

      const usable = spells.length > 0 ? spells : [{
        ability_id: "SPL_DEFAULT",
        ability_name: `${hero.primary_element} Strike`,
        element: hero.primary_element,
        mp_cost: 8,
        skill_mult: 1.4,
        target_type: "Single_Enemy",
        scaling_stat: "INT",
        synergy_role: "Primer"
      }];

      dock.innerHTML = usable.map((sp, i) => {
        const cost = Number(sp.mp_cost || 0);
        const name = sp.ability_name || sp.spell_name;
        return `
          <button type="button" class="cmd-btn skill combat-sub-spell" data-sidx="${i}" ${(hero.mp || 0) < cost ? "disabled" : ""}>
            ${name} (${cost} MP)
          </button>
        `;
      }).join("") + `<button type="button" class="cmd-btn cancel" id="btn-cancel-sub">◀ BACK</button>`;

      dock.querySelectorAll(".combat-sub-spell").forEach(b => {
        b.onclick = () => heroCastSpell(hero, usable[Number(b.dataset.sidx)]);
      });
      document.getElementById("btn-cancel-sub").onclick = () => showHeroActionMenu(hero);
    };

    document.getElementById("btn-combat-items").onclick = () => {
      const sd = getSave();
      const bag = (sd && sd.inventory && sd.inventory.consumables) || {};
      const entries = Object.entries(bag).filter(([id, qty]) => {
        if (Number(qty) <= 0) return false;
        const meta = (getTables().consumables || []).find(c => c.item_id === id);
        if (!meta) return true;
        return String(meta.usable_in_battle || "True").toLowerCase() === "true";
      });

      if (entries.length === 0) {
        dock.innerHTML = `<div class="combat-wait-msg">No battle consumables available.</div><button type="button" class="cmd-btn cancel" id="btn-cancel-sub">◀ BACK</button>`;
        document.getElementById("btn-cancel-sub").onclick = () => showHeroActionMenu(hero);
        return;
      }

      dock.innerHTML = entries.map(([id, qty]) => {
        const meta = (getTables().consumables || []).find(c => c.item_id === id);
        const label = meta ? meta.item_name : id;
        return `<button type="button" class="cmd-btn item combat-sub-item" data-iid="${id}">${label} (x${qty})</button>`;
      }).join("") + `<button type="button" class="cmd-btn cancel" id="btn-cancel-sub">◀ BACK</button>`;

      dock.querySelectorAll(".combat-sub-item").forEach(b => {
        b.onclick = () => heroUseConsumable(hero, b.dataset.iid);
      });
      document.getElementById("btn-cancel-sub").onclick = () => showHeroActionMenu(hero);
    };
  }

  function renderCombatScene() {
    const enemyZone = document.getElementById("combat-enemies");
    const partyZone = document.getElementById("combat-party");
    const sd = getSave();

    if (enemyZone) {
      enemyZone.innerHTML = state.enemies.map((enm, idx) => {
        const hpPct = Math.max(0, Math.min(100, Math.round((enm.hp / Math.max(1, enm.maxHp)) * 100)));
        const selected = idx === state.selectedTargetIdx && enm.hp > 0 ? "targeted" : "";
        const dead = enm.hp <= 0 ? "defeated" : "";
        const statusTags = (enm.statuses || []).map(s => `<span class="status-pill">${s.name}</span>`).join("");
        return `
          <div class="enemy-slot ${selected} ${dead}" data-uid="${enm.uid}" data-eidx="${idx}">
            <div class="enemy-name-bar">
              <span class="enemy-name">${enm.name}</span>
              <span class="enemy-el-tag">${enm.element}${enm.primer ? ` ⚡${enm.primer}` : ""}</span>
            </div>
            <div class="enemy-hp-wrap"><div class="enemy-hp-fill" style="width:${hpPct}%"></div></div>
            <div class="enemy-hp-text">${enm.hp}/${enm.maxHp} (Lv.${enm.level})</div>
            <img class="enemy-sprite" src="${enm.sprite}" alt="${enm.name}" onerror="this.onerror=null;this.src='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'84\' height=\'84\' viewBox=\'0 0 84 84\'><circle cx=\'42\' cy=\'42\' r=\'34\' fill=\'%231e293b\' stroke=\'%23f59e0b\' stroke-width=\'2.5\'/><text x=\'42\' y=\'48\' font-size=\'26\' text-anchor=\'middle\' fill=\'%23fde047\'>⚔️</text></svg>');" />
            <div class="status-row">${statusTags}</div>
          </div>
        `;
      }).join("");

      enemyZone.querySelectorAll(".enemy-slot").forEach(el => {
        el.onclick = () => {
          const i = Number(el.dataset.eidx);
          if (state.enemies[i] && state.enemies[i].hp > 0) {
            state.selectedTargetIdx = i;
            renderCombatScene();
          }
        };
      });
    }

    if (partyZone && sd && Array.isArray(sd.party)) {
      const activeActor = getActiveActor();
      partyZone.innerHTML = sd.party.map((h, idx) => {
        const hpPct = Math.max(0, Math.min(100, Math.round(((h.hp || 0) / Math.max(1, h.maxHp || 1)) * 100)));
        const mpPct = Math.max(0, Math.min(100, Math.round(((h.mp || 0) / Math.max(1, h.maxMp || 1)) * 100)));
        const lbPct = Math.max(0, Math.min(100, Math.round(((h.lb || 0) / 300) * 100)));
        const isTurn = activeActor && activeActor.side === "HERO" && activeActor.index === idx;
        const portraitSrc = typeof window.getHeroPortraitPath === "function"
          ? window.getHeroPortraitPath(h.id)
          : `assets/heroes/portraits/portrait_${h.id}.png`;
        const statusTags = (h.statuses || []).map(s => `<span class="status-pill">${s.name}</span>`).join("");

        return `
          <div class="hero-slot ${isTurn ? "active-turn" : ""} ${h.hp <= 0 ? "ko" : ""}" data-hero-id="${h.id}">
            <div class="hero-card-top">
              <img class="combat-hero-avatar" src="${portraitSrc}" alt="${h.name}" />
              <div class="hero-card-header-meta">
                <span class="hero-card-name">${h.name}</span>
                <span class="hero-card-el">${h.primary_element}/${h.secondary_element}</span>
              </div>
            </div>
            <div class="bar-mini hp"><div style="width:${hpPct}%"></div></div>
            <div class="bar-label">${h.hp}/${h.maxHp}</div>
            <div class="bar-mini mp"><div style="width:${mpPct}%"></div></div>
            <div class="bar-mini lb"><div style="width:${lbPct}%"></div></div>
            <div class="status-row">${statusTags}</div>
          </div>
        `;
      }).join("");
    }
  }

  return {
    start,
    renderCombatScene,
    getState: () => state
  };
})();

window.CombatEngine = CombatEngine;
