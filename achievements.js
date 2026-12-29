// achievements.js — Elementals v7.2.0 Astral Achievements, Steam-Style Toasts, Hidden Myths & Public Supabase Leaderboard (106 Trophies)
(function () {
  const SUPABASE_URL = "https://cofnphoqqfbbrtjroewa.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_fy6BNxmB2kM7x9zSUbTmYw_3rt5RCrJ";

  const TIER_META = {
    regular:      { rank: 1, label: "Regular",      badgeText: "TIER I • REGULAR",      color: "#94a3b8", accent: "#38bdf8" },
    intermediate: { rank: 2, label: "Intermediate", badgeText: "TIER II • INTERMEDIATE", color: "#34d399", accent: "#10b981" },
    hard:         { rank: 3, label: "Hard",         badgeText: "TIER III • HARD",       color: "#fbbf24", accent: "#f59e0b" },
    impossible:   { rank: 4, label: "Impossible",   badgeText: "TIER IV • IMPOSSIBLE",  color: "#e879f9", accent: "#c084fc" },
    myth:         { rank: 5, label: "Hidden Myth",  badgeText: "TIER V • ASTRAL MYTH",  color: "#f43f5e", accent: "#fde047" },
    platinum:     { rank: 6, label: "Platinum",     badgeText: "PLATINUM • CAPSTONE",   color: "#a5f3fc", accent: "#f5d0fe" }
  };


  // 5th Secret Mythic Relic (unlocked exclusively by claiming #103 Naked & Afraid)
  const SECRET_PURIST_RELIC = {
    relic_id: "REL_37",
    item_id: "REL_37",
    relic_name: "Crown of the Purist",
    item_name: "Crown of the Purist",
    rarity: "Mythic",
    element: "Astral",
    primary_stat_key: "all_ele_res_pct",
    primary_stat_val: 0.25,
    passive_hook_key: "start_shield_hp_pct",
    passive_hook_val: 0.35,
    effect_description: "Secret Mythic Relic: +25% All Elemental RES, +35% Start-Battle Max HP Shield, and +35% All-Stat Mastery Aura.",
    icon_asset: "assets/relics/rel_37_crown_of_the_purist.png",
    hidden_myth_reward: true
  };

  const CONSUMABLE_NAMES = {
    itm_hp_01: "Crimson Vial",
    itm_hp_02: "Aetherial Elixir",
    itm_hp_03: "Angelic Panacea",
    itm_mp_01: "Starlight Draught",
    itm_mp_02: "Astral Ether",
    itm_hybrid_01: "Twilight Tonic",
    itm_revive_01: "Phoenix Feather",
    itm_revive_02: "Final Prayer",
    itm_cure_01: "Purifying Herb",
    itm_cure_02: "Seraphic Incense",
    itm_buff_01: "Titan's Draught",
    itm_buff_02: "Aegis Tonic",
    itm_tact_01: "Overdrive Core",
    itm_tact_02: "Prismatic Shard",
    itm_tact_03: "Shadow Smoke Bomb",
    itm_tact_04: "Chronos Hourglass",
    itm_board_01: "Loaded 1d6",
    itm_board_02: "Ward of Passage",
    itm_board_03: "Zephyr Boots",
    itm_board_04: "Fortune's Magnet"
  };

  // ==================== FULL 106-ACHIEVEMENT ROSTER ====================
  // 1-40: Regular | 41-70: Intermediate | 71-90: Hard | 91-100: Impossible | 101-105: Hidden Myths | 106: Platinum Capstone
  const ACHIEVEMENTS = [
    // ---------- TIER 1: REGULAR (1 - 40) ----------
    { num: 1,  id: "ach_001", tier: "regular", cat: "campaign", icon: "⚔️", name: "First Steps on the Board", desc: "Win your first combat encounter.", stat: "battlesWon", target: 1, reward: { rubies: 50 } },
    { num: 2,  id: "ach_002", tier: "regular", cat: "campaign", icon: "🌳", name: "Sylvan Liberator", desc: "Defeat Elder Thornbark on Board 1.", stat: "bossB1", target: 1, reward: { rubies: 150 } },
    { num: 3,  id: "ach_003", tier: "regular", cat: "campaign", icon: "❄️", name: "Cavern Delver", desc: "Reach Board 2 (Crystal Caverns).", stat: "maxBoardReached", target: 2, reward: { rubies: 75 } },
    { num: 4,  id: "ach_004", tier: "regular", cat: "campaign", icon: "🌋", name: "Caldera Walker", desc: "Reach Board 3 (Infernal Caldera).", stat: "maxBoardReached", target: 3, reward: { rubies: 100 } },
    { num: 5,  id: "ach_005", tier: "regular", cat: "campaign", icon: "⛈️", name: "Skyward Bound", desc: "Reach Board 4 (Celestial Spire).", stat: "maxBoardReached", target: 4, reward: { rubies: 125 } },
    { num: 6,  id: "ach_006", tier: "regular", cat: "campaign", icon: "🌀", name: "Into the Rift", desc: "Reach Board 5 (The Void Singularity).", stat: "maxBoardReached", target: 5, reward: { rubies: 150 } },
    { num: 7,  id: "ach_007", tier: "regular", cat: "campaign", icon: "⭐", name: "Seasoned Party", desc: "Reach Party Level 5.", stat: "maxLevelReached", target: 5, reward: { rubies: 100 } },
    { num: 8,  id: "ach_008", tier: "regular", cat: "campaign", icon: "🌟", name: "Veteran Adventurers", desc: "Reach Party Level 10.", stat: "maxLevelReached", target: 10, reward: { rubies: 150 } },

    { num: 9,  id: "ach_009", tier: "regular", cat: "combat", icon: "💥", name: "Spark of Synergy", desc: "Trigger your first Primer + Detonator elemental combo.", stat: "primerCombos", target: 1, reward: { items: { itm_tact_02: 1 } } },
    { num: 10, id: "ach_010", tier: "regular", cat: "combat", icon: "🎯", name: "Astral Jackpot", desc: "Roll a Natural 20 Super Crit in combat.", stat: "combatNat20s", target: 1, reward: { rubies: 100 } },
    { num: 11, id: "ach_011", tier: "regular", cat: "combat", icon: "🎲", name: "Failing Upwards", desc: "Roll a Natural 1 Crit in combat.", stat: "combatNat1s", target: 1, reward: { rubies: 75 } },
    { num: 12, id: "ach_012", tier: "regular", cat: "combat", icon: "⚡", name: "Limit Unleashed", desc: "Unleash any Tier 1 (100 LB) Limit Break.", stat: "limitT1Used", target: 1, reward: { rubies: 100 } },
    { num: 13, id: "ach_013", tier: "regular", cat: "combat", icon: "🔥", name: "Super Overdrive", desc: "Unleash any Tier 2 (200 LB) Super Limit Break.", stat: "limitT2Used", target: 1, reward: { rubies: 150 } },
    { num: 14, id: "ach_014", tier: "regular", cat: "combat", icon: "🏹", name: "Precision Aim", desc: "Land an Accurate Attack (+50 ACC) on an enemy.", stat: "accurateAttacks", target: 1, reward: { rubies: 50 } },
    { num: 15, id: "ach_015", tier: "regular", cat: "combat", icon: "🛡️", name: "Hold the Line", desc: "Use Defend in combat to brace against incoming attacks.", stat: "defendsUsed", target: 1, reward: { rubies: 50 } },
    { num: 16, id: "ach_016", tier: "regular", cat: "combat", icon: "🧪", name: "Tactical Chemist", desc: "Use a consumable item during battle.", stat: "battleItemsUsed", target: 1, reward: { items: { itm_hp_01: 2 } } },
    { num: 17, id: "ach_017", tier: "regular", cat: "combat", icon: "✨", name: "Elemental Advantage", desc: "Land a 1.5x super-effective elemental hit.", stat: "superEffectiveHits", target: 1, reward: { rubies: 75 } },
    { num: 18, id: "ach_018", tier: "regular", cat: "combat", icon: "👹", name: "Crowd Control", desc: "Win an encounter against a 3-enemy mob pack.", stat: "threeMobWins", target: 1, reward: { rubies: 100 } },
    { num: 19, id: "ach_019", tier: "regular", cat: "combat", icon: "💀", name: "Elite Hunter", desc: "Defeat your first Miniboss (Elite tile).", stat: "elitesSlain", target: 1, reward: { rubies: 100 } },
    { num: 20, id: "ach_020", tier: "regular", cat: "combat", icon: "🪶", name: "Live to Fight Again", desc: "Revive a fallen ally in battle or on the board.", stat: "alliesRevived", target: 1, reward: { items: { itm_revive_01: 1 } } },

    { num: 21, id: "ach_021", tier: "regular", cat: "board", icon: "🎲", name: "High Roller", desc: "Roll a natural 6 on the Board 1d6.", stat: "rolledNaturalSix", target: 1, reward: { rubies: 50 } },
    { num: 22, id: "ach_022", tier: "regular", cat: "board", icon: "🔁", name: "Double Deja Vu", desc: "Roll the exact same natural 1d6 face 2 times in a row on the board.", stat: "bestDiceStreak", target: 2, reward: { rubies: 75 } },
    { num: 23, id: "ach_023", tier: "regular", cat: "board", icon: "📦", name: "Treasure Seeker", desc: "Open 5 Treasure Chest tiles.", stat: "chestsOpened", target: 5, reward: { rubies: 100 } },
    { num: 24, id: "ach_024", tier: "regular", cat: "board", icon: "🎁", name: "Chest Collector", desc: "Open 20 Treasure Chest tiles.", stat: "chestsOpened", target: 20, reward: { rubies: 150 } },
    { num: 25, id: "ach_025", tier: "regular", cat: "board", icon: "🃏", name: "Twist of Fate", desc: "Resolve your first Astral Event tile.", stat: "eventsResolved", target: 1, reward: { rubies: 50 } },
    { num: 26, id: "ach_026", tier: "regular", cat: "board", icon: "🌅", name: "Blessed by the Stars", desc: "Draw a Blessing card from the Event Deck.", stat: "blessingsDrawn", target: 1, reward: { rubies: 75 } },
    { num: 27, id: "ach_027", tier: "regular", cat: "board", icon: "⚠️", name: "Weathered the Storm", desc: "Survive a Hazard card from the Event Deck.", stat: "hazardsSurvived", target: 1, reward: { rubies: 75 } },
    { num: 28, id: "ach_028", tier: "regular", cat: "board", icon: "🔮", name: "Wildcard Wanderer", desc: "Resolve a Wild Magic card from the Event Deck.", stat: "wildcardsDrawn", target: 1, reward: { rubies: 75 } },
    { num: 29, id: "ach_029", tier: "regular", cat: "board", icon: "🔥", name: "Fireside Respite", desc: "Rest at a Campfire Sanctuary.", stat: "campfiresRested", target: 1, reward: { rubies: 50 } },
    { num: 30, id: "ach_030", tier: "regular", cat: "board", icon: "🔀", name: "Fork in the Road", desc: "Choose a branch path at a split junction on the board.", stat: "branchesChosen", target: 1, reward: { rubies: 75 } },
    { num: 31, id: "ach_031", tier: "regular", cat: "board", icon: "🥾", name: "Board Tactician", desc: "Use a Board utility item (Loaded 1d6, Ward, Zephyr Boots, or Magnet).", stat: "boardUtilsUsed", target: 1, reward: { items: { itm_board_03: 1 } } },
    { num: 32, id: "ach_032", tier: "regular", cat: "board", icon: "📖", name: "Curious Scholar", desc: "Inspect an enemy in the Bestiary or open a Hero Character Sheet.", stat: "codexInspected", target: 1, reward: { rubies: 50 } },

    { num: 33, id: "ach_033", tier: "regular", cat: "armory", icon: "🛒", name: "Window Shopper", desc: "Visit Barnaby's Emporium.", stat: "shopsVisited", target: 1, reward: { rubies: 50 } },
    { num: 34, id: "ach_034", tier: "regular", cat: "armory", icon: "🗡️", name: "Shiny New Steel", desc: "Equip a non-starter weapon (Tier 1 or higher).", evalKey: "nonStarterWeapon", target: 1, reward: { rubies: 100 } },
    { num: 35, id: "ach_035", tier: "regular", cat: "armory", icon: "🥋", name: "Suited Up", desc: "Fill at least 6 equipment slots on a single hero.", evalKey: "maxHeroEquippedSlots", target: 6, reward: { rubies: 100 } },
    { num: 36, id: "ach_036", tier: "regular", cat: "armory", icon: "✨", name: "Set Synergy", desc: "Activate a 2-piece Armor Set bonus on any hero.", evalKey: "any2pcSet", target: 1, reward: { rubies: 150 } },
    { num: 37, id: "ach_037", tier: "regular", cat: "armory", icon: "🔮", name: "Relic Bearer", desc: "Equip your first Mastery Relic on any hero.", evalKey: "equippedRelicCount", target: 1, reward: { rubies: 100 } },
    { num: 38, id: "ach_038", tier: "regular", cat: "armory", icon: "🔨", name: "Apprentice Tempering", desc: "Temper any equipment slot to +1 at the Astral Blacksmith.", evalKey: "maxSlotTemper", target: 1, reward: { rubies: 100 } },
    { num: 39, id: "ach_039", tier: "regular", cat: "armory", icon: "💎", name: "Pocket Full of Rubies", desc: "Hold 1,000 Rubies in your treasury at one time.", evalKey: "peakRubies", target: 1000, reward: { rubies: 100 } },
    { num: 40, id: "ach_040", tier: "regular", cat: "armory", icon: "🎒", name: "Potion Stockpile", desc: "Carry 10 or more consumables in your Bag at once.", evalKey: "totalBagConsumables", target: 10, reward: { rubies: 100 } },

    // ---------- TIER 2: INTERMEDIATE (41 - 70) ----------
    { num: 41, id: "ach_041", tier: "intermediate", cat: "campaign", icon: "🐉", name: "Wyrmslayer", desc: "Defeat Frostscale Wyrm (Board 2 Boss).", stat: "bossB2", target: 1, reward: { rubies: 200, items: { itm_board_01: 1 } } },
    { num: 42, id: "ach_042", tier: "intermediate", cat: "campaign", icon: "🔥", name: "Heart of the Caldera", desc: "Defeat Magma Core Colossus (Board 3 Boss).", stat: "bossB3", target: 1, reward: { rubies: 250 } },
    { num: 43, id: "ach_043", tier: "intermediate", cat: "campaign", icon: "🦅", name: "Sky Sovereign", desc: "Defeat Storm Sovereign Gryphon (Board 4 Boss).", stat: "bossB4", target: 1, reward: { rubies: 300, items: { itm_tact_01: 1 } } },
    { num: 44, id: "ach_044", tier: "intermediate", cat: "campaign", icon: "👁️", name: "Void Challenger", desc: "Push Malakor into Phase 2 (Ascendant Singularity).", stat: "malakorP2Reached", target: 1, reward: { rubies: 250 } },
    { num: 45, id: "ach_045", tier: "intermediate", cat: "campaign", icon: "🌌", name: "Breaker of the Void", desc: "Defeat Malakor Phase 2 and clear the campaign.", evalKey: "clearCount", target: 1, reward: { rubies: 750, title: "Voidbreaker", badge: "🌌" } },
    { num: 46, id: "ach_046", tier: "intermediate", cat: "campaign", icon: "🌠", name: "Ascended Heroes", desc: "Reach Party Level 15.", stat: "maxLevelReached", target: 15, reward: { rubies: 200 } },
    { num: 47, id: "ach_047", tier: "intermediate", cat: "campaign", icon: "💫", name: "Paragons of the Realm", desc: "Reach Party Level 20.", stat: "maxLevelReached", target: 20, reward: { rubies: 300 } },
    { num: 48, id: "ach_048", tier: "intermediate", cat: "campaign", icon: "🔄", name: "Second Cycle", desc: "Begin a New Game+ run after clearing the campaign.", stat: "ngPlusStarted", target: 1, reward: { items: { itm_board_04: 1 } } },

    { num: 49, id: "ach_049", tier: "intermediate", cat: "combat", icon: "⚡", name: "Hyper Overdrive", desc: "Unleash a Tier 3 (300 LB) Hyper Limit Break.", stat: "limitT3Used", target: 1, reward: { items: { itm_tact_01: 1 } } },
    { num: 50, id: "ach_050", tier: "intermediate", cat: "combat", icon: "⚗️", name: "Elemental Alchemist", desc: "Trigger 25 Primer + Detonator elemental combos.", stat: "primerCombos", target: 25, reward: { rubies: 250 } },
    { num: 51, id: "ach_051", tier: "intermediate", cat: "combat", icon: "🎯", name: "Jackpot Streak", desc: "Roll 10 Natural 20 Super Crits in combat.", stat: "combatNat20s", target: 10, reward: { rubies: 250 } },
    { num: 52, id: "ach_052", tier: "intermediate", cat: "combat", icon: "🍀", name: "Cursed Luck", desc: "Roll 5 Natural 1 Crits in combat.", stat: "combatNat1s", target: 5, reward: { items: { itm_tact_04: 1 }, title: "Cursed Lucky" } },
    { num: 53, id: "ach_053", tier: "intermediate", cat: "combat", icon: "🐦‍🔥", name: "Cheating Doomsday", desc: "Survive a lethal hit via Phoenix Spark, Phoenix Ember Heart, or Tenth Eclipse.", stat: "cheatDeaths", target: 1, reward: { rubies: 250 } },
    { num: 54, id: "ach_054", tier: "intermediate", cat: "combat", icon: "🧱", name: "Diminishing Patience", desc: "Push an enemy into Stun Diminishing Returns (Immunity +3).", stat: "stunDrTriggered", target: 1, reward: { rubies: 200 } },
    { num: 55, id: "ach_055", tier: "intermediate", cat: "combat", icon: "🌪️", name: "Clean Sweep", desc: "Win a 3-enemy battle in Round 1.", stat: "round1ThreeMobWins", target: 1, reward: { rubies: 250 } },
    { num: 56, id: "ach_056", tier: "intermediate", cat: "combat", icon: "🐂", name: "Do Not Disturb the Grazing", desc: "Win a battle with Beefstew at 100% HP and an active Shield.", stat: "beefstewGrazingWins", target: 1, reward: { rubies: 250, badge: "🐂", title: "Peaceful Grazer" } },
    { num: 57, id: "ach_057", tier: "intermediate", cat: "combat", icon: "📜", name: "Archmage Quartet", desc: "Unlock every spell across all 4 heroes' spellbooks (Level 18+).", stat: "maxLevelReached", target: 18, reward: { rubies: 300 } },
    { num: 58, id: "ach_058", tier: "intermediate", cat: "combat", icon: "⚔️", name: "Elite Exterminator", desc: "Defeat 15 Miniboss encounters.", stat: "elitesSlain", target: 15, reward: { rubies: 300 } },

    { num: 59, id: "ach_059", tier: "intermediate", cat: "board", icon: "🎲", name: "Triple Echo", desc: "Roll the exact same natural 1d6 number 3 times in a row on the board.", stat: "bestDiceStreak", target: 3, reward: { rubies: 300, items: { itm_board_01: 1 }, badge: "🎲", title: "Dice Whisperer" } },
    { num: 60, id: "ach_060", tier: "intermediate", cat: "board", icon: "👹", name: "Bite Back", desc: "Defeat The Gilded Mimic.", stat: "mimicsSlain", target: 1, reward: { rubies: 250, badge: "👹" } },
    { num: 61, id: "ach_061", tier: "intermediate", cat: "board", icon: "🌟", name: "Fate Bender", desc: "Roll a Natural 20 on an Event Card 1d20 check.", stat: "eventNat20s", target: 1, reward: { items: { itm_board_03: 1 } } },
    { num: 62, id: "ach_062", tier: "intermediate", cat: "board", icon: "💀", name: "Rock Bottom Roll", desc: "Roll a Natural 1 on an Event Card 1d20 check and survive.", stat: "eventNat1s", target: 1, reward: { rubies: 150 } },
    { num: 63, id: "ach_063", tier: "intermediate", cat: "board", icon: "🧳", name: "Mysterious Customer", desc: "Claim a forbidden Relic deal from the Mysterious Peddler.", stat: "peddlerDeals", target: 1, reward: { rubies: 250 } },
    { num: 64, id: "ach_064", tier: "intermediate", cat: "board", icon: "💰", name: "Barnaby's Favorite", desc: "Spend 2,500 cumulative Rubies at Barnaby's Emporium.", stat: "rubiesSpentShop", target: 2500, reward: { rubies: 300 } },
    { num: 65, id: "ach_065", tier: "intermediate", cat: "board", icon: "🌌", name: "Riddle Seeker", desc: "Unseal your first Other Realm Astral Rift.", evalKey: "otherRealmUnlockedCount", target: 1, reward: { rubies: 300 } },

    { num: 66, id: "ach_066", tier: "intermediate", cat: "armory", icon: "🛡️", name: "Fully Outfitted", desc: "Fill all 12 Armory slots (Weapon, 9 Gear, 2 Relics) on a single hero.", evalKey: "maxHeroEquippedSlots", target: 12, reward: { rubies: 300 } },
    { num: 67, id: "ach_067", tier: "intermediate", cat: "armory", icon: "⚜️", name: "Party of Legends", desc: "Fill all 12 Armory slots on all 4 heroes simultaneously (48/48 slots).", evalKey: "totalPartyEquippedSlots", target: 48, reward: { rubies: 400 } },
    { num: 68, id: "ach_068", tier: "intermediate", cat: "armory", icon: "🔮", name: "Relic Hunter", desc: "Unlock 10 Mastery Relics in the Astral Armory.", evalKey: "unlockedStandardRelics", target: 10, reward: { rubies: 300 } },
    { num: 69, id: "ach_069", tier: "intermediate", cat: "armory", icon: "⚒️", name: "Journeyman Smith", desc: "Temper any equipment slot to +3.", evalKey: "maxSlotTemper", target: 3, reward: { rubies: 250 } },
    { num: 70, id: "ach_070", tier: "intermediate", cat: "armory", icon: "⚔️", name: "Weapon Collector", desc: "Unlock 20 Weapons in the Astral Armory.", evalKey: "unlockedWeaponsCount", target: 20, reward: { rubies: 300 } },

    // ---------- TIER 3: HARD (71 - 90) ----------
    { num: 71, id: "ach_071", tier: "hard", cat: "campaign", icon: "👑", name: "Max Power", desc: "Reach the Level 25 Party Level Cap.", stat: "maxLevelReached", target: 25, reward: { rubies: 500 } },
    { num: 72, id: "ach_072", tier: "hard", cat: "campaign", icon: "⚔️", name: "Veteran Conqueror", desc: "Clear a full campaign on Veteran difficulty (or higher).", stat: "veteranClears", target: 1, reward: { rubies: 750, title: "Veteran Vanguard", badge: "⚔️" } },
    { num: 73, id: "ach_073", tier: "hard", cat: "campaign", icon: "🏆", name: "Double Clear", desc: "Complete 2 full Campaign Clears.", evalKey: "clearCount", target: 2, reward: { rubies: 500 } },
    { num: 74, id: "ach_074", tier: "hard", cat: "combat", icon: "🛡️", name: "Untouchable", desc: "Defeat any Realm Boss (Tile 100) with zero hero KOs.", stat: "deathlessBossWins", target: 1, reward: { rubies: 400 } },
    { num: 75, id: "ach_075", tier: "hard", cat: "combat", icon: "🌑", name: "Void Perfection", desc: "Defeat Malakor Phase 2 with zero hero KOs.", stat: "deathlessMalakorWins", target: 1, reward: { rubies: 750, badge: "🌑", title: "Void Unbroken" } },
    { num: 76, id: "ach_076", tier: "hard", cat: "combat", icon: "💥", name: "Grand Alchemist", desc: "Trigger 100 cumulative Primer + Detonator combos.", stat: "primerCombos", target: 100, reward: { rubies: 500, title: "Grand Alchemist" } },
    { num: 77, id: "ach_077", tier: "hard", cat: "combat", icon: "⚡", name: "Fourfold Overdrive", desc: "Unleash all 4 heroes' Tier 3 (300 LB) Hyper Limit Breaks in the same battle.", stat: "fourHyperLimitsOneBattle", target: 1, reward: { rubies: 750, items: { itm_tact_01: 1 }, badge: "⚡", title: "Quad-Core Supernova" } },
    { num: 78, id: "ach_078", tier: "hard", cat: "board", icon: "🎲", name: "Quadruple Echo", desc: "Roll the exact same natural 1d6 number 4 times in a row on the board.", stat: "bestDiceStreak", target: 4, reward: { rubies: 600, items: { itm_board_01: 1 } } },
    { num: 79, id: "ach_079", tier: "hard", cat: "board", icon: "🪙", name: "Mimic Nemesis", desc: "Defeat 5 Gilded Mimics.", stat: "mimicsSlain", target: 5, reward: { rubies: 500, title: "Mimic Hunter" } },
    { num: 80, id: "ach_080", tier: "hard", cat: "other_realm", icon: "🗝️", name: "Master of Riddles", desc: "Shatter all 4 Astral Seals whispered by Orin to unseal every Other Realm Rift.", evalKey: "otherRealmUnlockedCount", target: 4, reward: { rubies: 600, title: "Riddlemaster" } },
    { num: 81, id: "ach_081", tier: "hard", cat: "armory", icon: "🔨", name: "Master Blacksmith", desc: "Temper any equipment slot to +5 Sovereign Rank.", evalKey: "maxSlotTemper", target: 5, reward: { rubies: 500, badge: "🔨" } },
    { num: 82, id: "ach_082", tier: "hard", cat: "armory", icon: "⚔️", name: "Forged in Starlight", desc: "Temper all 4 heroes' Weapon slots to +5.", evalKey: "weaponsTemperedPlus5", target: 4, reward: { rubies: 750 } },
    { num: 83, id: "ach_083", tier: "hard", cat: "armory", icon: "🗡️", name: "Sovereign Steel", desc: "Unlock your first Tier 13 (T13) Sovereign Weapon.", evalKey: "unlockedT13Weapons", target: 1, reward: { rubies: 500 } },
    { num: 84, id: "ach_084", tier: "hard", cat: "armory", icon: "⚜️", name: "Four Pillars of Steel", desc: "Unlock all 4 Heroes' Tier 13 (T13) Sovereign Weapons.", evalKey: "unlockedT13Weapons", target: 4, reward: { rubies: 1000, title: "Sovereign Armorer" } },
    { num: 85, id: "ach_085", tier: "hard", cat: "armory", icon: "👑", name: "Divine Vestments", desc: "Unlock a Tier 13 (T13) Divine Armor piece on Board 5 (Run 2+).", evalKey: "unlockedT13Armor", target: 1, reward: { rubies: 600 } },
    { num: 86, id: "ach_086", tier: "hard", cat: "armory", icon: "🔮", name: "Relic Connoisseur", desc: "Unlock 24 Mastery Relics in the Astral Armory.", evalKey: "unlockedStandardRelics", target: 24, reward: { rubies: 600 } },
    { num: 87, id: "ach_087", tier: "hard", cat: "armory", icon: "🌌", name: "Curator of the Cosmos", desc: "Unlock all 32 standard Mastery Relics.", evalKey: "unlockedStandardRelics", target: 32, reward: { rubies: 1000, badge: "🔮", title: "Cosmic Curator" } },
    { num: 88, id: "ach_088", tier: "hard", cat: "board", icon: "💎", name: "Ruby Baron", desc: "Hold 10,000 Rubies in your treasury at once.", evalKey: "peakRubies", target: 10000, reward: { items: { itm_revive_02: 1 }, title: "Ruby Baron" } },
    { num: 89, id: "ach_089", tier: "hard", cat: "armory", icon: "✨", name: "Eightfold Resonance", desc: "Equip 8 unique Relics across all 4 heroes simultaneously.", evalKey: "equippedRelicCount", target: 8, reward: { rubies: 500 } },
    { num: 90, id: "ach_090", tier: "hard", cat: "board", icon: "🎴", name: "Deck Veteran", desc: "Resolve 50 Astral Event Deck encounters.", stat: "eventsResolved", target: 50, reward: { rubies: 400 } },

    // ---------- TIER 4: IMPOSSIBLE (91 - 100) ----------
    { num: 91,  id: "ach_091", tier: "impossible", cat: "other_realm", icon: "🔥", name: "Solar Extinguisher", desc: "Defeat Ignis-Prime, the Solar Seraph in The Other Realm.", evalKey: "sb01Defeated", target: 1, reward: { rubies: 1000, badge: "🔥", badgeName: "Crest of the Fallen Sun", title: "Solar Extinguisher" } },
    { num: 92,  id: "ach_092", tier: "impossible", cat: "other_realm", icon: "🐉", name: "Hoardbreaker", desc: "Defeat Avaros, the Gilded Wyrm in The Other Realm.", evalKey: "sb02Defeated", target: 1, reward: { rubies: 1000, badge: "🐉", badgeName: "Scale of Avaros", title: "Hoardbreaker" } },
    { num: 93,  id: "ach_093", tier: "impossible", cat: "other_realm", icon: "⏳", name: "Time Sovereign", desc: "Defeat Chronos-Null, the Unbound in The Other Realm.", evalKey: "sb03Defeated", target: 1, reward: { rubies: 1000, badge: "⏳", badgeName: "Singularity Chronometer", title: "Master of Time" } },
    { num: 94,  id: "ach_094", tier: "impossible", cat: "other_realm", icon: "🌀", name: "Zero Point", desc: "Defeat Primordial Zero, the Tenth Eclipse in The Other Realm.", evalKey: "sb04Defeated", target: 1, reward: { rubies: 1250, badge: "🌀", badgeName: "Eye of the Singularity", title: "Eclipse Breaker" } },
    { num: 95,  id: "ach_095", tier: "impossible", cat: "other_realm", icon: "👑", name: "Sovereign of Sovereigns", desc: "Defeat all 4 Other Realm Superbosses and claim their Mythic Relics.", evalKey: "superbossesDefeatedCount", target: 4, reward: { rubies: 2000, badge: "👑", badgeName: "Astral Crown", title: "Astral Sovereign" } },
    { num: 96,  id: "ach_096", tier: "impossible", cat: "board", icon: "🎲", name: "Astral Yahtzee", desc: "Roll the exact same natural 1d6 number 5 times in a row on the board.", stat: "bestDiceStreak", target: 5, reward: { rubies: 2500, items: { itm_board_01: 2 }, badge: "🎯", badgeName: "Golden D6", title: "Lord of Probability" } },
    { num: 97,  id: "ach_097", tier: "impossible", cat: "campaign", icon: "⚡", name: "Ascendant Godslayer", desc: "Clear a full campaign on Ascendant difficulty.", stat: "ascendantClears", target: 1, reward: { rubies: 2000, badge: "⚜️", badgeName: "Ascendant Crest", title: "The Ascendant" } },
    { num: 98,  id: "ach_098", tier: "impossible", cat: "other_realm", icon: "🛡️", name: "Flawless Sovereign", desc: "Defeat any Other Realm Superboss with zero hero KOs.", stat: "flawlessSuperbossWins", target: 1, reward: { rubies: 1500, title: "Untouched by the Rift" } },
    { num: 99,  id: "ach_099", tier: "impossible", cat: "armory", icon: "⚒️", name: "Grandmaster of the Forge", desc: "Temper all 40 Weapon & Armor slots across all 4 heroes to +5.", evalKey: "allSlotsTemperedPlus5", target: 40, reward: { rubies: 2000, title: "Forge God" } },
    { num: 100, id: "ach_100", tier: "impossible", cat: "armory", icon: "🌟", name: "Omniscient Collector", desc: "Achieve 100% standard Astral Armory completion (all 56 T00-T13 Weapons, all 36 Relics & all Armor).", evalKey: "armoryCompletionPct", target: 100, reward: { rubies: 5000, badge: "🌟", badgeName: "Star of Elementals", title: "The Omniscient" } },

    // ---------- TIER 5: HIDDEN ASTRAL MYTHS (101 - 105) ----------
    {
      num: 101,
      id: "ach_101",
      tier: "myth",
      cat: "myth",
      hidden: true,
      icon: "🌌",
      name: "Pantheon Shatterer",
      desc: "Defeat all 4 Other Realm Superbosses on Ascendant difficulty.",
      orinHint: "Orin whispers: \"Four Sovereigns rule beyond the veil, yet you have only fought their shadows. Climb to the highest peak of suffering, and cast all four down where the air is thinnest.\"",
      evalKey: "ascendantSuperbossesCount",
      target: 4,
      reward: {
        rubies: 5000,
        badge: "badge_pantheon_breaker",
        badgeEmoji: "🌌",
        badgeName: "Pantheon Breaker",
        title: "Godslayer of the Tenth"
      }
    },
    {
      num: 102,
      id: "ach_102",
      tier: "myth",
      cat: "myth",
      hidden: true,
      icon: "🛡️",
      name: "Deathless Odyssey",
      desc: "Clear a full Boards 1 → 5 campaign on Veteran or Ascendant with 0 Party Wipes, 0 Flees, and 0 Hero KOs.",
      orinHint: "Orin whispers: \"From the first mossy stone to the Sovereign's final breath, let not a single soul kneel, nor a single step turn backward in cowardice.\"",
      stat: "deathlessCampaignClears",
      target: 1,
      reward: {
        rubies: 5000,
        perk: "overtemper_plus7",
        specialLabel: "Unlocks +6 & +7 Sovereign Over-Tempering at Forge",
        badge: "🛡️",
        badgeName: "Unbroken Halo",
        title: "The Undying"
      }
    },
    {
      num: 103,
      id: "ach_103",
      tier: "myth",
      cat: "myth",
      hidden: true,
      icon: "🗡️",
      name: "Naked & Afraid",
      desc: "Defeat Malakor Phase 2 or any Other Realm Superboss with all 4 heroes using T00 Starter Weapons and 0 Relics equipped.",
      orinHint: "Orin whispers: \"Cast aside your cosmic trinkets and god-forged steel. Face a Sovereign of the end with nothing in hand save the humble iron you carried on your very first dawn.\"",
      stat: "puristSovereignWins",
      target: 1,
      reward: {
        rubies: 3500,
        special: "relic_37",
        specialLabel: "5th Secret Mythic Relic: Crown of the Purist",
        badge: "🗡️",
        badgeName: "Rusted Blade of Legend",
        title: "Weaponless Wonder"
      }
    },
    {
      num: 104,
      id: "ach_104",
      tier: "myth",
      cat: "myth",
      hidden: true,
      icon: "⚡",
      name: "Blitzkrieg of the Void",
      desc: "Defeat Primordial Zero or Malakor Phase 2 in 3 Combat Rounds or fewer.",
      orinHint: "Orin whispers: \"Eternity blinks thrice. Strike down the Lord of the Void before the fourth sand-grain falls.\"",
      stat: "threeRoundSovereignWins",
      target: 1,
      reward: {
        rubies: 3000,
        perk: "astral_overclock",
        specialLabel: "Astral Overclock (+100 Starting LB Toggle & 4x Turbo Speed)",
        badge: "badge_chrono_fang",
        badgeEmoji: "⚡",
        badgeName: "Chrono Fang",
        title: "Faster Than Light"
      }
    },
    {
      num: 105,
      id: "ach_105",
      tier: "myth",
      cat: "myth",
      hidden: true,
      icon: "🌑",
      name: "Astral Eclipse Gauntlet",
      desc: "Defeat all 4 Other Realm Superbosses back-to-back without resting at a Campfire Sanctuary or wiping in between.",
      orinHint: "Orin whispers: \"Four rifts, one unbroken breath. Warm not your hands by the embers, and fall not once until every throne in the Other Realm lies empty.\"",
      evalKey: "gauntletRiftStreak",
      target: 4,
      reward: {
        rubies: 5000,
        items: { itm_board_01: 10 },
        perk: "barnaby_50_off",
        specialLabel: "50% Off Barnaby Forever + Shimmering Gold Leaderboard Nameplate",
        badge: "badge_eclipse_crown",
        badgeEmoji: "🌑",
        badgeName: "Eclipse Crown",
        title: "Lord of the Unbroken Rift"
      }
    },

    // ---------- TIER 6: PLATINUM CAPSTONE (106) ----------
    {
      num: 106,
      id: "ach_106",
      tier: "platinum",
      cat: "myth",
      hidden: false,
      icon: "💠",
      name: "The Tenth Element",
      desc: "Unlock all 105 other achievements across every tier, including all 5 Hidden Astral Myths.",
      evalKey: "otherAchievementsCount",
      target: 105,
      reward: {
        rubies: 10000,
        special: "platinum_seal",
        specialLabel: "Prismatic Leaderboard Frame & 100% Platinum Seal",
        badge: "💠",
        badgeName: "The Tenth Prism",
        title: "The Elemental"
      }
    }
  ];

  const ACH_BY_ID = {};
  ACHIEVEMENTS.forEach(a => { ACH_BY_ID[a.id] = a; });

  // ==================== STATE & SAVE NORMALIZATION ====================
  function getSave() {
    return window.saveData || window.GameState || null;
  }

  function getTables() {
    return (window.GameData && window.GameData.tables) || {};
  }

  function ensureAchievementState(sd = getSave()) {
    if (!sd) return null;
    if (!sd.achievements || typeof sd.achievements !== "object") {
      sd.achievements = {};
    }
    const a = sd.achievements;
    if (!a.unlocked || typeof a.unlocked !== "object") a.unlocked = {}; // { ach_001: isoDateString }
    if (!a.claimed || typeof a.claimed !== "object") a.claimed = {};   // { ach_001: true }
    if (!a.stats || typeof a.stats !== "object") a.stats = {};
    if (!a.perksEnabled || typeof a.perksEnabled !== "object") {
      a.perksEnabled = {
        overtemper_plus7: true,
        astral_overclock: true,
        barnaby_50_off: true
      };
    }
    if (!a.profile || typeof a.profile !== "object") {
      a.profile = {
        callsign: "",
        equippedBadge: "🏆",
        equippedTitle: "Astral Traveler",
        equippedFrame: "default",
        equippedBackground: "default",
        equippedFont: "default",
        equippedColor: "ivory"
      };
    }
    if (!a.profile.equippedBackground) a.profile.equippedBackground = "default";
    if (!a.profile.equippedFont) a.profile.equippedFont = "default";
    if (!a.profile.equippedColor) a.profile.equippedColor = "ivory";
    if (!a.unlockedFonts || typeof a.unlockedFonts !== "object") a.unlockedFonts = { default: true };
    a.unlockedFonts.default = true;
    if (!a.ascendantSbDefeated || typeof a.ascendantSbDefeated !== "object") {
      a.ascendantSbDefeated = {};
    }
    if (!a.gauntletSbSet || typeof a.gauntletSbSet !== "object") {
      a.gauntletSbSet = {};
    }
    if (typeof a.ironmanRunValid !== "boolean") {
      // Valid if currently starting on B1 T1 with 0 deaths/flees, otherwise armed on next New Game / NG+
      a.ironmanRunValid = (Number(sd.boardIndex || 1) === 1 && Number(sd.tileIndex || 1) <= 2);
    }
    if (typeof a.lastDiceFace !== "number") a.lastDiceFace = 0;
    if (typeof a.currentDiceStreak !== "number") a.currentDiceStreak = 0;
    if (window.CloudSave && typeof window.CloudSave.applyLocalProfileOverride === "function") {
      window.CloudSave.applyLocalProfileOverride(sd);
    }
    return a;
  }

  // ==================== HIDDEN REWARD CATALOG INJECTION & LEGACY T14 PURGE ====================
  function purgeLegacyT14Weapons(sd = getSave()) {
    const tables = getTables();
    const isT14Id = (id) => {
      const up = String(id || "").trim().toUpperCase();
      return up.endsWith("_T14") || up.includes("_T14_");
    };
    if (tables && Array.isArray(tables.weapons)) {
      for (let i = tables.weapons.length - 1; i >= 0; i--) {
        const w = tables.weapons[i];
        if (!w || isT14Id(w.item_id || w.weapon_id) || String(w.tier || "").toUpperCase() === "T14" || Number(w.tier_num || 0) >= 14) {
          tables.weapons.splice(i, 1);
        }
      }
    }
    if (!sd) return;
    if (sd.armoryUnlocked && typeof sd.armoryUnlocked === "object") {
      Object.keys(sd.armoryUnlocked).forEach(k => {
        if (isT14Id(k)) delete sd.armoryUnlocked[k];
      });
    }
    if (sd.inventory && Array.isArray(sd.inventory.weapons)) {
      sd.inventory.weapons = sd.inventory.weapons.filter(id => !isT14Id(id));
    }
    if (Array.isArray(sd.party)) {
      sd.party.forEach(h => {
        if (h && isT14Id(h.weaponId)) {
          const base = String(h.weaponId).toUpperCase().replace(/_T14$/i, "");
          const t13s = `${base}_T13S`;
          const t13 = `${base}_T13`;
          const unl = (sd.armoryUnlocked && typeof sd.armoryUnlocked === "object") ? sd.armoryUnlocked : {};
          h.weaponId = unl[t13s] ? t13s : (unl[t13] ? t13 : `${base}_T00`);
        }
      });
    }
  }

  function syncMythicRewardCatalog(sd = getSave()) {
    purgeLegacyT14Weapons(sd);
    const tables = getTables();
    if (!tables || !sd) return;
    const a = ensureAchievementState(sd);
    if (!a) return;

    // Inject REL_37 Crown of the Purist once #103 is unlocked or claimed
    if ((a.unlocked.ach_103 || a.claimed.ach_103) && Array.isArray(tables.relics)) {
      if (!tables.relics.some(x => String(x.relic_id || x.item_id).toUpperCase() === "REL_37")) {
        tables.relics.push(Object.assign({}, SECRET_PURIST_RELIC));
      }
    }
  }

  // ==================== LIVE METRIC & PROGRESS EVALUATORS ====================
  function computeLiveMetrics(sd = getSave()) {
    const a = ensureAchievementState(sd);
    if (!sd || !a) return {};
    const st = a.stats;
    const tables = getTables();
    const unlocked = (sd.armoryUnlocked && typeof sd.armoryUnlocked === "object") ? sd.armoryUnlocked : {};
    const party = Array.isArray(sd.party) ? sd.party : [];

    // Update monotonic high-water marks from live saveData
    const curBoard = Number(sd.boardIndex || 1);
    const curLv = Number(sd.level || 1);
    const curRubies = Number(sd.rubies || 0);
    const clears = Number(sd.clearCount || 0);

    st.maxBoardReached = Math.max(Number(st.maxBoardReached || 1), clears > 0 ? 5 : curBoard);
    st.maxLevelReached = Math.max(Number(st.maxLevelReached || 1), curLv);
    st.peakRubies = Math.max(Number(st.peakRubies || 0), curRubies);
    if (clears > 0) {
      st.bossB1 = Math.max(Number(st.bossB1 || 0), 1);
      st.bossB2 = Math.max(Number(st.bossB2 || 0), 1);
      st.bossB3 = Math.max(Number(st.bossB3 || 0), 1);
      st.bossB4 = Math.max(Number(st.bossB4 || 0), 1);
      st.malakorP2Reached = Math.max(Number(st.malakorP2Reached || 0), 1);
    } else {
      if (curBoard >= 2) st.bossB1 = 1;
      if (curBoard >= 3) st.bossB2 = 1;
      if (curBoard >= 4) st.bossB3 = 1;
      if (curBoard >= 5) st.bossB4 = 1;
    }

    // Weapons, Armor & Relics counts
    const allStdWeapons = (tables.weapons || []).filter(w => {
      if (w.hidden_myth_reward) return false;
      const wid = String(w.item_id || w.weapon_id || "").toUpperCase();
      return !wid.endsWith("_T13S") && String(w.tier || "").toUpperCase() !== "T13-S";
    });
    const allStdArmor = (tables.armor || []).filter(ar => !ar.hidden_myth_reward);
    const allAllRelics = (tables.relics || []).filter(r => !r.hidden_myth_reward);
    const allStdRelics = allAllRelics.filter(r => {
      const num = Number(String(r.relic_id || r.item_id || "").replace(/\D+/g, ""));
      return num >= 1 && num <= 32;
    });

    const isItemUnlocked = (id) => {
      if (!id) return false;
      const up = String(id).toUpperCase();
      if (up.endsWith("_T00")) return true;
      return Boolean(unlocked[id] || unlocked[up] || unlocked[String(id).toLowerCase()]);
    };

    let nonStarterWeapon = 0;
    let maxHeroEquippedSlots = 0;
    let totalPartyEquippedSlots = 0;
    let any2pcSet = 0;
    const equippedRelicSet = new Set();

    party.forEach(h => {
      let heroSlots = 0;
      const wid = String(h.weaponId || "").trim();
      if (wid) {
        heroSlots++;
        if (!wid.toUpperCase().endsWith("_T00")) nonStarterWeapon = 1;
      }
      const armMap = (h.armor && typeof h.armor === "object") ? h.armor : {};
      const setCounts = {};
      Object.values(armMap).forEach(aid => {
        if (aid) {
          heroSlots++;
          const row = allStdArmor.find(x => (x.item_id || x.armor_id) === aid);
          if (row && row.set_name) {
            setCounts[row.set_name] = (setCounts[row.set_name] || 0) + 1;
            if (setCounts[row.set_name] >= 2) any2pcSet = 1;
          }
        }
      });
      const rels = Array.isArray(h.relics) ? h.relics : [];
      rels.forEach(rid => {
        if (rid) {
          heroSlots++;
          equippedRelicSet.add(String(rid).toUpperCase());
        }
      });
      if (heroSlots > maxHeroEquippedSlots) maxHeroEquippedSlots = heroSlots;
      totalPartyEquippedSlots += heroSlots;
    });

    // Slot Tempering counts
    const temperMap = (sd.slotTemper && typeof sd.slotTemper === "object") ? sd.slotTemper : {};
    let maxSlotTemper = 0;
    let weaponsTemperedPlus5 = 0;
    let allSlotsTemperedPlus5 = 0;
    Object.entries(temperMap).forEach(([k, v]) => {
      const rank = Number(v || 0);
      if (rank > maxSlotTemper) maxSlotTemper = rank;
      if (rank >= 5) {
        allSlotsTemperedPlus5++;
        if (String(k).toLowerCase().endsWith("_weapon")) weaponsTemperedPlus5++;
      }
    });

    // Unlocked catalog counts
    const unlockedWeaponsCount = allStdWeapons.length > 0
      ? allStdWeapons.filter(w => isItemUnlocked(w.item_id || w.weapon_id)).length
      : Object.keys(unlocked).filter(k => /^WPN_/i.test(k)).length + 4;

    const unlockedT13Weapons = allStdWeapons.length > 0
      ? allStdWeapons.filter(w => Number(w.tier_num) === 13 && isItemUnlocked(w.item_id || w.weapon_id)).length
      : Object.keys(unlocked).filter(k => /^WPN_.*_T13$/i.test(k)).length;

    const unlockedT13Armor = allStdArmor.length > 0
      ? allStdArmor.filter(ar => Number(ar.tier_num || ar.tier) === 13 && isItemUnlocked(ar.item_id || ar.armor_id)).length
      : Object.keys(unlocked).filter(k => /_T13_/i.test(k)).length;

    const unlockedArmorCount = allStdArmor.length > 0
      ? allStdArmor.filter(ar => isItemUnlocked(ar.item_id || ar.armor_id)).length
      : Object.keys(unlocked).filter(k => /^(ARM_|EQ_)/i.test(k)).length;

    const unlockedStandardRelics = allStdRelics.length > 0
      ? allStdRelics.filter(r => isItemUnlocked(r.relic_id || r.item_id)).length
      : Object.keys(unlocked).filter(k => /^REL_(0[1-9]|[12]\d|3[0-2])$/i.test(k)).length;

    const unlockedAllRelics = allAllRelics.length > 0
      ? allAllRelics.filter(r => isItemUnlocked(r.relic_id || r.item_id)).length
      : Object.keys(unlocked).filter(k => /^REL_/i.test(k)).length;

    const totalCatalogCount = (allStdWeapons.length || 56) + (allStdArmor.length || 468) + (allAllRelics.length || 36);
    const totalUnlockedCatalog = unlockedWeaponsCount + unlockedArmorCount + unlockedAllRelics;
    const armoryCompletionPct = totalCatalogCount > 0 && allStdArmor.length > 0
      ? Math.min(100, Math.floor((totalUnlockedCatalog / totalCatalogCount) * 100))
      : 0;

    // Bag consumables stack total
    const bagCons = (sd.inventory && sd.inventory.consumables && typeof sd.inventory.consumables === "object")
      ? sd.inventory.consumables
      : {};
    const totalBagConsumables = Object.values(bagCons).reduce((s, q) => s + Math.max(0, Number(q || 0)), 0);

    // Other Realm Unlocks & Superboss Defeats
    const orUnlocks = (sd.otherRealmUnlocks && typeof sd.otherRealmUnlocks === "object") ? sd.otherRealmUnlocks : {};
    const orDefeated = (sd.otherRealmDefeated && typeof sd.otherRealmDefeated === "object") ? sd.otherRealmDefeated : {};
    const sbIds = ["sb_01_ignis_prime", "sb_02_avaros", "sb_03_chronos_null", "sb_04_primordial_zero"];
    const isSbDone = (id) => Boolean(orDefeated[id] || orDefeated[id.toUpperCase()]);
    const sb01Defeated = isSbDone(sbIds[0]) ? 1 : 0;
    const sb02Defeated = isSbDone(sbIds[1]) ? 1 : 0;
    const sb03Defeated = isSbDone(sbIds[2]) ? 1 : 0;
    const sb04Defeated = isSbDone(sbIds[3]) ? 1 : 0;
    const superbossesDefeatedCount = sb01Defeated + sb02Defeated + sb03Defeated + sb04Defeated;
    const otherRealmUnlockedCount = Math.max(
      superbossesDefeatedCount,
      sbIds.filter(id => Boolean(orUnlocks[id] || orUnlocks[id.toUpperCase()])).length
    );

    const ascendantSuperbossesCount = sbIds.filter(id => Boolean(a.ascendantSbDefeated[id])).length;
    const gauntletRiftStreak = Math.max(
      Number(st.bestGauntletRiftStreak || 0),
      sbIds.filter(id => Boolean(a.gauntletSbSet[id])).length
    );

    const otherAchievementsCount = Object.keys(a.unlocked).filter(id => id !== "ach_106" && ACH_BY_ID[id]).length;

    return {
      clearCount: clears,
      peakRubies: Number(st.peakRubies || 0),
      nonStarterWeapon,
      maxHeroEquippedSlots,
      totalPartyEquippedSlots,
      any2pcSet,
      equippedRelicCount: equippedRelicSet.size,
      maxSlotTemper,
      weaponsTemperedPlus5,
      allSlotsTemperedPlus5,
      unlockedWeaponsCount,
      unlockedArmorCount,
      unlockedT13Weapons,
      unlockedT13Armor,
      unlockedStandardRelics,
      unlockedAllRelics,
      totalCatalogWeapons: allStdWeapons.length || 56,
      totalCatalogArmor: allStdArmor.length || 468,
      totalCatalogRelics: allAllRelics.length || 36,
      armoryCompletionPct,
      totalBagConsumables,
      otherRealmUnlockedCount,
      sb01Defeated,
      sb02Defeated,
      sb03Defeated,
      sb04Defeated,
      superbossesDefeatedCount,
      ascendantSuperbossesCount,
      gauntletRiftStreak,
      otherAchievementsCount
    };
  }

  function getAchievementProgress(ach, sd = getSave(), cachedMetrics = null) {
    const a = ensureAchievementState(sd);
    if (!a) return { current: 0, target: ach.target || 1 };
    if (a.unlocked[ach.id]) return { current: ach.target || 1, target: ach.target || 1 };
    const metrics = cachedMetrics || computeLiveMetrics(sd);
    let cur = 0;
    if (ach.evalKey) {
      cur = Number(metrics[ach.evalKey] || 0);
    } else if (ach.stat) {
      cur = Number(a.stats[ach.stat] || 0);
    }
    return {
      current: Math.max(0, Math.min(ach.target || 1, cur)),
      target: ach.target || 1
    };
  }

  // ==================== STEAM-STYLE TOAST QUEUE & 6-TIER SYNTH FANFARE ====================
  let achAudioCtx = null;
  const toastQueue = [];
  let toastActive = false;

  function playAchievementFanfare(tier = "regular") {
    const sd = getSave();
    if (sd && (sd.audioMuted || sd.sfxMuted)) return;
    const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    if (sfxMult <= 0) return;

    if (typeof window.tryPlayCustomSfxMp3 === "function" && !playAchievementFanfare._inFallback) {
      // Only use custom MP3 if user uploaded sfx_ach_<tier>.mp3; otherwise falls right back to Web Audio chime
      window.tryPlayCustomSfxMp3(`sfx_ach_${tier}`, () => {
        playAchievementFanfare._inFallback = true;
        try { playAchievementFanfare(tier); } finally { playAchievementFanfare._inFallback = false; }
      });
      return;
    }

    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      achAudioCtx = (typeof window.getSharedAudioCtx === "function" ? window.getSharedAudioCtx() : null) || achAudioCtx || new Ctx();
      if (achAudioCtx.state === "suspended" || achAudioCtx.state === "interrupted") achAudioCtx.resume().catch(() => {});
      const now = achAudioCtx.currentTime;

      const playNote = (freq, startOffset, dur, type = "triangle", peak = 0.14) => {
        const osc = achAudioCtx.createOscillator();
        const g = achAudioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + startOffset);
        g.gain.setValueAtTime(0.0008, now + startOffset);
        g.gain.linearRampToValueAtTime(Math.max(0.001, peak * sfxMult), now + startOffset + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0008, now + startOffset + dur);
        osc.connect(g);
        g.connect(achAudioCtx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + dur + 0.02);
      };

      if (tier === "regular") {
        // Crisp 2-note Steam-style metallic bell ding (A5 -> E6)
        playNote(880.0, 0.00, 0.24, "sine", 0.15);
        playNote(1760.0, 0.00, 0.16, "triangle", 0.05);
        playNote(1318.5, 0.11, 0.42, "sine", 0.17);
        playNote(2637.0, 0.11, 0.28, "triangle", 0.06);
      } else if (tier === "intermediate") {
        // Bright 3-note emerald chime (F5 -> A5 -> C6)
        playNote(698.46, 0.00, 0.22, "triangle", 0.14);
        playNote(880.00, 0.09, 0.24, "triangle", 0.15);
        playNote(1046.50, 0.18, 0.48, "sine", 0.18);
      } else if (tier === "hard") {
        // Warm 4-note golden harmonic fanfare (D5 -> F#5 -> A5 -> D6)
        playNote(587.33, 0.00, 0.24, "triangle", 0.14);
        playNote(739.99, 0.08, 0.26, "triangle", 0.15);
        playNote(880.00, 0.16, 0.30, "triangle", 0.16);
        playNote(1174.66, 0.25, 0.62, "sine", 0.20);
        playNote(587.33, 0.25, 0.55, "sine", 0.09);
      } else if (tier === "impossible") {
        // Sub-bass drop + crystalline astral arpeggio
        const sub = achAudioCtx.createOscillator();
        const sg = achAudioCtx.createGain();
        sub.type = "sine";
        sub.frequency.setValueAtTime(140, now);
        sub.frequency.exponentialRampToValueAtTime(42, now + 0.35);
        sg.gain.setValueAtTime(0.24 * sfxMult, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        sub.connect(sg);
        sg.connect(achAudioCtx.destination);
        sub.start(now);
        sub.stop(now + 0.40);

        [523.25, 659.25, 783.99, 1046.50, 1567.98].forEach((f, idx) => {
          playNote(f, 0.06 + idx * 0.07, 0.55, idx >= 3 ? "sine" : "triangle", 0.16);
        });
      } else if (tier === "myth" || tier === "platinum") {
        // Grand Mythic / Platinum multi-chord fanfare
        const sub = achAudioCtx.createOscillator();
        const sg = achAudioCtx.createGain();
        sub.type = "sine";
        sub.frequency.setValueAtTime(165, now);
        sub.frequency.exponentialRampToValueAtTime(38, now + 0.48);
        sg.gain.setValueAtTime(0.28 * sfxMult, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.50);
        sub.connect(sg);
        sg.connect(achAudioCtx.destination);
        sub.start(now);
        sub.stop(now + 0.52);

        const notes = tier === "platinum"
          ? [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00]
          : [440.00, 554.37, 659.25, 880.00, 1108.73, 1318.51];
        notes.forEach((f, idx) => {
          playNote(f, 0.05 + idx * 0.065, 0.72, "sine", 0.17);
          playNote(f * 0.5, 0.05 + idx * 0.065, 0.55, "triangle", 0.07);
        });
      }
    } catch (_) {}
  }

  function formatRewardShort(reward) {
    if (!reward) return "";
    const parts = [];
    if (reward.rubies) parts.push(`◆ ${reward.rubies.toLocaleString()} Rubies`);
    if (reward.items) {
      Object.entries(reward.items).forEach(([iid, qty]) => {
        parts.push(`${qty}x ${CONSUMABLE_NAMES[iid] || iid}`);
      });
    }
    if (reward.specialLabel) parts.push(`✦ ${reward.specialLabel}`);
    if (reward.badge) parts.push(`Badge: ${reward.badgeName || getBadgeFallbackGlyph(reward.badge)}`);
    if (reward.title) parts.push(`Title: "${reward.title}"`);
    return parts.join(" • ");
  }

  function enqueueAchievementToast(ach) {
    toastQueue.push(ach);
    if (!toastActive) processNextAchievementToast();
  }

  function processNextAchievementToast() {
    if (!toastQueue.length) {
      toastActive = false;
      return;
    }
    toastActive = true;
    const ach = toastQueue.shift();
    const host = document.getElementById("game-shell") || document.body;
    let wrap = document.getElementById("ach-steam-toast-host");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "ach-steam-toast-host";
      wrap.className = "ach-steam-toast-host";
      host.appendChild(wrap);
    }

    const tMeta = TIER_META[ach.tier] || TIER_META.regular;
    const card = document.createElement("div");
    card.className = `ach-steam-toast tier-${ach.tier}`;
    card.innerHTML = `
      <div class="ach-toast-icon-box tier-${ach.tier}">
        ${renderAchCardIconHtml(ach, 32)}
      </div>
      <div class="ach-toast-copy">
        <div class="ach-toast-kicker">🏆 ACHIEVEMENT UNLOCKED • ${tMeta.label.toUpperCase()}</div>
        <div class="ach-toast-title">${ach.name}</div>
        <div class="ach-toast-sub">${formatRewardShort(ach.reward) || ach.desc}</div>
      </div>
    `;
    card.onclick = () => {
      openModal("trophies");
    };
    wrap.appendChild(card);
    playAchievementFanfare(ach.tier);

    requestAnimationFrame(() => {
      card.classList.add("visible");
    });

    const holdMs = (ach.tier === "myth" || ach.tier === "platinum") ? 5200 : (ach.tier === "impossible" ? 4600 : 3900);
    setTimeout(() => {
      card.classList.remove("visible");
      card.classList.add("leaving");
      setTimeout(() => {
        card.remove();
        processNextAchievementToast();
      }, 360);
    }, holdMs);
  }

  // ==================== UNLOCK, RETROACTIVE CHECK & REWARD CLAIMING ====================
  let _checking = false;

  function unlockAchievement(achId, silent = false) {
    const sd = getSave();
    const a = ensureAchievementState(sd);
    const ach = ACH_BY_ID[achId];
    if (!sd || !a || !ach || a.unlocked[achId]) return false;

    a.unlocked[achId] = new Date().toISOString();
    syncMythicRewardCatalog(sd);

    // If the reward has NO claimable items/rubies/specials (pure badge/title), still let player tap CLAIM for the dopamine hit!
    if (!silent) {
      enqueueAchievementToast(ach);
    }

    // Check if unlocking the 105th trophy completes #106 The Tenth Element!
    if (achId !== "ach_106") {
      const unlockedOtherCount = Object.keys(a.unlocked).filter(k => k !== "ach_106" && ACH_BY_ID[k]).length;
      if (unlockedOtherCount >= 105 && !a.unlocked.ach_106) {
        unlockAchievement("ach_106", silent);
      }
    }

    updateHudNotificationDots();
    schedulePublicProfileSync();
    return true;
  }

  function evaluateAll(opts = {}) {
    if (_checking) return 0;
    const sd = getSave();
    const a = ensureAchievementState(sd);
    if (!sd || !a) return 0;
    _checking = true;
    let newlyUnlocked = 0;
    try {
      syncMythicRewardCatalog(sd);
      const metrics = computeLiveMetrics(sd);
      ACHIEVEMENTS.forEach(ach => {
        if (ach.id === "ach_106" || a.unlocked[ach.id]) return;
        const prog = getAchievementProgress(ach, sd, metrics);
        if (prog.current >= prog.target) {
          if (unlockAchievement(ach.id, Boolean(opts.silent))) {
            newlyUnlocked++;
          }
        }
      });

      // Re-check #106 Platinum Capstone
      const totalOthers = Object.keys(a.unlocked).filter(k => k !== "ach_106" && ACH_BY_ID[k]).length;
      if (totalOthers >= 105 && !a.unlocked.ach_106) {
        if (unlockAchievement("ach_106", Boolean(opts.silent))) {
          newlyUnlocked++;
        }
      }
    } finally {
      _checking = false;
    }

    if (newlyUnlocked > 0) {
      persistAchievementSaveQuietly();
    }
    updateHudNotificationDots();
    return newlyUnlocked;
  }

  function persistAchievementSaveQuietly() {
    const sd = getSave();
    if (!sd) return;
    try {
      localStorage.setItem("elementals_v6_save", JSON.stringify(sd));
    } catch (_) {}
    if (window.CloudSave && typeof window.CloudSave.scheduleSaveToCloud === "function") {
      window.CloudSave.scheduleSaveToCloud(sd);
    }
    schedulePublicProfileSync();
  }

  function claimReward(achId) {
    const sd = getSave();
    const a = ensureAchievementState(sd);
    const ach = ACH_BY_ID[achId];
    if (!sd || !a || !ach || !a.unlocked[achId] || a.claimed[achId]) return false;

    const rw = ach.reward || {};
    if (rw.rubies) {
      sd.rubies = Number(sd.rubies || 0) + Number(rw.rubies);
    }
    if (rw.items && typeof rw.items === "object") {
      if (!sd.inventory) sd.inventory = { consumables: {}, weapons: [], armor: [], relics: [] };
      if (!sd.inventory.consumables || Array.isArray(sd.inventory.consumables)) sd.inventory.consumables = {};
      Object.entries(rw.items).forEach(([iid, qty]) => {
        // Achievement rewards allow overflowing the normal shop stack cap so nothing is ever lost!
        sd.inventory.consumables[iid] = Number(sd.inventory.consumables[iid] || 0) + Number(qty || 1);
      });
    }

    if (!sd.armoryUnlocked || typeof sd.armoryUnlocked !== "object") sd.armoryUnlocked = {};
    if (!sd.inventory) sd.inventory = { consumables: {}, weapons: [], armor: [], relics: [] };

    if (rw.special === "relic_37") {
      syncMythicRewardCatalog(sd);
      if (!Array.isArray(sd.inventory.relics)) sd.inventory.relics = [];
      sd.armoryUnlocked.REL_37 = true;
      if (!sd.inventory.relics.includes("REL_37")) sd.inventory.relics.push("REL_37");
    }

    // Auto-equip first earned special badge/title if still wearing default
    if (rw.badge && (!a.profile.equippedBadge || a.profile.equippedBadge === "🏆")) {
      a.profile.equippedBadge = rw.badge;
    }
    if (rw.title && (!a.profile.equippedTitle || a.profile.equippedTitle === "Astral Traveler")) {
      a.profile.equippedTitle = rw.title;
    }

    a.claimed[achId] = true;
    playAchievementFanfare(ach.tier === "platinum" ? "platinum" : "intermediate");

    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    else persistAchievementSaveQuietly();
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();

    updateHudNotificationDots();
    evaluateAll({ silent: false });
    return true;
  }

  function claimAllRewards() {
    const sd = getSave();
    const a = ensureAchievementState(sd);
    if (!sd || !a) return 0;
    let count = 0;
    ACHIEVEMENTS.forEach(ach => {
      if (a.unlocked[ach.id] && !a.claimed[ach.id]) {
        if (claimReward(ach.id)) count++;
      }
    });
    return count;
  }

  function getUnclaimedCount(sd = getSave()) {
    const a = ensureAchievementState(sd);
    if (!a) return 0;
    return Object.keys(a.unlocked).filter(id => ACH_BY_ID[id] && !a.claimed[id]).length;
  }

  // ==================== GAMEPLAY EVENT HOOKS (FOR PART 2 WIRING) ====================
  function incrementStat(statKey, delta = 1, evalAfter = true) {
    const sd = getSave();
    const a = ensureAchievementState(sd);
    if (!sd || !a || !statKey) return;
    a.stats[statKey] = Number(a.stats[statKey] || 0) + Number(delta || 1);
    if (evalAfter) evaluateAll();
  }

  function recordBoardRoll(face, isNatural = true) {
    const sd = getSave();
    const a = ensureAchievementState(sd);
    if (!sd || !a) return;
    const val = Number(face || 0);
    if (!isNatural) {
      // Anti-cheese rule: Loaded 1d6 resets natural consecutive roll streak
      a.currentDiceStreak = 0;
      a.lastDiceFace = 0;
      incrementStat("boardUtilsUsed", 1, true);
      return;
    }
    if (val === 6) {
      a.stats.rolledNaturalSix = 1;
    }
    if (val >= 1 && val <= 6) {
      if (a.lastDiceFace === val) {
        a.currentDiceStreak = Number(a.currentDiceStreak || 1) + 1;
      } else {
        a.lastDiceFace = val;
        a.currentDiceStreak = 1;
      }
      a.stats.bestDiceStreak = Math.max(Number(a.stats.bestDiceStreak || 0), a.currentDiceStreak);
    }
    evaluateAll();
  }

  function recordCombatEvent(kind, payload = {}) {
    const sd = getSave();
    const a = ensureAchievementState(sd);
    if (!sd || !a) return;

    switch (kind) {
      case "NAT20":
        a.stats.combatNat20s = Number(a.stats.combatNat20s || 0) + 1;
        break;
      case "NAT1":
        a.stats.combatNat1s = Number(a.stats.combatNat1s || 0) + 1;
        break;
      case "PRIMER_COMBO":
        a.stats.primerCombos = Number(a.stats.primerCombos || 0) + 1;
        break;
      case "SUPER_EFFECTIVE":
        a.stats.superEffectiveHits = Number(a.stats.superEffectiveHits || 0) + 1;
        break;
      case "ACCURATE_ATTACK":
        a.stats.accurateAttacks = Number(a.stats.accurateAttacks || 0) + 1;
        break;
      case "DEFEND":
        a.stats.defendsUsed = Number(a.stats.defendsUsed || 0) + 1;
        break;
      case "BATTLE_ITEM":
        a.stats.battleItemsUsed = Number(a.stats.battleItemsUsed || 0) + 1;
        break;
      case "REVIVE":
        a.stats.alliesRevived = Number(a.stats.alliesRevived || 0) + 1;
        break;
      case "LIMIT_BREAK": {
        const tier = Number(payload.tier || 1);
        if (tier === 1) a.stats.limitT1Used = Number(a.stats.limitT1Used || 0) + 1;
        if (tier === 2) a.stats.limitT2Used = Number(a.stats.limitT2Used || 0) + 1;
        if (tier === 3) a.stats.limitT3Used = Number(a.stats.limitT3Used || 0) + 1;
        if (payload.fourHeroesHyperInSameBattle) {
          a.stats.fourHyperLimitsOneBattle = 1;
        }
        break;
      }
      case "CHEAT_DEATH":
        a.stats.cheatDeaths = Number(a.stats.cheatDeaths || 0) + 1;
        break;
      case "STUN_DR":
        a.stats.stunDrTriggered = Number(a.stats.stunDrTriggered || 0) + 1;
        break;
      case "MALAKOR_P2":
        a.stats.malakorP2Reached = 1;
        break;
      case "HERO_KO":
        a.ironmanRunValid = false;
        break;
      case "FLEE":
        a.ironmanRunValid = false;
        break;
      case "PARTY_WIPE":
        a.ironmanRunValid = false;
        a.gauntletSbSet = {};
        break;
      case "INSPECT_CODEX":
        a.stats.codexInspected = 1;
        break;
      default:
        break;
    }
    evaluateAll();
  }

  function isPartyPuristEquipped(sd) {
    const party = (sd && Array.isArray(sd.party)) ? sd.party : [];
    if (party.length < 4) return false;
    return party.every(h => {
      const wid = String(h.weaponId || `WPN_${String(h.id || "").toUpperCase()}_T00`).trim().toUpperCase();
      const isT00 = wid.endsWith("_T00");
      const rels = Array.isArray(h.relics) ? h.relics.filter(Boolean) : [];
      return isT00 && rels.length === 0;
    });
  }

  function recordBattleVictory(summary = {}) {
    const sd = getSave();
    const a = ensureAchievementState(sd);
    if (!sd || !a) return;

    const encType = String(summary.encounterType || "BATTLE").toUpperCase();
    const bIdx = Number(summary.boardIndex || sd.boardIndex || 1);
    const enemyCount = Number(summary.enemyCount || 1);
    const rounds = Number(summary.rounds || 1);
    const anyHeroKod = Boolean(summary.anyHeroKod);
    const diffId = String(sd.difficultyId || "diff_standard").toLowerCase();

    a.stats.battlesWon = Number(a.stats.battlesWon || 0) + 1;
    if (enemyCount >= 3) {
      a.stats.threeMobWins = Number(a.stats.threeMobWins || 0) + 1;
      if (rounds <= 1) a.stats.round1ThreeMobWins = Number(a.stats.round1ThreeMobWins || 0) + 1;
    }
    if (encType === "ELITE" || encType === "MINIBOSS") {
      a.stats.elitesSlain = Number(a.stats.elitesSlain || 0) + 1;
    }
    if (encType === "MIMIC") {
      a.stats.mimicsSlain = Number(a.stats.mimicsSlain || 0) + 1;
    }

    // Check Beefstew Grazing (#56): Beefstew alive at full HP with shieldHp > 0 (checked pre-clear or via summary.beefstewFullWithShield)
    if (summary.beefstewFullWithShield) {
      a.stats.beefstewGrazingWins = Number(a.stats.beefstewGrazingWins || 0) + 1;
    }

    if (encType === "BOSS") {
      if (bIdx === 1) a.stats.bossB1 = 1;
      if (bIdx === 2) a.stats.bossB2 = 1;
      if (bIdx === 3) a.stats.bossB3 = 1;
      if (bIdx === 4) a.stats.bossB4 = 1;
      if (!anyHeroKod) a.stats.deathlessBossWins = Number(a.stats.deathlessBossWins || 0) + 1;

      if (bIdx === 5) {
        a.stats.malakorP2Reached = 1;
        if (!anyHeroKod) a.stats.deathlessMalakorWins = Number(a.stats.deathlessMalakorWins || 0) + 1;
        if (diffId === "diff_veteran" || diffId === "diff_ascendant") {
          a.stats.veteranClears = Number(a.stats.veteranClears || 0) + 1;
          if (a.ironmanRunValid && !anyHeroKod) {
            a.stats.deathlessCampaignClears = Number(a.stats.deathlessCampaignClears || 0) + 1;
          }
        }
        if (diffId === "diff_ascendant") {
          a.stats.ascendantClears = Number(a.stats.ascendantClears || 0) + 1;
        }
        if (isPartyPuristEquipped(sd)) {
          a.stats.puristSovereignWins = Number(a.stats.puristSovereignWins || 0) + 1;
        }
        if (rounds <= 3) {
          a.stats.threeRoundSovereignWins = Number(a.stats.threeRoundSovereignWins || 0) + 1;
        }
      }
    }

    if (encType === "SUPERBOSS") {
      const sbId = String(summary.superbossId || "").toLowerCase();
      if (!anyHeroKod) {
        a.stats.flawlessSuperbossWins = Number(a.stats.flawlessSuperbossWins || 0) + 1;
      }
      if (diffId === "diff_ascendant" && sbId) {
        a.ascendantSbDefeated[sbId] = true;
      }
      if (isPartyPuristEquipped(sd)) {
        a.stats.puristSovereignWins = Number(a.stats.puristSovereignWins || 0) + 1;
      }
      if (rounds <= 3 && (sbId === "sb_04_primordial_zero" || sbId.includes("primordial"))) {
        a.stats.threeRoundSovereignWins = Number(a.stats.threeRoundSovereignWins || 0) + 1;
      }
      if (sbId) {
        a.gauntletSbSet[sbId] = true;
        const streakCnt = ["sb_01_ignis_prime", "sb_02_avaros", "sb_03_chronos_null", "sb_04_primordial_zero"]
          .filter(k => Boolean(a.gauntletSbSet[k])).length;
        a.stats.bestGauntletRiftStreak = Math.max(Number(a.stats.bestGauntletRiftStreak || 0), streakCnt);
      }
    }

    evaluateAll();
  }

  function recordCampfireRest() {
    const sd = getSave();
    const a = ensureAchievementState(sd);
    if (!sd || !a) return;
    a.stats.campfiresRested = Number(a.stats.campfiresRested || 0) + 1;
    // Resting resets the 4-Superboss unbroken Astral Eclipse Gauntlet (#105)
    a.gauntletSbSet = {};
    evaluateAll();
  }

  function recordEventCard(card, d20Roll = null) {
    const sd = getSave();
    const a = ensureAchievementState(sd);
    if (!sd || !a) return;
    a.stats.eventsResolved = Number(a.stats.eventsResolved || 0) + 1;
    const cid = String((card && card.card_id) || "").toUpperCase();
    const deck = String((card && (card.deck_type || card.category)) || "").toLowerCase();
    if (cid.startsWith("BLESS_") || deck.includes("bless")) a.stats.blessingsDrawn = Number(a.stats.blessingsDrawn || 0) + 1;
    else if (cid.startsWith("HAZ_") || deck.includes("haz")) a.stats.hazardsSurvived = Number(a.stats.hazardsSurvived || 0) + 1;
    else if (cid.startsWith("WILD_") || deck.includes("wild")) a.stats.wildcardsDrawn = Number(a.stats.wildcardsDrawn || 0) + 1;

    if (Number(d20Roll) === 20) a.stats.eventNat20s = Number(a.stats.eventNat20s || 0) + 1;
    if (Number(d20Roll) === 1) a.stats.eventNat1s = Number(a.stats.eventNat1s || 0) + 1;
    evaluateAll();
  }

  function recordNewCampaignStart(isNgPlus = false) {
    const sd = getSave();
    const a = ensureAchievementState(sd);
    if (!sd || !a) return;
    a.ironmanRunValid = true;
    a.currentDiceStreak = 0;
    a.lastDiceFace = 0;
    if (isNgPlus || Number(sd.clearCount || 0) > 0) {
      a.stats.ngPlusStarted = 1;
    }
    evaluateAll();
  }

  // ==================== MYTHIC PERK HELPERS (TOGGLEABLE IN TROPHY HALL) ====================
  function isPerkActive(perkKey, sd = getSave()) {
    const a = ensureAchievementState(sd);
    if (!a) return false;
    const perkAchMap = {
      overtemper_plus7: "ach_102",
      astral_overclock: "ach_104",
      barnaby_50_off: "ach_105"
    };
    const reqAch = perkAchMap[perkKey];
    if (!reqAch || !a.claimed[reqAch]) return false;
    return a.perksEnabled[perkKey] !== false;
  }

  function getMaxTemperCap(sd = getSave()) {
    return isPerkActive("overtemper_plus7", sd) ? 7 : 5;
  }

  function getStartingLbBonus(sd = getSave()) {
    return isPerkActive("astral_overclock", sd) ? 100 : 0;
  }

  function isTurbo4xUnlocked(sd = getSave()) {
    return isPerkActive("astral_overclock", sd);
  }

  function getBarnabyDiscountMult(sd = getSave()) {
    return isPerkActive("barnaby_50_off", sd) ? 0.50 : 1.0;
  }

  // ==================== SUPABASE PUBLIC LEADERBOARD & PLAYER DOSSIER SYNC ====================
  let publicSbClient = null;
  let profileSyncTimer = null;
  let leaderboardRowsCache = [];
  let inspectedProfile = null;

  function getSupabaseClient() {
    if (window.CloudSave && typeof window.CloudSave.getClient === "function") {
      const shared = window.CloudSave.getClient();
      if (shared) return shared;
    }
    if (publicSbClient) return publicSbClient;
    if (window.supabase && typeof window.supabase.createClient === "function") {
      publicSbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return publicSbClient;
  }

  function getLoggedInUser() {
    if (window.CloudSave && typeof window.CloudSave.getUser === "function") {
      return window.CloudSave.getUser();
    }
    return null;
  }

  function sanitizeCallsign(raw, fallbackEmail = "") {
    let clean = String(raw || "").replace(/[^\w\s\-★✦]/g, "").trim().slice(0, 18);
    if (!clean && fallbackEmail) {
      clean = String(fallbackEmail).split("@")[0].replace(/[^\w\-]/g, "").slice(0, 16);
    }
    return clean || "Astral Traveler";
  }

  function getUnlockedBadgesAndTitles(sd = getSave()) {
    const a = ensureAchievementState(sd);
    const badges = [{ icon: "🏆", label: "Default Trophy" }];
    const titles = ["Astral Traveler"];
    if (!a) return { badges, titles };

    ACHIEVEMENTS.forEach(ach => {
      if (!a.unlocked[ach.id]) return;
      const rw = ach.reward || {};
      if (rw.badge && !badges.some(b => b.icon === rw.badge)) {
        badges.push({ icon: rw.badge, label: rw.badgeName || ach.name });
      }
      if (rw.title && !titles.includes(rw.title)) {
        titles.push(rw.title);
      }
    });
    return { badges, titles };
  }


  const FRAME_CATALOG = [
    { id: "default",       label: "Standard Slate",            img: "",                                        ach: null,      passive: { label: "+1% Meal Buff Potency (Starter)", stats: { cookBuffPotencyPct: 1 } } },
    { id: "wildwood",      label: "Wildwood",                  img: "assets/ui/frames/frame_wildwood.png",     ach: "ach_002", passive: { label: "+10% Cooking Target Zone Width", stats: { cookZoneBonusPct: 10 } } },
    { id: "frost",         label: "Frostglass",                img: "assets/ui/frames/frame_frost.png",        ach: "ach_041", passive: { label: "-10% Cooking Bar Needle Speed", stats: { cookSlowBarPct: 10 } } },
    { id: "caldera",       label: "Caldera Ember",             img: "assets/ui/frames/frame_caldera.png",      ach: "ach_042", passive: { label: "+10% Chance to Refund 1 Ingredient", stats: { cookRefundPct: 10 } } },
    { id: "storm",         label: "Stormfeather",              img: "assets/ui/frames/frame_storm.png",        ach: "ach_043", passive: { label: "+10% Chance to Upgrade Dish by +1★", stats: { cookStarUpgradePct: 10 } } },
    { id: "void",          label: "Voidbreaker",               img: "assets/ui/frames/frame_void.png",         ach: "ach_045", passive: { label: "10% Chance Meal Buff Persists After Fight", stats: { cookBuffPersistPct: 10 } } },
    { id: "whimsy_cute",   label: "Whimsy Cute",               img: "assets/ui/frames/frame_whimsy_cute.png",  ach: "ach_056", passive: { label: "+15% Chance to Refund 1 Ingredient", stats: { cookRefundPct: 15 } } },
    { id: "mimic",         label: "Mimic Maw",                 img: "assets/ui/frames/frame_mimic.png",        ach: "ach_060", passive: { label: "15% Chance for +1 Bonus Random Ingredient", stats: { cookBonusIngPct: 15 } } },
    { id: "neon_protocol", label: "Neon Protocol",             img: "assets/ui/frames/frame_neon_protocol.png",ach: "ach_084", passive: { label: "15% Pantry & Recipe Discount at Barnaby's", stats: { pantryDiscountPct: 15 } } },
    { id: "gilded",        label: "Gilded Hoard",              img: "assets/ui/frames/frame_gilded.png",       ach: "ach_088", passive: { label: "20% Chance to Refund All 3 on 3★ Cook", stats: { cookRefundAll3StarPct: 20 } } },
    { id: "solar",         label: "Solar Seraph",              img: "assets/ui/frames/frame_solar.png",        ach: "ach_091", passive: { label: "+12% Meal Buff Potency on 3★ Dishes", stats: { cook3StarPotencyPct: 12 } } },
    { id: "chrono",        label: "Singularity Chronometer",   img: "assets/ui/frames/frame_chrono.png",       ach: "ach_093", passive: { label: "-15% Needle Speed on Seasoning (3rd) Bar", stats: { cookSlowBar3Pct: 15 } } },
    { id: "sovereign",     label: "Sovereign Crest",           img: "assets/ui/frames/frame_sovereign.png",    ach: "ach_095", passive: { label: "+1 Extra Fight Duration on 3★ Meals", stats: { cook3StarExtraFight: 1 } } },
    { id: "gold",          label: "Gold Nameplate (#105)",     img: "assets/ui/frames/frame_gold.png",         ach: "ach_105", passive: { label: "+20% Cooking Target Zone Width", stats: { cookZoneBonusPct: 20 } } },
    { id: "platinum",      label: "Prismatic Platinum (#106)", img: "assets/ui/frames/frame_platinum.png",     ach: "ach_106", passive: { label: "+20% Meal Buff Potency (All Star Ratings)", stats: { cookBuffPotencyPct: 20 } } }
  ];

  function getFramePassive(frameId) {
    const f = FRAME_CATALOG.find(x => x.id === frameId) || FRAME_CATALOG[0];
    return f.passive;
  }

  function getFrameMeta(frameId) {
    return FRAME_CATALOG.find(x => x.id === frameId) || FRAME_CATALOG[0];
  }

  const FRAME_VISUAL_THEMES = {
    default: {
      border: "#475569",
      bg: "radial-gradient(circle at 18% 25%,rgba(56,189,248,0.14),transparent 58%),linear-gradient(135deg,#0f172a 0%,#1e293b 55%,#0b1120 100%)",
      glow: "inset 0 0 16px rgba(15,23,42,0.85)",
      avatarBorder: "#fbbf24"
    },
    wildwood: {
      border: "#4ade80",
      bg: "radial-gradient(circle at 16% 22%,rgba(163,230,53,0.26),transparent 48%),radial-gradient(circle at 84% 78%,rgba(16,185,129,0.28),transparent 52%),repeating-linear-gradient(125deg,rgba(255,255,255,0.03) 0 2px,transparent 2px 11px),linear-gradient(135deg,#07281c 0%,#0f3d28 48%,#1d2a16 100%)",
      glow: "inset 0 0 18px rgba(74,222,128,0.28)",
      avatarBorder: "#86efac"
    },
    frost: {
      border: "#38bdf8",
      bg: "radial-gradient(circle at 22% 18%,rgba(224,242,254,0.34),transparent 44%),radial-gradient(circle at 82% 80%,rgba(56,189,248,0.30),transparent 52%),repeating-linear-gradient(135deg,rgba(186,230,253,0.09) 0 2px,transparent 2px 14px),linear-gradient(135deg,#07263d 0%,#0c4a6e 50%,#081c30 100%)",
      glow: "inset 0 0 20px rgba(125,211,252,0.32)",
      avatarBorder: "#7dd3fc"
    },
    caldera: {
      border: "#fb923c",
      bg: "radial-gradient(circle at 50% 105%,rgba(251,146,60,0.46),transparent 58%),radial-gradient(circle at 15% 20%,rgba(239,68,68,0.28),transparent 46%),repeating-linear-gradient(-45deg,rgba(251,146,60,0.06) 0 2px,transparent 2px 12px),linear-gradient(145deg,#1c0b07 0%,#47150a 52%,#260c07 100%)",
      glow: "inset 0 0 22px rgba(249,115,22,0.36)",
      avatarBorder: "#fdba74"
    },
    storm: {
      border: "#a78bfa",
      bg: "radial-gradient(circle at 78% 18%,rgba(250,204,21,0.24),transparent 42%),radial-gradient(circle at 20% 78%,rgba(56,189,248,0.26),transparent 52%),repeating-linear-gradient(115deg,rgba(196,181,253,0.07) 0 1.5px,transparent 1.5px 13px),linear-gradient(135deg,#13163b 0%,#262366 52%,#0f172a 100%)",
      glow: "inset 0 0 20px rgba(167,139,250,0.34)",
      avatarBorder: "#c4b5fd"
    },
    void: {
      border: "#c084fc",
      bg: "radial-gradient(circle at 50% 50%,rgba(168,85,247,0.34),transparent 62%),radial-gradient(circle at 14% 25%,rgba(232,121,249,0.24),transparent 40%),linear-gradient(135deg,#070312 0%,#260947 50%,#090414 100%)",
      glow: "inset 0 0 24px rgba(192,132,252,0.38)",
      avatarBorder: "#e879f9"
    },
    whimsy_cute: {
      border: "#f472b6",
      bg: "radial-gradient(circle at 20% 24%,rgba(244,114,182,0.36),transparent 48%),radial-gradient(circle at 82% 76%,rgba(167,139,250,0.34),transparent 50%),radial-gradient(circle at 54% 30%,rgba(253,224,71,0.18),transparent 36%),linear-gradient(135deg,#3b1035 0%,#301b52 54%,#26102c 100%)",
      glow: "inset 0 0 20px rgba(244,114,182,0.34)",
      avatarBorder: "#fbcfe8"
    },
    mimic: {
      border: "#f59e0b",
      bg: "radial-gradient(circle at 50% 50%,rgba(185,28,28,0.36),transparent 60%),repeating-linear-gradient(90deg,rgba(251,191,36,0.06) 0 3px,transparent 3px 16px),linear-gradient(145deg,#2b090c 0%,#4c1118 48%,#2d1606 100%)",
      glow: "inset 0 0 20px rgba(245,158,11,0.32)",
      avatarBorder: "#fde047"
    },
    neon_protocol: {
      border: "#22d3ee",
      bg: "repeating-linear-gradient(0deg,rgba(34,211,238,0.10) 0 1px,transparent 1px 10px),repeating-linear-gradient(90deg,rgba(232,121,249,0.09) 0 1px,transparent 1px 14px),radial-gradient(circle at 82% 50%,rgba(217,70,239,0.32),transparent 55%),linear-gradient(135deg,#041d29 0%,#130f33 52%,#2e0736 100%)",
      glow: "inset 0 0 22px rgba(34,211,238,0.40)",
      avatarBorder: "#e879f9"
    },
    gilded: {
      border: "#fbbf24",
      bg: "radial-gradient(circle at 22% 30%,rgba(251,191,36,0.30),transparent 50%),radial-gradient(circle at 82% 72%,rgba(16,185,129,0.18),transparent 46%),radial-gradient(circle at 55% 85%,rgba(220,38,38,0.22),transparent 50%),linear-gradient(135deg,#2d1206 0%,#4a1d08 48%,#1f0d14 100%)",
      glow: "inset 0 0 22px rgba(251,191,36,0.38)",
      avatarBorder: "#fef08a"
    },
    solar: {
      border: "#fde047",
      bg: "radial-gradient(circle at 50% 15%,rgba(254,240,138,0.38),transparent 54%),repeating-conic-gradient(from 0deg at 50% 0%,rgba(251,191,36,0.07) 0deg 10deg,transparent 10deg 20deg),linear-gradient(145deg,#47100c 0%,#78290f 52%,#38120a 100%)",
      glow: "inset 0 0 22px rgba(253,224,71,0.42)",
      avatarBorder: "#fef08a"
    },
    chrono: {
      border: "#67e8f9",
      bg: "radial-gradient(circle at 50% 50%,rgba(103,232,249,0.22),transparent 58%),repeating-radial-gradient(circle at 50% 50%,rgba(251,191,36,0.09) 0 1px,transparent 1px 16px),linear-gradient(135deg,#07162e 0%,#0f294a 52%,#1c1632 100%)",
      glow: "inset 0 0 22px rgba(103,232,249,0.36)",
      avatarBorder: "#a5f3fc"
    },
    sovereign: {
      border: "#e879f9",
      bg: "radial-gradient(circle at 20% 25%,rgba(250,204,21,0.26),transparent 48%),radial-gradient(circle at 82% 75%,rgba(217,70,239,0.30),transparent 52%),repeating-linear-gradient(45deg,rgba(253,224,71,0.05) 0 2px,transparent 2px 12px),linear-gradient(135deg,#240a3d 0%,#3d1054 50%,#2e1909 100%)",
      glow: "inset 0 0 22px rgba(232,121,249,0.38)",
      avatarBorder: "#fde047"
    },
    gold: {
      border: "#fde047",
      bg: "radial-gradient(circle at 30% 25%,rgba(254,249,195,0.34),transparent 48%),repeating-linear-gradient(115deg,rgba(253,224,71,0.08) 0 2px,transparent 2px 10px),linear-gradient(135deg,#3b1d04 0%,#693608 48%,#291403 100%)",
      glow: "inset 0 0 24px rgba(250,204,21,0.48)",
      avatarBorder: "#fffbeb"
    },
    platinum: {
      border: "#a5f3fc",
      bg: "radial-gradient(circle at 18% 25%,rgba(165,243,252,0.36),transparent 46%),radial-gradient(circle at 82% 72%,rgba(240,171,252,0.34),transparent 48%),repeating-linear-gradient(125deg,rgba(255,255,255,0.07) 0 2px,transparent 2px 12px),linear-gradient(135deg,#09253a 0%,#2d124d 50%,#0c2e3d 100%)",
      glow: "inset 0 0 26px rgba(165,243,252,0.52)",
      avatarBorder: "#f5d0fe"
    }
  };

  function resolveRowFrameId(row) {
    if (!row) return "default";
    const direct = row.equipped_frame || (row.metrics && row.metrics.equipped_frame) || "";
    if (direct && FRAME_VISUAL_THEMES[direct]) return direct;
    if (row.has_platinum_seal) return "platinum";
    if (row.has_gold_nameplate) return "gold";
    return "default";
  }

  function getFrameCardStyle(frameId) {
    const t = FRAME_VISUAL_THEMES[frameId] || FRAME_VISUAL_THEMES.default;
    if (frameId && frameId !== "default") {
      return "border-color:transparent;background:transparent;";
    }
    return `border-color:${t.border};background:${t.bg};${t.glow !== "none" ? `box-shadow:${t.glow};` : ""}`;
  }

  function getFrameBackdropInlineStyle(frameId) {
    const t = FRAME_VISUAL_THEMES[frameId] || FRAME_VISUAL_THEMES.default;
    return `background:${t.bg};${t.glow && t.glow !== "none" ? `box-shadow:${t.glow};` : ""}`;
  }

  function renderFrameInnerBackdropHtml(frameId) {
    if (!frameId || frameId === "default") return "";
    return `<div class="ach-frame-inner-bg frame-bg-${escapeHtml(frameId)}" style="${getFrameBackdropInlineStyle(frameId)}"></div>`;
  }

  function renderFramedAvatarHtml(badgeKey, frameId, boxPx = 46, iconPx = 32) {
    const meta = getFrameMeta(frameId);
    const t = FRAME_VISUAL_THEMES[frameId] || FRAME_VISUAL_THEMES.default;
    const frameOverlay = meta && meta.img
      ? `<img src="${meta.img}" alt="" class="ach-avatar-frame-overlay" onerror="this.style.display='none';" />`
      : "";
    return `<div class="ach-framed-avatar" style="width:${boxPx}px;height:${boxPx}px;border-color:${t.avatarBorder};">${renderBadgeIconHtml(badgeKey || "🏆", iconPx)}${frameOverlay}</div>`;
  }

  const _trimmedFrameCache = {};
  function applyFrameSafePadding(imgEl, padInfo) {
    if (!imgEl || !padInfo) return;
    const host = imgEl.parentElement;
    if (!host || (!host.classList.contains("ach-player-banner-card") && !host.classList.contains("lb-row"))) return;
    const isLb = host.classList.contains("lb-row");
    const contentH = isLb ? 60 : 62;
    const openFrac = Math.max(0.42, 1 - padInfo.topRatio - padInfo.botRatio);
    const targetH = Math.ceil((contentH + 20) / openFrac);
    const pt = Math.max(isLb ? 30 : 32, Math.ceil(targetH * padInfo.topRatio) + 7);
    const pb = Math.max(isLb ? 30 : 32, Math.ceil(targetH * padInfo.botRatio) + 7);
    const plPct = Math.max(11.5, Math.round((padInfo.leftRatio + 0.042) * 1000) / 10);
    const prPct = Math.max(11.5, Math.round((padInfo.rightRatio + 0.042) * 1000) / 10);
    host.style.minHeight = `${Math.max(isLb ? 128 : 132, pt + pb + contentH)}px`;
    host.style.padding = `${pt}px ${prPct}% ${pb}px ${plPct}%`;
  }

  window._autoTrimFrameImg = function (imgEl) {
    if (!imgEl || imgEl.dataset.trimmed === "1") return;
    const srcKey = imgEl.currentSrc || imgEl.src;
    if (!srcKey || srcKey.startsWith("data:")) { imgEl.dataset.trimmed = "1"; return; }
    if (_trimmedFrameCache[srcKey]) {
      const cached = _trimmedFrameCache[srcKey];
      imgEl.dataset.trimmed = "1";
      if (imgEl.src !== cached.url) imgEl.src = cached.url;
      applyFrameSafePadding(imgEl, cached);
      return;
    }
    try {
      const w = imgEl.naturalWidth, h = imgEl.naturalHeight;
      if (!w || !h) return;
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d");
      ctx.drawImage(imgEl, 0, 0);
      const d = ctx.getImageData(0, 0, w, h).data;

      const corners = [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1], [Math.min(4, w - 1), Math.min(4, h - 1)]];
      let cr = 0, cg = 0, cb = 0, ca = 0;
      corners.forEach(([cx, cy]) => {
        const ci = (cy * w + cx) * 4;
        cr += d[ci]; cg += d[ci + 1]; cb += d[ci + 2]; ca += d[ci + 3];
      });
      cr /= corners.length; cg /= corners.length; cb /= corners.length; ca /= corners.length;
      const cornerIsBg = ca > 160 && ((Math.max(cr, cg, cb) <= 68) || (Math.min(cr, cg, cb) >= 220));

      const isBgPx = (x, y) => {
        const i = (y * w + x) * 4;
        const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
        if (a < 42) return true;
        if (r <= 38 && g <= 42 && b <= 58) return true;
        if (r >= 235 && g >= 235 && b >= 230 && (Math.max(r, g, b) - Math.min(r, g, b)) <= 16) return true;
        if (cornerIsBg && (Math.abs(r - cr) + Math.abs(g - cg) + Math.abs(b - cb)) <= 45) return true;
        return false;
      };

      // Allow up to 28% vertical crop (fixes Frostglass letterbox squish) & evaluate top/bottom over central 80% span
      // so stray corner spurs on the outermost 10% (like Caldera Ember's end protrusions) get cleanly sliced off!
      const maxCropX = Math.floor(w * 0.22), maxCropY = Math.floor(h * 0.28);
      const spanX0 = Math.floor(w * 0.10), spanX1 = Math.max(spanX0 + 1, Math.ceil(w * 0.90));
      const rowIsMargin = (y) => {
        let bg = 0, tot = 0, step = Math.max(1, Math.floor((spanX1 - spanX0) / 85));
        for (let x = spanX0; x < spanX1; x += step) { tot++; if (isBgPx(x, y)) bg++; }
        return (bg / Math.max(1, tot)) >= 0.86;
      };
      const colIsMargin = (x, y0, y1) => {
        let bg = 0, tot = 0, step = Math.max(1, Math.floor((y1 - y0 + 1) / 85));
        for (let y = y0; y <= y1; y += step) { tot++; if (isBgPx(x, y)) bg++; }
        return (bg / Math.max(1, tot)) >= 0.86;
      };

      let top = 0; while (top < maxCropY && rowIsMargin(top)) top++;
      let bottom = h - 1; while (h - 1 - bottom < maxCropY && bottom > top && rowIsMargin(bottom)) bottom--;
      let left = 0; while (left < maxCropX && colIsMargin(left, top, bottom)) left++;
      let right = w - 1; while (w - 1 - right < maxCropX && right > left && colIsMargin(right, top, bottom)) right--;

      const tw = Math.max(1, right - left + 1), th = Math.max(1, bottom - top + 1);

      const midX0 = left + Math.floor(tw * 0.30), midX1 = left + Math.floor(tw * 0.70);
      const midY0 = top + Math.floor(th * 0.32), midY1 = top + Math.floor(th * 0.68);
      const centerRowClear = (y) => {
        let bg = 0, tot = 0, step = Math.max(1, Math.floor((midX1 - midX0) / 40));
        for (let x = midX0; x <= midX1; x += step) { tot++; if (isBgPx(x, y)) bg++; }
        return (bg / Math.max(1, tot)) >= 0.70;
      };
      const centerColClear = (x) => {
        let bg = 0, tot = 0, step = Math.max(1, Math.floor((midY1 - midY0) / 30));
        for (let y = midY0; y <= midY1; y += step) { tot++; if (isBgPx(x, y)) bg++; }
        return (bg / Math.max(1, tot)) >= 0.70;
      };

      let innerTop = top + Math.floor(th * 0.5);
      while (innerTop > top && centerRowClear(innerTop - 1)) innerTop--;
      let innerBot = top + Math.floor(th * 0.5);
      while (innerBot < bottom && centerRowClear(innerBot + 1)) innerBot++;
      let innerLeft = left + Math.floor(tw * 0.5);
      while (innerLeft > left && centerColClear(innerLeft - 1)) innerLeft--;
      let innerRight = left + Math.floor(tw * 0.5);
      while (innerRight < right && centerColClear(innerRight + 1)) innerRight++;

      const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      const topRatio = clamp((innerTop - top) / th, 0.16, 0.29);
      const botRatio = clamp((bottom - innerBot) / th, 0.15, 0.28);
      const leftRatio = clamp((innerLeft - left) / tw, 0.06, 0.14);
      const rightRatio = clamp((right - innerRight) / tw, 0.06, 0.14);

      const out = document.createElement("canvas");
      out.width = tw; out.height = th;
      out.getContext("2d").drawImage(c, left, top, tw, th, 0, 0, tw, th);
      const url = (tw < w - 1 || th < h - 1) ? out.toDataURL("image/png") : srcKey;
      const entry = { url, topRatio, botRatio, leftRatio, rightRatio };
      _trimmedFrameCache[srcKey] = entry;
      imgEl.dataset.trimmed = "1";
      if (url !== srcKey) imgEl.src = url;
      applyFrameSafePadding(imgEl, entry);
    } catch (_) {
      imgEl.dataset.trimmed = "1";
    }
  };

  const _trimmedBgCache = {};
  let _bgSliceResizeObs = null;

  function ensureBgSliceResizeObserver() {
    if (_bgSliceResizeObs || typeof ResizeObserver === "undefined") return _bgSliceResizeObs;
    _bgSliceResizeObs = new ResizeObserver((entries) => {
      entries.forEach((en) => {
        const host = en.target;
        if (host && typeof window._paintBgPanelNineSlice === "function") {
          window._paintBgPanelNineSlice(host);
        }
      });
    });
    return _bgSliceResizeObs;
  }

  // Draws the trimmed background artwork onto a 3-slice canvas inside .ach-customize-bg-card so top crystal arches
  // & bottom roots/pedestals ALWAYS render at 1:1 unstretched proportions while only the middle pillars scale!
  window._paintBgPanelNineSlice = function (host) {
    if (!host) return;
    const cvs = host.querySelector(".ach-bg-slice-canvas");
    const imgEl = host.querySelector(".ach-bg-panel-art");
    if (!cvs || !imgEl) return;
    const srcKey = imgEl.dataset.origSrc || imgEl.currentSrc || imgEl.src;
    const cached = srcKey ? _trimmedBgCache[srcKey] : null;
    const srcCanvas = cached && cached.canvas ? cached.canvas : null;
    const sw = srcCanvas ? srcCanvas.width : (imgEl.naturalWidth || 0);
    const sh = srcCanvas ? srcCanvas.height : (imgEl.naturalHeight || 0);
    const drawSource = srcCanvas || imgEl;
    if (!sw || !sh) return;

    const rect = host.getBoundingClientRect();
    const cw = Math.max(120, Math.round(rect.width || host.clientWidth || 400));
    const ch = Math.max(160, Math.round(rect.height || host.clientHeight || 480));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.round(cw * dpr);
    const ph = Math.round(ch * dpr);
    if (cvs.width !== pw || cvs.height !== ph) {
      cvs.width = pw;
      cvs.height = ph;
    }
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, pw, ph);

    // Top decorative arch = top 24% of source art; Bottom decorative base = bottom 22% of source art
    const sTopH = Math.round(sh * 0.24);
    const sBotH = Math.round(sh * 0.22);
    const sMidH = Math.max(4, sh - sTopH - sBotH);

    // Render top & bottom caps at exact 1:1 horizontal scale (clamped to max 38% each on ultra-short dossier boxes)
    const naturalScale = pw / sw;
    const maxCapPx = Math.floor(ph * 0.38);
    const dTopH = Math.min(maxCapPx, Math.round(sTopH * naturalScale));
    const dBotH = Math.min(maxCapPx, Math.round(sBotH * naturalScale));
    const dMidH = Math.max(2, ph - dTopH - dBotH);

    // 1. Top Cap (1:1 proportions — zero vertical spear-stretching!)
    ctx.drawImage(drawSource, 0, 0, sw, sTopH, 0, 0, pw, dTopH);
    // 2. Middle Side Pillars & Backdrop (seamless stretch/compress to match active tab height)
    ctx.drawImage(drawSource, 0, sTopH, sw, sMidH, 0, dTopH, pw, dMidH);
    // 3. Bottom Base / Roots / Pedestal (1:1 proportions)
    ctx.drawImage(drawSource, 0, sh - sBotH, sw, sBotH, 0, ph - dBotH, pw, dBotH);

    cvs.style.opacity = "1";
    imgEl.style.opacity = "0";
  };

  window._autoTrimBgImg = function (imgEl) {
    if (!imgEl || imgEl.dataset.bgTrimmed === "1") return;
    const srcKey = imgEl.currentSrc || imgEl.src;
    if (!srcKey || srcKey.startsWith("data:")) { imgEl.dataset.bgTrimmed = "1"; return; }
    imgEl.dataset.origSrc = srcKey;
    const isPanelArt = imgEl.classList.contains("ach-bg-panel-art");
    const attachPanelSlice = () => {
      if (!isPanelArt) return;
      const host = imgEl.closest(".ach-customize-bg-card");
      if (host) {
        const obs = ensureBgSliceResizeObserver();
        if (obs) obs.observe(host);
        window._paintBgPanelNineSlice(host);
        requestAnimationFrame(() => window._paintBgPanelNineSlice(host));
      }
    };
    if (_trimmedBgCache[srcKey]) {
      imgEl.dataset.bgTrimmed = "1";
      if (!isPanelArt && imgEl.src !== _trimmedBgCache[srcKey].url) {
        imgEl.src = _trimmedBgCache[srcKey].url;
      }
      attachPanelSlice();
      return;
    }
    try {
      const w = imgEl.naturalWidth, h = imgEl.naturalHeight;
      if (!w || !h) return;
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d");
      ctx.drawImage(imgEl, 0, 0);
      const d = ctx.getImageData(0, 0, w, h).data;

      const isMarginPx = (x, y) => {
        const i = (y * w + x) * 4;
        const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
        if (a < 40) return true;
        if (r < 42 && g < 44 && b < 58) return true;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if (r > 215 && g > 208 && b > 192 && sat < 28) return true;
        return false;
      };

      const maxCropX = Math.floor(w * 0.14);
      const maxCropY = Math.floor(h * 0.14);
      const rowIsMargin = (y) => {
        let hits = 0, total = 0;
        const step = Math.max(1, Math.floor(w / 80));
        for (let x = 0; x < w; x += step) { total++; if (isMarginPx(x, y)) hits++; }
        return (hits / Math.max(1, total)) >= 0.86;
      };
      const colIsMargin = (x, y0, y1) => {
        let hits = 0, total = 0;
        const step = Math.max(1, Math.floor((y1 - y0 + 1) / 80));
        for (let y = y0; y <= y1; y += step) { total++; if (isMarginPx(x, y)) hits++; }
        return (hits / Math.max(1, total)) >= 0.86;
      };

      let top = 0;
      while (top < maxCropY && rowIsMargin(top)) top++;
      let bottom = h - 1;
      while (h - 1 - bottom < maxCropY && bottom > top && rowIsMargin(bottom)) bottom--;
      let left = 0;
      while (left < maxCropX && colIsMargin(left, top, bottom)) left++;
      let right = w - 1;
      while (w - 1 - right < maxCropX && right > left && colIsMargin(right, top, bottom)) right--;

      imgEl.dataset.bgTrimmed = "1";
      const tw = Math.max(1, right - left + 1);
      const th = Math.max(1, bottom - top + 1);
      const out = document.createElement("canvas");
      out.width = tw; out.height = th;
      out.getContext("2d").drawImage(c, left, top, tw, th, 0, 0, tw, th);
      const url = (tw < w - 2 || th < h - 2) ? out.toDataURL("image/png") : srcKey;
      _trimmedBgCache[srcKey] = { url, canvas: out };
      if (!isPanelArt && url !== srcKey) imgEl.src = url;
      attachPanelSlice();
    } catch (_) {
      imgEl.dataset.bgTrimmed = "1";
    }
  };

  function getFrameImageCandidates(meta) {
    if (!meta || !meta.img) return [];
    const base = meta.img;
    const list = [
      base,
      base.replace(/\.png$/i, ".PNG"),
      base.replace(/\.png$/i, ".jpg"),
      base.replace(/\.png$/i, ".jpeg"),
      base.replace(/\.png$/i, ".JPG"),
      base.replace(/\.png$/i, ".webp")
    ];
    if (meta.id === "frost") {
      list.push(
        "assets/ui/frames/frame_frostglass.png",
        "assets/ui/frames/frame_frostglass.PNG",
        "assets/ui/frames/frame_frostglass.jpg",
        "assets/ui/frames/frame_frostglass.jpeg",
        "assets/ui/frames/frame_frostglass.webp"
      );
    }
    return Array.from(new Set(list.filter(Boolean)));
  }

  function renderFrameBannerOverlayHtml(frameId) {
    const meta = getFrameMeta(frameId);
    const cands = getFrameImageCandidates(meta);
    if (!cands.length) return "";
    return `<img src="${cands[0]}" alt="" class="ach-card-frame-art" onload="window._autoTrimFrameImg&&window._autoTrimFrameImg(this);" data-fallbacks="${cands.slice(1).join('|')}" onerror="var l=(this.dataset.fallbacks||'').split('|').filter(Boolean);if(l.length){this.dataset.fallbacks=l.slice(1).join('|');this.src=l[0];}else{this.style.display='none';if(this.parentElement)this.parentElement.classList.remove('has-custom-frame');}" />`;
  }

  function getUnlockedFrames(sd = getSave()) {
    const a = ensureAchievementState(sd);
    if (!a) return [FRAME_CATALOG[0]];
    return FRAME_CATALOG.filter(f => !f.ach || Boolean(a.unlocked[f.ach]));
  }

  // ==================== 15 PROFILE BACKGROUNDS (BOARD & MEAL UTILITY) ====================
  const BACKGROUND_CATALOG = [
    { id: "default",           label: "Waygate Slate",          img: "",                                                  fallbackImg: "",                             ach: null,      border: "#475569", tint: "linear-gradient(155deg,rgba(15,23,42,0.96),rgba(30,41,59,0.92))", passive: { label: "+1% Battle EXP Earned (Starter)", stats: { battleExpPct: 1 } } },
    { id: "verdant_trail",     label: "Verdant Trail",          img: "assets/ui/backgrounds/bg_verdant_trail.png",        fallbackImg: "assets/boards/bg_board_01.png",ach: "ach_001", border: "#4ade80", tint: "linear-gradient(160deg,rgba(6,78,59,0.82),rgba(15,23,42,0.94))", passive: { label: "+1 Tile Step EXP (6 → 7 XP/tile)", stats: { tileStepXpFlat: 1 } } },
    { id: "campfire",          label: "Campfire Sanctuary",     img: "assets/ui/backgrounds/bg_campfire.png",             fallbackImg: "assets/ui/waygate_b1.png",     ach: "ach_029", border: "#fb923c", tint: "linear-gradient(160deg,rgba(124,45,18,0.80),rgba(15,23,42,0.94))", passive: { label: "Free Deep Slumber (100% Rest) + 35 LB on Rest", stats: { freeFullCampfire: 1, campfireBonusLb: 35 } } },
    { id: "sunlit_glade",      label: "Sunlit Glade",           img: "assets/ui/backgrounds/bg_sunlit_glade.png",         fallbackImg: "assets/events/bless_01.png",   ach: "ach_030", border: "#86efac", tint: "linear-gradient(160deg,rgba(20,83,45,0.80),rgba(15,23,42,0.94))", passive: { label: "Safe & Fork Tiles Restore 5% HP & MP", stats: { safeTileHealPct: 5 } } },
    { id: "crystal_vein",      label: "Crystal Cavern Vein",    img: "assets/ui/backgrounds/bg_crystal_vein.png",         fallbackImg: "assets/boards/bg_board_02.png",ach: "ach_003", border: "#38bdf8", tint: "linear-gradient(160deg,rgba(12,74,110,0.82),rgba(15,23,42,0.94))", passive: { label: "+12% Chest Rubies & 20% Chance +1 Chest Ingredient", stats: { chestRubyPct: 12, chestBonusIngPct: 20 } } },
    { id: "barnaby_shop",      label: "Barnaby's Emporium",     img: "assets/ui/backgrounds/bg_barnaby_shop.png",         fallbackImg: "assets/events/bless_05.png",   ach: "ach_033", border: "#fbbf24", tint: "linear-gradient(160deg,rgba(113,63,18,0.80),rgba(15,23,42,0.94))", passive: { label: "10% Ruby Discount on Consumables, Gear & Weapons", stats: { shopGearConsDiscountPct: 10 } } },
    { id: "astral_forge",      label: "Ashen Caldera Forge",    img: "assets/ui/backgrounds/bg_astral_forge.png",         fallbackImg: "assets/boards/bg_board_03.png",ach: "ach_038", border: "#f97316", tint: "linear-gradient(160deg,rgba(127,29,29,0.82),rgba(15,23,42,0.94))", passive: { label: "10% Ruby Discount on Blacksmith Slot Tempering", stats: { blacksmithDiscountPct: 10 } } },
    { id: "star_chart",        label: "Star-Chart Table",       img: "assets/ui/backgrounds/bg_star_chart.png",           fallbackImg: "assets/events/wild_01.png",    ach: "ach_025", border: "#818cf8", tint: "linear-gradient(160deg,rgba(30,27,75,0.84),rgba(15,23,42,0.94))", passive: { label: "+2 Flat Bonus to Astral Event Card 1d20 Rolls", stats: { eventD20Bonus: 2 } } },
    { id: "hearth_banquet",    label: "Hearth Banquet",         img: "assets/ui/backgrounds/bg_hearth_banquet.png",       fallbackImg: "assets/events/bless_03.png",   ach: "ach_040", border: "#f59e0b", tint: "linear-gradient(160deg,rgba(120,53,15,0.80),rgba(15,23,42,0.94))", passive: { label: "25% Chance Not to Consume Cooked Meal When Eaten", stats: { saveMealOnEatPct: 25 } } },
    { id: "skylands",          label: "Celestial Skylands",     img: "assets/ui/backgrounds/bg_skylands.png",             fallbackImg: "assets/boards/bg_board_04.png",ach: "ach_005", border: "#67e8f9", tint: "linear-gradient(160deg,rgba(8,51,68,0.80),rgba(30,27,75,0.92))", passive: { label: "+8% Battle EXP & +5 Limit Break per Tile Stepped", stats: { battleExpPct: 8, tileStepLbFlat: 5 } } },
    { id: "rift_peddler",      label: "Rift Peddler's Tent",    img: "assets/ui/backgrounds/bg_rift_peddler.png",         fallbackImg: "assets/events/wild_04.png",    ach: "ach_063", border: "#c084fc", tint: "linear-gradient(160deg,rgba(59,7,100,0.84),rgba(9,13,22,0.95))", passive: { label: "20% Off Peddler Vault & Blood Pact Leaves 25% HP", stats: { peddlerDiscountPct: 20, peddlerSafeHpPct: 25 } } },
    { id: "orins_study",       label: "Orin's Study",           img: "assets/ui/backgrounds/bg_orins_study.png",          altImgs: ["assets/ui/backgrounds/bg_orin_study.png", "assets/ui/backgrounds/orins_study.png", "assets/ui/backgrounds/orin_study.png", "assets/other_realm/orins_study.png", "assets/other_realm/orin_study.png"], fallbackImg: "",     ach: "ach_080", border: "#a78bfa", tint: "linear-gradient(160deg,rgba(46,16,101,0.82),rgba(15,23,42,0.94))", passive: { label: "+1 Extra Battle Duration on Any Cooked Meal Eaten", stats: { eatMealExtraFight: 1 } } },
    { id: "avaros_vault",      label: "Avaros's Vault",         img: "assets/ui/backgrounds/bg_avaros_vault.png",         fallbackImg: "assets/events/bless_10.png",   ach: "ach_092", border: "#fde047", tint: "linear-gradient(160deg,rgba(113,63,18,0.84),rgba(24,20,10,0.95))", passive: { label: "+2 Tile Step EXP & +15% Battle/Chest Rubies", stats: { tileStepXpFlat: 2, rubyGainPct: 15, chestRubyPct: 15 } } },
    { id: "gold_tapestry",     label: "Golden Astral Tapestry", img: "assets/ui/backgrounds/bg_gold_tapestry.png",        fallbackImg: "assets/boards/bg_board_04.png",ach: "ach_105", border: "#fde047", tint: "linear-gradient(160deg,rgba(120,53,15,0.86),rgba(30,24,10,0.95))", passive: { label: "35% Chance to Save Meals & Board Utility Items on Use", stats: { saveMealOnEatPct: 35, saveBoardUtilPct: 35 } } },
    { id: "prismatic_horizon", label: "Prismatic Horizon",      img: "assets/ui/backgrounds/bg_prismatic_horizon.png",    fallbackImg: "assets/boards/bg_board_05.png",ach: "ach_106", border: "#a5f3fc", tint: "linear-gradient(160deg,rgba(8,47,73,0.86),rgba(59,7,100,0.86),rgba(15,23,42,0.95))", passive: { label: "+2 Tile Step EXP, +12% Battle EXP & +15% Eaten Meal Potency", stats: { tileStepXpFlat: 2, battleExpPct: 12, eatMealPotencyPct: 15 } } }
  ];

  function getBackgroundMeta(bgId) {
    return BACKGROUND_CATALOG.find(x => x.id === bgId) || BACKGROUND_CATALOG[0];
  }

  function getBackgroundPassive(bgId) {
    const b = getBackgroundMeta(bgId);
    return b ? b.passive : { label: "No Passive", stats: {} };
  }

  function getUnlockedBackgrounds(sd = getSave()) {
    const a = ensureAchievementState(sd);
    if (!a) return [BACKGROUND_CATALOG[0]];
    return BACKGROUND_CATALOG.filter(b => !b.ach || Boolean(a.unlocked[b.ach]));
  }

  function resolveRowBackgroundId(row) {
    if (!row) return "default";
    const direct = row.equipped_background || (row.metrics && row.metrics.equipped_background) || "";
    if (direct && BACKGROUND_CATALOG.some(x => x.id === direct)) return direct;
    return "default";
  }

  function getBackgroundSwatchStyle(bgId) {
    const b = getBackgroundMeta(bgId);
    return `border-color:${b.border || "#475569"};background:${b.tint || "rgba(15,23,42,0.95)"};`;
  }

  function getBackgroundPanelStyle(bgId) {
    const b = getBackgroundMeta(bgId);
    if (!b || b.id === "default") {
      return `border-color:#475569;background:linear-gradient(155deg,rgba(15,23,42,0.96),rgba(30,41,59,0.92));padding:14px 12px;`;
    }
    return `border-color:transparent;background:transparent;padding:118px 13.5% 118px 13.5%;`;
  }

  function getBackgroundImageCandidates(b) {
    if (!b || b.id === "default") return [];
    const seeds = [b.img, ...(Array.isArray(b.altImgs) ? b.altImgs : [])].filter(Boolean);
    const out = [];
    seeds.forEach(s => {
      out.push(
        s,
        s.replace(/\.png$/i, ".PNG"),
        s.replace(/\.png$/i, ".jpg"),
        s.replace(/\.png$/i, ".jpeg"),
        s.replace(/\.png$/i, ".JPG"),
        s.replace(/\.png$/i, ".webp")
      );
    });
    if (b.fallbackImg) out.push(b.fallbackImg);
    return Array.from(new Set(out.filter(Boolean)));
  }

  function renderBackgroundPanelArtHtml(bgId) {
    const b = getBackgroundMeta(bgId);
    const cands = getBackgroundImageCandidates(b);
    if (!cands.length) return "";
    return `<canvas class="ach-bg-slice-canvas" aria-hidden="true"></canvas><img src="${cands[0]}" alt="" class="ach-bg-panel-art" onload="window._autoTrimBgImg&&window._autoTrimBgImg(this);" data-fallbacks="${cands.slice(1).join('|')}" onerror="var l=(this.dataset.fallbacks||'').split('|').filter(Boolean);if(l.length){this.dataset.fallbacks=l.slice(1).join('|');this.src=l[0];}else{this.style.display='none';if(this.previousElementSibling)this.previousElementSibling.style.display='none';}" />`;
  }


  // ==================== COSMETIC PASSIVES (ALL 24 BADGES & 28 TITLES) ====================
  const BADGE_PASSIVES = {
    "🏆": { label: "+1% Max HP (Starter)", stats: { maxHpPct: 1 } },
    "🌌": { label: "+5% Void & Dark DMG", stats: { voidDmgPct: 5, darkDmgPct: 5 } },
    "badge_pantheon_breaker": { label: "+8% Boss & Superboss DMG", stats: { bossDmgPct: 8 } },
    "🪐": { label: "+8% Boss & Superboss DMG", stats: { bossDmgPct: 8 } },
    "🐂": { label: "+5% Max HP & +2% Regen at Full HP Start", stats: { maxHpPct: 5, regenFullStartPct: 2 } },
    "🎲": { label: "+5% Evasion", stats: { evaPct: 5 } },
    "👹": { label: "+10% DMG vs Mimics", stats: { mimicDmgPct: 10 } },
    "⚔️": { label: "+5% Physical ATK", stats: { physAtkPct: 5 } },
    "🌑": { label: "+5% Void Resist & +5% Max HP", stats: { voidResPct: 5, maxHpPct: 5 } },
    "badge_eclipse_crown": { label: "+6% All Stats & +5% Void Resist", stats: { allStatsPct: 6, voidResPct: 5 } },
    "⚡": { label: "+10% Limit Break Charge Rate", stats: { limitChargePct: 10 } },
    "badge_chrono_fang": { label: "+8% Speed & +10% Limit Charge Rate", stats: { spdPct: 8, limitChargePct: 10 } },
    "🔨": { label: "+5% DEF & +5% MDEF", stats: { defPct: 5, mdefPct: 5 } },
    "🔮": { label: "+5% Magic ATK", stats: { magAtkPct: 5 } },
    "🔥": { label: "+8% Fire & Holy DMG", stats: { fireDmgPct: 8, holyDmgPct: 8 } },
    "🐉": { label: "+8% DEF & +5% Rubies Earned", stats: { defPct: 8, rubyGainPct: 5 } },
    "⏳": { label: "+6% Speed / Turn Order", stats: { spdPct: 6 } },
    "🌀": { label: "+6% All Elemental Resist", stats: { allEleResPct: 6 } },
    "👑": { label: "+5% All Core Stats", stats: { allStatsPct: 5 } },
    "🎯": { label: "+1 Flat Bonus to Event 1d20 Checks", stats: { eventD20Bonus: 1 } },
    "⚜️": { label: "+6% All Damage", stats: { allDmgPct: 6 } },
    "🌟": { label: "+5% All Stats & +5% Rubies Earned", stats: { allStatsPct: 5, rubyGainPct: 5 } },
    "🛡️": { label: "+10% Shield / Barrier Strength", stats: { shieldPct: 10 } },
    "🗡️": { label: "+10% Crit Damage", stats: { critDmgPct: 10 } },
    "💠": { label: "+8% All Elemental Damage", stats: { allEleDmgPct: 8 } }
  };

  const TITLE_PASSIVES = {
    "Astral Traveler": { label: "+1% EXP Earned (Starter)", stats: { expGainPct: 1 } },
    "Voidbreaker": { label: "+5% DMG vs Void/Dark Enemies", stats: { voidDmgPct: 5, darkDmgPct: 5 } },
    "Cursed Lucky": { label: "+3% Crit Chance & +5% Evasion", stats: { critChancePct: 3, evaPct: 5 } },
    "Peaceful Grazer": { label: "+3% HP Regen per Turn", stats: { regenPct: 3 } },
    "Dice Whisperer": { label: "20% Chance to Save a Consumable on Use", stats: { saveConsumablePct: 20 } },
    "Veteran Vanguard": { label: "+5% Max HP", stats: { maxHpPct: 5 } },
    "Void Unbroken": { label: "+5% Status Resist", stats: { statusResPct: 5 } },
    "Grand Alchemist": { label: "+10% Primer + Detonator Combo DMG", stats: { comboDmgPct: 10 } },
    "Quad-Core Supernova": { label: "+5% Limit Break Charge Rate", stats: { limitChargePct: 5 } },
    "Mimic Hunter": { label: "+15% DMG vs Mimics & +10% Chest Rubies", stats: { mimicDmgPct: 15, chestRubyPct: 10 } },
    "Riddlemaster": { label: "+5% EXP Earned", stats: { expGainPct: 5 } },
    "Sovereign Armorer": { label: "+5% Physical ATK", stats: { physAtkPct: 5 } },
    "Cosmic Curator": { label: "+5% Magic ATK", stats: { magAtkPct: 5 } },
    "Ruby Baron": { label: "+10% Rubies Earned from Battles", stats: { rubyGainPct: 10 } },
    "Solar Extinguisher": { label: "+5% Fire Resist", stats: { fireResPct: 5 } },
    "Hoardbreaker": { label: "+8% Rubies Earned & +3% Armor Pen", stats: { rubyGainPct: 8, armorPenPct: 3 } },
    "Master of Time": { label: "+5% Speed / Turn Order", stats: { spdPct: 5 } },
    "Eclipse Breaker": { label: "+5% All Elemental Resist", stats: { allEleResPct: 5 } },
    "Astral Sovereign": { label: "+5% All Damage", stats: { allDmgPct: 5 } },
    "Lord of Probability": { label: "+5% Crit Chance", stats: { critChancePct: 5 } },
    "The Ascendant": { label: "+5% All Core Stats", stats: { allStatsPct: 5 } },
    "Untouched by the Rift": { label: "+8% Shield / Barrier Strength", stats: { shieldPct: 8 } },
    "Forge God": { label: "+5% DEF & +5% Physical ATK", stats: { defPct: 5, physAtkPct: 5 } },
    "The Omniscient": { label: "+8% Magic ATK & +5% EXP Earned", stats: { magAtkPct: 8, expGainPct: 5 } },
    "Godslayer of the Tenth": { label: "+8% DMG vs Bosses & Superbosses", stats: { bossDmgPct: 8 } },
    "The Undying": { label: "+10% Max HP", stats: { maxHpPct: 10 } },
    "Weaponless Wonder": { label: "+10% Starter & Basic Attack DMG", stats: { basicAtkDmgPct: 10 } },
    "Faster Than Light": { label: "+8% Speed & +10% First-Turn DMG", stats: { spdPct: 8, firstTurnDmgPct: 10 } },
    "Lord of the Unbroken Rift": { label: "+5% Party Stats vs Mobs (+3% vs Bosses) & +5% EXP", stats: { allStatsMobPct: 5, allStatsBossPct: 3, expGainPct: 5 } },
    "The Elemental": { label: "+5% All Elemental DMG & +5% All Ele Resist", stats: { allEleDmgPct: 5, allEleResPct: 5 } }
  };


  const BADGE_ICON_FILES = {
    "🏆": "assets/ui/trophies/trophy_default.png",
    "🌌": "assets/ui/trophies/badge_voidbreaker.png",
    "badge_pantheon_breaker": "assets/ui/trophies/badge_pantheon_breaker.png",
    "🪐": "assets/ui/trophies/badge_pantheon_breaker.png",
    "🐂": "assets/ui/trophies/badge_peaceful_grazer.png",
    "🎲": "assets/ui/trophies/badge_dice_whisperer.png",
    "👹": "assets/ui/trophies/badge_bite_back.png",
    "⚔️": "assets/ui/trophies/badge_veteran_vanguard.png",
    "🌑": "assets/ui/trophies/badge_void_unbroken.png",
    "badge_eclipse_crown": "assets/ui/trophies/badge_eclipse_crown.png",
    "⚡": "assets/ui/trophies/badge_quad_supernova.png",
    "badge_chrono_fang": "assets/ui/trophies/badge_chrono_fang.png",
    "🔨": "assets/ui/trophies/badge_master_blacksmith.png",
    "🔮": "assets/ui/trophies/badge_cosmic_curator.png",
    "🔥": "assets/ui/trophies/badge_crest_fallen_sun.png",
    "🐉": "assets/ui/trophies/badge_scale_avaros.png",
    "⏳": "assets/ui/trophies/badge_chronometer.png",
    "🌀": "assets/ui/trophies/badge_eye_singularity.png",
    "👑": "assets/ui/trophies/badge_astral_crown.png",
    "🎯": "assets/ui/trophies/badge_golden_d6.png",
    "⚜️": "assets/ui/trophies/badge_ascendant_crest.png",
    "🌟": "assets/ui/trophies/badge_star_elementals.png",
    "🛡️": "assets/ui/trophies/badge_unbroken_halo.png",
    "🗡️": "assets/ui/trophies/badge_rusted_blade.png",
    "💠": "assets/ui/trophies/badge_tenth_prism.png"
  };

  const BADGE_FALLBACK_EMOJI = {
    "badge_pantheon_breaker": "🌌",
    "badge_chrono_fang": "⚡",
    "badge_eclipse_crown": "🌑",
    "🪐": "🌌"
  };

  function getBadgeFallbackGlyph(badgeKey) {
    if (!badgeKey) return "🏆";
    if (BADGE_FALLBACK_EMOJI[badgeKey]) return BADGE_FALLBACK_EMOJI[badgeKey];
    return String(badgeKey).startsWith("badge_") ? "🏆" : badgeKey;
  }

  function renderBadgeIconHtml(badgeKey, sizePx = 30) {
    const key = badgeKey || "🏆";
    const src = BADGE_ICON_FILES[key] || (String(key).startsWith("badge_") ? `assets/ui/trophies/${key}.png` : "assets/ui/trophies/trophy_default.png");
    const altSrc = String(key).startsWith("badge_") ? "assets/ui/trophies/trophy_default.png" : "";
    const safeEmoji = escapeHtml(getBadgeFallbackGlyph(key));
    return `<img src="${src}" data-alt-src="${altSrc}" alt="" style="width:${sizePx}px;height:${sizePx}px;object-fit:contain;display:block;" onerror="if(this.dataset.altSrc){const a=this.dataset.altSrc;this.dataset.altSrc='';this.src=a;}else{this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline';}" /><span style="display:none;">${safeEmoji}</span>`;
  }

  function renderAchCardIconHtml(ach, sizePx = 28) {
    if (!ach) return renderBadgeIconHtml("🏆", sizePx);
    const rw = ach.reward || {};
    const key = rw.badge || "🏆";
    const src = BADGE_ICON_FILES[key] || "assets/ui/trophies/trophy_default.png";
    const safeEmoji = escapeHtml(ach.icon || getBadgeFallbackGlyph(key));
    return `<img src="${src}" alt="" style="width:${sizePx}px;height:${sizePx}px;object-fit:contain;display:block;" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline';" /><span style="display:none;">${safeEmoji}</span>`;
  }

  function getBadgePassive(icon) {
    return BADGE_PASSIVES[icon] || { label: "No Passive", stats: {} };
  }

  function getTitlePassive(title) {
    return TITLE_PASSIVES[title] || { label: "No Passive", stats: {} };
  }

  // Opaque beveled color backdrops for all 30 Titles (tiered & elementally themed, high-contrast for small pill spaces)
  const TITLE_VISUAL_STYLES = {
    // Starter
    "Astral Traveler":           { bg: "linear-gradient(180deg, #334155 0%, #1e293b 100%)", border: "#94a3b8", text: "#f8fafc", glow: "none" },
    // Tier II — Intermediate
    "Voidbreaker":               { bg: "linear-gradient(180deg, #4c1d95 0%, #2e1065 100%)", border: "#c084fc", text: "#f3e8ff", glow: "0 0 8px rgba(168,85,247,0.35)" },
    "Cursed Lucky":              { bg: "linear-gradient(180deg, #065f46 0%, #064e3b 100%)", border: "#34d399", text: "#ecfdf5", glow: "0 0 8px rgba(52,211,153,0.30)" },
    "Peaceful Grazer":           { bg: "linear-gradient(180deg, #365314 0%, #1a2e05 100%)", border: "#a3e635", text: "#f7fee7", glow: "0 0 8px rgba(163,230,53,0.28)" },
    "Dice Whisperer":            { bg: "linear-gradient(180deg, #0f766e 0%, #134e4a 100%)", border: "#2dd4bf", text: "#f0fdfa", glow: "0 0 8px rgba(45,212,191,0.30)" },
    // Tier III — Hard
    "Veteran Vanguard":          { bg: "linear-gradient(180deg, #991b1b 0%, #450a0a 100%)", border: "#f87171", text: "#fef2f2", glow: "0 0 9px rgba(248,113,113,0.35)" },
    "Void Unbroken":             { bg: "linear-gradient(180deg, #312e81 0%, #1e1b4b 100%)", border: "#818cf8", text: "#eef2ff", glow: "0 0 9px rgba(129,140,248,0.35)" },
    "Grand Alchemist":           { bg: "linear-gradient(180deg, #0369a1 0%, #0c4a6e 100%)", border: "#38bdf8", text: "#f0f9ff", glow: "0 0 9px rgba(56,189,248,0.35)" },
    "Quad-Core Supernova":       { bg: "linear-gradient(180deg, #c2410c 0%, #7c2d12 100%)", border: "#fb923c", text: "#fff7ed", glow: "0 0 10px rgba(251,146,60,0.40)" },
    "Mimic Hunter":              { bg: "linear-gradient(180deg, #92400e 0%, #451a03 100%)", border: "#fbbf24", text: "#fef3c7", glow: "0 0 9px rgba(251,191,36,0.35)" },
    "Riddlemaster":              { bg: "linear-gradient(180deg, #6d28d9 0%, #3b0764 100%)", border: "#d8b4fe", text: "#faf5ff", glow: "0 0 9px rgba(192,132,252,0.35)" },
    "Sovereign Armorer":         { bg: "linear-gradient(180deg, #b45309 0%, #78350f 100%)", border: "#fde047", text: "#fefce8", glow: "0 0 10px rgba(250,204,21,0.38)" },
    "Cosmic Curator":            { bg: "linear-gradient(180deg, #1d4ed8 0%, #172554 100%)", border: "#60a5fa", text: "#eff6ff", glow: "0 0 10px rgba(96,165,250,0.38)" },
    "Ruby Baron":                { bg: "linear-gradient(180deg, #be123c 0%, #4c0519 100%)", border: "#fda4af", text: "#fff1f2", glow: "0 0 10px rgba(244,63,94,0.42)" },
    // Tier IV — Impossible
    "Solar Extinguisher":        { bg: "linear-gradient(90deg, #b91c1c 0%, #d97706 100%)",  border: "#fde047", text: "#fffbeb", glow: "0 0 11px rgba(245,158,11,0.50)" },
    "Hoardbreaker":              { bg: "linear-gradient(90deg, #854d0e 0%, #b45309 100%)",  border: "#fef08a", text: "#fefce8", glow: "0 0 11px rgba(250,204,21,0.48)" },
    "Master of Time":            { bg: "linear-gradient(90deg, #0e7490 0%, #1d4ed8 100%)",  border: "#67e8f9", text: "#ecfeff", glow: "0 0 11px rgba(103,232,249,0.48)" },
    "Eclipse Breaker":           { bg: "linear-gradient(90deg, #581c87 0%, #1e1b4b 100%)",  border: "#e879f9", text: "#fdf4ff", glow: "0 0 11px rgba(232,121,249,0.48)" },
    "Astral Sovereign":          { bg: "linear-gradient(90deg, #7e22ce 0%, #b45309 100%)",  border: "#fde047", text: "#fffbeb", glow: "0 0 12px rgba(234,179,8,0.52)" },
    "Lord of Probability":       { bg: "linear-gradient(90deg, #047857 0%, #0369a1 100%)",  border: "#6ee7b7", text: "#ecfdf5", glow: "0 0 11px rgba(52,211,153,0.48)" },
    "The Ascendant":             { bg: "linear-gradient(90deg, #a21caf 0%, #6d28d9 100%)",  border: "#f5d0fe", text: "#fdf4ff", glow: "0 0 12px rgba(217,70,239,0.52)" },
    "Untouched by the Rift":     { bg: "linear-gradient(90deg, #0f766e 0%, #4338ca 100%)",  border: "#99f6e4", text: "#f0fdfa", glow: "0 0 11px rgba(94,234,212,0.46)" },
    "Forge God":                 { bg: "linear-gradient(90deg, #9a3412 0%, #b91c1c 100%)",  border: "#fdba74", text: "#fff7ed", glow: "0 0 11px rgba(249,115,22,0.50)" },
    "The Omniscient":            { bg: "linear-gradient(90deg, #1e3a8a 0%, #701a75 100%)",  border: "#fde047", text: "#fefce8", glow: "0 0 12px rgba(250,204,21,0.50)" },
    // Tier V — Hidden Astral Myths
    "Godslayer of the Tenth":    { bg: "linear-gradient(90deg, #881337 0%, #581c87 55%, #78350f 100%)", border: "#fde047", text: "#fef08a", glow: "0 0 13px rgba(244,63,94,0.55)", myth: true },
    "The Undying":               { bg: "linear-gradient(90deg, #064e3b 0%, #0f766e 55%, #78350f 100%)", border: "#fde047", text: "#ecfdf5", glow: "0 0 13px rgba(52,211,153,0.55)", myth: true },
    "Weaponless Wonder":         { bg: "linear-gradient(90deg, #57534e 0%, #78350f 55%, #991b1b 100%)", border: "#fde047", text: "#fef3c7", glow: "0 0 13px rgba(251,191,36,0.52)", myth: true },
    "Faster Than Light":         { bg: "linear-gradient(90deg, #0c4a6e 0%, #4338ca 55%, #a21caf 100%)", border: "#67e8f9", text: "#e0f2fe", glow: "0 0 13px rgba(56,189,248,0.55)", myth: true },
    "Lord of the Unbroken Rift": { bg: "linear-gradient(90deg, #3b0764 0%, #831843 50%, #78350f 100%)", border: "#fde047", text: "#fef08a", glow: "0 0 14px rgba(250,204,21,0.58)", myth: true },
    // Tier VI — Platinum Capstone
    "The Elemental":             { bg: "linear-gradient(90deg, #0e7490 0%, #6d28d9 36%, #be123c 68%, #b45309 100%)", border: "#a5f3fc", text: "#ffffff", glow: "0 0 14px rgba(165,243,252,0.68)", plat: true }
  };

  function getTitleVisualStyle(title) {
    return TITLE_VISUAL_STYLES[title] || TITLE_VISUAL_STYLES["Astral Traveler"];
  }

  function renderTitlePillHtml(title, compact = false) {
    const cleanTitle = title || "Astral Traveler";
    const st = getTitleVisualStyle(cleanTitle);
    const cls = `ach-title-pill${compact ? " compact" : ""}${st.plat ? " is-plat" : (st.myth ? " is-myth" : "")}`;
    const inline = `background:${st.bg};border-color:${st.border};color:${st.text};box-shadow:inset 0 1px 0 rgba(255,255,255,0.22), ${st.glow};`;
    return `<span class="${cls}" style="${inline}">« ${escapeHtml(cleanTitle)} »</span>`;
  }

  function getEquippedCosmeticPassives(sd = getSave()) {
    const a = ensureAchievementState(sd);
    const prof = (a && a.profile) || {};
    const bIcon = prof.equippedBadge || "🏆";
    const tName = prof.equippedTitle || "Astral Traveler";
    const fId = prof.equippedFrame || "default";
    const bgId = prof.equippedBackground || "default";
    const bp = getBadgePassive(bIcon);
    const tp = getTitlePassive(tName);
    const fp = getFramePassive(fId);
    const bgp = getBackgroundPassive(bgId);
    const combined = {};
    [bp.stats, tp.stats, fp.stats, bgp.stats].forEach(obj => {
      Object.entries(obj || {}).forEach(([k, v]) => {
        combined[k] = (combined[k] || 0) + Number(v || 0);
      });
    });
    return {
      badge: bIcon,
      badgeLabel: bp.label,
      title: tName,
      titleLabel: tp.label,
      frame: fId,
      frameLabel: fp.label,
      background: bgId,
      backgroundLabel: bgp.label,
      stats: combined
    };
  }


  // ==================== 10 HIGH-FLAIR CALLSIGN FONTS (BALLOON, PIXEL, MARQUEE, FANG, NEON & MORE) + 8 INK COLORS (v7.8.3) ====================
  function ensureCallsignGoogleFontsLoaded() {
    if (document.getElementById("ach-callsign-gfonts")) return;
    const lnk = document.createElement("link");
    lnk.id = "ach-callsign-gfonts";
    lnk.rel = "stylesheet";
    lnk.href = "https://fonts.googleapis.com/css2?family=Bungee+Shade&family=Cinzel+Decorative:wght@700;900&family=Cinzel:wght@600;700;800;900&family=Creepster&family=Modak&family=Orbitron:wght@700;800;900&family=Pirata+One&family=Press+Start+2P&family=Rye&family=Uncial+Antiqua&display=swap";
    document.head.appendChild(lnk);
  }

  const LEGACY_FONT_ID_MAP = {
    philosopher: "balloon",
    almendra: "pixel",
    medieval: "uncial",
    cormorant: "creepster"
  };

  function normalizeFontId(rawId) {
    const k = String(rawId || "default").trim();
    return LEGACY_FONT_ID_MAP[k] || k;
  }

  const CALLSIGN_FONT_CATALOG = [
    {
      id: "default",
      label: "Aetherguard Serif",
      family: "'Cinzel', Georgia, serif",
      weight: "900",
      sizeEm: "1.00",
      letterSpacing: "0.4px",
      flairCss: "",
      source: "Starter",
      unlockDesc: "Unlocked by default for all Astral Travelers.",
      isOwlPrize: false,
      checkUnlock: () => true
    },
    {
      id: "balloon",
      label: "Balloon Pop",
      family: "'Modak', cursive, sans-serif",
      weight: "400",
      sizeEm: "1.22",
      letterSpacing: "0.8px",
      flairCss: "-webkit-text-stroke:1.1px rgba(15,23,42,0.92);paint-order:stroke fill;filter:drop-shadow(0 2px 0 rgba(0,0,0,0.92));",
      source: "Owl's Wager",
      unlockDesc: "Win 1 hand against Bubo Montgomery in The Owl's Wager.",
      isOwlPrize: true,
      checkUnlock: (sd) => Number((sd && sd.owlWins) || 0) >= 1
    },
    {
      id: "pixel",
      label: "8-Bit Pixel",
      family: "'Press Start 2P', monospace",
      weight: "400",
      sizeEm: "0.70",
      letterSpacing: "0.6px",
      flairCss: "text-transform:uppercase;image-rendering:pixelated;filter:drop-shadow(2px 2px 0 #020617);",
      source: "Owl's Wager",
      unlockDesc: "Win 5 cumulative hands in The Owl's Wager.",
      isOwlPrize: true,
      checkUnlock: (sd) => Number((sd && sd.owlWins) || 0) >= 5
    },
    {
      id: "pirata",
      label: "Corsair Blackletter",
      family: "'Pirata One', Georgia, serif",
      weight: "400",
      sizeEm: "1.20",
      letterSpacing: "0.95px",
      flairCss: "-webkit-text-stroke:0.5px rgba(0,0,0,0.85);paint-order:stroke fill;",
      source: "Owl's Wager",
      unlockDesc: "Reach a 3× consecutive Win Streak in The Owl's Wager.",
      isOwlPrize: true,
      checkUnlock: (sd) => Number((sd && sd.owlBestStreak) || 0) >= 3
    },
    {
      id: "bungee",
      label: "3D Parlor Marquee",
      family: "'Bungee Shade', cursive, sans-serif",
      weight: "400",
      sizeEm: "0.90",
      letterSpacing: "0.65px",
      flairCss: "filter:drop-shadow(0 2px 2px rgba(0,0,0,0.95));",
      source: "Owl's Wager",
      unlockDesc: "Call & win a Dead Tie (6.00×) or roll Boxcars / Snake Eyes in The Owl's Wager.",
      isOwlPrize: true,
      checkUnlock: (sd) => Number((sd && sd.owlTieWins) || 0) >= 1 || Number((sd && sd.owlWins) || 0) >= 10
    },
    {
      id: "rye",
      label: "High-Roller Spur",
      family: "'Rye', Georgia, serif",
      weight: "400",
      sizeEm: "0.98",
      letterSpacing: "0.65px",
      flairCss: "text-transform:uppercase;-webkit-text-stroke:0.45px rgba(0,0,0,0.8);paint-order:stroke fill;",
      source: "Owl's Wager",
      unlockDesc: "Win a 1,500+ Ruby stake (or 15 cumulative hands) in The Owl's Wager.",
      isOwlPrize: true,
      checkUnlock: (sd) => Number((sd && sd.owlHighStakeWins) || 0) >= 1 || Number((sd && sd.owlWins) || 0) >= 15
    },
    {
      id: "uncial",
      label: "Celtic Runescript",
      family: "'Uncial Antiqua', Georgia, serif",
      weight: "400",
      sizeEm: "0.98",
      letterSpacing: "0.6px",
      flairCss: "",
      source: "Orin's Riddles",
      unlockDesc: "Solve 4 of Archivist Orin's Riddles in Orin's Study.",
      isOwlPrize: false,
      checkUnlock: (sd) => {
        const solved = (sd && sd.orinRiddlesSolved && typeof sd.orinRiddlesSolved === "object")
          ? Object.values(sd.orinRiddlesSolved).filter(Boolean).length
          : 0;
        return solved >= 4;
      }
    },
    {
      id: "creepster",
      label: "Mimic Fang",
      family: "'Creepster', cursive, serif",
      weight: "400",
      sizeEm: "1.16",
      letterSpacing: "1.1px",
      flairCss: "-webkit-text-stroke:0.75px rgba(0,0,0,0.9);paint-order:stroke fill;",
      source: "Kitchen / Mimic",
      unlockDesc: "Cook any 3★ Masterpiece Dish in the Hearth Kitchen or defeat a Gilded Mimic.",
      isOwlPrize: false,
      checkUnlock: (sd, a) => {
        const dishes = (sd && sd.cookedDishes && typeof sd.cookedDishes === "object") ? Object.values(sd.cookedDishes) : [];
        if (dishes.some(d => Number((d && d.bestStars) || 0) >= 3)) return true;
        return Number((a && a.stats && a.stats.mimicsSlain) || 0) >= 1;
      }
    },
    {
      id: "orbitron",
      label: "Neon Cyber",
      family: "'Orbitron', sans-serif",
      weight: "900",
      sizeEm: "0.86",
      letterSpacing: "1.25px",
      flairCss: "text-transform:uppercase;font-style:italic;",
      source: "Astral Forge",
      unlockDesc: "Forge a Neon Protocol (T13-S) weapon or unlock Sovereign Armorer (#84).",
      isOwlPrize: false,
      checkUnlock: (sd, a) => {
        if (Number((sd && sd.neonProtocolForgedCount) || 0) >= 1) return true;
        if (a && a.unlocked && a.unlocked.ach_084) return true;
        const unl = (sd && sd.armoryUnlocked) || {};
        return ["WPN_MAL_T13S", "WPN_GEN_T13S", "WPN_BEEFSTEW_T13S", "WPN_LAMBCHOP_T13S"].some(k => Boolean(unl[k] || unl[k.toLowerCase()]));
      }
    },
    {
      id: "cinzel_deco",
      label: "Sovereign Filigree",
      family: "'Cinzel Decorative', 'Cinzel', Georgia, serif",
      weight: "900",
      sizeEm: "0.98",
      letterSpacing: "0.8px",
      flairCss: "font-variant:small-caps;",
      source: "Sovereign",
      unlockDesc: "Clear the Campaign once or vanquish any Other Realm Superboss.",
      isOwlPrize: false,
      checkUnlock: (sd, a) => {
        if (Number((sd && sd.clearCount) || 0) >= 1) return true;
        if (a && a.unlocked && (a.unlocked.ach_045 || a.unlocked.ach_091 || a.unlocked.ach_092 || a.unlocked.ach_093 || a.unlocked.ach_094)) return true;
        const def = (sd && sd.otherRealmDefeated && typeof sd.otherRealmDefeated === "object") ? Object.values(sd.otherRealmDefeated) : [];
        return def.some(Boolean);
      }
    }
  ];

  // 8 Primary Callsign Colors (available immediately to mix & match with any unlocked Font & Frame!)
  const CALLSIGN_COLOR_CATALOG = [
    { id: "ivory",    label: "Starlight Ivory", hex: "#f8fafc", glow: "rgba(248,250,252,0.34)" },
    { id: "gold",     label: "Sovereign Gold",  hex: "#fde047", glow: "rgba(253,224,71,0.52)" },
    { id: "crimson",  label: "Solar Crimson",   hex: "#ff5c5c", glow: "rgba(255,92,92,0.52)" },
    { id: "azure",    label: "Glacial Azure",   hex: "#38bdf8", glow: "rgba(56,189,248,0.52)" },
    { id: "emerald",  label: "Verdant Emerald", hex: "#4ade80", glow: "rgba(74,222,128,0.50)" },
    { id: "amethyst", label: "Void Amethyst",   hex: "#d8b4fe", glow: "rgba(216,180,254,0.52)" },
    { id: "amber",    label: "Caldera Orange",  hex: "#fb923c", glow: "rgba(251,146,60,0.52)" },
    { id: "rose",     label: "Astral Rose",     hex: "#f472b6", glow: "rgba(244,114,182,0.52)" }
  ];

  function getCallsignFontMeta(fontId) {
    const norm = normalizeFontId(fontId);
    return CALLSIGN_FONT_CATALOG.find(f => f.id === norm) || CALLSIGN_FONT_CATALOG[0];
  }

  function getCallsignColorMeta(colorId) {
    return CALLSIGN_COLOR_CATALOG.find(c => c.id === colorId) || CALLSIGN_COLOR_CATALOG[0];
  }

  function checkAndUnlockCallsignFonts(sd = getSave()) {
    const a = ensureAchievementState(sd);
    if (!sd || !a) return [];
    // Migrate any legacy unlocked font keys
    Object.keys(LEGACY_FONT_ID_MAP).forEach(oldKey => {
      if (a.unlockedFonts && a.unlockedFonts[oldKey]) {
        a.unlockedFonts[LEGACY_FONT_ID_MAP[oldKey]] = true;
      }
    });
    if (a.profile && a.profile.equippedFont && LEGACY_FONT_ID_MAP[a.profile.equippedFont]) {
      a.profile.equippedFont = LEGACY_FONT_ID_MAP[a.profile.equippedFont];
    }
    const newlyUnlocked = [];
    CALLSIGN_FONT_CATALOG.forEach(f => {
      if (a.unlockedFonts[f.id]) return;
      if (typeof f.checkUnlock === "function" && f.checkUnlock(sd, a)) {
        a.unlockedFonts[f.id] = true;
        if (f.id !== "default") newlyUnlocked.push(f);
      }
    });
    return newlyUnlocked;
  }

  function isCallsignFontUnlocked(fontId, sd = getSave()) {
    const norm = normalizeFontId(fontId);
    if (!norm || norm === "default") return true;
    const a = ensureAchievementState(sd);
    if (!a) return false;
    checkAndUnlockCallsignFonts(sd);
    return Boolean(a.unlockedFonts && a.unlockedFonts[norm]);
  }

  function getUnlockedCallsignFonts(sd = getSave()) {
    checkAndUnlockCallsignFonts(sd);
    const a = ensureAchievementState(sd);
    return CALLSIGN_FONT_CATALOG.filter(f => f.id === "default" || Boolean(a && a.unlockedFonts && a.unlockedFonts[f.id]));
  }

  function getOwlWagerFontStatus(sd = getSave()) {
    checkAndUnlockCallsignFonts(sd);
    const a = ensureAchievementState(sd);
    const owlList = CALLSIGN_FONT_CATALOG.filter(f => f.isOwlPrize);
    const unlockedOwl = owlList.filter(f => Boolean(a && a.unlockedFonts && a.unlockedFonts[f.id]));
    const nextLocked = owlList.find(f => !(a && a.unlockedFonts && a.unlockedFonts[f.id])) || null;
    return {
      unlockedCount: unlockedOwl.length,
      totalCount: owlList.length,
      nextHint: nextLocked ? `"${nextLocked.label}" — ${nextLocked.unlockDesc}` : ""
    };
  }

  function resolveRowFontId(row) {
    if (!row) return "default";
    const direct = normalizeFontId(row.equipped_font || (row.metrics && row.metrics.equipped_font) || "");
    return CALLSIGN_FONT_CATALOG.some(f => f.id === direct) ? direct : "default";
  }

  function resolveRowColorId(row) {
    if (!row) return "ivory";
    const direct = row.equipped_color || (row.metrics && row.metrics.equipped_color) || "";
    return CALLSIGN_COLOR_CATALOG.some(c => c.id === direct) ? direct : "ivory";
  }

  function getCallsignInlineStyle(fontId, colorId, baseRem = 0.90) {
    ensureCallsignGoogleFontsLoaded();
    const f = getCallsignFontMeta(fontId);
    const c = getCallsignColorMeta(colorId);
    const rem = (baseRem * Number(f.sizeEm || 1)).toFixed(3);
    const glowShadow = f.id === "orbitron"
      ? `0 1.5px 3px rgba(0,0,0,0.98),0 0 8px ${c.hex},0 0 16px ${c.glow}`
      : (f.id === "pixel"
          ? `2px 2px 0 #020617,-1px -1px 0 #020617,0 0 8px ${c.glow}`
          : `0 1.5px 4px rgba(0,0,0,0.96),0 0 11px ${c.glow}`);
    return `font-family:${f.family};font-weight:${f.weight};font-size:${rem}rem;letter-spacing:${f.letterSpacing};color:${c.hex};-webkit-text-fill-color:${c.hex};background:none;text-shadow:${glowShadow};line-height:1.22;${f.flairCss || ""}`;
  }

  function debugUnlockAllFonts() {
    ensureCallsignGoogleFontsLoaded();
    const sd = getSave();
    const a = ensureAchievementState(sd);
    if (!sd || !a) return 0;
    CALLSIGN_FONT_CATALOG.forEach(f => {
      a.unlockedFonts[f.id] = true;
    });
    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    else persistAchievementSaveQuietly();
    const modal = document.getElementById("modal-achievements");
    if (modal && !modal.classList.contains("hidden") && modal.style.display !== "none") {
      renderModal();
    }
    if (typeof window.showToast === "function") {
      window.showToast(`✒️ Unlocked all ${CALLSIGN_FONT_CATALOG.length} Callsign Fonts (Balloon Pop, 8-Bit Pixel, 3D Marquee & more)!`);
    }
    return CALLSIGN_FONT_CATALOG.length;
  }

  function buildPublicProfilePayload(sd = getSave()) {
    const user = getLoggedInUser();
    const a = ensureAchievementState(sd);
    if (!user || !sd || !a) return null;

    const m = computeLiveMetrics(sd);
    const callsign = sanitizeCallsign(a.profile.callsign, user.email || "");
    if (!a.profile.callsign) a.profile.callsign = callsign;

    const unlockedList = Object.keys(a.unlocked).filter(id => Boolean(ACH_BY_ID[id]));
    const highestDiff = Number(a.stats.ascendantClears || 0) > 0
      ? "Ascendant"
      : (Number(a.stats.veteranClears || 0) > 0 ? "Veteran" : (Number(sd.clearCount || 0) > 0 ? "Standard" : "In Progress"));

    return {
      user_id: user.id,
      callsign,
      equipped_badge: a.profile.equippedBadge || "🏆",
      equipped_title: a.profile.equippedTitle || "Astral Traveler",
      equipped_frame: a.profile.equippedFrame || (a.unlocked.ach_106 ? "platinum" : (a.unlocked.ach_105 ? "gold" : "default")),
      equipped_background: a.profile.equippedBackground || "default",
      has_gold_nameplate: Boolean(a.unlocked.ach_105 || a.profile.equippedFrame === "gold"),
      has_platinum_seal: Boolean(a.unlocked.ach_106 || a.profile.equippedFrame === "platinum"),
      achievement_count: unlockedList.length,
      clear_count: Number(sd.clearCount || 0),
      party_level: Number(sd.level || 1),
      highest_difficulty: highestDiff,
      unlocked_ids: unlockedList,
      metrics: {
        weaponsUnlocked: m.unlockedWeaponsCount,
        weaponsTotal: m.totalCatalogWeapons,
        armorUnlocked: m.unlockedArmorCount,
        armorTotal: m.totalCatalogArmor,
        relicsUnlocked: m.unlockedAllRelics,
        relicsTotal: m.totalCatalogRelics,
        temperedPlus5: m.allSlotsTemperedPlus5,
        sb01: Boolean(m.sb01Defeated),
        sb02: Boolean(m.sb02Defeated),
        sb03: Boolean(m.sb03Defeated),
        sb04: Boolean(m.sb04Defeated),
        bestDiceStreak: Number(a.stats.bestDiceStreak || 0),
        combatNat20s: Number(a.stats.combatNat20s || 0),
        primerCombos: Number(a.stats.primerCombos || 0),
        mimicsSlain: Number(a.stats.mimicsSlain || 0),
        equipped_frame: a.profile.equippedFrame || (a.unlocked.ach_106 ? "platinum" : (a.unlocked.ach_105 ? "gold" : "default")),
        equipped_background: a.profile.equippedBackground || "default",
        equipped_font: a.profile.equippedFont || "default",
        equipped_color: a.profile.equippedColor || "ivory"
      },
      updated_at: new Date().toISOString()
    };
  }

  async function syncPublicProfileNow() {
    const client = getSupabaseClient();
    const payload = buildPublicProfilePayload();
    if (!client || !payload) return { ok: false, reason: "Not signed in to Cloud Account" };
    try {
      let { error } = await client
        .from("player_profiles")
        .upsert(payload, { onConflict: "user_id" });
      if (error && (String(error.message || "").toLowerCase().includes("equipped_frame") || String(error.message || "").toLowerCase().includes("equipped_background"))) {
        // Fallback if new columns haven't been added in Supabase yet (both still sync via metrics.equipped_frame & metrics.equipped_background!)
        const slimPayload = Object.assign({}, payload);
        if (String(error.message || "").toLowerCase().includes("equipped_frame")) delete slimPayload.equipped_frame;
        if (String(error.message || "").toLowerCase().includes("equipped_background")) delete slimPayload.equipped_background;
        let retry = await client
          .from("player_profiles")
          .upsert(slimPayload, { onConflict: "user_id" });
        if (retry.error && (String(retry.error.message || "").toLowerCase().includes("equipped_frame") || String(retry.error.message || "").toLowerCase().includes("equipped_background"))) {
          delete slimPayload.equipped_frame;
          delete slimPayload.equipped_background;
          retry = await client.from("player_profiles").upsert(slimPayload, { onConflict: "user_id" });
        }
        error = retry.error;
      }
      if (error) {
        console.warn("[Achievements] Leaderboard sync warning:", error.message);
        return { ok: false, reason: error.message };
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, reason: String((err && err.message) || err) };
    }
  }

  function schedulePublicProfileSync() {
    if (!getLoggedInUser()) return;
    if (profileSyncTimer) clearTimeout(profileSyncTimer);
    profileSyncTimer = setTimeout(() => {
      syncPublicProfileNow();
    }, 1200);
  }

  async function fetchLeaderboardProfiles() {
    const client = getSupabaseClient();
    if (!client) return { ok: false, rows: [], error: "Cloud SDK offline" };
    try {
      const { data, error } = await client
        .from("player_profiles")
        .select("*")
        .order("achievement_count", { ascending: false })
        .order("clear_count", { ascending: false })
        .order("updated_at", { ascending: true })
        .limit(100);
      if (error) return { ok: false, rows: [], error: error.message };
      leaderboardRowsCache = Array.isArray(data) ? data : [];
      return { ok: true, rows: leaderboardRowsCache };
    } catch (err) {
      return { ok: false, rows: [], error: String((err && err.message) || err) };
    }
  }

  // ==================== TROPHY HALL & LEADERBOARD MODAL UI ====================
  let activeMainTab = "trophies"; // "trophies" | "leaderboard"
  let activeCosmeticSubTab = "callsign"; // "callsign" | "honors" | "scenery"
  let draftProfile = null;
  let activeTierFilter = "all";   // "all" | "regular" | "intermediate" | "hard" | "impossible" | "myth" | "unclaimed"
  let leaderboardLoading = false;
  let leaderboardError = "";

  function injectStyles() {
    if (document.getElementById("ach-system-styles")) return;
    const st = document.createElement("style");
    st.id = "ach-system-styles";
    st.textContent = `
      /* Steam-Style Slide-In Achievement Toast */
      .ach-steam-toast-host{position:absolute;top:10px;left:50%;transform:translateX(-50%);width:92%;max-width:390px;z-index:240;display:flex;flex-direction:column;gap:8px;pointer-events:none}
      .ach-steam-toast{pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:11px;padding:10px 12px;border-radius:12px;background:linear-gradient(135deg,rgba(15,23,42,0.97) 0%,rgba(2,6,23,0.98) 100%);border:1.5px solid #475569;box-shadow:0 12px 28px rgba(0,0,0,0.82),0 0 0 1px rgba(255,255,255,0.06) inset;transform:translateY(-26px) scale(0.96);opacity:0;transition:transform 0.32s cubic-bezier(0.22,1,0.36,1),opacity 0.28s ease}
      .ach-steam-toast.visible{transform:translateY(0) scale(1);opacity:1}
      .ach-steam-toast.leaving{transform:translateY(-18px) scale(0.96);opacity:0}
      .ach-steam-toast.tier-regular{border-color:#64748b}
      .ach-steam-toast.tier-intermediate{border-color:#10b981;box-shadow:0 12px 28px rgba(0,0,0,0.84),0 0 16px rgba(16,185,129,0.28)}
      .ach-steam-toast.tier-hard{border-color:#fbbf24;box-shadow:0 12px 28px rgba(0,0,0,0.86),0 0 20px rgba(251,191,36,0.34)}
      .ach-steam-toast.tier-impossible{border-color:#e879f9;box-shadow:0 12px 30px rgba(0,0,0,0.88),0 0 24px rgba(217,70,239,0.42)}
      .ach-steam-toast.tier-myth{border-color:#fde047;background:linear-gradient(135deg,rgba(49,10,49,0.97) 0%,rgba(15,23,42,0.98) 55%,rgba(66,32,6,0.97) 100%);box-shadow:0 14px 34px rgba(0,0,0,0.9),0 0 28px rgba(250,204,21,0.52)}
      .ach-steam-toast.tier-platinum{border-color:#a5f3fc;background:linear-gradient(135deg,rgba(8,47,73,0.98) 0%,rgba(59,7,100,0.98) 50%,rgba(15,23,42,0.98) 100%);box-shadow:0 14px 36px rgba(0,0,0,0.92),0 0 32px rgba(165,243,252,0.62)}
      .ach-toast-icon-box{width:44px;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:1.45rem;background:rgba(30,41,59,0.9);border:1px solid rgba(148,163,184,0.4);flex-shrink:0}
      .ach-toast-icon-box.tier-hard{border-color:#fbbf24;background:rgba(120,53,15,0.45)}
      .ach-toast-icon-box.tier-impossible{border-color:#e879f9;background:rgba(88,28,135,0.5)}
      .ach-toast-icon-box.tier-myth,.ach-toast-icon-box.tier-platinum{border-color:#fde047;background:radial-gradient(circle,rgba(250,204,21,0.28),rgba(88,28,135,0.55))}
      .ach-toast-copy{min-width:0;flex:1}
      .ach-toast-kicker{font-size:0.58rem;font-weight:900;letter-spacing:0.8px;color:#fde047}
      .ach-toast-title{font-size:0.86rem;font-weight:900;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}
      .ach-toast-sub{font-size:0.68rem;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}

      /* HUD Notification Dot */
      .ach-hud-btn-rel{position:relative}
      .ach-notif-dot{position:absolute;top:-3px;right:-3px;min-width:16px;height:16px;padding:0 4px;border-radius:999px;background:#ef4444;border:1.5px solid #fef08a;color:#fff;font-size:0.56rem;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 0 8px rgba(239,68,68,0.85);pointer-events:none}
      .ach-notif-dot.hidden{display:none}

      /* Modal Layout */
      .ach-modal-card{max-width:520px;width:96%;max-height:89dvh;display:flex;flex-direction:column;overflow:hidden}
      .ach-main-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:8px 8px;background:#090d16;border-bottom:1px solid #334155}
      .ach-main-tab-btn{padding:8px 10px;border-radius:8px;border:1px solid #334155;background:#111827;color:#cbd5e1;font-size:0.74rem;font-weight:900;letter-spacing:0.5px;cursor:pointer}
      .ach-main-tab-btn.active{border-color:#fbbf24;background:linear-gradient(180deg,#92400e 0%,#451a03 100%);color:#fef08a}
      .ach-scroll-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:8px 3px 12px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}

      /* Separated Framed Player Banner + Custom Background Panel (Full-Width Edge-to-Edge) */
      .ach-profile-card{position:relative;overflow:hidden;flex-shrink:0;width:100%;box-sizing:border-box;background:linear-gradient(135deg,rgba(15,23,42,0.95),rgba(30,41,59,0.85));border:1.5px solid #475569;border-radius:11px;padding:10px;display:flex;flex-direction:column;gap:8px}
      .ach-player-banner-card{position:relative;overflow:hidden;flex-shrink:0;width:100%;min-height:104px;box-sizing:border-box;background:linear-gradient(135deg,rgba(15,23,42,0.92),rgba(30,41,59,0.86));border:2px solid #475569;border-radius:11px;padding:13px 15px;display:flex;flex-direction:column;justify-content:center;gap:6px}
      .ach-player-banner-card.has-custom-frame{min-height:132px;padding:32px 11.8%;border-color:transparent !important;background:transparent !important;box-shadow:none !important}
      .lb-row.has-custom-frame{min-height:128px;padding:30px 11.5%;border-color:transparent !important;background:transparent !important;box-shadow:none !important}
      .ach-frame-inner-bg{position:absolute;inset:7% 3.2%;border-radius:10px;z-index:1;pointer-events:none;border:1px solid rgba(255,255,255,0.08)}
      .ach-frame-inner-bg.frame-bg-platinum{background-size:180% 180%;animation:achPlatBgShift 6s ease-in-out infinite}
      @keyframes achPlatBgShift{0%,100%{filter:hue-rotate(0deg) brightness(1)}50%{filter:hue-rotate(14deg) brightness(1.1)}}
      .np-top-line{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;min-width:0}
      .np-name-group{display:flex;align-items:center;gap:6px;min-width:0;flex:1}
      .np-meta-right{display:flex;align-items:center;gap:5px;flex-shrink:0}
      .np-bottom-line{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-width:0}
      .np-avatar-title{display:flex;align-items:center;gap:7px;min-width:0;flex:1}
      .ach-player-banner-card.gold-plate{border-color:#fbbf24;box-shadow:0 0 18px rgba(251,191,36,0.28) inset}
      .ach-player-banner-card.plat-plate{border-color:#a5f3fc;box-shadow:0 0 22px rgba(165,243,252,0.34) inset}
      .ach-customize-bg-card{position:relative;overflow:hidden;flex-shrink:0;width:100%;box-sizing:border-box;background:transparent;border:1.5px solid #475569;border-radius:12px;padding:14px 12px;display:flex;flex-direction:column;gap:8px}
      .ach-customize-bg-card.has-custom-bg::before{content:"";position:absolute;inset:108px 11.8% 108px 11.8%;border-radius:12px;background:rgba(8,12,24,0.56);border:1px solid rgba(148,163,184,0.18);box-shadow:0 0 18px rgba(8,12,24,0.55);pointer-events:none;z-index:1}
      .ach-bg-slice-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:0;transition:opacity 0.12s ease}
      .ach-bg-panel-art{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:0;opacity:1}
      .ach-customize-bg-card > *:not(.ach-bg-panel-art):not(.ach-bg-slice-canvas){position:relative;z-index:2}
      .ach-cosmetic-subtabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;width:100%;margin-bottom:2px}
      .ach-cosmetic-subtab-btn{padding:6px 4px;border-radius:8px;border:1.5px solid rgba(100,116,139,0.55);background:rgba(9,13,22,0.86);color:#cbd5e1;font-size:0.60rem;font-weight:900;letter-spacing:0.35px;cursor:pointer;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:border-color 0.14s ease,background 0.14s ease,color 0.14s ease}
      .ach-cosmetic-subtab-btn.active{border-color:#fbbf24;background:linear-gradient(180deg,#92400e 0%,#451a03 100%);color:#fef08a;box-shadow:0 0 10px rgba(251,191,36,0.32)}
      .ach-framed-avatar{position:relative;border-radius:10px;background:#020617;border:2px solid #fbbf24;display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden}
      .ach-avatar-frame-overlay{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:2}
      .ach-card-frame-art{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;z-index:3;opacity:1}
      .ach-player-banner-card > *:not(.ach-card-frame-art):not(.ach-frame-inner-bg),.ach-profile-card > *:not(.ach-card-frame-art):not(.ach-frame-inner-bg),.lb-row > *:not(.ach-card-frame-art):not(.ach-frame-inner-bg){position:relative;z-index:2}
      .ach-frame-strip{display:flex;align-items:center;gap:7px;overflow-x:auto;padding:6px 3px;-webkit-overflow-scrolling:touch}
      .ach-frame-swatch{position:relative;min-width:98px;height:58px;box-sizing:border-box;border-radius:9px;padding:4px 7px;border:1.5px solid #334155;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;overflow:hidden;text-align:center}
      .ach-frame-swatch.active{border-color:#fde047 !important;box-shadow:0 0 0 1.5px #fde047 inset,0 0 10px rgba(250,204,21,0.45)}
      .ach-frame-swatch img{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;opacity:0.94;pointer-events:none}
      .ach-frame-swatch span{position:relative;z-index:2;font-size:0.58rem;font-weight:900;color:#f8fafc;text-shadow:0 1px 4px #000,0 0 6px #000;line-height:1.15}
      .ach-profile-card.gold-plate{border-color:#fbbf24;box-shadow:0 0 18px rgba(251,191,36,0.22) inset}
      .ach-profile-card.plat-plate{border-color:#a5f3fc;box-shadow:0 0 22px rgba(165,243,252,0.28) inset}
      .ach-prof-top{display:flex;align-items:center;gap:10px}
      .ach-prof-avatar{width:46px;height:46px;border-radius:11px;background:#020617;border:1.5px solid #fbbf24;display:flex;align-items:center;justify-content:center;font-size:1.55rem;flex-shrink:0}
      .ach-prof-meta{flex:1;min-width:0}
      .ach-callsign-text{font-size:0.92rem;font-weight:900;color:#f8fafc}
      .ach-callsign-text.gold-shimmer,.lb-name.gold-shimmer{background:linear-gradient(90deg,#fde047,#f59e0b,#fffbeb,#fbbf24);-webkit-background-clip:text;-webkit-text-fill-color:transparent;font-weight:900}
      .ach-title-pill{display:inline-block;margin-top:2px;padding:2px 10px;border-radius:999px;background:#1e293b;border:1.5px solid #94a3b8;color:#f8fafc;font-family:'Cinzel',Georgia,'Times New Roman',serif;font-size:0.62rem;font-weight:700;letter-spacing:0.45px;text-shadow:0 1px 3px rgba(0,0,0,0.92);line-height:1.28;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:middle}
      .ach-title-pill.compact{margin-top:0;padding:1px 8px;font-size:0.57rem;letter-spacing:0.35px;border-width:1px}
      .ach-title-pill.is-plat{background-size:200% 100% !important;animation:achPlatTitleShift 4.5s ease-in-out infinite}
      @keyframes achPlatTitleShift{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
      .ach-prof-controls{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:7px;width:100%;box-sizing:border-box}
      .ach-prof-controls > div{min-width:0}
      .ach-input,.ach-select{width:100%;max-width:100%;box-sizing:border-box;padding:5px 7px;border-radius:7px;border:1px solid rgba(148,163,184,0.45);background:rgba(2,6,23,0.82);color:#f8fafc;font-size:0.68rem;font-weight:700;text-overflow:ellipsis}
      .ach-badge-grid-24{grid-column:1 / -1;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;justify-items:center;padding:4px 0 2px}
      .ach-color-strip-8{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px;padding:4px 1px 2px}
      .ach-color-dot{width:100%;aspect-ratio:1 / 1;max-width:34px;margin:0 auto;border-radius:999px;border:2px solid rgba(255,255,255,0.32);cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.75);transition:transform 0.12s ease,border-color 0.12s ease}
      .ach-color-dot.active{border-color:#ffffff;transform:scale(1.15);box-shadow:0 0 0 2px rgba(2,6,23,0.92),0 0 12px currentColor}
      .ach-font-strip{display:flex;gap:6px;overflow-x:auto;padding:5px 2px;-webkit-overflow-scrolling:touch}
      .ach-font-chip{flex-shrink:0;min-width:108px;padding:6px 9px;border-radius:8px;border:1.5px solid #334155;background:rgba(2,6,23,0.86);color:#f8fafc;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}
      .ach-font-chip.active{border-color:#fde047;background:rgba(120,53,15,0.52);box-shadow:0 0 10px rgba(250,204,21,0.38)}
      .ach-font-chip.locked{opacity:0.46;border-style:dashed;cursor:pointer}
      .ach-master-bar-wrap{display:flex;flex-direction:column;gap:4px;min-width:0}
      .ach-master-bar-labels{display:flex;justify-content:space-between;align-items:baseline;gap:6px;flex-wrap:wrap;font-size:0.64rem;font-weight:800;color:#cbd5e1}
      .ach-bar-track{width:100%;height:8px;border-radius:999px;background:#020617;border:1px solid #334155;overflow:hidden}
      .ach-bar-fill{height:100%;background:linear-gradient(90deg,#38bdf8,#fbbf24,#e879f9);transition:width 0.25s ease}

      /* Filter Pills */
      .ach-filter-row{display:flex;gap:4px;flex-wrap:wrap;flex-shrink:0;padding:0 5px}
      .ach-filter-pill{padding:4px 8px;border-radius:999px;border:1px solid #334155;background:#0f172a;color:#cbd5e1;font-size:0.64rem;font-weight:800;cursor:pointer}
      .ach-filter-pill.active{border-color:#38bdf8;background:#0369a1;color:#f0f9ff}

      /* Achievement Rows */
      .ach-card{display:flex;align-items:flex-start;gap:9px;padding:9px 10px;margin:0 5px;border-radius:10px;background:rgba(15,23,42,0.88);border:1px solid #334155;flex-shrink:0}
      .ach-card.unlocked{background:rgba(15,23,42,0.98);border-color:#475569}
      .ach-card.tier-hard.unlocked{border-color:rgba(251,191,36,0.65)}
      .ach-card.tier-impossible.unlocked{border-color:rgba(232,121,249,0.72)}
      .ach-card.tier-myth{border-color:rgba(244,63,94,0.45);background:linear-gradient(135deg,rgba(24,12,36,0.92),rgba(15,23,42,0.95))}
      .ach-card.tier-myth.unlocked{border-color:#fde047;box-shadow:0 0 14px rgba(250,204,21,0.2)}
      .ach-card.tier-platinum{border-color:rgba(165,243,252,0.6);background:linear-gradient(135deg,rgba(8,47,73,0.92),rgba(46,16,101,0.92))}
      .ach-icon-cell{width:40px;height:40px;border-radius:9px;background:#020617;border:1px solid #334155;display:flex;align-items:center;justify-content:center;font-size:1.25rem;flex-shrink:0}
      .ach-card:not(.unlocked) .ach-icon-cell{opacity:0.55;filter:grayscale(0.6)}
      .ach-info-cell{flex:1;min-width:0}
      .ach-title-line{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
      .ach-name{font-size:0.79rem;font-weight:900;color:#f8fafc}
      .ach-tier-tag{font-size:0.56rem;font-weight:900;letter-spacing:0.5px;padding:1px 6px;border-radius:999px;border:1px solid currentColor}
      .ach-desc{font-size:0.69rem;color:#cbd5e1;margin-top:2px;line-height:1.3}
      .ach-orin-whisper{font-size:0.69rem;color:#e9d5ff;font-style:italic;margin-top:3px;line-height:1.35}
      .ach-reward-line{font-size:0.64rem;font-weight:800;color:#fde047;margin-top:4px}
      .ach-prog-mini{display:flex;align-items:center;gap:6px;margin-top:5px}
      .ach-prog-mini .ach-bar-track{height:5px;flex:1}
      .ach-prog-num{font-size:0.6rem;font-weight:800;color:#94a3b8;min-width:42px;text-align:right}
      .ach-claim-btn{padding:6px 10px;border-radius:8px;border:1px solid #fde047;background:linear-gradient(180deg,#f59e0b,#b45309);color:#090d16;font-size:0.66rem;font-weight:900;cursor:pointer;flex-shrink:0;align-self:center;box-shadow:0 0 12px rgba(245,158,11,0.45)}
      .ach-claimed-pill{font-size:0.6rem;font-weight:900;color:#4ade80;padding:3px 7px;border-radius:6px;border:1px solid rgba(74,222,128,0.4);background:rgba(20,83,45,0.35);align-self:center;flex-shrink:0}

      /* Leaderboard Rows & Dossier */
      .lb-row{position:relative;overflow:hidden;flex-shrink:0;min-height:102px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:5px;padding:13px 15px;border-radius:11px;background:rgba(15,23,42,0.92);border:2px solid #334155;cursor:pointer;transition:border-color 0.15s ease,transform 0.12s ease}
      .lb-row:hover{border-color:#fbbf24}
      .lb-row.plat-row{border-color:#a5f3fc;background:linear-gradient(135deg,rgba(8,47,73,0.92),rgba(30,27,75,0.94))}
      .lb-rank{min-width:24px;font-size:0.86rem;font-weight:900;color:#fde047;text-align:left;flex-shrink:0;text-shadow:0 1px 4px rgba(0,0,0,0.9)}
      .lb-badge{width:34px;height:34px;border-radius:8px;background:#020617;border:1px solid #475569;display:flex;align-items:center;justify-content:center;font-size:1.15rem;flex-shrink:0}
      .lb-main{flex:1;min-width:0}
      .lb-name-line{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
      .lb-name{font-size:0.88rem;font-weight:900;color:#f8fafc;letter-spacing:0.2px;text-shadow:0 1px 4px rgba(0,0,0,0.95);line-height:1.2;word-break:break-word}
      .lb-plat-chip{font-size:0.54rem;font-weight:900;padding:1px 5px;border-radius:999px;background:linear-gradient(90deg,#a5f3fc,#f5d0fe);color:#090d16}
      .lb-sub{font-size:0.65rem;color:#94a3b8;margin-top:1px}
      .lb-score{text-align:right;flex-shrink:0}
      .lb-score-top{font-size:0.78rem;font-weight:900;color:#fde047}
      .lb-score-sub{font-size:0.62rem;color:#38bdf8;font-weight:700}
      .dossier-metrics-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
      .dossier-stat-box{background:rgba(2,6,23,0.76);border:1px solid rgba(148,163,184,0.35);border-radius:8px;padding:7px 8px}
      .dossier-stat-box span{display:block;font-size:0.6rem;color:#94a3b8;font-weight:700}
      .dossier-stat-box strong{display:block;font-size:0.8rem;color:#f8fafc;margin-top:2px}
    `;
    document.head.appendChild(st);
  }

  function injectHudButtons() {
    // 1. Title Screen top-bar Trophy/Leaderboard button
    const titleTopBar = document.querySelector("#ui-title .title-top-bar");
    if (titleTopBar && !document.getElementById("btn-title-achievements")) {
      const btn = document.createElement("button");
      btn.id = "btn-title-achievements";
      btn.type = "button";
      btn.className = "icon-pill-btn ach-hud-btn-rel";
      btn.title = "Trophies & Leaderboard";
      btn.setAttribute("aria-label", "Trophies & Leaderboard");
      btn.innerHTML = `🏆<span id="ach-dot-title" class="ach-notif-dot hidden">0</span>`;
      btn.onclick = () => openModal("trophies");
      titleTopBar.insertBefore(btn, titleTopBar.firstChild);
    }

    // 2. Board right-side rail Trophy/Leaderboard button (right above Settings)
    const boardSide = document.querySelector("#ui-board .board-side-controls");
    if (boardSide && !document.getElementById("btn-board-achievements")) {
      const btn = document.createElement("button");
      btn.id = "btn-board-achievements";
      btn.type = "button";
      btn.className = "cam-btn ach-hud-btn-rel";
      btn.title = "Trophies & Public Leaderboard";
      btn.innerHTML = `🏆<span id="ach-dot-board" class="ach-notif-dot hidden">0</span>`;
      btn.onclick = () => openModal("trophies");
      const settingsBtn = document.getElementById("btn-board-settings");
      if (settingsBtn) boardSide.insertBefore(btn, settingsBtn);
      else boardSide.appendChild(btn);
    }

    // 3. Ensure Debug Menu always has "Unlock All 10 Callsign Fonts" button (even if index.html is cached!)
    const modalDbg = document.getElementById("modal-debug");
    if (modalDbg && !document.getElementById("dbg-grant-fonts")) {
      const btn = document.createElement("button");
      btn.id = "dbg-grant-fonts";
      btn.type = "button";
      btn.className = "debug-action-btn gold";
      btn.style.gridColumn = "1 / -1";
      btn.innerHTML = "✒️ Unlock All 10 Callsign Fonts";
      btn.onclick = () => {
        modalDbg.classList.add("hidden");
        modalDbg.style.display = "none";
        debugUnlockAllFonts();
      };
      const cosBtn = document.getElementById("dbg-grant-cosmetics");
      if (cosBtn && cosBtn.parentElement) {
        cosBtn.parentElement.insertBefore(btn, cosBtn);
      } else {
        const grids = modalDbg.querySelectorAll(".debug-btn-grid");
        const targetGrid = grids.length ? grids[grids.length - 1] : modalDbg.querySelector(".debug-modal-body");
        if (targetGrid) targetGrid.insertBefore(btn, targetGrid.firstChild);
      }
    }

    updateHudNotificationDots();
  }

  function updateHudNotificationDots() {
    const cnt = getUnclaimedCount();
    ["ach-dot-title", "ach-dot-board"].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (cnt > 0) {
        el.textContent = String(cnt);
        el.classList.remove("hidden");
      } else {
        el.classList.add("hidden");
      }
    });
  }

  function ensureModalDom() {
    let modal = document.getElementById("modal-achievements");
    if (modal) return modal;
    const host = document.getElementById("game-shell") || document.body;
    modal = document.createElement("div");
    modal.id = "modal-achievements";
    modal.className = "modal-backdrop hidden";
    modal.style.display = "none";
    modal.style.zIndex = "122";
    modal.innerHTML = `
      <div class="modal-card ach-modal-card">
        <div class="modal-header">
          <span>🏆 ASTRAL TROPHY HALL</span>
          <button id="btn-close-achievements" type="button" class="modal-close-btn">✕</button>
        </div>
        <div class="ach-main-tabs">
          <button type="button" id="ach-tab-trophies" class="ach-main-tab-btn active">🏆 MY TROPHIES</button>
          <button type="button" id="ach-tab-leaderboard" class="ach-main-tab-btn">🌐 LEADERBOARD</button>
        </div>
        <div id="ach-modal-body" class="ach-scroll-body"></div>
      </div>
    `;
    host.appendChild(modal);

    document.getElementById("btn-close-achievements").onclick = closeModal;
    modal.addEventListener("click", (ev) => {
      if (ev.target === modal) closeModal();
    });
    document.getElementById("ach-tab-trophies").onclick = () => {
      activeMainTab = "trophies";
      inspectedProfile = null;
      renderModal();
    };
    document.getElementById("ach-tab-leaderboard").onclick = () => {
      activeMainTab = "leaderboard";
      inspectedProfile = null;
      loadAndRenderLeaderboard();
    };
    return modal;
  }

  async function loadAndRenderLeaderboard() {
    leaderboardLoading = true;
    leaderboardError = "";
    renderModal();
    if (getLoggedInUser()) {
      await syncPublicProfileNow();
    }
    const res = await fetchLeaderboardProfiles();
    leaderboardLoading = false;
    if (!res.ok) leaderboardError = res.error || "Unable to load leaderboard.";
    renderModal();
  }

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderMyTrophiesTab(bodyEl) {
    const sd = getSave();
    const a = ensureAchievementState(sd);
    if (!sd || !a) {
      bodyEl.innerHTML = `<div class="modal-desc">Start or load a game to track achievements.</div>`;
      return;
    }

    const metrics = computeLiveMetrics(sd);
    const unlockedTotal = Object.keys(a.unlocked).filter(id => Boolean(ACH_BY_ID[id])).length;
    const unclaimedCnt = getUnclaimedCount(sd);
    const pct = Math.min(100, Math.round((unlockedTotal / ACHIEVEMENTS.length) * 100));
    const { badges, titles } = getUnlockedBadgesAndTitles(sd);
    ensureCallsignGoogleFontsLoaded();
    const frames = getUnlockedFrames(sd);
    const backgrounds = getUnlockedBackgrounds(sd);
    const unlockedFonts = getUnlockedCallsignFonts(sd);
    const user = getLoggedInUser();
    if (!frames.some(f => f.id === a.profile.equippedFrame)) a.profile.equippedFrame = "default";
    if (!backgrounds.some(b => b.id === a.profile.equippedBackground)) a.profile.equippedBackground = "default";
    if (!unlockedFonts.some(f => f.id === a.profile.equippedFont)) a.profile.equippedFont = "default";
    if (!CALLSIGN_COLOR_CATALOG.some(c => c.id === a.profile.equippedColor)) a.profile.equippedColor = "ivory";
    if (!badges.some(b => b.icon === a.profile.equippedBadge)) a.profile.equippedBadge = "🏆";
    if (!titles.includes(a.profile.equippedTitle)) a.profile.equippedTitle = "Astral Traveler";
    if (!draftProfile) {
      draftProfile = {
        callsign: a.profile.callsign || sanitizeCallsign("", (user && user.email) || ""),
        equippedBadge: a.profile.equippedBadge || "🏆",
        equippedTitle: a.profile.equippedTitle || "Astral Traveler",
        equippedFrame: a.profile.equippedFrame || "default",
        equippedBackground: a.profile.equippedBackground || "default",
        equippedFont: a.profile.equippedFont || "default",
        equippedColor: a.profile.equippedColor || "ivory"
      };
    }
    const isDirty = (
      draftProfile.callsign !== (a.profile.callsign || sanitizeCallsign("", (user && user.email) || "")) ||
      draftProfile.equippedBadge !== (a.profile.equippedBadge || "🏆") ||
      draftProfile.equippedTitle !== (a.profile.equippedTitle || "Astral Traveler") ||
      draftProfile.equippedFrame !== (a.profile.equippedFrame || "default") ||
      draftProfile.equippedBackground !== (a.profile.equippedBackground || "default") ||
      draftProfile.equippedFont !== (a.profile.equippedFont || "default") ||
      draftProfile.equippedColor !== (a.profile.equippedColor || "ivory")
    );
    const shownCallsign = sanitizeCallsign(draftProfile.callsign, (user && user.email) || "");
    const hasGoldPlate = draftProfile.equippedFrame === "gold" || (draftProfile.equippedFrame === "default" && Boolean(a.unlocked.ach_105));
    const hasPlatSeal = draftProfile.equippedFrame === "platinum" || (draftProfile.equippedFrame === "default" && Boolean(a.unlocked.ach_106));

    // Unlocked Mythic Perks Toggle Block
    const unlockedPerkRows = [
      a.claimed.ach_102 ? { key: "overtemper_plus7", label: "🛡️ +7 Forge Over-Temper Cap" } : null,
      a.claimed.ach_104 ? { key: "astral_overclock", label: "⚡ Astral Overclock (+100 LB & 4x Speed)" } : null,
      a.claimed.ach_105 ? { key: "barnaby_50_off",   label: "🌑 Endless Treasury (50% Off Barnaby)" } : null
    ].filter(Boolean);

    const perksHtml = unlockedPerkRows.length > 0
      ? `
        <div style="border-top:1px solid #334155;padding-top:6px;display:flex;flex-direction:column;gap:4px;">
          <div style="font-size:0.62rem;font-weight:900;color:#fde047;">✦ MYTHIC PERK TOGGLES</div>
          ${unlockedPerkRows.map(pk => {
            const on = a.perksEnabled[pk.key] !== false;
            return `
              <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.68rem;color:#e2e8f0;">
                <span>${pk.label}</span>
                <button type="button" class="hud-chip-btn btn-toggle-myth-perk" data-pkey="${pk.key}" style="padding:2px 8px;font-size:0.62rem;">${on ? "ON" : "OFF"}</button>
              </div>
            `;
          }).join("")}
        </div>
      `
      : "";

    const filters = [
      { id: "all",          label: `All (${ACHIEVEMENTS.length})` },
      { id: "unclaimed",    label: `Claimable (${unclaimedCnt})` },
      { id: "regular",      label: "Regular (40)" },
      { id: "intermediate", label: "Interm. (30)" },
      { id: "hard",         label: "Hard (20)" },
      { id: "impossible",   label: "Impossible (10)" },
      { id: "myth",         label: "✦ Myths (6)" }
    ];

    const filtered = ACHIEVEMENTS.filter(ach => {
      if (activeTierFilter === "all") return true;
      if (activeTierFilter === "unclaimed") return Boolean(a.unlocked[ach.id] && !a.claimed[ach.id]);
      if (activeTierFilter === "myth") return ach.tier === "myth" || ach.tier === "platinum";
      return ach.tier === activeTierFilter;
    });

    const cardsHtml = filtered.map(ach => {
      const isUnlocked = Boolean(a.unlocked[ach.id]);
      const isClaimed = Boolean(a.claimed[ach.id]);
      const isMasked = Boolean(ach.hidden && !isUnlocked);
      const tMeta = TIER_META[ach.tier] || TIER_META.regular;
      const prog = getAchievementProgress(ach, sd, metrics);
      const barPct = Math.max(0, Math.min(100, Math.round((prog.current / Math.max(1, prog.target)) * 100)));

      if (isMasked) {
        return `
          <div class="ach-card tier-${ach.tier}">
            <div class="ach-icon-cell">🔮</div>
            <div class="ach-info-cell">
              <div class="ach-title-line">
                <span class="ach-name">#${ach.num}. ???</span>
                <span class="ach-tier-tag" style="color:${tMeta.color};">${tMeta.label.toUpperCase()}</span>
              </div>
              <div class="ach-orin-whisper">${escapeHtml(ach.orinHint)}</div>
              <div class="ach-reward-line">✦ Mythic Spoils Await</div>
            </div>
          </div>
        `;
      }

      const actionHtml = isUnlocked
        ? (isClaimed
            ? `<span class="ach-claimed-pill">✓ CLAIMED</span>`
            : `<button type="button" class="ach-claim-btn" data-claim-id="${ach.id}">CLAIM</button>`)
        : "";

      return `
        <div class="ach-card tier-${ach.tier} ${isUnlocked ? "unlocked" : ""}">
          <div class="ach-icon-cell">${renderAchCardIconHtml(ach, 28)}</div>
          <div class="ach-info-cell">
            <div class="ach-title-line">
              <span class="ach-name">#${ach.num}. ${escapeHtml(ach.name)}</span>
              <span class="ach-tier-tag" style="color:${tMeta.color};">${tMeta.label.toUpperCase()}</span>
            </div>
            <div class="ach-desc">${escapeHtml(ach.desc)}</div>
            <div class="ach-reward-line">🎁 ${escapeHtml(formatRewardShort(ach.reward) || "Trophy Prestige")}</div>
            ${!isUnlocked && prog.target > 1 ? `
              <div class="ach-prog-mini">
                <div class="ach-bar-track"><div class="ach-bar-fill" style="width:${barPct}%"></div></div>
                <span class="ach-prog-num">${prog.current}/${prog.target}</span>
              </div>
            ` : ""}
          </div>
          ${actionHtml}
        </div>
      `;
    }).join("");

    const activeDraftFrame = draftProfile.equippedFrame || "default";
    const activeFrameMeta = getFrameMeta(activeDraftFrame);
    const activeDraftBg = draftProfile.equippedBackground || "default";
    const activeBgMeta = getBackgroundMeta(activeDraftBg);
    bodyEl.innerHTML = `
      <!-- 1. Standalone Framed Player Banner (Matches 2-Row Leaderboard Card + Frame-Matched CSS Backdrop) -->
      <div class="ach-player-banner-card ${activeDraftFrame !== "default" ? "has-custom-frame " : ""}${hasPlatSeal ? "plat-plate" : (hasGoldPlate ? "gold-plate" : "")}" style="${getFrameCardStyle(activeDraftFrame)}">
        ${renderFrameInnerBackdropHtml(activeDraftFrame)}
        ${renderFrameBannerOverlayHtml(activeDraftFrame)}
        <div class="np-top-line">
          <div class="np-name-group">
            <span class="ach-callsign-text" style="${getCallsignInlineStyle(draftProfile.equippedFont || "default", draftProfile.equippedColor || "ivory", 0.94)}">${escapeHtml(shownCallsign)}</span>
          </div>
          <div class="np-meta-right">
            <span style="font-size:0.63rem;color:#e2e8f0;font-weight:800;text-shadow:0 1px 3px #000;">Lv.${Number(sd.level || 1)}</span>
            ${hasPlatSeal ? `<span class="lb-plat-chip">💠 100%</span>` : ""}
          </div>
        </div>
        <div class="np-bottom-line">
          <div class="np-avatar-title">
            ${renderFramedAvatarHtml(draftProfile.equippedBadge || "🏆", "default", 34, 24)}
            <div style="min-width:0;display:flex;align-items:center;">${renderTitlePillHtml(draftProfile.equippedTitle || "Astral Traveler", true)}</div>
          </div>
          ${unclaimedCnt > 0
            ? `<button type="button" id="btn-ach-claim-all" class="ach-claim-btn" style="z-index:4;padding:6px 9px;font-size:0.62rem;white-space:nowrap;">CLAIM ALL (${unclaimedCnt})</button>`
            : `<div class="lb-score"><div class="lb-score-top">🏆 ${unlockedTotal}/${ACHIEVEMENTS.length}</div><div class="lb-score-sub">★ ${Number(sd.clearCount || 0)} Clear${Number(sd.clearCount || 0) === 1 ? "" : "s"}</div></div>`}
        </div>
      </div>

      <!-- 2. Visually Separated 3-Sub-Tab Customization Panel (3-Slice Unstretched Background + Deep Corner Safe Zones) -->
      <div class="ach-customize-bg-card ${activeDraftBg !== "default" ? "has-custom-bg" : ""}" style="margin-top:2px;${getBackgroundPanelStyle(activeDraftBg)}">
        ${renderBackgroundPanelArtHtml(activeDraftBg)}

        <div class="ach-cosmetic-subtabs">
          <button type="button" class="ach-cosmetic-subtab-btn ${activeCosmeticSubTab === "callsign" ? "active" : ""}" data-cos-subtab="callsign">✒️ CALLSIGN</button>
          <button type="button" class="ach-cosmetic-subtab-btn ${activeCosmeticSubTab === "honors" ? "active" : ""}" data-cos-subtab="honors">🏅 BADGE &amp; TITLE</button>
          <button type="button" class="ach-cosmetic-subtab-btn ${activeCosmeticSubTab === "scenery" ? "active" : ""}" data-cos-subtab="scenery">🖼️ FRAME &amp; SCENE</button>
        </div>

        <div class="ach-prof-controls">
          ${activeCosmeticSubTab === "callsign" ? `
            <div style="grid-column:1 / -1;">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.58rem;color:#cbd5e1;font-weight:800;margin-bottom:2px;text-shadow:0 1px 2px #000;">
                <span>PUBLIC CALLSIGN</span>
                <span style="color:#94a3b8;">Max 18 Chars</span>
              </div>
              <input id="ach-callsign-input" class="ach-input" maxlength="18" value="${escapeHtml(shownCallsign)}" placeholder="Enter callsign..." />
            </div>
            <div style="grid-column:1 / -1;">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.58rem;color:#cbd5e1;font-weight:800;margin-bottom:2px;text-shadow:0 1px 2px #000;">
                <span>INK COLOR (8 PRIMARY)</span>
                <span style="color:${getCallsignColorMeta(draftProfile.equippedColor).hex};">${escapeHtml(getCallsignColorMeta(draftProfile.equippedColor).label)}</span>
              </div>
              <div class="ach-color-strip-8">
                ${CALLSIGN_COLOR_CATALOG.map(c => `
                  <button type="button" class="ach-color-dot ${c.id === draftProfile.equippedColor ? "active" : ""}" data-cpick="${escapeHtml(c.id)}" title="${escapeHtml(c.label)}" style="background:${c.hex};color:${c.hex};"></button>
                `).join("")}
              </div>
            </div>
            <div style="grid-column:1 / -1;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;font-size:0.58rem;color:#cbd5e1;font-weight:800;margin-bottom:3px;text-shadow:0 1px 2px #000;">
                <span>FONT (${unlockedFonts.length}/${CALLSIGN_FONT_CATALOG.length})</span>
                <div style="display:flex;align-items:center;gap:5px;">
                  ${(window.ENABLE_DEBUG_MENU !== false && unlockedFonts.length < CALLSIGN_FONT_CATALOG.length)
                    ? `<button type="button" id="btn-ach-dbg-unlock-fonts" class="hud-chip-btn" style="padding:2px 7px;font-size:0.55rem;border-color:#fde047;color:#fef08a;">🛠️ UNLOCK ALL 10</button>`
                    : ""}
                  <span style="color:#fde047;">${escapeHtml(getCallsignFontMeta(draftProfile.equippedFont).label)}</span>
                </div>
              </div>
              <select id="ach-font-select" class="ach-select">
                ${unlockedFonts.map(f => `<option value="${escapeHtml(f.id)}" ${f.id === draftProfile.equippedFont ? "selected" : ""}>${escapeHtml(f.label)} (${escapeHtml(f.source)})</option>`).join("")}
              </select>
              <div class="ach-font-strip">
                ${CALLSIGN_FONT_CATALOG.map(f => {
                  const isUnl = unlockedFonts.some(u => u.id === f.id);
                  const isAct = f.id === draftProfile.equippedFont;
                  const sampleStyle = isUnl
                    ? getCallsignInlineStyle(f.id, draftProfile.equippedColor || "ivory", 0.78)
                    : `font-family:${f.family};font-weight:${f.weight};font-size:${(0.74 * Number(f.sizeEm || 1)).toFixed(2)}rem;letter-spacing:${f.letterSpacing};color:#94a3b8;${f.flairCss || ""}`;
                  return `
                    <button type="button" class="ach-font-chip ${isAct ? "active" : ""} ${isUnl ? "" : "locked"}" data-fontpick="${escapeHtml(f.id)}" data-fontunl="${isUnl ? "1" : "0"}" title="${escapeHtml(f.label)}: ${escapeHtml(f.unlockDesc)}">
                      <span style="${sampleStyle}">${isUnl ? escapeHtml(shownCallsign.slice(0, 12) || "Traveler") : `🔒 ${escapeHtml(f.label)}`}</span>
                      <span style="font-size:0.50rem;font-weight:800;color:${isUnl ? "#cbd5e1" : "#fbbf24"};">${escapeHtml(isUnl ? f.label : f.source)}</span>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>
          ` : ""}

          ${activeCosmeticSubTab === "honors" ? `
            <div style="grid-column:1 / -1;">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.58rem;color:#cbd5e1;font-weight:800;margin-bottom:2px;text-shadow:0 1px 2px #000;">
                <span>EQUIPPED BADGE (${badges.length})</span>
                <span style="color:#fde047;">${escapeHtml(getBadgePassive(draftProfile.equippedBadge).label)}</span>
              </div>
              <select id="ach-badge-select" class="ach-select">
                ${badges.map(b => `<option value="${escapeHtml(b.icon)}" ${b.icon === draftProfile.equippedBadge ? "selected" : ""}>${escapeHtml(b.label)} — ${escapeHtml(getBadgePassive(b.icon).label)}</option>`).join("")}
              </select>
            </div>
            <div class="ach-badge-grid-24">
              ${badges.map(b => `<button type="button" class="ach-badge-png-pick" data-bpick="${escapeHtml(b.icon)}" title="${escapeHtml(b.label)}: ${escapeHtml(getBadgePassive(b.icon).label)}" style="width:36px;height:36px;border-radius:8px;padding:3px;background:rgba(2,6,23,0.88);border:1.5px solid ${b.icon === draftProfile.equippedBadge ? "#fde047" : "#334155"};box-shadow:${b.icon === draftProfile.equippedBadge ? "0 0 10px rgba(250,204,21,0.45)" : "none"};display:flex;align-items:center;justify-content:center;cursor:pointer;">${renderBadgeIconHtml(b.icon, 25)}</button>`).join("")}
            </div>
            <div style="grid-column:1 / -1;">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.58rem;color:#cbd5e1;font-weight:800;margin-bottom:2px;text-shadow:0 1px 2px #000;">
                <span>TITLE (${titles.length} UNLOCKED)</span>
                <span style="color:#38bdf8;">${escapeHtml(getTitlePassive(draftProfile.equippedTitle).label)}</span>
              </div>
              <select id="ach-title-select" class="ach-select">
                ${titles.map(t => `<option value="${escapeHtml(t)}" ${t === draftProfile.equippedTitle ? "selected" : ""}>« ${escapeHtml(t)} » — ${escapeHtml(getTitlePassive(t).label)}</option>`).join("")}
              </select>
              <div style="display:flex;gap:5px;overflow-x:auto;padding:5px 1px 2px;-webkit-overflow-scrolling:touch;">
                ${titles.map(t => `<button type="button" class="ach-title-pill-pick" data-tpick="${escapeHtml(t)}" title="${escapeHtml(getTitlePassive(t).label)}" style="background:none;border:none;padding:0;cursor:pointer;flex-shrink:0;opacity:${t === draftProfile.equippedTitle ? "1" : "0.68"};transform:${t === draftProfile.equippedTitle ? "scale(1.03)" : "none"};">${renderTitlePillHtml(t, true)}</button>`).join("")}
              </div>
            </div>
          ` : ""}

          ${activeCosmeticSubTab === "scenery" ? `
            <div style="grid-column:1 / -1;">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.58rem;color:#cbd5e1;font-weight:800;margin-bottom:2px;text-shadow:0 1px 2px #000;">
                <span>NAMEPLATE FRAME (${frames.length}/${FRAME_CATALOG.length})</span>
                <span style="color:#fde047;">${escapeHtml(activeFrameMeta.label)}</span>
              </div>
              <select id="ach-frame-select" class="ach-select">
                ${frames.map(f => `<option value="${escapeHtml(f.id)}" ${f.id === draftProfile.equippedFrame ? "selected" : ""}>${escapeHtml(f.label)} — ${escapeHtml(f.passive.label)}</option>`).join("")}
              </select>
              <div class="ach-frame-strip">
                ${frames.map(f => `
                  <button type="button" class="ach-frame-swatch ${f.id !== "default" ? "has-custom-frame " : ""}${f.id === activeDraftFrame ? "active" : ""}" data-fpick="${escapeHtml(f.id)}" title="${escapeHtml(f.label)}: ${escapeHtml(f.passive.label)}" style="${f.id === "default" ? getFrameCardStyle(f.id) : `border-color:transparent;${getFrameBackdropInlineStyle(f.id)}`}">
                    ${(() => { const fc = getFrameImageCandidates(f); return fc.length ? `<img src="${fc[0]}" data-fallbacks="${fc.slice(1).join('|')}" alt="${escapeHtml(f.label)}" onload="window._autoTrimFrameImg&&window._autoTrimFrameImg(this);" onerror="var l=(this.dataset.fallbacks||'').split('|').filter(Boolean);if(l.length){this.dataset.fallbacks=l.slice(1).join('|');this.src=l[0];}else{this.style.display='none';}" />` : ""; })()}
                    <span>${escapeHtml(f.label)}</span>
                  </button>
                `).join("")}
              </div>
            </div>
            <div style="grid-column:1 / -1;">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.58rem;color:#cbd5e1;font-weight:800;margin-bottom:2px;text-shadow:0 1px 2px #000;">
                <span>PROFILE BACKGROUND (${backgrounds.length}/${BACKGROUND_CATALOG.length})</span>
                <span style="color:#38bdf8;">${escapeHtml(activeBgMeta.label)}</span>
              </div>
              <select id="ach-bg-select" class="ach-select">
                ${backgrounds.map(bg => `<option value="${escapeHtml(bg.id)}" ${bg.id === activeDraftBg ? "selected" : ""}>${escapeHtml(bg.label)} — ${escapeHtml(bg.passive.label)}</option>`).join("")}
              </select>
              <div class="ach-frame-strip">
                ${backgrounds.map(bg => {
                  const bgCands = getBackgroundImageCandidates(bg);
                  return `
                    <button type="button" class="ach-frame-swatch ach-bg-swatch ${bg.id === activeDraftBg ? "active" : ""}" data-bgpick="${escapeHtml(bg.id)}" title="${escapeHtml(bg.label)}: ${escapeHtml(bg.passive.label)}" style="${getBackgroundSwatchStyle(bg.id)}">
                      ${bgCands.length ? `<img src="${bgCands[0]}" data-fallbacks="${bgCands.slice(1).join('|')}" alt="${escapeHtml(bg.label)}" onload="window._autoTrimBgImg&&window._autoTrimBgImg(this);" onerror="var l=(this.dataset.fallbacks||'').split('|').filter(Boolean);if(l.length){this.dataset.fallbacks=l.slice(1).join('|');this.src=l[0];}else{this.style.display='none';}" />` : ""}
                      <span>${escapeHtml(bg.label)}</span>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>
          ` : ""}

          <div style="grid-column:1 / -1;display:flex;gap:6px;margin-top:2px;">
            <button type="button" id="btn-ach-save-profile" class="ach-claim-btn" style="flex:1;padding:7px;" ${isDirty ? "" : "disabled"}>${isDirty ? "💾 SAVE PROFILE" : "✓ SAVED"}</button>
            ${isDirty ? `<button type="button" id="btn-ach-revert-profile" class="hud-chip-btn">REVERT</button>` : ""}
          </div>
        </div>

        <div class="ach-master-bar-wrap">
          <div class="ach-master-bar-labels" style="text-shadow:0 1px 2px #000;">
            <span>Master Trophy Progress</span>
            <span>${unlockedTotal} / ${ACHIEVEMENTS.length} (${pct}%) • Best Die: ${Number(a.stats.bestDiceStreak || 0)}x</span>
          </div>
          <div class="ach-bar-track"><div class="ach-bar-fill" style="width:${pct}%"></div></div>
        </div>
        ${perksHtml}
      </div>

      <div class="ach-filter-row">
        ${filters.map(f => `<button type="button" class="ach-filter-pill ${activeTierFilter === f.id ? "active" : ""}" data-afilt="${f.id}">${f.label}</button>`).join("")}
      </div>

      <div style="display:flex;flex-direction:column;gap:7px;">
        ${cardsHtml || `<div class="modal-desc" style="text-align:center;padding:16px 0;">No achievements in this filter right now.</div>`}
      </div>
    `;

    // Bind 3 cosmetic sub-tabs
    bodyEl.querySelectorAll(".ach-cosmetic-subtab-btn[data-cos-subtab]").forEach(btn => {
      btn.onclick = () => {
        activeCosmeticSubTab = btn.dataset.cosSubtab || "callsign";
        renderModal();
      };
    });

    // Bind profile inputs (staged in draftProfile until SAVE is clicked)
    const csInput = document.getElementById("ach-callsign-input");
    if (csInput) {
      csInput.oninput = () => {
        draftProfile.callsign = csInput.value;
        const previewNameEl = bodyEl.querySelector(".ach-callsign-text");
        if (previewNameEl) {
          previewNameEl.textContent = sanitizeCallsign(csInput.value, (user && user.email) || "");
        }
        const saveBtnEl = document.getElementById("btn-ach-save-profile");
        if (saveBtnEl) {
          saveBtnEl.disabled = false;
          saveBtnEl.textContent = "💾 SAVE PROFILE";
        }
      };
    }
    bodyEl.querySelectorAll(".ach-color-dot[data-cpick]").forEach(btn => {
      btn.onclick = () => {
        draftProfile.equippedColor = btn.dataset.cpick || "ivory";
        renderModal();
      };
    });
    const dbgFontsInlineBtn = document.getElementById("btn-ach-dbg-unlock-fonts");
    if (dbgFontsInlineBtn) {
      dbgFontsInlineBtn.onclick = () => {
        debugUnlockAllFonts();
      };
    }
    const fontSel = document.getElementById("ach-font-select");
    if (fontSel) {
      fontSel.onchange = () => {
        draftProfile.equippedFont = fontSel.value || "default";
        renderModal();
      };
    }
    bodyEl.querySelectorAll(".ach-font-chip[data-fontpick]").forEach(btn => {
      btn.onclick = () => {
        const fid = btn.dataset.fontpick || "default";
        if (btn.dataset.fontunl !== "1") {
          const fm = getCallsignFontMeta(fid);
          if (typeof window.showToast === "function") window.showToast(`🔒 "${fm.label}" (${fm.source}): ${fm.unlockDesc}`);
          return;
        }
        draftProfile.equippedFont = fid;
        renderModal();
      };
    });
    const badgeSel = document.getElementById("ach-badge-select");
    if (badgeSel) {
      badgeSel.onchange = () => {
        draftProfile.equippedBadge = badgeSel.value || "🏆";
        renderModal();
      };
    }
    bodyEl.querySelectorAll(".ach-badge-png-pick").forEach(btn => {
      btn.onclick = () => {
        draftProfile.equippedBadge = btn.dataset.bpick || "🏆";
        renderModal();
      };
    });
    const titleSel = document.getElementById("ach-title-select");
    if (titleSel) {
      titleSel.onchange = () => {
        draftProfile.equippedTitle = titleSel.value || "Astral Traveler";
        renderModal();
      };
    }
    bodyEl.querySelectorAll(".ach-title-pill-pick").forEach(btn => {
      btn.onclick = () => {
        draftProfile.equippedTitle = btn.dataset.tpick || "Astral Traveler";
        renderModal();
      };
    });
    const frameSel = document.getElementById("ach-frame-select");
    if (frameSel) {
      frameSel.onchange = () => {
        draftProfile.equippedFrame = frameSel.value || "default";
        renderModal();
      };
    }
    bodyEl.querySelectorAll(".ach-frame-swatch[data-fpick]").forEach(btn => {
      btn.onclick = () => {
        draftProfile.equippedFrame = btn.dataset.fpick || "default";
        renderModal();
      };
    });
    const bgSel = document.getElementById("ach-bg-select");
    if (bgSel) {
      bgSel.onchange = () => {
        draftProfile.equippedBackground = bgSel.value || "default";
        renderModal();
      };
    }
    bodyEl.querySelectorAll(".ach-bg-swatch[data-bgpick]").forEach(btn => {
      btn.onclick = () => {
        draftProfile.equippedBackground = btn.dataset.bgpick || "default";
        renderModal();
      };
    });
    const saveProfBtn = document.getElementById("btn-ach-save-profile");
    if (saveProfBtn) {
      saveProfBtn.onclick = async () => {
        const liveInput = document.getElementById("ach-callsign-input");
        const rawCallsign = liveInput ? liveInput.value : draftProfile.callsign;
        const cleanCallsign = sanitizeCallsign(rawCallsign, (user && user.email) || "");
        const nowTs = Date.now();
        a.profile.callsign = cleanCallsign;
        a.profile.equippedBadge = draftProfile.equippedBadge || "🏆";
        a.profile.equippedTitle = draftProfile.equippedTitle || "Astral Traveler";
        a.profile.equippedFrame = draftProfile.equippedFrame || "default";
        a.profile.equippedBackground = draftProfile.equippedBackground || "default";
        a.profile.equippedFont = draftProfile.equippedFont || "default";
        a.profile.equippedColor = draftProfile.equippedColor || "ivory";
        a.profile._profileUpdatedAt = nowTs;
        try {
          const ovKey = (window.CloudSave && window.CloudSave.PROFILE_OVERRIDE_KEY) || "elementals_profile_override_v1";
          localStorage.setItem(ovKey, JSON.stringify({
            userId: user ? user.id : null,
            callsign: a.profile.callsign,
            equippedBadge: a.profile.equippedBadge,
            equippedTitle: a.profile.equippedTitle,
            equippedFrame: a.profile.equippedFrame,
            equippedBackground: a.profile.equippedBackground,
            equippedFont: a.profile.equippedFont,
            equippedColor: a.profile.equippedColor,
            updatedAt: nowTs
          }));
        } catch (_) {}
        draftProfile = null;
        saveProfBtn.disabled = true;
        saveProfBtn.textContent = "SAVING...";
        if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
        if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
        else persistAchievementSaveQuietly();
        if (window.CloudSave && typeof window.CloudSave.saveToCloud === "function" && user) {
          await window.CloudSave.saveToCloud(sd);
        }
        let syncNote = "💾 Profile saved!";
        if (user) {
          const pubRes = await syncPublicProfileNow();
          if (!pubRes.ok && pubRes.reason) {
            const msgLow = String(pubRes.reason).toLowerCase();
            if (msgLow.includes("unique") || msgLow.includes("duplicate")) {
              syncNote = "⚠️ That Callsign is already taken by another player — pick a unique Callsign!";
            } else {
              syncNote = `💾 Saved locally (Cloud note: ${pubRes.reason})`;
            }
          } else {
            syncNote = "💾 Callsign & Frame saved to Cloud Leaderboard!";
          }
        }
        if (typeof window.showToast === "function") window.showToast(syncNote);
        renderModal();
      };
    }
    const revertProfBtn = document.getElementById("btn-ach-revert-profile");
    if (revertProfBtn) {
      revertProfBtn.onclick = () => {
        draftProfile = null;
        renderModal();
      };
    }

    const claimAllBtn = document.getElementById("btn-ach-claim-all");
    if (claimAllBtn) {
      claimAllBtn.onclick = () => {
        const n = claimAllRewards();
        if (n > 0 && typeof window.showToast === "function") {
          window.showToast(`🏆 Claimed ${n} achievement reward${n === 1 ? "" : "s"}!`);
        }
        renderModal();
      };
    }

    bodyEl.querySelectorAll(".btn-toggle-myth-perk").forEach(btn => {
      btn.onclick = () => {
        const pk = btn.dataset.pkey;
        a.perksEnabled[pk] = a.perksEnabled[pk] === false;
        persistAchievementSaveQuietly();
        renderModal();
      };
    });

    bodyEl.querySelectorAll(".ach-filter-pill").forEach(btn => {
      btn.onclick = () => {
        activeTierFilter = btn.dataset.afilt || "all";
        renderModal();
      };
    });

    bodyEl.querySelectorAll("[data-claim-id]").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.claimId;
        const ach = ACH_BY_ID[id];
        if (claimReward(id) && ach && typeof window.showToast === "function") {
          window.showToast(`🎁 Claimed ${ach.name}: ${formatRewardShort(ach.reward)}`);
        }
        renderModal();
      };
    });
  }

  function renderPlayerDossierView(bodyEl, prof) {
    const sd = getSave();
    const viewerAch = ensureAchievementState(sd);
    const viewerUnlocked = (viewerAch && viewerAch.unlocked) || {};
    const theirIds = Array.isArray(prof.unlocked_ids) ? prof.unlocked_ids : [];
    const theirSet = new Set(theirIds);
    const m = (prof.metrics && typeof prof.metrics === "object") ? prof.metrics : {};

    const sbIcons = [
      { done: m.sb01, icon: "🔥", label: "Ignis-Prime" },
      { done: m.sb02, icon: "🐉", label: "Avaros" },
      { done: m.sb03, icon: "⏳", label: "Chronos-Null" },
      { done: m.sb04, icon: "🌀", label: "Primordial Zero" }
    ];

    const earnedCards = ACHIEVEMENTS
      .filter(ach => theirSet.has(ach.id))
      .sort((x, y) => (TIER_META[y.tier].rank - TIER_META[x.tier].rank) || (y.num - x.num))
      .map(ach => {
        const tMeta = TIER_META[ach.tier] || TIER_META.regular;
        // Word-of-mouth mystery rule: if this is a Hidden Myth (#101-#105) and the VIEWER hasn't unlocked it yet, keep the requirement masked!
        const maskForViewer = Boolean(ach.hidden && !viewerUnlocked[ach.id]);
        if (maskForViewer) {
          return `
            <div class="ach-card tier-myth unlocked">
              <div class="ach-icon-cell">🔮</div>
              <div class="ach-info-cell">
                <div class="ach-title-line">
                  <span class="ach-name">#${ach.num}. [Secret Myth Earned]</span>
                  <span class="ach-tier-tag" style="color:${tMeta.color};">ASTRAL MYTH</span>
                </div>
                <div class="ach-orin-whisper">${escapeHtml(ach.orinHint)}</div>
                <div class="ach-reward-line" style="color:#c084fc;">Unlock this myth yourself to reveal its true name &amp; trial.</div>
              </div>
            </div>
          `;
        }
        return `
          <div class="ach-card tier-${ach.tier} unlocked">
            <div class="ach-icon-cell">${renderAchCardIconHtml(ach, 28)}</div>
            <div class="ach-info-cell">
              <div class="ach-title-line">
                <span class="ach-name">#${ach.num}. ${escapeHtml(ach.name)}</span>
                <span class="ach-tier-tag" style="color:${tMeta.color};">${tMeta.label.toUpperCase()}</span>
              </div>
              <div class="ach-desc">${escapeHtml(ach.desc)}</div>
            </div>
          </div>
        `;
      }).join("");

    bodyEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <button type="button" id="btn-dossier-back" class="hud-chip-btn">◀ BACK TO LEADERBOARD</button>
        <span style="font-size:0.65rem;color:#94a3b8;">Updated ${prof.updated_at ? new Date(prof.updated_at).toLocaleDateString() : "Recently"}</span>
      </div>

      ${(() => {
        const pFrame = resolveRowFrameId(prof);
        const pBg = resolveRowBackgroundId(prof);
        const pFont = resolveRowFontId(prof);
        const pColor = resolveRowColorId(prof);
        return `
      <div class="ach-player-banner-card ${pFrame !== "default" ? "has-custom-frame " : ""}${prof.has_platinum_seal ? "plat-plate" : (prof.has_gold_nameplate ? "gold-plate" : "")}" style="${getFrameCardStyle(pFrame)}">
        ${renderFrameInnerBackdropHtml(pFrame)}
        ${renderFrameBannerOverlayHtml(pFrame)}
        <div class="np-top-line">
          <div class="np-name-group">
            <span class="ach-callsign-text" style="${getCallsignInlineStyle(pFont, pColor, 0.94)}">${escapeHtml(prof.callsign || "Traveler")}</span>
          </div>
          <div class="np-meta-right">
            <span style="font-size:0.63rem;color:#e2e8f0;font-weight:800;text-shadow:0 1px 3px #000;">Lv.${Number(prof.party_level || 1)}</span>
            ${prof.has_platinum_seal || pFrame === "platinum" ? `<span class="lb-plat-chip">💠 100%</span>` : ""}
          </div>
        </div>
        <div class="np-bottom-line">
          <div class="np-avatar-title">
            ${renderFramedAvatarHtml(prof.equipped_badge || "🏆", "default", 34, 24)}
            <div style="min-width:0;display:flex;align-items:center;">${renderTitlePillHtml(prof.equipped_title || "Astral Traveler", true)}</div>
          </div>
          <div class="lb-score">
            <div class="lb-score-top">🏆 ${Number(prof.achievement_count || theirIds.length)}/${ACHIEVEMENTS.length}</div>
            <div class="lb-score-sub">${escapeHtml(prof.highest_difficulty || "Standard")}</div>
          </div>
        </div>
      </div>

      <div class="ach-customize-bg-card ${pBg !== "default" ? "has-custom-bg" : ""}" style="margin-top:2px;${getBackgroundPanelStyle(pBg)}">
        ${renderBackgroundPanelArtHtml(pBg)}
        <div class="dossier-metrics-grid">`;
      })()}
          <div class="dossier-stat-box">
            <span>CAMPAIGNS CLEARED</span>
            <strong>★ ${Number(prof.clear_count || 0)} Clears</strong>
          </div>
          <div class="dossier-stat-box">
            <span>OTHER REALM SOVEREIGNS</span>
            <strong>${sbIcons.map(s => `<span title="${s.label}" style="opacity:${s.done ? "1" : "0.25"};margin-right:4px;">${s.icon}</span>`).join("")}</strong>
          </div>
          <div class="dossier-stat-box">
            <span>WEAPONS &amp; RELICS</span>
            <strong>⚔️ ${Number(m.weaponsUnlocked || 0)}/${Number(m.weaponsTotal || 56)} • 🔮 ${Number(m.relicsUnlocked || 0)}/${Number(m.relicsTotal || 36)}</strong>
          </div>
          <div class="dossier-stat-box">
            <span>ARMOR &amp; +5 FORGE SLOTS</span>
            <strong>🛡️ ${Number(m.armorUnlocked || 0)}/${Number(m.armorTotal || 468)} • 🔨 ${Number(m.temperedPlus5 || 0)}/40</strong>
          </div>
          <div class="dossier-stat-box">
            <span>BEST SAME-DIE STREAK</span>
            <strong>🎲 ${Number(m.bestDiceStreak || 0)}x Consecutive</strong>
          </div>
          <div class="dossier-stat-box">
            <span>NAT 20s • COMBOS • MIMICS</span>
            <strong>🎯 ${Number(m.combatNat20s || 0)} • 💥 ${Number(m.primerCombos || 0)} • 👹 ${Number(m.mimicsSlain || 0)}</strong>
          </div>
        </div>
      </div>

      <div style="font-size:0.72rem;font-weight:900;color:#fde047;margin-top:2px;">EARNED ACHIEVEMENTS (${theirIds.length})</div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        ${earnedCards || `<div class="modal-desc">No achievements synced yet.</div>`}
      </div>
    `;

    document.getElementById("btn-dossier-back").onclick = () => {
      inspectedProfile = null;
      renderModal();
    };
  }

  function renderLeaderboardTab(bodyEl) {
    if (inspectedProfile) {
      renderPlayerDossierView(bodyEl, inspectedProfile);
      return;
    }

    const user = getLoggedInUser();
    const syncBannerHtml = user
      ? `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(15,23,42,0.9);border:1px solid #334155;border-radius:9px;padding:7px 10px;">
          <span style="font-size:0.68rem;color:#cbd5e1;">Tap any player to inspect their Trophy Showcase &amp; Armory metrics.</span>
          <button type="button" id="btn-lb-sync-now" class="hud-chip-btn" style="white-space:nowrap;">☁️ SYNC MY CARD</button>
        </div>
      `
      : `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(15,23,42,0.9);border:1px solid #475569;border-radius:9px;padding:8px 10px;">
          <span style="font-size:0.68rem;color:#cbd5e1;">Log in via <strong>SAVE / LOAD</strong> to publish your Callsign &amp; Trophies to the global Leaderboard!</span>
          <button type="button" id="btn-lb-refresh" class="hud-chip-btn">↻ REFRESH</button>
        </div>
      `;

    if (leaderboardLoading) {
      bodyEl.innerHTML = `${syncBannerHtml}<div class="modal-desc" style="text-align:center;padding:24px 0;">🌐 Consulting the Astral Archives...</div>`;
      return;
    }

    if (leaderboardError) {
      bodyEl.innerHTML = `
        ${syncBannerHtml}
        <div class="ach-profile-card">
          <div style="font-size:0.76rem;font-weight:900;color:#f87171;">⚠️ Leaderboard Table Not Ready Yet</div>
          <div class="modal-desc">Run <code>supabase_leaderboard.sql</code> in your Supabase SQL Editor to activate public profiles (${escapeHtml(leaderboardError)}).</div>
        </div>
      `;
    } else if (!leaderboardRowsCache.length) {
      bodyEl.innerHTML = `
        ${syncBannerHtml}
        <div class="modal-desc" style="text-align:center;padding:24px 0;">No travelers on the board yet — sign in &amp; tap <strong>SYNC MY CARD</strong> to claim Rank #1!</div>
      `;
    } else {
      const listHtml = leaderboardRowsCache.map((row, idx) => {
        const rank = idx + 1;
        const medal = rank === 1 ? "🥇" : (rank === 2 ? "🥈" : (rank === 3 ? "🥉" : `#${rank}`));
        const isMe = user && row.user_id === user.id;
        const localProf = isMe && ensureAchievementState(getSave()) ? ensureAchievementState(getSave()).profile : null;
        const rowFrameId = localProf ? (localProf.equippedFrame || resolveRowFrameId(row)) : resolveRowFrameId(row);
        const rowFontId = localProf ? (localProf.equippedFont || resolveRowFontId(row)) : resolveRowFontId(row);
        const rowColorId = localProf ? (localProf.equippedColor || resolveRowColorId(row)) : resolveRowColorId(row);
        return `
          <div class="lb-row ${rowFrameId !== "default" ? "has-custom-frame " : ""}${row.has_platinum_seal ? "plat-row" : ""}" data-lb-idx="${idx}" style="${getFrameCardStyle(rowFrameId)}${isMe && rowFrameId === "default" ? "outline:1.5px solid #38bdf8;" : ""}">
            ${renderFrameInnerBackdropHtml(rowFrameId)}
            ${renderFrameBannerOverlayHtml(rowFrameId)}
            <div class="np-top-line">
              <div class="np-name-group">
                <div class="lb-rank">${medal}</div>
                <span class="lb-name" style="${getCallsignInlineStyle(rowFontId, rowColorId, 0.90)}">${escapeHtml(row.callsign || "Traveler")}${isMe ? " (You)" : ""}</span>
              </div>
              <div class="np-meta-right">
                <span style="font-size:0.61rem;color:#e2e8f0;font-weight:800;text-shadow:0 1px 3px #000;">Lv.${Number(row.party_level || 1)}</span>
                ${row.has_platinum_seal || rowFrameId === "platinum" ? `<span class="lb-plat-chip">💠 100%</span>` : ""}
              </div>
            </div>
            <div class="np-bottom-line">
              <div class="np-avatar-title">
                ${renderFramedAvatarHtml(row.equipped_badge || "🏆", "default", 32, 22)}
                <div class="lb-sub" style="display:flex;align-items:center;min-width:0;">${renderTitlePillHtml(row.equipped_title || "Astral Traveler", true)}</div>
              </div>
              <div class="lb-score">
                <div class="lb-score-top">🏆 ${Number(row.achievement_count || 0)}/${ACHIEVEMENTS.length}</div>
                <div class="lb-score-sub">★ ${Number(row.clear_count || 0)} Clear${Number(row.clear_count || 0) === 1 ? "" : "s"}</div>
              </div>
            </div>
          </div>
        `;
      }).join("");

      bodyEl.innerHTML = `${syncBannerHtml}<div style="display:flex;flex-direction:column;gap:6px;">${listHtml}</div>`;
    }

    const syncBtn = document.getElementById("btn-lb-sync-now");
    if (syncBtn) {
      syncBtn.onclick = async () => {
        syncBtn.disabled = true;
        syncBtn.textContent = "SYNCING...";
        evaluateAll({ silent: true });
        const r = await syncPublicProfileNow();
        if (r.ok && typeof window.showToast === "function") window.showToast("☁️ Public Trophy Card updated!");
        else if (!r.ok && typeof window.showToast === "function") window.showToast(`⚠️ Sync error: ${r.reason}`);
        await loadAndRenderLeaderboard();
      };
    }
    const refBtn = document.getElementById("btn-lb-refresh");
    if (refBtn) refBtn.onclick = () => loadAndRenderLeaderboard();

    bodyEl.querySelectorAll(".lb-row").forEach(rowEl => {
      rowEl.onclick = () => {
        const picked = leaderboardRowsCache[Number(rowEl.dataset.lbIdx)];
        if (picked) {
          inspectedProfile = picked;
          renderModal();
        }
      };
    });
  }

  function renderModal() {
    const modal = ensureModalDom();
    if (!modal) return;
    document.getElementById("ach-tab-trophies").classList.toggle("active", activeMainTab === "trophies");
    document.getElementById("ach-tab-leaderboard").classList.toggle("active", activeMainTab === "leaderboard");
    const bodyEl = document.getElementById("ach-modal-body");
    if (!bodyEl) return;
    if (activeMainTab === "leaderboard") renderLeaderboardTab(bodyEl);
    else renderMyTrophiesTab(bodyEl);
  }

  function openModal(tab = "trophies") {
    injectStyles();
    evaluateAll({ silent: false });
    const modal = ensureModalDom();
    activeMainTab = tab === "leaderboard" ? "leaderboard" : "trophies";
    inspectedProfile = null;
    modal.classList.remove("hidden");
    modal.style.display = "flex";
    if (activeMainTab === "leaderboard") loadAndRenderLeaderboard();
    else renderModal();
  }

  function closeModal() {
    draftProfile = null;
    const modal = document.getElementById("modal-achievements");
    if (modal) {
      modal.classList.add("hidden");
      modal.style.display = "none";
    }
  }

  // ==================== AUTOMATIC SAVE & CLOUD WRAPPERS ====================
  function hookGlobalSavePipelines() {
    // Wrap writeLocalSave so state-driven milestones (Levels, Rubies, Armory, Forge, Clears, Superbosses) evaluate automatically
    if (typeof window.writeLocalSave === "function" && !window.writeLocalSave._achWrapped) {
      const origWrite = window.writeLocalSave;
      const wrappedWrite = function (dataObj) {
        const res = origWrite.apply(this, arguments);
        try {
          evaluateAll({ silent: false });
          schedulePublicProfileSync();
        } catch (_) {}
        return res;
      };
      wrappedWrite._achWrapped = true;
      window.writeLocalSave = wrappedWrite;
    }

    // Wrap CloudSave.saveToCloud so syncing cloud saves also updates public player_profiles
    if (window.CloudSave && typeof window.CloudSave.saveToCloud === "function" && !window.CloudSave.saveToCloud._achWrapped) {
      const origCloud = window.CloudSave.saveToCloud;
      const wrappedCloud = async function (dataObj) {
        const res = await origCloud.apply(this, arguments);
        try { await syncPublicProfileNow(); } catch (_) {}
        return res;
      };
      wrappedCloud._achWrapped = true;
      window.CloudSave.saveToCloud = wrappedCloud;
    }

    purgeLegacyT14Weapons(getSave());
  }

  function bootstrap() {
    injectStyles();
    injectHudButtons();
    hookGlobalSavePipelines();
    // Run initial silent/live sync once GameData & saveData finish booting
    setTimeout(() => {
      injectHudButtons();
      hookGlobalSavePipelines();
      const sd = getSave();
      if (sd) {
        syncMythicRewardCatalog(sd);
        evaluateAll({ silent: true });
        updateHudNotificationDots();
      }
    }, 900);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }


  function grantAllCosmetics() {
    const sd = getSave();
    const a = ensureAchievementState(sd);
    if (!sd || !a) return 0;
    const now = new Date().toISOString();
    let count = 0;
    ACHIEVEMENTS.forEach(ach => {
      if (!a.unlocked[ach.id]) {
        a.unlocked[ach.id] = now;
        count++;
      }
    });
    CALLSIGN_FONT_CATALOG.forEach(f => { a.unlockedFonts[f.id] = true; });
    syncMythicRewardCatalog(sd);
    persistAchievementSaveQuietly();
    updateHudNotificationDots();
    if (typeof window.showToast === "function") {
      window.showToast(`🏆 Unlocked all ${ACHIEVEMENTS.length} Trophies, Titles, Badges, Frames & Backgrounds!`);
    }
    return count;
  }

  window.AchievementSystem = {
    ACHIEVEMENTS,
    evaluateAll,
    unlockAchievement,
    claimReward,
    claimAllRewards,
    incrementStat,
    recordBoardRoll,
    recordCombatEvent,
    recordBattleVictory,
    recordCampfireRest,
    recordEventCard,
    recordNewCampaignStart,
    recordChestOpened: () => incrementStat("chestsOpened", 1, true),
    recordBranchChosen: () => incrementStat("branchesChosen", 1, true),
    recordShopVisited: () => incrementStat("shopsVisited", 1, true),
    recordShopSpend: (amt) => incrementStat("rubiesSpentShop", Number(amt || 0), true),
    recordPeddlerDeal: () => incrementStat("peddlerDeals", 1, true),
    recordBoardUtilityUsed: () => incrementStat("boardUtilsUsed", 1, true),
    getMaxTemperCap,
    getStartingLbBonus,
    isTurbo4xUnlocked,
    getBarnabyDiscountMult,
    syncPublicProfileNow,
    openModal,
    closeModal,
    getUnclaimedCount,
    grantAllCosmetics,
    getEquippedCosmeticPassives,
    getBadgePassive,
    getTitlePassive,
    BADGE_PASSIVES,
    TITLE_PASSIVES,
    FRAME_CATALOG,
    getFramePassive,
    getFrameMeta,
    getFrameBackdropInlineStyle,
    BACKGROUND_CATALOG,
    getBackgroundPassive,
    getBackgroundMeta,
    getUnlockedBackgrounds,
    BADGE_ICON_FILES,
    renderBadgeIconHtml,
    TITLE_VISUAL_STYLES,
    getTitleVisualStyle,
    renderTitlePillHtml,
    CALLSIGN_FONT_CATALOG,
    CALLSIGN_COLOR_CATALOG,
    getCallsignFontMeta,
    getCallsignColorMeta,
    checkAndUnlockCallsignFonts,
    isCallsignFontUnlocked,
    getUnlockedCallsignFonts,
    getOwlWagerFontStatus,
    getCallsignInlineStyle,
    debugUnlockAllFonts
  };
})();
