// loot.js — Elementals v7.0 Loot Engine, Chests, Mimics, Armory Milestones & Combat Spoils Bridge (Patched)

const LootSystem = (() => {
  function getTables() {
    return (window.GameData && window.GameData.tables) || {};
  }

  function getSave() {
    return window.saveData || window.GameState || window.gameState;
  }

  // Schema Normalization Helpers (elementals_equipment_v6.3.csv, weapons_v6.5.csv, mastery_relics_v6.5.csv)
  function getItemTier(row) {
    return Number(row.tier_num ?? row.tier ?? 1);
  }

  function getItemRubyCost(row) {
    return Math.max(0, Math.round(Number(row.ruby_cost ?? row.shop_cost_rubies ?? row.shop_price_rubies ?? 20)));
  }

  function getItemHeroId(row) {
    const raw = String(row.hero_id ?? row.hero ?? "").trim().toLowerCase();
    if (!raw || raw === "any") return "any";
    return raw.startsWith("hero_") ? raw : `hero_${raw}`;
  }

  function isOwnedInArmory(itemId) {
    const sd = getSave();
    if (!sd || !itemId) return false;
    if (sd.armoryUnlocked && sd.armoryUnlocked[itemId]) return true;
    const inv = sd.inventory || {};
    return (
      (Array.isArray(inv.weapons) && inv.weapons.includes(itemId)) ||
      (Array.isArray(inv.armor) && inv.armor.includes(itemId)) ||
      (Array.isArray(inv.relics) && inv.relics.includes(itemId))
    );
  }

  function getUnlockedArmorCount() {
    const sd = getSave();
    if (!sd) return 0;
    const armorRows = getTables().armor || [];
    const armorIds = new Set(armorRows.map(r => String(r.item_id || r.armor_id || "").trim()).filter(Boolean));
    let count = 0;
    if (sd.armoryUnlocked && typeof sd.armoryUnlocked === "object") {
      Object.keys(sd.armoryUnlocked).forEach(id => {
        if (sd.armoryUnlocked[id] && (armorIds.has(id) || id.toUpperCase().startsWith("EQ_") || id.toUpperCase().startsWith("ARM_"))) {
          count++;
        }
      });
    }
    return count;
  }

  // Canonical 468-piece Armory Milestones from forge_and_economy.csv (117 / 234 / 351 / 468)
  function getArmoryMilestoneBonuses() {
    const unlockedCount = getUnlockedArmorCount();
    const econ = getTables().forge_and_economy || [];
    const milestones = econ
      .filter(r => String(r.system || "").toLowerCase() === "armory_milestone")
      .sort((a, b) => Number(a.rank_or_tier || 0) - Number(b.rank_or_tier || 0));

    const thresholds = milestones.length >= 4
      ? milestones.map(m => Number(m.rank_or_tier))
      : [117, 234, 351, 468];

    let tierReached = 0;
    thresholds.forEach((th, idx) => {
      if (unlockedCount >= th) tierReached = idx + 1;
    });

    const rubyBonusMap = [0, 0.10, 0.15, 0.20, 0.30];
    const statBonusMap = [0, 0.05, 0.10, 0.15, 0.20];
    return {
      unlockedCount,
      totalPieces: thresholds[3] || 468,
      tierReached,
      rubyDropBonusPct: rubyBonusMap[tierReached] || 0,
      allStatBonusPct: statBonusMap[tierReached] || 0
    };
  }

  function findItemRecord(itemId) {
    if (!itemId) return null;
    const idUpper = String(itemId).trim().toUpperCase();
    const t = getTables();

    const pools = [
      { list: t.weapons || [], cat: "weapon" },
      { list: t.armor || [], cat: "armor" },
      { list: t.relics || [], cat: "relic" },
      { list: t.consumables || [], cat: "consumable" }
    ];

    for (const p of pools) {
      const hit = p.list.find(row => {
        const rid = String(row.item_id || row.weapon_id || row.armor_id || row.relic_id || row.consumable_id || "").trim().toUpperCase();
        return rid === idUpper;
      });
      if (hit) {
        return {
          category: p.cat,
          id: hit.item_id || hit.weapon_id || hit.armor_id || hit.relic_id || hit.consumable_id || itemId,
          name: hit.item_name || hit.weapon_name || hit.armor_name || hit.relic_name || hit.name || itemId,
          rarity: hit.rarity || "Common",
          tier: getItemTier(hit),
          rubyCost: getItemRubyCost(hit),
          heroId: getItemHeroId(hit),
          raw: hit
        };
      }
    }
    return null;
  }

  function grantItemToSave(itemId, qty = 1) {
    const sd = getSave();
    if (!sd || !itemId) return null;
    if (!sd.inventory) sd.inventory = { consumables: {}, weapons: [], armor: [], relics: [] };
    if (!sd.armoryUnlocked || typeof sd.armoryUnlocked !== "object") sd.armoryUnlocked = {};

    const rec = findItemRecord(itemId);
    const cleanId = rec ? rec.id : String(itemId).trim();
    const upper = cleanId.toUpperCase();
    const cat = rec ? rec.category : (
      upper.startsWith("WPN_") ? "weapon" :
      (upper.startsWith("EQ_") || upper.startsWith("ARM_")) ? "armor" :
      upper.startsWith("REL_") ? "relic" : "consumable"
    );

    if (cat === "consumable") {
      if (!sd.inventory.consumables || Array.isArray(sd.inventory.consumables)) {
        sd.inventory.consumables = {};
      }
      sd.inventory.consumables[cleanId] = (Number(sd.inventory.consumables[cleanId]) || 0) + Math.max(1, Number(qty) || 1);
    } else if (cat === "weapon") {
      if (!Array.isArray(sd.inventory.weapons)) sd.inventory.weapons = [];
      if (!sd.inventory.weapons.includes(cleanId)) sd.inventory.weapons.push(cleanId);
      sd.armoryUnlocked[cleanId] = true;
    } else if (cat === "armor") {
      if (!Array.isArray(sd.inventory.armor)) sd.inventory.armor = [];
      if (!sd.inventory.armor.includes(cleanId)) sd.inventory.armor.push(cleanId);
      sd.armoryUnlocked[cleanId] = true;
    } else if (cat === "relic") {
      if (!Array.isArray(sd.inventory.relics)) sd.inventory.relics = [];
      if (!sd.inventory.relics.includes(cleanId)) sd.inventory.relics.push(cleanId);
      sd.armoryUnlocked[cleanId] = true;
    }

    return {
      id: cleanId,
      name: rec ? rec.name : cleanId,
      category: cat,
      rarity: rec ? rec.rarity : "Common",
      qty: Math.max(1, Number(qty) || 1)
    };
  }

  function rollSmartArmorDrop(tierMin, tierMax, dupRefundPct = 50) {
    const t = getTables();
    const armorPool = (t.armor || []).filter(row => {
      const tier = getItemTier(row);
      return tier >= tierMin && tier <= tierMax;
    });
    if (armorPool.length === 0) return { item: null, bonusRubies: 0 };

    const unowned = armorPool.filter(row => !isOwnedInArmory(row.item_id || row.armor_id));
    if (unowned.length > 0) {
      const pick = unowned[Math.floor(Math.random() * unowned.length)];
      const granted = grantItemToSave(pick.item_id || pick.armor_id, 1);
      return { item: granted, bonusRubies: 0 };
    }

    // Smart-loot duplicate conversion: +50% item Ruby value when bracket is fully owned
    const sample = armorPool[Math.floor(Math.random() * armorPool.length)];
    const refund = Math.max(10, Math.round(getItemRubyCost(sample) * (dupRefundPct / 100)));
    return { item: null, bonusRubies: refund };
  }

  function rollSmartWeaponDrop(tierMin, tierMax, dupRefundPct = 50) {
    const t = getTables();
    const wpnPool = (t.weapons || []).filter(row => {
      const idUp = String(row.item_id || row.weapon_id || "").trim().toUpperCase();
      if (idUp.endsWith("_T13S") || String(row.tier || "").trim().toUpperCase() === "T13-S") return false;
      const tier = getItemTier(row);
      return tier >= tierMin && tier <= tierMax && tier > 0;
    });
    if (wpnPool.length === 0) return { item: null, bonusRubies: 0 };

    const unowned = wpnPool.filter(row => !isOwnedInArmory(row.item_id || row.weapon_id));
    if (unowned.length > 0) {
      const pick = unowned[Math.floor(Math.random() * unowned.length)];
      const granted = grantItemToSave(pick.item_id || pick.weapon_id, 1);
      return { item: granted, bonusRubies: 0 };
    }

    const sample = wpnPool[Math.floor(Math.random() * wpnPool.length)];
    const refund = Math.max(50, Math.round(getItemRubyCost(sample) * (dupRefundPct / 100)));
    return { item: null, bonusRubies: refund };
  }

  function rollSmartRelicDrop(dupRefundPct = 50, opts = {}) {
    const t = getTables();
    let relicPool = t.relics || [];
    if (relicPool.length === 0) return { item: null, bonusRubies: 0 };

    if (opts && opts.maxBoardIndex && Number(opts.maxBoardIndex) <= 2) {
      const capped = relicPool.filter(r => !String(r.rarity || "").toLowerCase().includes("legend"));
      if (capped.length > 0) relicPool = capped;
    }

    const unowned = relicPool.filter(row => !isOwnedInArmory(row.relic_id || row.item_id));
    if (unowned.length > 0) {
      const pick = unowned[Math.floor(Math.random() * unowned.length)];
      const granted = grantItemToSave(pick.relic_id || pick.item_id, 1);
      if (granted && typeof window.autoEquipRelicIfSlotOpen === "function") {
        window.autoEquipRelicIfSlotOpen(granted.id);
      }
      return { item: granted, bonusRubies: 0 };
    }

    const sample = relicPool[Math.floor(Math.random() * relicPool.length)];
    const luxPrice = typeof window.getRelicLuxuryShopPrice === "function" ? window.getRelicLuxuryShopPrice(sample) : 2000;
    const refund = Math.max(250, Math.round(luxPrice * (dupRefundPct / 100)));
    return { item: null, bonusRubies: refund };
  }

  function pickRandomConsumable(boardIndex = 1, encType = "BATTLE") {
    const list = getTables().consumables || [];
    if (list.length === 0) {
      return encType === "BOSS" ? "itm_revive_01" : "itm_hp_01";
    }
    const maxCost = encType === "BOSS" ? 500 : (boardIndex <= 2 ? 45 : 75);
    const eligible = list.filter(c => getItemRubyCost(c) <= maxCost);
    const pool = eligible.length > 0 ? eligible : list;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return pick.item_id || "itm_hp_01";
  }

  // Maps board & encounter type to canonical loot_drops.csv rows
  function resolveLootTableRow(tableId, boardIndex = 1, encType = "BATTLE") {
    const rows = getTables().loot_drops || [];
    if (rows.length === 0) return null;

    if (tableId) {
      const upper = String(tableId).trim().toUpperCase();
      const byId = rows.find(r => String(r.drop_table_id || r.drop_id || "").trim().toUpperCase() === upper);
      if (byId) return byId;
    }

    const typeMap = {
      BATTLE: "REGULAR_MOB",
      ELITE: "ELITE_MINIBOSS",
      CHEST: "TREASURE_CHEST",
      MIMIC: "MIMIC_AMBUSH",
      BOSS: "REALM_BOSS"
    };
    const canonicalEnc = typeMap[encType] || encType;
    return (
      rows.find(r => String(r.encounter_type || "").toUpperCase() === canonicalEnc && Number(r.board_index || 0) === Number(boardIndex)) ||
      rows.find(r => String(r.encounter_type || "").toUpperCase() === canonicalEnc && Number(r.board_index || 0) === 0) ||
      null
    );
  }

  function rollTableDrops(tableId, boardIndex = 1, encType = "BATTLE") {
    const row = resolveLootTableRow(tableId, boardIndex, encType);
    const results = [];
    let extraRubies = 0;

    if (row) {
      const consChance = Number(row.consumable_chance_pct ?? 25);
      if (Math.random() * 100 < consChance) {
        const minQ = Math.max(1, Number(row.consumable_qty_min || 1));
        const maxQ = Math.max(minQ, Number(row.consumable_qty_max || minQ));
        const qty = minQ + Math.floor(Math.random() * (maxQ - minQ + 1));
        const consId = pickRandomConsumable(boardIndex, encType);
        const granted = grantItemToSave(consId, qty);
        if (granted) results.push(granted);
      }

      const sd = getSave();
      const clears = Math.max(0, Number((sd && sd.clearCount) || 0));
      const isBossEnc = encType === "BOSS";
      const [worldMin, worldMax] = typeof window.getUnlockedBoardTierBand === "function"
        ? window.getUnlockedBoardTierBand(boardIndex, sd, { isBoss: isBossEnc, forShopWeapon: false })
        : [Math.max(1, (boardIndex - 1) * 3 + 1), Math.min(clears >= 1 ? 13 : 12, boardIndex * 3)];

      const gearChance = Number(row.gear_chance_pct ?? 12);
      if (Math.random() * 100 < gearChance) {
        const tMin = isBossEnc ? worldMax : worldMin;
        const tMax = worldMax;
        const dupPct = Number(row.dup_ruby_refund_pct || 50);
        const armorRes = rollSmartArmorDrop(tMin, tMax, dupPct);
        if (armorRes.item) results.push(armorRes.item);
        extraRubies += armorRes.bonusRubies;
      }

      // T13 Sovereign Weapons: strictly locked on Run 1 (while the Astral Blacksmith forges them across Boards 1-5),
      // then enter the Board 5 drop pool on Run 2+ (clearCount >= 1)!
      if (Number(boardIndex) === 5 && clears >= 1) {
        const ascBonus = (sd && sd.difficultyId === "diff_ascendant") ? 8 : 0;
        const t13ChanceMap = { BATTLE: 8 + ascBonus, CHEST: 12 + ascBonus, ELITE: 22 + ascBonus, MIMIC: 25 + ascBonus, BOSS: 65 + ascBonus };
        const t13Chance = t13ChanceMap[encType] || 0;
        if (t13Chance > 0 && Math.random() * 100 < t13Chance) {
          const wpnRes = rollSmartWeaponDrop(13, 13, 50);
          if (wpnRes.item) results.push(wpnRes.item);
          extraRubies += wpnRes.bonusRubies;
        }
      }

      // Rare jackpot Relic drop chances: Normal Mobs/Chests 0%, Elites 2%, B1-B4 Bosses 3%, Mimics 5%, Malakor (B5 Boss) 5%
      let relicDropChancePct = 0;
      if (encType === "MIMIC") {
        relicDropChancePct = 5;
      } else if (encType === "ELITE") {
        relicDropChancePct = 2;
      } else if (encType === "BOSS") {
        relicDropChancePct = Number(boardIndex) === 5 ? 5 : 3;
      }
      if (relicDropChancePct > 0 && Math.random() * 100 < relicDropChancePct) {
        const dupPct = Number((row && row.dup_ruby_refund_pct) || 50);
        const relicRes = rollSmartRelicDrop(dupPct, { maxBoardIndex: Number(boardIndex) + 1 });
        if (relicRes.item) results.push(relicRes.item);
        extraRubies += relicRes.bonusRubies;
      }
    } else {
      if (encType === "ELITE" || encType === "BOSS" || encType === "CHEST") {
        const fallbackId = encType === "BOSS" ? "itm_revive_01" : "itm_hp_01";
        const granted = grantItemToSave(fallbackId, 1);
        if (granted) results.push(granted);
      }
      const fallbackRelicPct = encType === "MIMIC" ? 5 : (encType === "ELITE" ? 2 : (encType === "BOSS" ? (Number(boardIndex) === 5 ? 5 : 3) : 0));
      if (fallbackRelicPct > 0 && Math.random() * 100 < fallbackRelicPct) {
        const relicRes = rollSmartRelicDrop(50, { maxBoardIndex: Number(boardIndex) + 1 });
        if (relicRes.item) results.push(relicRes.item);
        extraRubies += relicRes.bonusRubies;
      }
    }

    // Region-locked Hearth Kitchen loot ingredients (19 loot ingredients across Boards 1-5)
    const sdIng = getSave();
    const allIngRows = (window.CookingSystem && typeof window.CookingSystem.getIngredients === "function")
      ? window.CookingSystem.getIngredients()
      : (getTables().ingredients || []);
    const boardIngPool = allIngRows.filter(
      i => String(i.category || "").toLowerCase() === "loot" && Number(i.board_tier || 1) === Number(boardIndex)
    );
    const ingChanceMap = { BATTLE: 45, CHEST: 65, ELITE: 85, MIMIC: 100, BOSS: 100 };
    const ingChance = ingChanceMap[encType] || 0;
    if (sdIng && boardIngPool.length > 0 && Math.random() * 100 < ingChance) {
      if (!sdIng.ingredients || typeof sdIng.ingredients !== "object") sdIng.ingredients = {};
      const ingQty = (encType === "BOSS" || encType === "MIMIC") ? 2 : 1;
      const pickIng = boardIngPool[Math.floor(Math.random() * boardIngPool.length)];
      const iid = pickIng.ingredient_id;
      sdIng.ingredients[iid] = (Number(sdIng.ingredients[iid]) || 0) + ingQty;
      results.push({
        id: iid,
        name: pickIng.name || iid,
        category: "ingredient",
        rarity: `Board ${boardIndex} Ingredient`,
        qty: ingQty
      });
    }

    // Astral Gemstone Drop Roll (Chests, Battles, Elites, Mimics, Bosses & Superbosses)
    if (window.GemSystem && typeof window.GemSystem.rollEncounterGemDrop === "function") {
      const gemDrop = window.GemSystem.rollEncounterGemDrop(boardIndex, encType, sdIng);
      if (gemDrop) {
        results.push(gemDrop);
      }
    }

    // Torn Star-Chart Manuscript Drop: 1 guaranteed non-duplicate torn quadrant per Tile 100 Realm Boss from the <=3 active manuscript pool!
    if (encType === "BOSS" && window.SummonSystem && typeof window.SummonSystem.rollBossManuscriptDrop === "function") {
      const msDrop = window.SummonSystem.rollBossManuscriptDrop(sdIng);
      if (msDrop && msDrop.lootItem) {
        results.push(msDrop.lootItem);
      }
    }

    return { items: results, extraRubies, tableRow: row };
  }

  function showLootModal({ title = "Spoils Claimed!", subtitle = "", rubies = 0, xp = 0, leveledUp = false, newLevel = 1, items = [], onClose = null }) {
    const modal = document.getElementById("modal-loot");
    const titleEl = document.getElementById("loot-modal-title");
    const listEl = document.getElementById("loot-rewards-list") || document.getElementById("loot-items-list");
    const claimBtn = document.getElementById("btn-loot-claim") || document.getElementById("btn-claim-loot");

    if (!modal || !listEl) {
      if (typeof window.showToast === "function") {
        window.showToast(`${title} +${rubies} Rubies, +${xp} XP`);
      }
      if (typeof onClose === "function") onClose();
      return;
    }

    if (titleEl) titleEl.textContent = title;

    const rowsHtml = [];
    if (subtitle) {
      rowsHtml.push(`<div class="modal-desc" style="margin-bottom:6px;">${subtitle}</div>`);
    }
    if (rubies > 0) {
      rowsHtml.push(`
        <div class="shop-item-row">
          <div>
            <div class="shop-item-title">◆ ${rubies} Rubies</div>
            <div class="shop-item-sub">Currency</div>
          </div>
          <span class="badge-tag">CURRENCY</span>
        </div>
      `);
    }
    if (xp > 0) {
      rowsHtml.push(`
        <div class="shop-item-row">
          <div>
            <div class="shop-item-title">✨ +${xp} Party XP</div>
            <div class="shop-item-sub">${leveledUp ? `LEVEL UP! Now Lv.${newLevel}` : `Level ${newLevel}`}</div>
          </div>
          <span class="badge-tag">XP</span>
        </div>
      `);
    }
    for (const it of items) {
      const catLow = String(it.category || "").toLowerCase();
      const idLow = String(it.id || "").toLowerCase();
      const canQuickEquip = (catLow === "weapon" || catLow === "armor" || catLow === "relic") && typeof window.equipUnlockedItem === "function";
      const recObj = findItemRecord(it.id);

      let iconList = [];
      if (catLow === "gem" || catLow === "gems" || catLow === "gemstone" || idLow.startsWith("gem_")) {
        iconList = (window.GemSystem && typeof window.GemSystem.getGemIconCandidates === "function")
          ? window.GemSystem.getGemIconCandidates(it.id)
          : [`assets/gems/${idLow}.png`];
      } else if (catLow === "ingredient" || idLow.startsWith("ing_")) {
        iconList = [
          `assets/ui/ingredients/${idLow}.png`,
          `assets/ingredients/${idLow}.png`
        ];
      } else if (catLow === "manuscript" || idLow.startsWith("ms_")) {
        iconList = [
          "assets/ui/icons/icon_recipe_scroll.png",
          "assets/ui/icons/ui_scroll.png"
        ];
      } else if (recObj && typeof window.getItemIconCandidates === "function") {
        iconList = window.getItemIconCandidates(recObj.raw, it.category);
      } else if (typeof window.getItemIconCandidates === "function") {
        iconList = window.getItemIconCandidates({ id: it.id, name: it.name }, it.category);
      }

      const thumbHtml = iconList.length > 0
        ? `<img class="shop-wpn-thumb" src="${iconList[0]}" data-fallbacks="${iconList.slice(1).join("|")}" data-fidx="0" alt="${it.name}" onerror="const l=(this.dataset.fallbacks||'').split('|').filter(Boolean);const fi=Number(this.dataset.fidx||0);if(fi<l.length){this.dataset.fidx=String(fi+1);this.src=l[fi];}else{this.style.display='none';}" />`
        : "";
      rowsHtml.push(`
        <div class="shop-item-row">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;text-align:left;">
            ${thumbHtml}
            <div style="min-width:0;flex:1;">
              <div class="shop-item-title">${it.name}${it.qty > 1 ? ` ×${it.qty}` : ""}</div>
              <div class="shop-item-sub">${it.category.toUpperCase()} • ${it.rarity}</div>
            </div>
          </div>
          ${canQuickEquip
            ? `<button type="button" class="hud-chip-btn loot-quick-equip-btn" data-eqid="${it.id}" style="border-color:#4ade80;color:#bbf7d0;flex-shrink:0;">⚡ EQUIP</button>`
            : (catLow === "manuscript"
                ? `<span class="badge-tag" style="border-color:#f59e0b;color:#fde047;flex-shrink:0;">📜 SCRAP</span>`
                : "")}
        </div>
      `);
    }
    if (rowsHtml.length === 0) {
      rowsHtml.push(`<div class="shop-item-row"><div class="shop-item-title">No additional items dropped.</div></div>`);
    }

    listEl.innerHTML = rowsHtml.join("");
    listEl.querySelectorAll(".loot-quick-equip-btn").forEach(btn => {
      btn.onclick = () => {
        const res = window.equipUnlockedItem(btn.dataset.eqid);
        if (res && res.equipped) {
          btn.textContent = "✅ EQUIPPED";
          btn.disabled = true;
          if (typeof window.showToast === "function") window.showToast(`⚡ ${res.label}`);
          if (typeof window.updateBoardHud === "function") window.updateBoardHud();
        }
      };
    });
    modal.classList.remove("hidden");
    modal.style.display = "flex";

    const handleClose = () => {
      modal.classList.add("hidden");
      modal.style.display = "none";
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(getSave());
      if (typeof window.updateBoardHud === "function") window.updateBoardHud();
      if (typeof onClose === "function") onClose();
    };

    if (claimBtn) {
      claimBtn.onclick = handleClose;
    }
  }

  function grantCombatSpoils(opts = {}) {
    const sd = getSave();
    const bIdx = Number(opts.boardIndex || (sd && sd.boardIndex) || 1);
    const encType = String(opts.encounterType || opts.type || "BATTLE").toUpperCase();
    const dropRoll = rollTableDrops(opts.lootTableId, bIdx, encType);
    const tRow = dropRoll.tableRow;
    const isBoardScaledRow = tRow && Number(tRow.board_index || 0) === 0;
    const scaleFactor = isBoardScaledRow ? bIdx : 1;

    // Canonical loot_drops.csv Ruby & XP Payouts (DROP_B1..B5_BOSS = 200/400/650/950/1500; DROP_ELITE & DROP_MIMIC scale by board_index)
    let baseRubies = Math.max(0, Math.round(Number(opts.goldGained ?? opts.gold ?? opts.rubies ?? 0)));
    const activeDiff = typeof window.getActiveDifficulty === "function" ? window.getActiveDifficulty(sd) : { xp_mult: 1, ruby_mult: 1 };
    const diffRubyMult = Number(activeDiff.ruby_mult || 1);
    const diffXpMult = Number(activeDiff.xp_mult || 1);

    if (tRow && (encType === "BOSS" || encType === "ELITE" || encType === "MIMIC" || baseRubies === 0)) {
      const rMin = Number(tRow.rubies_min || 15) * scaleFactor;
      const rMax = Number(tRow.rubies_max || tRow.rubies_min || 15) * scaleFactor;
      const tableRubies = (rMin + Math.floor(Math.random() * Math.max(1, rMax - rMin + 1))) * diffRubyMult;
      baseRubies = Math.max(baseRubies, Math.round(tableRubies));
    }

    let rawXp = Math.max(0, Math.round(Number(opts.xpGained ?? opts.xp ?? 0)));
    if (tRow && (encType === "BOSS" || encType === "ELITE" || encType === "MIMIC" || rawXp === 0)) {
      const tableXp = Math.round(Number(tRow.xp_base || 0) * scaleFactor * diffXpMult);
      rawXp = Math.max(rawXp, tableXp);
    }

    // Consume Fortune's Magnet (itm_board_04) 2x Ruby tile bonus if active
    let magnetMult = 1;
    if (sd && sd.pendingModifiers && Number(sd.pendingModifiers.doubleRubyTilesRemaining || 0) > 0) {
      magnetMult = 2;
      sd.pendingModifiers.doubleRubyTilesRemaining--;
    }

    const milestone = getArmoryMilestoneBonuses();
    const totalRubies = Math.round((baseRubies + dropRoll.extraRubies) * (1 + milestone.rubyDropBonusPct) * magnetMult);
    const xp = rawXp;

    if (sd && totalRubies > 0 && !opts.alreadyAwarded) {
      sd.rubies = (sd.rubies || 0) + totalRubies;
      if (Number(sd.rubies) === 777) {
        (sd.party || []).forEach(h => { h.lb = Math.min(300, Number(h.lb || 0) + 50); });
        if (typeof window.showToast === "function") window.showToast("🎰 Jackpot frequency detected! Exact 777 Rubies (+50 LB to party!)");
      }
    }

    let xpRes = { xpGained: xp, leveledUp: false, newLevel: (sd && sd.level) || 1 };
    if (xp > 0 && !opts.alreadyAwarded && typeof window.grantPartyXp === "function") {
      xpRes = window.grantPartyXp(xp, { source: "battle" });
    }
    const shownXp = xpRes && typeof xpRes.xpGained === "number" && xpRes.xpGained > 0 ? xpRes.xpGained : xp;

    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();

    const titleMap = {
      BOSS: "👑 Boss Vanquished!",
      ELITE: "⚔️ Elite Defeated!",
      MIMIC: "👹 Mimic Slain!",
      BATTLE: "🏆 Victory!"
    };

    showLootModal({
      title: titleMap[encType] || "🏆 Victory!",
      subtitle: opts.enemyName ? `Defeated ${opts.enemyName}` : `Armory: ${milestone.unlockedCount}/${milestone.totalPieces} Unlocked`,
      rubies: totalRubies,
      xp: shownXp,
      leveledUp: xpRes.leveledUp,
      newLevel: xpRes.newLevel,
      items: dropRoll.items,
      onClose: opts.onClose
    });
  }

  function openChest(opts = {}) {
    const sd = getSave();
    const bIdx = Number(opts.boardIndex || (sd && sd.boardIndex) || 1);
    const tId = Number(opts.tileId || (sd && sd.tileIndex) || 1);
    const chestKey = `B${bIdx}_T${tId}`;

    if (sd && sd.lootedChests) {
      sd.lootedChests[chestKey] = true;
    }

    // DROP_CHEST: 40 * board_index Rubies (55% roll) + 30% consumable + 15% top-tier gear
    // Fallback guarantees chests never open empty if all three independent rolls miss.
    const milestone = getArmoryMilestoneBonuses();
    let rolledRubies = Math.random() < 0.55 ? (40 * bIdx) : 0;
    const dropRoll = rollTableDrops("DROP_CHEST", bIdx, "CHEST");
    if (rolledRubies === 0 && dropRoll.extraRubies === 0 && dropRoll.items.length === 0) {
      rolledRubies = 40 * bIdx;
    }
    let magnetMult = 1;
    if (sd && sd.pendingModifiers && Number(sd.pendingModifiers.doubleRubyTilesRemaining || 0) > 0) {
      magnetMult = 2;
      sd.pendingModifiers.doubleRubyTilesRemaining--;
    }
    const cpChest = (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function")
      ? (window.AchievementSystem.getEquippedCosmeticPassives(sd).stats || {})
      : {};
    const chestRubyMult = 1 + Number(cpChest.chestRubyPct || 0) / 100;
    const totalRubies = Math.round((rolledRubies + dropRoll.extraRubies) * (1 + milestone.rubyDropBonusPct) * magnetMult * chestRubyMult);

    if (sd && totalRubies > 0) sd.rubies = (sd.rubies || 0) + totalRubies;

    const bonusIngChance = Number(cpChest.chestBonusIngPct || 0);
    if (sd && bonusIngChance > 0 && Math.random() * 100 < bonusIngChance) {
      const allIngRows = (window.CookingSystem && typeof window.CookingSystem.getIngredients === "function")
        ? window.CookingSystem.getIngredients()
        : (getTables().ingredients || []);
      const eligibleIngs = (allIngRows || []).filter(r => String(r.category || "") === "loot" && Number(r.board_tier || 1) <= bIdx);
      const pool = eligibleIngs.length ? eligibleIngs : (allIngRows || []);
      if (pool.length) {
        const pickIng = pool[Math.floor(Math.random() * pool.length)];
        if (!sd.ingredients || typeof sd.ingredients !== "object") sd.ingredients = {};
        const iid = pickIng.ingredient_id;
        sd.ingredients[iid] = (Number(sd.ingredients[iid]) || 0) + 1;
        dropRoll.items.push({
          id: iid,
          name: `${pickIng.name || iid} (Bonus)`,
          category: "ingredient",
          rarity: `Board ${Number(pickIng.board_tier || bIdx)} Ingredient`,
          qty: 1
        });
      }
    }

    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();

    showLootModal({
      title: "🧰 Treasure Chest Opened!",
      subtitle: `Board ${bIdx} • Tile ${tId}`,
      rubies: totalRubies,
      xp: 0,
      items: dropRoll.items,
      onClose: opts.onClose
    });
  }

  function triggerChestTile(boardIndex, tileId, onClose) {
    openChest({ boardIndex, tileId, onClose });
  }

  return {
    getItemTier,
    getItemRubyCost,
    getItemHeroId,
    getUnlockedArmorCount,
    getArmoryMilestoneBonuses,
    grantItemToSave,
    rollSmartArmorDrop,
    rollSmartWeaponDrop,
    rollSmartRelicDrop,
    rollTableDrops,
    grantCombatSpoils,
    grantCombatLoot: grantCombatSpoils,
    grantBossSpoils: grantCombatSpoils,
    grantChestLoot: openChest,
    openChest,
    triggerChestTile
  };
})();

window.LootSystem = LootSystem;
