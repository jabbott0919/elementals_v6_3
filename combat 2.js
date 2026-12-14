// combat.js — GDD v6.8 Turn-Based Combat Engine (540x960 Portrait, 1d20, Elemental Primers & Loot Bridge)

const CombatEngine = (() => {
  const ELEMENT_MATRIX = {
    Fire:      { Wind: 1.5, Ice: 1.5, Earth: 0.75, Water: 0.75 },
    Water:     { Fire: 1.5, Earth: 1.5, Lightning: 0.75, Wind: 0.75 },
    Earth:     { Lightning: 1.5, Fire: 1.5, Wind: 0.75, Water: 0.75 },
    Wind:      { Earth: 1.5, Water: 1.5, Fire: 0.75, Ice: 0.75 },
    Lightning: { Water: 1.5, Ice: 1.5, Earth: 0.75 },
    Ice:       { Wind: 1.5, Earth: 1.5, Fire: 0.75 },
    Holy:      { Dark: 1.5, Void: 1.5 },
    Dark:      { Holy: 1.5, Void: 1.5 },
    Void:      { Holy: 1.25, Dark: 1.25, Radiation: 1.25 },
    Radiation: { Void: 1.5, Earth: 1.25 }
  };

  let state = {
    active: false,
    type: "BATTLE",
    boardIndex: 1,
    tileId: 1,
    round: 1,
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
    if (!atkElem || !defElem) return 1.0;
    const row = ELEMENT_MATRIX[atkElem];
    if (row && row[defElem]) return row[defElem];
    return 1.0;
  }

  function logCombat(msg) {
    const logEl = document.getElementById("combat-log-text");
    if (logEl) logEl.textContent = msg;
  }

  function spawnPopup(targetEl, text, color = "#ffd166") {
    if (!targetEl) return;
    const pop = document.createElement("div");
    pop.className = "combat-dmg-popup";
    pop.textContent = text;
    pop.style.color = color;
    targetEl.appendChild(pop);
    setTimeout(() => pop.remove(), 950);
  }

  function getEnemyScalingRow(boardIndex) {
    const rows = getTables().enemy_scaling || [];
    return rows.find(r => Number(r.board_number || r.board_id || r.board) === Number(boardIndex)) || null;
  }

  function buildEncounterEnemies(opts) {
    const tables = getTables();
    const allEnemies = tables.enemies || [];
    const boardNum = Number(opts.boardIndex || 1);
    const encType = String(opts.type || "BATTLE").toUpperCase();
    const scaleRow = getEnemyScalingRow(boardNum);

    const hpMult = scaleRow ? Number(scaleRow.hp_multiplier || scaleRow.hp_mult || 1) : (1 + (boardNum - 1) * 0.65);
    const atkMult = scaleRow ? Number(scaleRow.atk_multiplier || scaleRow.atk_mult || 1) : (1 + (boardNum - 1) * 0.5);
    const defMult = scaleRow ? Number(scaleRow.def_multiplier || scaleRow.def_mult || 1) : (1 + (boardNum - 1) * 0.45);
    const spdMult = scaleRow ? Number(scaleRow.spd_multiplier || scaleRow.spd_mult || 1) : (1 + (boardNum - 1) * 0.15);

    let chosen = [];
    if (opts.enemyId) {
      const exact = allEnemies.find(e => (e.enemy_id || e.id) === opts.enemyId);
      if (exact) chosen = [exact];
    }

    if (chosen.length === 0) {
      const boardPool = allEnemies.filter(e => {
        const b = Number(e.board_number || e.board_id || e.board || 1);
        const tier = String(e.tier || e.encounter_type || e.role_archetype || "").toUpperCase();
        if (encType === "BOSS") return b === boardNum && tier.includes("BOSS");
        if (encType === "ELITE") return b === boardNum && tier.includes("ELITE");
        return b === boardNum && !tier.includes("BOSS") && !tier.includes("ELITE");
      });

      const pool = boardPool.length > 0 ? boardPool : allEnemies;
      if (encType === "BOSS" || encType === "ELITE") {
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
        enemy_id: "ENM_FALLBACK",
        enemy_name: encType === "BOSS" ? `Board ${boardNum} Guardian` : "Astral Wraith",
        element_affinity: "Void",
        hp_base: encType === "BOSS" ? 420 : 110,
        atk_base: encType === "BOSS" ? 34 : 18,
        int_base: encType === "BOSS" ? 34 : 18,
        def_base: 10,
        spd_base: 14,
        xp_reward: encType === "BOSS" ? 220 : 45,
        gold_reward: encType === "BOSS" ? 250 : 40,
        loot_table_id: encType === "BOSS" ? `LT_BOSS_B${boardNum}` : "LT_COMMON"
      }];
    }

    return chosen.map((raw, idx) => {
      const rawHp = Number(raw.hp_base || raw.base_hp || 100);
      const rawAtk = Number(raw.atk_base || raw.base_atk || 18);
      const rawInt = Number(raw.int_base || raw.base_int || rawAtk);
      const rawDef = Number(raw.def_base || raw.base_def || 10);
      const rawSpd = Number(raw.spd_base || raw.base_spd || 14);

      const typeBoost = encType === "BOSS" ? 1.35 : (encType === "ELITE" ? 1.2 : 1.0);
      const maxHp = Math.max(20, Math.round(rawHp * hpMult * typeBoost));
      const atk = Math.max(5, Math.round(rawAtk * atkMult * typeBoost));
      const matk = Math.max(5, Math.round(rawInt * atkMult * typeBoost));
      const def = Math.max(2, Math.round(rawDef * defMult));
      const spd = Math.max(4, Math.round(rawSpd * spdMult));

      const spriteFile = raw.sprite_file || raw.sprite || `${String(raw.enemy_id || "enm_slime").toLowerCase()}.png`;
      const spritePath = spriteFile.startsWith("assets/") ? spriteFile : `assets/enemies/${spriteFile}`;

      return {
        uid: `enm_${idx}_${Date.now()}`,
        enemy_id: raw.enemy_id || raw.id || `ENM_${idx}`,
        name: chosen.length > 1 ? `${raw.enemy_name || raw.name} ${String.fromCharCode(65 + idx)}` : (raw.enemy_name || raw.name || "Foe"),
        element: raw.element_affinity || raw.element || "Neutral",
        role: raw.role_archetype || raw.tier || encType,
        hp: maxHp,
        maxHp,
        atk,
        matk,
        def,
        spd,
        xp_reward: Number(raw.xp_reward || 40),
        gold_reward: Number(raw.gold_reward || 35),
        loot_table_id: raw.loot_table_id || (encType === "BOSS" ? `LT_BOSS_B${boardNum}` : "LT_COMMON"),
        sprite: spritePath,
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

    const stageEl = document.getElementById("combat-stage");
    if (stageEl) {
      stageEl.style.backgroundImage = `url('assets/arenas/arena_board_${state.boardIndex}.png')`;
    }

    const titleEl = document.getElementById("combat-encounter-title");
    if (titleEl) {
      titleEl.textContent = `${state.type} — BOARD ${state.boardIndex}`;
    }

    state.enemies = buildEncounterEnemies(opts);
    state.selectedTargetIdx = 0;

    buildTurnQueue();
    renderCombatScene();
    logCombat(`Round ${state.round} begins!`);
    advanceTurn();
  }

  function buildTurnQueue() {
    const sd = getSave();
    const queue = [];
    (sd.party || []).forEach((h, idx) => {
      if ((h.hp || 0) > 0) {
        queue.push({ side: "HERO", index: idx, spd: Number(h.spd || 10), id: h.id });
      }
    });
    state.enemies.forEach((e, idx) => {
      if (e.hp > 0) {
        queue.push({ side: "ENEMY", index: idx, spd: Number(e.spd || 10), id: e.uid });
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
          state.phase = "HERO_INPUT";
          renderCombatScene();
          showHeroActionMenu(hero);
          return;
        }
      } else {
        const enemy = state.enemies[actor.index];
        if (enemy && enemy.hp > 0) {
          state.phase = "ENEMY_TURN";
          hideSubPanels();
          renderCombatScene();
          setTimeout(() => executeEnemyTurn(enemy), 650);
          return;
        }
      }
      state.turnIndex++;
    }

    state.round++;
    buildTurnQueue();
    logCombat(`Round ${state.round}`);
    advanceTurn();
  }

  function nextActor() {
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

  function calculateDamage({ power, atkStat, defStat, atkElem, defElem, targetEnemy }) {
    const d20 = roll1d20();
    let critMult = 1.0;
    let label = "";

    if (d20 === 1) {
      return { dmg: 0, d20, label: "MISS! (1)" };
    }
    if (d20 === 20) {
      critMult = 2.0;
      label = "NAT 20 CRIT!";
    } else if (d20 >= 18) {
      critMult = 1.5;
      label = `CRIT! (${d20})`;
    }

    const elemMult = getElementMultiplier(atkElem, defElem);
    let primerBonus = 1.0;
    let primerTriggered = null;

    if (targetEnemy && atkElem && atkElem !== "Neutral") {
      if (targetEnemy.primer && targetEnemy.primer !== atkElem) {
        const primers = getTables().primers_and_synergies || [];
        const match = primers.find(p => {
          const e1 = String(p.element_1 || p.primer_element || "").toLowerCase();
          const e2 = String(p.element_2 || p.detonator_element || "").toLowerCase();
          const a = atkElem.toLowerCase();
          const b = targetEnemy.primer.toLowerCase();
          return (e1 === a && e2 === b) || (e1 === b && e2 === a);
        });
        primerBonus = match ? Number(match.damage_multiplier || 1.4) : 1.35;
        primerTriggered = match ? (match.synergy_name || "ELEMENTAL DETONATION!") : "ELEMENTAL DETONATION!";
        targetEnemy.primer = null;
      } else {
        targetEnemy.primer = atkElem;
      }
    }

    const raw = Math.max(1, (atkStat * (power / 100)) - defStat * 0.45);
    const dmg = Math.max(1, Math.round(raw * elemMult * critMult * primerBonus));
    return { dmg, d20, elemMult, label, primerTriggered };
  }

  function applyDamageToEnemy(enemy, result, element) {
    enemy.hp = Math.max(0, enemy.hp - result.dmg);
    const card = document.querySelector(`.combat-enemy-unit[data-uid="${enemy.uid}"]`);
    if (result.dmg === 0) {
      spawnPopup(card, result.label || "MISS!", "#94a3b8");
    } else {
      const tag = result.primerTriggered ? `${result.dmg} 💥` : `${result.dmg}`;
      spawnPopup(card, tag, result.elemMult > 1 ? "#ff6b6b" : "#ffd166");
    }

    // Board 5 Malakor Phase 2 transition at 50% HP
    if (
      state.type === "BOSS" &&
      state.boardIndex === 5 &&
      !state.malakorPhase2Triggered &&
      enemy.hp > 0 &&
      enemy.hp <= enemy.maxHp * 0.5
    ) {
      state.malakorPhase2Triggered = true;
      enemy.atk = Math.round(enemy.atk * 1.25);
      enemy.matk = Math.round(enemy.matk * 1.25);
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") {
        BoardEngine.playTileCutin("BOSS_B5_P2", () => {
          logCombat(`🔥 ${enemy.name} enters Phase II!`);
          renderCombatScene();
        });
      }
    }
  }

  function heroBasicAttack(hero) {
    const target = ensureValidTarget();
    if (!target) return;

    const elem = hero.primary_element || (hero.elements && hero.elements[0]) || "Neutral";
    const res = calculateDamage({
      power: 100,
      atkStat: Number(hero.atk || 20),
      defStat: Number(target.def || 10),
      atkElem: elem,
      defElem: target.element,
      targetEnemy: target
    });

    hero.lb = Math.min(100, (hero.lb || 0) + 15);
    applyDamageToEnemy(target, res, elem);
    logCombat(`${hero.name} attacks ${target.name} for ${res.dmg} dmg! ${res.label} ${res.primerTriggered || ""}`);
    renderCombatScene();
    setTimeout(nextActor, 650);
  }

  function heroCastSpell(hero, spell) {
    const mpCost = Number(spell.mp_cost || 10);
    if ((hero.mp || 0) < mpCost) {
      window.showToast("Not enough MP!");
      return;
    }
    hero.mp -= mpCost;
    hero.lb = Math.min(100, (hero.lb || 0) + 20);

    const elem = spell.element || hero.primary_element || "Neutral";
    const power = Number(spell.power || spell.base_power || 135);
    const targetType = String(spell.target_type || "SINGLE").toUpperCase();

    if (targetType.includes("HEAL") || targetType.includes("ALLY")) {
      const sd = getSave();
      const healAmt = Math.max(15, Math.round(Number(hero.matk || 20) * (power / 100)));
      (sd.party || []).forEach(ally => {
        if (ally.hp > 0) {
          ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
        }
      });
      logCombat(`${hero.name} casts ${spell.spell_name}! Party heals ${healAmt} HP!`);
    } else if (targetType.includes("AOE") || targetType.includes("ALL")) {
      state.enemies.forEach(enm => {
        if (enm.hp > 0) {
          const res = calculateDamage({
            power,
            atkStat: Number(hero.matk || hero.atk || 20),
            defStat: Number(enm.def || 10),
            atkElem: elem,
            defElem: enm.element,
            targetEnemy: enm
          });
          applyDamageToEnemy(enm, res, elem);
        }
      });
      logCombat(`${hero.name} unleashes ${spell.spell_name} across all enemies!`);
    } else {
      const target = ensureValidTarget();
      if (target) {
        const res = calculateDamage({
          power,
          atkStat: Number(hero.matk || hero.atk || 20),
          defStat: Number(target.def || 10),
          atkElem: elem,
          defElem: target.element,
          targetEnemy: target
        });
        applyDamageToEnemy(target, res, elem);
        logCombat(`${hero.name} casts ${spell.spell_name} on ${target.name} for ${res.dmg} dmg! ${res.primerTriggered || ""}`);
      }
    }

    hideSubPanels();
    renderCombatScene();
    setTimeout(nextActor, 700);
  }

  function heroLimitBreak(hero) {
    if ((hero.lb || 0) < 100) return;
    hero.lb = 0;

    const lbRows = getTables().combat_and_limit_breaks || [];
    const shortId = String(hero.id || "").toUpperCase();
    const lbRow = lbRows.find(r => String(r.hero_id || "").toUpperCase().includes(shortId));
    const lbName = lbRow ? (lbRow.limit_break_name || lbRow.name || "ASTRAL OVERDRIVE") : "ASTRAL OVERDRIVE";
    const elem = hero.sub_element && hero.sub_element !== "None" ? hero.sub_element : hero.primary_element;

    state.enemies.forEach(enm => {
      if (enm.hp > 0) {
        const res = calculateDamage({
          power: 240,
          atkStat: Math.max(Number(hero.atk || 20), Number(hero.matk || 20)),
          defStat: Number(enm.def || 10) * 0.5,
          atkElem: elem,
          defElem: enm.element,
          targetEnemy: enm
        });
        applyDamageToEnemy(enm, res, elem);
      }
    });

    logCombat(`⚡ ${hero.name} unleashes ${lbName}!`);
    renderCombatScene();
    setTimeout(nextActor, 850);
  }

  function heroUseConsumable(hero, itemId) {
    const sd = getSave();
    const bag = sd.inventory && sd.inventory.consumables;
    if (!bag || !bag[itemId] || bag[itemId] <= 0) return;

    const meta = (getTables().consumables || []).find(c => (c.item_id || c.id) === itemId) || {};
    const name = meta.item_name || meta.name || itemId;
    const effType = String(meta.effect_type || "HEAL_HP").toUpperCase();
    const val = parseFloat(meta.formula_or_value || meta.effect_value || 60) || 60;

    bag[itemId] = Math.max(0, bag[itemId] - 1);
    if (bag[itemId] === 0) delete bag[itemId];

    if (effType.includes("MP") || String(itemId).includes("02") || String(name).toLowerCase().includes("ether")) {
      hero.mp = Math.min(hero.maxMp, (hero.mp || 0) + Math.round(val));
      logCombat(`${hero.name} uses ${name} (+${Math.round(val)} MP)!`);
    } else if (effType.includes("PARTY")) {
      (sd.party || []).forEach(ally => {
        if (ally.hp > 0) ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(val));
      });
      logCombat(`${hero.name} uses ${name} (Party +${Math.round(val)} HP)!`);
    } else {
      hero.hp = Math.min(hero.maxHp, (hero.hp || 0) + Math.round(val));
      logCombat(`${hero.name} uses ${name} (+${Math.round(val)} HP)!`);
    }

    hideSubPanels();
    renderCombatScene();
    setTimeout(nextActor, 600);
  }

  function executeEnemyTurn(enemy) {
    if (!state.active || enemy.hp <= 0) {
      nextActor();
      return;
    }
    const sd = getSave();
    const aliveHeroes = (sd.party || []).filter(h => (h.hp || 0) > 0);
    if (!aliveHeroes.length) {
      handleDefeat();
      return;
    }

    const target = aliveHeroes[Math.floor(Math.random() * aliveHeroes.length)];
    const res = calculateDamage({
      power: 100,
      atkStat: Number(enemy.atk || 15),
      defStat: Number(target.def || 10),
      atkElem: enemy.element,
      defElem: target.primary_element,
      targetEnemy: null
    });

    target.hp = Math.max(0, (target.hp || 0) - res.dmg);
    target.lb = Math.min(100, (target.lb || 0) + 12);

    const heroCard = document.querySelector(`.combat-hero-slot[data-hero-id="${target.id}"]`);
    spawnPopup(heroCard, res.dmg === 0 ? "DODGE!" : `-${res.dmg}`, "#ff4d6d");
    logCombat(`${enemy.name} strikes ${target.name} for ${res.dmg} dmg!`);
    renderCombatScene();
    setTimeout(nextActor, 700);
  }

  function handleVictory() {
    state.active = false;
    state.phase = "VICTORY";
    const sd = getSave();

    const totalXp = state.enemies.reduce((sum, e) => sum + Number(e.xp_reward || 35), 0);
    const totalGold = state.enemies.reduce((sum, e) => sum + Number(e.gold_reward || 30), 0);

    if (sd) {
      sd.rubies = (sd.rubies || 0) + totalGold;
    }
    if (typeof window.grantPartyXp === "function") {
      window.grantPartyXp(totalXp);
    }

    const primaryLootTable = state.enemies[0] ? state.enemies[0].loot_table_id : "LT_COMMON";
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
      window.showToast(`🏆 Victory! +${totalXp} XP, +${totalGold} Rubies`);
      finishAndExit();
    }
  }

  function handleDefeat() {
    state.active = false;
    state.phase = "DEFEAT";
    const sd = getSave();

    // GDD Vol 2: On wipe, revive party at 50% HP/MP and return to Tile 1
    if (sd) {
      sd.tileIndex = 1;
      (sd.party || []).forEach(h => {
        h.hp = Math.max(1, Math.round((h.maxHp || 100) * 0.5));
        h.mp = Math.round((h.maxMp || 50) * 0.5);
      });
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    }

    window.showToast("💀 Party defeated! Retreated to START at 50% HP/MP.");
    if (typeof window.setScreen === "function") window.setScreen("BOARD");
    if (typeof state.onDefeat === "function") state.onDefeat();
  }

  function hideSubPanels() {
    const spellPanel = document.getElementById("combat-spell-panel");
    const itemPanel = document.getElementById("combat-item-panel");
    if (spellPanel) spellPanel.classList.add("hidden");
    if (itemPanel) itemPanel.classList.add("hidden");
  }

  function showHeroActionMenu(hero) {
    hideSubPanels();
    const promptEl = document.getElementById("combat-active-hero-name");
    if (promptEl) promptEl.textContent = `${hero.name}'s Turn`;

    const btnAtk = document.getElementById("btn-combat-attack");
    const btnSkill = document.getElementById("btn-combat-skills");
    const btnItem = document.getElementById("btn-combat-items");
    const btnLb = document.getElementById("btn-combat-lb");
    const btnFlee = document.getElementById("btn-combat-flee");

    if (btnAtk) btnAtk.onclick = () => heroBasicAttack(hero);

    if (btnSkill) {
      btnSkill.onclick = () => {
        const spellPanel = document.getElementById("combat-spell-panel");
        const spellList = document.getElementById("combat-spell-list");
        if (!spellPanel || !spellList) return;

        const shortId = String(hero.id || "").toUpperCase();
        const spells = (getTables().hero_spells || []).filter(s =>
          String(s.hero_id || "").toUpperCase().includes(shortId) &&
          Number(s.unlock_level || 1) <= Number((getSave() && getSave().level) || 1)
        );

        const usableSpells = spells.length > 0 ? spells : [{
          spell_id: "SPL_DEFAULT",
          spell_name: `${hero.primary_element} Strike`,
          element: hero.primary_element,
          mp_cost: 8,
          power: 130,
          target_type: "SINGLE"
        }];

        spellList.innerHTML = usableSpells.map((sp, i) => `
          <button type="button" class="combat-sub-btn" data-sidx="${i}" ${(hero.mp || 0) < Number(sp.mp_cost || 0) ? "disabled" : ""}>
            <span>${sp.spell_name} (${sp.element || hero.primary_element})</span>
            <span>${sp.mp_cost || 0} MP</span>
          </button>
        `).join("");

        spellList.querySelectorAll(".combat-sub-btn").forEach(b => {
          b.onclick = () => heroCastSpell(hero, usableSpells[Number(b.dataset.sidx)]);
        });

        spellPanel.classList.toggle("hidden");
      };
    }

    if (btnItem) {
      btnItem.onclick = () => {
        const itemPanel = document.getElementById("combat-item-panel");
        const itemList = document.getElementById("combat-item-list");
        if (!itemPanel || !itemList) return;

        const sd = getSave();
        const bag = (sd && sd.inventory && sd.inventory.consumables) || {};
        const entries = Object.entries(bag).filter(([, qty]) => Number(qty) > 0);

        if (entries.length === 0) {
          itemList.innerHTML = `<div class="combat-empty-note">No consumables in pack.</div>`;
        } else {
          itemList.innerHTML = entries.map(([id, qty]) => {
            const meta = (getTables().consumables || []).find(c => (c.item_id || c.id) === id);
            const label = meta ? (meta.item_name || meta.name) : id;
            return `
              <button type="button" class="combat-sub-btn" data-iid="${id}">
                <span>${label}</span>
                <span>x${qty}</span>
              </button>
            `;
          }).join("");

          itemList.querySelectorAll(".combat-sub-btn").forEach(b => {
            b.onclick = () => heroUseConsumable(hero, b.dataset.iid);
          });
        }

        itemPanel.classList.toggle("hidden");
      };
    }

    if (btnLb) {
      btnLb.disabled = (hero.lb || 0) < 100;
      btnLb.onclick = () => heroLimitBreak(hero);
    }

    if (btnFlee) {
      btnFlee.disabled = state.type === "BOSS";
      btnFlee.onclick = () => {
        if (state.type === "BOSS") return;
        if (Math.random() < 0.65) {
          state.active = false;
          window.showToast("🏃 Escaped safely!");
          if (typeof window.setScreen === "function") window.setScreen("BOARD");
          if (typeof state.onDefeat === "function") state.onDefeat();
        } else {
          logCombat(`${hero.name} failed to flee!`);
          nextActor();
        }
      };
    }
  }

  function renderCombatScene() {
    const enemyZone = document.getElementById("combat-enemy-zone");
    const partyZone = document.getElementById("combat-party-zone");
    const sd = getSave();

    if (enemyZone) {
      enemyZone.innerHTML = state.enemies.map((enm, idx) => {
        const hpPct = Math.max(0, Math.min(100, Math.round((enm.hp / Math.max(1, enm.maxHp)) * 100)));
        const selected = idx === state.selectedTargetIdx && enm.hp > 0 ? "selected" : "";
        const dead = enm.hp <= 0 ? "dead" : "";
        return `
          <div class="combat-enemy-unit ${selected} ${dead}" data-uid="${enm.uid}" data-eidx="${idx}">
            <div class="enemy-plate">
              <div class="enemy-name">${enm.name}</div>
              <div class="enemy-meta">${enm.element}${enm.primer ? ` • ⚡${enm.primer}` : ""}</div>
              <div class="combat-bar hp"><div style="width:${hpPct}%"></div></div>
              <div class="enemy-hp-text">${enm.hp}/${enm.maxHp}</div>
            </div>
            <img class="enemy-sprite" src="${enm.sprite}" alt="${enm.name}" onerror="this.style.opacity='0.35'" />
          </div>
        `;
      }).join("");

      enemyZone.querySelectorAll(".combat-enemy-unit").forEach(el => {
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
        const lbPct = Math.max(0, Math.min(100, Math.round(h.lb || 0)));
        const isTurn = activeActor && activeActor.side === "HERO" && activeActor.index === idx;
        const portraitSrc = typeof window.getHeroPortraitPath === "function"
          ? window.getHeroPortraitPath(h.id)
          : `assets/heroes/portraits/portrait_${h.id}.png`;

        return `
          <div class="combat-hero-slot ${isTurn ? "active-turn" : ""} ${h.hp <= 0 ? "ko" : ""}" data-hero-id="${h.id}">
            <img class="combat-hero-portrait" src="${portraitSrc}" alt="${h.name}" />
            <div class="combat-hero-bars">
              <div class="combat-hero-title">${h.name}</div>
              <div class="combat-bar hp"><div style="width:${hpPct}%"></div></div>
              <div class="combat-bar mp"><div style="width:${mpPct}%"></div></div>
              <div class="combat-bar lb"><div style="width:${lbPct}%"></div></div>
            </div>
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
