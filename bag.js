// bag.js — Elementals v7.1.2 6-Tab Portrait Inventory & Board Utility Modal (Per-Hero Relic Equipping & Descriptive Relic Slugs)
(function () {
  let activeBagTab = "all";
  let selectedKey = "";
  let searchQuery = "";
  let sortMode = "tier_desc";
  let subPickerMode = null; // "DICE" | "ALLY" | "RELIC_HERO"

  function getSave() { return window.saveData || window.GameState; }
  function getTables() { return (window.GameData && window.GameData.tables) || {}; }

  const FALLBACK_SLUGS = {
    weapons: ["slot_weapon", "⚔️"],
    armor: ["slot_chest", "🛡️"],
    accessories: ["slot_ring1", "💍"],
    consumables: ["slot_consumable", "🧪"],
    relics: ["slot_relic1", "🔮"],
    summons: ["slot_relic2", "🌟"],
    gems: ["slot_ring2", "💎"]
  };
  function bagFallbackHtml(tab) {
    const pair = FALLBACK_SLUGS[tab] || ["elem_neutral", "✦"];
    return typeof window.uiIcon === "function" ? window.uiIcon(pair[0], pair[1], "bag-fb-ic") : pair[1];
  }

  function rarityRank(r) {
    const low = String(r || "").toLowerCase();
    if (low.includes("divine") || low.includes("sovereign") || low.includes("mythic")) return 5;
    if (low.includes("legend")) return 4;
    if (low.includes("epic")) return 3;
    if (low.includes("rare")) return 2;
    if (low.includes("uncommon")) return 1;
    return 0;
  }

  function rarityClass(r) {
    const rk = rarityRank(r);
    if (rk >= 4) return "rarity-legendary";
    if (rk === 3) return "rarity-epic";
    if (rk === 2) return "rarity-rare";
    if (rk === 1) return "rarity-uncommon";
    return "rarity-common";
  }

  window.stepImgFallback = function (imgEl) {
    const list = (imgEl.dataset.fallbacks || "").split("|").filter(Boolean);
    const idx = Number(imgEl.dataset.fidx || 0);
    if (idx < list.length) {
      imgEl.dataset.fidx = String(idx + 1);
      imgEl.src = list[idx];
    } else {
      imgEl.style.display = "none";
      if (imgEl.nextElementSibling) imgEl.nextElementSibling.style.display = "flex";
    }
  };

  function renderIconHtml(candidates, glyph, altText) {
    if (!candidates || !candidates.length) {
      return `<span class="bag-fallback-glyph" style="display:flex;">${glyph}</span>`;
    }
    const [first, ...rest] = candidates;
    return `
      <img class="bag-slot-img" src="${first}" alt="${altText}" data-fallbacks="${rest.join("|")}" data-fidx="0" onerror="window.stepImgFallback(this)" />
      <span class="bag-fallback-glyph" style="display:none;">${glyph}</span>
    `;
  }

  function collectOwnedBagItems() {
    const sd = getSave();
    const t = getTables();
    if (!sd) return [];
    const unlocked = (sd.armoryUnlocked && typeof sd.armoryUnlocked === "object") ? sd.armoryUnlocked : {};
    const party = sd.party || [];
    const eqWeaponIds = new Set(party.map(h => String(h.weaponId || "").toUpperCase()).filter(Boolean));
    const eqArmorIds = new Set();
    party.forEach(h => Object.values(h.armor || {}).forEach(id => { if (id) eqArmorIds.add(String(id).toUpperCase()); }));
    const eqRelicIds = new Set(
      (typeof window.getAllPartyEquippedRelicIds === "function" ? window.getAllPartyEquippedRelicIds(sd) : [])
        .map(r => String(r || "").toUpperCase())
        .filter(Boolean)
    );

    const items = [];

    // 1. Weapons (owned in armoryUnlocked, inventory.weapons, or T00 starters)
    (t.weapons || []).forEach(w => {
      const id = String(w.item_id || w.weapon_id || "").trim();
      const up = id.toUpperCase();
      const isT00 = Number(w.tier_num ?? -1) === 0 || up.endsWith("_T00");
      const owned = isT00 || unlocked[id] || unlocked[up] || eqWeaponIds.has(up) || ((sd.inventory && Array.isArray(sd.inventory.weapons)) && sd.inventory.weapons.includes(id));
      if (!owned) return;
      items.push({
        key: `weapons:${id}`, id, tab: "weapons", raw: w,
        name: w.weapon_name || w.item_name || id,
        rarity: w.rarity || "Common",
        tier: Number(w.tier_num ?? 0),
        hero: String(w.hero || "").toLowerCase(),
        qty: 1,
        equipped: eqWeaponIds.has(up),
        typeLabel: `${(w.rarity || "Standard").toUpperCase()} ${(w.weapon_type || "WEAPON").toUpperCase()} • ${String(w.hero || "").toUpperCase()}`,
        desc: w.passive_bonus ? `Passive: ${w.passive_bonus}` : `Elemental ${w.elements || ""} armament forged for ${w.hero || "party"}.`,
        stats: [
          Number(w.atk_bonus || 0) ? ["ATK BONUS", `+${w.atk_bonus}`] : null,
          Number(w.int_bonus || 0) ? ["INT BONUS", `+${w.int_bonus}`] : null,
          Number(w.def_bonus || 0) ? ["DEF BONUS", `+${w.def_bonus}`] : null,
          Number(w.spd_bonus || 0) ? ["SPD BONUS", `+${w.spd_bonus}`] : null,
          String(w.acc_bonus || "").toUpperCase() === "MASTERED" ? ["ACC", "MASTERED"] : (Number(w.acc_bonus || 0) ? ["ACC BONUS", `+${w.acc_bonus}`] : null),
          up === "WPN_MAL_T13S" ? ["CRIT", "MASTERED"] : null,
          up === "WPN_BEEFSTEW_T13S" ? ["TENACITY", "MASTERED"] : null,
          up === "WPN_LAMBCHOP_T13S" ? ["MP COST", "MASTERED"] : null,
          ["TIER", String(w.tier || `T${String(w.tier_num ?? 0).padStart(2, "0")}`)]
        ].filter(Boolean),
        icons: typeof window.getItemIconCandidates === "function" ? window.getItemIconCandidates(w, "weapons") : [`assets/weapons/${id.toLowerCase()}.png`]
      });
    });

    // 2. Armor & 3. Accessories
    (t.armor || []).forEach(a => {
      const id = String(a.item_id || a.armor_id || "").trim();
      const up = id.toUpperCase();
      const owned = unlocked[id] || unlocked[up] || eqArmorIds.has(up) || ((sd.inventory && Array.isArray(sd.inventory.armor)) && sd.inventory.armor.includes(id));
      if (!owned) return;
      const isAcc = typeof window.isAccessorySlot === "function" ? window.isAccessorySlot(a.slot) : false;
      const tab = isAcc ? "accessories" : "armor";
      const normSlot = typeof window.normalizeArmorSlotKey === "function" ? window.normalizeArmorSlotKey(a.slot) : (a.slot || "Chest");
      items.push({
        key: `${tab}:${id}`, id, tab, raw: a,
        name: a.item_name || a.armor_name || id,
        rarity: a.rarity || "Common",
        tier: Number(a.tier_num || 1),
        hero: String(a.hero || "").toLowerCase(),
        qty: 1,
        equipped: eqArmorIds.has(up),
        typeLabel: `${(a.rarity || "Common").toUpperCase()} ${normSlot.toUpperCase()} • ${String(a.hero || "").toUpperCase()}`,
        desc: a.set_name ? `${String(a.set_name).trim().replace(/\s+Set$/i, "")} Set${a.set_bonus_2pc ? ` (2pc: ${a.set_bonus_2pc})` : ""}` : `${normSlot} equipment piece.`,
        stats: [
          a.primary_stat ? [String(a.primary_stat).toUpperCase(), `+${a.primary_val}`] : null,
          a.secondary_stat ? [String(a.secondary_stat).toUpperCase(), `+${a.secondary_val}`] : null,
          ["SLOT", normSlot],
          ["TIER", `T${String(a.tier_num || 1).padStart(2, "0")}`]
        ].filter(Boolean),
        icons: typeof window.getItemIconCandidates === "function" ? window.getItemIconCandidates(a, tab) : []
      });
    });

    // 4. Consumables
    const bagMap = (sd.inventory && sd.inventory.consumables) || {};
    (t.consumables || []).forEach(c => {
      const id = String(c.item_id || c.id || "").trim();
      const qty = Number(bagMap[id] || 0);
      if (qty <= 0) return;
      const onBoard = String(c.usable_on_board || "").toLowerCase() === "true"
        || /^(itm_board_|itm_hp_|itm_mp_|itm_hybrid_|itm_revive_|itm_cure_)/.test(id);
      items.push({
        key: `consumables:${id}`, id, tab: "consumables", raw: c,
        name: c.item_name || c.name || id,
        rarity: id.startsWith("itm_board_") ? "Rare" : (Number(c.ruby_cost || 0) >= 120 ? "Epic" : "Uncommon"),
        tier: Math.max(1, Math.round(Number(c.ruby_cost || 25) / 25)),
        hero: "party",
        qty,
        equipped: false,
        usableOnBoard: onBoard,
        typeLabel: `${(c.category || "CONSUMABLE").toUpperCase()} • OWNED: ${qty}/${c.max_stack || 10}`,
        desc: c.effect_description || "Astral consumable item.",
        stats: [
          ["OWNED STACK", `${qty} / ${c.max_stack || 10}`],
          ["BOARD USE", onBoard ? "READY" : "BATTLE ONLY"]
        ],
        icons: typeof window.getItemIconCandidates === "function" ? window.getItemIconCandidates(c, "consumables") : []
      });
    });

    // 5. Mastery Relics (2 personal slots per hero, up to 8 unique relics across the party)
    (t.relics || []).forEach(r => {
      const id = String(r.relic_id || r.item_id || "").trim();
      const up = id.toUpperCase();
      const owned = unlocked[id] || unlocked[up] || eqRelicIds.has(up) || ((sd.inventory && Array.isArray(sd.inventory.relics)) && sd.inventory.relics.includes(id));
      if (!owned) return;
      const wearer = typeof window.findRelicWearer === "function" ? window.findRelicWearer(id, sd) : null;
      const wearerLabel = wearer && wearer.hero ? `${wearer.hero.name} (Relic ${wearer.slotIdx + 1})` : "";
      items.push({
        key: `relics:${id}`, id, tab: "relics", raw: r,
        name: r.relic_name || r.item_name || id,
        rarity: r.rarity || "Rare",
        tier: 10 + rarityRank(r.rarity),
        hero: wearer && wearer.hero ? String(wearer.hero.id || "party").toLowerCase() : "party",
        wearerInfo: wearer,
        qty: 1,
        equipped: Boolean(wearer),
        typeLabel: `${(r.rarity || "RARE").toUpperCase()} ${(r.element || "ASTRAL").toUpperCase()} RELIC${wearerLabel ? ` • ON ${wearerLabel.toUpperCase()}` : ""}`,
        desc: r.effect_description || "Elemental Mastery Relic (up to 2 per hero).",
        stats: [
          r.primary_stat_key ? [String(r.primary_stat_key).replace(/_/g, " ").toUpperCase(), `+${Math.round(Number(r.primary_stat_val || 0) * 100)}%`] : null,
          ["ELEMENT", r.element || "Astral"],
          ["WEARER", wearerLabel || "Unequipped"]
        ].filter(Boolean),
        icons: typeof window.getItemIconCandidates === "function" ? window.getItemIconCandidates(r, "relics") : []
      });
    });

    // 6. Superboss Prime Elemental Effigies (forged into T13-S Neon Protocol weapons at the Astral Blacksmith)
    const sbMats = (sd.superbossMaterials && typeof sd.superbossMaterials === "object") ? sd.superbossMaterials : {};
    const EFFIGY_DEFS = [
      { id: "mat_sb_extra_large_match", name: "Extra-Large Match", elem: "Fire", boss: "Ignis-Prime", icons: ["assets/materials/mat_sb_extra_large_match.png", "assets/consumables/mat_sb_extra_large_match.png", "assets/ui/icons/mat_sb_extra_large_match.png", "assets/ui/icons/elem_fire.png"] },
      { id: "mat_sb_shiny_rock", name: "Shiny Rock", elem: "Earth", boss: "Avaros", icons: ["assets/materials/mat_sb_shiny_rock.png", "assets/consumables/mat_sb_shiny_rock.png", "assets/ui/icons/mat_sb_shiny_rock.png", "assets/ui/icons/elem_earth.png"] },
      { id: "mat_sb_fake_ice_cubes", name: "Fake Ice Cubes", elem: "Ice", boss: "Chronos-Null", icons: ["assets/materials/mat_sb_fake_ice_cubes.png", "assets/consumables/mat_sb_fake_ice_cubes.png", "assets/ui/icons/mat_sb_fake_ice_cubes.png", "assets/ui/icons/elem_ice.png"] },
      { id: "mat_sb_sleeping_mask", name: "Sleeping Mask", elem: "Dark", boss: "Primordial Zero", icons: ["assets/materials/mat_sb_sleeping_mask.png", "assets/consumables/mat_sb_sleeping_mask.png", "assets/ui/icons/mat_sb_sleeping_mask.png", "assets/ui/icons/elem_dark.png"] }
    ];
    EFFIGY_DEFS.forEach(ef => {
      const q = Number(sbMats[ef.id] || 0);
      if (q <= 0) return;
      items.push({
        key: `consumables:${ef.id}`,
        id: ef.id,
        tab: "consumables",
        raw: ef,
        name: ef.name,
        rarity: "Mythic",
        tier: 14,
        hero: "party",
        qty: q,
        equipped: false,
        usableOnBoard: false,
        isForgeMaterial: true,
        typeLabel: `PRIME ELEMENTAL EFFIGY (${ef.elem.toUpperCase()}) • OWNED: ${q}`,
        desc: `Dropped by ${ef.boss}. Bring all 4 distinct Prime Elemental Effigies to the Astral Blacksmith to forge 1 Neon Protocol (T13-S) weapon of your choice!`,
        stats: [
          ["SOURCE", ef.boss],
          ["FORGE USE", "Astral Blacksmith (4 Effigies → 1 T13-S)"]
        ],
        icons: ef.icons
      });
    });

    // 7. Cooked Hearth Kitchen Meals (stored in Bag until manually eaten!)
    const cookedMap = (sd.inventory && sd.inventory.cookedMeals && typeof sd.inventory.cookedMeals === "object")
      ? sd.inventory.cookedMeals
      : {};
    Object.entries(cookedMap).forEach(([mKey, meal]) => {
      const q = Number((meal && meal.qty) || 0);
      if (q <= 0) return;
      const stars = Number(meal.stars || 0);
      const starStr = stars > 0 ? `${"★".repeat(stars)}${"☆".repeat(3 - stars)}` : "0★ Burnt";
      const iconPath = stars === 0
        ? "assets/consumables/food_charred_mess.png"
        : (window.CookingSystem && typeof window.CookingSystem.getRecipeIconPath === "function"
            ? window.CookingSystem.getRecipeIconPath(meal.recipeId)
            : `assets/consumables/${String(meal.recipeId || "").replace(/^rec_/, "food_")}.png`);
      const isCurrentlyActive = Boolean(
        sd.activeMealBuff &&
        sd.activeMealBuff.recipeId === meal.recipeId &&
        Number(sd.activeMealBuff.stars) === stars
      );
      items.push({
        key: `consumables:${mKey}`,
        id: mKey,
        tab: "consumables",
        raw: meal,
        isCookedMeal: true,
        name: stars > 0 ? `${meal.name} (${"★".repeat(stars)})` : "Charred Mess",
        rarity: stars === 3 ? "Legendary" : (stars === 2 ? "Epic" : (stars === 1 ? "Rare" : "Common")),
        tier: 5 + stars * 2,
        hero: "party",
        qty: q,
        equipped: isCurrentlyActive,
        usableOnBoard: stars > 0,
        typeLabel: `COOKED MEAL (${starStr}) • OWNED: ${q}`,
        desc: stars > 0
          ? `Eat from your Bag to grant the party: ${meal.label} (×${Number(meal.multiplier || 1).toFixed(2)} potency, lasts ${Number(meal.fightsRemaining || 1)} fight${Number(meal.fightsRemaining || 1) === 1 ? "" : "s"}).`
          : "0★ Burnt attempt — saved for The Gilded Mimic ('FOOD!')!",
        stats: [
          ["QUALITY", starStr],
          ["DURATION", stars > 0 ? `${Number(meal.fightsRemaining || 1)} Fight${Number(meal.fightsRemaining || 1) === 1 ? "" : "s"}` : "Mimic Bait"],
          ["POTENCY", stars > 0 ? `${Math.round(Number(meal.multiplier || 1) * 100)}%` : "0%"]
        ],
        icons: [iconPath, "assets/ui/icons/icon_recipe_scroll.png"]
      });
    });


    // 8. Astral Summon Stones (1 unique Summon Stone socket per hero)
    const sumCat = (window.SummonSystem && typeof window.SummonSystem.getCatalog === "function")
      ? window.SummonSystem.getCatalog()
      : (t.summons || []);
    sumCat.forEach(s => {
      const stnId = String(s.stone_id || "").trim();
      const owned = (window.SummonSystem && typeof window.SummonSystem.isSummonUnlocked === "function")
        ? window.SummonSystem.isSummonUnlocked(stnId, sd)
        : Boolean(unlocked[stnId] || unlocked[stnId.toUpperCase()]);
      if (!owned) return;
      const wearer = (window.SummonSystem && typeof window.SummonSystem.findStoneWearer === "function")
        ? window.SummonSystem.findStoneWearer(stnId, sd)
        : null;
      const wearerLabel = wearer && wearer.hero ? wearer.hero.name : "";
      const sIcons = (window.SummonSystem && typeof window.SummonSystem.getStoneIconCandidates === "function")
        ? window.SummonSystem.getStoneIconCandidates(s)
        : [`assets/summons/stones/${stnId.toLowerCase()}.png`];
      items.push({
        key: `summons:${stnId}`,
        id: stnId,
        tab: "summons",
        raw: s,
        name: `${s.stone_name} (${s.summon_name})`,
        rarity: "Mythic",
        tier: 13 + Number(s.board_gate || 1),
        hero: wearer && wearer.hero ? String(wearer.hero.id || "party").toLowerCase() : "party",
        wearerInfo: wearer,
        qty: 1,
        equipped: Boolean(wearer),
        typeLabel: `ASTRAL SUMMON STONE (${String(s.element || "").toUpperCase()}) • BOARD ${s.board_gate || 1}${wearerLabel ? ` • ON ${wearerLabel.toUpperCase()}` : ""}`,
        desc: `Passive: ${s.passive_summary} • Astral Call (${s.mp_cost} MP): ${s.call_name} — ${s.call_effect}`,
        stats: [
          ["SUMMON", s.summon_name || ""],
          ["ELEMENT", `${s.element || "Astral"} (${s.mp_cost || 30} MP)`],
          ["ASTRAL CALL", `${s.call_name} (${s.power_mult}x)`],
          ["WEARER", wearerLabel || "Unattuned"]
        ],
        icons: sIcons
      });
    });

    // 9. Astral Gemstones (Bag stacks + Socketed count + inline 3-to-1 Gemcutting & Hero Socketing)
    if (window.GemSystem && typeof window.GemSystem.getCatalog === "function") {
      const gemCat = window.GemSystem.getCatalog();
      const nextTierMap = {};
      gemCat.forEach(g => { if (g.cut_from_id) nextTierMap[String(g.cut_from_id).toLowerCase()] = g; });
      gemCat.forEach(g => {
        const gid = String(g.gem_id || "").trim().toLowerCase();
        const bagQty = window.GemSystem.getBagGemQty(gid, sd);
        let socketedList = [];
        (sd.party || []).forEach((h, hIdx) => {
          const unlockedSocks = window.GemSystem.getHeroUnlockedSocketCount(h, sd);
          const socks = window.GemSystem.ensureHeroGemSockets(h);
          for (let sIdx = 0; sIdx < unlockedSocks; sIdx++) {
            if (socks[sIdx] && String(socks[sIdx]).toLowerCase() === gid) {
              socketedList.push({ hero: h, heroIdx: hIdx, socketIdx: sIdx });
            }
          }
        });
        if (bagQty <= 0 && socketedList.length <= 0) return;
        const nextGem = nextTierMap[gid] || null;
        const cutCost = nextGem ? window.GemSystem.getEffectiveCutCost(nextGem, sd) : 0;
        const wearerSummary = socketedList.length
          ? socketedList.map(x => `${x.hero.name} #${x.socketIdx + 1}`).join(", ")
          : "Unsocketed";
        items.push({
          key: `gems:${gid}`,
          id: gid,
          tab: "gems",
          raw: g,
          name: g.gem_name,
          rarity: g.rarity || "Uncommon",
          tier: Number(g.tier_num || 1) * 4,
          hero: "party",
          qty: bagQty,
          bagQty,
          socketedList,
          nextGem,
          cutCost,
          equipped: socketedList.length > 0 && bagQty === 0,
          typeLabel: `${String(g.tier_label || "GEM").toUpperCase()} GEMSTONE • IN BAG: ${bagQty}${socketedList.length ? ` • SOCKETED: ${socketedList.length}` : ""}`,
          desc: `${g.stat_summary} — ${g.lore_blurb || ""}${nextGem ? ` (Combine 3× → 1× ${nextGem.gem_name} for ◆ ${cutCost})` : " (Master-Cut Sovereign Gem!)"}`,
          stats: [
            ["FAMILY", `${g.gem_family} (${g.tier_label})`],
            ["BONUS", g.stat_summary],
            ["IN BAG", String(bagQty)],
            ["SOCKETED", wearerSummary]
          ],
          icons: window.GemSystem.getGemIconCandidates(g)
        });
      });
    }

    return items;
  }

  function consumeOne(itemId) {
    const sd = getSave();
    if (!sd || !sd.inventory || !sd.inventory.consumables) return false;
    const cur = Number(sd.inventory.consumables[itemId] || 0);
    if (cur <= 0) return false;
    if (/^itm_board_/.test(String(itemId || "")) && window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function") {
      const cp = window.AchievementSystem.getEquippedCosmeticPassives(sd).stats || {};
      const saveBoardPct = Math.min(90, Number(cp.saveBoardUtilPct || 0));
      if (saveBoardPct > 0 && Math.random() * 100 < saveBoardPct) {
        window._lastBoardUtilSaved = true;
        return true;
      }
    }
    window._lastBoardUtilSaved = false;
    sd.inventory.consumables[itemId] = cur - 1;
    if (sd.inventory.consumables[itemId] <= 0) delete sd.inventory.consumables[itemId];
    return true;
  }

  function getBoardTargetBlockReason(itemId, ally) {
    if (!ally) return "Invalid target";
    const hp = Number(ally.hp || 0);
    const maxHp = Number(ally.maxHp || 1);
    const mp = Number(ally.mp || 0);
    const maxMp = Number(ally.maxMp || 0);
    const isRevive = /^itm_revive_/.test(itemId);
    const isHpPot = /^itm_hp_/.test(itemId);
    const isMpPot = /^itm_mp_/.test(itemId);
    const isHybridPot = /^itm_hybrid_/.test(itemId);
    if (isRevive) {
      return hp > 0 ? "Alive" : null;
    }
    if (isHpPot) {
      if (hp <= 0) return "KO'd";
      if (hp >= maxHp) return "HP Full";
    }
    if (isMpPot) {
      if (hp <= 0) return "KO'd";
      if (mp >= maxMp) return "MP Full";
    }
    if (isHybridPot) {
      if (hp <= 0) return "KO'd";
      if (hp >= maxHp && mp >= maxMp) return "Full";
    }
    return null;
  }

  function activateBoardConsumable(item, chosenArg = null) {
    const sd = getSave();
    if (!sd) return;
    if (item && item.isCookedMeal) {
      const cookedMap = sd.inventory && sd.inventory.cookedMeals;
      const entry = cookedMap && cookedMap[item.id];
      if (!entry || Number(entry.qty || 0) <= 0 || Number(entry.stars || 0) <= 0) return;

      const cpMeal = (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function")
        ? (window.AchievementSystem.getEquippedCosmeticPassives(sd).stats || {})
        : {};
      const saveMealPct = Math.min(90, Number(cpMeal.saveMealOnEatPct || 0));
      const savedPortion = saveMealPct > 0 && (Math.random() * 100 < saveMealPct);
      if (!savedPortion) {
        entry.qty = Number(entry.qty) - 1;
        if (entry.qty <= 0) delete cookedMap[item.id];
      }

      const eatPotencyPct = Number(cpMeal.eatMealPotencyPct || 0);
      const potFactor = eatPotencyPct > 0 ? (1 + eatPotencyPct / 100) : 1.0;
      const scaledStats = {};
      Object.entries(entry.stats || {}).forEach(([sk, sv]) => {
        const nVal = Number(sv || 0);
        scaledStats[sk] = sk === "status_resist_poison_bleed" ? nVal : Math.round(nVal * potFactor * 100) / 100;
      });
      const extraFightsOnEat = Number(cpMeal.eatMealExtraFight || 0);
      const totalFights = Math.max(1, Number(entry.fightsRemaining || 1) + extraFightsOnEat);

      sd.activeMealBuff = {
        recipeId: entry.recipeId,
        name: entry.name,
        stars: entry.stars,
        multiplier: Math.round(Number(entry.multiplier || 1) * potFactor * 1000) / 1000,
        buffCode: entry.buffCode,
        stats: scaledStats,
        label: entry.label,
        fightsRemaining: totalFights
      };
      if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
      if (typeof window.updateBoardHud === "function") window.updateBoardHud();
      if (typeof window.showToast === "function") {
        const extraTags = [];
        if (savedPortion) extraTags.push("✨ Portion Saved!");
        if (extraFightsOnEat > 0) extraTags.push(`${totalFights} Fights`);
        if (eatPotencyPct > 0) extraTags.push(`+${eatPotencyPct}% Potency`);
        window.showToast(`🍲 Ate ${entry.name} (${"★".repeat(entry.stars)})! ${entry.label}${extraTags.length ? ` • ${extraTags.join(" • ")}` : ""}`);
      }
      render();
      return;
    }
    if (!sd.pendingModifiers) sd.pendingModifiers = {};
    const pm = sd.pendingModifiers;
    const id = item.id;

    if (id === "itm_board_01") {
      if (!chosenArg) { subPickerMode = "DICE"; render(); return; }
      if (!consumeOne(id)) return;
      pm.forcedNextDiceRoll = Number(chosenArg);
      subPickerMode = null;
      if (window.AchievementSystem && typeof window.AchievementSystem.recordBoardUtilityUsed === "function") window.AchievementSystem.recordBoardUtilityUsed();
      if (typeof window.showToast === "function") window.showToast(`🎲 Loaded 1d6 armed! Next roll locked to ${chosenArg}${window._lastBoardUtilSaved ? " (✨ Item Saved!)" : ""}.`);
    } else if (id === "itm_board_02") {
      if (pm.wardOfPassageActive) {
        if (typeof window.showToast === "function") window.showToast("🛡️ Ward of Passage is already armed!");
        return;
      }
      if (!consumeOne(id)) return;
      pm.wardOfPassageActive = true;
      if (window.AchievementSystem && typeof window.AchievementSystem.recordBoardUtilityUsed === "function") window.AchievementSystem.recordBoardUtilityUsed();
      if (typeof window.showToast === "function") window.showToast(`🛡️ Ward of Passage armed! Next Hazard penalty shatters${window._lastBoardUtilSaved ? " (✨ Item Saved!)" : ""}.`);
    } else if (id === "itm_board_03") {
      if (!consumeOne(id)) return;
      pm.nextMoveBonus = Number(pm.nextMoveBonus || 0) + 3;
      if (window.AchievementSystem && typeof window.AchievementSystem.recordBoardUtilityUsed === "function") window.AchievementSystem.recordBoardUtilityUsed();
      if (typeof window.showToast === "function") window.showToast(`🥾 Zephyr Boots! +3 tiles added to your next roll${window._lastBoardUtilSaved ? " (✨ Item Saved!)" : ""}.`);
    } else if (id === "itm_board_04") {
      if (!consumeOne(id)) return;
      pm.doubleRubyTilesRemaining = Number(pm.doubleRubyTilesRemaining || 0) + 3;
      if (window.AchievementSystem && typeof window.AchievementSystem.recordBoardUtilityUsed === "function") window.AchievementSystem.recordBoardUtilityUsed();
      if (typeof window.showToast === "function") window.showToast(`🧲 Fortune's Magnet! 2x Ruby rewards for the next ${pm.doubleRubyTilesRemaining} reward tiles${window._lastBoardUtilSaved ? " (✨ Item Saved!)" : ""}.`);
    } else if (id === "itm_revive_02" || id === "itm_cure_02") {
      if (id === "itm_revive_02") {
        const koAllies = (sd.party || []).filter(h => Number(h.hp || 0) <= 0);
        if (!koAllies.length) {
          if (typeof window.showToast === "function") window.showToast("No KO'd party members to revive!");
          return;
        }
        if (!consumeOne(id)) return;
        koAllies.forEach(h => { h.hp = h.maxHp; h.mp = h.maxMp; h.stance = "idle"; });
        if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("REVIVE");
        if (typeof window.showToast === "function") window.showToast(`✨ Used ${item.name} — revived ${koAllies.length} KO'd ${koAllies.length === 1 ? "ally" : "allies"}!`);
      } else {
        if (!consumeOne(id)) return;
        (sd.party || []).forEach(h => { h.statuses = (h.statuses || []).filter(st => ["sts_stone_guard", "sts_null_ward", "sts_empower", "sts_radiant_regen", "sts_haste"].includes(st.id)); });
        if (typeof window.showToast === "function") window.showToast(`✨ Used ${item.name} on the entire party!`);
      }
    } else {
      if (chosenArg === null) { subPickerMode = "ALLY"; render(); return; }
      const ally = (sd.party || [])[Number(chosenArg)];
      if (!ally) return;
      const blockReason = getBoardTargetBlockReason(id, ally);
      if (blockReason) {
        if (typeof window.showToast === "function") {
          window.showToast(
            id === "itm_revive_01"
              ? `${ally.name} is not KO'd!`
              : `${ally.name} cannot be targeted (${blockReason})!`
          );
        }
        return;
      }
      if (!consumeOne(id)) return;
      if (id === "itm_hp_01") ally.hp = Math.min(ally.maxHp, (ally.hp || 0) + Math.round(ally.maxHp * 0.35));
      else if (id === "itm_hp_02") ally.hp = Math.min(ally.maxHp, (ally.hp || 0) + Math.round(ally.maxHp * 0.70));
      else if (id === "itm_hp_03") ally.hp = ally.maxHp;
      else if (id === "itm_mp_01") ally.mp = Math.min(ally.maxMp, (ally.mp || 0) + Math.round(ally.maxMp * 0.35));
      else if (id === "itm_mp_02") ally.mp = Math.min(ally.maxMp, (ally.mp || 0) + Math.round(ally.maxMp * 0.70));
      else if (id === "itm_hybrid_01") {
        ally.hp = Math.min(ally.maxHp, (ally.hp || 0) + Math.round(ally.maxHp * 0.50));
        ally.mp = Math.min(ally.maxMp, (ally.mp || 0) + Math.round(ally.maxMp * 0.50));
      } else if (id === "itm_revive_01") {
        ally.hp = Math.max(1, Math.round(ally.maxHp * 0.50));
        ally.mp = Math.max(ally.mp || 0, Math.round(ally.maxMp * 0.25));
        ally.stance = "idle";
        if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("REVIVE");
      } else if (id === "itm_cure_01") {
        ally.statuses = (ally.statuses || []).filter(st => ["sts_stone_guard", "sts_null_ward", "sts_empower", "sts_radiant_regen", "sts_haste"].includes(st.id));
      }
      subPickerMode = null;
      if (typeof window.showToast === "function") window.showToast(`💚 Used ${item.name} on ${ally.name}!`);
    }

    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();
    render();
  }

  function render() {
    const sd = getSave();
    const rubyEl = document.getElementById("bag-ruby-val");
    if (rubyEl && sd) rubyEl.textContent = String(sd.rubies || 0);

    document.querySelectorAll("#bag-tabs .bag-tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.bagtab === activeBagTab);
    });

    const allItems = collectOwnedBagItems();
    let filtered = activeBagTab === "all" ? allItems : allItems.filter(it => it.tab === activeBagTab);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(it => it.name.toLowerCase().includes(q) || it.typeLabel.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q));
    }

    filtered.sort((a, b) => {
      if (sortMode === "rarity_desc") return (rarityRank(b.rarity) - rarityRank(a.rarity)) || (b.tier - a.tier);
      if (sortMode === "hero") return a.hero.localeCompare(b.hero) || (b.tier - a.tier);
      if (sortMode === "name") return a.name.localeCompare(b.name);
      return (b.tier - a.tier) || (rarityRank(b.rarity) - rarityRank(a.rarity));
    });

    const sel = filtered.find(it => it.key === selectedKey) || allItems.find(it => it.key === selectedKey) || filtered[0] || null;
    if (sel) selectedKey = sel.key;

    const gridEl = document.getElementById("bag-grid");
    if (gridEl) {
      if (!filtered.length) {
        gridEl.innerHTML = `<div class="bag-empty-note" style="grid-column:1 / -1;text-align:center;padding:18px 8px;color:#94a3b8;font-size:0.76rem;">No items in this tab yet.</div>`;
      } else {
        gridEl.innerHTML = filtered.map(it => `
          <button type="button" class="bag-slot-cell ${rarityClass(it.rarity)} ${sel && sel.key === it.key ? "selected" : ""}" data-bkey="${it.key}">
            ${renderIconHtml(it.icons, bagFallbackHtml(it.tab), it.name)}
            ${it.equipped ? `<span class="bag-eq-badge">E</span>` : ""}
            ${it.qty > 1 ? `<span class="bag-qty-badge">${it.qty}</span>` : ""}
          </button>
        `).join("");
        gridEl.querySelectorAll(".bag-slot-cell").forEach(cell => {
          cell.onclick = () => {
            selectedKey = cell.dataset.bkey;
            subPickerMode = null;
            render();
          };
        });
      }
    }

    const cntEl = document.getElementById("bag-count-label");
    if (cntEl) cntEl.textContent = `${filtered.length} / ${allItems.length} Items`;

    const modsEl = document.getElementById("bag-active-mods-label");
    if (modsEl && sd && sd.pendingModifiers) {
      const pm = sd.pendingModifiers;
      const tags = [];
      if (pm.forcedNextDiceRoll) tags.push(`🎲${pm.forcedNextDiceRoll}`);
      if (pm.wardOfPassageActive) tags.push("🛡️Ward");
      if (pm.nextMoveBonus) tags.push(`🥾+${pm.nextMoveBonus}`);
      if (pm.doubleRubyTilesRemaining) tags.push(`🧲2x(${pm.doubleRubyTilesRemaining})`);
      modsEl.textContent = tags.length ? `Armed: ${tags.join(" • ")}` : "";
    }

    const artEl = document.getElementById("bag-detail-art");
    const nameEl = document.getElementById("bag-detail-name");
    const typeEl = document.getElementById("bag-detail-type");
    const descEl = document.getElementById("bag-detail-desc");
    const statsEl = document.getElementById("bag-detail-stats");
    const subEl = document.getElementById("bag-subpicker");
    const actBtn = document.getElementById("btn-bag-primary-action");

    if (!sel) {
      if (artEl) { artEl.className = "bag-detail-art rarity-common"; artEl.innerHTML = `<span class="bag-fallback-glyph" style="display:flex;">${typeof window.uiIcon === "function" ? window.uiIcon("ui_bag", "🎒", "bag-fb-ic") : "🎒"}</span>`; }
      if (nameEl) nameEl.textContent = "Empty Category";
      if (typeEl) typeEl.textContent = "NO ITEMS FOUND";
      if (descEl) descEl.textContent = "Visit Barnaby's Emporium, claim Board Chests, or defeat monsters to expand your inventory.";
      if (statsEl) statsEl.innerHTML = "";
      if (subEl) subEl.classList.add("hidden");
      if (actBtn) { actBtn.textContent = "NO ITEM"; actBtn.disabled = true; actBtn.onclick = null; }
      return;
    }

    if (artEl) {
      artEl.className = `bag-detail-art ${rarityClass(sel.rarity)}`;
      artEl.innerHTML = renderIconHtml(sel.icons, bagFallbackHtml(sel.tab), sel.name);
    }
    if (nameEl) nameEl.textContent = sel.name;
    if (typeEl) typeEl.textContent = sel.typeLabel;
    if (descEl) descEl.textContent = sel.desc;
    if (statsEl) {
      statsEl.innerHTML = (sel.stats || []).map(([k, v]) => `
        <div class="bag-stat-line"><span>${k}</span><strong>${v}</strong></div>
      `).join("");
    }

    if (subEl) {
      if (subPickerMode === "DICE" && sel.id === "itm_board_01") {
        subEl.classList.remove("hidden");
        subEl.innerHTML = `<div class="bag-sub-title">Choose Next 1d6 Face:</div><div class="bag-dice-row">${[1,2,3,4,5,6].map(n => `<button type="button" class="bag-mini-choice" data-dface="${n}">🎲 ${n}</button>`).join("")}</div>`;
        subEl.querySelectorAll("[data-dface]").forEach(b => { b.onclick = () => activateBoardConsumable(sel, Number(b.dataset.dface)); });
      } else if (subPickerMode === "ALLY" && sel.tab === "consumables") {
        subEl.classList.remove("hidden");
        subEl.innerHTML = `<div class="bag-sub-title">Use ${sel.name} on Who?</div><div class="bag-ally-row">${(sd.party || []).map((h, i) => {
          const reason = getBoardTargetBlockReason(sel.id, h);
          const disAttr = reason ? ' disabled style="opacity:0.45;cursor:not-allowed;"' : "";
          const badge = reason ? ` • ${reason}` : "";
          return `<button type="button" class="bag-mini-choice" data-aidx="${i}"${disAttr}>${h.name}<br><small>${h.hp}/${h.maxHp} HP • ${h.mp}/${h.maxMp} MP${badge}</small></button>`;
        }).join("")}</div>`;
        subEl.querySelectorAll("[data-aidx]:not([disabled])").forEach(b => { b.onclick = () => activateBoardConsumable(sel, Number(b.dataset.aidx)); });
      } else if (subPickerMode === "RELIC_HERO" && sel.tab === "relics") {
        subEl.classList.remove("hidden");
        const curWearerIdx = sel.wearerInfo ? Number(sel.wearerInfo.heroIdx) : -1;
        subEl.innerHTML = `
          <div class="bag-sub-title">${sel.equipped ? `Move or Unequip ${sel.name}:` : `Equip ${sel.name} on Which Hero?`}</div>
          <div class="bag-ally-row">
            ${(sd.party || []).map((h, i) => {
              const slots = Array.isArray(h.relics) ? h.relics : [null, null];
              const usedCnt = (slots[0] ? 1 : 0) + (slots[1] ? 1 : 0);
              const isWearingThis = i === curWearerIdx;
              const subTxt = isWearingThis ? "✓ Wearing — Tap to Unequip" : `Relics: ${usedCnt}/2 Equipped`;
              return `<button type="button" class="bag-mini-choice" style="${isWearingThis ? "border-color:#fde047;color:#fef08a;" : ""}" data-rhidx="${i}">${h.name}<br><small>${subTxt}</small></button>`;
            }).join("")}
          </div>
        `;
        subEl.querySelectorAll("[data-rhidx]").forEach(b => {
          b.onclick = () => {
            const hIdx = Number(b.dataset.rhidx);
            if (typeof window.equipUnlockedItem === "function") {
              const res = window.equipUnlockedItem(sel.id, hIdx);
              if (res && res.label && typeof window.showToast === "function") window.showToast(`⚡ ${res.label}`);
              if (typeof window.updateBoardHud === "function") window.updateBoardHud();
            }
            subPickerMode = null;
            render();
          };
        });      } else if (subPickerMode === "SUMMON_HERO" && sel.tab === "summons") {
        subEl.classList.remove("hidden");
        const curWearerIdx = sel.wearerInfo ? Number(sel.wearerInfo.heroIdx) : -1;
        subEl.innerHTML = `
          <div class="bag-sub-title">${sel.equipped ? `Move or Unattune ${sel.name}:` : `Attune ${sel.name} to Which Hero?`}</div>
          <div class="bag-ally-row">
            ${(sd.party || []).map((h, i) => {
              const curStone = h.summonStoneId && window.SummonSystem ? window.SummonSystem.findSummon(h.summonStoneId) : null;
              const isWearingThis = i === curWearerIdx;
              const subTxt = isWearingThis
                ? "✓ Attuned — Tap to Unequip"
                : (curStone ? `Replaces: ${curStone.stone_name}` : "Summon Socket: Open");
              return `<button type="button" class="bag-mini-choice" style="${isWearingThis ? "border-color:#fde047;color:#fef08a;" : ""}" data-shidx="${i}">${h.name}<br><small>${subTxt}</small></button>`;
            }).join("")}
          </div>
        `;
        subEl.querySelectorAll("[data-shidx]").forEach(btn => {
          btn.onclick = () => {
            const hIdx = Number(btn.dataset.shidx);
            if (typeof window.equipUnlockedItem === "function") {
              const res = window.equipUnlockedItem(sel.id, hIdx);
              if (res && res.label && typeof window.showToast === "function") window.showToast(`🌟 ${res.label}`);
              if (typeof window.updateBoardHud === "function") window.updateBoardHud();
            }
            subPickerMode = null;
            render();
          };
        });
      } else if (subPickerMode === "GEM_HERO" && sel.tab === "gems" && window.GemSystem) {
        subEl.classList.remove("hidden");
        const canCutOne = Boolean(sel.nextGem && sel.bagQty >= 3 && Number(sd.rubies || 0) >= sel.cutCost);
        const cutBarHtml = sel.nextGem
          ? `<div style="margin-bottom:6px;display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 7px;border-radius:8px;background:rgba(8,47,73,0.45);border:1px solid #38bdf8;">
              <span style="font-size:0.65rem;color:#e0f2fe;">✂️ <strong>3× ${sel.name}</strong> → <strong style="color:#fde047;">1× ${sel.nextGem.gem_name}</strong></span>
              <button type="button" class="hud-chip-btn" id="btn-bag-cut-gem-now" ${!canCutOne ? "disabled" : ""} style="font-size:0.62rem;padding:3px 8px;border-color:#fde047;color:#fef08a;">CUT (◆ ${sel.cutCost})</button>
            </div>`
          : "";
        const unsockHtml = (sel.socketedList && sel.socketedList.length)
          ? `<div style="margin-bottom:6px;display:flex;flex-wrap:wrap;gap:4px;">
              ${sel.socketedList.map(ent => `<button type="button" class="bag-mini-choice" data-gunsock-h="${ent.heroIdx}" data-gunsock-s="${ent.socketIdx}" style="border-color:#f87171;color:#fecaca;">Unsocket ${ent.hero.name} #${ent.socketIdx + 1}</button>`).join("")}
            </div>`
          : "";
        subEl.innerHTML = `
          ${cutBarHtml}
          ${unsockHtml}
          <div class="bag-sub-title">${sel.bagQty > 0 ? `Socket ${sel.name} on Which Hero? (Bag: ${sel.bagQty})` : `No ${sel.name} left in Bag (Unsocket above to move or cut)`}</div>
          <div class="bag-ally-row">
            ${(sd.party || []).map((h, i) => {
              const mInfo = window.GemSystem.getNextSocketMilestoneInfo(h, sd);
              const socks = window.GemSystem.ensureHeroGemSockets(h);
              const filled = socks.slice(0, mInfo.unlockedSockets).filter(Boolean).length;
              const locked = mInfo.unlockedSockets <= 0;
              const subTxt = locked
                ? `🔒 ${mInfo.totalTemper}/10 Tempers`
                : `Sockets: ${filled}/${mInfo.unlockedSockets} Used`;
              return `<button type="button" class="bag-mini-choice" data-ghidx="${i}" ${locked || sel.bagQty <= 0 ? "disabled" : ""}>${h.name}<br><small>${subTxt}</small></button>`;
            }).join("")}
          </div>
        `;
        const cutNowBtn = subEl.querySelector("#btn-bag-cut-gem-now");
        if (cutNowBtn && sel.nextGem) {
          cutNowBtn.onclick = () => {
            const res = window.GemSystem.cutGem(sel.nextGem.gem_id, 1, sd);
            if (typeof window.showToast === "function") window.showToast(res.ok ? res.label : res.reason);
            if (res.ok && window.GemSystem.getBagGemQty(sel.id, sd) <= 0) {
              selectedKey = `gems:${sel.nextGem.gem_id}`;
              subPickerMode = null;
            }
            render();
          };
        }
        subEl.querySelectorAll("[data-gunsock-h]").forEach(uBtn => {
          uBtn.onclick = () => {
            const res = window.GemSystem.unsocketGemFromHero(Number(uBtn.dataset.gunsockH), Number(uBtn.dataset.gunsockS), sd);
            if (typeof window.showToast === "function") window.showToast(res.ok ? `💎 ${res.label}` : res.reason);
            render();
          };
        });
        subEl.querySelectorAll("[data-ghidx]").forEach(btn => {
          btn.onclick = () => {
            const hIdx = Number(btn.dataset.ghidx);
            const res = window.GemSystem.socketGemOnHero(sel.id, hIdx, null, sd);
            if (typeof window.showToast === "function") window.showToast(res.ok ? `💎 ${res.label}` : res.reason);
            if (window.GemSystem.getBagGemQty(sel.id, sd) <= 0) subPickerMode = null;
            render();
          };
        });
      } else {
        subEl.classList.add("hidden");
        subEl.innerHTML = "";
      }
    }

    if (actBtn) {
      if (sel.tab === "consumables") {
        if (sel.isForgeMaterial) {
          actBtn.textContent = "FORGE AT ASTRAL BLACKSMITH";
          actBtn.disabled = true;
          actBtn.onclick = null;
        } else if (!sel.usableOnBoard) {
          actBtn.textContent = "BATTLE ONLY";
          actBtn.disabled = true;
          actBtn.onclick = null;
        } else {
          actBtn.textContent = subPickerMode ? "CANCEL SELECTION" : "USE ITEM";
          actBtn.disabled = false;
          actBtn.onclick = () => {
            if (subPickerMode) { subPickerMode = null; render(); }
            else activateBoardConsumable(sel, null);
          };
        }
      } else if (sel.tab === "gems") {
        const canCutTag = sel.nextGem && sel.bagQty >= 3 ? " / CUT 3→1" : "";
        actBtn.textContent = subPickerMode === "GEM_HERO"
          ? "CLOSE GEM OPTIONS"
          : (sel.bagQty > 0 ? `SOCKET ON HERO${canCutTag}...` : "MANAGE SOCKETED GEM...");
        actBtn.disabled = false;
        actBtn.onclick = () => {
          subPickerMode = subPickerMode === "GEM_HERO" ? null : "GEM_HERO";
          render();
        };
      } else if (sel.tab === "summons") {
        const wName = sel.wearerInfo && sel.wearerInfo.hero ? sel.wearerInfo.hero.name.toUpperCase() : "";
        actBtn.textContent = subPickerMode === "SUMMON_HERO"
          ? "CANCEL SELECTION"
          : (sel.equipped ? `CHANGE / UNEQUIP (${wName})` : "ATTUNE TO HERO...");
        actBtn.disabled = false;
        actBtn.onclick = () => {
          subPickerMode = subPickerMode === "SUMMON_HERO" ? null : "SUMMON_HERO";
          render();
        };
      } else if (sel.tab === "relics") {
        const wName = sel.wearerInfo && sel.wearerInfo.hero ? sel.wearerInfo.hero.name.toUpperCase() : "";
        actBtn.textContent = subPickerMode === "RELIC_HERO"
          ? "CANCEL SELECTION"
          : (sel.equipped ? `CHANGE / UNEQUIP (${wName})` : "EQUIP ON HERO...");
        actBtn.disabled = false;
        actBtn.onclick = () => {
          subPickerMode = subPickerMode === "RELIC_HERO" ? null : "RELIC_HERO";
          render();
        };
      } else {
        actBtn.textContent = sel.equipped ? "EQUIPPED" : "EQUIP";
        actBtn.disabled = sel.equipped;
        actBtn.onclick = () => {
          if (typeof window.equipUnlockedItem === "function") {
            const res = window.equipUnlockedItem(sel.id);
            if (res && res.label && typeof window.showToast === "function") window.showToast(`⚡ ${res.label}`);
            if (typeof window.updateBoardHud === "function") window.updateBoardHud();
            render();
          }
        };
      }
    }
  }

  function open(initialTab = "all") {
    const modal = document.getElementById("modal-bag");
    if (!modal) return;
    activeBagTab = initialTab || "all";
    subPickerMode = null;
    modal.classList.remove("hidden");
    modal.style.display = "flex";

    document.querySelectorAll("#bag-tabs .bag-tab-btn").forEach(btn => {
      btn.onclick = () => { activeBagTab = btn.dataset.bagtab || "all"; subPickerMode = null; render(); };
    });
    const closeBtn = document.getElementById("btn-close-bag");
    if (closeBtn) closeBtn.onclick = close;
    modal.onclick = (ev) => { if (ev.target === modal) close(); };
    const searchEl = document.getElementById("bag-search-input");
    if (searchEl) searchEl.oninput = () => { searchQuery = searchEl.value.trim(); render(); };
    const sortEl = document.getElementById("bag-sort-select");
    if (sortEl) sortEl.onchange = () => { sortMode = sortEl.value; render(); };

    render();
  }

  function close() {
    const modal = document.getElementById("modal-bag");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.style.display = "none";
  }

  window.BagModal = { open, close, render };
})();