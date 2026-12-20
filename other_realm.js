// other_realm.js — Elementals v7.1.7 "The Other Realm" Superboss Sanctuary, Orin Riddles & 4 Mythic Relics
(function () {
  const MYTHIC_RELICS = [
    {
      relic_id: "rel_33",
      item_id: "rel_33",
      relic_name: "Halo of the Fallen Sun",
      item_name: "Halo of the Fallen Sun",
      element: "Fire",
      rarity: "Mythic",
      is_mythic_superboss: "True",
      primary_stat_key: "fire_holy_mythic_pct",
      primary_stat_val: 0.25,
      passive_hook_key: "mythic_fallen_sun",
      passive_hook_val: 0.50,
      effect_description: "MYTHIC: Basic & Accurate Attacks strike twice (+50% Solar splash & +10 LB), +25% Fire/Holy DMG, and Limit Breaks consume 50% of their LB gauge cost."
    },
    {
      relic_id: "rel_34",
      item_id: "rel_34",
      relic_name: "Crown of the Gilded Wyrm",
      item_name: "Crown of the Gilded Wyrm",
      element: "Earth",
      rarity: "Mythic",
      is_mythic_superboss: "True",
      primary_stat_key: "start_shield_hp_pct",
      primary_stat_val: 0.40,
      passive_hook_key: "mythic_gilded_wyrm",
      passive_hook_val: 0.01,
      effect_description: "MYTHIC: +1% All DMG, P.DEF & M.DEF per 100 Rubies held (up to +50%), 40% Max HP start barrier, 2x battle Ruby spoils, and -25% Shop & Forge costs."
    },
    {
      relic_id: "rel_35",
      item_id: "rel_35",
      relic_name: "Singularity Chronometer",
      item_name: "Singularity Chronometer",
      element: "Lightning",
      rarity: "Mythic",
      is_mythic_superboss: "True",
      primary_stat_key: "spd_pct",
      primary_stat_val: 0.40,
      passive_hook_key: "mythic_chronometer",
      passive_hook_val: 200,
      effect_description: "MYTHIC: +40% SPD, start every battle at 200+ LB (SUPER!! ready), halve all Spell MP costs, and gain 1 instant bonus turn on your first Spell each round."
    },
    {
      relic_id: "rel_36",
      item_id: "rel_36",
      relic_name: "Heart of the Tenth Eclipse",
      item_name: "Heart of the Tenth Eclipse",
      element: "Void",
      rarity: "Mythic",
      is_mythic_superboss: "True",
      primary_stat_key: "all_ele_res_pct",
      primary_stat_val: 0.20,
      passive_hook_key: "mythic_tenth_eclipse",
      passive_hook_val: 1.50,
      effect_description: "MYTHIC: Elemental hits automatically Prime & Detonate (1.50x Eclipse burst), debuff immunity, and once-per-battle full-party 100% HP/MP revive + Void blast."
    }
  ];

  const SUPERBOSSES = [
    {
      id: "sb_01_ignis_prime",
      entity_id: "boss_sb_01_ignis_prime",
      name: "Ignis-Prime, the Solar Seraph",
      realmBoard: 2,
      level: 24,
      element: "Fire",
      secondaryElement: "Holy",
      aegisCycle: [["Fire", "Holy"], ["Holy", "Radiation"], ["Radiation", "Fire"]],
      sprite: "assets/enemies/boss_sb_01_ignis_prime.png",
      relicId: "rel_33",
      relicName: "Halo of the Fallen Sun",
      rematchRubies: 1200,
      xpReward: 450,
      orinHint: "In the second realm, a fallen sun listens for a blinding Hyper-flare unleashed by an unscathed vanguard...",
      unlockSummary: "Board 1–2: Unleash a Tier 3 HYPER (300 LB) Limit Break and win with all 4 heroes above 80% HP.",
      stats: { hp: 3600, mp: 300, atk: 128, matk: 132, def: 62, mres: 64, spd: 34, eva: 12, acc: 22 },
      abilities: [
        { ability_id: "sb1_a", ability_name: "Seraphic Sun-Lance", element: "Fire", target_type: "Single_Hero", hit_count: 2, scaling_stat: "STR", skill_mult: 0.92, accuracy_bonus: 15, status_id: "sts_burn", status_chance: 0.55, status_duration: 2, ai_weight: 45, cooldown: 0 },
        { ability_id: "sb1_b", ability_name: "Corona Judgment", element: "Holy", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.15, accuracy_bonus: 12, status_id: "sts_blind", status_chance: 0.40, status_duration: 2, ai_weight: 35, cooldown: 2 },
        { ability_id: "sb1_c", ability_name: "Solar Fallout Nova", element: "Radiation", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.30, accuracy_bonus: 18, status_id: "sts_irradiate", status_chance: 0.65, status_duration: 3, ai_weight: 20, cooldown: 3 }
      ]
    },
    {
      id: "sb_02_avaros",
      entity_id: "boss_sb_02_avaros",
      name: "Avaros, the Gilded Wyrm",
      realmBoard: 3,
      level: 26,
      element: "Earth",
      secondaryElement: "Fire",
      aegisCycle: [["Earth", "Fire"], ["Fire", "Dark"], ["Dark", "Earth"]],
      sprite: "assets/enemies/boss_sb_02_avaros.png",
      relicId: "rel_34",
      relicName: "Crown of the Gilded Wyrm",
      rematchRubies: 1600,
      xpReward: 600,
      orinHint: "Beneath the third realm slumbers a golden serpent, waking only for those who hoard a king's ransom yet bleed freely for forbidden bargains...",
      unlockSummary: "Board 3+: Hold 3,000+ unspent Rubies after signing a Mysterious Peddler Blood Pact this run.",
      stats: { hp: 4800, mp: 320, atk: 144, matk: 138, def: 82, mres: 74, spd: 30, eva: 10, acc: 24 },
      abilities: [
        { ability_id: "sb2_a", ability_name: "Molten Bullion Crush", element: "Earth", target_type: "Single_Hero", hit_count: 1, scaling_stat: "STR", skill_mult: 1.48, accuracy_bonus: 16, status_id: "sts_stun", status_chance: 0.35, status_duration: 1, ai_weight: 45, cooldown: 0 },
        { ability_id: "sb2_b", ability_name: "Ruby Hellfire Breath", element: "Fire", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.22, accuracy_bonus: 14, status_id: "sts_burn", status_chance: 0.65, status_duration: 3, ai_weight: 35, cooldown: 2 },
        { ability_id: "sb2_c", ability_name: "Sovereign Hoard Scales", element: "Earth", target_type: "Self", hit_count: 1, scaling_stat: "INT", skill_mult: 1.0, status_id: "sts_stone_guard", status_duration: 2, bonus_effect: "Restores 12% HP", ai_weight: 20, cooldown: 3 }
      ]
    },
    {
      id: "sb_03_chronos_null",
      entity_id: "boss_sb_03_chronos_null",
      name: "Chronos-Null, the Unbound",
      realmBoard: 4,
      level: 28,
      element: "Lightning",
      secondaryElement: "Ice",
      aegisCycle: [["Lightning", "Ice"], ["Ice", "Wind"], ["Wind", "Void"]],
      sprite: "assets/enemies/boss_sb_03_chronos_null.png",
      relicId: "rel_35",
      relicName: "Singularity Chronometer",
      rematchRubies: 2000,
      xpReward: 750,
      orinHint: "At the fourth crossroads, time fractures for the traveler who walks cloaked in three astral wards and bends the die of fate...",
      unlockSummary: "Board 4: Have 3+ armed board modifiers active at once (Loaded 1d6, Ward, Zephyr Move, or 2x Magnet).",
      stats: { hp: 5400, mp: 420, atk: 148, matk: 164, def: 72, mres: 86, spd: 48, eva: 20, acc: 28 },
      abilities: [
        { ability_id: "sb3_a", ability_name: "Fractured Second Volley", element: "Lightning", target_type: "Single_Hero", hit_count: 3, scaling_stat: "INT", skill_mult: 0.58, accuracy_bonus: 20, status_id: "sts_paralyze", status_chance: 0.45, status_duration: 2, ai_weight: 42, cooldown: 0 },
        { ability_id: "sb3_b", ability_name: "Absolute Zero Stasis", element: "Ice", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.24, accuracy_bonus: 16, status_id: "sts_slow", status_chance: 0.70, status_duration: 2, ai_weight: 38, cooldown: 2 },
        { ability_id: "sb3_c", ability_name: "Paradox Silence", element: "Void", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.10, accuracy_bonus: 18, status_id: "sts_silence", status_chance: 0.50, status_duration: 2, ai_weight: 20, cooldown: 3 }
      ]
    },
    {
      id: "sb_04_primordial_zero",
      entity_id: "boss_sb_04_primordial_zero",
      name: "Primordial Zero, the Tenth Eclipse",
      realmBoard: 5,
      level: 30,
      element: "Void",
      secondaryElement: "Dark",
      aegisCycle: [["Void", "Dark"], ["Holy", "Lightning"], ["Fire", "Ice"], ["Radiation", "Earth"]],
      sprite: "assets/enemies/boss_sb_04_primordial_zero.png",
      relicId: "rel_36",
      relicName: "Heart of the Tenth Eclipse",
      rematchRubies: 2500,
      xpReward: 1000,
      orinHint: "At creation's edge waits the Tenth Eclipse. Stand unbroken on Veteran or Ascendant before a realm's lord and weave three elemental cataclysms to unseal its gate.",
      unlockSummary: "Veteran/Ascendant: Defeat any Realm Boss with 0 party KOs and 3+ Primer Detonations in that battle.",
      stats: { hp: 6800, mp: 500, atk: 172, matk: 180, def: 88, mres: 92, spd: 44, eva: 16, acc: 30 },
      abilities: [
        { ability_id: "sb4_a", ability_name: "Event Horizon Rend", element: "Void", target_type: "Single_Hero", hit_count: 2, scaling_stat: "STR", skill_mult: 0.98, accuracy_bonus: 22, status_id: "sts_void_hex", status_chance: 0.70, status_duration: 3, ai_weight: 40, cooldown: 0 },
        { ability_id: "sb4_b", ability_name: "Tenth Eclipse Cataclysm", element: "Dark", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.38, accuracy_bonus: 20, status_id: "sts_blind", status_chance: 0.45, status_duration: 2, ai_weight: 38, cooldown: 2 },
        { ability_id: "sb4_c", ability_name: "Genesis Collapse", element: "Radiation", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.48, accuracy_bonus: 24, status_id: "sts_irradiate", status_chance: 0.75, status_duration: 3, ai_weight: 22, cooldown: 3 }
      ]
    }
  ];

  let _preRiftPartySnapshot = null;

  function getSave() { return window.saveData || window.GameState; }
  function saveNow(sd) { if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd); }
  function ic(slug, fb) { return typeof window.uiIcon === "function" ? window.uiIcon(slug, fb) : fb; }

  function ensureSaveFields(sd) {
    if (!sd || typeof sd !== "object") return;
    if (!sd.otherRealmUnlocks || typeof sd.otherRealmUnlocks !== "object") sd.otherRealmUnlocks = {};
    if (!sd.otherRealmDefeated || typeof sd.otherRealmDefeated !== "object") sd.otherRealmDefeated = {};
    if (!sd.runFlags || typeof sd.runFlags !== "object") {
      sd.runFlags = { bloodPactSigned: false, orinHintsShown: {} };
    }
    if (!sd.runFlags.orinHintsShown || typeof sd.runFlags.orinHintsShown !== "object") {
      sd.runFlags.orinHintsShown = {};
    }
  }

  function isMythicSuperbossRelic(rowOrId) {
    if (!rowOrId) return false;
    const id = typeof rowOrId === "string"
      ? rowOrId
      : (rowOrId.relic_id || rowOrId.item_id || "");
    if (/^REL_3[3-6]$/i.test(String(id).trim())) return true;
    if (typeof rowOrId === "object") {
      if (String(rowOrId.is_mythic_superboss || "").toLowerCase() === "true") return true;
      if (String(rowOrId.rarity || "").toLowerCase() === "mythic") return true;
    }
    return false;
  }

  function injectMythicRelicsIntoCatalog() {
    const gd = window.GameData;
    if (!gd || !gd.tables) return;
    if (!Array.isArray(gd.tables.relics)) gd.tables.relics = [];
    const existing = new Set(gd.tables.relics.map(r => String(r.relic_id || r.item_id || "").toUpperCase()));
    MYTHIC_RELICS.forEach(m => {
      if (!existing.has(m.relic_id.toUpperCase())) {
        gd.tables.relics.push(Object.assign({}, m));
      }
    });
    gd.relics = gd.tables.relics;
  }

  // Wrap LootSystem methods so random chest/Peddler/boss drops exclude rel_33..rel_36
  function guardLootSystemFromMythics() {
    if (!window.LootSystem || window.LootSystem._mythicGuarded) return;
    window.LootSystem._mythicGuarded = true;
    Object.keys(window.LootSystem).forEach(fnKey => {
      if (typeof window.LootSystem[fnKey] !== "function") return;
      const orig = window.LootSystem[fnKey];
      window.LootSystem[fnKey] = function (...args) {
        const gd = window.GameData;
        const fullList = gd && gd.tables && Array.isArray(gd.tables.relics) ? gd.tables.relics : null;
        if (!fullList) return orig.apply(this, args);
        const standardOnly = fullList.filter(r => !isMythicSuperbossRelic(r));
        gd.tables.relics = standardOnly;
        gd.relics = standardOnly;
        try {
          return orig.apply(this, args);
        } finally {
          gd.tables.relics = fullList;
          gd.relics = fullList;
        }
      };
    });
  }

  function partyHasMythicRelic(relicId, sdObj = null) {
    const sd = sdObj || getSave();
    if (!sd || typeof window.findRelicWearer !== "function") return null;
    return window.findRelicWearer(relicId, sd);
  }

  function getGildedWyrmRubyBonusPct(hero, sdObj = null) {
    const sd = sdObj || getSave();
    if (!hero || !sd || !Array.isArray(hero.relics)) return 0;
    const wears34 = hero.relics.some(r => String(r || "").toUpperCase() === "REL_34");
    if (!wears34) return 0;
    const stacks = Math.floor(Math.max(0, Number(sd.rubies || 0)) / 100);
    return Math.min(0.50, stacks * 0.01);
  }

  function syncHudBadge() {
    const sd = getSave();
    ensureSaveFields(sd);
    const btn = document.getElementById("btn-other-realm");
    if (!btn || !sd) return;
    const waitingCount = SUPERBOSSES.filter(b => sd.otherRealmUnlocks[b.id] && !sd.otherRealmDefeated[b.id]).length;
    btn.classList.toggle("rift-awakened", waitingCount > 0);
  }

  function triggerSealShatter(bossId) {
    const sd = getSave();
    if (!sd) return false;
    ensureSaveFields(sd);
    if (sd.otherRealmUnlocks[bossId]) return false;

    const boss = SUPERBOSSES.find(b => b.id === bossId);
    if (!boss) return false;

    sd.otherRealmUnlocks[bossId] = true;
    saveNow(sd);
    syncHudBadge();
    showSealBreakPopup(boss);
    return true;
  }

  function evaluateBoardTriggers() {
    const sd = getSave();
    if (!sd) return;
    ensureSaveFields(sd);

    const bIdx = Number(sd.boardIndex || 1);

    // Orin passive realm whisper (once per board per run if that board's rift is still sealed)
    const boardBoss = SUPERBOSSES.find(b => b.realmBoard === bIdx);
    if (boardBoss && !sd.otherRealmUnlocks[boardBoss.id] && !sd.runFlags.orinHintsShown[`b${bIdx}`]) {
      sd.runFlags.orinHintsShown[`b${bIdx}`] = true;
      saveNow(sd);
      if (typeof window.showToast === "function") {
        setTimeout(() => {
          window.showToast(`🔮 Orin whispers: "${boardBoss.orinHint}"`);
        }, 700);
      }
    }

    // Trigger 2: Avaros (Board 3+, 3,000+ Rubies & Peddler Blood Pact signed this run)
    if (!sd.otherRealmUnlocks.sb_02_avaros && bIdx >= 3 && Number(sd.rubies || 0) >= 3000 && sd.runFlags.bloodPactSigned) {
      triggerSealShatter("sb_02_avaros");
    }

    // Trigger 3: Chronos-Null (Board 4, 3+ armed board modifiers active at once)
    if (!sd.otherRealmUnlocks.sb_03_chronos_null && bIdx === 4 && sd.pendingModifiers) {
      const pm = sd.pendingModifiers;
      let armedCount = 0;
      if (Number(pm.forcedNextDiceRoll || 0) >= 1) armedCount++;
      if (pm.wardOfPassageActive) armedCount++;
      if (Number(pm.nextMoveBonus || 0) !== 0) armedCount++;
      if (Number(pm.doubleRubyTilesRemaining || 0) > 0) armedCount++;
      if (armedCount >= 3) {
        triggerSealShatter("sb_03_chronos_null");
      }
    }

    syncHudBadge();
  }

  function evaluatePostCombatTriggers(combatSummary) {
    const sd = getSave();
    if (!sd || !combatSummary) return;
    ensureSaveFields(sd);

    // Trigger 1: Ignis-Prime (Board 1 or 2, used Tier 3 HYPER Limit, all 4 heroes alive & >= 80% HP)
    if (!sd.otherRealmUnlocks.sb_01_ignis_prime && Number(combatSummary.boardIndex || 1) <= 2 && combatSummary.usedHyperLimit) {
      const party = sd.party || [];
      const allHealthy = party.length === 4 && party.every(h => (h.hp || 0) > 0 && (h.hp / Math.max(1, h.maxHp || 1)) >= 0.80);
      if (allHealthy) {
        setTimeout(() => triggerSealShatter("sb_01_ignis_prime"), 450);
      }
    }

    // Trigger 4: Primordial Zero (Veteran or Ascendant, Realm Boss defeated with 0 KOs & 3+ Primer Detonations)
    if (!sd.otherRealmUnlocks.sb_04_primordial_zero && combatSummary.encounterType === "BOSS") {
      const diff = typeof window.getActiveDifficulty === "function" ? window.getActiveDifficulty(sd) : null;
      const isHighDiff = diff && (diff.difficulty_id === "diff_veteran" || diff.difficulty_id === "diff_ascendant");
      if (isHighDiff && !combatSummary.anyHeroKod && Number(combatSummary.primerDetonations || 0) >= 3) {
        setTimeout(() => triggerSealShatter("sb_04_primordial_zero"), 450);
      }
    }
  }

  function showSealBreakPopup(boss) {
    const modal = document.getElementById("modal-seal-break");
    if (!modal) return;
    const body = document.getElementById("seal-break-body");
    if (body) {
      body.innerHTML = `
        <div class="or-shatter-kicker">A MIGHTY CHALLENGER AWAITS IN THE OTHER REALM</div>
        <div class="or-shatter-name">${boss.name}</div>
        <div class="or-shatter-sub">Level ${boss.level} • ${boss.element} / ${boss.secondaryElement} Sovereign</div>
        <div class="or-shatter-relic">Mythic Trophy: <strong>${boss.relicName}</strong></div>
      `;
    }
    const enterBtn = document.getElementById("btn-seal-enter-now");
    const laterBtn = document.getElementById("btn-seal-prepare-first");
    if (enterBtn) {
      enterBtn.onclick = () => {
        modal.classList.add("hidden");
        modal.style.display = "none";
        openHubModal();
      };
    }
    if (laterBtn) {
      laterBtn.onclick = () => {
        modal.classList.add("hidden");
        modal.style.display = "none";
      };
    }
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  function challengeBoss(bossId) {
    const sd = getSave();
    const boss = SUPERBOSSES.find(b => b.id === bossId);
    if (!sd || !boss) return;
    ensureSaveFields(sd);
    if (!sd.otherRealmUnlocks[boss.id]) return;

    const hub = document.getElementById("modal-other-realm");
    if (hub) {
      hub.classList.add("hidden");
      hub.style.display = "none";
    }

    // Snapshot pre-fight HP/MP/LB ONLY — consumables used during the attempt stay spent!
    _preRiftPartySnapshot = (sd.party || []).map(h => ({
      id: h.id,
      hp: Math.max(1, Number(h.hp || h.maxHp || 100)),
      mp: Math.max(0, Number(h.mp ?? h.maxMp ?? 50)),
      lb: Math.max(0, Number(h.lb || 0))
    }));

    if (typeof window.startCombatEncounter === "function") {
      window.startCombatEncounter({
        type: "SUPERBOSS",
        superbossId: boss.id,
        boardIndex: boss.realmBoard,
        tileId: sd.tileIndex || 1
      });
    }
  }

  function restorePartyAfterRiftDefeat() {
    const sd = getSave();
    if (!sd) return;
    (sd.party || []).forEach((h, idx) => {
      const snap = (_preRiftPartySnapshot && _preRiftPartySnapshot[idx]) || null;
      h.hp = snap ? Math.min(h.maxHp || snap.hp, snap.hp) : (h.maxHp || 100);
      h.mp = snap ? Math.min(h.maxMp || snap.mp, snap.mp) : (h.maxMp || 50);
      h.lb = snap ? snap.lb : (h.lb || 0);
      h.statuses = [];
      h.shieldHp = 0;
      h.defending = false;
      h.stance = "idle";
    });
    _preRiftPartySnapshot = null;
    saveNow(sd);
  }

  function grantSuperbossVictoryRewards(bossId, onDone) {
    const sd = getSave();
    const boss = SUPERBOSSES.find(b => b.id === bossId) || SUPERBOSSES[0];
    if (!sd || !boss) {
      if (typeof onDone === "function") onDone();
      return;
    }
    ensureSaveFields(sd);
    _preRiftPartySnapshot = null;

    const firstClear = !sd.otherRealmDefeated[boss.id];
    sd.otherRealmDefeated[boss.id] = true;

    injectMythicRelicsIntoCatalog();
    if (!sd.armoryUnlocked) sd.armoryUnlocked = {};
    if (!sd.inventory) sd.inventory = { consumables: {}, weapons: [], armor: [], relics: [] };
    if (!Array.isArray(sd.inventory.relics)) sd.inventory.relics = [];

    const hasWyrmDouble = Boolean(partyHasMythicRelic("rel_34", sd));
    const rubyGain = (firstClear ? boss.rematchRubies * 2 : boss.rematchRubies) * (hasWyrmDouble ? 2 : 1);
    sd.rubies = Number(sd.rubies || 0) + rubyGain;

    let equipNote = "";
    if (firstClear || !sd.armoryUnlocked[boss.relicId]) {
      sd.armoryUnlocked[boss.relicId] = true;
      if (!sd.inventory.relics.some(r => String(r).toUpperCase() === boss.relicId.toUpperCase())) {
        sd.inventory.relics.push(boss.relicId);
      }
      if (typeof window.autoEquipRelicIfSlotOpen === "function") {
        const eqRes = window.autoEquipRelicIfSlotOpen(boss.relicId);
        if (eqRes && eqRes.equipped) {
          equipNote = ` (Auto-equipped on ${eqRes.heroName}!)`;
        }
      }
    }

    if (typeof window.grantPartyXp === "function") window.grantPartyXp(boss.xpReward);
    saveNow(sd);
    syncHudBadge();

    const lootModal = document.getElementById("modal-loot");
    const lootTitle = document.getElementById("loot-modal-title");
    const lootList = document.getElementById("loot-rewards-list");
    const claimBtn = document.getElementById("btn-loot-claim");

    if (lootModal && lootList && claimBtn) {
      const relRow = MYTHIC_RELICS.find(r => r.relic_id === boss.relicId);
      const relCandidates = typeof window.getItemIconCandidates === "function"
        ? window.getItemIconCandidates(relRow, "relics")
        : [`assets/relics/${boss.relicId}.png`];
      if (lootTitle) lootTitle.textContent = `🏆 OTHER REALM SOVEREIGN VANQUISHED`;
      lootList.innerHTML = `
        ${firstClear ? `
          <div class="shop-item-row or-mythic-loot-card">
            <img class="shop-wpn-thumb" src="${relCandidates[0]}" data-fallbacks="${relCandidates.slice(1).join("|")}" data-fidx="0" alt="${boss.relicName}" onerror="if(window.stepImgFallback)window.stepImgFallback(this);else this.style.display='none';" />
            <div>
              <div class="shop-item-title" style="color:#f5d0fe;">🌟 MYTHIC RELIC: ${boss.relicName}</div>
              <div class="shop-item-sub">${relRow ? relRow.effect_description : ""}${equipNote}</div>
            </div>
          </div>
        ` : ""}
        <div class="shop-item-row">
          <div>
            <div class="shop-item-title">◆ +${rubyGain} Sovereign Rubies &amp; +${boss.xpReward} Party XP</div>
            <div class="shop-item-sub">${firstClear ? "Permanent Mythic Relic unlocked in your Astral Armory & Bag!" : "Rematch Sovereign Bounty claimed!"}</div>
          </div>
        </div>
      `;
      claimBtn.onclick = () => {
        lootModal.classList.add("hidden");
        lootModal.style.display = "none";
        if (typeof onDone === "function") onDone();
      };
      lootModal.classList.remove("hidden");
      lootModal.style.display = "flex";
    } else {
      if (typeof window.showToast === "function") {
        window.showToast(`🏆 ${boss.name} vanquished! Unlocked ${boss.relicName} & +${rubyGain} Rubies!`);
      }
      if (typeof onDone === "function") onDone();
    }
  }

  function applyOtherRealmHubBackdrop(cardEl) {
    if (!cardEl || cardEl.dataset.bgProbed === "1") return;
    cardEl.dataset.bgProbed = "1";
    const candidates = [
      "assets/arenas/arena_other_realm.png",
      "assets/arenas/arena_other_realm.jpg",
      "assets/ui/bg_other_realm.png",
      "assets/ui/bg_other_realm.jpg"
    ];
    let idx = 0;
    const tryNext = () => {
      if (idx >= candidates.length) return;
      const url = candidates[idx++];
      const img = new Image();
      img.onload = () => {
        cardEl.style.backgroundImage = `linear-gradient(180deg, rgba(10, 12, 24, 0.68) 0%, rgba(10, 12, 24, 0.88) 100%), url('${url}')`;
        cardEl.style.backgroundSize = "cover";
        cardEl.style.backgroundPosition = "center";
      };
      img.onerror = tryNext;
      img.src = url;
    };
    tryNext();
  }

  function openHubModal() {
    const sd = getSave();
    if (!sd) return;
    ensureSaveFields(sd);
    injectMythicRelicsIntoCatalog();

    const modal = document.getElementById("modal-other-realm");
    const listEl = document.getElementById("other-realm-boss-list");
    if (!modal || !listEl) return;

    const cardEl = modal.querySelector(".or-modal-card");
    if (cardEl) applyOtherRealmHubBackdrop(cardEl);

    listEl.innerHTML = SUPERBOSSES.map(b => {
      const unlocked = Boolean(sd.otherRealmUnlocks[b.id]);
      const defeated = Boolean(sd.otherRealmDefeated[b.id]);
      const relRow = MYTHIC_RELICS.find(r => r.relic_id === b.relicId);
      const relIcons = typeof window.getItemIconCandidates === "function" ? window.getItemIconCandidates(relRow, "relics") : [];
      const fallbackSvg = "data:image/svg+xml;utf8," + encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><circle cx="48" cy="48" r="40" fill="#1e1b4b" stroke="#a855f7" stroke-width="3"/><text x="48" y="57" font-size="34" text-anchor="middle" fill="#e9d5ff">?</text></svg>`
      );

      return `
        <div class="or-boss-plaque ${unlocked ? (defeated ? "is-vanquished" : "is-unsealed") : "is-sealed"}">
          <div class="or-boss-top">
            <div class="or-boss-art-wrap">
              <img class="or-boss-art ${unlocked ? "" : "silhouette"}" src="${b.sprite}" alt="${unlocked ? b.name : "Sealed Sovereign"}" onerror="this.onerror=null;this.src='${fallbackSvg}';" />
            </div>
            <div class="or-boss-meta">
              <div class="or-boss-status-line">
                ${defeated
                  ? `<span class="or-badge vanquished">🏆 VANQUISHED</span>`
                  : (unlocked
                    ? `<span class="or-badge unsealed">⚡ RIFT UNSEALED • Lv.${b.level}</span>`
                    : `<span class="or-badge sealed">🔒 SEALED • REALM ${b.realmBoard}</span>`)}
              </div>
              <div class="or-boss-title">${unlocked ? b.name : `Unidentified Realm ${b.realmBoard} Sovereign`}</div>
              ${unlocked
                ? `<div class="or-boss-affinities">Aegis Cycle: <strong>${b.aegisCycle.map(p => p.join("/")).join(" → ")}</strong></div>
                   <div class="or-relic-preview">
                     ${relIcons[0] ? `<img class="or-relic-mini" src="${relIcons[0]}" data-fallbacks="${relIcons.slice(1).join("|")}" data-fidx="0" alt="" onerror="if(window.stepImgFallback)window.stepImgFallback(this);else this.style.display='none';" />` : ""}
                     <span><strong>${b.relicName}</strong> — ${relRow ? relRow.effect_description : ""}</span>
                   </div>`
                : `<div class="or-orin-box">🔮 <em>Orin whispers:</em> "${b.orinHint}"</div>`}
            </div>
          </div>
          <div class="or-boss-actions">
            <button type="button" class="title-btn ${unlocked ? "gold" : ""} or-challenge-btn" data-sbid="${b.id}" ${!unlocked ? "disabled" : ""}>
              ${!unlocked ? "🔒 SEAL INTACT" : (defeated ? `🔁 REMATCH (◆ ${b.rematchRubies})` : "⚔️ ENTER RIFT")}
            </button>
          </div>
        </div>
      `;
    }).join("");

    listEl.querySelectorAll(".or-challenge-btn").forEach(btn => {
      btn.onclick = () => challengeBoss(btn.dataset.sbid);
    });

    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  function bootOtherRealm() {
    injectMythicRelicsIntoCatalog();
    guardLootSystemFromMythics();

    const btnOpen = document.getElementById("btn-other-realm");
    const modal = document.getElementById("modal-other-realm");
    const btnClose = document.getElementById("btn-close-other-realm");

    if (btnOpen) {
      btnOpen.innerHTML = ic("ui_other_realm", "🌌");
      btnOpen.addEventListener("click", openHubModal);
    }
    if (btnClose && modal) {
      btnClose.addEventListener("click", () => {
        modal.classList.add("hidden");
        modal.style.display = "none";
      });
    }
    if (modal) {
      modal.addEventListener("click", (ev) => {
        if (ev.target === modal) {
          modal.classList.add("hidden");
          modal.style.display = "none";
        }
      });
    }
    syncHudBadge();
  }

  window.OtherRealm = {
    MYTHIC_RELICS,
    SUPERBOSSES,
    isMythicSuperbossRelic,
    injectMythicRelicsIntoCatalog,
    guardLootSystemFromMythics,
    partyHasMythicRelic,
    getGildedWyrmRubyBonusPct,
    ensureSaveFields,
    evaluateBoardTriggers,
    evaluatePostCombatTriggers,
    triggerSealShatter,
    openHubModal,
    challengeBoss,
    restorePartyAfterRiftDefeat,
    grantSuperbossVictoryRewards,
    getSuperbossDef: (id) => SUPERBOSSES.find(b => b.id === id || b.entity_id === id) || null,
    debugUnsealAll: () => {
      const sd = getSave();
      if (!sd) return;
      ensureSaveFields(sd);
      SUPERBOSSES.forEach(b => { sd.otherRealmUnlocks[b.id] = true; });
      saveNow(sd);
      syncHudBadge();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootOtherRealm);
  } else {
    bootOtherRealm();
  }
})();
