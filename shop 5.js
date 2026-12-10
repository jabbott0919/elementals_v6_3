// ============================================================
// ELEMENTALS — SELF-CONTAINED 4-TAB FIXED SHOP ENGINE
// Synced with board.js (window.ShopModal.open) & main.js (saveData, writeLocalSave)
// ============================================================

const CSV_CANDIDATES = {
  weapons: [
    "assets/data/weapons.csv",
    "assets/data/elementals_weapons.csv",
    "assets/data/elementals_weapons_v6.3.csv",
    "data/weapons.csv",
    "data/elementals_weapons.csv",
    "weapons.csv"
  ],
  armor: [
    "assets/data/armor.csv",
    "assets/data/equipment.csv",
    "assets/data/elementals_armor.csv",
    "assets/data/elementals_equipment_v6.2.csv",
    "data/armor.csv",
    "data/elementals_armor.csv",
    "armor.csv"
  ],
  relics: [
    "assets/data/relics.csv",
    "assets/data/mastery_relics.csv",
    "assets/data/elementals_relics.csv",
    "assets/data/elementals_mastery_relics_v6.5.csv",
    "data/relics.csv",
    "data/elementals_relics.csv",
    "relics.csv"
  ],
  items: [
    "assets/data/consumables.csv",
    "assets/data/items.csv",
    "assets/data/elementals_consumables.csv",
    "assets/data/elementals_consumables_v6.2.csv",
    "data/consumables.csv",
    "data/items.csv",
    "consumables.csv"
  ]
};

let SHOP_CATALOG = {
  weapons: [],
  armor: [],
  relics: [],
  items: []
};

let currentShopTab = "weapons";
let activeBoardIndex = 1;
let shopDataLoaded = false;

function injectShopUI() {
  if (!document.getElementById("ele-shop-styles")) {
    const style = document.createElement("style");
    style.id = "ele-shop-styles";
    style.textContent = `
      #shop-modal {
        position: fixed;
        inset: 0;
        background: rgba(5, 8, 16, 0.86);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 99990;
        padding: 12px;
      }
      #shop-modal.hidden {
        display: none !important;
      }
      #shop-modal .shop-card {
        background: linear-gradient(180deg, #161d31, #0c101d);
        border: 2px solid #f6d57e;
        border-radius: 14px;
        box-shadow: 0 12px 36px rgba(0, 0, 0, 0.85);
        color: #f8fafc;
        max-width: 780px;
        width: 95%;
        max-height: 86vh;
        padding: 16px;
        display: flex;
        flex-direction: column;
      }
      .shop-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 8px;
      }
      .shop-title {
        font-family: Georgia, serif;
        color: #f6d57e;
        font-size: 1.25rem;
        font-weight: 700;
        margin: 0;
        letter-spacing: 0.5px;
      }
      .shop-wallet {
        background: rgba(251, 113, 133, 0.14);
        border: 1px solid rgba(251, 113, 133, 0.45);
        padding: 4px 12px;
        border-radius: 8px;
        font-weight: 700;
        color: #fda4af;
        font-size: 0.95rem;
      }
      .shop-bark {
        font-style: italic;
        color: #cbd5e1;
        margin: 0 0 12px 0;
        font-size: 0.88rem;
      }
      .shop-tabs {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
        margin-bottom: 12px;
      }
      .shop-tab-btn {
        padding: 9px 4px;
        border: 1px solid rgba(246, 213, 126, 0.3);
        background: rgba(255, 255, 255, 0.06);
        color: #e2e8f0;
        font-weight: 700;
        font-size: 0.8rem;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .shop-tab-btn.active {
        background: linear-gradient(180deg, #f6d57e, #ca8a04);
        color: #0f172a;
        border-color: #fef08a;
      }
      .shop-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(225px, 1fr));
        gap: 10px;
        overflow-y: auto;
        padding-right: 4px;
        flex: 1;
        min-height: 220px;
      }
      .shop-item-card {
        background: rgba(10, 14, 26, 0.9);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 10px;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 8px;
      }
      .shop-item-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 8px;
      }
      .shop-item-name {
        font-weight: 700;
        font-size: 0.94rem;
        color: #fef08a;
      }
      .shop-item-price {
        font-weight: 700;
        color: #fb7185;
        white-space: nowrap;
        font-size: 0.9rem;
      }
      .shop-item-desc {
        font-size: 0.8rem;
        line-height: 1.35;
        color: #cbd5e1;
        margin: 0;
      }
      .shop-buy-btn {
        width: 100%;
        padding: 7px 10px;
        font-size: 0.82rem;
        font-weight: 700;
        border-radius: 7px;
        border: 1px solid #f6d57e;
        background: linear-gradient(180deg, #1e293b, #0f172a);
        color: #f6d57e;
        cursor: pointer;
      }
      .shop-buy-btn:hover:not(:disabled) {
        background: #f6d57e;
        color: #0f172a;
      }
      .shop-buy-btn:disabled {
        opacity: 0.4;
        border-color: #475569;
        color: #94a3b8;
        cursor: not-allowed;
      }
      .shop-empty {
        grid-column: 1 / -1;
        text-align: center;
        padding: 28px 12px;
        color: #94a3b8;
      }
      .shop-footer {
        margin-top: 12px;
        display: flex;
        justify-content: flex-end;
      }
    `;
    document.head.appendChild(style);
  }

  if (!document.getElementById("shop-modal") && document.body) {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <div id="shop-modal" class="hidden">
        <div class="shop-card">
          <div class="shop-header">
            <h2 class="shop-title">BARNABY'S OUTPOST</h2>
            <div class="shop-wallet">Rubies: <span id="shop-ruby-val">0</span> ◆</div>
          </div>

          <p id="shop-keeper-bark" class="shop-bark">"Fine steel and rare relics—if you've got the rubies!"</p>

          <div class="shop-tabs">
            <button class="shop-tab-btn active" data-tab="weapons" onclick="switchShopTab('weapons')">WEAPONS</button>
            <button class="shop-tab-btn" data-tab="armor" onclick="switchShopTab('armor')">ARMOR</button>
            <button class="shop-tab-btn" data-tab="relics" onclick="switchShopTab('relics')">RELICS</button>
            <button class="shop-tab-btn" data-tab="items" onclick="switchShopTab('items')">ITEMS</button>
          </div>

          <div id="shop-items-grid" class="shop-grid"></div>

          <div class="shop-footer">
            <button class="ele-btn" onclick="closeShop()">LEAVE SHOP</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrapper.firstElementChild);
  }
}

