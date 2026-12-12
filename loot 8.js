// loot.js — Elementals Smart-Loot, Treasure Chest, Boss Spoils, Mimic & Mysterious Peddler Engine (v6.6)
(function () {
  'use strict';

  const SAVE_KEY = 'elementals_save_v1';

  const DATA_PATHS = {
    armor: 'assets/data/armor.csv',
    weapons: 'assets/data/weapons.csv',
    relics: 'assets/data/relics.csv',
    consumables: 'assets/data/consumables.csv'
  };

  let dbCache = {
    loaded: false,
    loading: null,
    armor: [],
    weapons: [],
    relics: [],
    consumables: []
  };

  // --------------------------------------------------------------------------
  // CSV PARSER & LOADER
  // --------------------------------------------------------------------------
  function parseCSV(text) {
    const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(l => l.trim().length > 0);
    if (lines.length < 2) return [];
    const headers = splitCSVLine(lines[0]).map(h => h.trim());
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = splitCSVLine(lines[i]);
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = (cols[idx] !== undefined ? cols[idx] : '').trim();
      });
      rows.push(obj);
    }
    return rows;
  }

  function splitCSVLine(line) {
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
        result.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
    result.push(current);
    return result;
  }

  async function ensureDataLoaded() {
    if (dbCache.loaded) return dbCache;
    if (dbCache.loading) return dbCache.loading;

    dbCache.loading = (async () => {
      try {
        const bust = '?v=' + Date.now();
        const [armorRes, weaponsRes, relicsRes, consRes] = await Promise.all([
          fetch(DATA_PATHS.armor + bust).then(r => r.ok ? r.text() : ''),
          fetch(DATA_PATHS.weapons + bust).then(r => r.ok ? r.text() : ''),
          fetch(DATA_PATHS.relics + bust).then(r => r.ok ? r.text() : ''),
          fetch(DATA_PATHS.consumables + bust).then(r => r.ok ? r.text() : '')
        ]);
        dbCache.armor = parseCSV(armorRes);
        dbCache.weapons = parseCSV(weaponsRes);
        dbCache.relics = parseCSV(relicsRes);
        dbCache.consumables = parseCSV(consRes);
        dbCache.loaded = true;
      } catch (err) {
        console.warn('[LootSystem] Failed to load one or more CSV files:', err);
      }
      return dbCache;
    })();

    return dbCache.loading;
  }

  // --------------------------------------------------------------------------
  // SAVE STATE & ARMORY HELPERS
  // --------------------------------------------------------------------------
  function getSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      version: '6.6',
      rubies: 100,
      boardIndex: 1,
      tileIndex: 1,
      level: 1,
      xp: 0,
      armory: [],
      armoryUnlocked: [],
      weaponsUnlocked: [],
      relics: [],
      consumables: {}
    };
  }

  function writeSave(sd) {
    if (!Array.isArray(sd.armory)) sd.armory = Array.isArray(sd.armoryUnlocked) ? [...sd.armoryUnlocked] : [];
    sd.armoryUnlocked = [...sd.armory];
    if (!Array.isArray(sd.weaponsUnlocked)) sd.weaponsUnlocked = [];
    if (!Array.isArray(sd.relics)) sd.relics = [];
    if (!sd.consumables || typeof sd.consumables !== 'object') sd.consumables = {};
    sd.timestamp = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(sd));
    } catch (e) {
      console.warn('[LootSystem] Save error:', e);
    }
    if (typeof window.syncFromSave === 'function') {
      try { window.syncFromSave(); } catch (e) {}
    }
  }

  function getArmoryRubyMultiplier(sd) {
    const unlockedCount = Array.isArray(sd.armory) ? sd.armory.length : 0;
    if (unlockedCount >= 468) return 1.30; // 100% Milestone
    if (unlockedCount >= 351) return 1.20; // 75% Milestone
    if (unlockedCount >= 234) return 1.15; // 50% Milestone
    if (unlockedCount >= 117) return 1.10; // 25% Milestone
    return 1.00;
  }

  function checkArmoryMilestones(sd) {
    const count = Array.isArray(sd.armory) ? sd.armory.length : 0;
    if (!Array.isArray(sd.milestonesClaimed)) sd.milestonesClaimed = [];
    const unlockedNow = [];

    const thresholds = [
      { id: 'ARMORY_META_01', req: 117, label: '25% Astral Armory (117/468)', bonus: '+5% Max HP/MP, +10% Rubies, +100 Run Start Rubies' },
      { id: 'ARMORY_META_02', req: 234, label: '50% Astral Armory (234/468)', bonus: '+10% Crit DMG, +15% Rubies, Start w/ Loaded 1d6 & Overdrive Core' },
      { id: 'ARMORY_META_03', req: 351, label: '75% Astral Armory (351/468)', bonus: '+15% Elemental Synergy DMG, +20% Rubies, +25% Start Limit Gauge' },
      { id: 'ARMORY_META_04', req: 468, label: '100% Astral Ascendance (468/468)', bonus: '+20% All Party Stats, +30% Rubies, +1 Free Weapon Temper' }
    ];

    thresholds.forEach(m => {
      if (count >= m.req && !sd.milestonesClaimed.includes(m.id)) {
        sd.milestonesClaimed.push(m.id);
        unlockedNow.push(m);
      }
    });
    return unlockedNow;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickRandom(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function addConsumable(sd, item, qty) {
    const id = item.item_id || item.id;
    const maxStack = Number(item.max_stack) || 9;
    const prev = Number(sd.consumables[id]) || 0;
    sd.consumables[id] = Math.min(maxStack, prev + qty);
  }

  // --------------------------------------------------------------------------
  // SMART-LOOT ARMOR / ACCESSORY RESOLVER (468-PIECE POOL)
  // --------------------------------------------------------------------------
  function rollSmartArmorDrop(sd, tiersAllowed, fallbackDupRubies) {
    const pool = dbCache.armor.filter(row => {
      const t = Number(row.tier);
      return tiersAllowed.includes(t);
    });

    const ownedSet = new Set(Array.isArray(sd.armory) ? sd.armory : []);
    const unowned = pool.filter(row => !ownedSet.has(row.item_id));

    if (unowned.length > 0) {
      const chosen = pickRandom(unowned);
      sd.armory.push(chosen.item_id);
      const milestones = checkArmoryMilestones(sd);
      return {
        type: 'ARMOR',
        isDuplicate: false,
        item: chosen,
        milestones
      };
    }

    // Duplicate conversion (+50% Ruby cost)
    const sample = pickRandom(pool);
    const dupRubies = sample ? Math.max(10, Math.round((Number(sample.ruby_cost) || 20) * 0.5)) : (fallbackDupRubies || 25);
    sd.rubies = (Number(sd.rubies) || 0) + dupRubies;
    return {
      type: 'DUPLICATE_RUBIES',
      isDuplicate: true,
      rubies: dupRubies,
      tierLabel: `Tier ${tiersAllowed.join('/')}`
    };
  }

  function pickConsumableForBoard(boardIndex, preferHighTier) {
    if (!dbCache.consumables.length) {
      return { item_id: 'CON_01', item_name: 'Minor Healing Potion', description: 'Restores 35% Max HP to 1 ally.', max_stack: 9 };
    }
    const maxTier = Math.min(5, Math.max(1, Number(boardIndex) || 1));
    let candidates = dbCache.consumables.filter(c => {
      const req = Number(c.unlock_board || c.min_board || 1);
      return req <= maxTier;
    });
    if (!candidates.length) candidates = dbCache.consumables;
    if (preferHighTier && candidates.length > 4) {
      const topHalf = candidates.slice(Math.floor(candidates.length / 2));
      return pickRandom(topHalf);
    }
    return pickRandom(candidates);
  }

  // --------------------------------------------------------------------------
  // SECTION 1: BOARD TREASURE CHESTS (DROP_CHEST)
  // --------------------------------------------------------------------------
  async function triggerChestTile(boardIndex, onComplete) {
    await ensureDataLoaded();
    const bNum = Math.min(5, Math.max(1, Number(boardIndex) || 1));
    const sd = getSave();
    const mult = getArmoryRubyMultiplier(sd);
    const rewards = [];

    // Roll 1: 55% chance for 40 * board_index Rubies
    if (Math.random() < 0.55) {
      const amt = Math.round(40 * bNum * mult);
      sd.rubies = (Number(sd.rubies) || 0) + amt;
      rewards.push({
        badge: 'TREASURE RUBIES',
        badgeColor: '#ffd54f',
        title: `+${amt} Rubies`,
        subtitle: `Glistening gems inside the chest${mult > 1 ? ` (incl. +${Math.round((mult - 1) * 100)}% Armory Bonus)` : ''}.`
      });
    }

    // Roll 2: 30% chance for 1–2 Consumables
    if (Math.random() < 0.30) {
      const qty = Math.random() < 0.35 ? 2 : 1;
      const cons = pickConsumableForBoard(bNum, false);
      addConsumable(sd, cons, qty);
      rewards.push({
        badge: 'SUPPLY CACHE',
        badgeColor: '#4fc3f7',
        title: `${cons.item_name} x${qty}`,
        subtitle: cons.description || 'Added to your party satchel.'
      });
    }

    // Roll 3: 15% chance for 1 Unowned Armor/Accessory from Board Tier + 1
    const chestTierMap = { 1: [3], 2: [6], 3: [9], 4: [12], 5: [13] };
    if (Math.random() < 0.15) {
      const gearDrop = rollSmartArmorDrop(sd, chestTierMap[bNum] || [3], 25 * bNum);
      if (!gearDrop.isDuplicate) {
        const it = gearDrop.item;
        rewards.push({
          badge: `TIER ${it.tier} RELIC GEAR (${it.hero})`,
          badgeColor: '#ce93d8',
          title: it.item_name,
          subtitle: `${it.slot} • +${it.primary_val} ${it.primary_stat} • Unlocked in Astral Armory (${sd.armory.length}/468)`
        });
        gearDrop.milestones.forEach(m => {
          rewards.push({
            badge: 'ARMORY MILESTONE!',
            badgeColor: '#ffb74d',
            title: m.label,
            subtitle: m.bonus
          });
        });
      } else {
        rewards.push({
          badge: 'SMART-LOOT SALVAGE',
          badgeColor: '#ffd54f',
          title: `+${gearDrop.rubies} Rubies`,
          subtitle: `All ${gearDrop.tierLabel} pieces already unlocked — converted at 50% value.`
        });
      }
    }

    // Fallback if all 3 independent rolls missed
    if (rewards.length === 0) {
      const fallbackAmt = Math.round(25 * bNum * mult);
      sd.rubies = (Number(sd.rubies) || 0) + fallbackAmt;
      rewards.push({
        badge: 'HIDDEN COMPARTMENT',
        badgeColor: '#ffd54f',
        title: `+${fallbackAmt} Rubies`,
        subtitle: 'Found a concealed pouch of Rubies beneath the false bottom!'
      });
    }

    writeSave(sd);
    openLootModal({
      header: 'TREASURE CHEST OPENED!',
      subHeader: `Realm ${bNum} Cache • Armory: ${sd.armory.length}/468`,
      accent: '#ffd54f',
      rewards,
      onClose: onComplete
    });
  }

  // --------------------------------------------------------------------------
  // SECTION 2: STANDARD BOARD ENEMIES (DROP_B1_MOB - DROP_B5_MOB)
  // --------------------------------------------------------------------------
  async function triggerMobVictory(boardIndex, onComplete) {
    await ensureDataLoaded();
    const bNum = Math.min(5, Math.max(1, Number(boardIndex) || 1));
    const sd = getSave();
    const mult = getArmoryRubyMultiplier(sd);
    const rewards = [];

    const mobTable = {
      1: { minR: 15, maxR: 30, tiers: [1, 2], dup: 15 },
      2: { minR: 35, maxR: 55, tiers: [4, 5], dup: 40 },
      3: { minR: 65, maxR: 95, tiers: [7, 8], dup: 95 },
      4: { minR: 100, maxR: 140, tiers: [10, 11], dup: 210 },
      5: { minR: 150, maxR: 220, tiers: [12], dup: 320 }
    };
    const cfg = mobTable[bNum];

    const rubyAmt = Math.round(randInt(cfg.minR, cfg.maxR) * mult);
    sd.rubies = (Number(sd.rubies) || 0) + rubyAmt;
    rewards.push({
      badge: 'VICTORY BOUNTY',
      badgeColor: '#ffd54f',
      title: `+${rubyAmt} Rubies`,
      subtitle: 'Collected from defeated foes.'
    });

    if (Math.random() < 0.25) {
      const cons = pickConsumableForBoard(bNum, false);
      addConsumable(sd, cons, 1);
      rewards.push({
        badge: 'ITEM DROP',
        badgeColor: '#4fc3f7',
        title: `${cons.item_name} x1`,
        subtitle: cons.description || 'Added to inventory.'
      });
    }

    if (Math.random() < 0.12) {
      const gearDrop = rollSmartArmorDrop(sd, cfg.tiers, cfg.dup);
      if (!gearDrop.isDuplicate) {
        const it = gearDrop.item;
        rewards.push({
          badge: `TIER ${it.tier} ARMOR DROP (${it.hero})`,
          badgeColor: '#ce93d8',
          title: it.item_name,
          subtitle: `${it.slot} • +${it.primary_val} ${it.primary_stat} • Armory (${sd.armory.length}/468)`
        });
      } else {
        rewards.push({
          badge: 'SMART-LOOT SALVAGE',
          badgeColor: '#ffd54f',
          title: `+${gearDrop.rubies} Rubies`,
          subtitle: 'Duplicate gear converted at 50% Ruby value.'
        });
      }
    }

    writeSave(sd);
    openLootModal({
      header: 'ENEMY DEFEATED!',
      subHeader: `Realm ${bNum} Battle Spoils`,
      accent: '#81c784',
      rewards,
      onClose: onComplete
    });
  }

  // --------------------------------------------------------------------------
  // SECTION 3: TILE 100 REALM BOSS SPOILS (DROP_B1_BOSS - DROP_B5_BOSS)
  // --------------------------------------------------------------------------
  async function triggerBossVictory(boardIndex, onComplete) {
    await ensureDataLoaded();
    const bNum = Math.min(5, Math.max(1, Number(boardIndex) || 1));
    const sd = getSave();
    const mult = getArmoryRubyMultiplier(sd);
    const rewards = [];

    const bossTable = {
      1: { name: 'Elder Thornbark', rubies: 200, tier: [3], dup: 35, blacksmith: true },
      2: { name: 'Frostscale Wyrm', rubies: 400, tier: [6], dup: 110, blacksmith: true },
      3: { name: 'Magma Core Colossus', rubies: 650, tier: [9], dup: 250, blacksmith: true },
      4: { name: 'Storm Sovereign Gryphon', rubies: 950, tier: [12], dup: 520, blacksmith: true },
      5: { name: 'Malakor, The Void Sovereign', rubies: 1500, tier: [13], dup: 1050, blacksmith: false }
    };
    const cfg = bossTable[bNum];

    const rubyAmt = Math.round(cfg.rubies * mult);
    sd.rubies = (Number(sd.rubies) || 0) + rubyAmt;
    rewards.push({
      badge: 'GUARDIAN BOUNTY',
      badgeColor: '#ffd54f',
      title: `+${rubyAmt} Rubies`,
      subtitle: `${cfg.name} vanquished!`
    });

    const cons = pickConsumableForBoard(bNum, true);
    addConsumable(sd, cons, 1);
    rewards.push({
      badge: 'BOSS SUPPLY DROP',
      badgeColor: '#4fc3f7',
      title: `${cons.item_name} x1`,
      subtitle: cons.description || 'Rare restorative added to party bag.'
    });

    const gearDrop = rollSmartArmorDrop(sd, cfg.tier, cfg.dup);
    if (!gearDrop.isDuplicate) {
      const it = gearDrop.item;
      rewards.push({
        badge: `GUARANTEED TIER ${it.tier} RELIC (${it.hero})`,
        badgeColor: '#ff8a65',
        title: it.item_name,
        subtitle: `${it.slot} • +${it.primary_val} ${it.primary_stat} • Armory (${sd.armory.length}/468)`
      });
      gearDrop.milestones.forEach(m => {
        rewards.push({
          badge: 'ARMORY MILESTONE!',
          badgeColor: '#ffb74d',
          title: m.label,
          subtitle: m.bonus
        });
      });
    } else {
      rewards.push({
        badge: 'DIVINE SMART-LOOT JACKPOT',
        badgeColor: '#ffd54f',
        title: `+${gearDrop.rubies} Rubies`,
        subtitle: `All Tier ${cfg.tier[0]} pieces owned — converted at 50% Ruby value!`
      });
    }

    writeSave(sd);
    openLootModal({
      header: `${cfg.name.toUpperCase()} DEFEATED!`,
      subHeader: `Realm ${bNum} Guardian Spoils • Armory: ${sd.armory.length}/468`,
      accent: '#ff8a65',
      rewards,
      onClose: () => {
        if (typeof onComplete === 'function') {
          onComplete({ opensBlacksmith: cfg.blacksmith, boardIndex: bNum });
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // SECTION 4: MIMIC CHEST ENCOUNTERS (PRY SUCCESS & MIMIC FIGHT)
  // --------------------------------------------------------------------------
  async function triggerMimicPrySuccess(boardIndex, onComplete) {
    await ensureDataLoaded();
    const bNum = Math.min(5, Math.max(1, Number(boardIndex) || 1));
    const sd = getSave();
    const mult = getArmoryRubyMultiplier(sd);
    const rewards = [];

    // 2x Treasure Chest Rubies (80 * board_index)
    const rubyAmt = Math.round(80 * bNum * mult);
    sd.rubies = (Number(sd.rubies) || 0) + rubyAmt;
    rewards.push({
      badge: 'CLEAN PRY JACKPOT (2X)',
      badgeColor: '#ffd54f',
      title: `+${rubyAmt} Rubies`,
      subtitle: 'Pried open before the Mimic could snap its jaws!'
    });

    // Guaranteed unowned Armor/Accessory from Board Tier + 1
    const mimicTierMap = { 1: [3], 2: [6], 3: [9], 4: [12], 5: [13] };
    const gearDrop = rollSmartArmorDrop(sd, mimicTierMap[bNum] || [3], 45 * bNum);
    if (!gearDrop.isDuplicate) {
      const it = gearDrop.item;
      rewards.push({
        badge: `MIMIC HOARD TIER ${it.tier} (${it.hero})`,
        badgeColor: '#ce93d8',
        title: it.item_name,
        subtitle: `${it.slot} • +${it.primary_val} ${it.primary_stat} • Armory (${sd.armory.length}/468)`
      });
      gearDrop.milestones.forEach(m => {
        rewards.push({
          badge: 'ARMORY MILESTONE!',
          badgeColor: '#ffb74d',
          title: m.label,
          subtitle: m.bonus
        });
      });
    } else {
      rewards.push({
        badge: 'SMART-LOOT SALVAGE',
        badgeColor: '#ffd54f',
        title: `+${gearDrop.rubies} Rubies`,
        subtitle: `All ${gearDrop.tierLabel} pieces already unlocked — converted at 50% value.`
      });
    }

    writeSave(sd);

    const showModal = () => {
      openLootModal({
        header: 'MIMIC LOCK PRIED OPEN!',
        subHeader: `Realm ${bNum} Clean Heist • Armory: ${sd.armory.length}/468`,
        accent: '#ffd54f',
        rewards,
        onClose: onComplete
      });
    };

    if (typeof window.playTileCutin === 'function') {
      window.playTileCutin('MIMIC_PRY', showModal);
    } else {
      showModal();
    }
  }

  async function triggerMimicAmbush(boardIndex, onComplete) {
    await ensureDataLoaded();
    const bNum = Math.min(5, Math.max(1, Number(boardIndex) || 1));

    const afterCutin = () => {
      // If CombatEngine supports Mimic battles, launch it; otherwise award Mimic Victory Spoils directly
      if (window.CombatEngine && typeof window.CombatEngine.startMimicBattle === 'function') {
        window.CombatEngine.startMimicBattle(bNum, () => triggerMimicFightVictory(bNum, onComplete));
      } else {
        triggerMimicFightVictory(bNum, onComplete);
      }
    };

    if (typeof window.playTileCutin === 'function') {
      window.playTileCutin('MIMIC_FIGHT', afterCutin);
    } else {
      afterCutin();
    }
  }

  async function triggerMimicFightVictory(boardIndex, onComplete) {
    await ensureDataLoaded();
    const bNum = Math.min(5, Math.max(1, Number(boardIndex) || 1));
    const sd = getSave();
    const mult = getArmoryRubyMultiplier(sd);
    const rewards = [];

    // 1.5x Chest Rubies (60 * board_index) + 1 Rare Consumable + 50% Armor chance
    const rubyAmt = Math.round(60 * bNum * mult);
    sd.rubies = (Number(sd.rubies) || 0) + rubyAmt;
    rewards.push({
      badge: 'MIMIC BOUNTY',
      badgeColor: '#ffd54f',
      title: `+${rubyAmt} Rubies`,
      subtitle: 'Salvaged from the shattered Mimic!'
    });

    const cons = pickConsumableForBoard(bNum, true);
    addConsumable(sd, cons, 1);
    rewards.push({
      badge: 'MIMIC STASH',
      badgeColor: '#4fc3f7',
      title: `${cons.item_name} x1`,
      subtitle: cons.description || 'Recovered from inside the Mimic.'
    });

    const mimicTierMap = { 1: [3], 2: [6], 3: [9], 4: [12], 5: [13] };
    if (Math.random() < 0.50) {
      const gearDrop = rollSmartArmorDrop(sd, mimicTierMap[bNum] || [3], 40 * bNum);
      if (!gearDrop.isDuplicate) {
        const it = gearDrop.item;
        rewards.push({
          badge: `TIER ${it.tier} RELIC DROP (${it.hero})`,
          badgeColor: '#ce93d8',
          title: it.item_name,
          subtitle: `${it.slot} • +${it.primary_val} ${it.primary_stat} • Armory (${sd.armory.length}/468)`
        });
      }
    }

    writeSave(sd);
    openLootModal({
      header: 'MIMIC VANQUISHED!',
      subHeader: `Realm ${bNum} Ambush Survived • Armory: ${sd.armory.length}/468`,
      accent: '#ff7043',
      rewards,
      onClose: onComplete
    });
  }

  // --------------------------------------------------------------------------
  // SECTION 5: MYSTERIOUS PEDDLER (5 ROTATING LINES + 2 EXCLUSIVE DEALS)
  // --------------------------------------------------------------------------
  const PEDDLER_LINES = [
    "Ah, fresh travelers! My wares fell off an astral wagon—don't ask which dimension.",
    "Rubies are merely shiny pebbles, friend... trade them for questionable cosmic power!",
    "This orb whispers your future—and it says you're about to make a reckless purchase!",
    "No refunds, no warranties, and definitely no asking why that potion is humming.",
    "All your vitality for a forbidden relic? Come now, 1 HP is practically immortal!"
  ];

  async function triggerPeddlerModal(boardIndex, onComplete) {
    await ensureDataLoaded();
    const bNum = Math.min(5, Math.max(1, Number(boardIndex) || 1));
    const sd = getSave();
    const quote = pickRandom(PEDDLER_LINES);

    const crateCost = 150 * bNum;
    const ownedRelics = new Set(Array.isArray(sd.relics) ? sd.relics : []);
    const unownedRelics = dbCache.relics.filter(r => !ownedRelics.has(r.relic_id));

    const existing = document.getElementById('elementals-loot-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'elementals-loot-modal';
    overlay.style.cssText = `
      position: fixed; inset: 0; z-index: 10050;
      background: rgba(10, 6, 22, 0.86);
      display: flex; align-items: center; justify-content: center;
      padding: 16px; font-family: system-ui, -apple-system, sans-serif;
    `;

    const canAffordCrate = (Number(sd.rubies) || 0) >= crateCost;
    const canTakeBargain = unownedRelics.length > 0;

    overlay.innerHTML = `
      <div style="
        width: 100%; max-width: 410px;
        background: linear-gradient(180deg, #241038 0%, #12081f 100%);
        border: 2px solid #ba68c8; border-radius: 18px;
        box-shadow: 0 18px 45px rgba(0,0,0,0.75);
        color: #f3e5f5; padding: 18px; box-sizing: border-box;
      ">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span style="font-size:11px; font-weight:800; letter-spacing:1px; color:#ce93d8; text-transform:uppercase;">
            Interdimensional Rift Merchant
          </span>
          <span style="font-size:12px; font-weight:800; color:#ffd54f;">
            💎 ${Number(sd.rubies) || 0} Rubies
          </span>
        </div>

        <h2 style="margin:0 0 10px 0; font-size:20px; color:#ffffff; letter-spacing:0.3px;">
          Mysterious Peddler
        </h2>

        <div style="
          background: rgba(186, 104, 200, 0.14);
          border-left: 3px solid #ce93d8;
          border-radius: 10px; padding: 10px 12px;
          font-size: 13px; font-style: italic; line-height: 1.4;
          color: #f8bbd0; margin-bottom: 14px;
        ">
          “${quote}”
        </div>

        <div id="peddler-deals-list" style="display:flex; flex-direction:column; gap:10px; margin-bottom:14px;">
          <div style="
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,213,79,0.45);
            border-radius: 12px; padding: 12px;
          ">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <strong style="font-size:14px; color:#ffd54f;">📦 Mystery Astral Crate</strong>
              <span style="font-size:12px; font-weight:800; color:#ffd54f;">${crateCost} Rubies</span>
            </div>
            <p style="margin:0 0 10px 0; font-size:12px; color:#e1bee7; line-height:1.35;">
              Guaranteed unowned Realm ${bNum}–${Math.min(5, bNum + 1)} Armor/Accessory piece + 1 rare consumable.
            </p>
            <button id="peddler-buy-crate" ${canAffordCrate ? '' : 'disabled'} style="
              width:100%; padding:9px; border-radius:9px; border:none;
              background: ${canAffordCrate ? 'linear-gradient(135deg, #ffd54f, #ffb300)' : '#4a3b59'};
              color: ${canAffordCrate ? '#1b1026' : '#9e8fb0'};
              font-weight:800; font-size:12px; cursor:${canAffordCrate ? 'pointer' : 'not-allowed'};
            ">
              ${canAffordCrate ? `BUY MYSTERY CRATE (${crateCost} RUBIES)` : `NOT ENOUGH RUBIES (${crateCost} REQ)`}
            </button>
          </div>

          <div style="
            background: rgba(211, 47, 47, 0.14); border: 1px solid rgba(239, 83, 80, 0.65);
            border-radius: 12px; padding: 12px;
          ">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <strong style="font-size:14px; color:#ff8a80;">🩸 The Shadow Bargain</strong>
              <span style="font-size:12px; font-weight:800; color:#ff8a80;">ALL PARTY -> 1 HP</span>
            </div>
            <p style="margin:0 0 10px 0; font-size:12px; color:#ffcdd2; line-height:1.35;">
              Costs 0 Rubies. Drains every living party member to <strong>1 HP</strong> in exchange for 1 random unowned <strong>Elemental Mastery Relic</strong>!
            </p>
            <button id="peddler-take-bargain" ${canTakeBargain ? '' : 'disabled'} style="
              width:100%; padding:9px; border-radius:9px; border:none;
              background: ${canTakeBargain ? 'linear-gradient(135deg, #e53935, #8e0000)' : '#4a3b59'};
              color: #ffffff;
              font-weight:800; font-size:12px; cursor:${canTakeBargain ? 'pointer' : 'not-allowed'};
            ">
              ${canTakeBargain ? 'SEAL THE SHADOW BARGAIN (DROP TO 1 HP)' : 'ALL 32 RELICS ALREADY OWNED'}
            </button>
          </div>
        </div>

        <button id="peddler-leave-btn" style="
          width: 100%; padding: 11px; border-radius: 10px;
          background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.25);
          color: #ffffff; font-weight: 800; font-size: 13px; cursor: pointer;
        ">
          STEP AWAY FROM THE RIFT
        </button>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeAll = () => {
      overlay.remove();
      if (typeof onComplete === 'function') onComplete();
    };

    document.getElementById('peddler-leave-btn').onclick = closeAll;

    const crateBtn = document.getElementById('peddler-buy-crate');
    if (crateBtn && canAffordCrate) {
      crateBtn.onclick = () => {
        const fresh = getSave();
        if ((Number(fresh.rubies) || 0) < crateCost) return;
        fresh.rubies -= crateCost;

        const tierMap = {
          1: [2, 3, 4],
          2: [5, 6, 7],
          3: [8, 9, 10],
          4: [11, 12],
          5: [12, 13]
        };
        const gearDrop = rollSmartArmorDrop(fresh, tierMap[bNum] || [3, 4], 60 * bNum);
        const cons = pickConsumableForBoard(bNum, true);
        addConsumable(fresh, cons, 1);
        writeSave(fresh);

        overlay.remove();
        const modalRewards = [];
        if (!gearDrop.isDuplicate) {
          modalRewards.push({
            badge: `ASTRAL CRATE TIER ${gearDrop.item.tier} (${gearDrop.item.hero})`,
            badgeColor: '#ce93d8',
            title: gearDrop.item.item_name,
            subtitle: `${gearDrop.item.slot} • +${gearDrop.item.primary_val} ${gearDrop.item.primary_stat}`
          });
        } else {
          modalRewards.push({
            badge: 'SMART-LOOT SALVAGE',
            badgeColor: '#ffd54f',
            title: `+${gearDrop.rubies} Rubies`,
            subtitle: 'Duplicate gear converted at 50% Ruby value.'
          });
        }
        modalRewards.push({
          badge: 'BONUS TONIC',
          badgeColor: '#4fc3f7',
          title: `${cons.item_name} x1`,
          subtitle: cons.description || 'Added to party satchel.'
        });

        openLootModal({
          header: 'MYSTERY CRATE UNSEALED!',
          subHeader: 'The Peddler tips his hat with a sly grin.',
          accent: '#ffd54f',
          rewards: modalRewards,
          onClose: onComplete
        });
      };
    }

    const bargainBtn = document.getElementById('peddler-take-bargain');
    if (bargainBtn && canTakeBargain) {
      bargainBtn.onclick = () => {
        const fresh = getSave();
        const currentOwned = new Set(Array.isArray(fresh.relics) ? fresh.relics : []);
        const pool = dbCache.relics.filter(r => !currentOwned.has(r.relic_id));
        if (!pool.length) return;

        const chosenRelic = pickRandom(pool);
        fresh.relics.push(chosenRelic.relic_id);

        if (Array.isArray(fresh.party)) {
          fresh.party.forEach(hero => {
            if (hero && (hero.hp === undefined || Number(hero.hp) > 0)) {
              hero.hp = 1;
            }
          });
        }
        if (fresh.partyHp && typeof fresh.partyHp === 'object') {
          Object.keys(fresh.partyHp).forEach(k => {
            if (Number(fresh.partyHp[k]) > 0) fresh.partyHp[k] = 1;
          });
        }
        fresh.shadowBargainActive1Hp = true;
        writeSave(fresh);

        overlay.remove();
        openLootModal({
          header: 'SHADOW BARGAIN SEALED!',
          subHeader: '⚠️ Every living party member dropped to 1 HP!',
          accent: '#ef5350',
          rewards: [
            {
              badge: `MASTERY RELIC (${chosenRelic.element || 'ASTRAL'})`,
              badgeColor: '#ff8a80',
              title: chosenRelic.relic_name || chosenRelic.name || chosenRelic.relic_id,
              subtitle: chosenRelic.description || chosenRelic.effect_desc || 'Forbidden relic bound to your party!'
            }
          ],
          onClose: onComplete
        });
      };
    }
  }

  // --------------------------------------------------------------------------
  // SHARED MOBILE LOOT POP-UP MODAL
  // --------------------------------------------------------------------------
  function openLootModal({ header, subHeader, accent, rewards, onClose }) {
    const existing = document.getElementById('elementals-loot-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'elementals-loot-modal';
    overlay.style.cssText = `
      position: fixed; inset: 0; z-index: 10050;
      background: rgba(8, 10, 20, 0.84);
      display: flex; align-items: center; justify-content: center;
      padding: 16px; font-family: system-ui, -apple-system, sans-serif;
    `;

    const cardsHtml = rewards.map(r => `
      <div style="
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-left: 4px solid ${r.badgeColor || accent || '#ffd54f'};
        border-radius: 10px; padding: 10px 12px;
      ">
        <div style="font-size:10px; font-weight:800; letter-spacing:0.8px; color:${r.badgeColor || '#ffd54f'}; text-transform:uppercase; margin-bottom:2px;">
          ${r.badge}
        </div>
        <div style="font-size:15px; font-weight:800; color:#ffffff; margin-bottom:2px;">
          ${r.title}
        </div>
        <div style="font-size:12px; color:#cfd8dc; line-height:1.35;">
          ${r.subtitle}
        </div>
      </div>
    `).join('');

    overlay.innerHTML = `
      <div style="
        width: 100%; max-width: 400px;
        background: linear-gradient(180deg, #1b2238 0%, #0f1424 100%);
        border: 2px solid ${accent || '#ffd54f'};
        border-radius: 18px; padding: 18px;
        box-shadow: 0 18px 45px rgba(0,0,0,0.75);
        color: #ffffff; box-sizing: border-box;
      ">
        <div style="font-size:11px; font-weight:700; color:#90caf9; margin-bottom:4px;">
          ${subHeader || ''}
        </div>
        <h2 style="margin:0 0 14px 0; font-size:20px; font-weight:900; color:${accent || '#ffd54f'}; letter-spacing:0.4px;">
          ${header || 'LOOT ACQUIRED!'}
        </h2>
        <div style="display:flex; flex-direction:column; gap:9px; margin-bottom:16px; max-height:55vh; overflow-y:auto;">
          ${cardsHtml}
        </div>
        <button id="elementals-loot-collect-btn" style="
          width: 100%; padding: 12px; border-radius: 11px; border: none;
          background: linear-gradient(135deg, ${accent || '#ffd54f'}, #ffb300);
          color: #101522; font-weight: 900; font-size: 14px; letter-spacing: 0.5px;
          cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,0.4);
        ">
          COLLECT LOOT
        </button>
      </div>
    `;

    document.body.appendChild(overlay);
    document.getElementById('elementals-loot-collect-btn').onclick = () => {
      overlay.remove();
      if (typeof onClose === 'function') onClose();
    };
  }

  // --------------------------------------------------------------------------
  // TEMPORARY DEBUG TEST BUTTONS
  // --------------------------------------------------------------------------
  function injectDebugTestButtons() {
    if (document.getElementById('debug-test-bar')) return;

    const bar = document.createElement('div');
    bar.id = 'debug-test-bar';
    bar.style.cssText = `
      position: fixed; top: 54px; right: 10px; z-index: 9999;
      display: flex; flex-direction: column; gap: 6px;
    `;

    const makeBtn = (id, label, bg, border, color, onClick) => {
      const b = document.createElement('button');
      b.id = id;
      b.textContent = label;
      b.style.cssText = `
        background: ${bg}; color: ${color}; border: 1.5px solid ${border};
        border-radius: 999px; padding: 6px 12px;
        font-size: 11px; font-weight: 800; letter-spacing: 0.4px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.5); cursor: pointer;
      `;
      b.onclick = onClick;
      return b;
    };

    bar.appendChild(makeBtn(
      'debug-warp-tile100-btn', '👑 Tile 100 Boss',
      'linear-gradient(135deg, #b71c1c, #4a0007)', '#ff8a80', '#ffebee',
      () => {
        const sd = getSave();
        const bNum = Number(sd.boardIndex) || 1;
        sd.tileIndex = 100;
        writeSave(sd);
        if (window.BoardEngine && typeof window.BoardEngine.jumpToTile === 'function') {
          window.BoardEngine.jumpToTile(100);
          return;
        }
        if (typeof window.playTileCutin === 'function') {
          const playDebugBossVictory = () => {
            window.playTileCutin(`BOSS_B${bNum}_VICTORY`, () => {
              triggerBossVictory(bNum, () => {
                if (typeof window.syncFromSave === 'function') window.syncFromSave();
              });
            });
          };
          window.playTileCutin('BOSS', () => {
            window.playTileCutin(`BOSS_B${bNum}`, () => {
              if (bNum === 5) {
                window.playTileCutin('BOSS_B5_P2', playDebugBossVictory);
              } else {
                playDebugBossVictory();
              }
            });
          });
        } else {
          triggerBossVictory(bNum);
        }
      }
    ));

    bar.appendChild(makeBtn(
      'debug-test-peddler-btn', '🔮 Test Peddler',
      'linear-gradient(135deg, #6a1b9a, #311042)', '#ce93d8', '#f3e5f5',
      () => {
        const bNum = Number(getSave().boardIndex) || 1;
        if (typeof window.playTileCutin === 'function') {
          window.playTileCutin('PEDDLER', () => triggerPeddlerModal(bNum));
        } else {
          triggerPeddlerModal(bNum);
        }
      }
    ));

    bar.appendChild(makeBtn(
      'debug-test-mimic-pry-btn', '🔓 Mimic Pry',
      'linear-gradient(135deg, #f57f17, #5d4037)', '#ffd54f', '#fff8e1',
      () => triggerMimicPrySuccess(Number(getSave().boardIndex) || 1)
    ));

    bar.appendChild(makeBtn(
      'debug-test-mimic-fight-btn', '🦷 Mimic Fight',
      'linear-gradient(135deg, #d84315, #3e2723)', '#ff8a65', '#fbe9e7',
      () => triggerMimicAmbush(Number(getSave().boardIndex) || 1)
    ));

    document.body.appendChild(bar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectDebugTestButtons);
  } else {
    injectDebugTestButtons();
  }

  ensureDataLoaded();

  window.LootSystem = {
    ensureDataLoaded,
    triggerChestTile,
    triggerMobVictory,
    triggerBossVictory,
    triggerMimicPrySuccess,
    triggerMimicAmbush,
    triggerMimicFightVictory,
    triggerPeddlerModal,
    openLootModal
  };
})();
