// shop.js — Elementals v7.8.5 Curated Rotating 7-Tab Shop Engine (Weapons, Armor, Relics, Items, Pantry, Recipes, & Gems + Inline 3-to-1 Gemcutting)

const ShopModal = (() => {
  let activeTab = "weapons";
  let currentBoardIndex = 1;
  let onCloseCallback = null;
  let visitStockCache = { key: "", weapons: [], armor: [], relics: [], recipes: [], gems: [] };

  function getTables() {
    return (window.GameData && window.GameData.tables) || {};
  }

  function getSave() {
    return window.saveData || window.GameState;
  }

  function getTierNum(row) {
    return Number(row.tier_num ?? row.tier ?? 1);
  }

  const PARTY_HERO_KEYS = ["hero_mal", "hero_gen", "hero_beefstew", "hero_lambchop"];

  function getHeroKey(row) {
    let raw = String(row.hero_id ?? row.hero ?? row.hero_owner ?? "").trim().toLowerCase().replace(/^hero_/, "");
    if (!raw || raw === "any") return "any";
    if (raw === "bee" || raw === "bef") raw = "beefstew";
    if (raw === "lam" || raw === "lmb") raw = "lambchop";
    return `hero_${raw}`;
  }

  function getItemId(row) {
    return row.gem_id || row.item_id || row.weapon_id || row.armor_id || row.relic_id || row.consumable_id || row.recipe_id || row.ingredient_id || "";
  }

  function getItemName(row) {
    return row.gem_name || row.item_name || row.weapon_name || row.armor_name || row.relic_name || row.name || getItemId(row);
  }

  function isOwned(itemId, tab) {
    if (tab === "consumables" || tab === "pantry" || tab === "gems") return false;
    if (tab === "recipes") {
      const sd = getSave();
      return Boolean(sd && Array.isArray(sd.unlockedRecipes) && sd.unlockedRecipes.includes(itemId));
    }
    const sd = getSave();
    if (!sd) return false;
    if (sd.armoryUnlocked && typeof sd.armoryUnlocked === "object" && sd.armoryUnlocked[itemId]) {
      return true;
    }
    const invList = sd.inventory && sd.inventory[tab];
    return Array.isArray(invList) && invList.includes(itemId);
  }

  function getBasePrice(row, tab = activeTab) {
    if (tab === "relics") {
      if (typeof window.getRelicLuxuryShopPrice === "function") {
        return window.getRelicLuxuryShopPrice(row);
      }
      return 2000;
    }
    const raw = row.shop_cost_rubies ?? row.shop_cost_gold ?? row.ruby_cost ?? row.shop_price_rubies ?? row.buy_price ?? row.price ?? 50;
    return Math.max(1, Math.round(Number(raw) || 50));
  }

  function getEffectivePrice(row, tab = activeTab) {
    const base = getBasePrice(row, tab);
    const sd = getSave();
    const discountPct = Number((sd && sd.shopDiscountPct) || 0);
    const priceModPct = Number((sd && sd.shopPriceModPct) || 0);
    const mult = Math.max(0.25, 1 - (discountPct / 100) + (priceModPct / 100));
    const wyrmMult = (window.OtherRealm && window.OtherRealm.partyHasMythicRelic("rel_34", sd)) ? 0.75 : 1.0;
    const achShopMult = (window.AchievementSystem && typeof window.AchievementSystem.getBarnabyDiscountMult === "function") ? window.AchievementSystem.getBarnabyDiscountMult(sd) : 1.0;
    let pantryMult = 1.0;
    let bgShopMult = 1.0;
    if (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function") {
      const cp = window.AchievementSystem.getEquippedCosmeticPassives(sd).stats || {};
      if (tab === "pantry" || tab === "recipes") {
        const pDisc = Number(cp.pantryDiscountPct || 0);
        if (pDisc > 0) pantryMult = Math.max(0.25, 1 - pDisc / 100);
      }
      if (tab === "consumables" || tab === "armor" || tab === "weapons" || tab === "gems") {
        const gDisc = Number(cp.shopGearConsDiscountPct || 0);
        if (gDisc > 0) bgShopMult = Math.max(0.25, 1 - gDisc / 100);
      }
    }
    return Math.max(1, Math.round(base * mult * wyrmMult * achShopMult * pantryMult * bgShopMult));
  }

  function pickRandomSample(arr, count) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy.slice(0, count);
  }

  function isRelicEligibleForBoard(row, bIdx) {
    const r = String(row.rarity || "Uncommon").toLowerCase();
    if (bIdx <= 1) return r.includes("uncommon") || r.includes("rare");
    if (bIdx === 2) return r.includes("uncommon") || r.includes("rare") || r.includes("epic");
    return true;
  }

  function buildVisitStock() {
    const sd = getSave();
    const tileId = Number((sd && sd.tileIndex) || 1);
    const clears = Number((sd && sd.clearCount) || 0);
    const visitKey = `B${currentBoardIndex}_T${tileId}_C${clears}`;
    if (visitStockCache.key === visitKey) return;

    const t = getTables();
    const [wpnMin, wpnMax] = typeof window.getUnlockedBoardTierBand === "function"
      ? window.getUnlockedBoardTierBand(currentBoardIndex, sd, { forShopWeapon: true })
      : [Math.max(1, (currentBoardIndex - 1) * 3 + 1), Math.min(12, currentBoardIndex * 3)];

    const [armMin, armMax] = typeof window.getUnlockedBoardTierBand === "function"
      ? window.getUnlockedBoardTierBand(currentBoardIndex, sd, { forShopWeapon: false })
      : [wpnMin, wpnMax];

    const eligibleWeapons = (t.weapons || []).filter(row => {
      const tier = getTierNum(row);
      return tier >= Math.max(1, wpnMin) && tier <= Math.min(12, wpnMax);
    });
    const unownedWeapons = eligibleWeapons.filter(r => !isOwned(getItemId(r), "weapons"));
    const selectedWeapons = [];
    const selectedWeaponIds = new Set();
    const usedWeaponHeroes = new Set();

    pickRandomSample(unownedWeapons, unownedWeapons.length).forEach(w => {
      if (selectedWeapons.length >= 2) return;
      const wid = getItemId(w);
      const hKey = getHeroKey(w);
      if (!selectedWeaponIds.has(wid) && !usedWeaponHeroes.has(hKey)) {
        selectedWeapons.push(w);
        selectedWeaponIds.add(wid);
        usedWeaponHeroes.add(hKey);
      }
    });
    if (selectedWeapons.length < 2) {
      pickRandomSample(unownedWeapons, unownedWeapons.length).forEach(w => {
        if (selectedWeapons.length >= 2) return;
        const wid = getItemId(w);
        if (!selectedWeaponIds.has(wid)) {
          selectedWeapons.push(w);
          selectedWeaponIds.add(wid);
        }
      });
    }
    if (selectedWeapons.length < 2) {
      pickRandomSample(eligibleWeapons, eligibleWeapons.length).forEach(w => {
        if (selectedWeapons.length >= 2) return;
        const wid = getItemId(w);
        const hKey = getHeroKey(w);
        if (!selectedWeaponIds.has(wid) && (!usedWeaponHeroes.has(hKey) || eligibleWeapons.length <= 2)) {
          selectedWeapons.push(w);
          selectedWeaponIds.add(wid);
          usedWeaponHeroes.add(hKey);
        }
      });
    }
    visitStockCache.weapons = selectedWeapons;

    const shopArmMax = Math.min(12, armMax);
    const eligibleArmor = (t.armor || []).filter(row => {
      const tier = getTierNum(row);
      return tier >= Math.max(1, armMin) && tier <= shopArmMax;
    });
    const unownedArmor = eligibleArmor.filter(r => !isOwned(getItemId(r), "armor"));
    const selectedArmor = [];
    const selectedArmorIds = new Set();

    pickRandomSample(PARTY_HERO_KEYS, PARTY_HERO_KEYS.length).forEach(hKey => {
      const heroUnowned = unownedArmor.filter(r => getHeroKey(r) === hKey && !selectedArmorIds.has(getItemId(r)));
      const heroPool = heroUnowned.length > 0
        ? heroUnowned
        : eligibleArmor.filter(r => getHeroKey(r) === hKey && !selectedArmorIds.has(getItemId(r)));
      if (heroPool.length > 0) {
        const pick = heroPool[Math.floor(Math.random() * heroPool.length)];
        selectedArmor.push(pick);
        selectedArmorIds.add(getItemId(pick));
      }
    });

    const remUnownedArmor = unownedArmor.filter(r => !selectedArmorIds.has(getItemId(r)));
    pickRandomSample(remUnownedArmor, 6 - selectedArmor.length).forEach(r => {
      selectedArmor.push(r);
      selectedArmorIds.add(getItemId(r));
    });

    if (selectedArmor.length < 6) {
      const remEligibleArmor = eligibleArmor.filter(r => !selectedArmorIds.has(getItemId(r)));
      pickRandomSample(remEligibleArmor, 6 - selectedArmor.length).forEach(r => {
        selectedArmor.push(r);
        selectedArmorIds.add(getItemId(r));
      });
    }
    visitStockCache.armor = selectedArmor;

    const allRelics = (t.relics || []).filter(r => !(window.OtherRealm && window.OtherRealm.isMythicSuperbossRelic(r)));
    const boardRelics = allRelics.filter(r => !isOwned(getItemId(r), "relics") && isRelicEligibleForBoard(r, currentBoardIndex));
    const fallbackUnowned = allRelics.filter(r => !isOwned(getItemId(r), "relics"));
    const relicPool = boardRelics.length > 0 ? boardRelics : (fallbackUnowned.length > 0 ? fallbackUnowned : allRelics);
    visitStockCache.relics = pickRandomSample(relicPool, 1);

    const allRecipes = (window.CookingSystem && typeof window.CookingSystem.getRecipes === "function")
      ? window.CookingSystem.getRecipes()
      : (t.recipes || []);
    const unownedRecipes = allRecipes.filter(r => Number(r.board_tier || 1) <= currentBoardIndex && !isOwned(r.recipe_id, "recipes"));
    visitStockCache.recipes = pickRandomSample(unownedRecipes, 3);

    // Curate Barnaby's Gem Case per visit:
    // - 4 Fractured (T1) gemstones eligible for current board
    // - Board 3+: +2 Rough-Cut (T2) gemstones
    // - Board 5 (or Clear 1+ on Board 4+): +1 Featured Master-Cut (T3) luxury gemstone
    const gemCatalog = (window.GemSystem && typeof window.GemSystem.getCatalog === "function")
      ? window.GemSystem.getCatalog()
      : (t.gemstones || []);
    const t1Pool = gemCatalog.filter(g => Number(g.tier_num) === 1 && Number(g.board_min || 1) <= Math.max(2, currentBoardIndex));
    const t2Pool = gemCatalog.filter(g => Number(g.tier_num) === 2);
    const t3Pool = gemCatalog.filter(g => Number(g.tier_num) === 3);
    const curatedGems = [...pickRandomSample(t1Pool.length ? t1Pool : gemCatalog.filter(g => Number(g.tier_num) === 1), 4)];
    if (currentBoardIndex >= 3) {
      curatedGems.push(...pickRandomSample(t2Pool, 2));
    }
    if (currentBoardIndex >= 5 || (clears >= 1 && currentBoardIndex >= 4)) {
      curatedGems.push(...pickRandomSample(t3Pool, 1));
    }
    visitStockCache.gems = curatedGems;

    visitStockCache.key = visitKey;
  }

  function getCategoryRows(tab) {
    buildVisitStock();
    const t = getTables();
    if (tab === "weapons") return visitStockCache.weapons;
    if (tab === "armor") return visitStockCache.armor;
    if (tab === "relics") return visitStockCache.relics;
    if (tab === "consumables") return t.consumables || [];
    if (tab === "pantry") {
      const allIng = (window.CookingSystem && typeof window.CookingSystem.getIngredients === "function")
        ? window.CookingSystem.getIngredients()
        : (t.ingredients || []);
      return allIng.filter(i => String(i.source_type || "") === "barnaby_shop" || String(i.category || "") === "barnaby_pantry");
    }
    if (tab === "recipes") return visitStockCache.recipes || [];
    if (tab === "gems") return visitStockCache.gems || [];
    return [];
  }

  function getItemSummary(row, tab) {
    if (tab === "weapons") {
      const owner = row.hero || row.hero_owner || "Hero";
      const tier = getTierNum(row);
      const atk = Number(row.atk_bonus || row.base_atk || 0);
      const mag = Number(row.int_bonus || 0);
      const passive = row.passive_bonus ? ` • ${row.passive_bonus}` : "";
      return `${owner} (T${tier}) • +${atk} ATK / +${mag} INT${passive}`;
    }
    if (tab === "armor") {
      const owner = row.hero || "Hero";
      const slot = row.slot || "Armor";
      const setTag = row.set_name ? ` [${row.set_name}]` : "";
      const p1 = row.primary_stat ? `+${row.primary_val} ${row.primary_stat}` : "";
      const p2 = row.secondary_stat ? ` / +${row.secondary_val} ${row.secondary_stat}` : "";
      return `${owner} • ${slot} (T${getTierNum(row)})${setTag} • ${p1}${p2}`;
    }
    if (tab === "relics") {
      return `🌟 FEATURED RELIC • ${row.element || "Astral"} (${row.rarity || "Relic"}) — ${row.effect_description || "Passive Relic"}`;
    }
    if (tab === "pantry") {
      return `🧂 Pantry Staple (Board ${row.board_tier || 1}+) — ${row.description || "Cooking ingredient."}`;
    }
    if (tab === "recipes") {
      return `📜 Board ${row.board_tier || 1} (${row.difficulty || "Easy"}) — ${row.buff_2star_label || ""}`;
    }
    if (tab === "gems") {
      return `💎 ${row.tier_label || "Fractured"} (${row.rarity || "Gemstone"}) • ${row.stat_summary || ""}`;
    }
    const inBattle = String(row.usable_in_battle || "").toLowerCase() === "true";
    const onBoard = String(row.usable_on_board || "").toLowerCase() === "true";
    const ctxTag = inBattle && onBoard ? "Battle/Board" : (inBattle ? "Battle Only" : "Board Only");
    return `[${ctxTag}] ${row.effect_description || ""}`;
  }

  function buyItem(row, tab) {
    const sd = getSave();
    if (!sd) return;
    const id = getItemId(row);
    const name = getItemName(row);
    const price = getEffectivePrice(row, tab);

    if ((sd.rubies || 0) < price) {
      if (typeof window.showToast === "function") window.showToast("Not enough Rubies!");
      return;
    }
    if (isOwned(id, tab)) {
      if (typeof window.showToast === "function") window.showToast("Already unlocked in Armory!");
      return;
    }

    if (tab === "consumables") {
      const maxStack = Number(row.max_stack || 10);
      const curQty = Number((sd.inventory && sd.inventory.consumables && sd.inventory.consumables[id]) || 0);
      if (curQty >= maxStack) {
        if (typeof window.showToast === "function") window.showToast(`Max stack (${maxStack}) reached!`);
        return;
      }
    }

    sd.rubies -= price;
    if (window.AchievementSystem && typeof window.AchievementSystem.recordShopSpend === "function") window.AchievementSystem.recordShopSpend(price);

    if (!sd.inventory) sd.inventory = { consumables: {}, weapons: [], armor: [], relics: [], gems: {} };
    if (!sd.armoryUnlocked || typeof sd.armoryUnlocked !== "object") sd.armoryUnlocked = {};

    let autoEquipMsg = "";

    if (tab === "gems") {
      if (window.GemSystem && typeof window.GemSystem.grantGem === "function") {
        window.GemSystem.grantGem(id, 1, sd);
      } else {
        if (!sd.inventory.gems || typeof sd.inventory.gems !== "object") sd.inventory.gems = {};
        const gKey = String(id).toLowerCase();
        sd.inventory.gems[gKey] = (Number(sd.inventory.gems[gKey]) || 0) + 1;
      }
    } else if (tab === "pantry") {
      if (!sd.ingredients || typeof sd.ingredients !== "object") sd.ingredients = {};
      sd.ingredients[id] = (Number(sd.ingredients[id]) || 0) + 1;
    } else if (tab === "recipes") {
      if (!Array.isArray(sd.unlockedRecipes)) sd.unlockedRecipes = ["rec_hearthwood_stew"];
      if (!sd.unlockedRecipes.includes(id)) sd.unlockedRecipes.push(id);
    } else if (tab === "consumables") {
      if (!sd.inventory.consumables || Array.isArray(sd.inventory.consumables)) {
        sd.inventory.consumables = {};
      }
      sd.inventory.consumables[id] = (Number(sd.inventory.consumables[id]) || 0) + 1;
    } else {
      if (!Array.isArray(sd.inventory[tab])) sd.inventory[tab] = [];
      if (!sd.inventory[tab].includes(id)) sd.inventory[tab].push(id);
      sd.armoryUnlocked[id] = true;

      if (tab === "weapons") {
        const heroKey = getHeroKey(row);
        const heroObj = (sd.party || []).find(h => String(h.hero_id || "").toLowerCase() === heroKey || `hero_${h.id}` === heroKey);
        if (heroObj) {
          const curWpn = (getTables().weapons || []).find(w => (w.item_id || w.weapon_id) === heroObj.weaponId);
          const curTier = curWpn ? getTierNum(curWpn) : 0;
          if (getTierNum(row) >= curTier) {
            heroObj.weaponId = id;
            if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
            autoEquipMsg = ` (Equipped on ${heroObj.name}!)`;
          }
        }
      } else if (tab === "armor") {
        const heroKey = getHeroKey(row);
        const heroObj = (sd.party || []).find(h => String(h.hero_id || "").toLowerCase() === heroKey || `hero_${h.id}` === heroKey);
        if (heroObj) {
          if (!heroObj.armor || typeof heroObj.armor !== "object") heroObj.armor = {};
          const slotKey = typeof window.normalizeArmorSlotKey === "function" ? window.normalizeArmorSlotKey(row.slot) : (row.slot || "Chest");
          const curEqId = heroObj.armor[slotKey];
          const curEq = curEqId ? (getTables().armor || []).find(a => (a.item_id || a.armor_id) === curEqId) : null;
          const curTier = curEq ? getTierNum(curEq) : 0;
          if (!curEqId || getTierNum(row) > curTier) {
            heroObj.armor[slotKey] = id;
            if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
            autoEquipMsg = ` (Equipped on ${heroObj.name}!)`;
          }
        }
      } else if (tab === "relics") {
        const eqRes = typeof window.autoEquipRelicIfSlotOpen === "function" ? window.autoEquipRelicIfSlotOpen(id) : false;
        if (eqRes) {
          autoEquipMsg = eqRes.heroName ? ` (Equipped on ${eqRes.heroName}!)` : " (Equipped in Relic Slot!)";
        }
      }
    }

    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();
    if (typeof window.showToast === "function") window.showToast(`Purchased ${name}${autoEquipMsg}`);
    render();
  }

  function render() {
    const sd = getSave();
    const rubyEl = document.getElementById("shop-ruby-val");
    const listEl = document.getElementById("shop-items-list");
    if (rubyEl && sd) rubyEl.textContent = String(sd.rubies ?? 0);
    if (!listEl) return;

    document.querySelectorAll("#modal-shop .shop-tab-btn, #modal-shop .shop-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === activeTab);
    });

    const rows = getCategoryRows(activeTab);
    if (rows.length === 0) {
      listEl.innerHTML = `<div class="shop-item-row"><div class="shop-item-title">No ${activeTab} in stock on Board ${currentBoardIndex}.</div></div>`;
      return;
    }

    const clears = Number((sd && sd.clearCount) || 0);
    const [bMin, bMax] = typeof window.getUnlockedBoardTierBand === "function"
      ? window.getUnlockedBoardTierBand(currentBoardIndex, sd, { forShopWeapon: activeTab === "weapons" })
      : [1, 12];

    let headerNote = "";
    if (activeTab === "relics") {
      headerNote = `<div class="modal-desc" style="font-size:0.72rem;color:#fde047;margin-bottom:4px;">🔮 Barnaby carries only <strong>1 rare Mastery Relic</strong> per stop. Save your Rubies or seek the Mysterious Peddler!</div>`;
    } else if (activeTab === "weapons") {
      headerNote = `<div class="modal-desc" style="font-size:0.7rem;color:#94a3b8;margin-bottom:4px;">⚔️ Rare Weapon Rack (2 per stop) • World Tier T${bMin}${bMax > bMin ? `–T${bMax}` : ""}${clears === 0 ? " (Clear campaign to awaken higher tiers!)" : ""}</div>`;
    } else if (activeTab === "armor") {
      headerNote = `<div class="modal-desc" style="font-size:0.7rem;color:#94a3b8;margin-bottom:4px;">🛡️ Party Outfitter (1+ per hero) • World Tier T${bMin}${bMax > bMin ? `–T${bMax}` : ""}${clears === 0 ? " (Clear campaign to awaken higher tiers!)" : ""}</div>`;
    } else if (activeTab === "gems") {
      const cutReady = (window.GemSystem && typeof window.GemSystem.getCuttableRecipes === "function")
        ? window.GemSystem.getCuttableRecipes(sd).filter(r => r.maxByGems >= 1)
        : [];
      const cutBenchHtml = cutReady.length > 0
        ? `<div style="margin-bottom:8px;padding:8px 9px;border-radius:10px;border:1px solid #38bdf8;background:linear-gradient(135deg,rgba(8,47,73,0.55),rgba(15,23,42,0.88));">
            <div style="font-size:0.7rem;font-weight:900;color:#7dd3fc;margin-bottom:4px;">💎 BARNABY'S JEWELER BENCH — 3-TO-1 GEMCUTTING READY</div>
            ${cutReady.map(r => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:4px 0;border-top:1px solid rgba(148,163,184,0.16);">
                <div style="font-size:0.66rem;color:#e2e8f0;min-width:0;flex:1;">
                  <strong>3× ${r.source.gem_name}</strong> <span style="color:#94a3b8;">(Bag: ${r.haveBag})</span> → <strong style="color:#fde047;">${r.target.gem_name}</strong> <span style="color:#86efac;">(${r.target.stat_summary})</span>
                </div>
                <button type="button" class="hud-chip-btn shop-cut-gem-btn" data-cut-target="${r.target.gem_id}" ${!r.canCraftOne ? "disabled" : ""} style="white-space:nowrap;border-color:#38bdf8;color:#e0f2fe;">
                  ✂️ CUT ◆ ${r.unitCost}
                </button>
              </div>
            `).join("")}
          </div>`
        : "";
      headerNote = `<div class="modal-desc" style="font-size:0.7rem;color:#bae6fd;margin-bottom:6px;">💎 Rotating Astral Gem Case • Combine <strong>3 Fractured → 1 Rough-Cut</strong> &amp; <strong>3 Rough-Cut → 1 Master-Cut</strong> (here, in Bag → Gems, or at the Blacksmith!). Heroes unlock 5 Gem Sockets at <strong>10/20/30/40/50</strong> Forge Tempers.</div>${cutBenchHtml}`;
    }

    listEl.innerHTML = headerNote + rows.map((row, idx) => {
      const id = getItemId(row);
      const name = getItemName(row);
      const price = getEffectivePrice(row, activeTab);
      const sub = getItemSummary(row, activeTab);
      const owned = isOwned(id, activeTab);
      const canAfford = sd && (sd.rubies || 0) >= price;
      const ownedQty = activeTab === "consumables" && sd && sd.inventory && sd.inventory.consumables
        ? (sd.inventory.consumables[id] || 0)
        : (activeTab === "pantry" && sd && sd.ingredients
          ? (sd.ingredients[id] || 0)
          : (activeTab === "gems" && window.GemSystem
            ? window.GemSystem.getBagGemQty(id, sd)
            : 0));

      const iconList = activeTab === "recipes"
        ? ["assets/ui/icons/icon_recipe_scroll.png"]
        : (activeTab === "gems" && window.GemSystem && typeof window.GemSystem.getGemIconCandidates === "function"
          ? window.GemSystem.getGemIconCandidates(row)
          : (typeof window.getItemIconCandidates === "function"
            ? window.getItemIconCandidates(row, activeTab)
            : (activeTab === "weapons" ? [`assets/weapons/${String(id).toLowerCase()}.png`] : [])));
      const wpnThumb = iconList.length > 0
        ? `<img class="shop-wpn-thumb" data-widx="${idx}" src="${iconList[0]}" data-fallbacks="${iconList.slice(1).join("|")}" data-fidx="0" alt="${name}" onerror="if(window.stepImgFallback){const l=(this.dataset.fallbacks||'').split('|').filter(Boolean);const fi=Number(this.dataset.fidx||0);if(fi<l.length){this.dataset.fidx=String(fi+1);this.src=l[fi];}else{this.style.display='none';}}else{this.style.display='none';}" />`
        : "";

      return `
        <div class="shop-item-row ${activeTab === "relics" ? "shop-relic-featured" : ""}">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
            ${wpnThumb}
            <div style="min-width:0;">
              <div class="shop-item-title">${name}${ownedQty > 0 ? ` (In Bag: ${ownedQty})` : ""}</div>
              <div class="shop-item-sub">${sub}</div>
            </div>
          </div>
          <button type="button" class="hud-chip-btn shop-buy-btn" data-idx="${idx}" ${owned || !canAfford ? "disabled" : ""}>
            ${owned ? "OWNED" : `◆ ${price}`}
          </button>
        </div>
      `;
    }).join("");

    listEl.querySelectorAll(".shop-buy-btn").forEach(btn => {
      btn.onclick = () => {
        const row = rows[Number(btn.dataset.idx)];
        if (row) buyItem(row, activeTab);
      };
    });

    listEl.querySelectorAll(".shop-cut-gem-btn").forEach(btn => {
      btn.onclick = () => {
        const targetId = btn.dataset.cutTarget;
        if (!targetId || !window.GemSystem) return;
        const res = window.GemSystem.cutGem(targetId, 1, sd);
        if (typeof window.showToast === "function") {
          window.showToast(res.ok ? res.label : res.reason);
        }
        render();
      };
    });
  }

  function open(opts = {}) {
    const sd = getSave();
    currentBoardIndex = Number(opts.boardIndex || (sd && sd.boardIndex) || 1);
    onCloseCallback = typeof opts.onClose === "function" ? opts.onClose : null;
    activeTab = opts.initialTab || "weapons";
    if (opts.forceRefreshStock) visitStockCache.key = "";

    const modal = document.getElementById("modal-shop");
    if (!modal) {
      if (onCloseCallback) onCloseCallback();
      return;
    }

    document.querySelectorAll("#modal-shop .shop-tab-btn, #modal-shop .shop-tab").forEach(btn => {
      btn.onclick = () => {
        activeTab = btn.dataset.tab || "weapons";
        render();
      };
    });

    const closeBtn = document.getElementById("btn-close-shop");
    if (closeBtn) {
      closeBtn.onclick = () => close();
    }

    const quoteEl = document.getElementById("shop-barnaby-quote");
    if (quoteEl) {
      const bark = opts.keepCutinBark && window.lastBarnabyBark
        ? window.lastBarnabyBark
        : (typeof window.getNextBarnabyBark === "function" ? window.getNextBarnabyBark(currentBoardIndex) : '"Fresh astral steel, gemstones, and curios—spend your Rubies wisely!"');
      quoteEl.textContent = bark;
    }
    const avatarEl = document.getElementById("shop-barnaby-avatar");
    if (avatarEl && !avatarEl._fallbackBound) {
      avatarEl._fallbackBound = true;
      if (avatarEl.complete && avatarEl.naturalWidth === 0) {
        const fallbacks = [
          "assets/npcs/barnaby.png",
          "assets/ui/npc_01_wandering_peddler.png",
          "assets/events/bless_14.png"
        ];
        let fIdx = 0;
        const tryNext = () => {
          if (fIdx >= fallbacks.length) { avatarEl.style.display = "none"; return; }
          const c = fallbacks[fIdx++];
          const p = new Image();
          p.onload = () => { avatarEl.style.display = ""; avatarEl.src = c; };
          p.onerror = tryNext;
          p.src = c;
        };
        tryNext();
      }
    }

    if (window.AchievementSystem && typeof window.AchievementSystem.recordShopVisited === "function") window.AchievementSystem.recordShopVisited();
    if (window.AudioEngine && typeof window.AudioEngine.play === "function") {
      window.AudioEngine.play("shop_barnaby");
    }
    render();
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  function close() {
    const sd = getSave();
    if (sd) {
      sd.shopDiscountPct = 0;
      sd.shopPriceModPct = 0;
    }
    const modal = document.getElementById("modal-shop");
    if (modal) {
      modal.classList.add("hidden");
      modal.style.display = "none";
    }
    if (typeof window.writeLocalSave === "function") window.writeLocalSave(getSave());
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();
    if (window.AudioEngine && typeof window.AudioEngine.playBoardBgm === "function" && (!window.CombatEngine || !window.CombatEngine.getState().active)) {
      window.AudioEngine.playBoardBgm((sd && sd.boardIndex) || currentBoardIndex || 1);
    }
    if (typeof onCloseCallback === "function") {
      const cb = onCloseCallback;
      onCloseCallback = null;
      cb();
    }
  }

  return { open, close, render };
})();

window.ShopModal = ShopModal;