function parseCSV(text) {
  if (!text) return [];
  const rows = [];
  let row = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cur.trim());
        cur = "";
      } else if (ch === '\r' && next === '\n') {
        row.push(cur.trim());
        rows.push(row);
        row = [];
        cur = "";
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(cur.trim());
        rows.push(row);
        row = [];
        cur = "";
      } else {
        cur += ch;
      }
    }
  }
  if (cur.length > 0 || row.length > 0) {
    row.push(cur.trim());
    rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.replace(/^\uFEFF/, ""));
  return rows.slice(1)
    .filter(r => r.length > 1 && r.some(cell => cell !== ""))
    .map(r => {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = r[idx] !== undefined ? r[idx] : "";
      });
      return obj;
    });
}

async function fetchFirstAvailable(paths) {
  for (const path of paths) {
    try {
      const res = await fetch(path, { cache: "no-store" });
      if (res.ok) {
        const text = await res.text();
        if (text && !text.trim().startsWith("<!DOCTYPE")) {
          return text;
        }
      }
    } catch (_) {}
  }
  return "";
}

function buildWeaponDesc(w) {
  const stats = [];
  if (+w.atk_bonus) stats.push(`+${w.atk_bonus} ATK`);
  if (+w.int_bonus) stats.push(`+${w.int_bonus} INT`);
  if (+w.def_bonus) stats.push(`+${w.def_bonus} DEF`);
  if (+w.hp_bonus)  stats.push(`+${w.hp_bonus} HP`);
  if (+w.spd_bonus) stats.push(`+${w.spd_bonus} SPD`);
  if (+w.acc_bonus) stats.push(`+${w.acc_bonus} ACC`);
  if (w.passive_bonus) stats.push(w.passive_bonus);
  return `${w.hero} • ${w.tier} (${w.rarity}) — ${stats.join(", ")}`;
}

async function initShopData() {
  if (shopDataLoaded) return;

  const [wTxt, aTxt, rTxt, iTxt] = await Promise.all([
    fetchFirstAvailable(CSV_CANDIDATES.weapons),
    fetchFirstAvailable(CSV_CANDIDATES.armor),
    fetchFirstAvailable(CSV_CANDIDATES.relics),
    fetchFirstAvailable(CSV_CANDIDATES.items)
  ]);

  SHOP_CATALOG.weapons = parseCSV(wTxt).map(w => ({
    id: w.item_id,
    type: "weapon",
    name: w.weapon_name,
    cost: parseInt(w.shop_cost_rubies, 10) || 0,
    hero: w.hero,
    tier: parseInt(w.tier_num, 10) || 1,
    board: w.board,
    rarity: w.rarity,
    desc: buildWeaponDesc(w),
    raw: w
  }));

  SHOP_CATALOG.armor = parseCSV(aTxt)
    .filter(a => (a.slot || "").toLowerCase() !== "weapon")
    .map(a => ({
      id: a.item_id,
      type: "armor",
      name: a.item_name,
      cost: parseInt(a.ruby_cost, 10) || 0,
      hero: a.hero,
      tier: parseInt(a.tier_num, 10) || 1,
      slot: a.slot,
      rarity: a.rarity,
      desc: `${a.hero} • ${a.slot} (${a.set_name}) — +${a.primary_val} ${a.primary_stat}, +${a.secondary_val} ${a.secondary_stat}`,
      raw: a
    }));

  SHOP_CATALOG.relics = parseCSV(rTxt).map(r => ({
    id: r.relic_id,
    type: "relic",
    name: r.relic_name,
    cost: parseInt(r.ruby_cost, 10) || 0,
    element: r.element,
    rarity: r.rarity,
    desc: `${r.element} • ${r.role_type} (${r.rarity}) — ${r.effect_description}`,
    raw: r
  }));

  SHOP_CATALOG.items = parseCSV(iTxt).map(i => ({
    id: i.item_id,
    type: "item",
    name: i.item_name,
    cost: parseInt(i.ruby_cost, 10) || 0,
    category: i.category,
    maxStack: parseInt(i.max_stack, 10) || 10,
    desc: `${i.category} — ${i.effect_description}`,
    raw: i
  }));

  if (
    SHOP_CATALOG.weapons.length ||
    SHOP_CATALOG.armor.length ||
    SHOP_CATALOG.relics.length ||
    SHOP_CATALOG.items.length
  ) {
    shopDataLoaded = true;
  }
}

