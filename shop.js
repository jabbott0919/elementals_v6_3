// shop.js — GDD v6.8 Fixed 4-Tab Shop Engine (Weapons, Armor, Relics, Consumables)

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

  function getCategoryRows(tab) {
    const t = getTables();
    const list = t[tab] || [];
    return list.filter(row => {
      const unlockBoard = Number(row.unlock_board || row.board_unlock || row.board || 1);
      const source = String(row.acquisition_source || row.source || "SHOP").toUpperCase();
      if (source && source.includes("BOSS_ONLY")) return false;
      return unlockBoard <= currentBoardIndex;
    });
  }

  function getItemId(row) {
    return row.item_id || row.weapon_id || row.armor_id || row.relic_id || row.consumable_id || "";
  }

  function getItemName(row) {
    return row.item_name || row.weapon_name || row.armor_name || row.relic_name || row.name || getItemId(row);
  }

  function getItemPrice(row) {
    const raw = row.ruby_cost || row.buy_price || row.price || row.cost || 50;
    return Math.max(1, Math.round(Number(raw) || 50));
  }

  function getItemSummary(row, tab) {
    if (tab === "weapons") {
      const owner = row.hero_owner || row.hero_id || "Hero";
      const atk = row.base_atk || row.atk_bonus || 0;
      const bType = row.bonus_stat_type || "";
      const bVal = row.bonus_stat_value || "";
      return `${owner} • +${atk} ATK${bType && bVal ? ` • +${bVal} ${bType}` : ""}`;
    }
    if (tab === "armor") {
      const slot = row.slot || row.armor_slot || "Armor";
      const def = row.def_bonus || row.base_def || 0;
      const mres = row.mres_bonus || row.base_mres || 0;
      return `${slot} • +${def} DEF / +${mres} MRES`;
    }
    if (tab === "relics") {
      return row.passive_effect || row.effect_description || row.description || "Passive Relic";
    }
    return row.effect_description || row.description || `${row.effect_type || "Effect"}: ${row.formula_or_value || ""}`;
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
    const price = getItemPrice(row);

    if ((sd.rubies || 0) < price) {
      if (typeof window.showToast === "function") window.showToast("Not enough Rubies!");
      return;
    }
    if (isOwned(id, tab)) {
      if (typeof window.showToast === "function") window.showToast("Already unlocked in Armory!");
      return;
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

    document.querySelectorAll("#modal-shop .shop-tab").forEach(btn => {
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
      const price = getItemPrice(row);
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

    document.querySelectorAll("#modal-shop .shop-tab").forEach(btn => {
      btn.onclick = () => {
        activeTab = btn.dataset.tab || "weapons";
        render();
      };
    });

    const closeBtn = document.getElementById("btn-close-shop");
    if (closeBtn) {
      closeBtn.onclick = () => close();
    }

    render();
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  function close() {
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
