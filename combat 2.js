// ============================================================================
// ELEMENTALS — Turn-Based 1d20 Dual-Crit Combat Engine (GDD v6.6)
// Powered by: enemies.csv, enemy_scaling.csv, enemy_abilities.csv,
// hero_spells.csv, primers_and_synergies.csv, status_effects.csv,
// combat_and_limit_breaks.csv, arenas.csv, consumables.csv
// ============================================================================

(function() {
  const HERO_ORDER = ["mal", "beefstew", "gen", "lambchop"];

  // Directional 8-Element Advantage Chart (GDD v6.6)
  const ELEMENT_STRONG_AGAINST = {
    Fire:      ["Ice", "Wind"],
    Water:     ["Fire", "Earth"],
    Earth:     ["Lightning", "Fire"],
    Wind:      ["Earth", "Water"],
    Lightning: ["Water", "Wind"],
    Ice:       ["Wind", "Earth"],
    Light:     ["Shadow"],
    Shadow:    ["Light"]
  };

  const DEFAULT_HERO_SPELLS = {
    mal: [
      { spell_id: "spl_mal_1", hero_id: "mal", spell_name: "Crimson Cleave", element: "Fire", mp_cost: 8, power_mult: 1.45, target_type: "SINGLE", damage_type: "PHYSICAL", primer_tag: "BURN", desc: "A blazing slash that primes Burn." },
      { spell_id: "spl_mal_2", hero_id: "mal", spell_name: "Inferno Whirlwind", element: "Fire", mp_cost: 15, power_mult: 1.15, target_type: "ALL", damage_type: "PHYSICAL", primer_tag: "BURN", desc: "Hits all foes with searing flames." }
    ],
    beefstew: [
      { spell_id: "spl_stew_1", hero_id: "beefstew", spell_name: "Quake Slam", element: "Earth", mp_cost: 8, power_mult: 1.35, target_type: "SINGLE", damage_type: "PHYSICAL", primer_tag: "SHATTER", desc: "Crushes armor and primes Shatter." },
      { spell_id: "spl_stew_2", hero_id: "beefstew", spell_name: "Aegis Bastion", element: "Earth", mp_cost: 12, power_mult: 0, target_type: "PARTY_SHIELD", damage_type: "BUFF", primer_tag: "", desc: "Raises party DEF and grants Barrier." }
    ],
    gen: [
      { spell_id: "spl_gen_1", hero_id: "gen", spell_name: "Tidal Bolt", element: "Water", mp_cost: 10, power_mult: 1.55, target_type: "SINGLE", damage_type: "MAGICAL", primer_tag: "SOAK", desc: "High-INT hydro blast that primes Soak." },
      { spell_id: "spl_gen_2", hero_id: "gen", spell_name: "Arcane Tempest", element: "Lightning", mp_cost: 18, power_mult: 1.25, target_type: "ALL", damage_type: "MAGICAL", primer_tag: "SHOCK", desc: "Strikes all foes with storm magic." }
    ],
    lambchop: [
      { spell_id: "spl_lamb_1", hero_id: "lambchop", spell_name: "Zephyr Mend", element: "Wind", mp_cost: 10, power_mult: 1.4, target_type: "HEAL_SINGLE", damage_type: "HEAL", primer_tag: "", desc: "Restores HP to one ally." },
      { spell_id: "spl_lamb_2", hero_id: "lambchop", spell_name: "Radiant Chorus", element: "Light", mp_cost: 18, power_mult: 1.0, target_type: "HEAL_ALL", damage_type: "HEAL", primer_tag: "", desc: "Heals the entire party and cleanses debuffs." }
    ]
  };

  const DEFAULT_LIMIT_BREAKS = {
    mal:      { name: "HELLFIRE CATACLYSM",    element: "Fire",  mult: 2.6, target: "ALL",      type: "PHYSICAL", quote: "Burn everything to ash!" },
    beefstew: { name: "TECTONIC FORTRESS",     element: "Earth", mult: 2.2, target: "ALL",      type: "PHYSICAL", quote: "None shall pass my shield!" },
    gen:      { name: "ABYSSAL SINGULARITY",   element: "Water", mult: 2.8, target: "ALL",      type: "MAGICAL",  quote: "Witness true arcane mastery!" },
    lambchop: { name: "DIVINE GALE SANCTUARY", element: "Light", mult: 2.0, target: "HEAL_ALL", type: "HEAL",     quote: "Rise again on wings of light!" }
  };

  let encounter = null;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function rollD20() {
    return Math.floor(Math.random() * 20) + 1;
  }

  function getCritMultiplier(d20) {
    if (d20 === 20) return { mult: 2.0, label: "NAT 20 CRIT! (2.0x)" };
    if (d20 === 1)  return { mult: 1.5, label: "NAT 1 WILD CRIT! (1.5x)" };
    return { mult: 1.0, label: "" };
  }

  function getElementMultiplier(atkElem, defElem) {
    const a = String(atkElem || "Neutral").trim();
    const d = String(defElem || "Neutral").trim();
    if (!a || !d || a === "Neutral" || d === "Neutral") return 1.0;
    const strongList = ELEMENT_STRONG_AGAINST[a] || [];
    if (strongList.includes(d)) return 1.35;
    const reverseList = ELEMENT_STRONG_AGAINST[d] || [];
    if (reverseList.includes(a)) return 0.75;
    return 1.0;
  }

  // Picks random arena variant (arena_b{board}_01..03.png or arena_b{board}_boss.png)
  // and matches its corresponding row in arenas.csv
  function getActiveArena(boardId, isBoss) {
    const bNum = clamp(Number(boardId) || 1, 1, 5);
    const variantIdx = Math.floor(Math.random() * 3) + 1; // 1, 2, or 3
    const variantCode = isBoss ? "boss" : `0${variantIdx}`;
    const bgPath = `assets/arenas/arena_b${bNum}_${variantCode}.png`;

    const arenas = window.GameDB?.arenas || [];
    const boardArenas = arenas.filter(a =>
      Number(a.board_index ?? a.board_id ?? a.board) === bNum
    );

    let match = null;
    if (isBoss) {
      match = boardArenas.find(a => {
        const flag = String(a.is_boss_arena ?? a.tier ?? a.arena_id ?? "").toUpperCase();
        return flag === "1" || flag === "TRUE" || flag.includes("BOSS");
      });
    } else {
      const normalArenas = boardArenas.filter(a => {
        const flag = String(a.is_boss_arena ?? a.tier ?? a.arena_id ?? "").toUpperCase();
        return flag !== "1" && flag !== "TRUE" && !flag.includes("BOSS");
      });
      match = normalArenas[variantIdx - 1] || normalArenas[0];
    }
    if (!match) match = boardArenas[0];

    const modPct = isBoss ? 0.15 : 0.10;
    const rawBg = match?.bg_image || match?.image_path || match?.bg_path || "";
    const resolvedBg = rawBg
      ? (rawBg.startsWith("assets/") ? rawBg : `assets/arenas/${rawBg}`)
      : bgPath;

    return {
      name: match?.arena_name || (isBoss ? `Board ${bNum} Sanctum` : `Board ${bNum} Arena ${variantIdx}`),
      fieldElement: match?.field_element || "Neutral",
      fieldEffect: match?.field_effect || `${isBoss ? "+15%" : "+10%"} matching element potency`,
      modPct,
      bgUrl: resolvedBg
    };
  }

  function getEnemyScalingRow(boardId, type) {
    const rows = window.GameDB?.enemy_scaling || [];
    const tUpper = String(type || "BATTLE").toUpperCase();
    const exact = rows.find(r =>
      Number(r.board ?? r.board_id ?? r.board_index) === Number(boardId) &&
      String(r.encounter_type ?? r.tier ?? r.type ?? "").toUpperCase().includes(tUpper)
    ) || rows.find(r => Number(r.board ?? r.board_id ?? r.board_index) === Number(boardId));

    const lvl = Math.max(1, Number(window.gameState?.partyLevel) || 1);
    const defaultMult = (1 + (boardId - 1) * 0.35 + (lvl - 1) * 0.08) *
      (tUpper === "BOSS" ? 2.4 : tUpper === "ELITE" ? 1.55 : 1.0);

    return {
      hpMult:  Number(exact?.hp_mult  ?? exact?.hp_scale  ?? defaultMult),
      atkMult: Number(exact?.atk_mult ?? exact?.atk_scale ?? defaultMult * 0.85),
      defMult: Number(exact?.def_mult ?? exact?.def_scale ?? defaultMult * 0.8),
      xpMult:  Number(exact?.xp_mult  ?? (tUpper === "BOSS" ? 3.0 : tUpper === "ELITE" ? 1.75 : 1.0))
    };
  }

  function buildEnemiesForEncounter({ type, boardId, enemyIds, isMimic }) {
    const allEnemies = window.GameDB?.enemies || [];
    const tUpper = String(type || "BATTLE").toUpperCase();
    const scale = getEnemyScalingRow(boardId, tUpper);
    let chosenTemplates = [];

    if (Array.isArray(enemyIds) && enemyIds.length > 0) {
      chosenTemplates = enemyIds
        .map(id => window.GameDB?.byId?.enemies?.[id] || allEnemies.find(e => e.enemy_id === id))
        .filter(Boolean);
    } else if (isMimic) {
      const mimicRow = allEnemies.find(e => String(e.enemy_name || e.name || "").toLowerCase().includes("mimic"));
      chosenTemplates = [mimicRow || {
        enemy_id: `mimic_b${boardId}`,
        enemy_name: "Treasure Mimic",
        element: "Shadow",
        base_hp: 145,
        base_atk: 19,
        base_def: 12,
        base_int: 14,
        base_spd: 13,
        base_xp: 65
      }];
    } else if (tUpper === "BOSS") {
      const bossRow = allEnemies.find(e => {
        const b = Number(e.board ?? e.board_id ?? e.board_index ?? 0);
        const isB = String(e.is_boss ?? e.tier ?? e.category ?? "").toUpperCase();
        return b === Number(boardId) && (isB === "1" || isB === "TRUE" || isB === "BOSS");
      });
      chosenTemplates = [bossRow || {
        enemy_id: `boss_b${boardId}`,
        enemy_name: `Board ${boardId} Realm Guardian`,
        element: ["Earth", "Fire", "Water", "Wind", "Shadow"][boardId - 1] || "Shadow",
        base_hp: 320,
        base_atk: 24,
        base_def: 16,
        base_int: 20,
        base_spd: 14,
        base_xp: 180
      }];
    } else {
      const boardMobs = allEnemies.filter(e => {
        const b = Number(e.board ?? e.board_id ?? e.board_index ?? 0);
        const isB = String(e.is_boss ?? e.tier ?? e.category ?? "").toUpperCase();
        return (b === Number(boardId) || b === 0) && isB !== "1" && isB !== "TRUE" && isB !== "BOSS";
      });
      const pool = boardMobs.length ? boardMobs : [{
        enemy_id: `mob_b${boardId}_1`,
        enemy_name: "Wild Elemental Stalker",
        element: ["Earth", "Fire", "Water", "Wind", "Shadow"][boardId - 1] || "Earth",
        base_hp: 85,
        base_atk: 14,
        base_def: 8,
        base_int: 10,
        base_spd: 11,
        base_xp: 32
      }];
      const count = tUpper === "ELITE" ? 2 : (Math.random() < 0.45 ? 2 : 1);
      for (let i = 0; i < count; i++) {
        chosenTemplates.push(pool[Math.floor(Math.random() * pool.length)]);
      }
    }

    return chosenTemplates.map((tpl, idx) => {
      const maxHp = Math.max(20, Math.round(Number(tpl.base_hp ?? tpl.hp ?? 90) * scale.hpMult));
      const atk   = Math.max(4,  Math.round(Number(tpl.base_atk ?? tpl.atk ?? 14) * scale.atkMult));
      const def   = Math.max(1,  Math.round(Number(tpl.base_def ?? tpl.def ?? 8) * scale.defMult));
      const intS  = Math.max(4,  Math.round(Number(tpl.base_int ?? tpl.int ?? 10) * scale.atkMult));
      const spd   = Math.max(3,  Math.round(Number(tpl.base_spd ?? tpl.spd ?? 10)));
      const xp    = Math.max(10, Math.round(Number(tpl.base_xp ?? tpl.xp ?? 35) * scale.xpMult));
      const suffix = chosenTemplates.length > 1 ? ` ${String.fromCharCode(65 + idx)}` : "";

      return {
        uid: `enemy_${idx}_${Date.now()}`,
        templateId: tpl.enemy_id || `enemy_${idx}`,
        name: `${tpl.enemy_name || tpl.name || "Foe"}${suffix}`,
        element: tpl.element || "Neutral",
        hp: maxHp,
        maxHp,
        atk,
        def,
        int: intS,
        spd,
        xp,
        primers: [],
        statuses: [],
        abilityIds: String(tpl.abilities || tpl.ability_ids || "").split(/[;,|]/).map(s => s.trim()).filter(Boolean)
      };
    });
  }

  function getHeroSpells(heroId) {
    const dbSpells = (window.GameDB?.hero_spells || []).filter(s =>
      String(s.hero_id || s.hero || "").toLowerCase() === String(heroId).toLowerCase()
    );
    if (dbSpells.length > 0) return dbSpells;
    return DEFAULT_HERO_SPELLS[heroId] || [];
  }

  function checkPrimerSynergy(enemy, incomingTagOrElement) {
    const tag = String(incomingTagOrElement || "").toUpperCase();
    if (!tag || !enemy.primers || enemy.primers.length === 0) return null;

    const dbCombos = window.GameDB?.primers_and_synergies || [];
    for (const existingPrimer of enemy.primers) {
      const pUp = String(existingPrimer).toUpperCase();
      if (pUp === tag) continue;

      const match = dbCombos.find(c => {
        const p1 = String(c.primer_1 || c.primer || "").toUpperCase();
        const p2 = String(c.primer_2 || c.detonator || "").toUpperCase();
        return (p1 === pUp && p2 === tag) || (p1 === tag && p2 === pUp);
      });

      if (match) {
        enemy.primers = enemy.primers.filter(p => String(p).toUpperCase() !== pUp);
        return {
          name: match.synergy_name || match.combo_name || `${pUp} + ${tag} DETONATION`,
          bonusDamage: Number(match.bonus_damage || match.damage || 35),
          status: match.inflict_status || ""
        };
      }
    }
    return null;
  }

  function logCombat(msg, color = "#e2e8f0") {
    if (!encounter) return;
    encounter.logs.unshift({ msg, color });
    if (encounter.logs.length > 24) encounter.logs.pop();
  }

  function addLimitGauge(heroId, amount) {
    if (!encounter) return;
    encounter.limitGauge[heroId] = clamp((encounter.limitGauge[heroId] || 0) + amount, 0, 100);
  }

  function getAliveHeroes() {
    return HERO_ORDER.filter(id => {
      const p = window.gameState?.party?.[id];
      return p && !p.ko && p.hp > 0;
    });
  }

  function getAliveEnemies() {
    return (encounter?.enemies || []).filter(e => e.hp > 0);
  }

  function syncHeroHpToSave() {
    if (!encounter || !window.gameState?.party) return;
    HERO_ORDER.forEach(id => {
      const h = encounter.heroes[id];
      const p = window.gameState.party[id];
      if (h && p) {
        p.hp = clamp(Math.round(h.hp), 0, p.maxHp);
        p.mp = clamp(Math.round(h.mp), 0, p.maxMp);
        p.ko = p.hp <= 0;
      }
    });
  }

  function checkBattleEnd() {
    const aliveEnemies = getAliveEnemies();
    const aliveHeroes = getAliveHeroes();

    if (aliveEnemies.length === 0) {
      encounter.phase = "VICTORY";
      syncHeroHpToSave();
      const totalXp = encounter.enemies.reduce((sum, e) => sum + (e.xp || 25), 0);
      const lvlRes = typeof window.grantPartyXp === "function" ? window.grantPartyXp(totalXp) : { leveledUp: false };
      logCombat(`VICTORY! Party gained +${totalXp} XP!`, "#fde047");
      if (lvlRes?.leveledUp) {
        logCombat(`LEVEL UP! Party reached Level ${lvlRes.newLevel}!`, "#4ade80");
      }
      renderCombatUI();
      return true;
    }

    if (aliveHeroes.length === 0) {
      encounter.phase = "DEFEAT";
      syncHeroHpToSave();
      logCombat("DEFEAT! The party has fallen...", "#f87171");
      renderCombatUI();
      return true;
    }

    return false;
  }

  function advanceTurn() {
    if (!encounter || encounter.phase === "VICTORY" || encounter.phase === "DEFEAT") return;
    if (checkBattleEnd()) return;

    encounter.turnIndex += 1;
    if (encounter.turnIndex >= encounter.turnOrder.length) {
      encounter.round += 1;
      encounter.turnIndex = 0;
      Object.values(encounter.heroes).forEach(h => { h.defending = false; });
    }

    const actor = encounter.turnOrder[encounter.turnIndex];
    if (!actor) return advanceTurn();

    if (actor.side === "HERO") {
      const h = encounter.heroes[actor.id];
      if (!h || h.hp <= 0) return advanceTurn();
      encounter.phase = "PLAYER_INPUT";
      encounter.activeHeroId = actor.id;
      encounter.subMenu = "MAIN";
      const aliveE = getAliveEnemies();
      if (!aliveE.some(e => e.uid === encounter.selectedTargetUid)) {
        encounter.selectedTargetUid = aliveE[0]?.uid || null;
      }
      renderCombatUI();
    } else {
      const enemy = encounter.enemies.find(e => e.uid === actor.id);
      if (!enemy || enemy.hp <= 0) return advanceTurn();
      encounter.phase = "ENEMY_TURN";
      encounter.activeHeroId = null;
      renderCombatUI();
      setTimeout(() => executeEnemyTurn(enemy), 650);
    }
  }

  function executeHeroAttack(heroId) {
    const h = encounter.heroes[heroId];
    const target = encounter.enemies.find(e => e.uid === encounter.selectedTargetUid) || getAliveEnemies()[0];
    if (!h || !target) return;

    const d20 = rollD20();
    const crit = getCritMultiplier(d20);
    const elemMult = getElementMultiplier(h.element, target.element);
    const arenaBonus = (encounter.arena.fieldElement === h.element) ? (1 + encounter.arena.modPct) : 1.0;

    const raw = Math.max(4, h.atk * 1.25 - target.def * 0.45);
    const dmg = Math.max(1, Math.round(raw * crit.mult * elemMult * arenaBonus));
    target.hp = Math.max(0, target.hp - dmg);

    addLimitGauge(heroId, d20 === 20 || d20 === 1 ? 35 : 20);
    syncHeroHpToSave();

    let note = `[d20: ${d20}] ${h.name} strikes ${target.name} for ${dmg} DMG!`;
    if (crit.label) note += ` ${crit.label}`;
    if (elemMult > 1) note += " (Super Effective!)";
    logCombat(note, crit.mult > 1 ? "#fde047" : "#f8fafc");

    if (target.hp <= 0) logCombat(`${target.name} was defeated!`, "#4ade80");
    advanceTurn();
  }

  function executeHeroSpell(heroId, spell) {
    const h = encounter.heroes[heroId];
    const mpCost = Number(spell.mp_cost ?? 10);
    if (!h || h.mp < mpCost) {
      logCombat("Not enough MP!", "#f87171");
      renderCombatUI();
      return;
    }

    h.mp -= mpCost;
    const tType = String(spell.target_type || "SINGLE").toUpperCase();
    const d20 = rollD20();
    const crit = getCritMultiplier(d20);
    const sElem = spell.element || h.element;

    if (tType === "HEAL_SINGLE" || tType === "HEAL_ALL") {
      const healBase = Math.max(15, Math.round((h.int * Number(spell.power_mult || 1.3) + 18) * crit.mult));
      const targets = tType === "HEAL_ALL"
        ? HERO_ORDER.map(id => encounter.heroes[id]).filter(x => x && x.hp > 0)
        : [HERO_ORDER.map(id => encounter.heroes[id]).filter(x => x && x.hp > 0).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0]];

      targets.forEach(ally => {
        if (ally) ally.hp = Math.min(ally.maxHp, ally.hp + healBase);
      });
      addLimitGauge(heroId, 25);
      syncHeroHpToSave();
      logCombat(`[d20: ${d20}] ${h.name} casts ${spell.spell_name || spell.name} (+${healBase} HP)! ${crit.label}`, "#4ade80");
      advanceTurn();
      return;
    }

    if (tType === "PARTY_SHIELD") {
      HERO_ORDER.forEach(id => {
        const ally = encounter.heroes[id];
        if (ally && ally.hp > 0) ally.shield = (ally.shield || 0) + Math.round(h.def * 1.4 + 20);
      });
      addLimitGauge(heroId, 25);
      syncHeroHpToSave();
      logCombat(`${h.name} casts ${spell.spell_name || spell.name}! Party gains Elemental Barrier!`, "#38bdf8");
      advanceTurn();
      return;
    }

    const targets = tType === "ALL"
      ? getAliveEnemies()
      : [encounter.enemies.find(e => e.uid === encounter.selectedTargetUid) || getAliveEnemies()[0]].filter(Boolean);

    const isMag = String(spell.damage_type || "MAGICAL").toUpperCase() === "MAGICAL";
    const statPower = isMag ? h.int : h.atk;
    const mult = Number(spell.power_mult ?? 1.4);

    targets.forEach(target => {
      const elemMult = getElementMultiplier(sElem, target.element);
      const arenaBonus = (encounter.arena.fieldElement === sElem) ? (1 + encounter.arena.modPct) : 1.0;
      const raw = Math.max(6, statPower * mult - target.def * 0.35);
      let dmg = Math.max(1, Math.round(raw * crit.mult * elemMult * arenaBonus));

      const pTag = String(spell.primer_tag || sElem || "").toUpperCase();
      const synergy = checkPrimerSynergy(target, pTag);
      if (synergy) {
        dmg += synergy.bonusDamage;
        logCombat(`⚡ SYNERGY TRIGGERED: ${synergy.name} (+${synergy.bonusDamage} Bonus DMG)!`, "#c084fc");
      } else if (pTag && !target.primers.includes(pTag)) {
        target.primers.push(pTag);
      }

      target.hp = Math.max(0, target.hp - dmg);
      logCombat(`[d20: ${d20}] ${h.name} casts ${spell.spell_name || spell.name} on ${target.name} for ${dmg} DMG! ${crit.label}`, "#38bdf8");
      if (target.hp <= 0) logCombat(`${target.name} was defeated!`, "#4ade80");
    });

    addLimitGauge(heroId, 25);
    syncHeroHpToSave();
    advanceTurn();
  }

  function executeHeroLimitBreak(heroId) {
    const h = encounter.heroes[heroId];
    if (!h || (encounter.limitGauge[heroId] || 0) < 100) return;
    encounter.limitGauge[heroId] = 0;

    const lb = DEFAULT_LIMIT_BREAKS[heroId] || { name: "ELEMENTAL OVERDRIVE", element: h.element, mult: 2.5, target: "ALL", type: "PHYSICAL", quote: "Full power!" };
    logCombat(`🔥 LIMIT BREAK: ${h.name} — "${lb.quote}" (${lb.name})!`, "#facc15");

    if (lb.target === "HEAL_ALL") {
      HERO_ORDER.forEach(id => {
        const ally = encounter.heroes[id];
        if (ally) {
          ally.hp = ally.maxHp;
          ally.mp = Math.min(ally.maxMp, ally.mp + 25);
        }
      });
      syncHeroHpToSave();
      logCombat("Party fully healed and energized!", "#4ade80");
      advanceTurn();
      return;
    }

    const statVal = lb.type === "MAGICAL" ? h.int : h.atk;
    getAliveEnemies().forEach(target => {
      const elemMult = getElementMultiplier(lb.element, target.element);
      const dmg = Math.max(15, Math.round((statVal * lb.mult - target.def * 0.25) * elemMult));
      target.hp = Math.max(0, target.hp - dmg);
      logCombat(`${lb.name} blasts ${target.name} for ${dmg} DMG!`, "#fde047");
      if (target.hp <= 0) logCombat(`${target.name} was obliterated!`, "#4ade80");
    });

    syncHeroHpToSave();
    advanceTurn();
  }

  function executeHeroDefend(heroId) {
    const h = encounter.heroes[heroId];
    if (!h) return;
    h.defending = true;
    h.mp = Math.min(h.maxMp, h.mp + 6);
    addLimitGauge(heroId, 15);
    syncHeroHpToSave();
    logCombat(`${h.name} takes a defensive stance (+50% DMG reduction, +6 MP).`, "#94a3b8");
    advanceTurn();
  }

  function executeUseConsumable(heroId, itemId) {
    const inv = window.gameState?.inventory?.consumables || [];
    const entry = inv.find(c => c.id === itemId && c.qty > 0);
    if (!entry) return;

    const itemRow = window.GameDB?.byId?.consumables?.[itemId] || { name: itemId, heal_hp: 50, heal_mp: 0 };
    entry.qty -= 1;
    if (entry.qty <= 0) {
      window.gameState.inventory.consumables = inv.filter(c => c.qty > 0);
    }

    const hpAmt = Number(itemRow.heal_hp ?? itemRow.hp_restore ?? 50);
    const mpAmt = Number(itemRow.heal_mp ?? itemRow.mp_restore ?? 0);
    const targetHero = encounter.heroes[heroId];

    if (targetHero) {
      if (hpAmt > 0) targetHero.hp = Math.min(targetHero.maxHp, targetHero.hp + hpAmt);
      if (mpAmt > 0) targetHero.mp = Math.min(targetHero.maxMp, targetHero.mp + mpAmt);
    }
    syncHeroHpToSave();
    logCombat(`${targetHero.name} used ${itemRow.name || itemRow.item_name || itemId}!`, "#4ade80");
    advanceTurn();
  }

  function executeEnemyTurn(enemy) {
    if (!encounter || encounter.phase === "VICTORY" || encounter.phase === "DEFEAT") return;
    const aliveIds = getAliveHeroes();
    if (aliveIds.length === 0) {
      checkBattleEnd();
      return;
    }

    const weightedPool = [];
    aliveIds.forEach(id => {
      weightedPool.push(id);
      if (id === "beefstew") weightedPool.push(id);
    });
    const targetId = weightedPool[Math.floor(Math.random() * weightedPool.length)];
    const targetHero = encounter.heroes[targetId];

    const d20 = rollD20();
    const crit = getCritMultiplier(d20);
    const elemMult = getElementMultiplier(enemy.element, targetHero.element);
    const defMult = targetHero.defending ? 0.5 : 1.0;

    const raw = Math.max(4, enemy.atk * 1.15 - targetHero.def * 0.45);
    let dmg = Math.max(1, Math.round(raw * crit.mult * elemMult * defMult));

    if (targetHero.shield && targetHero.shield > 0) {
      const absorbed = Math.min(targetHero.shield, dmg);
      targetHero.shield -= absorbed;
      dmg -= absorbed;
    }

    targetHero.hp = Math.max(0, targetHero.hp - dmg);
    addLimitGauge(targetId, 20);
    syncHeroHpToSave();

    logCombat(`[d20: ${d20}] ${enemy.name} attacks ${targetHero.name} for ${dmg} DMG! ${crit.label}`, "#f87171");
    if (targetHero.hp <= 0) {
      logCombat(`${targetHero.name} was knocked out!`, "#ef4444");
    }

    advanceTurn();
  }

  function closeCombatOverlay(outcome) {
    const el = document.getElementById("ui-combat");
    if (el) {
      el.style.display = "none";
      el.style.backgroundImage = "";
      el.innerHTML = "";
    }
    const cb = outcome === "VICTORY" ? encounter?.onVictory : encounter?.onDefeat;
    const summary = {
      type: encounter?.type,
      boardId: encounter?.boardId,
      isMimic: encounter?.isMimic,
      xpEarned: encounter?.enemies?.reduce((s, e) => s + (e.xp || 25), 0) || 0
    };
    encounter = null;
    if (typeof window.showScreen === "function") window.showScreen("BOARD");
    if (typeof cb === "function") cb(summary);
  }

  function renderCombatUI() {
    const el = document.getElementById("ui-combat");
    if (!el || !encounter) return;

    el.style.display = "flex";
    el.style.flexDirection = "column";
    el.style.justifyContent = "space-between";
    el.style.backgroundColor = "#090d1a";
    el.style.backgroundImage = `linear-gradient(180deg, rgba(9,13,26,0.52) 0%, rgba(9,13,26,0.72) 55%, rgba(9,13,26,0.94) 100%), url("${encounter.arena.bgUrl}")`;
    el.style.backgroundSize = "cover";
    el.style.backgroundPosition = "center";
    el.style.backgroundRepeat = "no-repeat";
    el.style.padding = "12px";
    el.style.color = "#f8fafc";
    el.style.fontFamily = "sans-serif";

    const activeHero = encounter.activeHeroId ? encounter.heroes[encounter.activeHeroId] : null;

    const enemiesHtml = encounter.enemies.map(e => {
      const dead = e.hp <= 0;
      const selected = e.uid === encounter.selectedTargetUid && !dead;
      const pct = Math.max(0, Math.round((e.hp / e.maxHp) * 100));
      const primersHtml = (e.primers || []).map(p => `<span style="background:#7e22ce;color:#f3e8ff;font-size:10px;padding:2px 6px;border-radius:6px;margin-left:4px;">${p}</span>`).join("");

      return `
        <div data-enemy-uid="${e.uid}" style="flex:1;min-width:140px;background:${dead ? "rgba(15,23,42,0.5)" : "rgba(15,23,42,0.84)"};backdrop-filter:blur(4px);border:2px solid ${selected ? "#fde047" : "#475569"};border-radius:12px;padding:10px;opacity:${dead ? "0.45" : "1"};cursor:${dead ? "default" : "pointer"};">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <strong style="font-size:14px;color:${selected ? "#fde047" : "#f8fafc"};">${e.name}</strong>
            <span style="font-size:11px;background:#090d1a;padding:2px 6px;border-radius:6px;color:#38bdf8;">${e.element}</span>
          </div>
          <div style="background:#090d1a;height:10px;border-radius:6px;overflow:hidden;margin-bottom:4px;">
            <div style="width:${pct}%;height:100%;background:#ef4444;transition:width 0.2s;"></div>
          </div>
          <div style="font-size:12px;color:#cbd5e1;display:flex;justify-content:space-between;">
            <span>HP: ${e.hp}/${e.maxHp}</span>
            <span>${primersHtml}</span>
          </div>
        </div>
      `;
    }).join("");

    const partyHtml = HERO_ORDER.map(id => {
      const h = encounter.heroes[id];
      const isTurn = encounter.activeHeroId === id;
      const hpPct = Math.max(0, Math.round((h.hp / h.maxHp) * 100));
      const mpPct = h.maxMp > 0 ? Math.max(0, Math.round((h.mp / h.maxMp) * 100)) : 0;
      const lbPct = encounter.limitGauge[id] || 0;

      return `
        <div style="background:${isTurn ? "rgba(30,58,138,0.82)" : "rgba(15,23,42,0.88)"};backdrop-filter:blur(4px);border:2px solid ${isTurn ? "#38bdf8" : "#334155"};border-radius:10px;padding:7px 9px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:bold;margin-bottom:3px;">
            <span style="color:${h.hp <= 0 ? "#f87171" : "#f8fafc"};">${h.name} ${isTurn ? "◀" : ""}</span>
            <span style="color:#94a3b8;">${h.element}${h.shield ? ` 🛡️${h.shield}` : ""}</span>
          </div>
          <div style="display:flex;gap:4px;align-items:center;font-size:11px;">
            <span style="width:62px;color:#4ade80;">HP ${h.hp}/${h.maxHp}</span>
            <div style="flex:1;height:6px;background:#090d16;border-radius:4px;overflow:hidden;"><div style="width:${hpPct}%;height:100%;background:#22c55e;"></div></div>
          </div>
          <div style="display:flex;gap:4px;align-items:center;font-size:11px;margin-top:2px;">
            <span style="width:62px;color:#38bdf8;">MP ${h.mp}/${h.maxMp}</span>
            <div style="flex:1;height:6px;background:#090d16;border-radius:4px;overflow:hidden;"><div style="width:${mpPct}%;height:100%;background:#3b82f6;"></div></div>
          </div>
          <div style="display:flex;gap:4px;align-items:center;font-size:10px;margin-top:2px;">
            <span style="width:62px;color:#facc15;">LB ${lbPct}%</span>
            <div style="flex:1;height:4px;background:#090d16;border-radius:4px;overflow:hidden;"><div style="width:${lbPct}%;height:100%;background:#eab308;"></div></div>
          </div>
        </div>
      `;
    }).join("");

    const logsHtml = encounter.logs.slice(0, 5).map(l =>
      `<div style="font-size:12px;color:${l.color};margin-bottom:3px;">• ${l.msg}</div>`
    ).join("");

    let controlsHtml = "";
    if (encounter.phase === "VICTORY") {
      controlsHtml = `<button type="button" id="btn-combat-victory" style="width:100%;padding:14px;background:linear-gradient(180deg,#22c55e,#16a34a);color:#fff;font-weight:900;font-size:16px;border:none;border-radius:10px;">COLLECT SPOILS &amp; CONTINUE</button>`;
    } else if (encounter.phase === "DEFEAT") {
      controlsHtml = `<button type="button" id="btn-combat-defeat" style="width:100%;padding:14px;background:#dc2626;color:#fff;font-weight:900;font-size:16px;border:none;border-radius:10px;">RETURN TO BOARD</button>`;
    } else if (encounter.phase === "PLAYER_INPUT" && activeHero) {
      if (encounter.subMenu === "SPELLS") {
        const spells = getHeroSpells(activeHero.id);
        const btns = spells.map((sp, i) => `
          <button type="button" data-spell-idx="${i}" style="padding:10px;background:#1e3a8a;color:#fff;border:1px solid #38bdf8;border-radius:8px;font-weight:bold;font-size:12px;text-align:left;">
            ${sp.spell_name || sp.name} (${sp.mp_cost ?? 10} MP)
          </button>
        `).join("");
        controlsHtml = `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${btns}
            <button type="button" id="btn-combat-back" style="padding:10px;background:#334155;color:#fff;border:1px solid #64748b;border-radius:8px;font-weight:bold;font-size:12px;">◀ BACK</button>
          </div>
        `;
      } else if (encounter.subMenu === "ITEMS") {
        const inv = (window.gameState?.inventory?.consumables || []).filter(c => c.qty > 0);
        const btns = inv.map(c => {
          const info = window.GameDB?.byId?.consumables?.[c.id];
          return `
            <button type="button" data-item-id="${c.id}" style="padding:10px;background:#065f46;color:#fff;border:1px solid #34d399;border-radius:8px;font-weight:bold;font-size:12px;text-align:left;">
              ${info?.name || info?.item_name || c.id} (x${c.qty})
            </button>
          `;
        }).join("");
        controlsHtml = `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${btns || `<div style="grid-column:span 2;color:#94a3b8;font-size:12px;padding:6px;">No consumables left!</div>`}
            <button type="button" id="btn-combat-back" style="padding:10px;background:#334155;color:#fff;border:1px solid #64748b;border-radius:8px;font-weight:bold;font-size:12px;">◀ BACK</button>
          </div>
        `;
      } else {
        const lbReady = (encounter.limitGauge[activeHero.id] || 0) >= 100;
        controlsHtml = `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" id="btn-act-attack" style="padding:12px;background:#b91c1c;color:#fff;border:1px solid #f87171;border-radius:10px;font-weight:900;font-size:14px;">⚔️ ATTACK</button>
            <button type="button" id="btn-act-spells" style="padding:12px;background:#1d4ed8;color:#fff;border:1px solid #60a5fa;border-radius:10px;font-weight:900;font-size:14px;">✨ SKILLS / MAGIC</button>
            <button type="button" id="btn-act-items"  style="padding:12px;background:#047857;color:#fff;border:1px solid #34d399;border-radius:10px;font-weight:900;font-size:14px;">🧪 ITEMS</button>
            <button type="button" id="btn-act-defend" style="padding:12px;background:#334155;color:#fff;border:1px solid #94a3b8;border-radius:10px;font-weight:900;font-size:14px;">🛡️ DEFEND</button>
            ${lbReady ? `<button type="button" id="btn-act-limit" style="grid-column:span 2;padding:12px;background:linear-gradient(90deg,#f59e0b,#eab308);color:#0f172a;border:2px solid #fef08a;border-radius:10px;font-weight:900;font-size:15px;">🔥 LIMIT BREAK READY!</button>` : ""}
          </div>
        `;
      }
    } else {
      controlsHtml = `<div style="text-align:center;color:#94a3b8;font-weight:bold;padding:14px;">Enemy taking action...</div>`;
    }

    el.innerHTML = `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(15,23,42,0.86);backdrop-filter:blur(4px);border:1px solid #334155;border-radius:10px;padding:8px 12px;margin-bottom:10px;">
          <span style="font-weight:900;font-size:13px;color:#fde047;">${encounter.arena.name} • Round ${encounter.round}</span>
          <span style="font-size:11px;color:#38bdf8;">Field: ${encounter.arena.fieldElement}</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          ${enemiesHtml}
        </div>
      </div>

      <div style="background:rgba(9,13,22,0.84);backdrop-filter:blur(4px);border:1px solid #334155;border-radius:10px;padding:8px 10px;min-height:92px;max-height:115px;overflow-y:auto;margin-bottom:8px;">
        ${logsHtml}
      </div>

      <div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px;">
          ${partyHtml}
        </div>
        <div>
          ${controlsHtml}
        </div>
      </div>
    `;

    el.querySelectorAll("[data-enemy-uid]").forEach(card => {
      card.addEventListener("click", () => {
        const uid = card.getAttribute("data-enemy-uid");
        const target = encounter.enemies.find(e => e.uid === uid);
        if (target && target.hp > 0) {
          encounter.selectedTargetUid = uid;
          renderCombatUI();
        }
      });
    });

    document.getElementById("btn-act-attack")?.addEventListener("click", () => executeHeroAttack(activeHero.id));
    document.getElementById("btn-act-spells")?.addEventListener("click", () => { encounter.subMenu = "SPELLS"; renderCombatUI(); });
    document.getElementById("btn-act-items")?.addEventListener("click", () => { encounter.subMenu = "ITEMS"; renderCombatUI(); });
    document.getElementById("btn-act-defend")?.addEventListener("click", () => executeHeroDefend(activeHero.id));
    document.getElementById("btn-act-limit")?.addEventListener("click", () => executeHeroLimitBreak(activeHero.id));
    document.getElementById("btn-combat-back")?.addEventListener("click", () => { encounter.subMenu = "MAIN"; renderCombatUI(); });

    el.querySelectorAll("[data-spell-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-spell-idx"));
        const spells = getHeroSpells(activeHero.id);
        if (spells[idx]) executeHeroSpell(activeHero.id, spells[idx]);
      });
    });

    el.querySelectorAll("[data-item-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const itemId = btn.getAttribute("data-item-id");
        if (itemId) executeUseConsumable(activeHero.id, itemId);
      });
    });

    document.getElementById("btn-combat-victory")?.addEventListener("click", () => closeCombatOverlay("VICTORY"));
    document.getElementById("btn-combat-defeat")?.addEventListener("click", () => closeCombatOverlay("DEFEAT"));
  }

  function start(options = {}) {
    const {
      type = "BATTLE",
      boardId = 1,
      tileId = 1,
      enemyIds = null,
      isMimic = false,
      onVictory = null,
      onDefeat = null
    } = options;

    if (typeof window.showScreen === "function") window.showScreen("COMBAT");

    const heroes = {};
    HERO_ORDER.forEach(id => {
      const comp = typeof window.getHeroComputedStats === "function"
        ? window.getHeroComputedStats(id)
        : { id, name: id, element: "Neutral", maxHp: 100, maxMp: 50, atk: 14, def: 10, int: 14, spd: 12, acc: 12 };
      const saved = window.gameState?.party?.[id] || {};
      heroes[id] = {
        ...comp,
        hp: saved.ko ? 0 : clamp(Number(saved.hp ?? comp.maxHp), 1, comp.maxHp),
        mp: clamp(Number(saved.mp ?? comp.maxMp), 0, comp.maxMp),
        shield: 0,
        defending: false
      };
    });

    const enemies = buildEnemiesForEncounter({ type, boardId, enemyIds, isMimic });
    const arena = getActiveArena(boardId, String(type).toUpperCase() === "BOSS");

    const turnOrder = [
      ...HERO_ORDER.map(id => ({ side: "HERO", id, spd: heroes[id].spd })),
      ...enemies.map(e => ({ side: "ENEMY", id: e.uid, spd: e.spd }))
    ].sort((a, b) => b.spd - a.spd);

    encounter = {
      type: String(type).toUpperCase(),
      boardId,
      tileId,
      isMimic,
      arena,
      heroes,
      enemies,
      turnOrder,
      turnIndex: -1,
      round: 1,
      phase: "INIT",
      activeHeroId: null,
      selectedTargetUid: enemies[0]?.uid || null,
      subMenu: "MAIN",
      limitGauge: { mal: 0, beefstew: 0, gen: 0, lambchop: 0 },
      logs: [{ msg: isMimic ? "Ambush! A Mimic springs from the chest!" : `Encounter started in ${arena.name}!`, color: "#fde047" }],
      onVictory,
      onDefeat
    };

    advanceTurn();
  }

  window.CombatSystem = { start };
})();