function getPlayerRubies() {
  if (typeof saveData !== "undefined" && saveData) {
    return Number(saveData.rubies) || 0;
  }
  return 0;
}

function setPlayerRubies(val) {
  if (typeof saveData !== "undefined" && saveData) {
    saveData.rubies = Math.max(0, val);
    if (typeof writeLocalSave === "function") {
      writeLocalSave(saveData);
    }
  }
  const walletEl = document.getElementById("shop-ruby-val");
  if (walletEl) walletEl.textContent = Math.max(0, val);
}

async function openShop(opts = {}) {
  if (opts && opts.boardIndex) {
    activeBoardIndex = Number(opts.boardIndex) || 1;
  } else if (typeof saveData !== "undefined" && saveData && saveData.boardIndex) {
    activeBoardIndex = Number(saveData.boardIndex) || 1;
  }

  injectShopUI();
  await initShopData();

  const modal = document.getElementById("shop-modal");
  if (!modal) return;

  setPlayerRubies(getPlayerRubies());
  modal.classList.remove("hidden");
  switchShopTab(currentShopTab || "weapons");
}

function closeShop() {
  const modal = document.getElementById("shop-modal");
  if (modal) modal.classList.add("hidden");
  if (typeof BoardEngine !== "undefined" && typeof BoardEngine.syncFromSave === "function") {
    BoardEngine.syncFromSave();
  }
}

function switchShopTab(tab) {
  currentShopTab = tab;
  document.querySelectorAll(".shop-tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  renderShopItems(tab);
}

function renderShopItems(tab) {
  const grid = document.getElementById("shop-items-grid");
  if (!grid) return;

  const list = SHOP_CATALOG[tab] || [];
  const rubies = getPlayerRubies();

  if (list.length === 0) {
    grid.innerHTML = `<div class="shop-empty">No CSV items loaded for <b>${tab}</b>. Check that your CSV files are in <code>assets/data/</code>.</div>`;
    return;
  }

  grid.innerHTML = list.map(entry => {
    const canAfford = rubies >= entry.cost;
    const isUnlocked =
      typeof saveData !== "undefined" &&
      saveData &&
      Array.isArray(saveData.armoryUnlocked) &&
      saveData.armoryUnlocked.includes(entry.id) &&
      entry.type !== "item";

    return `
      <div class="shop-item-card">
        <div class="shop-item-top">
          <span class="shop-item-name">${entry.name}</span>
          <span class="shop-item-price">${entry.cost} ◆</span>
        </div>
        <p class="shop-item-desc">${entry.desc}</p>
        <button class="shop-buy-btn"
                ${canAfford && !isUnlocked ? "" : "disabled"}
                onclick="buyShopItem('${tab}', '${entry.id}')">
          ${isUnlocked ? "OWNED" : canAfford ? "BUY" : "NEED RUBIES"}
        </button>
      </div>
    `;
  }).join("");
}

function buyShopItem(tab, itemId) {
  const list = SHOP_CATALOG[tab] || [];
  const item = list.find(x => x.id === itemId);
  if (!item) return;

  const rubies = getPlayerRubies();
  if (rubies < item.cost) return;

  setPlayerRubies(rubies - item.cost);

  if (typeof saveData !== "undefined" && saveData) {
    if (item.type === "item") {
      saveData.consumables = saveData.consumables || {};
      saveData.consumables[item.id] = (saveData.consumables[item.id] || 0) + 1;
    } else {
      saveData.armoryUnlocked = saveData.armoryUnlocked || [];
      if (!saveData.armoryUnlocked.includes(item.id)) {
        saveData.armoryUnlocked.push(item.id);
      }
    }
    if (typeof writeLocalSave === "function") {
      writeLocalSave(saveData);
    }
  }

  const bark = document.getElementById("shop-keeper-bark");
  if (bark) bark.textContent = `"Pleasure doing business! ${item.name} is yours."`;

  renderShopItems(tab);
}

if (document.body) {
  injectShopUI();
  initShopData();
} else {
  document.addEventListener("DOMContentLoaded", () => {
    injectShopUI();
    initShopData();
  });
}

// Exact API object expected by board.js: window.ShopModal.open({ boardIndex })
window.ShopModal = {
  open: openShop,
  close: closeShop,
  switchTab: switchShopTab
};

window.openShop = openShop;
window.closeShop = closeShop;
window.switchShopTab = switchShopTab;
