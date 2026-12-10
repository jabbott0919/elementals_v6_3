// shop.js — Barnaby's 3-Tab Traveling Merchant UI Pop-up (Consumables, Weapons, Armor/Relics)
const ShopModal = (() => {
  const BOARD_SUBTITLES = {
    1: "Whispering Woods Caravan",
    2: "Sunken Mire & Crystal Caverns Caravan",
    3: "Molten Caldera Caravan",
    4: "Skyward Peaks Caravan",
    5: "Malakor's Citadel Caravan"
  };

  // Board-scaled traveling inventory across 3 tabs
  const SHOP_CATALOG = {
    consumables: [
      { id: "c_hp_s", name: "Crimson Draught", desc: "Restores 35% HP to one ally.", cost: 15, minBoard: 1, icon: "🧪" },
      { id: "c_mp_s", name: "Aether Tonic", desc: "Restores 30% MP to one ally.", cost: 18, minBoard: 1, icon: "💧" },
      { id: "c_antidote", name: "Purifying Herb", desc: "Cures [Poison], [Burn], and [Irradiate].", cost: 12, minBoard: 1, icon: "🌿" },
      { id: "c_party_m", name: "Caravan Stew", desc: "Restores 40% HP & 25% MP to entire party.", cost: 45, minBoard: 2, icon: "🍲" },
      { id: "c_hp_l", name: "Greater Phoenix Vial", desc: "Revives fallen ally at 50% HP.", cost: 60, minBoard: 3, icon: "🔥" },
      { id: "c_elixir", name: "Astral Elixir", desc: "Fully restores HP, MP & +25% Limit Gauge.", cost: 110, minBoard: 4, icon: "✨" }
    ],
    weapons: [
      { id: "w02", name: "Iron Broadsword", desc: "Beefstew • +8 ATK • Guard Breaker Stance", cost: 40, minBoard: 1, icon: "⚔️" },
      { id: "w05", name: "Crystal-Tipped Staff", desc: "Gen • +9 MAG • [Freeze] +10% proc", cost: 45, minBoard: 1, icon: "🪄" },
      { id: "w07", name: "Isotope Repeater", desc: "Mal • +11 ATK • [Irradiate] +10% proc", cost: 85, minBoard: 2, icon: "☢️" },
      { id: "w09", name: "Skysong Longbow", desc: "Lambchop • +14 ATK • Dual-Crit +15%", cost: 130, minBoard: 3, icon: "🏹" },
      { id: "w11", name: "Magma-Core Cleaver", desc: "Beefstew • +22 ATK • +20% Fire DMG", cost: 195, minBoard: 4, icon: "🪓" },
      { id: "w13", name: "Void-Forged Sovereign", desc: "All Heroes • +34 ATK/MAG • Omni-Element", cost: 320, minBoard: 5, icon: "🗡️" }
    ],
    gear: [
      { id: "g_leather", name: "Traveler's Studded Vest", desc: "Body • +6 DEF • +15 Max HP", cost: 35, minBoard: 1, icon: "🦺" },
      { id: "g_charm", name: "Ruby Luck Charm", desc: "Relic • +15% Ruby drops from battles", cost: 55, minBoard: 1, icon: "💎" },
      { id: "g_mire_cloak", name: "Bioluminescent Mantle", desc: "Cloak • +12 M.DEF • Poison/Frost Resist", cost: 90, minBoard: 2, icon: "🧥" },
      { id: "g_obsidian", name: "Obsidian Plate Greaves", desc: "Boots • +18 DEF • +10% Counter Rate", cost: 140, minBoard: 3, icon: "🥾" },
      { id: "g_sky_crown", name: "Celestial Winged Circlet", desc: "Head • +22 MAG • +20% Crit DMG", cost: 210, minBoard: 4, icon: "👑" },
      { id: "g_void_aegis", name: "Aegis of the Astral Rift", desc: "Relic • +30 DEF/M.DEF • Survive fatal hit at 1 HP", cost: 340, minBoard: 5, icon: "🛡️" }
    ]
  };

  let activeTab = "consumables";
  let currentBoard = 1;
  let onCloseCallback = null;
  let feedbackMsg = "";

  function ensureModalDOM() {
    if (document.getElementById("barnabyShopModal")) return;

    const style = document.createElement("style");
    style.id = "barnabyShopStyles";
    style.textContent = `
      #barnabyShopModal {
        position: fixed;
        inset: 0;
        background: rgba(5, 8, 17, 0.88);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: none;
        align-items: center;
        justify-content: center;
        z-index: 9500;
        padding: 14px;
        box-sizing: border-box;
        font-family: Georgia, serif;
      }
      .bshop-card {
        width: 100%;
        max-width: 480px;
        max-height: 86vh;
        background: linear-gradient(180deg, #111827 0%, #090d16 100%);
        border: 2px solid #f6d57e;
        border-radius: 18px;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.9);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: #f8fafc;
      }
      .bshop-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px;
        background: rgba(15, 23, 42, 0.95);
        border-bottom: 1px solid rgba(246, 213, 126, 0.35);
      }
      .bshop-merchant {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .bshop-avatar {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        border: 2px solid #f6d57e;
        background: #1e293b;
        object-fit: cover;
        flex-shrink: 0;
      }
      .bshop-title {
        font-size: 16px;
        font-weight: bold;
        color: #f6d57e;
        letter-spacing: 0.4px;
      }
      .bshop-sub {
        font-size: 12px;
        color: #94a3b8;
        font-family: sans-serif;
        margin-top: 2px;
      }
      .bshop-rubies {
        background: rgba(251, 113, 133, 0.16);
        border: 1px solid #fb7185;
        color: #fda4af;
        font-family: sans-serif;
        font-weight: bold;
        font-size: 14px;
        padding: 6px 11px;
        border-radius: 999px;
        white-space: nowrap;
      }
      .bshop-tabs {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        background: #0b1120;
        border-bottom: 1px solid rgba(246, 213, 126, 0.25);
      }
      .bshop-tab {
        padding: 11px 6px;
        background: transparent;
        border: none;
        border-bottom: 3px solid transparent;
        color: #94a3b8;
        font-family: sans-serif;
        font-weight: bold;
        font-size: 13px;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .bshop-tab.active {
        color: #f6d57e;
        border-bottom-color: #f6d57e;
        background: rgba(246, 213, 126, 0.08);
      }
      .bshop-feedback {
        padding: 8px 14px;
        font-family: sans-serif;
        font-size: 12.5px;
        font-weight: bold;
        text-align: center;
        color: #fde047;
        background: rgba(250, 204, 21, 0.1);
        border-bottom: 1px solid rgba(250, 204, 21, 0.2);
        display: none;
      }
      .bshop-list {
        padding: 12px 14px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
        flex: 1;
      }
      .bshop-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        background: rgba(30, 41, 59, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.25);
        border-radius: 12px;
        padding: 10px 12px;
      }
      .bshop-item-left {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .bshop-icon {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: rgba(15, 23, 42, 0.9);
        border: 1px solid rgba(246, 213, 126, 0.35);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        flex-shrink: 0;
      }
      .bshop-item-name {
        font-size: 14.5px;
        font-weight: bold;
        color: #f8fafc;
      }
      .bshop-item-desc {
        font-family: sans-serif;
        font-size: 12px;
        color: #cbd5e1;
        margin-top: 2px;
        line-height: 1.3;
      }
      .bshop-buy-btn {
        background: linear-gradient(180deg, #f59e0b, #d97706);
        color: #090d16;
        border: none;
        border-radius: 10px;
        padding: 8px 12px;
        font-family: sans-serif;
        font-weight: bold;
        font-size: 12.5px;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
        box-shadow: 0 3px 10px rgba(245, 158, 11, 0.3);
      }
      .bshop-buy-btn:disabled {
        background: #334155;
        color: #64748b;
        box-shadow: none;
        cursor: not-allowed;
      }
      .bshop-footer {
        padding: 12px 16px;
        background: rgba(15, 23, 42, 0.95);
        border-top: 1px solid rgba(246, 213, 126, 0.3);
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .bshop-leave-btn {
        width: 100%;
        padding: 12px;
        border-radius: 12px;
        border: 1px solid #f6d57e;
        background: linear-gradient(180deg, #1e293b, #0f172a);
        color: #f6d57e;
        font-family: Georgia, serif;
        font-size: 15px;
        font-weight: bold;
        letter-spacing: 0.6px;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);

    const modal = document.createElement("div");
    modal.id = "barnabyShopModal";
    modal.innerHTML = `
      <div class="bshop-card">
        <div class="bshop-header">
          <div class="bshop-merchant">
            <img id="bshopAvatar" class="bshop-avatar" src="assets/npcs/npc_barnaby.png" alt="Barnaby" />
            <div>
              <div class="bshop-title">Barnaby's Traveling Wagon</div>
              <div id="bshopSubtitle" class="bshop-sub">Whispering Woods Caravan</div>
            </div>
          </div>
          <div id="bshopRubies" class="bshop-rubies">💎 0</div>
        </div>
        <div class="bshop-tabs">
          <button class="bshop-tab active" data-tab="consumables">Consumables</button>
          <button class="bshop-tab" data-tab="weapons">Weapons</button>
          <button class="bshop-tab" data-tab="gear">Armor &amp; Relics</button>
        </div>
        <div id="bshopFeedback" class="bshop-feedback"></div>
        <div id="bshopList" class="bshop-list"></div>
        <div class="bshop-footer">
          <button id="bshopLeaveBtn" class="bshop-leave-btn">Leave Caravan &amp; Continue</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const avatar = document.getElementById("bshopAvatar");
    avatar.onerror = () => {
      if (!avatar.dataset.fallback) {
        avatar.dataset.fallback = "1";
        avatar.src = "assets/tokens/token_shared_party.png";
      }
    };

    modal.querySelectorAll(".bshop-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.tab;
        feedbackMsg = "";
        modal.querySelectorAll(".bshop-tab").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderItems();
      });
    });

    document.getElementById("bshopLeaveBtn").addEventListener("click", close);
  }

  function getRubies() {
    return (typeof saveData !== "undefined" && saveData && typeof saveData.rubies === "number")
      ? saveData.rubies
      : 0;
  }

  function setFeedback(text) {
    feedbackMsg = text;
    const fb = document.getElementById("bshopFeedback");
    if (!fb) return;
    if (!text) {
      fb.style.display = "none";
      fb.textContent = "";
    } else {
      fb.style.display = "block";
      fb.textContent = text;
    }
  }

  function buyItem(item) {
    const rubies = getRubies();
    if (rubies < item.cost) {
      setFeedback("Not enough Rubies for that!");
      return;
    }

    if (typeof saveData !== "undefined" && saveData) {
      saveData.rubies = rubies - item.cost;
      if (!Array.isArray(saveData.inventory)) saveData.inventory = [];
      saveData.inventory.push({
        id: item.id,
        name: item.name,
        category: activeTab,
        acquiredBoard: currentBoard
      });
      if (typeof writeLocalSave === "function") {
        writeLocalSave(saveData);
      }
    }

    setFeedback(`Purchased ${item.name}! (-${item.cost} Rubies)`);
    renderItems();
  }

  function renderItems() {
    const rubiesEl = document.getElementById("bshopRubies");
    const listEl = document.getElementById("bshopList");
    if (!rubiesEl || !listEl) return;

    const rubies = getRubies();
    rubiesEl.textContent = `💎 ${rubies}`;
    setFeedback(feedbackMsg);

    const items = (SHOP_CATALOG[activeTab] || []).filter(it => it.minBoard <= currentBoard);
    listEl.innerHTML = "";

    items.forEach(item => {
      const owned = (activeTab !== "consumables" && typeof saveData !== "undefined" && saveData && Array.isArray(saveData.inventory))
        ? saveData.inventory.some(inv => inv.id === item.id)
        : false;

      const row = document.createElement("div");
      row.className = "bshop-item";
      row.innerHTML = `
        <div class="bshop-item-left">
          <div class="bshop-icon">${item.icon}</div>
          <div>
            <div class="bshop-item-name">${item.name}</div>
            <div class="bshop-item-desc">${item.desc}</div>
          </div>
        </div>
        <button class="bshop-buy-btn" ${owned || rubies < item.cost ? "disabled" : ""}>
          ${owned ? "Owned" : `💎 ${item.cost}`}
        </button>
      `;

      const btn = row.querySelector(".bshop-buy-btn");
      if (!owned && rubies >= item.cost) {
        btn.addEventListener("click", () => buyItem(item));
      }

      listEl.appendChild(row);
    });
  }

  function open(opts = {}) {
    ensureModalDOM();
    currentBoard = opts.boardIndex || (typeof saveData !== "undefined" && saveData && saveData.boardIndex) || 1;
    onCloseCallback = typeof opts.onComplete === "function" ? opts.onComplete : null;
    activeTab = "consumables";
    feedbackMsg = "";

    const modal = document.getElementById("barnabyShopModal");
    const subEl = document.getElementById("bshopSubtitle");
    if (subEl) {
      subEl.textContent = BOARD_SUBTITLES[currentBoard] || `Board ${currentBoard} Caravan`;
    }

    modal.querySelectorAll(".bshop-tab").forEach(b => {
      b.classList.toggle("active", b.dataset.tab === activeTab);
    });

    renderItems();
    modal.style.display = "flex";
  }

  function close() {
    const modal = document.getElementById("barnabyShopModal");
    if (modal) modal.style.display = "none";
    if (typeof BoardEngine !== "undefined" && typeof BoardEngine.syncFromSave === "function") {
      BoardEngine.syncFromSave();
    }
    if (onCloseCallback) {
      const cb = onCloseCallback;
      onCloseCallback = null;
      cb();
    }
  }

  return { open, close };
})();

window.ShopModal = ShopModal;
