// other_realm.js — Elementals v7.2.3 "The Other Realm" Interactive Animated Hub (Exact Island Alignment + 0.5s Cross-Fade Loop) & 4 Mythic Relics
(function () {
  const OR_ICON_BASE = "assets/ui/icons/";
  const OR_VIDEO_HUB = "assets/videos/bg_other_realm_loop.mp4";
  const OR_VIDEO_HUT = "assets/videos/bg_orin_hut_loop.mp4";
  const HUT_FADE_SEC = 0.5;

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
      sealIcon: OR_ICON_BASE + "ui_seal_sb_01.png",
      bossIcon: OR_ICON_BASE + "ui_icon_sb_01_ignis_prime.png",
      crownIcon: OR_ICON_BASE + "ui_crown_sb_01.png",
      mapPos: { left: "75%", top: "57%" },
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
      sealIcon: OR_ICON_BASE + "ui_seal_sb_02.png",
      bossIcon: OR_ICON_BASE + "ui_icon_sb_02_avaros.png",
      crownIcon: OR_ICON_BASE + "ui_crown_sb_02.png",
      mapPos: { left: "28%", top: "45%" },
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
      sealIcon: OR_ICON_BASE + "ui_seal_sb_03.png",
      bossIcon: OR_ICON_BASE + "ui_icon_sb_03_chronos_null.png",
      crownIcon: OR_ICON_BASE + "ui_crown_sb_03.png",
      mapPos: { left: "76%", top: "31%" },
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
      sealIcon: OR_ICON_BASE + "ui_seal_sb_04.png",
      bossIcon: OR_ICON_BASE + "ui_icon_sb_04_primordial_zero.png",
      crownIcon: OR_ICON_BASE + "ui_crown_sb_04.png",
      mapPos: { left: "30%", top: "14%" },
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
  let _selectedBossId = null;

  // Dual-video cross-fade state for Orin's Study
  let _hutLoopActive = false;
  let _hutCrossfading = false;
  let _hutActiveSlot = 0; // 0 = A, 1 = B
  let _hutRafId = null;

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

    if (!sd.otherRealmUnlocks.sb_02_avaros && bIdx >= 3 && Number(sd.rubies || 0) >= 3000 && sd.runFlags.bloodPactSigned) {
      triggerSealShatter("sb_02_avaros");
    }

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

    if (!sd.otherRealmUnlocks.sb_01_ignis_prime && Number(combatSummary.boardIndex || 1) <= 2 && combatSummary.usedHyperLimit) {
      const party = sd.party || [];
      const allHealthy = party.length === 4 && party.every(h => (h.hp || 0) > 0 && (h.hp / Math.max(1, h.maxHp || 1)) >= 0.80);
      if (allHealthy) {
        setTimeout(() => triggerSealShatter("sb_01_ignis_prime"), 450);
      }
    }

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
        <img src="${boss.bossIcon}" alt="${boss.name}" style="width:84px;height:84px;border-radius:50%;object-fit:cover;margin:6px auto;border:2px solid #fde047;" onerror="this.style.display='none';" />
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

    closeHubModal();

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

  // ==================== INTERACTIVE VIDEO HUB & ORIN'S STUDY ====================
  function ensureHubStyles() {
    if (document.getElementById("or-v721-styles")) return;
    const style = document.createElement("style");
    style.id = "or-v721-styles";
    style.textContent = `
      .or-stage-backdrop {
        position: fixed;
        inset: 0;
        z-index: 112;
        background: #05060f;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .or-stage-backdrop.hidden { display: none !important; }
      .or-stage-frame {
        position: relative;
        width: 100%;
        height: 100%;
        max-width: 540px;
        overflow: hidden;
        background: #05060f;
      }
      .or-bg-video {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        pointer-events: none;
      }
      .or-hut-layer {
        transition: opacity ${HUT_FADE_SEC}s linear;
        will-change: opacity;
      }
      .or-top-bar {
        position: absolute;
        top: calc(10px + env(safe-area-inset-top));
        left: 12px;
        right: 12px;
        z-index: 5;
        display: flex;
        align-items: center;
        justify-content: space-between;
        pointer-events: none;
      }
      .or-top-bar > * { pointer-events: auto; }
      .or-title-pill {
        background: rgba(9, 13, 28, 0.72);
        border: 1px solid rgba(192, 132, 252, 0.55);
        color: #f3e8ff;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 0.78rem;
        font-weight: 900;
        letter-spacing: 0.6px;
        backdrop-filter: blur(6px);
      }
      .or-haven-pin {
        position: absolute;
        z-index: 4;
        transform: translate(-50%, -50%);
        width: 78px;
        height: 78px;
        border-radius: 50%;
        border: 2px solid rgba(253, 224, 71, 0.65);
        background: radial-gradient(circle, rgba(15,23,42,0.78) 0%, rgba(15,23,42,0.35) 100%);
        padding: 4px;
        cursor: pointer;
        box-shadow: 0 0 18px rgba(168, 85, 247, 0.45);
        transition: transform 0.16s ease, box-shadow 0.16s ease;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .or-haven-pin:active { transform: translate(-50%, -50%) scale(0.92); }
      .or-haven-pin.is-sealed {
        border-color: rgba(192, 132, 252, 0.8);
        animation: orSealPulse 2.4s ease-in-out infinite;
      }
      .or-haven-pin.is-unsealed {
        border-color: #fde047;
        box-shadow: 0 0 22px rgba(253, 224, 71, 0.75);
      }
      .or-haven-pin.is-vanquished {
        border-color: #4ade80;
        box-shadow: 0 0 22px rgba(74, 222, 128, 0.68);
      }
      .or-haven-pin img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        border-radius: 50%;
        pointer-events: none;
      }
      @keyframes orSealPulse {
        0%, 100% { box-shadow: 0 0 14px rgba(168, 85, 247, 0.4); }
        50% { box-shadow: 0 0 26px rgba(192, 132, 252, 0.9); }
      }
      .or-hut-hotspot {
        position: absolute;
        left: 2%;
        bottom: 3%;
        width: 44%;
        height: 29%;
        z-index: 4;
        background: transparent;
        border: 2px dashed rgba(253, 224, 71, 0.0);
        border-radius: 18px;
        cursor: pointer;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding-bottom: 8px;
      }
      .or-hut-label {
        background: rgba(9, 13, 28, 0.76);
        border: 1px solid rgba(253, 224, 71, 0.55);
        color: #fef08a;
        font-size: 0.68rem;
        font-weight: 800;
        padding: 4px 10px;
        border-radius: 999px;
        letter-spacing: 0.4px;
        backdrop-filter: blur(4px);
      }
      .or-boss-drawer {
        position: absolute;
        left: 10px;
        right: 10px;
        bottom: calc(12px + env(safe-area-inset-bottom));
        z-index: 6;
        background: rgba(9, 13, 28, 0.90);
        border: 1px solid rgba(192, 132, 252, 0.55);
        border-radius: 14px;
        padding: 12px;
        backdrop-filter: blur(8px);
        box-shadow: 0 12px 32px rgba(0,0,0,0.65);
      }
      .or-boss-drawer.hidden { display: none !important; }
      .or-hut-view {
        position: absolute;
        inset: 0;
        z-index: 8;
        background: #05060f;
      }
      .or-hut-view.hidden { display: none !important; }
    `;
    document.head.appendChild(style);
  }

  function buildHubStageDom(modal) {
    ensureHubStyles();
    if (modal.dataset.orV723 === "1") return;
    modal.dataset.orV723 = "1";
    modal.className = "or-stage-backdrop hidden";
    modal.style.cssText = "display:none;";

    modal.innerHTML = `
      <div class="or-stage-frame" id="or-stage-frame">
        <video id="or-hub-video" class="or-bg-video" autoplay loop muted playsinline webkit-playsinline preload="auto">
          <source src="${OR_VIDEO_HUB}" type="video/mp4" />
        </video>

        <div class="or-top-bar">
          <div class="or-title-pill">🌌 THE OTHER REALM</div>
          <button id="btn-close-other-realm" type="button" class="modal-close-btn">✕</button>
        </div>

        <div id="or-haven-pins-layer"></div>

        <button id="btn-or-hut-hotspot" type="button" class="or-hut-hotspot" aria-label="Enter Orin's Study">
          <span class="or-hut-label">🔮 Orin's Study</span>
        </button>

        <div id="or-boss-drawer" class="or-boss-drawer hidden"></div>

        <div id="or-hut-view" class="or-hut-view hidden">
          <video id="or-hut-video-a" class="or-bg-video or-hut-layer" muted playsinline webkit-playsinline preload="auto" style="opacity:1;z-index:2;">
            <source src="${OR_VIDEO_HUT}" type="video/mp4" />
          </video>
          <video id="or-hut-video-b" class="or-bg-video or-hut-layer" muted playsinline webkit-playsinline preload="auto" style="opacity:0;z-index:1;">
            <source src="${OR_VIDEO_HUT}" type="video/mp4" />
          </video>
          <div class="or-top-bar">
            <button id="btn-or-hut-back" type="button" class="hud-chip-btn">◀ OTHER REALM</button>
            <div class="or-title-pill">🔮 ORIN'S STUDY</div>
            <button id="btn-or-hut-close" type="button" class="modal-close-btn">✕</button>
          </div>
          <!-- Dialogue box intentionally omitted for now; ready to drop in after review -->
        </div>
      </div>
    `;

    const closeAll = () => closeHubModal();
    const btnClose = modal.querySelector("#btn-close-other-realm");
    if (btnClose) btnClose.onclick = closeAll;

    const btnHutClose = modal.querySelector("#btn-or-hut-close");
    if (btnHutClose) btnHutClose.onclick = closeAll;

    const btnHutHotspot = modal.querySelector("#btn-or-hut-hotspot");
    if (btnHutHotspot) btnHutHotspot.onclick = openOrinHutView;

    const btnHutBack = modal.querySelector("#btn-or-hut-back");
    if (btnHutBack) btnHutBack.onclick = closeOrinHutView;
  }

  function playLoopVideo(videoEl) {
    if (!videoEl) return;
    videoEl.muted = true;
    videoEl.defaultMuted = true;
    videoEl.playsInline = true;
    videoEl.loop = true;
    videoEl.play().catch(() => {});
  }

  function pauseLoopVideo(videoEl) {
    if (!videoEl) return;
    try { videoEl.pause(); } catch (_) {}
  }

  function stopHutCrossfadeLoop() {
    _hutLoopActive = false;
    _hutCrossfading = false;
    if (_hutRafId) {
      cancelAnimationFrame(_hutRafId);
      _hutRafId = null;
    }
    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    pauseLoopVideo(modal.querySelector("#or-hut-video-a"));
    pauseLoopVideo(modal.querySelector("#or-hut-video-b"));
  }

  function startHutCrossfadeLoop() {
    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    const vidA = modal.querySelector("#or-hut-video-a");
    const vidB = modal.querySelector("#or-hut-video-b");
    if (!vidA || !vidB) return;

    stopHutCrossfadeLoop();
    _hutLoopActive = true;
    _hutCrossfading = false;
    _hutActiveSlot = 0;

    [vidA, vidB].forEach(v => {
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      v.loop = false;
      v.currentTime = 0;
    });

    vidA.style.transition = "none";
    vidB.style.transition = "none";
    vidA.style.zIndex = "2";
    vidB.style.zIndex = "1";
    vidA.style.opacity = "1";
    vidB.style.opacity = "0";
    vidA.play().catch(() => {});

    const tick = () => {
      if (!_hutLoopActive) return;
      const cur = _hutActiveSlot === 0 ? vidA : vidB;
      const nxt = _hutActiveSlot === 0 ? vidB : vidA;

      if (cur.duration && !isNaN(cur.duration) && cur.duration > HUT_FADE_SEC + 0.1) {
        const remaining = cur.duration - cur.currentTime;
        if (remaining <= HUT_FADE_SEC && !_hutCrossfading) {
          _hutCrossfading = true;

          nxt.currentTime = 0;
          nxt.style.transition = "none";
          nxt.style.zIndex = "2";
          cur.style.zIndex = "1";
          nxt.style.opacity = "0";
          nxt.play().catch(() => {});

          void nxt.offsetWidth;
          nxt.style.transition = `opacity ${HUT_FADE_SEC}s linear`;
          nxt.style.opacity = "1";

          setTimeout(() => {
            if (!_hutLoopActive) return;
            cur.pause();
            cur.currentTime = 0;
            cur.style.transition = "none";
            cur.style.opacity = "0";
            _hutActiveSlot = _hutActiveSlot === 0 ? 1 : 0;
            _hutCrossfading = false;
          }, HUT_FADE_SEC * 1000 + 60);
        }
      }
      _hutRafId = requestAnimationFrame(tick);
    };

    _hutRafId = requestAnimationFrame(tick);
  }

  function openOrinHutView() {
    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    const drawer = modal.querySelector("#or-boss-drawer");
    if (drawer) drawer.classList.add("hidden");
    const hutView = modal.querySelector("#or-hut-view");
    const hubVid = modal.querySelector("#or-hub-video");
    if (hutView) hutView.classList.remove("hidden");
    pauseLoopVideo(hubVid);
    startHutCrossfadeLoop();
  }

  function closeOrinHutView() {
    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    const hutView = modal.querySelector("#or-hut-view");
    const hubVid = modal.querySelector("#or-hub-video");
    if (hutView) hutView.classList.add("hidden");
    stopHutCrossfadeLoop();
    playLoopVideo(hubVid);
  }

  function renderBossDrawer(bossId) {
    const sd = getSave();
    const modal = document.getElementById("modal-other-realm");
    if (!sd || !modal) return;
    const drawer = modal.querySelector("#or-boss-drawer");
    if (!drawer) return;

    const b = SUPERBOSSES.find(x => x.id === bossId);
    if (!b) {
      drawer.classList.add("hidden");
      return;
    }

    _selectedBossId = b.id;
    const unlocked = Boolean(sd.otherRealmUnlocks[b.id]);
    const defeated = Boolean(sd.otherRealmDefeated[b.id]);
    const relRow = MYTHIC_RELICS.find(r => r.relic_id === b.relicId);
    const activeIcon = defeated ? b.crownIcon : (unlocked ? b.bossIcon : b.sealIcon);

    drawer.innerHTML = `
      <div style="display:flex;align-items:flex-start;gap:10px;">
        <img src="${activeIcon}" alt="${unlocked ? b.name : "Sealed Sovereign"}" style="width:58px;height:58px;border-radius:50%;object-fit:cover;border:2px solid ${defeated ? "#4ade80" : (unlocked ? "#fde047" : "#a855f7")};flex-shrink:0;" onerror="this.style.display='none';" />
        <div style="min-width:0;flex:1;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span style="font-size:0.68rem;font-weight:900;color:${defeated ? "#4ade80" : (unlocked ? "#fde047" : "#c084fc")};">
              ${defeated ? "👑 VANQUISHED" : (unlocked ? `⚡ RIFT UNSEALED • Lv.${b.level}` : `🔒 SEALED • REALM ${b.realmBoard}`)}
            </span>
            <button type="button" id="btn-or-drawer-close" class="modal-close-btn" style="width:24px;height:24px;font-size:0.75rem;">✕</button>
          </div>
          <div style="font-size:0.9rem;font-weight:900;color:#f8fafc;margin:2px 0;">
            ${unlocked ? b.name : `Unidentified Realm ${b.realmBoard} Sovereign`}
          </div>
          ${unlocked
            ? `<div style="font-size:0.71rem;color:#cbd5e1;margin-bottom:4px;">Aegis: <strong>${b.aegisCycle.map(p => p.join("/")).join(" → ")}</strong></div>
               <div style="font-size:0.71rem;color:#f5d0fe;line-height:1.25;"><strong>${b.relicName}</strong> — ${relRow ? relRow.effect_description : ""}</div>`
            : `<div style="font-size:0.72rem;color:#e9d5ff;font-style:italic;line-height:1.3;">🔮 Orin whispers: "${b.orinHint}"</div>`}
        </div>
      </div>
      <div style="margin-top:10px;">
        <button type="button" class="title-btn ${unlocked ? "gold" : ""}" id="btn-or-drawer-fight" style="width:100%;min-height:40px;font-size:0.8rem;" ${!unlocked ? "disabled" : ""}>
          ${!unlocked ? "🔒 SEAL INTACT" : (defeated ? `🔁 REMATCH (◆ ${b.rematchRubies})` : "⚔️ ENTER RIFT")}
        </button>
      </div>
    `;

    const dClose = drawer.querySelector("#btn-or-drawer-close");
    if (dClose) dClose.onclick = () => { drawer.classList.add("hidden"); _selectedBossId = null; };

    const dFight = drawer.querySelector("#btn-or-drawer-fight");
    if (dFight && unlocked) dFight.onclick = () => challengeBoss(b.id);

    drawer.classList.remove("hidden");
  }

  function renderHavenPins() {
    const sd = getSave();
    const modal = document.getElementById("modal-other-realm");
    if (!sd || !modal) return;
    const layer = modal.querySelector("#or-haven-pins-layer");
    if (!layer) return;

    layer.innerHTML = SUPERBOSSES.map(b => {
      const unlocked = Boolean(sd.otherRealmUnlocks[b.id]);
      const defeated = Boolean(sd.otherRealmDefeated[b.id]);
      const stateCls = defeated ? "is-vanquished" : (unlocked ? "is-unsealed" : "is-sealed");
      const iconSrc = defeated ? b.crownIcon : (unlocked ? b.bossIcon : b.sealIcon);
      return `
        <button type="button" class="or-haven-pin ${stateCls}" data-sbid="${b.id}" style="left:${b.mapPos.left};top:${b.mapPos.top};" aria-label="${unlocked ? b.name : `Realm ${b.realmBoard} Sealed Haven`}">
          <img src="${iconSrc}" alt="${unlocked ? b.name : "?"}" />
        </button>
      `;
    }).join("");

    layer.querySelectorAll(".or-haven-pin").forEach(btn => {
      btn.onclick = () => renderBossDrawer(btn.dataset.sbid);
    });
  }

  function openHubModal() {
    const sd = getSave();
    if (!sd) return;
    ensureSaveFields(sd);
    injectMythicRelicsIntoCatalog();

    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    buildHubStageDom(modal);
    closeOrinHutView();
    renderHavenPins();

    const drawer = modal.querySelector("#or-boss-drawer");
    if (drawer) {
      if (_selectedBossId) renderBossDrawer(_selectedBossId);
      else drawer.classList.add("hidden");
    }

    modal.classList.remove("hidden");
    modal.style.display = "flex";
    playLoopVideo(modal.querySelector("#or-hub-video"));
  }

  function closeHubModal() {
    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    pauseLoopVideo(modal.querySelector("#or-hub-video"));
    stopHutCrossfadeLoop();
    modal.classList.add("hidden");
    modal.style.display = "none";
  }

  function bootOtherRealm() {
    injectMythicRelicsIntoCatalog();
    guardLootSystemFromMythics();

    const btnOpen = document.getElementById("btn-other-realm");
    if (btnOpen) {
      btnOpen.innerHTML = ic("ui_other_realm", "🌌");
      btnOpen.addEventListener("click", openHubModal);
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
    closeHubModal,
    openOrinHutView,
    closeOrinHutView,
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
