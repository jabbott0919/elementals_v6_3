// combat.js — Elementals v7.0 Turn-Based Combat Engine (540x960 Portrait, Canonical 51-Enemy Roster, 1d20 Dual-Crit, Arenas, Primers & Wipe Rules)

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
    selectedAllyIdx: 0,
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

  function setHeroStance(hero, stance, revertMs = 0) {
    if (!hero) return;
    hero.stance = String(stance || "idle").toLowerCase();
    if (revertMs > 0) {
      setTimeout(() => {
        if ((hero.hp || 0) <= 0) {
          hero.stance = "ko";
        } else if (state.phase === "VICTORY") {
          hero.stance = "victory";
        } else if (hero.stance === String(stance).toLowerCase()) {
          hero.stance = "idle";
        }
        if (state.active) renderCombatScene();
      }, revertMs);
    }
  }

  function getElementMultiplier(atkElem, defElem) {
    if (!atkElem || !defElem || atkElem === "Physical" || atkElem === "Neutral") return 1.0;
    const row = ELEMENT_MATRIX[atkElem];
    if (row && row[defElem]) return row[defElem];
    return 1.0;
  }

  // Canonical arenas.csv lookup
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

  function hasStatus(unit, statusId) {
    return Boolean(unit && Array.isArray(unit.statuses) && unit.statuses.some(s => s.id === statusId));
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

  // Canonical 51-Enemy Visual & Moveset Roster (aligns enemy_b<1-5>_0<1-9>.png + boss_b<1-5>_100*.png with enemy_abilities.csv!)
  // Fixes the CSV desync where enemies.csv had older draft mob names in a scrambled order (e.g. Row 9 "Mire Gulper" vs enemy_b1_09.png "Emerald Stag").
  const CANONICAL_ENEMY_CATALOG = {
    ENEMY_B1_01: { name: "Sylvan Imp", element: "Wind", secondary: "Earth" },
    ENEMY_B1_02: { name: "Mossback Boar", element: "Earth", secondary: "None" },
    ENEMY_B1_03: { name: "Dewdrop Slime", element: "Water", secondary: "Ice" },
    ENEMY_B1_04: { name: "Canopy Stalker", element: "Wind", secondary: "Dark" },
    ENEMY_B1_05: { name: "Thornvine Creeper", element: "Earth", secondary: "Wind" },
    ENEMY_B1_06: { name: "Grove Wisps", element: "Holy", secondary: "Wind" },
    ENEMY_B1_07: { name: "Bramble Golem", element: "Earth", secondary: "None" },
    ENEMY_B1_08: { name: "Sunpetal Dryad", element: "Holy", secondary: "Earth" },
    ENEMY_B1_09: { name: "Emerald Stag", element: "Earth", secondary: "Holy" },
    BOSS_B1_100: { name: "Elder Thornbark", element: "Earth", secondary: "Wind" },

    ENEMY_B2_01: { name: "Quartz Skitterer", element: "Earth", secondary: "None" },
    ENEMY_B2_02: { name: "Frostbite Bat", element: "Ice", secondary: "Wind" },
    ENEMY_B2_03: { name: "Prism Jelly", element: "Water", secondary: "Holy" },
    ENEMY_B2_04: { name: "Cavern Lurker", element: "Dark", secondary: "Earth" },
    ENEMY_B2_05: { name: "Glacial Elemental", element: "Ice", secondary: "Water" },
    ENEMY_B2_06: { name: "Geode Basilisk", element: "Earth", secondary: "Void" },
    ENEMY_B2_07: { name: "Subzero Banshee", element: "Ice", secondary: "Dark" },
    ENEMY_B2_08: { name: "Diamond Golem", element: "Earth", secondary: "Holy" },
    ENEMY_B2_09: { name: "Astral Moth", element: "Holy", secondary: "Void" },
    BOSS_B2_100: { name: "Frostscale Wyrm", element: "Ice", secondary: "Water" },

    ENEMY_B3_01: { name: "Cinder Hound", element: "Fire", secondary: "None" },
    ENEMY_B3_02: { name: "Magma Slug", element: "Fire", secondary: "Earth" },
    ENEMY_B3_03: { name: "Pyre Imp", element: "Fire", secondary: "Dark" },
    ENEMY_B3_04: { name: "Obsidian Ravager", element: "Earth", secondary: "Fire" },
    ENEMY_B3_05: { name: "Sulfur Wraith", element: "Fire", secondary: "Void" },
    ENEMY_B3_06: { name: "Brimstone Drake", element: "Fire", secondary: "Wind" },
    ENEMY_B3_07: { name: "Charred Colossus", element: "Earth", secondary: "Fire" },
    ENEMY_B3_08: { name: "Ignis Phoenix", element: "Fire", secondary: "Holy" },
    ENEMY_B3_09: { name: "Isotope Fiend", element: "Radiation", secondary: "Fire" },
    BOSS_B3_100: { name: "Magma Core Colossus", element: "Fire", secondary: "Earth" },

    ENEMY_B4_01: { name: "Cloud Striker", element: "Wind", secondary: "Lightning" },
    ENEMY_B4_02: { name: "Volt Harpy", element: "Lightning", secondary: "Wind" },
    ENEMY_B4_03: { name: "Aether Elemental", element: "Holy", secondary: "Wind" },
    ENEMY_B4_04: { name: "Zephyr Knight", element: "Wind", secondary: "Holy" },
    ENEMY_B4_05: { name: "Storm Weaver", element: "Lightning", secondary: "Water" },
    ENEMY_B4_06: { name: "Thunder Roc", element: "Lightning", secondary: "Wind" },
    ENEMY_B4_07: { name: "Valkyrie Sentinel", element: "Holy", secondary: "Lightning" },
    ENEMY_B4_08: { name: "Stratos Leviathan", element: "Water", secondary: "Wind" },
    ENEMY_B4_09: { name: "Radiant Seraph", element: "Holy", secondary: "None" },
    BOSS_B4_100: { name: "Storm Sovereign Gryphon", element: "Lightning", secondary: "Wind" },

    ENEMY_B5_01: { name: "Rift Stalker", element: "Void", secondary: "Dark" },
    ENEMY_B5_02: { name: "Null Shade", element: "Dark", secondary: "Void" },
    ENEMY_B5_03: { name: "Abyssal Hound", element: "Void", secondary: "Dark" },
    ENEMY_B5_04: { name: "Chrono Wraith", element: "Void", secondary: "Radiation" },
    ENEMY_B5_05: { name: "Dread Knight", element: "Dark", secondary: "Void" },
    ENEMY_B5_06: { name: "Singularity Eye", element: "Void", secondary: "Radiation" },
    ENEMY_B5_07: { name: "Oblivion Weaver", element: "Dark", secondary: "Void" },
    ENEMY_B5_08: { name: "Chaos Behemoth", element: "Void", secondary: "Radiation" },
    ENEMY_B5_09: { name: "Eclipse Archon", element: "Dark", secondary: "Holy" },
    BOSS_B5_100_P1: { name: "Malakor, Sovereign of Void (Phase 1)", element: "Void", secondary: "Dark" },
    BOSS_B5_100_P2: { name: "Malakor, Ascendant Singularity (Phase 2)", element: "Void", secondary: "Radiation" },

    MIMIC_CHEST: { name: "The Gilded Mimic", element: "Dark", secondary: "Void" }
  };

  const MIMIC_ABILITIES = [
    {
      ability_id: "eab_mimic_a",
      entity_id: "MIMIC_CHEST",
      enemy_name: "The Gilded Mimic",
      slot_type: "Primary",
      ai_weight: 65,
      cooldown: 0,
      ability_name: "Gilded Jaw Snap",
      element: "Dark",
      target_type: "Single_Hero",
      hit_count: 1,
      scaling_stat: "STR",
      skill_mult: 1.35,
      accuracy_bonus: 10,
      status_id: "sts_void_hex",
      status_chance: 0.45,
      status_duration: 2,
      bonus_effect: "None"
    },
    {
      ability_id: "eab_mimic_b",
      entity_id: "MIMIC_CHEST",
      enemy_name: "The Gilded Mimic",
      slot_type: "Secondary",
      ai_weight: 35,
      cooldown: 2,
      ability_name: "Cursed Ruby Barrage",
      element: "Void",
      target_type: "All_Heroes",
      hit_count: 1,
      scaling_stat: "INT",
      skill_mult: 0.95,
      accuracy_bonus: 5,
      status_id: "sts_blind",
      status_chance: 0.40,
      status_duration: 2,
      bonus_effect: "None"
    }
  ];

  // Explicit cross-walk for legacy enemies.csv entity_ids where creature archetypes existed in a different row order
  const LEGACY_ENEMY_ID_MAP = {
    // Board 1
    mob_b1_bramble_imp: "ENEMY_B1_01",   // Sylvan Imp
    mob_b1_moss_slime: "ENEMY_B1_03",    // Dewdrop Slime
    mob_b1_thorn_wolf: "ENEMY_B1_04",    // Canopy Stalker
    mob_b1_vine_crawler: "ENEMY_B1_05",  // Thornvine Creeper
    mob_b1_fern_wisp: "ENEMY_B1_06",     // Grove Wisps
    mob_b1_spore_shroom: "ENEMY_B1_07",  // Bramble Golem
    mob_b1_brook_sprite: "ENEMY_B1_08",  // Sunpetal Dryad
    mob_b1_bark_beetle: "ENEMY_B1_09",   // Ironbark Stag -> Emerald Stag (enemy_b1_09.png!)
    mob_b1_bog_toad: "ENEMY_B1_02",      // Mossback Boar
    // Board 2
    mob_b2_quartz_crawler: "ENEMY_B2_01",// Quartz Skitterer
    mob_b2_prism_bat: "ENEMY_B2_02",     // Frostbite Bat
    mob_b2_lumina_slime: "ENEMY_B2_03",  // Prism Jelly
    mob_b2_shard_hound: "ENEMY_B2_04",   // Cavern Lurker
    mob_b2_deep_gnome: "ENEMY_B2_05",    // Glacial Elemental
    mob_b2_opal_serpent: "ENEMY_B2_06",  // Geode Basilisk
    mob_b2_echo_wraith: "ENEMY_B2_07",   // Subzero Banshee
    mob_b2_geode_golem: "ENEMY_B2_08",   // Diamond Golem
    mob_b2_spark_mite: "ENEMY_B2_09",    // Astral Moth
    // Board 3
    mob_b3_magma_hound: "ENEMY_B3_01",   // Cinder Hound
    mob_b3_sulfur_ooze: "ENEMY_B3_02",   // Magma Slug
    mob_b3_ember_imp: "ENEMY_B3_03",     // Pyre Imp
    mob_b3_slag_golem: "ENEMY_B3_04",    // Obsidian Ravager
    mob_b3_cinder_wraith: "ENEMY_B3_05", // Sulfur Wraith
    mob_b3_basalt_wyvern: "ENEMY_B3_06", // Brimstone Drake
    mob_b3_forge_knight: "ENEMY_B3_07",  // Charred Colossus
    mob_b3_smoke_stalker: "ENEMY_B3_08", // Ignis Phoenix
    mob_b3_lava_beetle: "ENEMY_B3_09",   // Isotope Fiend
    // Board 4
    mob_b4_gale_griffin: "ENEMY_B4_01",  // Cloud Striker
    mob_b4_volt_harpy: "ENEMY_B4_02",    // Volt Harpy
    mob_b4_cloud_elemental: "ENEMY_B4_03",// Aether Elemental
    mob_b4_storm_sentinel: "ENEMY_B4_04",// Zephyr Knight
    mob_b4_sun_acolyte: "ENEMY_B4_05",   // Storm Weaver
    mob_b4_arc_hawk: "ENEMY_B4_06",      // Thunder Roc
    mob_b4_marble_lion: "ENEMY_B4_07",   // Valkyrie Sentinel
    mob_b4_halo_serpent: "ENEMY_B4_08",  // Stratos Leviathan
    mob_b4_star_wisp: "ENEMY_B4_09",     // Radiant Seraph
    // Board 5
    mob_b5_void_stalker: "ENEMY_B5_01",  // Rift Stalker
    mob_b5_shadow_reaper: "ENEMY_B5_02", // Null Shade
    mob_b5_dread_hound: "ENEMY_B5_03",   // Abyssal Hound
    mob_b5_astral_horror: "ENEMY_B5_04", // Chrono Wraith
    mob_b5_abyssal_knight: "ENEMY_B5_05",// Dread Knight
    mob_b5_star_eater: "ENEMY_B5_06",    // Singularity Eye
    mob_b5_null_mage: "ENEMY_B5_07",     // Oblivion Weaver
    mob_b5_chaos_armor: "ENEMY_B5_08",   // Chaos Behemoth
    mob_b5_dusk_seraph: "ENEMY_B5_09"    // Eclipse Archon
  };

  function resolveCanonicalEnemyKey(rawEnemy, boardNum, isBoss, fallbackSlotIdx = 0, encType = "BATTLE") {
    if (encType === "MIMIC") {
      return "MIMIC_CHEST";
    }
    const eid = String((rawEnemy && (rawEnemy.entity_id || rawEnemy.enemy_id)) || "").trim();
    const upperEid = eid.toUpperCase();

    if (isBoss) {
      if (boardNum === 5) {
        return eid.toLowerCase().includes("_p2") ? "BOSS_B5_100_P2" : "BOSS_B5_100_P1";
      }
      return `BOSS_B${boardNum}_100`;
    }

    // 1. Direct canonical ID match (e.g. ENEMY_B1_09 or ENM_B1_09)
    if (CANONICAL_ENEMY_CATALOG[upperEid]) return upperEid;
    const enmMatch = upperEid.match(/^ENM_B(\d)_0(\d)$/);
    if (enmMatch) return `ENEMY_B${enmMatch[1]}_0${enmMatch[2]}`;

    // 2. Legacy enemies.csv entity_id explicit cross-walk
    if (LEGACY_ENEMY_ID_MAP[eid.toLowerCase()]) {
      return LEGACY_ENEMY_ID_MAP[eid.toLowerCase()];
    }

    // 3. Exact name match against canonical catalog / enemy_abilities.csv
    const rawNameLower = String((rawEnemy && rawEnemy.enemy_name) || "").trim().toLowerCase();
    const byName = Object.entries(CANONICAL_ENEMY_CATALOG).find(
      ([k, meta]) => k.startsWith(`ENEMY_B${boardNum}_`) && meta.name.toLowerCase() === rawNameLower
    );
    if (byName) return byName[0];

    // 4. Board row index fallback
    const boardMobs = (getTables().enemies || []).filter(
      e => Number(e.board_index) === Number(boardNum) && String(e.is_boss || "").toLowerCase() !== "true"
    );
    const catIdx = boardMobs.findIndex(e => String(e.entity_id || "").trim() === eid);
    const num = ((catIdx >= 0 ? catIdx : fallbackSlotIdx) % 9) + 1;
    return `ENEMY_B${boardNum}_${String(num).padStart(2, "0")}`;
  }

  function buildEnemySpriteCandidates(canonicalKey, rawEnemy, encType) {
    if (encType === "MIMIC" || canonicalKey === "MIMIC_CHEST") {
      // Dedicated Gilded Mimic / Mimic Event artwork — NEVER falls back to a random regular mob like Emerald Stag!
      return [
        "assets/npcs/npc_18_gilded_mimic.png",
        "assets/enemies/npc_18_gilded_mimic.png",
        "assets/enemies/enemy_mimic.png",
        "assets/enemies/mimic.png",
        "assets/events/haz_10.png",
        "assets/events/wild_13.png",
        "assets/tiles/tile_chest.png"
      ];
    }
    const lowerKey = String(canonicalKey).toLowerCase(); // e.g., enemy_b1_01 or boss_b1_100 or boss_b5_100_p1
    const rawId = String((rawEnemy && (rawEnemy.entity_id || rawEnemy.enemy_id)) || "").trim();
    const list = [];
    if (rawEnemy && rawEnemy.sprite_asset) {
      list.push(String(rawEnemy.sprite_asset).replace(/^\//, ""));
    }
    list.push(`assets/enemies/${lowerKey}.png`);
    if (rawId && rawId.toLowerCase() !== lowerKey) {
      list.push(`assets/enemies/${rawId}.png`);
    }
    return list;
  }

  function getAbilitiesForEnemy(rawEnemy, canonicalKey, encType = "BATTLE") {
    if (encType === "MIMIC" || canonicalKey === "MIMIC_CHEST") {
      return MIMIC_ABILITIES;
    }
    const allAbilities = getTables().enemy_abilities || [];
    if (allAbilities.length === 0) return [];

    let matches = allAbilities.filter(a => String(a.entity_id || a.enemy_id || "").trim().toUpperCase() === String(canonicalKey).toUpperCase());
    if (matches.length > 0) return matches;

    const eid = String((rawEnemy && (rawEnemy.entity_id || rawEnemy.enemy_id)) || "").trim();
    matches = allAbilities.filter(a => String(a.entity_id || a.enemy_id || "").trim() === eid);
    if (matches.length > 0) return matches;

    const ename = String((rawEnemy && rawEnemy.enemy_name) || "").trim().toLowerCase();
    return allAbilities.filter(a => String(a.enemy_name || "").trim().toLowerCase() === ename);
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
        // 1 to 3 board enemies for regular encounters
        const rollCount = Math.floor(Math.random() * 3) + 1;
        for (let i = 0; i < rollCount; i++) {
          const pick = pool[Math.floor(Math.random() * pool.length)];
          if (pick) chosen.push(pick);
        }
      }
    }

    if (chosen.length === 0) {
      chosen = [{
        entity_id: isBoss ? `boss_b${boardNum}_100` : `enemy_b${boardNum}_01`,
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
    // enemy_scaling.csv SCALE_01..04 (canonical curve without arbitrary Boss HP double-inflation; Elite miniboss gets 1.25x)
    const hpMult = 1 + 0.14 * lvDelta + 0.008 * lvDelta * lvDelta;
    const atkMult = 1 + 0.11 * lvDelta + 0.004 * lvDelta * lvDelta;
    const defMult = 1 + 0.10 * lvDelta;
    const typeBoost = isBoss ? 1.0 : (isElite ? 1.25 : 1.0);

    return chosen.map((raw, idx) => {
      const rawHp = Number(raw.hp_base || raw.base_hp || 40);
      const rawStr = Number(raw.str || raw.base_atk || 10);
      const rawInt = Number(raw.int || raw.base_atk || rawStr);
      const rawPdef = Number(raw.p_def || raw.base_def || 6);
      const rawMdef = Number(raw.m_def || raw.base_mres || rawPdef);
      const rawSpd = Number(raw.spd || raw.base_spd || 9);

      const maxHp = Math.max(20, Math.round(rawHp * hpMult * typeBoost));
      const atk = Math.max(5, Math.round(rawStr * atkMult * typeBoost));
      const matk = Math.max(5, Math.round(rawInt * atkMult * typeBoost));
      const def = Math.max(2, Math.round(rawPdef * defMult));
      const mres = Math.max(2, Math.round(rawMdef * defMult));
      const spd = Math.max(4, Math.round(rawSpd + lvDelta * 1.5));
      const eva = Math.min(35, Number(raw.eva || 6)); // SCALE_04 35% EVA cap

      const canonicalKey = resolveCanonicalEnemyKey(raw, boardNum, isBoss, idx, encType);
      const abilities = getAbilitiesForEnemy(raw, canonicalKey, encType);
      const catalogMeta = CANONICAL_ENEMY_CATALOG[canonicalKey] || null;
      const abilityEnemyName = abilities.length > 0 && abilities[0].enemy_name ? abilities[0].enemy_name : null;

      // Authoritative name & elements synchronized with sprite & moveset!
      const baseName = encType === "MIMIC"
        ? "Treasure Mimic"
        : ((catalogMeta && catalogMeta.name) || abilityEnemyName || raw.enemy_name || "Foe");
      const primaryElem = encType === "MIMIC"
        ? "Dark"
        : ((catalogMeta && catalogMeta.element) || raw.element_primary || raw.primary_element || "Neutral");
      const secondaryElem = encType === "MIMIC"
        ? "Void"
        : ((catalogMeta && catalogMeta.secondary) || raw.element_secondary || raw.secondary_element || "None");

      const spriteCandidates = buildEnemySpriteCandidates(canonicalKey, raw, encType);

      return {
        uid: `enm_${idx}_${Date.now()}`,
        side: "ENEMY",
        entity_id: canonicalKey.toLowerCase(),
        canonical_key: canonicalKey,
        enemy_id: canonicalKey,
        name: chosen.length > 1 ? `${baseName} ${String.fromCharCode(65 + idx)}` : baseName,
        level: enemyLv,
        isBoss,
        element: primaryElem,
        secondaryElement: secondaryElem,
        hp: maxHp,
        maxHp,
        atk,
        matk,
        def,
        mres,
        spd,
        eva,
        acc: Number(raw.acc || 8),
        shieldHp: 0,
        xp_reward: Number(raw.xp_reward || raw.base_xp || 20),
        gold_reward: Number(raw.ruby_drop || raw.base_rubies || 15),
        loot_table_id: isBoss ? `DROP_B${boardNum}_BOSS` : (encType === "MIMIC" ? "DROP_MIMIC" : (isElite ? "DROP_ELITE" : `DROP_B${boardNum}_MOB`)),
        sprite: spriteCandidates[0],
        spriteCandidates,
        abilities,
        cooldowns: {},
        primer: null,
        statuses: []
      };
    });
  }

  function findLowestHpAliveAllyIndex() {
    const sd = getSave();
    const party = (sd && sd.party) || [];
    let bestIdx = 0;
    let bestRatio = 2;
    party.forEach((h, idx) => {
      if ((h.hp || 0) > 0) {
        const r = h.hp / Math.max(1, h.maxHp || 1);
        if (r < bestRatio) {
          bestRatio = r;
          bestIdx = idx;
        }
      }
    });
    return bestIdx;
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
    state.selectedAllyIdx = findLowestHpAliveAllyIndex();

    const mods = sd.pendingModifiers || {};
    const shieldPct = mods.shieldEncounters > 0 ? Number(mods.shieldPct || 0) : 0;

    // Reset transient combat statuses & apply any pending Event Deck startStatuses / shields
    const hasStartStatuses = mods.startStatusEncounters > 0 && Array.isArray(mods.startStatuses) && mods.startStatuses.length > 0;
    (sd.party || []).forEach(h => {
      h.side = "HERO";
      h.statuses = [];
      h.stance = (h.hp || 0) <= 0 ? "ko" : "idle";
      h.shieldHp = (h.hp || 0) > 0 && shieldPct > 0 ? Math.round((h.maxHp || 100) * shieldPct) : 0;
      if ((h.hp || 0) > 0 && hasStartStatuses) {
        mods.startStatuses.forEach(st => {
          h.statuses.push({ id: st.id, name: st.name || st.id, turns: Number(st.turns || 1), casterAtk: 16 });
        });
      }
    });
    if (mods.startStatusEncounters > 0) {
      mods.startStatusEncounters--;
      if (mods.startStatusEncounters <= 0) mods.startStatuses = [];
    }

    if (mods.autoPrimeEnemiesNext) {
      const elems = ["Fire", "Water", "Earth", "Wind", "Lightning", "Holy", "Dark", "Void"];
      state.enemies.forEach(e => { e.primer = elems[Math.floor(Math.random() * elems.length)]; });
      mods.autoPrimeEnemiesNext = false;
    }

    const logBox = document.getElementById("combat-log");
    if (logBox) logBox.innerHTML = "";

    buildTurnQueue(Boolean(opts.ambush));
    renderCombatScene();
    logCombat(`Round ${state.round} begins!${opts.ambush ? " (AMBUSH!)" : ""}`);
    advanceTurn();
  }

  function decrementPendingEncounterModifiers() {
    const sd = getSave();
    const mods = sd && sd.pendingModifiers;
    if (!mods) return;
    const keys = [
      "shieldEncounters", "magicEncounters", "fireHolyEncounters",
      "waterWindEncounters", "frontlineEncounters", "lambchopEncounters",
      "synergyEncounters", "accEvaEncounters", "spdEncounters",
      "mpCostEncounters", "pdefEncounters", "healRecvEncounters",
      "atkIntEncounters", "critDmgEncounters", "recklessEncounters",
      "voidDarkRadEncounters"
    ];
    keys.forEach(k => {
      if (Number(mods[k] || 0) > 0) mods[k]--;
    });
    mods.autoReviveNextBattle = false;
  }

  // combat_and_limit_breaks.csv CMB_07: SPD + 1d6_Tiebreaker (respects Chill -20% SPD & Slow -30% SPD)
  function getEffectiveSpeed(unit, isHero, mods) {
    let spd = Number(unit.spd || 10);
    if (isHero && mods && mods.spdEncounters > 0) {
      spd += Number(mods.spdMod || 0);
    }
    if (hasStatus(unit, "sts_slow")) spd *= 0.70;
    if (hasStatus(unit, "sts_chill")) spd *= 0.80;
    return Math.max(1, Math.round(spd));
  }

  function buildTurnQueue(enemyAmbushFirst = false) {
    const sd = getSave();
    const queue = [];
    const mods = (sd && sd.pendingModifiers) || {};
    const scramble = Boolean(mods.randomizeTurnOrderNext);
    if (mods.randomizeTurnOrderNext) mods.randomizeTurnOrderNext = false;

    const heroFirst = mods.firstTurnBattles > 0 && !enemyAmbushFirst && !scramble;
    if (mods.firstTurnBattles > 0) mods.firstTurnBattles--;

    (sd.party || []).forEach((h, idx) => {
      if ((h.hp || 0) > 0) {
        const tie = scramble ? Math.floor(Math.random() * 50) : (Math.floor(Math.random() * 6) + 1);
        const init = (heroFirst ? 500 : 0) + getEffectiveSpeed(h, true, mods) + tie;
        queue.push({ side: "HERO", index: idx, spd: init, id: h.id });
      }
    });
    state.enemies.forEach((e, idx) => {
      if (e.hp > 0) {
        const tie = scramble ? Math.floor(Math.random() * 50) : (Math.floor(Math.random() * 6) + 1);
        const init = (enemyAmbushFirst ? 500 : 0) + getEffectiveSpeed(e, false, mods) + tie;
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

  // status_effects.csv start-of-turn HoT (sts_radiant_regen: +10% Max HP & +5% Max MP)
  function processStartOfTurnEffects(unit) {
    if (!unit || unit.hp <= 0 || !Array.isArray(unit.statuses)) return;
    if (hasStatus(unit, "sts_radiant_regen")) {
      const hpGain = Math.max(1, Math.round((unit.maxHp || 100) * 0.10));
      unit.hp = Math.min(unit.maxHp, unit.hp + hpGain);
      if (typeof unit.maxMp === "number") {
        const mpGain = Math.max(1, Math.round((unit.maxMp || 40) * 0.05));
        unit.mp = Math.min(unit.maxMp, (unit.mp || 0) + mpGain);
      }
      logCombat(`✨ ${unit.name} regenerates +${hpGain} HP from Radiant Regen!`);
    }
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
        if (unit.side === "HERO" && unit.hp <= 0) unit.stance = "ko";
        logCombat(`${unit.name} suffers ${dot} ${st.name} DoT!`);
      } else if (st.id === "sts_void_hex" && typeof unit.maxMp === "number") {
        const drain = Math.max(1, Math.round(unit.maxMp * 0.05));
        unit.mp = Math.max(0, (unit.mp || 0) - drain);
      }
      st.turns--;
      if (st.turns <= 0) {
        if (st.id === "sts_stone_guard") unit.shieldHp = 0;
        unit.statuses.splice(i, 1);
      }
    }
  }

  function applyStatus(unit, statusId, duration = 2, casterAtk = 18) {
    if (!unit || !statusId || statusId === "none") return;
    if (!Array.isArray(unit.statuses)) unit.statuses = [];
    const meta = (getTables().status_effects || []).find(s => s.status_id === statusId);
    const isNegative = meta ? String(meta.category || "").toLowerCase().includes("negative") : !["sts_stone_guard", "sts_null_ward", "sts_empower", "sts_radiant_regen"].includes(statusId);

    // Null Ward blocks 1 incoming negative status effect and consumes itself
    if (isNegative) {
      const wardIdx = unit.statuses.findIndex(s => s.id === "sts_null_ward");
      if (wardIdx >= 0) {
        unit.statuses.splice(wardIdx, 1);
        logCombat(`🛡️ ${unit.name}'s Null Ward blocked ${meta ? meta.status_name : statusId}!`);
        return;
      }
    }

    const sd = getSave();
    if (statusId === "sts_freeze" && sd && sd.pendingModifiers && sd.pendingModifiers.waterWindEncounters > 0) {
      duration += Number(sd.pendingModifiers.freezeExtendRounds || 0);
    }
    if (statusId === "sts_stone_guard") {
      unit.shieldHp = Math.max(unit.shieldHp || 0, Math.round((unit.maxHp || 100) * 0.25));
    }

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
          hero.stance = "idle";
          processStartOfTurnEffects(hero);
          if (hasStatus(hero, "sts_stun")) {
            logCombat(`${hero.name} is Stunned and loses their turn!`);
            processEndOfTurnDoTs(hero);
            state.turnIndex++;
            continue;
          }
          if (hasStatus(hero, "sts_paralyze") && Math.random() < 0.35) {
            logCombat(`⚡ ${hero.name} is Paralyzed and cannot move!`);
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
          processStartOfTurnEffects(enemy);
          if (hasStatus(enemy, "sts_stun")) {
            logCombat(`${enemy.name} is Stunned and loses its turn!`);
            processEndOfTurnDoTs(enemy);
            state.turnIndex++;
            continue;
          }
          if (hasStatus(enemy, "sts_paralyze") && Math.random() < 0.35) {
            logCombat(`⚡ ${enemy.name} is Paralyzed and skips its action!`);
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

  function ensureValidAllyTarget(allowKo = false) {
    const sd = getSave();
    const party = (sd && sd.party) || [];
    const cur = party[state.selectedAllyIdx];
    if (cur && (allowKo || (cur.hp || 0) > 0)) return cur;
    const idx = findLowestHpAliveAllyIndex();
    state.selectedAllyIdx = idx;
    return party[idx] || party[0];
  }

  // Canonical 1d20 Dual-Crit & CMB_01/CMB_02/CMB_05/CMB_06 Damage Formula + Status & Event Modifiers
  function calculateDamage({
    mult = 1.0,
    atkStat,
    defStat,
    atkElem,
    defElem,
    attackerUnit = null,
    targetUnit,
    isMagical = false,
    isSkill = false,
    synergyRole = "None",
    accBonus = 0,
    attackerAcc = 2
  }) {
    const sd = getSave();
    const mods = (sd && sd.pendingModifiers) || {};
    const attackerIsHero = attackerUnit && attackerUnit.side === "HERO";
    const targetIsHero = targetUnit && targetUnit.side === "HERO";

    let d20 = roll1d20();
    if (mods.forcedNat20NextAttack && attackerIsHero && !targetIsHero) {
      d20 = 20;
      mods.forcedNat20NextAttack = false;
    }

    let critMult = 1.0;
    let label = "";

    // CRT_01 & CRT_02: Natural 1 = 1.5x Normal Crit; Natural 20 = 2.0x Super Crit; both bypass EVA
    if (d20 === 20) {
      critMult = 2.0;
      label = "NAT 20 SUPER CRIT!";
    } else if (d20 === 1) {
      critMult = 1.5;
      label = "NAT 1 CRIT!";
    } else {
      let targetEva = hasStatus(targetUnit, "sts_stun") ? 0 : Number((targetUnit && targetUnit.eva) || 6);
      if (hasStatus(targetUnit, "sts_chill")) targetEva = Math.max(0, targetEva - 10);
      if (hasStatus(targetUnit, "sts_paralyze")) targetEva = Math.max(0, targetEva - 15);
      if (targetIsHero && mods.accEvaEncounters > 0) {
        targetEva = Math.max(0, targetEva + Number(mods.accEvaModPct || 0));
      }

      let effAcc = attackerAcc + accBonus;
      if (hasStatus(attackerUnit, "sts_blind")) effAcc = Math.round(effAcc * 0.75) - 5;
      if (attackerIsHero && mods.accEvaEncounters > 0) {
        effAcc += Number(mods.accEvaModPct || 0);
      }

      if ((d20 + effAcc) < targetEva) {
        return { dmg: 0, d20, isCrit: false, label: `EVADED! (${d20})` };
      }
    }

    if ((d20 === 1 || d20 === 20) && attackerIsHero) {
      if (mods.critDmgEncounters > 0) critMult += Number(mods.critDmgBonusPct || 0) / 100;
      if (attackerUnit.id === "lambchop" && mods.lambchopEncounters > 0) {
        critMult += Number(mods.lambchopCritDmgPct || 0);
      }
    }

    // Status modifiers on offensive & defensive stats (Empower, Stone Guard, Null Ward, Void Hex)
    let effAtk = Number(atkStat || 14);
    if (hasStatus(attackerUnit, "sts_empower")) {
      effAtk *= 1.20;
      if (isSkill) mult *= 1.10;
    }
    if (attackerIsHero) {
      if (mods.atkIntEncounters > 0) effAtk *= (1 + Number(mods.atkIntModPct || 0) / 100);
      if (isMagical && mods.magicEncounters > 0) effAtk *= (1 + Number(mods.magicPowerPct || 0));
    }

    let effDef = Number(defStat || 8);
    if (hasStatus(targetUnit, "sts_void_hex")) effDef *= 0.75;
    if (!isMagical && hasStatus(targetUnit, "sts_stone_guard")) effDef *= 1.20;
    if (isMagical && hasStatus(targetUnit, "sts_null_ward")) effDef *= 1.25;
    if (targetIsHero) {
      if (!isMagical && mods.pdefEncounters > 0) effDef *= (1 + Number(mods.pdefModPct || 0) / 100);
      if (mods.frontlineEncounters > 0 && (targetUnit.id === "beefstew" || targetUnit.id === "mal")) {
        effDef *= (1 + Number(mods.frontlineDefPct || 0));
      }
    }

    const elemMult = getElementMultiplier(atkElem, defElem);
    const fieldMult = getArenaFieldMultiplier(state.arena, atkElem);
    const resPct = getUnitElementalResistance(targetUnit, atkElem);
    const freezeMult = (isMagical && hasStatus(targetUnit, "sts_freeze")) ? 1.10 : 1.0;

    let eventElemMult = 1.0;
    if (attackerIsHero && atkElem) {
      if (mods.fireHolyEncounters > 0 && ["Fire", "Holy", "Radiation"].includes(atkElem)) {
        eventElemMult += Number(mods.fireHolyBonusPct || 0);
      }
      if (mods.waterWindEncounters > 0 && ["Water", "Wind", "Ice"].includes(atkElem)) {
        eventElemMult += Number(mods.waterWindBonusPct || 0);
      }
      if (attackerUnit.id === "lambchop" && mods.lambchopEncounters > 0 && ["Dark", "Void"].includes(atkElem)) {
        eventElemMult += Number(mods.lambchopBonusPct || 0);
      }
      if (mods.voidDarkRadEncounters > 0 && ["Void", "Dark", "Radiation"].includes(atkElem)) {
        eventElemMult += Number(mods.voidDarkRadBonusPct || 0) / 100;
      }
      if (mods.recklessEncounters > 0) {
        eventElemMult += Number(mods.dmgDealtModPct || 0) / 100;
      }
    }
    if (targetIsHero && mods.recklessEncounters > 0) {
      eventElemMult *= (1 + Number(mods.dmgTakenModPct || 0) / 100);
    }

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
        if (attackerIsHero && mods.synergyEncounters > 0) {
          primerBonus += Number(mods.synergyBonusPct || 0);
        }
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

    const raw = Math.max(1, (effAtk * mult) - (effDef * 0.5));
    const dmg = Math.max(1, Math.round(raw * elemMult * fieldMult * freezeMult * eventElemMult * (1 - resPct) * critMult * primerBonus));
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

  function absorbWithShield(unit, incomingDmg) {
    let rem = incomingDmg;
    if (unit && (unit.shieldHp || 0) > 0 && rem > 0) {
      const absorbed = Math.min(unit.shieldHp, rem);
      unit.shieldHp -= absorbed;
      rem -= absorbed;
      if (unit.shieldHp <= 0 && Array.isArray(unit.statuses)) {
        unit.statuses = unit.statuses.filter(s => s.id !== "sts_stone_guard");
      }
    }
    return rem;
  }

  function applyDamageToEnemy(enemy, result, casterAtk = 18) {
    const netDmg = absorbWithShield(enemy, result.dmg);
    enemy.hp = Math.max(0, enemy.hp - netDmg);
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

    // Board 5 Malakor Phase 2 transition at 50% HP using canonical boss_b5_malakor_p2 row & boss_b5_100_p2.png sprite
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
      enemy.canonical_key = "BOSS_B5_100_P2";
      enemy.name = p2Row ? p2Row.enemy_name : "Malakor, Ascendant Singularity (Phase 2)";
      enemy.maxHp = p2Row ? Math.round(Number(p2Row.hp_base) * hpMult) : Math.round(enemy.maxHp * 1.35);
      enemy.hp = enemy.maxHp;
      enemy.atk = p2Row ? Math.round(Number(p2Row.str) * atkMult) : Math.round(enemy.atk * 1.2);
      enemy.matk = p2Row ? Math.round(Number(p2Row.int) * atkMult) : Math.round(enemy.matk * 1.2);
      enemy.spriteCandidates = ["assets/enemies/boss_b5_100_p2.png", "assets/enemies/boss_b5_malakor_p2.png"];
      enemy.sprite = enemy.spriteCandidates[0];
      enemy.abilities = getAbilitiesForEnemy(enemy, "BOSS_B5_100_P2");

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

  function heroExecuteBasicAttack(hero, isAccurate = false) {
    const target = ensureValidTarget();
    if (!target) return;

    setHeroStance(hero, "attack", 620);

    const elem = hero.primary_element || "Fire";
    const res = calculateDamage({
      mult: isAccurate ? 0.5 : 1.0,
      atkStat: Number(hero.atk || 18),
      defStat: Number(target.def || 8),
      atkElem: elem,
      defElem: target.element,
      attackerUnit: hero,
      targetUnit: target,
      isMagical: false,
      isSkill: false,
      synergyRole: "None",
      accBonus: isAccurate ? 50 : 0,
      attackerAcc: Number(hero.acc || 2)
    });

    const baseLb = isAccurate ? 10 : 15;
    addLimitGauge(hero, baseLb + (res.isCrit ? 20 : 0) + (res.primerTriggered ? 5 : 0));
    if (hero.id === "lambchop" && res.dmg > 0) {
      hero.mp = Math.min(hero.maxMp, (hero.mp || 0) + Math.max(1, Math.round(hero.maxMp * 0.04)));
    }

    applyDamageToEnemy(target, res, hero.atk);
    const atkVerb = isAccurate ? "strikes precisely at" : "attacks";
    logCombat(`${hero.name} ${atkVerb} ${target.name} for ${res.dmg} dmg! ${res.label} ${res.primerTriggered || ""}`);
    renderCombatScene();
    setTimeout(() => nextActor(hero), 650);
  }

  function normalizeSpell(s) {
    const sd = getSave();
    const mods = (sd && sd.pendingModifiers) || {};
    let cost = Number(s.mp_cost ?? 0);
    if (cost > 0 && mods.mpCostEncounters > 0) {
      cost = Math.max(1, Math.round(cost * (1 + Number(mods.mpCostModPct || 0) / 100)));
    }
    return {
      id: s.ability_id || s.spell_id || "SPL_CUSTOM",
      actionType: s.action_type || "Spell",
      name: s.ability_name || s.spell_name || "Elemental Strike",
      element: s.element || "Fire",
      mpCost: cost,
      targetType: String(s.target_type || "Single_Enemy"),
      hitCount: Math.max(1, Number(s.hit_count || 1)),
      scalingStat: String(s.scaling_stat || "INT").toUpperCase(),
      mult: Number(s.skill_mult ?? s.base_power_mult ?? 1.4),
      accBonus: Number(s.accuracy_bonus || 0),
      synergyRole: s.synergy_role || "None",
      statusId: (s.status_id && s.status_id !== "none") ? s.status_id : null,
      statusChance: Number(s.status_chance ?? 0.8),
      statusDuration: Number(s.status_duration || 2),
      stanceAnim: String(s.stance_anim || "Cast").toLowerCase() === "attack" ? "attack" : "cast"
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

    setHeroStance(hero, sp.stanceAnim, 680);

    const sd = getSave();
    const mods = (sd && sd.pendingModifiers) || {};
    const healMod = mods.healRecvEncounters > 0 ? Math.max(0.2, 1 + Number(mods.healRecvModPct || 0) / 100) : 1.0;
    const wisMult = mods.magicEncounters > 0 ? (1 + Number(mods.magicPowerPct || 0)) : 1.0;

    const tType = sp.targetType.toUpperCase();
    const isMagical = sp.scalingStat === "INT" || sp.scalingStat === "WIS";
    const offStat = sp.scalingStat === "ATK"
      ? Number(hero.atk || 18)
      : (sp.scalingStat === "WIS" ? Math.round(Number(hero.wis || 14) * wisMult) : Number(hero.matk || 18));

    if (tType.includes("ALLY") || tType.includes("ALLIES") || tType === "SELF") {
      const targets = tType === "SELF"
        ? [hero]
        : (tType === "SINGLE_ALLY" ? [ensureValidAllyTarget(false)] : (sd.party || []));
      const healAmt = sp.mult > 0 ? Math.max(10, Math.round(offStat * sp.mult * healMod)) : 0;

      targets.filter(Boolean).forEach(ally => {
        if (sp.id === "spl_lmb_drk_04" && ally.hp <= 0) {
          ally.hp = Math.max(1, Math.round(ally.maxHp * 0.35));
          ally.stance = "idle";
        }
        if (ally.hp > 0) {
          if (healAmt > 0) {
            ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
            const card = document.querySelector(`.hero-slot[data-hero-id="${ally.id}"]`);
            spawnPopup(card, `+${healAmt}`, "#4ade80");
          }
          if (sp.id === "spl_lmb_drk_03" && Array.isArray(ally.statuses)) {
            // Eclipse Purgation cleanses negative statuses
            ally.statuses = ally.statuses.filter(st => ["sts_stone_guard", "sts_null_ward", "sts_empower", "sts_radiant_regen"].includes(st.id));
          }
          if (sp.statusId) applyStatus(ally, sp.statusId, sp.statusDuration, hero.atk);
        }
      });
      addLimitGauge(hero, totalLbGain);
      const targetDesc = tType === "SINGLE_ALLY" && targets[0] ? ` on ${targets[0].name}` : "";
      logCombat(`${hero.name} casts ${sp.name}${targetDesc}!${healAmt > 0 ? ` Restores ${healAmt} HP!` : ""}`);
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
              attackerUnit: hero,
              targetUnit: enm,
              isMagical,
              isSkill: true,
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
      if (sp.id === "spl_lmb_vod_03") {
        (sd.party || []).forEach(a => addLimitGauge(a, 10));
      }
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
            defStat: isMagical
              ? Number(target.mres || 8) * (sp.id === "spl_mal_rad_01" ? 0.70 : (sp.id === "spl_lmb_vod_04" ? 0.75 : 1.0))
              : Number(target.def || 8),
            atkElem: sp.element,
            defElem: target.element,
            attackerUnit: hero,
            targetUnit: target,
            isMagical,
            isSkill: true,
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
        if (sp.id === "spl_lmb_vod_01" && totalDmg > 0) {
          const lowest = (sd.party || [])[findLowestHpAliveAllyIndex()];
          if (lowest && lowest.hp > 0) lowest.hp = Math.min(lowest.maxHp, lowest.hp + Math.round(totalDmg * 0.5));
        }
        if (sp.id === "spl_lmb_vod_02" && totalDmg > 0) {
          hero.mp = Math.min(hero.maxMp, (hero.mp || 0) + 12);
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

    setHeroStance(hero, "attack", 820);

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
        attackerUnit: hero,
        targetUnit: enm,
        isMagical: true,
        isSkill: true,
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

    setHeroStance(hero, "cast", 560);

    const meta = (getTables().consumables || []).find(c => (c.item_id || c.id) === itemId) || {};
    const name = meta.item_name || meta.name || itemId;

    bag[itemId] = Math.max(0, bag[itemId] - 1);
    if (bag[itemId] === 0) delete bag[itemId];

    const ally = ensureValidAllyTarget(false) || hero;

    if (itemId === "itm_hp_01") {
      ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * 0.35));
    } else if (itemId === "itm_hp_02") {
      ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * 0.70));
    } else if (itemId === "itm_hp_03") {
      ally.hp = ally.maxHp;
    } else if (itemId === "itm_mp_01") {
      ally.mp = Math.min(ally.maxMp, ally.mp + Math.round(ally.maxMp * 0.35));
    } else if (itemId === "itm_mp_02") {
      ally.mp = Math.min(ally.maxMp, ally.mp + Math.round(ally.maxMp * 0.70));
    } else if (itemId === "itm_hybrid_01") {
      ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * 0.50));
      ally.mp = Math.min(ally.maxMp, ally.mp + Math.round(ally.maxMp * 0.50));
    } else if (itemId === "itm_revive_01") {
      const koAlly = (sd.party || []).find(a => a.hp <= 0) || ally;
      koAlly.hp = Math.max(1, Math.round(koAlly.maxHp * 0.50));
      koAlly.mp = Math.max(koAlly.mp, Math.round(koAlly.maxMp * 0.25));
      koAlly.stance = "idle";
    } else if (itemId === "itm_revive_02") {
      (sd.party || []).forEach(a => {
        a.hp = a.maxHp;
        a.mp = a.maxMp;
        a.stance = "idle";
      });
    } else if (itemId === "itm_cure_01") {
      ally.statuses = [];
    } else if (itemId === "itm_cure_02") {
      (sd.party || []).forEach(a => { a.statuses = []; });
    } else if (itemId === "itm_buff_01") {
      applyStatus(ally, "sts_empower", 3, hero.atk);
    } else if (itemId === "itm_buff_02") {
      applyStatus(ally, "sts_stone_guard", 3, hero.atk);
      applyStatus(ally, "sts_null_ward", 3, hero.atk);
    } else if (itemId === "itm_tact_01") {
      addLimitGauge(ally, 150);
    } else if (itemId === "itm_tact_02") {
      const target = ensureValidTarget();
      if (target) {
        target.primer = hero.primary_element || "Fire";
        logCombat(`💎 ${hero.name} primes ${target.name} with [${target.primer}]!`);
      }
    } else if (itemId === "itm_tact_04") {
      if (sd && sd.pendingModifiers) sd.pendingModifiers.forcedNat20NextAttack = true;
      logCombat(`⏳ Chronos Hourglass! Next hero attack is a guaranteed Natural 20!`);
    } else if (itemId === "itm_tact_03" && state.type !== "BOSS") {
      state.active = false;
      decrementPendingEncounterModifiers();
      window.showToast("💨 Shadow Smoke Bomb! 100% Escape!");
      if (typeof window.setScreen === "function") window.setScreen("BOARD");
      if (typeof state.onDefeat === "function") state.onDefeat();
      return;
    } else {
      ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * 0.35));
    }

    logCombat(`${hero.name} uses ${name} on ${ally.name}!`);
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

    Object.keys(enemy.cooldowns || {}).forEach(k => {
      if (enemy.cooldowns[k] > 0) enemy.cooldowns[k]--;
    });

    const silenced = hasStatus(enemy, "sts_silence");
    const readyAbilities = silenced ? [] : (enemy.abilities || []).filter(a =>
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
      const recipients = targetType === "Self" ? [enemy] : state.enemies.filter(e => e.hp > 0);
      recipients.forEach(rec => {
        if (chosenAbility && String(chosenAbility.bonus_effect || "").toLowerCase().includes("restores")) {
          rec.hp = Math.min(rec.maxHp, rec.hp + Math.round(rec.maxHp * 0.12));
        }
        if (chosenAbility && chosenAbility.status_id && chosenAbility.status_id !== "none") {
          applyStatus(rec, chosenAbility.status_id, Number(chosenAbility.status_duration || 2), enemy.atk);
        }
      });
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
          attackerUnit: enemy,
          targetUnit: target,
          isMagical,
          isSkill: Boolean(chosenAbility),
          synergyRole: "None",
          accBonus: Number((chosenAbility && chosenAbility.accuracy_bonus) || 0),
          attackerAcc: Number(enemy.acc || 8)
        });
        totalDmg += res.dmg;
        const net = absorbWithShield(target, res.dmg);
        target.hp = Math.max(0, (target.hp || 0) - net);
        addLimitGauge(target, res.isCrit ? 20 : 10);
      }

      if (target.hp <= 0) {
        const mods = (sd && sd.pendingModifiers) || {};
        if (mods.autoReviveNextBattle) {
          mods.autoReviveNextBattle = false;
          target.hp = Math.max(1, Math.round(target.maxHp * 0.50));
          target.stance = "idle";
          logCombat(`🔥 Phoenix Spark revives ${target.name} at 50% HP!`);
        } else {
          target.stance = "ko";
        }
      } else if (totalDmg > 0) {
        setHeroStance(target, "hurt", 520);
      }

      if (totalDmg > 0 && target.hp > 0 && chosenAbility && chosenAbility.status_id && chosenAbility.status_id !== "none") {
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
    decrementPendingEncounterModifiers();

    // WIPE_01 (Single-Hero KO): Fallen heroes revive at 1 HP after victory with full XP earned
    if (sd && Array.isArray(sd.party)) {
      sd.party.forEach(h => {
        if ((h.hp || 0) <= 0) h.hp = 1;
        h.statuses = [];
        h.shieldHp = 0;
        h.stance = "victory";
      });
    }
    renderCombatScene();

    const totalXp = state.enemies.reduce((sum, e) => sum + Number(e.xp_reward || 20), 0);
    const totalGold = state.enemies.reduce((sum, e) => sum + Number(e.gold_reward || 15), 0);

    const primaryLootTable = state.enemies[0] ? state.enemies[0].loot_table_id : `DROP_B${state.boardIndex}_MOB`;
    const finishAndExit = () => {
      if (sd && Array.isArray(sd.party)) {
        sd.party.forEach(h => { h.stance = "idle"; });
      }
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

  function handleDefeat() {
    state.active = false;
    state.phase = "DEFEAT";
    const sd = getSave();
    decrementPendingEncounterModifiers();

    if (sd) {
      sd.tileIndex = 1;
      (sd.party || []).forEach(h => {
        h.hp = Number(h.maxHp || 100);
        h.mp = Number(h.maxMp || 50);
        h.statuses = [];
        h.shieldHp = 0;
        h.stance = "idle";
      });
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    }

    window.showToast("💀 Party wiped! Retreated to Tile 1 at 100% HP & MP (all Rubies & gear retained).");
    if (typeof window.setScreen === "function") window.setScreen("BOARD");
    if (typeof state.onDefeat === "function") state.onDefeat();
  }

  function showHeroActionMenu(hero) {
    const turnBanner = document.getElementById("combat-turn-banner");
    const sd = getSave();
    const allyTarget = (sd && sd.party && sd.party[state.selectedAllyIdx]) || hero;
    if (turnBanner) {
      turnBanner.textContent = `Round ${state.round} • ${hero.name}'s Turn (Ally Target: ${allyTarget.name})`;
    }

    const dock = document.getElementById("combat-commands");
    if (!dock) return;

    const lb = Number(hero.lb || 0);
    const lbTierLabel = lb >= 300 ? "HYPER LB (300)" : (lb >= 200 ? "SUPER LB (200)" : `LIMIT BREAK (${lb}/100)`);
    const silenced = hasStatus(hero, "sts_silence");

    dock.innerHTML = `
      <button type="button" id="btn-combat-attack" class="cmd-btn atk">⚔️ ATTACK</button>
      <button type="button" id="btn-combat-skills" class="cmd-btn skill" ${silenced ? "disabled" : ""}>✨ SKILLS</button>
      <button type="button" id="btn-combat-items" class="cmd-btn item">🧪 ITEMS</button>
      <button type="button" id="btn-combat-lb" class="cmd-btn limit" ${lb < 100 ? "disabled" : ""}>⚡ ${lbTierLabel}</button>
    `;

    // Attack opens Regular Attack (100% DMG, +15 LB) vs Accurate Attack (50% DMG, +50 ACC, +10 LB) from hero_spells.csv
    document.getElementById("btn-combat-attack").onclick = () => {
      const shortId = String(hero.id || "").toLowerCase().replace(/^hero_/, "");
      const canonicalId = `hero_${shortId}`;
      const rows = (getTables().hero_spells || []).filter(s => String(s.hero_id || "").toLowerCase() === canonicalId);
      const regRow = rows.find(s => s.action_type === "Basic_Attack");
      const accRow = rows.find(s => s.action_type === "Accurate_Attack");

      const regName = regRow ? regRow.ability_name : "Standard Strike";
      const accName = accRow ? accRow.ability_name : "Accurate Strike";

      dock.innerHTML = `
        <button type="button" id="btn-atk-reg" class="cmd-btn atk">⚔️ ${regName} (100%)</button>
        <button type="button" id="btn-atk-acc" class="cmd-btn atk">🎯 ${accName} (+50 ACC)</button>
        <button type="button" class="cmd-btn cancel" id="btn-cancel-sub">◀ BACK</button>
      `;
      document.getElementById("btn-atk-reg").onclick = () => heroExecuteBasicAttack(hero, false);
      document.getElementById("btn-atk-acc").onclick = () => heroExecuteBasicAttack(hero, true);
      document.getElementById("btn-cancel-sub").onclick = () => showHeroActionMenu(hero);
    };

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
        const norm = normalizeSpell(sp);
        return `
          <button type="button" class="cmd-btn skill combat-sub-spell" data-sidx="${i}" ${(hero.mp || 0) < norm.mpCost ? "disabled" : ""}>
            ${norm.name} (${norm.mpCost} MP)
          </button>
        `;
      }).join("") + `<button type="button" class="cmd-btn cancel" id="btn-cancel-sub">◀ BACK</button>`;

      dock.querySelectorAll(".combat-sub-spell").forEach(b => {
        b.onclick = () => heroCastSpell(hero, usable[Number(b.dataset.sidx)]);
      });
      document.getElementById("btn-cancel-sub").onclick = () => showHeroActionMenu(hero);
    };

    document.getElementById("btn-combat-items").onclick = () => {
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

  function attachSpriteFallbackChain(imgEl, candidates, svgFallbackText = "⚔️") {
    if (!imgEl || !Array.isArray(candidates) || candidates.length === 0) return;
    let idx = 1;
    imgEl.onerror = () => {
      if (idx < candidates.length) {
        imgEl.src = candidates[idx++];
      } else {
        imgEl.onerror = null;
        imgEl.src = "data:image/svg+xml;utf8," + encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" viewBox="0 0 84 84"><circle cx="42" cy="42" r="34" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5"/><text x="42" y="48" font-size="26" text-anchor="middle" fill="#fde047">${svgFallbackText}</text></svg>`
        );
      }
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
            <div class="enemy-hp-text">${enm.hp}/${enm.maxHp}${enm.shieldHp > 0 ? ` (+${enm.shieldHp}🛡️)` : ""} • Lv.${enm.level}</div>
            <img class="enemy-sprite" data-eidx="${idx}" src="${enm.sprite}" alt="${enm.name}" />
            <div class="status-row">${statusTags}</div>
          </div>
        `;
      }).join("");

      enemyZone.querySelectorAll(".enemy-sprite").forEach(img => {
        const enm = state.enemies[Number(img.dataset.eidx)];
        if (enm) attachSpriteFallbackChain(img, enm.spriteCandidates || [enm.sprite], "👹");
      });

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
        const isAllyTarget = idx === state.selectedAllyIdx;
        const stance = (h.hp || 0) <= 0 ? "ko" : (h.stance || "idle");
        const candidates = typeof window.getHeroStanceFallbackPaths === "function"
          ? window.getHeroStanceFallbackPaths(h, stance)
          : [`assets/heroes/${h.id}/${h.id}_t01_${stance}.png`, `assets/heroes/${h.id}/${h.id}_t00_${stance}.png`, `assets/heroes/portraits/portrait_${h.id}.png`];
        const statusTags = (h.statuses || []).map(s => `<span class="status-pill">${s.name}</span>`).join("");

        return `
          <div class="hero-slot ${isTurn ? "active-turn" : ""} ${isAllyTarget ? "ally-targeted" : ""} ${h.hp <= 0 ? "ko" : ""}" data-hero-id="${h.id}" data-hidx="${idx}">
            <div class="hero-sprite-wrap">
              <img class="combat-hero-sprite" data-hidx="${idx}" src="${candidates[0]}" alt="${h.name}" />
            </div>
            <div class="hero-card-stats">
              <div class="hero-card-top">
                <span class="hero-card-name">${h.name}</span>
                <span class="hero-card-el">${h.primary_element}/${h.secondary_element}</span>
              </div>
              <div class="bar-mini hp"><div style="width:${hpPct}%"></div></div>
              <div class="bar-label">HP ${h.hp}/${h.maxHp}${h.shieldHp > 0 ? ` (+${h.shieldHp}🛡️)` : ""} • MP ${h.mp}</div>
              <div class="bar-mini mp"><div style="width:${mpPct}%"></div></div>
              <div class="bar-mini lb"><div style="width:${lbPct}%"></div></div>
              <div class="status-row">${statusTags}</div>
            </div>
          </div>
        `;
      }).join("");

      partyZone.querySelectorAll(".combat-hero-sprite").forEach(img => {
        const h = sd.party[Number(img.dataset.hidx)];
        if (h) {
          const stance = (h.hp || 0) <= 0 ? "ko" : (h.stance || "idle");
          const candidates = typeof window.getHeroStanceFallbackPaths === "function"
            ? window.getHeroStanceFallbackPaths(h, stance)
            : [`assets/heroes/${h.id}/${h.id}_t01_${stance}.png`, `assets/heroes/${h.id}/${h.id}_t00_${stance}.png`, `assets/heroes/portraits/portrait_${h.id}.png`];
          attachSpriteFallbackChain(img, candidates, "🛡️");
        }
      });

      partyZone.querySelectorAll(".hero-slot").forEach(el => {
        el.onclick = () => {
          state.selectedAllyIdx = Number(el.dataset.hidx);
          renderCombatScene();
          const active = getActiveActor();
          if (active && active.side === "HERO" && state.phase === "HERO_INPUT") {
            const turnHero = sd.party[active.index];
            const turnBanner = document.getElementById("combat-turn-banner");
            const ally = sd.party[state.selectedAllyIdx] || turnHero;
            if (turnBanner && turnHero) {
              turnBanner.textContent = `Round ${state.round} • ${turnHero.name}'s Turn (Ally Target: ${ally.name})`;
            }
          }
        };
      });
    }
  }

  return {
    start,
    renderCombatScene,
    getState: () => state
  };
})();

window.CombatEngine = CombatEngine;
