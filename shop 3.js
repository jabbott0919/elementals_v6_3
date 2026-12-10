// ============================================================
// ELEMENTALS — SELF-CONTAINED 4-TAB FIXED SHOP ENGINE
// Works directly with the 103-line index.html (no HTML edits needed)
// ============================================================

const CSV_CANDIDATES = {
  weapons: [
    "data/elementals_weapons.csv",
    "data/elementals_weapons_v6.3.csv",
    "elementals_weapons.csv",
    "elementals_weapons_v6.3.csv"
  ],
  armor: [
    "data/elementals_armor.csv",
    "data/elementals_equipment.csv",
    "data/elementals_equipment_v6.2.csv",
    "elementals_armor.csv",
    "elementals_equipment.csv",
    "elementals_equipment_v6.2.csv"
  ],
  relics: [
    "data/elementals_relics.csv",
    "data/elementals_mastery_relics.csv",
    "data/elementals_mastery_relics_v6.5.csv",
    "elementals_relics.csv",
    "elementals_mastery_relics.csv",
    "elementals_mastery_relics_v6.5.csv"
  ],
  items: [
    "data/elementals_items.csv",
    "data/elementals_consumables.csv",
    "data/elementals_consumables_v6.2.csv",
    "elementals_items.csv",
    "elementals_consumables.csv",
    "elementals_consumables_v6.2.csv"
  ]
};

let SHOP_CATALOG = {
  weapons: [],
  armor: [],
  relics: [],
  items: []
};

let currentShopTab = "weapons";
let shopDataLoaded = false;

function injectShopUI() {
  if (!document.getElementById("ele-shop-styles")) {
    const style = document.createElement("style");
    style.id = "ele-shop-styles";
    style.textContent = `
      #shop-modal .shop-card {
        max-width: 760px;
        width: 94%;
        max-height: 88vh;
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
      .shop-wallet {
        background: rgba(255, 215, 0, 0.12);
        border: 1px solid rgba(255, 215, 0, 0.35);
        padding: 4px 12px;
        border-radius: 6px;
        font-weight: 700;
        color: #ffd700;
        font-size: 0.95rem;
      }
      .shop-bark {
        font-style: italic;
        opacity: 0.9;
        margin: 0 0 12px 0;
        font-size: 0.92rem;
      }
      .shop-tabs {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
        margin-bottom: 12px;
      }
      .shop-tab-btn {
        padding: 8px 6px;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: rgba(255, 255, 255, 0.06);
        color: #fff;
        font-weight: 700;
        font-size: 0.82rem;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .shop-tab-btn.active {
        background: linear-gradient(180deg, #f5b942, #c98618);
        color: #14100a;
        border-color: #ffd97d;
      }
      .shop-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 10px;
        overflow-y: auto;
        padding-right: 4px;
        flex: 1;
        min-height: 220px;
      }
      .shop-item-card {
        background: rgba(15, 18, 28, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 8px;
        padding: 10px;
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
        font-size: 0.95rem;
        color: #f7e6b5;
      }
      .shop-item-price {
        font-weight: 700;
        color: #ff6b8b;
        white-space: nowrap;
        font-size: 0.9rem;
      }
      .shop-item-desc {
        font-size: 0.8rem;
        line-height: 1.35;
        color: #cfd6e6;
        margin: 0;
      }
      .shop-buy-btn {
        width: 100%;
        padding: 6px 10px;
        font-size: 0.82rem;
      }
      .shop-buy-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .shop-empty {
        grid-column: 1 / -1;
        text-align: center;
        padding: 28px 12px;
        opacity: 0.8;
      }
      .shop-footer {
        margin-top: 12px;
        display: flex;
        justify-content: flex-end;
      }
    `;
    document.head.appendChild(style);
  }

  if (!document.getElementById("shop-modal")) {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <div id="shop-modal" class="modal-backdrop hidden">
        <div class="modal-card shop-card">
          <div class="shop-header">
            <h2 class="cinzel gold-text" style="margin:0;">TRADER'S OUTPOST</h2>
            <div class="shop-wallet">Rubies: <span id="shop-ruby-val">0</span> ◆</div>
          </div>

          <p id="shop-keeper-bark" class="shop-bark">"Fine steel and rare relics—if you've got the rubies."</p>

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
  if (typeof gameState !== "undefined") {
    return gameState.rubies ?? gameState.gold ?? 0;
  }
  return 0;
}

function setPlayerRubies(val) {
  if (typeof gameState !== "undefined") {
    if ("rubies" in gameState) gameState.rubies = val;
    else gameState.gold = val;
  }
  const walletEl = document.getElementById("shop-ruby-val");
  if (walletEl) walletEl.textContent = val;
  if (typeof updateHUD === "function") updateHUD();
}

async function openShop() {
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
  if (typeof endTileTurn === "function") endTileTurn();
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
    grid.innerHTML = `<div class="shop-empty">No CSV items loaded for <b>${tab}</b>. Check that your CSV files are uploaded to <code>data/</code> or root.</div>`;
    return;
  }

  grid.innerHTML = list.map(entry => {
    const canAfford = rubies >= entry.cost;
    return `
      <div class="shop-item-card">
        <div class="shop-item-top">
          <span class="shop-item-name">${entry.name}</span>
          <span class="shop-item-price">${entry.cost} ◆</span>
        </div>
        <p class="shop-item-desc">${entry.desc}</p>
        <button class="ele-btn shop-buy-btn"
                ${canAfford ? "" : "disabled"}
                onclick="buyShopItem('${tab}', '${entry.id}')">
          ${canAfford ? "BUY" : "NEED RUBIES"}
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

  if (typeof gameState !== "undefined") {
    gameState.inventory = gameState.inventory || [];
    gameState.inventory.push({ ...item, qty: 1 });
  }

  const bark = document.getElementById("shop-keeper-bark");
  if (bark) bark.textContent = `"Pleasure doing business! ${item.name} is yours."`;

  renderShopItems(tab);
}

document.addEventListener("DOMContentLoaded", () => {
  injectShopUI();
  initShopData();
});

// Backwards-compatible aliases for any existing tile trigger calls
window.openShop = openShop;
window.openShopModal = openShop;
window.showShop = openShop;
window.closeShop = closeShop;
window.switchShopTab = switchShopTab;
window.filterShop = switchShopTab;
