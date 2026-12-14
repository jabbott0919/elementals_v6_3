// shop.js — Elementals v7.0 Fixed 4-Tab Shop Engine (Weapons, Armor, Relics, Consumables) (Patched)

const ShopModal = (() => {
  let activeTab = "weapons";
  let currentBoardIndex = 1;
  let onCloseCallback = null;

  function getTables() {
    return (window.GameData && window.GameData.tables) || {};
  }

  function getSave() {
    return window.saveData || window.GameState;
  }

  // Canonical CSV Schema Helpers
  function getTierNum(row) {
    return Number(row.tier_num ?? row.tier ?? 1);
  }

  function getHeroKey(row) {
    const raw = String(row.hero_id ?? row.hero ?? "").trim().toLowerCase();
    if (!raw || raw === "any") return "any";
    return raw.startsWith("hero_") ? raw : `hero_${raw}`;
  }

  function getBasePrice(row) {
    const raw = row.shop_cost_rubies ?? row.ruby_cost ?? row.shop_price_rubies ?? row.buy_price ?? row.price ?? 50;
    return Math.max(1, Math.round(Number(raw) || 50));
  }

  function getEffectivePrice(row) {
    const base = getBasePrice(row);
    const sd = getSave();
    const discountPct = Number((sd && sd.shopDiscountPct) || 0);
    const priceModPct = Number((sd && sd.shopPriceModPct) || 0);
    const mult = Math.max(0.25, 1 - (discountPct / 100) + (priceModPct / 100));
    return Math.max(1, Math.round(base * mult));
  }

  // Board-to-tier band mapping per GDD v6.7 Section 1.5
  function getBoardTierRange(boardIdx) {
    switch (Number(boardIdx)) {
      case 1: return [1, 3];
      case 2: return [4, 6];
      case 3: return [7, 9];
      case 4: return [10, 12];
      case 5: return [12, 13];
      default: return [1, 13];
    }
  }

  function getCategoryRows(tab) {
    const t = getTables();
    const list = t[tab] || [];
    const [minTier, maxTier] = getBoardTierRange(currentBoardIndex);

    if (tab === "weapons" || tab === "armor") {
      return list.filter(row => {
        const tier = getTierNum(row);
        return tier >= minTier && tier <= maxTier;
      });
    }

    if (tab === "relics") {
      // Stock all 32 Elemental Mastery Relics, prioritizing unowned relics at the top
      return list.slice().sort((a, b) => {
        const aOwned = isOwned(getItemId(a), "relics") ? 1 : 0;
        const bOwned = isOwned(getItemId(b), "relics") ? 1 : 0;
        return aOwned - bOwned;
      });
    }

    if (tab === "consumables") {
      return list;
    }

    return list;
  }

  function getItemId(row) {
    return row.item_id || row.weapon_id || row.armor_id || row.relic_id || row.consumable_id || "";
  }

  function getItemName(row) {
    return row.item_name || row.weapon_name || row.armor_name || row.relic_name || row.name || getItemId(row);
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
      const p1 = row.primary_stat ? `+${row.primary_val} ${row.primary_stat}` : "";
      const p2 = row.secondary_stat ? ` / +${row.secondary_val} ${row.secondary_stat}` : "";
      return `${owner} • ${slot} (T${getTierNum(row)}) • ${p1}${p2}`;
    }
    if (tab === "relics") {
      return `${row.element || "Astral"} (${row.rarity || "Relic"}) • ${row.effect_description || "Passive Relic"}`;
    }
    // Consumables: elementals_consumables_v6.2.csv uses usable_in_battle & usable_on_board booleans
    const inBattle = String(row.usable_in_battle || "").toLowerCase() === "true";
    const onBoard = String(row.usable_on_board || "").toLowerCase() === "true";
    const ctxTag = inBattle && onBoard ? "Battle/Board" : (inBattle ? "Battle Only" : "Board Only");
    return `[${ctxTag}] ${row.effect_description || ""}`;
  }

  function isOwned(itemId, tab) {
    if (tab === "consumables") return false;
    const sd = getSave();
    if (!sd) return false;
    if (sd.armoryUnlocked && typeof sd.armoryUnlocked === "object" && sd.armoryUnlocked[itemId]) {
      return true;
    }
    const invList = sd.inventory && sd.inventory[tab];
    return Array.isArray(invList) && invList.includes(itemId);
  }

  function buyItem(row, tab) {
    const sd = getSave();
    if (!sd) return;
    const id = getItemId(row);
    const name = getItemName(row);
    const price = getEffectivePrice(row);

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

    if (!sd.inventory) sd.inventory = { consumables: {}, weapons: [], armor: [], relics: [] };
    if (!sd.armoryUnlocked || typeof sd.armoryUnlocked !== "object") sd.armoryUnlocked = {};

    if (tab === "consumables") {
      if (!sd.inventory.consumables || Array.isArray(sd.inventory.consumables)) {
        sd.inventory.consumables = {};
      }
      sd.inventory.consumables[id] = (Number(sd.inventory.consumables[id]) || 0) + 1;
    } else {
      if (!Array.isArray(sd.inventory[tab])) sd.inventory[tab] = [];
      if (!sd.inventory[tab].includes(id)) sd.inventory[tab].push(id);
      sd.armoryUnlocked[id] = true;

      // Auto-equip upgraded weapon if higher tier than currently equipped
      if (tab === "weapons") {
        const heroKey = getHeroKey(row);
        const heroObj = (sd.party || []).find(h => String(h.hero_id || "").toLowerCase() === heroKey || `hero_${h.id}` === heroKey);
        if (heroObj) {
          heroObj.weaponId = id;
          if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
        }
      }
    }

    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();
    if (typeof window.showToast === "function") window.showToast(`Purchased ${name}!`);
    render();
  }

  function render() {
    const sd = getSave();
    const rubyEl = document.getElementById("shop-ruby-val");
    const listEl = document.getElementById("shop-items-list");
    if (rubyEl && sd) rubyEl.textContent = String(sd.rubies ?? 0);
    if (!listEl) return;

    // index.html uses .shop-tab-btn
    document.querySelectorAll("#modal-shop .shop-tab-btn, #modal-shop .shop-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === activeTab);
    });

    const rows = getCategoryRows(activeTab);
    if (rows.length === 0) {
      listEl.innerHTML = `<div class="shop-item-row"><div class="shop-item-title">No ${activeTab} available on Board ${currentBoardIndex}.</div></div>`;
      return;
    }

    listEl.innerHTML = rows.map((row, idx) => {
      const id = getItemId(row);
      const name = getItemName(row);
      const price = getEffectivePrice(row);
      const sub = getItemSummary(row, activeTab);
      const owned = isOwned(id, activeTab);
      const canAfford = sd && (sd.rubies || 0) >= price;
      const ownedQty = activeTab === "consumables" && sd && sd.inventory && sd.inventory.consumables
        ? (sd.inventory.consumables[id] || 0)
        : 0;

      return `
        <div class="shop-item-row">
          <div>
            <div class="shop-item-title">${name}${ownedQty > 0 ? ` (Owned: ${ownedQty})` : ""}</div>
            <div class="shop-item-sub">${sub}</div>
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
  }

  function open(opts = {}) {
    const sd = getSave();
    currentBoardIndex = Number(opts.boardIndex || (sd && sd.boardIndex) || 1);
    onCloseCallback = typeof opts.onClose === "function" ? opts.onClose : null;
    activeTab = "weapons";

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
        : (typeof window.getNextBarnabyBark === "function" ? window.getNextBarnabyBark(currentBoardIndex) : '"Fresh astral steel and curios—spend your Rubies wisely!"');
      quoteEl.textContent = bark;
    }
    const avatarEl = document.getElementById("shop-barnaby-avatar");
    if (avatarEl && !avatarEl._fallbackBound) {
      avatarEl._fallbackBound = true;
      const fallbacks = [
        "assets/npcs/npc_01_wandering_peddler.png",
        "assets/npcs/barnaby.png",
        "assets/ui/npc_01_wandering_peddler.png"
      ];
      let fIdx = 1;
      avatarEl.onerror = () => {
        if (fIdx < fallbacks.length) {
          avatarEl.src = fallbacks[fIdx++];
        } else {
          avatarEl.onerror = null;
          avatarEl.style.display = "none";
        }
      };
    }

    render();
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  function close() {
    const sd = getSave();
    if (sd) {
      // Clear single-visit shop coupon/modifier after leaving shop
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
    if (typeof onCloseCallback === "function") {
      const cb = onCloseCallback;
      onCloseCallback = null;
      cb();
    }
  }

  return { open, close, render };
})();

window.ShopModal = ShopModal;
