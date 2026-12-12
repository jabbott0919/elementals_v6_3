/**
 * Elementals Master GDD v6.5 — Loot & Reward Resolution System (loot.js)
 * Handles:
 *  - Board Treasure Chests (DROP_CHEST)
 *  - Tile 100 Realm Boss Spoils (DROP_B1_BOSS - DROP_B5_BOSS)
 *  - Standard Mob Drops (DROP_B1_MOB - DROP_B5_MOB)
 *  - Smart-Loot Duplicate Ruby Conversion (50% cost) & Persistent Astral Armory (468 pieces)
 *  - Armory Meta-Progression Milestones (ARMORY_META_01 - ARMORY_META_04)
 *  - Self-contained Mobile-Friendly Loot Pop-Up UI
 */
(function (global) {
  'use strict';

  const EQUIP_CSV_PATHS = [
    'assets/data/elementals_equipment_v6.3.csv',
    'assets/data/armor.csv',
    'elementals_equipment_v6.3.csv'
  ];

  const CONSUMABLE_CSV_PATHS = [
    'assets/data/elementals_consumables_v6.2.csv',
    'assets/data/consumables.csv',
    'elementals_consumables_v6.2.csv'
  ];

  const TOTAL_ARMORY_PIECES = 468;

  const CHEST_CONFIG = {
    1: { rubyBase: 40,  consTiers: [1],       gearTiers: [3]  },
    2: { rubyBase: 80,  consTiers: [1, 2],    gearTiers: [6]  },
    3: { rubyBase: 120, consTiers: [2, 3],    gearTiers: [9]  },
    4: { rubyBase: 160, consTiers: [2, 3, 4], gearTiers: [12] },
    5: { rubyBase: 200, consTiers: [3, 4],    gearTiers: [13] }
  };

  const BOSS_CONFIG = {
    1: {
      name: 'Elder Thornbark',
      rubies: 200,
      consIds: ['CON_02', 'CON_05', 'CON_07', 'CON_09', 'CON_13'],
      gearTiers: [3],
      dupRubies: 35,
      opensBlacksmith: true
    },
    2: {
      name: 'Frostscale Wyrm',
      rubies: 400,
      consIds: ['CON_02', 'CON_05', 'CON_07', 'CON_10', 'CON_14', 'CON_16'],
      gearTiers: [6],
      dupRubies: 110,
      opensBlacksmith: true
    },
    3: {
      name: 'Magma Core Colossus',
      rubies: 650,
      consIds: ['CON_03', 'CON_06', 'CON_08', 'CON_11', 'CON_15', 'CON_17'],
      gearTiers: [9],
      dupRubies: 250,
      opensBlacksmith: true
    },
    4: {
      name: 'Storm Sovereign Gryphon',
      rubies: 950,
      consIds: ['CON_03', 'CON_06', 'CON_08', 'CON_12', 'CON_15', 'CON_17'],
      gearTiers: [12],
      dupRubies: 520,
      opensBlacksmith: true
    },
    5: {
      name: 'Malakor, Sovereign of the Void',
      rubies: 1500,
      consIds: ['CON_03', 'CON_06', 'CON_08', 'CON_12', 'CON_15', 'CON_17'],
      gearTiers: [13],
      dupRubies: 1050,
      opensBlacksmith: false
    }
  };

  const MOB_CONFIG = {
    1: { rubyMin: 15,  rubyMax: 30,  consChance: 0.25, gearChance: 0.12, consTiers: [1],       gearTiers: [1, 2]   },
    2: { rubyMin: 35,  rubyMax: 60,  consChance: 0.25, gearChance: 0.12, consTiers: [1, 2],    gearTiers: [4, 5]   },
    3: { rubyMin: 65,  rubyMax: 100, consChance: 0.25, gearChance: 0.12, consTiers: [2, 3],    gearTiers: [7, 8]   },
    4: { rubyMin: 105, rubyMax: 150, consChance: 0.25, gearChance: 0.12, consTiers: [2, 3, 4], gearTiers: [10, 11] },
    5: { rubyMin: 150, rubyMax: 220, consChance: 0.25, gearChance: 0.12, consTiers: [3, 4],    gearTiers: [12]     }
  };

  const ARMORY_MILESTONES = [
    {
      id: 'ARMORY_META_01',
      pct: 25,
      count: 117,
      title: '25% Astral Armory Unlocked!',
      desc: '+10% Permanent Rubies earned on all runs & +1 Free Healing Potion at run start.',
      rubyBonusMult: 0.10
    },
    {
      id: 'ARMORY_META_02',
      pct: 50,
      count: 234,
      title: '50% Astral Armory Unlocked!',
      desc: '+20% Permanent Rubies earned, +1 Free Smoke Bomb, & +5% Base HP.',
      rubyBonusMult: 0.20
    },
    {
      id: 'ARMORY_META_03',
      pct: 75,
      count: 351,
      title: '75% Astral Armory Unlocked!',
      desc: '+30% Permanent Rubies earned, +1 Free Elixir of Life, & +5% All Base Stats.',
      rubyBonusMult: 0.30
    },
    {
      id: 'ARMORY_META_04',
      pct: 100,
      count: 468,
      title: '100% Astral Armory Mastered!',
      desc: 'Start every run with 50% Limit Gauge filled & Astral Crown Cosmetic Aura.',
      rubyBonusMult: 0.30
    }
  ];

  const FALLBACK_CONSUMABLES = [
    { item_id: 'CON_01', name: 'Minor Healing Potion',   category: 'Healing',     tier: 1, ruby_cost: 25,  effect_desc: 'Restores 35% Max HP to one hero.' },
    { item_id: 'CON_02', name: 'Greater Healing Potion', category: 'Healing',     tier: 2, ruby_cost: 65,  effect_desc: 'Restores 70% Max HP to one hero.' },
    { item_id: 'CON_03', name: 'Supreme Healing Elixir', category: 'Healing',     tier: 3, ruby_cost: 140, effect_desc: 'Restores 100% Max HP and clears Poison/Burn.' },
    { item_id: 'CON_04', name: 'Minor Mana Vial',        category: 'Mana',        tier: 1, ruby_cost: 30,  effect_desc: 'Restores 40% Max MP to one hero.' },
    { item_id: 'CON_05', name: 'Greater Mana Vial',      category: 'Mana',        tier: 2, ruby_cost: 75,  effect_desc: 'Restores 80% Max MP to one hero.' },
    { item_id: 'CON_06', name: 'Astral Ether',           category: 'Mana',        tier: 3, ruby_cost: 160, effect_desc: 'Restores 100% Max MP to one hero.' },
    { item_id: 'CON_07', name: 'Rejuvenation Draught',   category: 'Hybrid',      tier: 2, ruby_cost: 90,  effect_desc: 'Restores 45% Max HP and 45% Max MP.' },
    { item_id: 'CON_08', name: 'Elixir of Life',         category: 'Revive',      tier: 3, ruby_cost: 180, effect_desc: 'Revives a fallen hero with 60% HP and 40% MP.' },
    { item_id: 'CON_09', name: 'Antidote Tonic',         category: 'Cleanse',     tier: 1, ruby_cost: 25,  effect_desc: 'Cures Poison and Bleed.' },
    { item_id: 'CON_10', name: 'Purifying Panacea',      category: 'Cleanse',     tier: 2, ruby_cost: 70,  effect_desc: 'Removes all negative status effects.' },
    { item_id: 'CON_11', name: 'Berserker Draught',      category: 'Combat Buff', tier: 2, ruby_cost: 85,  effect_desc: '+25% ATK for 3 turns.' },
    { item_id: 'CON_12', name: 'Ironbark Tonic',         category: 'Combat Buff', tier: 2, ruby_cost: 85,  effect_desc: '+25% DEF and +25% MDEF for 3 turns.' },
    { item_id: 'CON_13', name: 'Aether Spark',           category: 'Combat Buff', tier: 2, ruby_cost: 95,  effect_desc: 'Grants +35% Limit Gauge immediately.' },
    { item_id: 'CON_14', name: 'Smoke Bomb',             category: 'Tactical',    tier: 1, ruby_cost: 40,  effect_desc: 'Guaranteed escape from non-boss combat.' },
    { item_id: 'CON_15', name: 'Elemental Prism',        category: 'Tactical',    tier: 3, ruby_cost: 130, effect_desc: 'Next attack hits elemental weakness (+50% DMG).' },
    { item_id: 'CON_16', name: 'Loaded Astral Die',      category: 'Board',       tier: 2, ruby_cost: 110, effect_desc: 'Choose exact roll (1-6) on next board move.' },
    { item_id: 'CON_17', name: 'Wayfinder Compass',      category: 'Board',       tier: 3, ruby_cost: 150, effect_desc: 'Teleport forward up to 6 tiles on the board.' }
  ];

  let equipmentCache = null;
  let consumablesCache = null;
  let loadPromise = null;

  function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current.trim());
    return result;
  }

  function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
    if (lines.length < 2) return [];
    const headers = parseCSVLine(lines[0]).map(h => h.replace(/^\uFEFF/, '').trim());
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i]);
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = cols[idx] !== undefined ? cols[idx] : '';
      });
      rows.push(obj);
    }
    return rows;
  }

  async function tryFetchFirst(paths) {
    for (const path of paths) {
      try {
        const res = await fetch(path + '?v=' + Date.now());
        if (res.ok) {
          const text = await res.text();
          const parsed = parseCSV(text);
          if (parsed.length > 0) return parsed;
        }
      } catch (e) {
        // try next fallback path
      }
    }
    return null;
  }

  async function ensureDataLoaded() {
    if (equipmentCache && consumablesCache) return;
    if (loadPromise) return loadPromise;

    loadPromise = (async () => {
      const [eqRows, conRows] = await Promise.all([
        tryFetchFirst(EQUIP_CSV_PATHS),
        tryFetchFirst(CONSUMABLE_CSV_PATHS)
      ]);

      equipmentCache = (eqRows || [])
        .filter(r => (r.slot || '').toLowerCase() !== 'weapon')
        .map(r => ({
          item_id: r.item_id || r.id || '',
          name: r.name || r.item_name || 'Unknown Gear',
          hero: r.hero || r.character || 'All',
          slot: r.slot || 'Armor',
          tier: parseInt(r.tier, 10) || 1,
          rarity: r.rarity || 'Rare',
          ruby_cost: parseInt(r.ruby_cost || r.cost || r.shop_cost_rubies, 10) || 50,
          primary_stat: r.primary_stat || '',
          primary_val: r.primary_val || '',
          secondary_stat: r.secondary_stat || '',
          secondary_val: r.secondary_val || '',
          set_name: r.set_name || ''
        }));

      consumablesCache = (conRows && conRows.length > 0 ? conRows : FALLBACK_CONSUMABLES).map(r => ({
        item_id: r.item_id || r.id || 'CON_01',
        name: r.name || r.item_name || 'Potion',
        category: r.category || 'Consumable',
        tier: parseInt(r.tier, 10) || 1,
        ruby_cost: parseInt(r.ruby_cost || r.cost, 10) || 30,
        effect_desc: r.effect_desc || r.description || 'Restores vitality.'
      }));
    })();

    return loadPromise;
  }

  function getSaveState() {
    if (global.saveData && typeof global.saveData === 'object') {
      return global.saveData;
    }
    try {
      const raw = localStorage.getItem('elementals_save_v6');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { rubies: 0, armory: [], inventory: { consumables: {} }, armoryMilestones: [] };
  }

  function persistSaveState(state) {
    if (typeof global.writeLocalSave === 'function') {
      global.writeLocalSave(state);
      return;
    }
    try {
      localStorage.setItem('elementals_save_v6', JSON.stringify(state));
    } catch (e) {}
  }

  function getArmoryRubyMultiplier(state) {
    const count = Array.isArray(state.armory) ? state.armory.length : 0;
    if (count >= 351) return 1.30;
    if (count >= 234) return 1.20;
    if (count >= 117) return 1.10;
    return 1.00;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickRandom(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function rollUnownedGear(state, allowedTiers, fallbackDupRubies) {
    if (!Array.isArray(state.armory)) state.armory = [];
    const ownedSet = new Set(state.armory);
    const tierPool = (equipmentCache || []).filter(item => allowedTiers.includes(item.tier));
    const unownedPool = tierPool.filter(item => !ownedSet.has(item.item_id));

    if (unownedPool.length > 0) {
      const chosen = pickRandom(unownedPool);
      state.armory.push(chosen.item_id);
      return {
        type: 'gear',
        isDuplicate: false,
        item: chosen
      };
    }

    // Smart-Loot conversion if all pieces in target tier are owned
    const sampleItem = pickRandom(tierPool);
    const dupValue = fallbackDupRubies || (sampleItem ? Math.max(15, Math.round(sampleItem.ruby_cost * 0.5)) : 50);
    return {
      type: 'smart_loot_rubies',
      isDuplicate: true,
      rubies: dupValue,
      reason: 'Tier Complete — Smart-Loot 50% Ruby Conversion'
    };
  }

  function addConsumableToState(state, item, qty) {
    if (!state.inventory) state.inventory = {};
    if (!state.inventory.consumables) state.inventory.consumables = {};
    const cur = state.inventory.consumables[item.item_id] || 0;
    state.inventory.consumables[item.item_id] = Math.min(99, cur + qty);
  }

  function checkNewMilestones(state) {
    if (!Array.isArray(state.armory)) state.armory = [];
    if (!Array.isArray(state.armoryMilestones)) state.armoryMilestones = [];
    const unlockedCount = state.armory.length;
    const newlyEarned = [];

    for (const m of ARMORY_MILESTONES) {
      if (unlockedCount >= m.count && !state.armoryMilestones.includes(m.id)) {
        state.armoryMilestones.push(m.id);
        newlyEarned.push(m);
      }
    }
    return newlyEarned;
  }

  function injectModalStyles() {
    if (document.getElementById('el-loot-modal-styles')) return;
    const style = document.createElement('style');
    style.id = 'el-loot-modal-styles';
    style.textContent = `
      #el-loot-overlay {
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: rgba(8, 10, 18, 0.86);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        animation: elLootFadeIn 0.22s ease-out;
      }
      @keyframes elLootFadeIn {
        from { opacity: 0; transform: scale(0.96); }
        to { opacity: 1; transform: scale(1); }
      }
      .el-loot-card {
        width: 100%;
        max-width: 390px;
        max-height: 86vh;
        overflow-y: auto;
        background: linear-gradient(165deg, #1a1f35 0%, #101322 100%);
        border: 2px solid #f5c451;
        border-radius: 18px;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.75), 0 0 24px rgba(245, 196, 81, 0.25);
        padding: 20px 18px;
        color: #f4f6fb;
        text-align: center;
      }
      .el-loot-card.boss-theme {
        border-color: #ff6b4a;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.82), 0 0 32px rgba(255, 107, 74, 0.35);
      }
      .el-loot-badge {
        display: inline-block;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 1.2px;
        text-transform: uppercase;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(245, 196, 81, 0.16);
        color: #ffd875;
        border: 1px solid rgba(245, 196, 81, 0.4);
        margin-bottom: 8px;
      }
      .boss-theme .el-loot-badge {
        background: rgba(255, 107, 74, 0.18);
        color: #ff9c85;
        border-color: rgba(255, 107, 74, 0.45);
      }
      .el-loot-title {
        margin: 0 0 4px;
        font-size: 22px;
        font-weight: 800;
        color: #ffffff;
      }
      .el-loot-subtitle {
        margin: 0 0 14px;
        font-size: 13px;
        color: #a9b4d0;
      }
      .el-loot-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-bottom: 16px;
        text-align: left;
      }
      .el-loot-row {
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 11px 12px;
        display: flex;
        align-items: center;
        gap: 11px;
      }
      .el-loot-row.gear-highlight {
        background: linear-gradient(135deg, rgba(168, 85, 247, 0.18), rgba(59, 130, 246, 0.14));
        border-color: rgba(192, 132, 252, 0.5);
      }
      .el-loot-row.milestone-highlight {
        background: linear-gradient(135deg, rgba(245, 196, 81, 0.22), rgba(234, 88, 12, 0.18));
        border-color: #f5c451;
      }
      .el-loot-icon {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: rgba(0, 0, 0, 0.35);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        flex-shrink: 0;
      }
      .el-loot-info {
        flex: 1;
        min-width: 0;
      }
      .el-loot-name {
        font-size: 14px;
        font-weight: 700;
        color: #ffffff;
        margin-bottom: 2px;
      }
      .el-loot-meta {
        font-size: 12px;
        color: #b8c2dc;
        line-height: 1.35;
      }
      .el-loot-armory-bar {
        font-size: 12px;
        color: #ffd875;
        background: rgba(245, 196, 81, 0.1);
        border-radius: 10px;
        padding: 8px 10px;
        margin-bottom: 14px;
        font-weight: 600;
      }
      .el-loot-btn {
        width: 100%;
        padding: 13px 16px;
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #f5c451 0%, #e09f1f 100%);
        color: #141724;
        font-size: 15px;
        font-weight: 800;
        letter-spacing: 0.5px;
        cursor: pointer;
        box-shadow: 0 6px 18px rgba(245, 196, 81, 0.35);
      }
      .el-loot-btn:active {
        transform: scale(0.98);
      }
    `;
    document.head.appendChild(style);
  }

  function openLootModal(options, onClose) {
    injectModalStyles();
    const existing = document.getElementById('el-loot-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'el-loot-overlay';

    const card = document.createElement('div');
    card.className = 'el-loot-card' + (options.theme === 'boss' ? ' boss-theme' : '');

    let rowsHtml = '';
    for (const entry of options.entries) {
      const rowClass = entry.highlight === 'gear'
        ? 'el-loot-row gear-highlight'
        : entry.highlight === 'milestone'
          ? 'el-loot-row milestone-highlight'
          : 'el-loot-row';
      rowsHtml += `
        <div class="${rowClass}">
          <div class="el-loot-icon">${entry.icon}</div>
          <div class="el-loot-info">
            <div class="el-loot-name">${entry.title}</div>
            <div class="el-loot-meta">${entry.detail}</div>
          </div>
        </div>
      `;
    }

    const armoryFooter = options.armoryCount !== undefined
      ? `<div class="el-loot-armory-bar">Astral Armory Collection: ${options.armoryCount} / ${TOTAL_ARMORY_PIECES} Pieces (${Math.floor((options.armoryCount / TOTAL_ARMORY_PIECES) * 100)}%)</div>`
      : '';

    card.innerHTML = `
      <div class="el-loot-badge">${options.badge || 'LOOT ACQUIRED'}</div>
      <h2 class="el-loot-title">${options.title || 'Rewards Found!'}</h2>
      <p class="el-loot-subtitle">${options.subtitle || ''}</p>
      <div class="el-loot-list">${rowsHtml}</div>
      ${armoryFooter}
      <button type="button" class="el-loot-btn" id="el-loot-collect-btn">${options.buttonText || 'COLLECT LOOT'}</button>
    `;

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    const btn = document.getElementById('el-loot-collect-btn');
    btn.addEventListener('click', () => {
      overlay.remove();
      if (typeof onClose === 'function') onClose(options.resultPayload || {});
    });
  }

  async function triggerChestTile(boardIndex, onComplete) {
    await ensureDataLoaded();
    const bNum = Math.min(5, Math.max(1, parseInt(boardIndex, 10) || 1));
    const cfg = CHEST_CONFIG[bNum];
    const state = getSaveState();
    const mult = getArmoryRubyMultiplier(state);

    const entries = [];
    let totalRubies = 0;

    // Independent roll 1: 55% Rubies (40 x board_index)
    if (Math.random() < 0.55) {
      const gained = Math.round(cfg.rubyBase * mult);
      totalRubies += gained;
      entries.push({
        icon: '💎',
        title: `+${gained} Rubies`,
        detail: mult > 1 ? `Base ${cfg.rubyBase} + Armory Bonus (${Math.round((mult - 1) * 100)}%)` : 'Treasure Chest Ruby Cache'
      });
    }

    // Independent roll 2: 30% Consumable (1-2 items)
    if (Math.random() < 0.30) {
      const pool = (consumablesCache || FALLBACK_CONSUMABLES).filter(c => cfg.consTiers.includes(c.tier));
      const chosenCon = pickRandom(pool.length > 0 ? pool : FALLBACK_CONSUMABLES);
      const qty = Math.random() < 0.35 ? 2 : 1;
      addConsumableToState(state, chosenCon, qty);
      entries.push({
        icon: '🧪',
        title: `${chosenCon.name} ×${qty}`,
        detail: `${chosenCon.category} • ${chosenCon.effect_desc}`
      });
    }

    // Independent roll 3: 15% Unowned Top-Tier Armor/Accessory
    if (Math.random() < 0.15) {
      const gearDrop = rollUnownedGear(state, cfg.gearTiers);
      if (gearDrop.type === 'gear') {
        const g = gearDrop.item;
        const statLine = [
          g.primary_stat && g.primary_val ? `+${g.primary_val} ${g.primary_stat}` : '',
          g.secondary_stat && g.secondary_val ? `+${g.secondary_val} ${g.secondary_stat}` : ''
        ].filter(Boolean).join(', ');
        entries.push({
          icon: '🛡️',
          highlight: 'gear',
          title: `[T${g.tier}] ${g.name}`,
          detail: `${g.hero} • ${g.slot}${statLine ? ' • ' + statLine : ''} (Unlocked in Armory!)`
        });
      } else {
        const gained = Math.round(gearDrop.rubies * mult);
        totalRubies += gained;
        entries.push({
          icon: '💎',
          title: `+${gained} Rubies (Smart-Loot)`,
          detail: gearDrop.reason
        });
      }
    }

    // Guaranteed hidden stash fallback if all 3 independent rolls missed
    if (entries.length === 0) {
      const fallbackRubies = Math.round(cfg.rubyBase * 0.5 * mult);
      totalRubies += fallbackRubies;
      entries.push({
        icon: '💎',
        title: `+${fallbackRubies} Rubies`,
        detail: 'Hidden Compartment Ruby Stash'
      });
    }

    state.rubies = (state.rubies || 0) + totalRubies;
    const milestones = checkNewMilestones(state);
    for (const m of milestones) {
      entries.push({
        icon: '👑',
        highlight: 'milestone',
        title: m.title,
        detail: m.desc
      });
    }

    persistSaveState(state);

    openLootModal({
      badge: `BOARD ${bNum} TREASURE CHEST`,
      title: 'Chest Unlocked!',
      subtitle: 'Your party pries open the gilded chest.',
      entries,
      armoryCount: (state.armory || []).length,
      buttonText: 'COLLECT LOOT',
      resultPayload: { rubies: totalRubies, milestones }
    }, onComplete);
  }

  async function triggerBossVictory(boardIndex, onComplete) {
    await ensureDataLoaded();
    const bNum = Math.min(5, Math.max(1, parseInt(boardIndex, 10) || 1));
    const cfg = BOSS_CONFIG[bNum];
    const state = getSaveState();
    const mult = getArmoryRubyMultiplier(state);

    const entries = [];
    let totalRubies = Math.round(cfg.rubies * mult);

    // 1. Guaranteed Boss Ruby Bounty
    entries.push({
      icon: '💎',
      title: `+${totalRubies} Rubies`,
      detail: mult > 1
        ? `Boss Bounty (${cfg.rubies}) + Armory Bonus (${Math.round((mult - 1) * 100)}%)`
        : `${cfg.name} Defeat Bounty`
    });

    // 2. 100% Guaranteed Boss Consumable
    const bossConPool = (consumablesCache || FALLBACK_CONSUMABLES).filter(c => cfg.consIds.includes(c.item_id));
    const chosenCon = pickRandom(bossConPool.length > 0 ? bossConPool : FALLBACK_CONSUMABLES);
    addConsumableToState(state, chosenCon, 1);
    entries.push({
      icon: '🧪',
      title: `${chosenCon.name} ×1`,
      detail: `${chosenCon.category} • ${chosenCon.effect_desc}`
    });

    // 3. 100% Guaranteed Unowned Top-Tier Set Piece
    const gearDrop = rollUnownedGear(state, cfg.gearTiers, cfg.dupRubies);
    if (gearDrop.type === 'gear') {
      const g = gearDrop.item;
      const statLine = [
        g.primary_stat && g.primary_val ? `+${g.primary_val} ${g.primary_stat}` : '',
        g.secondary_stat && g.secondary_val ? `+${g.secondary_val} ${g.secondary_stat}` : ''
      ].filter(Boolean).join(', ');
      entries.push({
        icon: '⚔️',
        highlight: 'gear',
        title: `[T${g.tier}] ${g.name}`,
        detail: `${g.hero} • ${g.slot}${statLine ? ' • ' + statLine : ''} (Unlocked in Armory!)`
      });
    } else {
      const dupGained = Math.round(gearDrop.rubies * mult);
      totalRubies += dupGained;
      entries.push({
        icon: '💎',
        title: `+${dupGained} Rubies (Smart-Loot)`,
        detail: gearDrop.reason
      });
    }

    state.rubies = (state.rubies || 0) + totalRubies;
    const milestones = checkNewMilestones(state);
    for (const m of milestones) {
      entries.push({
        icon: '👑',
        highlight: 'milestone',
        title: m.title,
        detail: m.desc
      });
    }

    persistSaveState(state);

    openLootModal({
      theme: 'boss',
      badge: `BOARD ${bNum} REALM BOSS SPOILS`,
      title: `${cfg.name} Vanquished!`,
      subtitle: cfg.opensBlacksmith
        ? 'Boss spoils claimed! Spectral Blacksmith unlocked.'
        : 'The Void Sovereign has fallen! Ultimate spoils claimed.',
      entries,
      armoryCount: (state.armory || []).length,
      buttonText: 'CLAIM BOSS SPOILS',
      resultPayload: {
        rubies: totalRubies,
        opensBlacksmith: cfg.opensBlacksmith,
        milestones
      }
    }, onComplete);
  }

  async function triggerMobVictory(boardIndex, onComplete) {
    await ensureDataLoaded();
    const bNum = Math.min(5, Math.max(1, parseInt(boardIndex, 10) || 1));
    const cfg = MOB_CONFIG[bNum];
    const state = getSaveState();
    const mult = getArmoryRubyMultiplier(state);

    const entries = [];
    const baseRubies = randInt(cfg.rubyMin, cfg.rubyMax);
    let totalRubies = Math.round(baseRubies * mult);

    entries.push({
      icon: '💎',
      title: `+${totalRubies} Rubies`,
      detail: 'Monster Bounty'
    });

    if (Math.random() < cfg.consChance) {
      const pool = (consumablesCache || FALLBACK_CONSUMABLES).filter(c => cfg.consTiers.includes(c.tier));
      const chosenCon = pickRandom(pool.length > 0 ? pool : FALLBACK_CONSUMABLES);
      addConsumableToState(state, chosenCon, 1);
      entries.push({
        icon: '🧪',
        title: `${chosenCon.name} ×1`,
        detail: `${chosenCon.category} • ${chosenCon.effect_desc}`
      });
    }

    if (Math.random() < cfg.gearChance) {
      const gearDrop = rollUnownedGear(state, cfg.gearTiers);
      if (gearDrop.type === 'gear') {
        const g = gearDrop.item;
        entries.push({
          icon: '🛡️',
          highlight: 'gear',
          title: `[T${g.tier}] ${g.name}`,
          detail: `${g.hero} • ${g.slot} (Unlocked in Armory!)`
        });
      } else {
        const dupGained = Math.round(gearDrop.rubies * mult);
        totalRubies += dupGained;
        entries.push({
          icon: '💎',
          title: `+${dupGained} Rubies (Smart-Loot)`,
          detail: gearDrop.reason
        });
      }
    }

    state.rubies = (state.rubies || 0) + totalRubies;
    const milestones = checkNewMilestones(state);
    for (const m of milestones) {
      entries.push({
        icon: '👑',
        highlight: 'milestone',
        title: m.title,
        detail: m.desc
      });
    }

    persistSaveState(state);

    openLootModal({
      badge: `BOARD ${bNum} VICTORY`,
      title: 'Enemy Defeated!',
      subtitle: 'Spoils gathered from the battlefield.',
      entries,
      armoryCount: (state.armory || []).length,
      buttonText: 'CONTINUE',
      resultPayload: { rubies: totalRubies, milestones }
    }, onComplete);
  }

  global.LootSystem = {
    ensureDataLoaded,
    triggerChestTile,
    triggerBossVictory,
    triggerMobVictory,
    openLootModal
  };
})(window);
