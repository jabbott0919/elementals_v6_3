// ============================================================================
// ELEMENTALS — LOOT, REWARD, BOSS SPOILS & MYSTERIOUS PEDDLER ENGINE (loot.js)
// Synced with GDD v6.5, elementals_equipment_v6.3.csv (468 pcs),
// elementals_consumables_v6.2.csv (20 items), & mastery_relics_v6.5.csv (32 relics)
// ============================================================================

(function () {
  'use strict';

  const TIER_COSTS = {
    1: 30, 2: 50, 3: 70, 4: 110, 5: 160, 6: 220,
    7: 300, 8: 390, 9: 500, 10: 650, 11: 830, 12: 1040, 13: 2100
  };

  const CHEST_CONFIG = {
    1: { rubyBase: 40,  consPool: ['CON_01', 'CON_03', 'CON_06', 'CON_13'], equipTier: 3 },
    2: { rubyBase: 80,  consPool: ['CON_01', 'CON_02', 'CON_04', 'CON_06', 'CON_11'], equipTier: 6 },
    3: { rubyBase: 120, consPool: ['CON_02', 'CON_04', 'CON_07', 'CON_11', 'CON_12', 'CON_13'], equipTier: 9 },
    4: { rubyBase: 160, consPool: ['CON_02', 'CON_05', 'CON_07', 'CON_08', 'CON_12', 'CON_14'], equipTier: 12 },
    5: { rubyBase: 200, consPool: ['CON_02', 'CON_05', 'CON_07', 'CON_08', 'CON_15', 'CON_16', 'CON_17'], equipTier: 13 }
  };

  const BOSS_LOOT_CONFIG = {
    1: { bossName: 'Elder Thornbark',        rubies: 200,  consPool: ['CON_02', 'CON_04', 'CON_06', 'CON_11'], equipTier: 3,  dupRubies: 35,   opensBlacksmith: true },
    2: { bossName: 'Frostscale Wyrm',        rubies: 400,  consPool: ['CON_02', 'CON_04', 'CON_07', 'CON_12'], equipTier: 6,  dupRubies: 110,  opensBlacksmith: true },
    3: { bossName: 'Magma Core Colossus',    rubies: 650,  consPool: ['CON_05', 'CON_07', 'CON_12', 'CON_14'], equipTier: 9,  dupRubies: 250,  opensBlacksmith: true },
    4: { bossName: 'Storm Sovereign Gryphon',rubies: 950,  consPool: ['CON_05', 'CON_08', 'CON_14', 'CON_16'], equipTier: 12, dupRubies: 520,  opensBlacksmith: true },
    5: { bossName: 'Malakor, Void Sovereign',rubies: 1500, consPool: ['CON_05', 'CON_08', 'CON_15', 'CON_17'], equipTier: 13, dupRubies: 1050, opensBlacksmith: false }
  };

  const MOB_LOOT_CONFIG = {
    1: { minRubies: 15,  maxRubies: 30,  consChance: 0.25, consPool: ['CON_01', 'CON_03', 'CON_06'], equipChance: 0.12, tiers: [1, 2] },
    2: { minRubies: 30,  maxRubies: 55,  consChance: 0.25, consPool: ['CON_01', 'CON_03', 'CON_04', 'CON_06'], equipChance: 0.12, tiers: [4, 5] },
    3: { minRubies: 55,  maxRubies: 95,  consChance: 0.25, consPool: ['CON_02', 'CON_04', 'CON_06', 'CON_11'], equipChance: 0.12, tiers: [7, 8] },
    4: { minRubies: 95,  maxRubies: 150, consChance: 0.25, consPool: ['CON_02', 'CON_04', 'CON_07', 'CON_12'], equipChance: 0.12, tiers: [10, 11] },
    5: { minRubies: 150, maxRubies: 220, consChance: 0.25, consPool: ['CON_02', 'CON_05', 'CON_07', 'CON_14'], equipChance: 0.12, tiers: [12] }
  };

  const PEDDLER_DIALOGUE = [
    "Ah, fresh travelers! My wares fell off an astral wagon—don't ask which dimension.",
    "Rubies are merely shiny pebbles, friend... trade them for questionable cosmic power!",
    "This orb whispers your future—and it says you're about to make a reckless purchase!",
    "No refunds, no warranties, and definitely no asking why that potion is humming.",
    "All your vitality for a forbidden relic? Come now, 1 HP is practically immortal!"
  ];

  const HEROES = ['Gen', 'Mal', 'Beefstew', 'Lambchop'];
  const SLOTS = [
    { key: 'HELM',  name: 'Helmet',   stat: '+DEF / +HP' },
    { key: 'CHEST', name: 'Chest',    stat: '+DEF / +HP' },
    { key: 'GLOVE', name: 'Gloves',   stat: '+ATK / +ACC' },
    { key: 'LEGS',  name: 'Legs',     stat: '+DEF / +SPD' },
    { key: 'FEET',  name: 'Feet',     stat: '+SPD / +EVA' },
    { key: 'CAPE',  name: 'Cape',     stat: '+INT / +RES' },
    { key: 'NECK',  name: 'Necklace', stat: '+INT / +MP' },
    { key: 'RING1', name: 'Ring 1',   stat: '+CRIT / +ATK' },
    { key: 'RING2', name: 'Ring 2',   stat: '+LUCK / +INT' }
  ];

  const FALLBACK_CONSUMABLES = {
    CON_01: { id: 'CON_01', name: 'Crimson Vial',        rarity: 'Common',   desc: 'Restores 120 HP to 1 ally.', cost: 25 },
    CON_02: { id: 'CON_02', name: 'Elixir of Vitality',  rarity: 'Uncommon', desc: 'Restores 350 HP to 1 ally.', cost: 65 },
    CON_03: { id: 'CON_03', name: 'Sapphire Draught',    rarity: 'Common',   desc: 'Restores 60 MP to 1 ally.', cost: 30 },
    CON_04: { id: 'CON_04', name: 'Astral Mana Tonic',   rarity: 'Uncommon', desc: 'Restores 160 MP to 1 ally.', cost: 70 },
    CON_05: { id: 'CON_05', name: 'Ambrosia Nectar',     rarity: 'Rare',     desc: 'Restores 50% Max HP & MP to party.', cost: 180 },
    CON_06: { id: 'CON_06', name: 'Phoenix Feather',     rarity: 'Uncommon', desc: 'Revives fallen ally at 30% HP.', cost: 90 },
    CON_07: { id: 'CON_07', name: 'Seraph Plume',        rarity: 'Rare',     desc: 'Revives fallen ally at 75% HP.', cost: 210 },
    CON_08: { id: 'CON_08', name: 'Purifying Dew',       rarity: 'Uncommon', desc: 'Cleanses all negative statuses.', cost: 55 },
    CON_11: { id: 'CON_11', name: 'Fury Draught',        rarity: 'Uncommon', desc: '+25% ATK & INT for 3 turns.', cost: 85 },
    CON_12: { id: 'CON_12', name: 'Aegis Tonic',         rarity: 'Uncommon', desc: '+30% DEF & RES for 3 turns.', cost: 85 },
    CON_13: { id: 'CON_13', name: 'Swiftwind Philter',   rarity: 'Common',   desc: '+20 SPD for 3 turns.', cost: 60 },
    CON_14: { id: 'CON_14', name: 'Chrono Hourglass',    rarity: 'Rare',     desc: 'Grants +1 Bonus Action immediately.', cost: 190 },
    CON_15: { id: 'CON_15', name: 'Starlight Prism',     rarity: 'Epic',     desc: '+35% Limit Gauge to party.', cost: 260 },
    CON_16: { id: 'CON_16', name: 'Loaded Astral Die',   rarity: 'Rare',     desc: 'Choose exact 1d6 board roll (1-6).', cost: 150 },
    CON_17: { id: 'CON_17', name: 'Void Ward Charm',     rarity: 'Rare',     desc: 'Negates next trap or ambush.', cost: 140 }
  };

  let cachedEquip = null;
  let cachedCons = null;
  let cachedRelics = null;
  let peddlerLineIndex = 0;

  function parseCSV(text) {
    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) return [];
    const headers = lines[0].split(',').map(h => h.trim());
    return lines.slice(1).map(line => {
      const cols = [];
      let cur = '', inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') { inQuotes = !inQuotes; }
        else if (ch === ',' && !inQuotes) { cols.push(cur.trim()); cur = ''; }
        else { cur += ch; }
      }
      cols.push(cur.trim());
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = cols[idx] !== undefined ? cols[idx] : ''; });
      return obj;
    });
  }

  async function loadTables() {
    if (!cachedEquip) {
      const equipPaths = ['assets/data/armor.csv', 'assets/data/equipment.csv', 'assets/data/elementals_equipment_v6.3.csv'];
      for (const p of equipPaths) {
        try {
          const res = await fetch(p);
          if (res.ok) {
            const rows = parseCSV(await res.text());
            if (rows.length) {
              cachedEquip = rows.filter(r => (r.slot || '').toLowerCase() !== 'weapon');
              break;
            }
          }
        } catch (e) {}
      }
      if (!cachedEquip) cachedEquip = buildFallbackEquipment();
    }

    if (!cachedCons) {
      const consPaths = ['assets/data/consumables.csv', 'assets/data/elementals_consumables_v6.2.csv'];
      for (const p of consPaths) {
        try {
          const res = await fetch(p);
          if (res.ok) {
            const rows = parseCSV(await res.text());
            if (rows.length) {
              cachedCons = {};
              rows.forEach(r => {
                const id = r.consumable_id || r.item_id || r.id;
                if (id) {
                  cachedCons[id] = {
                    id,
                    name: r.name || r.consumable_name || id,
                    rarity: r.rarity || 'Common',
                    desc: r.effect_description || r.description || '',
                    cost: Number(r.ruby_cost || r.cost || 40)
                  };
                }
              });
              break;
            }
          }
        } catch (e) {}
      }
      if (!cachedCons) cachedCons = FALLBACK_CONSUMABLES;
    }

    if (!cachedRelics) {
      const relicPaths = ['assets/data/relics.csv', 'assets/data/elementals_mastery_relics_v6.5.csv'];
      for (const p of relicPaths) {
        try {
          const res = await fetch(p);
          if (res.ok) {
            const rows = parseCSV(await res.text());
            if (rows.length) {
              cachedRelics = rows.map(r => ({
                id: r.relic_id || r.item_id || r.id,
                name: r.relic_name || r.name || 'Astral Relic',
                element: r.element || 'Astral',
                rarity: r.rarity || 'Legendary',
                desc: r.passive_description || r.effect_description || r.description || 'Empowers elemental mastery.'
              }));
              break;
            }
          }
        } catch (e) {}
      }
      if (!cachedRelics) cachedRelics = buildFallbackRelics();
    }
  }

  function buildFallbackEquipment() {
    const list = [];
    for (let t = 1; t <= 13; t++) {
      const tStr = String(t).padStart(2, '0');
      for (const h of HEROES) {
        for (const s of SLOTS) {
          list.push({
            item_id: `EQ_${h.toUpperCase()}_T${tStr}_${s.key}`,
            hero: h,
            tier: `T${tStr}`,
            tier_num: String(t),
            slot: s.name,
            item_name: `${h} Tier ${t} ${s.name}`,
            rarity: t >= 13 ? 'Divine Pinnacle' : t >= 12 ? 'Mythic' : t >= 10 ? 'Legendary' : t >= 8 ? 'Epic' : t >= 5 ? 'Rare' : t >= 3 ? 'Uncommon' : 'Common',
            ruby_cost: String(TIER_COSTS[t] || 50),
            stat_summary: s.stat
          });
        }
      }
    }
    return list;
  }

  function buildFallbackRelics() {
    const names = [
      ['REL_01', 'Emberheart Core', 'Fire', '+20% Fire DMG & Burn chance'],
      ['REL_02', 'Glacier Crown Shard', 'Ice', '+20% Ice DMG & Chill resistance'],
      ['REL_03', 'Tempest Dynamo', 'Lightning', '+20% Lightning DMG & +10 SPD'],
      ['REL_04', 'Tectonic Monolith', 'Earth', '+20% Earth DMG & +15% Max HP'],
      ['REL_05', 'Zephyr Astral Feather', 'Wind', '+20% Wind DMG & +12% Evasion'],
      ['REL_06', 'Tidecaller Pearl', 'Water', '+20% Water DMG & +25% Healing'],
      ['REL_07', 'Seraphic Halo Fragment', 'Holy', '+20% Holy DMG & +15% Super-Crit DMG'],
      ['REL_08', 'Singularity Eye', 'Void', '+20% Dark/Void DMG & +10% Lifesteal'],
      ['REL_09', 'Isotope Prism', 'Radiation', '+25% Radiation DoT & Armor Shred'],
      ['REL_10', 'Astral Gambler Die', 'Astral', '+15% Ruby Drops & Crit Rate']
    ];
    return names.map(([id, name, element, desc]) => ({
      id, name, element, rarity: 'Relic', desc
    }));
  }

  function getSave() {
    if (window.saveData) return window.saveData;
    try {
      const raw = localStorage.getItem('elementals_save_v6');
      if (raw) {
        window.saveData = JSON.parse(raw);
        return window.saveData;
      }
    } catch (e) {}
    window.saveData = { rubies: 100, boardIndex: 1, armory: {}, inventory: {}, relics: [] };
    return window.saveData;
  }

  function persistSave(sd) {
    window.saveData = sd;
    try {
      localStorage.setItem('elementals_save_v6', JSON.stringify(sd));
    } catch (e) {}
    if (typeof window.syncFromSave === 'function') window.syncFromSave();
  }

  function getArmoryBonusMultiplier(sd) {
    const unlocked = Object.keys(sd.armory || {}).length;
    if (unlocked >= 351) return 1.30;
    if (unlocked >= 234) return 1.20;
    if (unlocked >= 117) return 1.10;
    return 1.00;
  }

  function rollEquipFromTiers(tiers, sd) {
    const pool = cachedEquip.filter(item => tiers.includes(Number(item.tier_num || String(item.tier).replace(/\D/g, ''))));
    if (!pool.length) return null;
    const armory = sd.armory || {};
    const unowned = pool.filter(item => !armory[item.item_id]);
    if (unowned.length > 0) {
      const picked = unowned[Math.floor(Math.random() * unowned.length)];
      return { item: picked, isDuplicate: false };
    }
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return { item: picked, isDuplicate: true };
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function formatEquipStat(item) {
    if (item.stat_summary) return item.stat_summary;
    const parts = [];
    if (Number(item.atk_bonus)) parts.push(`+${item.atk_bonus} ATK`);
    if (Number(item.int_bonus)) parts.push(`+${item.int_bonus} INT`);
    if (Number(item.def_bonus)) parts.push(`+${item.def_bonus} DEF`);
    if (Number(item.hp_bonus))  parts.push(`+${item.hp_bonus} HP`);
    if (Number(item.spd_bonus)) parts.push(`+${item.spd_bonus} SPD`);
    return parts.length ? parts.join(' • ') : `${item.hero} • ${item.slot}`;
  }

  function applyLootAwards(awards, sd) {
    sd.armory = sd.armory || {};
    sd.inventory = sd.inventory || {};
    sd.relics = Array.isArray(sd.relics) ? sd.relics : [];

    const prevCount = Object.keys(sd.armory).length;
    let totalRubies = 0;

    awards.forEach(a => {
      if (a.type === 'rubies') {
        totalRubies += a.amount;
      } else if (a.type === 'consumable') {
        sd.inventory[a.id] = (sd.inventory[a.id] || 0) + (a.qty || 1);
      } else if (a.type === 'equipment') {
        if (!a.isDuplicate) {
          sd.armory[a.id] = { unlocked: true, level: 0 };
        } else {
          totalRubies += a.dupRubies;
        }
      } else if (a.type === 'relic') {
        if (!sd.relics.includes(a.id)) {
          sd.relics.push(a.id);
        }
      }
    });

    sd.rubies = (Number(sd.rubies) || 0) + totalRubies;

    const newCount = Object.keys(sd.armory).length;
    const milestones = [
      { threshold: 117, id: 'ARMORY_META_01', title: '25% Armory Milestone!', bonusRubies: 250, perk: '+10% Permanent Ruby Drops' },
      { threshold: 234, id: 'ARMORY_META_02', title: '50% Armory Milestone!', bonusRubies: 500, perk: '+20% Permanent Ruby Drops' },
      { threshold: 351, id: 'ARMORY_META_03', title: '75% Armory Milestone!', bonusRubies: 1000, perk: '+30% Permanent Ruby Drops' },
      { threshold: 468, id: 'ARMORY_META_04', title: '100% Astral Armory Complete!', bonusRubies: 2500, perk: '+10% All Stats & +20% Limit Gauge' }
    ];

    milestones.forEach(m => {
      if (prevCount < m.threshold && newCount >= m.threshold) {
        sd.rubies += m.bonusRubies;
        awards.push({
          type: 'milestone',
          title: m.title,
          subtitle: `+${m.bonusRubies} Rubies • ${m.perk}`,
          rarity: 'Mythic'
        });
      }
    });

    persistSave(sd);
    return { newCount };
  }

  // --------------------------------------------------------------------------
  // 1. TREASURE CHEST TILE (DROP_CHEST)
  // --------------------------------------------------------------------------
  async function triggerChestTile(boardIndex = 1, onComplete) {
    await loadTables();
    const bNum = Math.min(5, Math.max(1, Number(boardIndex) || 1));
    const cfg = CHEST_CONFIG[bNum];
    const sd = getSave();
    const mult = getArmoryBonusMultiplier(sd);
    const awards = [];

    if (Math.random() < 0.55) {
      const amt = Math.round(cfg.rubyBase * mult);
      awards.push({ type: 'rubies', amount: amt, title: `${amt} Rubies`, subtitle: 'Treasure Chest Stash', rarity: 'Common' });
    }

    if (Math.random() < 0.30) {
      const qty = Math.random() < 0.5 ? 1 : 2;
      const cid = pickRandom(cfg.consPool);
      const cObj = cachedCons[cid] || FALLBACK_CONSUMABLES[cid] || { id: cid, name: cid, rarity: 'Common', desc: 'Consumable item' };
      awards.push({ type: 'consumable', id: cObj.id, qty, title: `${cObj.name} ×${qty}`, subtitle: cObj.desc, rarity: cObj.rarity });
    }

    if (Math.random() < 0.15) {
      const roll = rollEquipFromTiers([cfg.equipTier], sd);
      if (roll) {
        const cost = Number(roll.item.ruby_cost) || TIER_COSTS[cfg.equipTier] || 50;
        const dupRubies = Math.round(cost * 0.5 * mult);
        awards.push({
          type: 'equipment',
          id: roll.item.item_id,
          isDuplicate: roll.isDuplicate,
          dupRubies,
          title: roll.isDuplicate ? `${roll.item.item_name} (Duplicate)` : roll.item.item_name,
          subtitle: roll.isDuplicate
            ? `Smart-Loot Converted -> +${dupRubies} Rubies`
            : `${roll.item.hero} • ${roll.item.tier} ${roll.item.slot} (${formatEquipStat(roll.item)})`,
          rarity: roll.item.rarity || 'Rare'
        });
      }
    }

    if (awards.length === 0) {
      const fallbackAmt = Math.round((cfg.rubyBase * 0.75) * mult);
      awards.push({ type: 'rubies', amount: fallbackAmt, title: `${fallbackAmt} Rubies`, subtitle: 'Hidden Chest Compartment', rarity: 'Common' });
    }

    const { newCount } = applyLootAwards(awards, sd);
    openLootModal({
      header: 'TREASURE CHEST OPENED!',
      subHeader: `Board ${bNum} • Astral Armory: ${newCount} / 468 Unlocked`,
      accent: '#f5b942',
      awards,
      onComplete
    });
  }

  // --------------------------------------------------------------------------
  // 2. STANDARD BOARD MOB VICTORY (DROP_B1_MOB - DROP_B5_MOB)
  // --------------------------------------------------------------------------
  async function triggerMobVictory(boardIndex = 1, mobName = 'Realm Monster', onComplete) {
    await loadTables();
    const bNum = Math.min(5, Math.max(1, Number(boardIndex) || 1));
    const cfg = MOB_LOOT_CONFIG[bNum];
    const sd = getSave();
    const mult = getArmoryBonusMultiplier(sd);
    const awards = [];

    const baseR = Math.floor(Math.random() * (cfg.maxRubies - cfg.minRubies + 1)) + cfg.minRubies;
    const rubies = Math.round(baseR * mult);
    awards.push({ type: 'rubies', amount: rubies, title: `${rubies} Rubies`, subtitle: `${mobName} Bounty`, rarity: 'Common' });

    if (Math.random() < cfg.consChance) {
      const cid = pickRandom(cfg.consPool);
      const cObj = cachedCons[cid] || FALLBACK_CONSUMABLES[cid];
      if (cObj) {
        awards.push({ type: 'consumable', id: cObj.id, qty: 1, title: `${cObj.name} ×1`, subtitle: cObj.desc, rarity: cObj.rarity });
      }
    }

    if (Math.random() < cfg.equipChance) {
      const roll = rollEquipFromTiers(cfg.tiers, sd);
      if (roll) {
        const tierNum = Number(roll.item.tier_num || cfg.tiers[0]);
        const cost = Number(roll.item.ruby_cost) || TIER_COSTS[tierNum] || 40;
        const dupRubies = Math.round(cost * 0.5 * mult);
        awards.push({
          type: 'equipment',
          id: roll.item.item_id,
          isDuplicate: roll.isDuplicate,
          dupRubies,
          title: roll.isDuplicate ? `${roll.item.item_name} (Duplicate)` : roll.item.item_name,
          subtitle: roll.isDuplicate
            ? `Smart-Loot Converted -> +${dupRubies} Rubies`
            : `${roll.item.hero} • ${roll.item.tier} ${roll.item.slot} (${formatEquipStat(roll.item)})`,
          rarity: roll.item.rarity || 'Uncommon'
        });
      }
    }

    const { newCount } = applyLootAwards(awards, sd);
    openLootModal({
      header: `${mobName.toUpperCase()} DEFEATED!`,
      subHeader: `Board ${bNum} Spoils • Astral Armory: ${newCount} / 468`,
      accent: '#4cd964',
      awards,
      onComplete
    });
  }

  // --------------------------------------------------------------------------
  // 3. TILE 100 BOSS SPOILS (DROP_B1_BOSS - DROP_B5_BOSS)
  // --------------------------------------------------------------------------
  async function triggerBossVictory(boardIndex = 1, onComplete) {
    await loadTables();
    const bNum = Math.min(5, Math.max(1, Number(boardIndex) || 1));
    const cfg = BOSS_LOOT_CONFIG[bNum];
    const sd = getSave();
    const mult = getArmoryBonusMultiplier(sd);
    const awards = [];

    const bossRubies = Math.round(cfg.rubies * mult);
    awards.push({
      type: 'rubies',
      amount: bossRubies,
      title: `${bossRubies.toLocaleString()} Rubies`,
      subtitle: `${cfg.bossName} Royal Bounty`,
      rarity: 'Rare'
    });

    const cid = pickRandom(cfg.consPool);
    const cObj = cachedCons[cid] || FALLBACK_CONSUMABLES[cid];
    if (cObj) {
      awards.push({
        type: 'consumable',
        id: cObj.id,
        qty: 1,
        title: `${cObj.name} ×1`,
        subtitle: cObj.desc,
        rarity: cObj.rarity
      });
    }

    const roll = rollEquipFromTiers([cfg.equipTier], sd);
    if (roll) {
      const dupRubies = Math.round(cfg.dupRubies * mult);
      awards.push({
        type: 'equipment',
        id: roll.item.item_id,
        isDuplicate: roll.isDuplicate,
        dupRubies,
        title: roll.isDuplicate ? `${roll.item.item_name} (Duplicate)` : roll.item.item_name,
        subtitle: roll.isDuplicate
          ? `Tier ${cfg.equipTier} Pool Complete -> +${dupRubies} Rubies`
          : `${roll.item.hero} • ${roll.item.tier} ${roll.item.slot} (${formatEquipStat(roll.item)})`,
        rarity: roll.item.rarity || (bNum === 5 ? 'Divine Pinnacle' : 'Legendary')
      });
    }

    const { newCount } = applyLootAwards(awards, sd);
    openLootModal({
      header: `${cfg.bossName.toUpperCase()} VANQUISHED!`,
      subHeader: `Tile 100 Boss Spoils • Armory: ${newCount} / 468`,
      accent: '#ff6b6b',
      awards,
      onComplete: () => {
        if (typeof onComplete === 'function') {
          onComplete({ opensBlacksmith: cfg.opensBlacksmith, boardIndex: bNum });
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // 5. MYSTERIOUS PEDDLER (RARE DIMENSIONAL MERCHANT — 2 DEALS ONLY)
  //    Deal 1: Mystery Astral Crate (150 x Board Rubies -> Unowned Gear + Item)
  //    Deal 2: The Shadow Bargain (0 Rubies, Drops Party to 1 HP -> OP Relic)
  // --------------------------------------------------------------------------
  function dropPartyToOneHP(sd) {
    let affected = false;
    if (Array.isArray(sd.party)) {
      sd.party.forEach(m => {
        if (m && (Number(m.hp) || 0) > 1) {
          m.hp = 1;
          affected = true;
        }
      });
    }
    if (sd.partyHp && typeof sd.partyHp === 'object') {
      Object.keys(sd.partyHp).forEach(k => {
        if ((Number(sd.partyHp[k]) || 0) > 1) {
          sd.partyHp[k] = 1;
          affected = true;
        }
      });
    }
    if (!affected && sd.currentHp !== undefined && Number(sd.currentHp) > 1) {
      sd.currentHp = 1;
      affected = true;
    }
    if (!affected && !sd.party && !sd.partyHp && sd.currentHp === undefined) {
      sd.party = HEROES.map(name => ({ name, hp: 1, maxHp: 100 }));
      affected = true;
    }
    return affected;
  }

  function canPayShadowBargain(sd) {
    if (Array.isArray(sd.party) && sd.party.length > 0) {
      return sd.party.some(m => m && (Number(m.hp) || 0) > 1);
    }
    if (sd.partyHp && typeof sd.partyHp === 'object' && Object.keys(sd.partyHp).length > 0) {
      return Object.values(sd.partyHp).some(hp => (Number(hp) || 0) > 1);
    }
    if (sd.currentHp !== undefined) return Number(sd.currentHp) > 1;
    return true;
  }

  async function triggerPeddlerModal(boardIndex = 1, onComplete) {
    await loadTables();
    const bNum = Math.min(5, Math.max(1, Number(boardIndex) || 1));
    const sd = getSave();
    const crateCost = 150 * bNum;

    const line = PEDDLER_DIALOGUE[peddlerLineIndex % PEDDLER_DIALOGUE.length];
    peddlerLineIndex++;

    const ownedRelics = Array.isArray(sd.relics) ? sd.relics : [];
    const unownedRelics = cachedRelics.filter(r => !ownedRelics.includes(r.id));
    const canAffordCrate = (Number(sd.rubies) || 0) >= crateCost;
    const canTakeBargain = unownedRelics.length > 0 && canPayShadowBargain(sd);

    const existing = document.getElementById('elementals-loot-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'elementals-loot-modal';
    overlay.style.cssText = `
      position: fixed; inset: 0; z-index: 99999;
      background: rgba(10, 6, 22, 0.88);
      display: flex; align-items: center; justify-content: center;
      padding: 16px; font-family: system-ui, -apple-system, sans-serif;
    `;

    const card = document.createElement('div');
    card.style.cssText = `
      width: 100%; max-width: 410px;
      background: linear-gradient(180deg, #24133d 0%, #120921 100%);
      border: 2px solid #b86bff;
      border-radius: 18px;
      box-shadow: 0 12px 40px rgba(138, 43, 226, 0.45);
      padding: 20px 18px;
      color: #f4eeff;
      text-align: center;
    `;

    card.innerHTML = `
      <div style="font-size: 11px; letter-spacing: 1.5px; color: #d59bff; font-weight: 800; text-transform: uppercase;">
        Dimensional Rift Encounter
      </div>
      <div style="font-size: 21px; font-weight: 900; color: #ffffff; margin: 4px 0 12px;">
        MYSTERIOUS PEDDLER
      </div>
      <div style="
        background: rgba(255, 255, 255, 0.08);
        border: 1px solid rgba(213, 155, 255, 0.45);
        border-radius: 14px;
        padding: 12px 14px;
        margin-bottom: 14px;
        font-size: 13.5px;
        line-height: 1.4;
        color: #f7eaff;
        font-style: italic;
      ">
        "${line}"
      </div>
      <div style="font-size: 12px; color: #ffd166; font-weight: 700; margin-bottom: 12px;">
        Your Rubies: ${(Number(sd.rubies) || 0).toLocaleString()} 💎
      </div>
      <div style="display: flex; flex-direction: column; gap: 10px; text-align: left; margin-bottom: 14px;">
        <button id="peddler-deal-crate" ${canAffordCrate ? '' : 'disabled'} style="
          background: ${canAffordCrate ? 'linear-gradient(135deg, #3b2263, #271545)' : 'rgba(255,255,255,0.04)'};
          border: 1.5px solid ${canAffordCrate ? '#f5b942' : '#4a3d63'};
          border-radius: 12px; padding: 12px;
          color: ${canAffordCrate ? '#fff' : '#7b6f94'};
          cursor: ${canAffordCrate ? 'pointer' : 'not-allowed'};
          text-align: left;
        ">
          <div style="display:flex; justify-content:space-between; align-items:center; font-weight:800; font-size:14px;">
            <span>📦 Mystery Astral Crate</span>
            <span style="color:${canAffordCrate ? '#ffd166' : '#7b6f94'};">${crateCost} 💎</span>
          </div>
          <div style="font-size: 12px; opacity: 0.85; margin-top: 4px;">
            1 guaranteed unowned Board ${bNum}–${Math.min(5, bNum + 1)} Armor/Accessory + 1 Rare Tonic.
          </div>
        </button>

        <button id="peddler-deal-bargain" ${canTakeBargain ? '' : 'disabled'} style="
          background: ${canTakeBargain ? 'linear-gradient(135deg, #4a1228, #280a19)' : 'rgba(255,255,255,0.04)'};
          border: 1.5px solid ${canTakeBargain ? '#ff4d6d' : '#4a3d63'};
          border-radius: 12px; padding: 12px;
          color: ${canTakeBargain ? '#fff' : '#7b6f94'};
          cursor: ${canTakeBargain ? 'pointer' : 'not-allowed'};
          text-align: left;
        ">
          <div style="display:flex; justify-content:space-between; align-items:center; font-weight:800; font-size:14px;">
            <span>🩸 The Shadow Bargain</span>
            <span style="color:${canTakeBargain ? '#ff758f' : '#7b6f94'};">PARTY -> 1 HP</span>
          </div>
          <div style="font-size: 12px; opacity: 0.85; margin-top: 4px;">
            ${unownedRelics.length === 0
              ? 'All 32 Elemental Mastery Relics already unlocked!'
              : 'Drains EVERY party member down to 1 HP in exchange for 1 random Mastery Relic.'}
          </div>
        </button>
      </div>
      <button id="peddler-leave-btn" style="
        width: 100%; padding: 12px;
        background: transparent;
        border: 1px solid rgba(213, 155, 255, 0.4);
        border-radius: 10px;
        color: #d59bff; font-weight: 700; font-size: 13px; cursor: pointer;
      ">
        STEP AWAY FROM THE RIFT
      </button>
    `;

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    const closeAll = () => {
      overlay.remove();
      if (typeof onComplete === 'function') onComplete();
    };

    document.getElementById('peddler-leave-btn').onclick = closeAll;

    const crateBtn = document.getElementById('peddler-deal-crate');
    if (crateBtn && canAffordCrate) {
      crateBtn.onclick = () => {
        overlay.remove();
        sd.rubies = Math.max(0, (Number(sd.rubies) || 0) - crateCost);
        const cfg = CHEST_CONFIG[bNum];
        const nextTier = Math.min(13, cfg.equipTier + 1);
        const roll = rollEquipFromTiers([cfg.equipTier, nextTier], sd);
        const cid = pickRandom(cfg.consPool);
        const cObj = cachedCons[cid] || FALLBACK_CONSUMABLES[cid];
        const awards = [];

        if (cObj) {
          awards.push({ type: 'consumable', id: cObj.id, qty: 1, title: `${cObj.name} ×1`, subtitle: cObj.desc, rarity: cObj.rarity });
        }
        if (roll) {
          const dupRubies = Math.round((Number(roll.item.ruby_cost) || TIER_COSTS[cfg.equipTier] || 70) * 0.5);
          awards.push({
            type: 'equipment',
            id: roll.item.item_id,
            isDuplicate: roll.isDuplicate,
            dupRubies,
            title: roll.isDuplicate ? `${roll.item.item_name} (Duplicate)` : roll.item.item_name,
            subtitle: roll.isDuplicate
              ? `Smart-Loot Converted -> +${dupRubies} Rubies`
              : `${roll.item.hero} • ${roll.item.tier} ${roll.item.slot} (${formatEquipStat(roll.item)})`,
            rarity: roll.item.rarity || 'Rare'
          });
        }

        const { newCount } = applyLootAwards(awards, sd);
        openLootModal({
          header: 'MYSTERY ASTRAL CRATE OPENED!',
          subHeader: `Peddler Exchange • Astral Armory: ${newCount} / 468`,
          accent: '#b86bff',
          awards,
          onComplete
        });
      };
    }

    const bargainBtn = document.getElementById('peddler-deal-bargain');
    if (bargainBtn && canTakeBargain) {
      bargainBtn.onclick = () => {
        overlay.remove();
        dropPartyToOneHP(sd);
        const relic = pickRandom(unownedRelics);
        const awards = [{
          type: 'relic',
          id: relic.id,
          title: `${relic.name} (${relic.element})`,
          subtitle: `${relic.desc} • Party HP reduced to 1!`,
          rarity: 'Relic'
        }];
        applyLootAwards(awards, sd);
        openLootModal({
          header: 'SHADOW BARGAIN SEALED!',
          subHeader: `All Party Members Reduced to 1 HP • Relics: ${sd.relics.length} / 32`,
          accent: '#ff4d6d',
          awards,
          onComplete
        });
      };
    }
  }

  // --------------------------------------------------------------------------
  // SHARED MOBILE LOOT POP-UP MODAL
  // --------------------------------------------------------------------------
  function getRarityColor(rarity) {
    const r = (rarity || '').toLowerCase();
    if (r.includes('divine') || r.includes('relic')) return '#ff5e8e';
    if (r.includes('mythic')) return '#ff4d4d';
    if (r.includes('legendary')) return '#ffae00';
    if (r.includes('epic')) return '#b86bff';
    if (r.includes('rare')) return '#4da6ff';
    if (r.includes('uncommon')) return '#4cd964';
    return '#cbd5e1';
  }

  function openLootModal({ header, subHeader, accent = '#f5b942', awards = [], onComplete }) {
    const existing = document.getElementById('elementals-loot-modal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'elementals-loot-modal';
    overlay.style.cssText = `
      position: fixed; inset: 0; z-index: 99999;
      background: rgba(8, 10, 18, 0.86);
      display: flex; align-items: center; justify-content: center;
      padding: 16px; font-family: system-ui, -apple-system, sans-serif;
    `;

    const rowsHTML = awards.map(a => {
      const badgeColor = getRarityColor(a.rarity);
      return `
        <div style="
          background: rgba(255, 255, 255, 0.06);
          border-left: 4px solid ${badgeColor};
          border-radius: 10px;
          padding: 10px 12px;
          margin-bottom: 8px;
          text-align: left;
        ">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span style="font-weight: 800; font-size: 14px; color: #ffffff;">${a.title}</span>
            <span style="
              font-size: 10px; font-weight: 800; text-transform: uppercase;
              color: ${badgeColor}; background: rgba(0,0,0,0.35);
              padding: 2px 7px; border-radius: 999px; white-space: nowrap;
            ">${a.rarity || 'Reward'}</span>
          </div>
          <div style="font-size: 12px; color: #cbd5e1; margin-top: 3px;">${a.subtitle || ''}</div>
        </div>
      `;
    }).join('');

    const card = document.createElement('div');
    card.style.cssText = `
      width: 100%; max-width: 400px;
      background: linear-gradient(180deg, #1b2238 0%, #101424 100%);
      border: 2px solid ${accent};
      border-radius: 18px;
      box-shadow: 0 12px 36px rgba(0,0,0,0.65);
      padding: 20px 18px;
      color: #ffffff;
      text-align: center;
    `;

    card.innerHTML = `
      <div style="font-size: 18px; font-weight: 900; letter-spacing: 0.6px; color: ${accent};">
        ${header}
      </div>
      <div style="font-size: 12px; color: #94a3b8; margin: 4px 0 14px;">
        ${subHeader}
      </div>
      <div style="max-height: 52vh; overflow-y: auto; margin-bottom: 14px;">
        ${rowsHTML}
      </div>
      <button id="elementals-collect-loot-btn" style="
        width: 100%; padding: 13px;
        background: ${accent}; color: #0b0f19;
        border: none; border-radius: 12px;
        font-weight: 900; font-size: 14px; letter-spacing: 0.6px;
        cursor: pointer;
      ">
        COLLECT LOOT
      </button>
    `;

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    document.getElementById('elementals-collect-loot-btn').onclick = () => {
      overlay.remove();
      if (typeof onComplete === 'function') onComplete();
    };
  }

  // --------------------------------------------------------------------------
  // TEMPORARY DEBUG TEST BUTTON (Tap to force Peddler Cut-In + Modal)
  // --------------------------------------------------------------------------
  function injectPeddlerTestButton() {
    if (document.getElementById('debug-test-peddler-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'debug-test-peddler-btn';
    btn.textContent = '🔮 Test Peddler';
    btn.style.cssText = `
      position: fixed; top: 54px; right: 10px; z-index: 9999;
      background: linear-gradient(135deg, #6a1b9a, #311042);
      color: #f3e5f5; border: 1.5px solid #ce93d8;
      border-radius: 999px; padding: 6px 12px;
      font-size: 11px; font-weight: 800; letter-spacing: 0.4px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.5); cursor: pointer;
    `;
    btn.onclick = () => {
      const sd = getSave();
      const bNum = Number(sd.boardIndex) || 1;
      if (typeof window.playTileCutin === 'function') {
        window.playTileCutin('PEDDLER', () => triggerPeddlerModal(bNum));
      } else {
        triggerPeddlerModal(bNum);
      }
    };
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectPeddlerTestButton);
  } else {
    injectPeddlerTestButton();
  }

  window.LootSystem = {
    triggerChestTile,
    triggerMobVictory,
    triggerBossVictory,
    triggerPeddlerModal,
    openLootModal
  };
})();
