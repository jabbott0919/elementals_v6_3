// other_realm.js — Elementals v7.3.0 "The Other Realm" Interactive Animated Hub (Exact Island Alignment + 0.5s Cross-Fade Loop) & 4 Mythic Relics
(function () {
  const OR_ICON_BASE = "assets/ui/icons/";
  const OR_VIDEO_HUB = "assets/videos/bg_other_realm_loop.mp4";
  const OR_VIDEO_HUT = "assets/videos/bg_orin_hut_loop.mp4";
  const HUT_FADE_SEC = 0.5;

  const MYTHIC_RELICS = [
    {
      relic_id: "rel_33",
      item_id: "rel_33",
      relic_name: "Halo of the Fallen Sun",
      item_name: "Halo of the Fallen Sun",
      element: "Fire",
      rarity: "Mythic",
      is_mythic_superboss: "True",
      primary_stat_key: "fire_holy_mythic_pct",
      primary_stat_val: 0.25,
      passive_hook_key: "mythic_fallen_sun",
      passive_hook_val: 0.50,
      effect_description: "MYTHIC: Basic & Accurate Attacks strike twice (+50% Solar splash & +10 LB), +25% Fire/Holy DMG, and Limit Breaks consume 50% of their LB gauge cost."
    },
    {
      relic_id: "rel_34",
      item_id: "rel_34",
      relic_name: "Crown of the Gilded Wyrm",
      item_name: "Crown of the Gilded Wyrm",
      element: "Earth",
      rarity: "Mythic",
      is_mythic_superboss: "True",
      primary_stat_key: "start_shield_hp_pct",
      primary_stat_val: 0.40,
      passive_hook_key: "mythic_gilded_wyrm",
      passive_hook_val: 0.01,
      effect_description: "MYTHIC: +1% All DMG, P.DEF & M.DEF per 100 Rubies held (up to +50%), 40% Max HP start barrier, 2x battle Ruby spoils, and -25% Shop & Forge costs."
    },
    {
      relic_id: "rel_35",
      item_id: "rel_35",
      relic_name: "Singularity Chronometer",
      item_name: "Singularity Chronometer",
      element: "Lightning",
      rarity: "Mythic",
      is_mythic_superboss: "True",
      primary_stat_key: "spd_pct",
      primary_stat_val: 0.40,
      passive_hook_key: "mythic_chronometer",
      passive_hook_val: 200,
      effect_description: "MYTHIC: +40% SPD, start every battle at 200+ LB (SUPER!! ready), halve all Spell MP costs, and gain 1 instant bonus turn on your first Spell each round."
    },
    {
      relic_id: "rel_36",
      item_id: "rel_36",
      relic_name: "Heart of the Tenth Eclipse",
      item_name: "Heart of the Tenth Eclipse",
      element: "Void",
      rarity: "Mythic",
      is_mythic_superboss: "True",
      primary_stat_key: "all_ele_res_pct",
      primary_stat_val: 0.20,
      passive_hook_key: "mythic_tenth_eclipse",
      passive_hook_val: 1.50,
      effect_description: "MYTHIC: Elemental hits automatically Prime & Detonate (1.50x Eclipse burst), debuff immunity, and once-per-battle full-party 100% HP/MP revive + Void blast."
    },
    {
      relic_id: "REL_ORIN_TEA",
      item_id: "REL_ORIN_TEA",
      relic_name: "Cup of Orin's Tea",
      item_name: "Cup of Orin's Tea",
      element: "All",
      rarity: "Pinnacle Sovereign",
      is_mythic_superboss: "True",
      hidden_myth_reward: true,
      primary_stat_key: "all_ele_res_pct",
      primary_stat_val: 0.20,
      passive_hook_key: "orin_teacup_sovereign",
      passive_hook_val: 0.25,
      effect_description: "PINNACLE TROPHY: +25% All Core Stats, +20% All Elemental DMG & All Elemental RES, 0 MP Summon Calls + +50 Starting LB for bearer, and Warm Second Steep (your active Cooked Meal Buff is never consumed after battle!)."
    }
  ];

  const SUPERBOSSES = [
    {
      id: "sb_01_ignis_prime",
      entity_id: "boss_sb_01_ignis_prime",
      name: "Ignis-Prime, the Solar Seraph",
      realmBoard: 2,
      level: 24,
      element: "Fire",
      secondaryElement: "Holy",
      aegisCycle: [["Fire", "Holy"], ["Holy", "Radiation"], ["Radiation", "Fire"]],
      sprite: "assets/enemies/boss_sb_01_ignis_prime.png",
      sealIcon: OR_ICON_BASE + "ui_seal_sb_01.png",
      bossIcon: OR_ICON_BASE + "ui_icon_sb_01_ignis_prime.png",
      crownIcon: OR_ICON_BASE + "ui_crown_sb_01.png",
      mapPos: { left: "75%", top: "57%" },
      relicId: "rel_33",
      relicName: "Halo of the Fallen Sun",
      rematchRubies: 1200,
      xpReward: 450,
      orinHint: "In the second realm, a fallen sun listens for a blinding Hyper-flare unleashed by an unscathed vanguard...",
      unlockSummary: "Board 1–2: Unleash a Tier 3 HYPER (300 LB) Limit Break and win with all 4 heroes above 80% HP.",
      stats: { hp: 3600, mp: 300, atk: 128, matk: 132, def: 62, mres: 64, spd: 34, eva: 12, acc: 22 },
      abilities: [
        { ability_id: "sb1_a", ability_name: "Seraphic Sun-Lance", element: "Fire", target_type: "Single_Hero", hit_count: 2, scaling_stat: "STR", skill_mult: 0.92, accuracy_bonus: 15, status_id: "sts_burn", status_chance: 0.55, status_duration: 2, ai_weight: 45, cooldown: 0 },
        { ability_id: "sb1_b", ability_name: "Corona Judgment", element: "Holy", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.15, accuracy_bonus: 12, status_id: "sts_blind", status_chance: 0.40, status_duration: 2, ai_weight: 35, cooldown: 2 },
        { ability_id: "sb1_c", ability_name: "Solar Fallout Nova", element: "Radiation", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.30, accuracy_bonus: 18, status_id: "sts_irradiate", status_chance: 0.65, status_duration: 3, ai_weight: 20, cooldown: 3 }
      ]
    },
    {
      id: "sb_02_avaros",
      entity_id: "boss_sb_02_avaros",
      name: "Avaros, the Gilded Wyrm",
      realmBoard: 3,
      level: 26,
      element: "Earth",
      secondaryElement: "Fire",
      aegisCycle: [["Earth", "Fire"], ["Fire", "Dark"], ["Dark", "Earth"]],
      sprite: "assets/enemies/boss_sb_02_avaros.png",
      sealIcon: OR_ICON_BASE + "ui_seal_sb_02.png",
      bossIcon: OR_ICON_BASE + "ui_icon_sb_02_avaros.png",
      crownIcon: OR_ICON_BASE + "ui_crown_sb_02.png",
      mapPos: { left: "28%", top: "45%" },
      relicId: "rel_34",
      relicName: "Crown of the Gilded Wyrm",
      rematchRubies: 1600,
      xpReward: 600,
      orinHint: "Beneath the third realm slumbers a golden serpent, waking only for those who hoard a king's ransom yet bleed freely for forbidden bargains...",
      unlockSummary: "Board 3+: Hold 3,000+ unspent Rubies after signing a Mysterious Peddler Blood Pact this run.",
      stats: { hp: 4800, mp: 320, atk: 144, matk: 138, def: 82, mres: 74, spd: 30, eva: 10, acc: 24 },
      abilities: [
        { ability_id: "sb2_a", ability_name: "Molten Bullion Crush", element: "Earth", target_type: "Single_Hero", hit_count: 1, scaling_stat: "STR", skill_mult: 1.48, accuracy_bonus: 16, status_id: "sts_stun", status_chance: 0.35, status_duration: 1, ai_weight: 45, cooldown: 0 },
        { ability_id: "sb2_b", ability_name: "Ruby Hellfire Breath", element: "Fire", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.22, accuracy_bonus: 14, status_id: "sts_burn", status_chance: 0.65, status_duration: 3, ai_weight: 35, cooldown: 2 },
        { ability_id: "sb2_c", ability_name: "Sovereign Hoard Scales", element: "Earth", target_type: "Self", hit_count: 1, scaling_stat: "INT", skill_mult: 1.0, status_id: "sts_stone_guard", status_duration: 2, bonus_effect: "Restores 12% HP", ai_weight: 20, cooldown: 3 }
      ]
    },
    {
      id: "sb_03_chronos_null",
      entity_id: "boss_sb_03_chronos_null",
      name: "Chronos-Null, the Unbound",
      realmBoard: 4,
      level: 28,
      element: "Lightning",
      secondaryElement: "Ice",
      aegisCycle: [["Lightning", "Ice"], ["Ice", "Wind"], ["Wind", "Void"]],
      sprite: "assets/enemies/boss_sb_03_chronos_null.png",
      sealIcon: OR_ICON_BASE + "ui_seal_sb_03.png",
      bossIcon: OR_ICON_BASE + "ui_icon_sb_03_chronos_null.png",
      crownIcon: OR_ICON_BASE + "ui_crown_sb_03.png",
      mapPos: { left: "76%", top: "31%" },
      relicId: "rel_35",
      relicName: "Singularity Chronometer",
      rematchRubies: 2000,
      xpReward: 750,
      orinHint: "At the fourth crossroads, time fractures for the traveler who walks cloaked in three astral wards and bends the die of fate...",
      unlockSummary: "Board 4: Have 3+ armed board modifiers active at once (Loaded 1d6, Ward, Zephyr Move, or 2x Magnet).",
      stats: { hp: 5400, mp: 420, atk: 148, matk: 164, def: 72, mres: 86, spd: 48, eva: 20, acc: 28 },
      abilities: [
        { ability_id: "sb3_a", ability_name: "Fractured Second Volley", element: "Lightning", target_type: "Single_Hero", hit_count: 3, scaling_stat: "INT", skill_mult: 0.58, accuracy_bonus: 20, status_id: "sts_paralyze", status_chance: 0.45, status_duration: 2, ai_weight: 42, cooldown: 0 },
        { ability_id: "sb3_b", ability_name: "Absolute Zero Stasis", element: "Ice", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.24, accuracy_bonus: 16, status_id: "sts_slow", status_chance: 0.70, status_duration: 2, ai_weight: 38, cooldown: 2 },
        { ability_id: "sb3_c", ability_name: "Paradox Silence", element: "Void", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.10, accuracy_bonus: 18, status_id: "sts_silence", status_chance: 0.50, status_duration: 2, ai_weight: 20, cooldown: 3 }
      ]
    },
    {
      id: "sb_04_primordial_zero",
      entity_id: "boss_sb_04_primordial_zero",
      name: "Primordial Zero, the Tenth Eclipse",
      realmBoard: 5,
      level: 30,
      element: "Void",
      secondaryElement: "Dark",
      aegisCycle: [["Void", "Dark"], ["Holy", "Lightning"], ["Fire", "Ice"], ["Radiation", "Earth"]],
      sprite: "assets/enemies/boss_sb_04_primordial_zero.png",
      sealIcon: OR_ICON_BASE + "ui_seal_sb_04.png",
      bossIcon: OR_ICON_BASE + "ui_icon_sb_04_primordial_zero.png",
      crownIcon: OR_ICON_BASE + "ui_crown_sb_04.png",
      mapPos: { left: "30%", top: "14%" },
      relicId: "rel_36",
      relicName: "Heart of the Tenth Eclipse",
      rematchRubies: 2500,
      xpReward: 1000,
      orinHint: "At creation's edge waits the Tenth Eclipse. Stand unbroken on Veteran or Ascendant before a realm's lord and weave three elemental cataclysms to unseal its gate.",
      unlockSummary: "Veteran/Ascendant: Defeat any Realm Boss with 0 party KOs and 3+ Primer Detonations in that battle.",
      stats: { hp: 6800, mp: 500, atk: 172, matk: 180, def: 88, mres: 92, spd: 44, eva: 16, acc: 30 },
      abilities: [
        { ability_id: "sb4_a", ability_name: "Event Horizon Rend", element: "Void", target_type: "Single_Hero", hit_count: 2, scaling_stat: "STR", skill_mult: 0.98, accuracy_bonus: 22, status_id: "sts_void_hex", status_chance: 0.70, status_duration: 3, ai_weight: 40, cooldown: 0 },
        { ability_id: "sb4_b", ability_name: "Tenth Eclipse Cataclysm", element: "Dark", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.38, accuracy_bonus: 20, status_id: "sts_blind", status_chance: 0.45, status_duration: 2, ai_weight: 38, cooldown: 2 },
        { ability_id: "sb4_c", ability_name: "Genesis Collapse", element: "Radiation", target_type: "All_Heroes", hit_count: 1, scaling_stat: "INT", skill_mult: 1.48, accuracy_bonus: 24, status_id: "sts_irradiate", status_chance: 0.75, status_duration: 3, ai_weight: 22, cooldown: 3 }
      ]
    }
  ];

  const ORIN_SOVEREIGN_DEF = {
    id: "sb_00_orin",
    entity_id: "boss_sb_00_orin",
    name: "Archivist Orin, the First Sovereign",
    realmBoard: 5,
    level: 32,
    element: "Fire",
    secondaryElement: "Ice",
    omniElementalSovereign: true,
    shiftEveryRound: true,
    aegisCycle: [
      ["Fire", "Ice"],
      ["Water", "Lightning"],
      ["Earth", "Wind"],
      ["Holy", "Dark"],
      ["Radiation", "Void"]
    ],
    sprite: "assets/npc/npc_orin.png",
    spriteFallbacks: [
      "assets/enemies/boss_sb_00_orin.png",
      "assets/npc/npc_orin.png",
      "assets/npc/orin.png",
      "assets/npcs/npc_orin.png",
      "assets/npcs/orin.png",
      "assets/other_realm/orin.png",
      "assets/ui/orin_portrait.png"
    ],
    sealIcon: OR_ICON_BASE + "ui_cloud.png",
    bossIcon: "assets/npc/npc_orin.png",
    crownIcon: OR_ICON_BASE + "ui_crown_sb_04.png",
    relicId: "REL_ORIN_TEA",
    relicName: "Cup of Orin's Tea",
    rematchRubies: 5000,
    xpReward: 1500,
    orinHint: "Solve Riddle #17 ('The Missing Throne') after conquering all 4 outer Havens to earn a friendly spar over Orin's teacup.",
    unlockSummary: "Conquer all 4 Other Realm Superbosses & solve Orin's Final Riddle (#17) in Orin's Study.",
    stats: { hp: 9200, mp: 999, atk: 186, matk: 194, def: 96, mres: 100, spd: 52, eva: 22, acc: 34 },
    abilities: [
      {
        ability_id: "sb0_a",
        ability_name: "Bookmark of the Fourth Shelf",
        element: "Void",
        useActivePrimaryElement: true,
        target_type: "Single_Hero",
        hit_count: 2,
        scaling_stat: "STR",
        skill_mult: 0.96,
        accuracy_bonus: 24,
        status_id: "sts_void_hex",
        status_chance: 0.75,
        status_duration: 2,
        stripPositiveBuff: true,
        ai_weight: 34,
        cooldown: 0
      },
      {
        ability_id: "sb0_b",
        ability_name: "Bubo's Midnight Swoop",
        element: "Ice",
        useActiveSecondaryElement: true,
        target_type: "Single_Hero",
        hit_count: 4,
        scaling_stat: "INT",
        skill_mult: 0.48,
        accuracy_bonus: 20,
        status_id: "sts_freeze",
        status_chance: 0.65,
        status_duration: 2,
        ai_weight: 28,
        cooldown: 1
      },
      {
        ability_id: "sb0_c",
        ability_name: "Ten-Fold Marginalia",
        element: "Radiation",
        useActivePrimaryElement: true,
        target_type: "All_Heroes",
        hit_count: 1,
        scaling_stat: "INT",
        skill_mult: 1.34,
        accuracy_bonus: 22,
        status_id: "sts_silence",
        status_chance: 0.55,
        status_duration: 2,
        secondary_status_id: "sts_irradiate",
        secondary_status_dur: 3,
        ai_weight: 24,
        cooldown: 2
      },
      {
        ability_id: "sb0_d",
        ability_name: "Kettle-Steam Mending",
        element: "Holy",
        target_type: "Self",
        hit_count: 1,
        scaling_stat: "INT",
        skill_mult: 1.0,
        status_id: "sts_null_ward",
        status_duration: 2,
        bonus_effect: "Restores 12% HP",
        ai_weight: 14,
        cooldown: 4
      }
    ]
  };

  function isOrinTrialUnlocked(sdObj = null) {
    const sd = sdObj || getSave();
    if (!sd) return false;
    const allFour = SUPERBOSSES.every(b => Boolean(sd.otherRealmDefeated && sd.otherRealmDefeated[b.id]));
    const r17Done = Boolean(sd.orinRiddlesSolved && sd.orinRiddlesSolved.r17);
    const alreadyFought = Boolean(sd.otherRealmDefeated && sd.otherRealmDefeated.sb_00_orin);
    return Boolean((allFour && r17Done) || alreadyFought);
  }

  let _preRiftPartySnapshot = null;
  let _selectedBossId = null;

  // Dual-video cross-fade state for Orin's Study
  let _hutLoopActive = false;
  let _hutCrossfading = false;
  let _hutActiveSlot = 0; // 0 = A, 1 = B
  let _hutRafId = null;

  // ==================== ORIN'S STUDY DIALOGUE (v7.3) ====================
  const ORIN_STUDY_DIALOGUE = {
    prologue: "Ah—mind the owl's feathers, you four. He's still deciding whether the two of you from the pasture count as guests or dinner. I know, I know—pulling a Frostwind Ranger and a Radiant Vanguard across the stars, and then improvising with Beefstew and Lambchop, wasn't exactly in the old prophecies. Still, you're here, and Aetherguard is running out of breath. Those four floating islands out my window aren't part of Malakor's Void Citadel. They're older. When Malakor tore the keystone free, the shockwave rattled their seals loose. Each island holds a Sovereign tied to the balance of the eight elements. Break their seals and survive them, and you'll claim relics far stronger than anything left in Aetherguard. Ask me about any island if you want to know what wakes it. I keep notes.",
    metaFather: "A long story for a quiet night… Let's just say I happen to know your father. And I'm glad I listened to him.",
    statusSealed: "The seal's still holding. Listen to the verse again—Aetherguard's old titans don't answer by accident.",
    statusUnsealed: "You broke the chain, didn't you? I felt the floor shake from here. Go on then—the island's waiting.",
    statusDefeated: "Well. You actually did it. My telescope barely caught the end of that fight. Take a breath—my owl's finally impressed.",
    partial: {
      sb_01_ignis_prime: {
        stage1: "You're already in the early realms where Ignis-Prime listens… Build your Limit Gauge to 300 and let a Hyper-flare blaze while all four of you still stand nearly unscathed. Then he'll open his eyes."
      },
      sb_02_avaros: {
        boardOnly: "You've reached the third realm—Avaros is close enough to smell gold. Find the Mysterious Peddler and sign a bargain in blood, then keep at least 3,000 Rubies unspent.",
        pactOnly: "I can still smell the ink of that blood pact on your hands… Avaros stirs! Now hoard 3,000 unspent Rubies once you're in the third realm or beyond, and his scales will crack.",
        rubiesOnly: "That's a king's ransom rattling in your pouch! You have the 3,000 Rubies—now walk into the third realm or beyond and sign a darker bargain with the Mysterious Peddler to wake him."
      },
      sb_03_chronos_null: {
        armed1: "One thread of twisted fate wraps around you already… Chronos-Null hates a clean roll. Stack two more board blessings at once on the fourth board and his gears will start ticking.",
        armed2: "Two threads of fate! You're one ward shy of jamming his clockwork. Arm a third modifier on the fourth board and the Skyland will fracture open."
      },
      sb_04_primordial_zero: {
        highDiff: "You're already walking the crueler path—good. Now stand before a Realm Boss without a single ally falling, and trigger three elemental Primer Detonations in that same battle."
      }
    },
    banter: [
      "Beefstew, please stop sniffing the binding on that third-age star chart. It's goat-skin, and I don't want to explain the irony.",
      "My owl has watched empires fall through that telescope without blinking once. Yet Lambchop chewing on the hem of my robe has him completely rattled.",
      "I scoured every archive in the galaxy for four chosen souls. Two had elemental sparks. Two were standing near a fence looking mildly confused. And somehow, you're the ones beating my record.",
      "Before you ask—no, Beefstew cannot look through the brass lens again. Last time he fogged it up and sneezed hard enough to rattle the constellations.",
      "I made tea for Gen and Mal. I wasn't sure what to pour for Beefstew and Lambchop, so I left a bowl of lukewarm water by the hearth. Nobody seems offended.",
      "If my owl offers you a game of dice, keep one hand on your Ruby pouch. That bird has robbed three archmages, a wandering merchant, and my own coin jar blind—and he doesn't even spend it on anything.",
      "I remembered something devastatingly important that I needed to tell you… but then I forgot it.",
      "Quiet tonight, isn't it? When the stars line up right between the rafters, you can almost hear Aetherguard breathing again. Don't waste that sound when you get back down there.",
      "People assume an archivist knows every secret in the cosmos. Mostly I just know where I put the spare inkwell and which floorboards creak.",
      "Mal keeps trying to optimize my bookshelf by color. I told him the fourth shelf is holding back a minor rift—he said it would look nicer in chronological order.",
      "Gen asked if it ever snows in the Other Realm. I told her only when Chronos-Null gets nostalgic—and then she stared at the telescope for ten minutes straight.",
      "You four have lasted longer out there than the last three 'chosen' expeditions combined. I'd clap, but I'm holding a very fragile teacup and a very grumpy owl.",
      "If you pry any torn star-chart scraps off a Realm Boss, go ahead and peer through the brass telescope up on the balcony. Align the constellations yourself—just don't smudge the lens like Beefstew."
    ],
    fourCrownsCleared: "All four seals broken, all four crowns claimed… Technically that leaves only one Realm Sovereign undefeated in this pocket of the sky, and I am far too fond of this teacup to duel you for my cardigan. Keep your blades sheathed—you've more than earned our blessing.",
    lore: {
      malakor: "Before he tore the keystone loose, Malakor was the steward of the Void Citadel—keeper of the silence between the eight elements. Something cracked when the outer realms grew loud, and he decided the only way to quiet creation was to swallow it whole. The five boards you've walked are the fractures left in his wake.",
      keystone: "The Elemental Keystone bound Fire, Water, Earth, Wind, Lightning, Holy, Dark, and Void into a single turning wheel. When Malakor wrenched it free, two hidden echoes slipped loose too—Frost and Fallout. Every time you prime one element and detonate another, you're striking the seam where that wheel used to turn.",
      relics: "The four Sovereigns guard relics forged before Aetherguard even had a name. Unlike the trinkets Barnaby peddles or the steel tempered at the Astral Forge, Mythic Relics bend the rules of battle itself—doubling strikes, hoarding wealth as armor, bending time, or shattering death once per fight.",
      peddler: "That hooded fellow stepping out between the boards? Don't mistake him for Barnaby. Barnaby pays his taxes to the astral roads and dusts his velvet coat. The Mysterious Peddler walks through the cracks Malakor left behind. If he asks for rubies, pay him. If he asks for blood… well, know that Avaros listens when a bargain is signed in red.",
      sovereign1: "Sharp eyes. You counted the islands out my window, didn't you? Two, three, four, five… and then a dusty old cottage with a crooked chimney sitting right at the bottom of the stair. Well—somebody had to keep the first island warm, and a velvet armchair is much easier on the back than a stone pedestal. Yes, I'm the First Sovereign. Before you ask why I don't march down to the Citadel and swat Malakor myself: the five of us were forged as elemental guardians bound directly to the Keystone. When Malakor tore it free, the shockwave woke us all—and without the Keystone seated in its proper cradle, we're far too powerful for him or anyone else to command. Unfortunately, that tether cuts both ways: being bound directly to the Keystone means none of us can harm the one holding it. That's why I needed four unbound outsiders from beyond Aetherguard's sky. I can brew the tea, point the telescope, and tell you where my siblings hide their relics… but you're the only ones free to take the swing."
    },
    riddles: {
      sb_01_ignis_prime: "The winged sun-knight on the golden steps doesn't care about Malakor's rot—he remembers only the blinding peak of a warrior's fury. In the early realms, he listens for a flare born at the very brink of power, unleashed while the vanguard still stands nearly unscathed. Bring him that light, and the Solar Seraph will open his eyes.",
      sb_02_avaros: "You can hear Avaros's scales clink from here when the star-wind shifts. That dragon swallowed the wealth of kingdoms before Aetherguard ever fell. He wakes only for greed tempered by reckless sacrifice—a sovereign's mountain of unspent rubies in the third realm or beyond, held by hands that have already signed a darker bargain in blood.",
      sb_03_chronos_null: "That frozen clockmaker hates a clean roll of the dice. When the keystone was torn free, his gears stalled in the dark. He watches the fourth crossroads, waiting for a traveler wrapped in three blessings at once—loaded fate, veiled passage, borrowed wind, or doubled greed. Walk that board cloaked in three twisted threads of fortune, and his clockwork will start ticking again.",
      sb_04_primordial_zero: "Don't stare at the top island too long. Even my owl looks away. That isn't a beast from Malakor's citadel—it's the shadow left in the wound where the keystone used to command the elements. It only bows to those who walk the crueler paths of fate, standing before a realm's lord without a single comrade falling, and shattering three elemental storms in the same breath."
    },
    clears: {
      sb_01_ignis_prime: "The halo has dimmed… and for the first time in centuries, the eastern island is quiet. Ignis-Prime burned away entire armies trying to hold onto the light. Whatever fire you brought him, it was brighter—and steadier—than his.",
      sb_02_avaros: "I felt the tremor through the floorboards. Avaros guarded that hoard like it was the last warmth left in the cosmos. You walked out of his cavern unbroken, and the crown belongs to you now.",
      sb_03_chronos_null: "The gears have finally stopped screaming. He tried to freeze the instant Malakor tore the keystone free—to trap us all in a broken second. You gave time permission to move forward again.",
      sb_04_primordial_zero: "The wound in the sky is closed. I watched through the glass as the light returned to the monolith… I didn't think anyone would survive looking straight into the Tenth Eclipse, let alone silence it. Aetherguard owes you more than the old chronicles will ever know."
    }
  };
  let _orinBanterIdx = 0;


  function getSave() { return window.saveData || window.GameState; }
  function saveNow(sd) { if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd); }
  function ic(slug, fb) { return typeof window.uiIcon === "function" ? window.uiIcon(slug, fb) : fb; }

  function ensureSaveFields(sd) {
    if (!sd || typeof sd !== "object") return;
    if (!sd.otherRealmUnlocks || typeof sd.otherRealmUnlocks !== "object") sd.otherRealmUnlocks = {};
    if (!sd.otherRealmDefeated || typeof sd.otherRealmDefeated !== "object") sd.otherRealmDefeated = {};
    if (!sd.runFlags || typeof sd.runFlags !== "object") {
      sd.runFlags = { bloodPactSigned: false, orinHintsShown: {} };
    }
    if (!sd.runFlags.orinHintsShown || typeof sd.runFlags.orinHintsShown !== "object") {
      sd.runFlags.orinHintsShown = {};
    }
  }

  function isMythicSuperbossRelic(rowOrId) {
    if (!rowOrId) return false;
    const id = typeof rowOrId === "string"
      ? rowOrId
      : (rowOrId.relic_id || rowOrId.item_id || "");
    if (/^(REL_3[3-8]|REL_ORIN_KEYSTONE|REL_ORIN_TEA)$/i.test(String(id).trim())) return true;
    if (typeof rowOrId === "object") {
      if (String(rowOrId.is_mythic_superboss || "").toLowerCase() === "true") return true;
      if (String(rowOrId.rarity || "").toLowerCase().includes("mythic") || Boolean(rowOrId.hidden_myth_reward)) return true;
    }
    return false;
  }

  function injectMythicRelicsIntoCatalog() {
    const gd = window.GameData;
    if (!gd || !gd.tables) return;
    if (!Array.isArray(gd.tables.relics)) gd.tables.relics = [];
    const existing = new Set(gd.tables.relics.map(r => String(r.relic_id || r.item_id || "").toUpperCase()));
    MYTHIC_RELICS.forEach(m => {
      if (!existing.has(m.relic_id.toUpperCase())) {
        gd.tables.relics.push(Object.assign({}, m));
      }
    });
    gd.relics = gd.tables.relics;
  }

  function guardLootSystemFromMythics() {
    if (!window.LootSystem || window.LootSystem._mythicGuarded) return;
    window.LootSystem._mythicGuarded = true;
    Object.keys(window.LootSystem).forEach(fnKey => {
      if (typeof window.LootSystem[fnKey] !== "function") return;
      const orig = window.LootSystem[fnKey];
      window.LootSystem[fnKey] = function (...args) {
        const gd = window.GameData;
        const fullList = gd && gd.tables && Array.isArray(gd.tables.relics) ? gd.tables.relics : null;
        if (!fullList) return orig.apply(this, args);
        const standardOnly = fullList.filter(r => !isMythicSuperbossRelic(r));
        gd.tables.relics = standardOnly;
        gd.relics = standardOnly;
        try {
          return orig.apply(this, args);
        } finally {
          gd.tables.relics = fullList;
          gd.relics = fullList;
        }
      };
    });
  }

  function partyHasMythicRelic(relicId, sdObj = null) {
    const sd = sdObj || getSave();
    if (!sd || typeof window.findRelicWearer !== "function") return null;
    return window.findRelicWearer(relicId, sd);
  }

  function partyHasOrinTeacup(sdObj = null) {
    return Boolean(partyHasMythicRelic("REL_ORIN_TEA", sdObj));
  }

  function getGildedWyrmRubyBonusPct(hero, sdObj = null) {
    const sd = sdObj || getSave();
    if (!hero || !sd || !Array.isArray(hero.relics)) return 0;
    const wears34 = hero.relics.some(r => String(r || "").toUpperCase() === "REL_34");
    if (!wears34) return 0;
    const stacks = Math.floor(Math.max(0, Number(sd.rubies || 0)) / 100);
    return Math.min(0.50, stacks * 0.01);
  }

  function syncHudBadge() {
    const sd = getSave();
    ensureSaveFields(sd);
    const btn = document.getElementById("btn-other-realm");
    if (!btn || !sd) return;
    const orinWaiting = (isOrinTrialUnlocked(sd) && !(sd.otherRealmDefeated && sd.otherRealmDefeated.sb_00_orin)) ? 1 : 0;
    const waitingCount = SUPERBOSSES.filter(b => sd.otherRealmUnlocks[b.id] && !sd.otherRealmDefeated[b.id]).length + orinWaiting;
    btn.classList.toggle("rift-awakened", waitingCount > 0);
  }

  function triggerSealShatter(bossId) {
    const sd = getSave();
    if (!sd) return false;
    ensureSaveFields(sd);
    if (sd.otherRealmUnlocks[bossId]) return false;

    const boss = SUPERBOSSES.find(b => b.id === bossId);
    if (!boss) return false;

    sd.otherRealmUnlocks[bossId] = true;
    saveNow(sd);
    syncHudBadge();
    showSealBreakPopup(boss);
    return true;
  }

  function evaluateBoardTriggers() {
    const sd = getSave();
    if (!sd) return;
    ensureSaveFields(sd);

    const bIdx = Number(sd.boardIndex || 1);
    const boardBoss = SUPERBOSSES.find(b => b.realmBoard === bIdx);
    if (boardBoss && !sd.otherRealmUnlocks[boardBoss.id] && !sd.runFlags.orinHintsShown[`b${bIdx}`]) {
      sd.runFlags.orinHintsShown[`b${bIdx}`] = true;
      saveNow(sd);
      if (typeof window.showToast === "function") {
        setTimeout(() => {
          window.showToast(`🔮 Orin whispers: "${boardBoss.orinHint}"`);
        }, 700);
      }
    }

    if (!sd.otherRealmUnlocks.sb_02_avaros && bIdx >= 3 && Number(sd.rubies || 0) >= 3000 && sd.runFlags.bloodPactSigned) {
      triggerSealShatter("sb_02_avaros");
    }

    if (!sd.otherRealmUnlocks.sb_03_chronos_null && bIdx === 4 && sd.pendingModifiers) {
      const pm = sd.pendingModifiers;
      let armedCount = 0;
      if (Number(pm.forcedNextDiceRoll || 0) >= 1) armedCount++;
      if (pm.wardOfPassageActive) armedCount++;
      if (Number(pm.nextMoveBonus || 0) !== 0) armedCount++;
      if (Number(pm.doubleRubyTilesRemaining || 0) > 0) armedCount++;
      if (armedCount >= 3) {
        triggerSealShatter("sb_03_chronos_null");
      }
    }

    syncHudBadge();
  }

  function evaluatePostCombatTriggers(combatSummary) {
    const sd = getSave();
    if (!sd || !combatSummary) return;
    ensureSaveFields(sd);

    if (!sd.otherRealmUnlocks.sb_01_ignis_prime && Number(combatSummary.boardIndex || 1) <= 2 && combatSummary.usedHyperLimit) {
      const party = sd.party || [];
      const allHealthy = party.length === 4 && party.every(h => (h.hp || 0) > 0 && (h.hp / Math.max(1, h.maxHp || 1)) >= 0.80);
      if (allHealthy) {
        setTimeout(() => triggerSealShatter("sb_01_ignis_prime"), 450);
      }
    }

    if (!sd.otherRealmUnlocks.sb_04_primordial_zero && combatSummary.encounterType === "BOSS") {
      const diff = typeof window.getActiveDifficulty === "function" ? window.getActiveDifficulty(sd) : null;
      const isHighDiff = diff && (diff.difficulty_id === "diff_veteran" || diff.difficulty_id === "diff_ascendant");
      if (isHighDiff && !combatSummary.anyHeroKod && Number(combatSummary.primerDetonations || 0) >= 3) {
        setTimeout(() => triggerSealShatter("sb_04_primordial_zero"), 450);
      }
    }
  }

  function showSealBreakPopup(boss) {
    const modal = document.getElementById("modal-seal-break");
    if (!modal) return;
    const body = document.getElementById("seal-break-body");
    if (body) {
      body.innerHTML = `
        <div class="or-shatter-kicker">A MIGHTY CHALLENGER AWAITS IN THE OTHER REALM</div>
        <img src="${boss.bossIcon}" alt="${boss.name}" style="width:84px;height:84px;border-radius:50%;object-fit:cover;margin:6px auto;border:2px solid #fde047;" onerror="this.style.display='none';" />
        <div class="or-shatter-name">${boss.name}</div>
        <div class="or-shatter-sub">Level ${boss.level} • ${boss.element} / ${boss.secondaryElement} Sovereign</div>
        <div class="or-shatter-relic">Mythic Trophy: <strong>${boss.relicName}</strong></div>
      `;
    }
    const enterBtn = document.getElementById("btn-seal-enter-now");
    const laterBtn = document.getElementById("btn-seal-prepare-first");
    if (enterBtn) {
      enterBtn.onclick = () => {
        modal.classList.add("hidden");
        modal.style.display = "none";
        openHubModal();
      };
    }
    if (laterBtn) {
      laterBtn.onclick = () => {
        modal.classList.add("hidden");
        modal.style.display = "none";
      };
    }
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  function challengeBoss(bossId, opts = {}) {
    const sd = getSave();
    const isOrin = String(bossId || "").toLowerCase() === "sb_00_orin";
    const boss = isOrin ? ORIN_SOVEREIGN_DEF : SUPERBOSSES.find(b => b.id === bossId);
    if (!sd || !boss) return;
    ensureSaveFields(sd);
    if (isOrin) {
      if (!opts.forceDebug && !isOrinTrialUnlocked(sd)) {
        if (typeof window.showToast === "function") {
          window.showToast("🔒 Vanquish all 4 Other Realm Sovereigns & solve Riddle #17 first!");
        }
        return;
      }
      sd.otherRealmUnlocks.sb_00_orin = true;
    } else if (!opts.forceDebug && !sd.otherRealmUnlocks[boss.id]) {
      return;
    }

    const riddlesModal = document.getElementById("modal-orin-riddles");
    if (riddlesModal) riddlesModal.style.display = "none";
    closeHubModal();

    _preRiftPartySnapshot = (sd.party || []).map(h => ({
      id: h.id,
      hp: Math.max(1, Number(h.hp || h.maxHp || 100)),
      mp: Math.max(0, Number(h.mp ?? h.maxMp ?? 50)),
      lb: Math.max(0, Number(h.lb || 0))
    }));

    if (typeof window.startCombatEncounter === "function") {
      window.startCombatEncounter({
        type: "SUPERBOSS",
        superbossId: boss.id,
        boardIndex: boss.realmBoard,
        tileId: sd.tileIndex || 1
      });
    }
  }

  function restorePartyAfterRiftDefeat() {
    const sd = getSave();
    if (!sd) return;
    (sd.party || []).forEach((h, idx) => {
      const snap = (_preRiftPartySnapshot && _preRiftPartySnapshot[idx]) || null;
      h.hp = snap ? Math.min(h.maxHp || snap.hp, snap.hp) : (h.maxHp || 100);
      h.mp = snap ? Math.min(h.maxMp || snap.mp, snap.mp) : (h.maxMp || 50);
      h.lb = snap ? snap.lb : (h.lb || 0);
      h.statuses = [];
      h.shieldHp = 0;
      h.defending = false;
      h.stance = "idle";
    });
    _preRiftPartySnapshot = null;
    saveNow(sd);
  }

  function grantSuperbossVictoryRewards(bossId, onDone) {
    const sd = getSave();
    const isOrin = String(bossId || "").toLowerCase() === "sb_00_orin";
    const boss = isOrin ? ORIN_SOVEREIGN_DEF : (SUPERBOSSES.find(b => b.id === bossId) || SUPERBOSSES[0]);
    if (!sd || !boss) {
      if (typeof onDone === "function") onDone();
      return;
    }
    ensureSaveFields(sd);
    _preRiftPartySnapshot = null;

    const firstClear = !sd.otherRealmDefeated[boss.id];
    sd.otherRealmDefeated[boss.id] = true;

    injectMythicRelicsIntoCatalog();
    if (!sd.armoryUnlocked) sd.armoryUnlocked = {};
    if (!sd.inventory) sd.inventory = { consumables: {}, weapons: [], armor: [], relics: [] };
    if (!Array.isArray(sd.inventory.relics)) sd.inventory.relics = [];

    const hasWyrmDouble = Boolean(partyHasMythicRelic("rel_34", sd));
    const rubyGain = (firstClear ? boss.rematchRubies * 2 : boss.rematchRubies) * (hasWyrmDouble ? 2 : 1);
    sd.rubies = Number(sd.rubies || 0) + rubyGain;

    let equipNote = "";
    const SB_EFFIGY_MAP = {
      sb_01_ignis_prime: {
        id: "mat_sb_extra_large_match",
        name: "Extra-Large Match",
        element: "Fire Effigy",
        desc: "Prime Elemental Effigy (1/4) — Combine all 4 Effigies at the Astral Blacksmith to forge 1 Neon Protocol (T13-S) weapon of choice.",
        icons: ["assets/materials/mat_sb_extra_large_match.png", "assets/consumables/mat_sb_extra_large_match.png", "assets/ui/icons/mat_sb_extra_large_match.png", "assets/ui/icons/elem_fire.png"]
      },
      sb_02_avaros: {
        id: "mat_sb_shiny_rock",
        name: "Shiny Rock",
        element: "Earth Effigy",
        desc: "Prime Elemental Effigy (2/4) — Combine all 4 Effigies at the Astral Blacksmith to forge 1 Neon Protocol (T13-S) weapon of choice.",
        icons: ["assets/materials/mat_sb_shiny_rock.png", "assets/consumables/mat_sb_shiny_rock.png", "assets/ui/icons/mat_sb_shiny_rock.png", "assets/ui/icons/elem_earth.png"]
      },
      sb_03_chronos_null: {
        id: "mat_sb_fake_ice_cubes",
        name: "Fake Ice Cubes",
        element: "Ice Effigy",
        desc: "Prime Elemental Effigy (3/4) — Combine all 4 Effigies at the Astral Blacksmith to forge 1 Neon Protocol (T13-S) weapon of choice.",
        icons: ["assets/materials/mat_sb_fake_ice_cubes.png", "assets/consumables/mat_sb_fake_ice_cubes.png", "assets/ui/icons/mat_sb_fake_ice_cubes.png", "assets/ui/icons/elem_ice.png"]
      },
      sb_04_primordial_zero: {
        id: "mat_sb_sleeping_mask",
        name: "Sleeping Mask",
        element: "Dark Effigy",
        desc: "Prime Elemental Effigy (4/4) — Combine all 4 Effigies at the Astral Blacksmith to forge 1 Neon Protocol (T13-S) weapon of choice.",
        icons: ["assets/materials/mat_sb_sleeping_mask.png", "assets/consumables/mat_sb_sleeping_mask.png", "assets/ui/icons/mat_sb_sleeping_mask.png", "assets/ui/icons/elem_dark.png"]
      }
    };
    if (!sd.superbossMaterials || typeof sd.superbossMaterials !== "object") sd.superbossMaterials = {};
    const allNeonForged = ["WPN_MAL_T13S", "WPN_GEN_T13S", "WPN_BEEFSTEW_T13S", "WPN_LAMBCHOP_T13S"]
      .every(wid => Boolean(sd.armoryUnlocked && (sd.armoryUnlocked[wid] || sd.armoryUnlocked[wid.toLowerCase()])));
    const effigyMeta = SB_EFFIGY_MAP[boss.id] || null;
    let droppedEffigyQty = 0;
    if (effigyMeta && !allNeonForged) {
      sd.superbossMaterials[effigyMeta.id] = Number(sd.superbossMaterials[effigyMeta.id] || 0) + 1;
      droppedEffigyQty = sd.superbossMaterials[effigyMeta.id];
    }

    if (firstClear || !sd.armoryUnlocked[boss.relicId]) {
      sd.armoryUnlocked[boss.relicId] = true;
      if (!sd.inventory.relics.some(r => String(r).toUpperCase() === boss.relicId.toUpperCase())) {
        sd.inventory.relics.push(boss.relicId);
      }
      if (typeof window.autoEquipRelicIfSlotOpen === "function") {
        const eqRes = window.autoEquipRelicIfSlotOpen(boss.relicId);
        if (eqRes && eqRes.equipped) {
          equipNote = ` (Auto-equipped on ${eqRes.heroName}!)`;
        }
      }
    }

    if (typeof window.grantPartyXp === "function") window.grantPartyXp(boss.xpReward);
    saveNow(sd);
    syncHudBadge();

    const lootModal = document.getElementById("modal-loot");
    const lootTitle = document.getElementById("loot-modal-title");
    const lootList = document.getElementById("loot-rewards-list");
    const claimBtn = document.getElementById("btn-loot-claim");

    if (lootModal && lootList && claimBtn) {
      const relRow = MYTHIC_RELICS.find(r => String(r.relic_id).toUpperCase() === String(boss.relicId).toUpperCase());
      const relCandidates = typeof window.getItemIconCandidates === "function"
        ? window.getItemIconCandidates(relRow, "relics")
        : [`assets/relics/${boss.relicId}.png`];
      if (lootTitle) lootTitle.textContent = isOrin ? `☕ THE FIRST SOVEREIGN BESTED!` : `🏆 OTHER REALM SOVEREIGN VANQUISHED`;
      lootList.innerHTML = `
        ${firstClear ? `
        <div class="shop-item-row or-mythic-loot-card">
          <img class="shop-wpn-thumb" src="${relCandidates[0]}" data-fallbacks="${relCandidates.slice(1).join("|")}" data-fidx="0" alt="${boss.relicName}" onerror="if(window.stepImgFallback)window.stepImgFallback(this);else this.style.display='none';" />
          <div>
            <div class="shop-item-title" style="color:#f5d0fe;">🌟 MYTHIC RELIC: ${boss.relicName}</div>
            <div class="shop-item-sub">${relRow ? relRow.effect_description : ""}${equipNote}</div>
          </div>
        </div>
        ` : ""}
        ${effigyMeta && droppedEffigyQty > 0 ? `
        <div class="shop-item-row" style="border-color:#38bdf8;background:rgba(8,47,73,0.45);">
          <img class="shop-wpn-thumb" src="${effigyMeta.icons[0]}" data-fallbacks="${effigyMeta.icons.slice(1).join("|")}" data-fidx="0" alt="${effigyMeta.name}" onerror="if(window.stepImgFallback)window.stepImgFallback(this);else this.style.display='none';" />
          <div>
            <div class="shop-item-title" style="color:#7dd3fc;">⚡ PRIME EFFIGY: +1 ${effigyMeta.name} (Owned: ${droppedEffigyQty})</div>
            <div class="shop-item-sub">${effigyMeta.desc}</div>
          </div>
        </div>
        ` : ""}
        <div class="shop-item-row">
          <div>
            <div class="shop-item-title">◆ +${rubyGain} Sovereign Rubies &amp; +${boss.xpReward} Party XP</div>
            <div class="shop-item-sub">${firstClear ? "Permanent Mythic Relic unlocked in your Astral Armory & Bag!" : "Rematch Sovereign Bounty claimed!"}</div>
          </div>
        </div>
      `;
      claimBtn.onclick = () => {
        lootModal.classList.add("hidden");
        lootModal.style.display = "none";
        if (typeof onDone === "function") onDone();
      };
      lootModal.classList.remove("hidden");
      lootModal.style.display = "flex";
    } else {
      if (typeof window.showToast === "function") {
        window.showToast(`🏆 ${boss.name} vanquished! Unlocked ${boss.relicName} & +${rubyGain} Rubies!`);
      }
      if (typeof onDone === "function") onDone();
    }
  }

  // ==================== INTERACTIVE VIDEO HUB & ORIN'S STUDY ====================
  function ensureHubStyles() {
    let style = document.getElementById("or-v721-styles");
    if (!style) {
      style = document.createElement("style");
      style.id = "or-v721-styles";
      document.head.appendChild(style);
    }
    style.textContent = `
      .or-stage-backdrop {
        position: fixed;
        inset: 0;
        z-index: 112;
        background: #05060f;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .or-stage-backdrop.hidden { display: none !important; }
      .or-stage-frame {
        position: relative;
        width: 100%;
        height: 100%;
        max-width: 540px;
        overflow: hidden;
        background: #05060f;
      }
      .or-bg-video {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        pointer-events: none;
      }
      .or-hut-layer {
        transition: opacity ${HUT_FADE_SEC}s linear;
        will-change: opacity;
      }
      .or-top-bar {
        position: absolute;
        top: calc(10px + env(safe-area-inset-top));
        left: 12px;
        right: 12px;
        z-index: 5;
        display: flex;
        align-items: center;
        justify-content: space-between;
        pointer-events: none;
      }
      .or-top-bar > * { pointer-events: auto; }
      .or-title-pill {
        background: rgba(9, 13, 28, 0.72);
        border: 1px solid rgba(192, 132, 252, 0.55);
        color: #f3e8ff;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 0.78rem;
        font-weight: 900;
        letter-spacing: 0.6px;
        backdrop-filter: blur(6px);
      }
      .or-haven-pin {
        position: absolute;
        z-index: 4;
        transform: translate(-50%, -50%);
        width: 78px;
        height: 78px;
        border-radius: 50%;
        border: 2px solid rgba(253, 224, 71, 0.65);
        background: radial-gradient(circle, rgba(15,23,42,0.78) 0%, rgba(15,23,42,0.35) 100%);
        padding: 4px;
        cursor: pointer;
        box-shadow: 0 0 18px rgba(168, 85, 247, 0.45);
        transition: transform 0.16s ease, box-shadow 0.16s ease;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .or-haven-pin:active { transform: translate(-50%, -50%) scale(0.92); }
      .or-haven-pin.is-sealed {
        border-color: rgba(192, 132, 252, 0.8);
        animation: orSealPulse 2.4s ease-in-out infinite;
      }
      .or-haven-pin.is-unsealed {
        border-color: #fde047;
        box-shadow: 0 0 22px rgba(253, 224, 71, 0.75);
      }
      .or-haven-pin.is-vanquished {
        border-color: #4ade80;
        box-shadow: 0 0 22px rgba(74, 222, 128, 0.68);
      }
      .or-haven-pin img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        border-radius: 50%;
        pointer-events: none;
      }
      @keyframes orSealPulse {
        0%, 100% { box-shadow: 0 0 14px rgba(168, 85, 247, 0.4); }
        50% { box-shadow: 0 0 26px rgba(192, 132, 252, 0.9); }
      }
      .or-hut-hotspot {
        position: absolute;
        left: 2%;
        bottom: 3%;
        width: 44%;
        height: 29%;
        z-index: 4;
        background: transparent;
        border: 2px dashed rgba(253, 224, 71, 0.0);
        border-radius: 18px;
        cursor: pointer;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding-bottom: 8px;
      }
      .or-hut-label {
        background: rgba(9, 13, 28, 0.76);
        border: 1px solid rgba(253, 224, 71, 0.55);
        color: #fef08a;
        font-size: 0.68rem;
        font-weight: 800;
        padding: 4px 10px;
        border-radius: 999px;
        letter-spacing: 0.4px;
        backdrop-filter: blur(4px);
      }
      .or-boss-drawer {
        position: absolute;
        left: 10px;
        right: 10px;
        bottom: calc(12px + env(safe-area-inset-bottom));
        z-index: 6;
        background: rgba(9, 13, 28, 0.90);
        border: 1px solid rgba(192, 132, 252, 0.55);
        border-radius: 14px;
        padding: 12px;
        backdrop-filter: blur(8px);
        box-shadow: 0 12px 32px rgba(0,0,0,0.65);
      }
      .or-boss-drawer.hidden { display: none !important; }
      .or-hut-view {
        position: absolute;
        inset: 0;
        z-index: 8;
        background: #05060f;
      }
      .or-hut-view.hidden { display: none !important; }
      .or-telescope-hotspot {
        position: absolute;
        left: 28%;
        top: 9.5%;
        width: 39%;
        height: 14%;
        z-index: 10;
        background: transparent;
        border: none;
        border-radius: 14px;
        cursor: pointer;
        padding: 0;
        -webkit-tap-highlight-color: transparent;
      }
      .or-wall-starchart-hotspot {
        position: absolute;
        left: 4.2%;
        top: 38.2%;
        width: 14.5%;
        height: 12.2%;
        z-index: 10;
        background: transparent;
        border: none;
        border-radius: 10px;
        cursor: pointer;
        padding: 0;
        -webkit-tap-highlight-color: transparent;
      }
      .or-chart-sparkle {
        position: absolute;
        pointer-events: none;
        color: #fef08a;
        text-shadow: 0 0 6px #fef08a, 0 0 12px #38bdf8;
        font-size: 13px;
        line-height: 1;
        opacity: 0;
        transform: scale(0.3) rotate(0deg);
        animation: orChartSparkle 4.5s ease-in-out infinite;
      }
      .or-chart-sparkle.sp1 { right: 12%; top: 14%; animation-delay: 0s; font-size: 14px; }
      .or-chart-sparkle.sp2 { left: 18%; bottom: 16%; animation-delay: 1.5s; font-size: 11px; color: #e0f2fe; }
      .or-chart-sparkle.sp3 { left: 54%; top: 38%; animation-delay: 3.1s; font-size: 10px; }
      @keyframes orChartSparkle {
        0%, 72%, 100% { opacity: 0; transform: scale(0.3) rotate(0deg); }
        80% { opacity: 1; transform: scale(1.15) rotate(22deg); }
        88% { opacity: 0.35; transform: scale(0.75) rotate(45deg); }
        94% { opacity: 0.9; transform: scale(1.0) rotate(68deg); }
      }
      .or-owl-hotspot {
        position: absolute;
        right: 3%;
        top: 43%;
        width: 24%;
        height: 21%;
        z-index: 9;
        background: transparent;
        border: none;
        border-radius: 12px;
        cursor: pointer;
        padding: 0;
        -webkit-tap-highlight-color: transparent;
      }
      .or-bookshelf-hotspot {
        position: absolute;
        z-index: 8;
        background: transparent;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        padding: 0;
        overflow: visible;
        -webkit-tap-highlight-color: transparent;
      }
      .or-bookshelf-hotspot.shelf-top {
        left: 20.5%;
        top: 43.2%;
        width: 52%;
        height: 6.8%;
      }
      .or-bookshelf-hotspot.shelf-mid {
        left: 24.5%;
        top: 50%;
        width: 28.5%;
        height: 7.2%;
      }
      .or-bookshelf-hotspot.shelf-low {
        left: 26%;
        top: 57.2%;
        width: 18.5%;
        height: 10.8%;
      }
      .or-bookshelf-hotspot.shelf-alcove {
        left: 16.5%;
        top: 15%;
        width: 11.2%;
        height: 8.2%;
      }
      .or-book-sparkle {
        position: absolute;
        pointer-events: none;
        width: 16px;
        height: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        transform: translate(-50%, -50%) scale(0.35);
        opacity: 0;
        animation: orBookSparkleTwinkle 2.8s ease-in-out infinite;
      }
      .or-book-sparkle::before {
        content: "✦";
        color: #fef08a;
        font-size: 14px;
        line-height: 1;
        text-shadow: 0 0 6px #fef08a, 0 0 12px #fbbf24, 0 0 18px #38bdf8;
      }
      .or-book-sparkle.cyan::before {
        content: "✧";
        color: #e0f2fe;
        font-size: 13px;
        text-shadow: 0 0 6px #e0f2fe, 0 0 12px #38bdf8, 0 0 18px #fde047;
      }
      @keyframes orBookSparkleTwinkle {
        0%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(0.35) rotate(0deg); }
        30% { opacity: 0.95; transform: translate(-50%, -50%) scale(1.15) rotate(20deg); }
        50% { opacity: 0.45; transform: translate(-50%, -50%) scale(0.8) rotate(40deg); }
        70% { opacity: 1; transform: translate(-50%, -50%) scale(1.05) rotate(60deg); }
      }
      .or-study-speech-bubble {
        position: absolute;
        left: 15% !important;
        right: 15% !important;
        top: 29.5% !important;
        z-index: 9;
        background: rgba(9, 13, 28, 0.50);
        border: 1px solid rgba(253, 224, 71, 0.44);
        border-radius: 12px;
        padding: 7px 8px 8px 10px;
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.42);
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .or-study-speaker {
        font-size: 0.62rem;
        font-weight: 900;
        letter-spacing: 0.8px;
        color: #fde047;
        text-transform: uppercase;
        text-shadow: 0 1px 4px rgba(0,0,0,0.9);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .or-study-text-row {
        display: flex;
        align-items: stretch;
        gap: 6px;
      }
      .or-study-text {
        flex: 1;
        min-width: 0;
        font-size: 0.74rem;
        line-height: 1.35;
        color: #f8fafc;
        font-style: italic;
        height: calc(0.74rem * 1.35 * 4);
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        touch-action: pan-y;
        padding-right: 2px;
        text-shadow: 0 1px 4px rgba(0,0,0,0.92);
      }
      .or-study-scroll-btns {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 4px;
        flex-shrink: 0;
      }
      .or-scroll-arrow {
        width: 24px;
        flex: 1;
        min-height: 24px;
        border-radius: 6px;
        border: 1px solid rgba(253, 224, 71, 0.45);
        background: rgba(15, 23, 42, 0.55);
        color: #fde047;
        font-size: 0.62rem;
        font-weight: 900;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
      }
      .or-scroll-arrow:active {
        background: rgba(253, 224, 71, 0.25);
      }
      .or-study-choices-dock {
        position: absolute;
        left: 10px;
        right: 10px;
        bottom: calc(10px + env(safe-area-inset-bottom));
        z-index: 9;
        background: rgba(9, 13, 28, 0.40);
        border: 1px solid rgba(192, 132, 252, 0.35);
        border-radius: 14px;
        padding: 7px;
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .or-folder-header {
        font-size: 0.68rem;
        font-weight: 900;
        letter-spacing: 0.6px;
        color: #fde047;
        text-align: center;
        text-transform: uppercase;
        text-shadow: 0 1px 4px rgba(0,0,0,0.9);
        margin-bottom: 1px;
      }
      .or-folder-row {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 5px;
      }
      /* Top-level folder buttons: Royal Astral Amethyst bevel */
      .or-folder-row .or-folder-tab {
        padding: 7px 8px;
        border-radius: 8px;
        border: 1px solid rgba(216, 180, 254, 0.78);
        background: linear-gradient(180deg, rgba(88, 28, 135, 0.86) 0%, rgba(46, 16, 101, 0.90) 100%);
        color: #faf5ff;
        font-size: 0.64rem;
        font-weight: 900;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 2px 6px rgba(0, 0, 0, 0.5);
      }
      .or-folder-row .or-folder-tab.active {
        border-color: #fde047 !important;
        background: linear-gradient(180deg, rgba(126, 34, 206, 0.95) 0%, rgba(67, 20, 130, 0.96) 100%);
        color: #fef08a;
        box-shadow: 0 0 12px rgba(253, 224, 71, 0.5);
      }
      .or-folder-panel {
        margin-top: 3px;
        padding-top: 6px;
        border-top: 1px solid rgba(148, 163, 184, 0.35);
      }
      .or-folder-panel.hidden,
      .or-panel-group.hidden {
        display: none !important;
      }
      .or-study-btn-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 5px;
      }
      /* Sub-menu option buttons: Distinct Complementary Twilight Indigo-Slate */
      .or-study-chip {
        padding: 6px 7px;
        border-radius: 8px;
        border: 1px solid rgba(125, 211, 252, 0.52);
        background: linear-gradient(180deg, rgba(30, 41, 78, 0.84) 0%, rgba(15, 23, 48, 0.90) 100%);
        color: #e0f2fe;
        font-size: 0.62rem;
        line-height: 1.22;
        font-weight: 800;
        cursor: pointer;
        text-align: center;
        text-shadow: 0 1px 3px rgba(0,0,0,0.9);
      }
      .or-folder-panel .or-study-chip.gold {
        border-color: rgba(251, 191, 36, 0.62);
        background: linear-gradient(180deg, rgba(66, 42, 78, 0.86) 0%, rgba(28, 25, 54, 0.92) 100%);
        color: #fef3c7;
      }
      .or-study-chip.full {
        grid-column: 1 / -1;
      }
    `;
  }

  function buildHubStageDom(modal) {
    ensureHubStyles();
    if (modal.dataset.orV727 === "1") return;
    modal.dataset.orV727 = "1";
    modal.className = "or-stage-backdrop hidden";
    modal.style.cssText = "display:none;";

    modal.innerHTML = `
      <div class="or-stage-frame" id="or-stage-frame">
        <video id="or-hub-video" class="or-bg-video" autoplay loop muted playsinline webkit-playsinline preload="auto">
          <source src="${OR_VIDEO_HUB}" type="video/mp4" />
        </video>

        <div class="or-top-bar">
          <div class="or-title-pill">🌌 THE OTHER REALM</div>
          <button id="btn-close-other-realm" type="button" class="modal-close-btn">✕</button>
        </div>

        <div id="or-haven-pins-layer"></div>

        <button id="btn-or-hut-hotspot" type="button" class="or-hut-hotspot" aria-label="Enter Orin's Study"></button>

        <div id="or-boss-drawer" class="or-boss-drawer hidden"></div>

        <div id="or-hut-view" class="or-hut-view hidden">
          <video id="or-hut-video-a" class="or-bg-video or-hut-layer" muted playsinline webkit-playsinline preload="auto" style="opacity:1;z-index:2;">
            <source src="${OR_VIDEO_HUT}" type="video/mp4" />
          </video>
          <video id="or-hut-video-b" class="or-bg-video or-hut-layer" muted playsinline webkit-playsinline preload="auto" style="opacity:0;z-index:1;">
            <source src="${OR_VIDEO_HUT}" type="video/mp4" />
          </video>
          <div class="or-top-bar">
            <button id="btn-or-hut-back" type="button" class="hud-chip-btn">◀ OTHER REALM</button>
            <div class="or-title-pill">🔮 ORIN'S STUDY</div>
            <button id="btn-or-hut-close" type="button" class="modal-close-btn">✕</button>
          </div>
          <button type="button" id="btn-or-telescope-hotspot" class="or-telescope-hotspot" title="Orin's Brass Telescope — Trace Summon Constellations" aria-label="Peer through Orin's Telescope"><span class="or-chart-sparkle sp1">✦</span><span class="or-chart-sparkle sp2">✧</span><span class="or-chart-sparkle sp3">✦</span></button>
          <button type="button" id="btn-or-starchart-hotspot" class="or-wall-starchart-hotspot" title="Orin's Framed Starchart — 5-Ring Astrolabe Puzzle (◆ +50 Rubies)" aria-label="Play Orin's 5-Ring Starchart Puzzle"><span class="or-chart-sparkle sp1">✦</span><span class="or-chart-sparkle sp2" style="animation-delay:2.2s;">✧</span></button>
          <button type="button" id="btn-or-owl-hotspot" class="or-owl-hotspot" aria-label="Play The Owl's Wager"></button>
          <button type="button" class="or-bookshelf-hotspot shelf-alcove" title="Orin's Bookshelf — Open Guidebook" aria-label="Open Guidebook"><span class="or-book-sparkle cyan" style="left:50%;top:48%;animation-delay:1.6s;"></span></button>
          <button type="button" class="or-bookshelf-hotspot shelf-top" title="Orin's Bookshelf — Open Guidebook" aria-label="Open Guidebook"><span class="or-book-sparkle" style="left:16%;top:50%;animation-delay:0.0s;"></span><span class="or-book-sparkle cyan" style="left:52%;top:44%;animation-delay:1.1s;"></span><span class="or-book-sparkle" style="left:86%;top:54%;animation-delay:2.1s;"></span></button>
          <button type="button" class="or-bookshelf-hotspot shelf-mid" title="Orin's Bookshelf — Open Guidebook" aria-label="Open Guidebook"><span class="or-book-sparkle" style="left:28%;top:48%;animation-delay:0.55s;"></span><span class="or-book-sparkle cyan" style="left:74%;top:52%;animation-delay:1.85s;"></span></button>
          <button type="button" class="or-bookshelf-hotspot shelf-low" title="Orin's Bookshelf — Open Guidebook" aria-label="Open Guidebook"><span class="or-book-sparkle" style="left:44%;top:46%;animation-delay:2.45s;"></span></button>
          <div id="or-study-speech" class="or-study-speech-bubble">
            <div class="or-study-speaker">🔮 Archivist Orin</div>
            <div class="or-study-text-row">
              <div id="or-study-text" class="or-study-text"></div>
              <div class="or-study-scroll-btns">
                <button type="button" id="btn-orin-scroll-up" class="or-scroll-arrow" aria-label="Scroll Up">▲</button>
                <button type="button" id="btn-orin-scroll-down" class="or-scroll-arrow" aria-label="Scroll Down">▼</button>
              </div>
            </div>
          </div>
          <div id="or-study-dock" class="or-study-choices-dock">
            <button type="button" id="btn-orin-challenge-trial" class="title-btn gold" style="display:none;width:100%;min-height:38px;margin-bottom:6px;padding:6px 10px;font-size:0.74rem;letter-spacing:0.6px;box-shadow:0 0 16px rgba(250,204,21,0.5);">
              ☕ SPAR FOR THE TEACUP — SOVEREIGN I TRIAL (Lv.32)
            </button>
            <div class="or-folder-header">Ask Orin about…</div>
            <div class="or-folder-row">
              <button type="button" class="or-study-chip lore or-folder-tab" data-orin-folder="lore">📜 General Lore</button>
              <button type="button" class="or-study-chip gold or-folder-tab" data-orin-folder="riddles">🧩 Orin's Riddles</button>
              <button type="button" class="or-study-chip or-folder-tab" data-orin-folder="rift">🌌 The Rift</button>
              <button type="button" class="or-study-chip or-folder-tab" data-orin-folder="banter">💬 Friendly Banter</button>
            </div>
            <div id="or-folder-panel" class="or-folder-panel hidden">
              <div id="or-panel-lore" class="or-panel-group hidden">
                <div class="or-study-btn-grid">
                  <button type="button" class="or-study-chip lore" data-orin-lore="malakor">“Who was Malakor before the Void?”</button>
                  <button type="button" class="or-study-chip lore" data-orin-lore="keystone">“What happened to the Keystone?”</button>
                  <button type="button" class="or-study-chip lore" data-orin-lore="relics">“Why are Mythic Relics so strong?”</button>
                  <button type="button" class="or-study-chip lore" data-orin-lore="peddler">“Who is the Mysterious Peddler?”</button>
                  <button type="button" class="or-study-chip gold full" id="btn-orin-sovereign1" data-orin-lore="sovereign1" style="display:none;">“Wait… where is the Realm 1 Sovereign?”</button>
                  <button type="button" class="or-study-chip gold full" id="btn-orin-father">“How did you find us across the galaxy?”</button>
                </div>
              </div>
              <div id="or-panel-rift" class="or-panel-group hidden">
                <div class="or-study-btn-grid">
                  <button type="button" class="or-study-chip" data-orin-boss="sb_01_ignis_prime">“What wakes the Solar Sanctuary?”</button>
                  <button type="button" class="or-study-chip" data-orin-boss="sb_02_avaros">“How do we reach the Gilded Cavern?”</button>
                  <button type="button" class="or-study-chip" data-orin-boss="sb_03_chronos_null">“What's sealed in the Clockwork Skyland?”</button>
                  <button type="button" class="or-study-chip" data-orin-boss="sb_04_primordial_zero">“What waits at the Eclipse Monolith?”</button>
                </div>
              </div>
              <div id="or-panel-banter" class="or-panel-group hidden">
                <div class="or-study-btn-grid">
                  <button type="button" class="or-study-chip full" id="btn-orin-banter">“Anything happening in the study tonight?”</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const closeAll = () => closeHubModal();
    const btnClose = modal.querySelector("#btn-close-other-realm");
    if (btnClose) btnClose.onclick = closeAll;

    const btnHutClose = modal.querySelector("#btn-or-hut-close");
    if (btnHutClose) btnHutClose.onclick = closeAll;

    const btnHutHotspot = modal.querySelector("#btn-or-hut-hotspot");
    if (btnHutHotspot) btnHutHotspot.onclick = openOrinHutView;

    const btnHutBack = modal.querySelector("#btn-or-hut-back");
    if (btnHutBack) btnHutBack.onclick = closeOrinHutView;
  }

  function playLoopVideo(videoEl) {
    if (!videoEl) return;
    videoEl.muted = true;
    videoEl.defaultMuted = true;
    videoEl.playsInline = true;
    videoEl.loop = true;
    videoEl.play().catch(() => {});
  }

  function pauseLoopVideo(videoEl) {
    if (!videoEl) return;
    try { videoEl.pause(); } catch (_) {}
  }

  function stopHutCrossfadeLoop() {
    _hutLoopActive = false;
    _hutCrossfading = false;
    if (_hutRafId) {
      cancelAnimationFrame(_hutRafId);
      _hutRafId = null;
    }
    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    pauseLoopVideo(modal.querySelector("#or-hut-video-a"));
    pauseLoopVideo(modal.querySelector("#or-hut-video-b"));
  }

  function startHutCrossfadeLoop() {
    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    const vidA = modal.querySelector("#or-hut-video-a");
    const vidB = modal.querySelector("#or-hut-video-b");
    if (!vidA || !vidB) return;

    stopHutCrossfadeLoop();
    _hutLoopActive = true;
    _hutCrossfading = false;
    _hutActiveSlot = 0;

    [vidA, vidB].forEach(v => {
      v.muted = true;
      v.defaultMuted = true;
      v.playsInline = true;
      v.loop = false;
      v.currentTime = 0;
    });

    vidA.style.transition = "none";
    vidB.style.transition = "none";
    vidA.style.zIndex = "2";
    vidB.style.zIndex = "1";
    vidA.style.opacity = "1";
    vidB.style.opacity = "0";
    vidA.setAttribute("playsinline", "");
    vidA.setAttribute("webkit-playsinline", "");
    vidA.setAttribute("muted", "");
    vidB.setAttribute("playsinline", "");
    vidB.setAttribute("webkit-playsinline", "");
    vidB.setAttribute("muted", "");
    vidA.load();
    vidA.play().catch(() => {});

    const tick = () => {
      if (!_hutLoopActive) return;
      const cur = _hutActiveSlot === 0 ? vidA : vidB;
      const nxt = _hutActiveSlot === 0 ? vidB : vidA;

      if (cur.duration && !isNaN(cur.duration) && cur.duration > HUT_FADE_SEC + 0.1) {
        const remaining = cur.duration - cur.currentTime;
        if (remaining <= HUT_FADE_SEC && !_hutCrossfading) {
          _hutCrossfading = true;

          nxt.currentTime = 0;
          nxt.style.transition = "none";
          nxt.style.zIndex = "2";
          cur.style.zIndex = "1";
          nxt.style.opacity = "0";
          nxt.play().catch(() => {});

          void nxt.offsetWidth;
          nxt.style.transition = `opacity ${HUT_FADE_SEC}s linear`;
          nxt.style.opacity = "1";

          setTimeout(() => {
            if (!_hutLoopActive) return;
            cur.pause();
            cur.currentTime = 0;
            cur.style.transition = "none";
            cur.style.opacity = "0";
            _hutActiveSlot = _hutActiveSlot === 0 ? 1 : 0;
            _hutCrossfading = false;
          }, HUT_FADE_SEC * 1000 + 60);
        }
      }
      _hutRafId = requestAnimationFrame(tick);
    };

    _hutRafId = requestAnimationFrame(tick);
  }

  function getOrinLine(lineId, fallbackText) {
    if (typeof window.getDialogueLine === "function") {
      return window.getDialogueLine(lineId, fallbackText);
    }
    return fallbackText;
  }

  function setOrinStudyText(text, speaker = "🔮 Archivist Orin", cueHint = "") {
    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    const spkEl = modal.querySelector(".or-study-speaker");
    const txtEl = modal.querySelector("#or-study-text");
    if (spkEl) spkEl.textContent = speaker;
    if (txtEl) {
      txtEl.textContent = `"${text}"`;
      txtEl.scrollTop = 0;
    }
    if (text && typeof window.playVoiceLine === "function") {
      window.playVoiceLine(cueHint || "orin_line", { matchText: text, speakerHint: "orin" });
    }
  }

  function getDynamicSealedHint(bId, sd) {
    const p = ORIN_STUDY_DIALOGUE.partial || {};
    const bIdx = Number((sd && sd.boardIndex) || 1);
    const rubies = Number((sd && sd.rubies) || 0);
    const pact = Boolean(sd && sd.runFlags && sd.runFlags.bloodPactSigned);

    if (bId === "sb_01_ignis_prime" && bIdx <= 2 && p.sb_01_ignis_prime) {
      return p.sb_01_ignis_prime.stage1;
    }
    if (bId === "sb_02_avaros" && p.sb_02_avaros) {
      if (pact && rubies < 3000) return p.sb_02_avaros.pactOnly;
      if (rubies >= 3000 && !pact) return p.sb_02_avaros.rubiesOnly;
      if (bIdx >= 3) return p.sb_02_avaros.boardOnly;
    }
    if (bId === "sb_03_chronos_null" && p.sb_03_chronos_null) {
      const pm = (sd && sd.pendingModifiers) || {};
      let armed = 0;
      if (Number(pm.forcedNextDiceRoll || 0) >= 1) armed++;
      if (pm.wardOfPassageActive) armed++;
      if (Number(pm.nextMoveBonus || 0) !== 0) armed++;
      if (Number(pm.doubleRubyTilesRemaining || 0) > 0) armed++;
      if (armed >= 2) return p.sb_03_chronos_null.armed2;
      if (armed === 1) return p.sb_03_chronos_null.armed1;
    }
    if (bId === "sb_04_primordial_zero" && p.sb_04_primordial_zero) {
      const diff = typeof window.getActiveDifficulty === "function" ? window.getActiveDifficulty(sd) : null;
      if (diff && (diff.difficulty_id === "diff_veteran" || diff.difficulty_id === "diff_ascendant")) {
        return p.sb_04_primordial_zero.highDiff;
      }
    }
    const idx = SUPERBOSSES.findIndex(x => x.id === bId) + 1;
    return getOrinLine(`ORIN_RIDDLE_SB0${idx}`, ORIN_STUDY_DIALOGUE.riddles[bId] || ORIN_STUDY_DIALOGUE.statusSealed);
  }

  function openGuidebookFromStudy() {
    const isVisible = (el) => {
      if (!el || el.classList.contains("hidden")) return false;
      const cs = window.getComputedStyle(el);
      return cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0";
    };

    const getCandidateModals = () =>
      Array.from(
        document.querySelectorAll(
          "#modal-codex, #codex-modal, #modal-encyclopedia, #encyclopedia-modal, #modal-astral-cloud, #astral-cloud-modal, #modal-guidebook, #guidebook-modal, .codex-backdrop, .codex-modal-backdrop, .codex-overlay, .encyclopedia-backdrop, .encyclopedia-modal, .modal-backdrop"
        )
      ).filter(
        (el) =>
          el.id !== "modal-other-realm" &&
          !el.closest("#modal-other-realm") &&
          !/recipe/i.test(el.id || "")
      );

    const beforeVisible = new Set(getCandidateModals().filter(isVisible));

    const elevateGuidebookModal = () => {
      const nowVisible = getCandidateModals().filter(isVisible);
      const newlyOpened = nowVisible.filter((el) => !beforeVisible.has(el));
      const targets =
        newlyOpened.length > 0
          ? newlyOpened
          : nowVisible.filter((el) =>
              /codex|encyclopedia|guidebook|astral-cloud/i.test(
                `${el.id || ""} ${el.className || ""}`
              )
            );

      targets.forEach((el) => {
        if (el.closest("#ui-board")) {
          const host = document.getElementById("game-shell") || document.body;
          host.appendChild(el);
        }
        const curZ = Number(window.getComputedStyle(el).zIndex || 0);
        if (!curZ || curZ < 136) {
          el.style.zIndex = "136";
        }
      });
      return targets.length > 0;
    };

    const apiObjects = [
      window.AetherguardEncyclopedia,
      window.AstralEncyclopedia,
      window.EncyclopediaModal,
      window.Encyclopedia,
      window.GuidebookModal,
      window.Guidebook,
      window.AstralCodex,
      window.CodexModal,
      window.Codex,
      window.AstralCloud
    ];

    let triggered = false;
    for (const api of apiObjects) {
      if (!api) continue;
      const fn = api.open || api.openModal || api.show;
      if (typeof fn === "function") {
        fn.call(api);
        triggered = true;
        break;
      }
    }

    if (!triggered) {
      const globalFns = [
        window.openAetherguardEncyclopedia,
        window.openEncyclopedia,
        window.openGuidebook,
        window.openAstralCodex,
        window.openCodex,
        window.openCodexModal,
        window.openAstralCloud
      ];
      for (const fn of globalFns) {
        if (typeof fn === "function") {
          fn();
          triggered = true;
          break;
        }
      }
    }

    if (!elevateGuidebookModal()) {
      const hudBtn =
        document.querySelector(
          "#btn-open-encyclopedia, #btn-encyclopedia, #btn-open-guidebook, #btn-guidebook, #btn-open-codex, #btn-codex, #btn-astral-cloud, #btn-open-cloud, #btn-cloud"
        ) ||
        Array.from(
          document.querySelectorAll("#ui-board .board-action-bar button, #ui-board button")
        ).find((b) => {
          if (b.id === "btn-other-realm" || /recipe/i.test(b.id || "")) return false;
          const meta = `${b.id || ""} ${b.title || ""} ${b.getAttribute("aria-label") || ""} ${b.innerHTML || ""}`;
          return /encyclopedia|guidebook|codex|ui_cloud|astral[\s_-]*cloud/i.test(meta);
        });
      if (hudBtn) hudBtn.click();
    }

    elevateGuidebookModal();
    requestAnimationFrame(elevateGuidebookModal);
    setTimeout(elevateGuidebookModal, 40);
  }

  function wireOrinStudyButtons(modal) {
    if (!modal || modal.dataset.orinWired === "1") return;
    modal.dataset.orinWired = "1";
    const telescopeBtn = modal.querySelector("#btn-or-telescope-hotspot");
    if (telescopeBtn) {
      telescopeBtn.onclick = () => {
        if (window.SummonSystem && typeof window.SummonSystem.openStarchartModal === "function") {
          window.SummonSystem.openStarchartModal();
        }
      };
    }
    const wallChartBtn = modal.querySelector("#btn-or-starchart-hotspot");
    if (wallChartBtn) {
      wallChartBtn.onclick = () => openStarchartRingsModal();
    }
    modal.querySelectorAll(".or-bookshelf-hotspot").forEach(shelfBtn => {
      shelfBtn.onclick = () => openGuidebookFromStudy();
    });
    const owlBtn = modal.querySelector("#btn-or-owl-hotspot");
    if (owlBtn) {
      let _owlHoldTimer = null;
      let _owlHoldTriggered = false;
      let _owlSecretClaimed = false;
      owlBtn.style.touchAction = "none";
      owlBtn.style.webkitUserSelect = "none";
      owlBtn.style.userSelect = "none";
      owlBtn.addEventListener("contextmenu", (ev) => ev.preventDefault());

      const clearOwlHold = () => {
        if (_owlHoldTimer) {
          clearTimeout(_owlHoldTimer);
          _owlHoldTimer = null;
        }
      };

      owlBtn.addEventListener("pointerdown", (ev) => {
        _owlHoldTriggered = false;
        clearOwlHold();
        try { owlBtn.setPointerCapture(ev.pointerId); } catch (_) {}
        _owlHoldTimer = setTimeout(() => {
          _owlHoldTimer = null;
          _owlHoldTriggered = true;
          const sdNow = getSave();
          if (!_owlSecretClaimed && sdNow && !(sdNow.runFlags && sdNow.runFlags.owlHoldSecretClaimed)) {
            _owlSecretClaimed = true;
            if (!sdNow.runFlags) sdNow.runFlags = { bloodPactSigned: false, orinHintsShown: {} };
            sdNow.runFlags.owlHoldSecretClaimed = true;
            sdNow.rubies = Number(sdNow.rubies || 0) + 100;
            if (window.LootSystem && typeof window.LootSystem.grantItemToSave === "function") {
              window.LootSystem.grantItemToSave("itm_hp_02", 1);
            }
            saveNow(sdNow);
            if (typeof window.updateBoardHud === "function") window.updateBoardHud();
            setOrinStudyText("Stop staring him down—he's not a plushie, and he knows where I hide the spare keys. Here—take an Aetherial Elixir and 100 Rubies so he stops glaring at me.", "🦉 Impatient Owl");
            if (typeof window.showToast === "function") window.showToast("🦉 Secret! +100 Rubies & 1 Aetherial Elixir!");
          } else {
            setOrinStudyText("He already gave up my stash once. Hold your finger there any longer and he's billing you rent.", "🦉 Unimpressed Owl");
            if (typeof window.showToast === "function") window.showToast("🦉 The Owl narrows his eyes at you.");
          }
        }, 10000);
      });

      owlBtn.addEventListener("pointerup", () => {
        const wasLongHold = _owlHoldTriggered;
        clearOwlHold();
        if (!wasLongHold) {
          openOwlWagerModal();
        }
      });
      owlBtn.addEventListener("pointercancel", clearOwlHold);
      owlBtn.addEventListener("pointerleave", clearOwlHold);
    }
    const upBtn = modal.querySelector("#btn-orin-scroll-up");
    const dnBtn = modal.querySelector("#btn-orin-scroll-down");
    const txtBox = modal.querySelector("#or-study-text");
    if (upBtn && txtBox) upBtn.onclick = () => txtBox.scrollBy({ top: -48, behavior: "smooth" });
    if (dnBtn && txtBox) dnBtn.onclick = () => txtBox.scrollBy({ top: 48, behavior: "smooth" });


    modal.querySelectorAll("[data-orin-boss]").forEach(btn => {
      btn.onclick = () => {
        const bId = btn.dataset.orinBoss;
        const boss = SUPERBOSSES.find(b => b.id === bId);
        const sd = getSave();
        ensureSaveFields(sd);
        const unlocked = Boolean(sd && sd.otherRealmUnlocks && sd.otherRealmUnlocks[bId]);
        const defeated = Boolean(sd && sd.otherRealmDefeated && sd.otherRealmDefeated[bId]);
        if (defeated) {
          setOrinStudyText(getOrinLine(`ORIN_CLEAR_SB0${SUPERBOSSES.findIndex(x=>x.id===bId)+1}`, ORIN_STUDY_DIALOGUE.clears[bId] || ORIN_STUDY_DIALOGUE.statusDefeated), `👑 ${boss ? boss.name : "Victory"}`);
        } else if (unlocked) {
          setOrinStudyText(getOrinLine("ORIN_STATUS_UNSEALED", ORIN_STUDY_DIALOGUE.statusUnsealed), `⚡ ${boss ? boss.name : "Rift Unsealed"}`);
        } else {
          const dynamicMsg = getDynamicSealedHint(bId, sd);
          setOrinStudyText(dynamicMsg, `🔮 ${boss ? boss.name : "Sealed Haven"}`);
        }
      };
    });

    modal.querySelectorAll("[data-orin-lore]").forEach(btn => {
      btn.onclick = () => {
        const lKey = btn.dataset.orinLore;
        const labels = {
          malakor: "🌑 Lore — Malakor & the Void",
          keystone: "✨ Lore — The Keystone & Elements",
          relics: "👑 Lore — Mythic Relics",
          peddler: "🧳 Lore — The Mysterious Peddler",
          sovereign1: "👑 Lore — The Missing First Sovereign"
        };
        const lineId = `ORIN_LORE_${String(lKey || "").toUpperCase()}`;
        const fb = (ORIN_STUDY_DIALOGUE.lore && ORIN_STUDY_DIALOGUE.lore[lKey]) || "";
        setOrinStudyText(getOrinLine(lineId, fb), labels[lKey] || "🔮 Archivist Orin");
      };
    });

    const folderPanel = modal.querySelector("#or-folder-panel");
    const folderTabs = modal.querySelectorAll(".or-folder-tab");
    const folderGroups = {
      lore: modal.querySelector("#or-panel-lore"),
      rift: modal.querySelector("#or-panel-rift"),
      banter: modal.querySelector("#or-panel-banter")
    };
    const setActiveFolder = (key) => {
      if (key === "riddles") {
        openRiddlesModal();
        return;
      }
      const targetGroup = folderGroups[key];
      const alreadyOpen = targetGroup && !targetGroup.classList.contains("hidden");
      Object.values(folderGroups).forEach(g => { if (g) g.classList.add("hidden"); });
      folderTabs.forEach(t => t.classList.remove("active"));
      if (alreadyOpen || !targetGroup) {
        if (folderPanel) folderPanel.classList.add("hidden");
      } else {
        targetGroup.classList.remove("hidden");
        if (folderPanel) folderPanel.classList.remove("hidden");
        const activeTab = modal.querySelector(`.or-folder-tab[data-orin-folder="${key}"]`);
        if (activeTab) activeTab.classList.add("active");
      }
    };
    folderTabs.forEach(tab => {
      tab.onclick = () => setActiveFolder(tab.dataset.orinFolder);
    });
    const riddlesBtn = modal.querySelector("#btn-orin-riddles");
    if (riddlesBtn) {
      riddlesBtn.onclick = () => openRiddlesModal();
    }
    const fatherBtn = modal.querySelector("#btn-orin-father");
    if (fatherBtn) {
      fatherBtn.onclick = () => setOrinStudyText(getOrinLine("ORIN_META_FATHER", ORIN_STUDY_DIALOGUE.metaFather), "🔮 Archivist Orin");
    }

    const trialBtn = modal.querySelector("#btn-orin-challenge-trial");
    if (trialBtn) {
      trialBtn.onclick = () => {
        const sdNow = getSave();
        const beatenBefore = Boolean(sdNow && sdNow.otherRealmDefeated && sdNow.otherRealmDefeated.sb_00_orin);
        const ok = window.confirm(
          (beatenBefore
            ? "Rematch Archivist Orin, the First Sovereign (Lv.32 Pinnacle Trial)?\n\n"
            : "Challenge Archivist Orin, the First Sovereign (Lv.32 Pinnacle Trial)?\n\n") +
          "• Cycles through all 10 Elements (including Ice & Radiation) every round\n" +
          "• 0 Elemental Weaknesses & 1.5× Offensive Mastery in all 10 Elements\n" +
          "• Tests Meal Buffs, Gem Sockets, Summons, Primers & Cosmetic Passives\n" +
          "• Pinnacle Trophy: Cup of Orin's Tea (+25% All Stats, 0 MP Summons & Infinite Meal Steep!)"
        );
        if (ok) challengeBoss("sb_00_orin");
      };
    }

    const banterBtn = modal.querySelector("#btn-orin-banter");
    if (banterBtn) {
      banterBtn.onclick = () => {
        const line = ORIN_STUDY_DIALOGUE.banter[_orinBanterIdx % ORIN_STUDY_DIALOGUE.banter.length];
        _orinBanterIdx++;
        setOrinStudyText(line, "🔮 Archivist Orin");
      };
    }
  }

  function openOrinHutView() {
    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    wireOrinStudyButtons(modal);
    const sd = getSave();
    ensureSaveFields(sd);
    const allFourVanquished = Boolean(sd && SUPERBOSSES.every(b => sd.otherRealmDefeated && sd.otherRealmDefeated[b.id]));
    const orinTrialReady = isOrinTrialUnlocked(sd);
    const orinBeaten = Boolean(sd && sd.otherRealmDefeated && sd.otherRealmDefeated.sb_00_orin);
    const sov1Btn = modal.querySelector("#btn-orin-sovereign1");
    if (sov1Btn) sov1Btn.style.display = allFourVanquished ? "" : "none";
    const trialBtn = modal.querySelector("#btn-orin-challenge-trial");
    if (trialBtn) {
      trialBtn.style.display = orinTrialReady ? "block" : "none";
      trialBtn.textContent = orinBeaten
        ? "☕ REMATCH ARCHIVIST ORIN — SOVEREIGN I (◆ 5,000)"
        : "☕ SPAR FOR THE TEACUP — SOVEREIGN I TRIAL (Lv.32)";
    }
    if (sd && !sd.runFlags.orinPrologueSeen) {
      sd.runFlags.orinPrologueSeen = true;
      saveNow(sd);
      setOrinStudyText(getOrinLine("ORIN_STUDY_01", ORIN_STUDY_DIALOGUE.prologue), "🔮 Archivist Orin");
    } else if (sd && orinBeaten && !sd.runFlags.orinDefeatedCongratsSeen) {
      sd.runFlags.orinDefeatedCongratsSeen = true;
      saveNow(sd);
      setOrinStudyText("Well… I suppose the kettle is yours, fair and square. Ten elements at full turn and you didn't yield an inch. Mind the rim—it's hot, and Bubo still hasn't forgiven you for scuffing the rug.", "☕ Archivist Orin, First Sovereign");
    } else if (sd && orinTrialReady && !sd.runFlags.orinTrialPromptSeen) {
      sd.runFlags.orinTrialPromptSeen = true;
      saveNow(sd);
      setOrinStudyText("So you saw right through my little riddle, did you? Four outer crowns in your pack and the First Sovereign unmasked in his own armchair. Very well—set your gemstones, eat a proper meal, and step out onto the balcony whenever you want to see all ten elements turn at once. If you best me, I'll pour you a cup from my own kettle.", "👑 Archivist Orin, First Sovereign");
    } else if (sd && allFourVanquished && !sd.runFlags.orinFourCrownsSeen) {
      sd.runFlags.orinFourCrownsSeen = true;
      saveNow(sd);
      setOrinStudyText(getOrinLine("ORIN_FOUR_CROWNS", ORIN_STUDY_DIALOGUE.fourCrownsCleared), "👑 The First Sovereign");
    } else {
      const line = ORIN_STUDY_DIALOGUE.banter[_orinBanterIdx % ORIN_STUDY_DIALOGUE.banter.length];
      _orinBanterIdx++;
      setOrinStudyText(line, orinBeaten ? "☕ Archivist Orin, First Sovereign" : "🔮 Archivist Orin");
    }
    const drawer = modal.querySelector("#or-boss-drawer");
    if (drawer) drawer.classList.add("hidden");
    const hutView = modal.querySelector("#or-hut-view");
    const hubVid = modal.querySelector("#or-hub-video");
    if (hutView) hutView.classList.remove("hidden");
    pauseLoopVideo(hubVid);
    if (window.AudioEngine) { if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts(); window.AudioEngine.play("orin_study"); }
    startHutCrossfadeLoop();
  }

  function closeOrinHutView() {
    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    const hutView = modal.querySelector("#or-hut-view");
    const hubVid = modal.querySelector("#or-hub-video");
    if (hutView) hutView.classList.add("hidden");
    stopHutCrossfadeLoop();
    if (window.AudioEngine) { if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts(); window.AudioEngine.play("other_realm"); }
    playLoopVideo(hubVid);
  }

  function renderBossDrawer(bossId) {
    const sd = getSave();
    const modal = document.getElementById("modal-other-realm");
    if (!sd || !modal) return;
    const drawer = modal.querySelector("#or-boss-drawer");
    if (!drawer) return;

    const b = SUPERBOSSES.find(x => x.id === bossId);
    if (!b) {
      drawer.classList.add("hidden");
      return;
    }

    _selectedBossId = b.id;
    const unlocked = Boolean(sd.otherRealmUnlocks[b.id]);
    const defeated = Boolean(sd.otherRealmDefeated[b.id]);
    const relRow = MYTHIC_RELICS.find(r => r.relic_id === b.relicId);
    const activeIcon = defeated ? b.crownIcon : (unlocked ? b.bossIcon : b.sealIcon);

    drawer.innerHTML = `
      <div style="display:flex;align-items:flex-start;gap:10px;">
        <img src="${activeIcon}" alt="${unlocked ? b.name : "Sealed Sovereign"}" style="width:58px;height:58px;border-radius:50%;object-fit:cover;border:2px solid ${defeated ? "#4ade80" : (unlocked ? "#fde047" : "#a855f7")};flex-shrink:0;" onerror="this.style.display='none';" />
        <div style="min-width:0;flex:1;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <span style="font-size:0.68rem;font-weight:900;color:${defeated ? "#4ade80" : (unlocked ? "#fde047" : "#c084fc")};">
              ${defeated ? "👑 VANQUISHED" : (unlocked ? `⚡ RIFT UNSEALED • Lv.${b.level}` : `🔒 SEALED • REALM ${b.realmBoard}`)}
            </span>
            <button type="button" id="btn-or-drawer-close" class="modal-close-btn" style="width:24px;height:24px;font-size:0.75rem;">✕</button>
          </div>
          <div style="font-size:0.9rem;font-weight:900;color:#f8fafc;margin:2px 0;">
            ${unlocked ? b.name : `Unidentified Realm ${b.realmBoard} Sovereign`}
          </div>
          ${unlocked
            ? `<div style="font-size:0.71rem;color:#cbd5e1;margin-bottom:4px;">Aegis: <strong>${b.aegisCycle.map(p => p.join("/")).join(" → ")}</strong></div>
               <div style="font-size:0.71rem;color:#f5d0fe;line-height:1.25;"><strong>${b.relicName}</strong> — ${relRow ? relRow.effect_description : ""}</div>`
            : `<div style="font-size:0.72rem;color:#e9d5ff;font-style:italic;line-height:1.3;">🔮 Orin whispers: "${b.orinHint}"</div>`}
        </div>
      </div>
      <div style="margin-top:10px;">
        <button type="button" class="title-btn ${unlocked ? "gold" : ""}" id="btn-or-drawer-fight" style="width:100%;min-height:40px;font-size:0.8rem;" ${!unlocked ? "disabled" : ""}>
          ${!unlocked ? "🔒 SEAL INTACT" : (defeated ? `🔁 REMATCH (◆ ${b.rematchRubies})` : "⚔️ ENTER RIFT")}
        </button>
      </div>
    `;

    const dClose = drawer.querySelector("#btn-or-drawer-close");
    if (dClose) dClose.onclick = () => { drawer.classList.add("hidden"); _selectedBossId = null; };

    const dFight = drawer.querySelector("#btn-or-drawer-fight");
    if (dFight && unlocked) dFight.onclick = () => challengeBoss(b.id);

    drawer.classList.remove("hidden");
  }

  function renderHavenPins() {
    const sd = getSave();
    const modal = document.getElementById("modal-other-realm");
    if (!sd || !modal) return;
    const layer = modal.querySelector("#or-haven-pins-layer");
    if (!layer) return;

    layer.innerHTML = SUPERBOSSES.map(b => {
      const unlocked = Boolean(sd.otherRealmUnlocks[b.id]);
      const defeated = Boolean(sd.otherRealmDefeated[b.id]);
      const stateCls = defeated ? "is-vanquished" : (unlocked ? "is-unsealed" : "is-sealed");
      const iconSrc = defeated ? b.crownIcon : (unlocked ? b.bossIcon : b.sealIcon);
      const iconFile = String(iconSrc || "").split("/").pop();
      const pinFallbacks = [
        `assets/ui/${iconFile}`,
        unlocked && !defeated ? b.sprite : "",
        `assets/enemies/boss_${b.id}.png`,
        `assets/ui/icons/${iconFile.replace(/\.png$/i, ".PNG")}`
      ].filter(Boolean).join("|");
      return `
        <button type="button" class="or-haven-pin ${stateCls}" data-sbid="${b.id}" style="left:${b.mapPos.left};top:${b.mapPos.top};" aria-label="${unlocked ? b.name : `Realm ${b.realmBoard} Sealed Haven`}">
          <img src="${iconSrc}" data-fallbacks="${pinFallbacks}" data-fidx="0" alt="${unlocked ? b.name : "?"}" onerror="const l=(this.dataset.fallbacks||'').split('|').filter(Boolean);const fi=Number(this.dataset.fidx||0);if(fi<l.length){this.dataset.fidx=String(fi+1);this.src=l[fi];}else{this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='flex';}" /><span style="display:none;width:100%;height:100%;align-items:center;justify-content:center;font-size:1.85rem;font-weight:900;color:${defeated ? "#4ade80" : (unlocked ? "#fde047" : "#e9d5ff")};text-shadow:0 2px 10px rgba(0,0,0,0.9);">${defeated ? "👑" : "?"}</span>
        </button>
      `;
    }).join("");

    layer.querySelectorAll(".or-haven-pin").forEach(btn => {
      btn.onclick = () => renderBossDrawer(btn.dataset.sbid);
    });
  }

  function openHubModal() {
    const sd = getSave();
    if (!sd) return;
    ensureSaveFields(sd);
    injectMythicRelicsIntoCatalog();

    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    buildHubStageDom(modal);
    closeOrinHutView();
    renderHavenPins();

    const drawer = modal.querySelector("#or-boss-drawer");
    if (drawer) {
      if (_selectedBossId) renderBossDrawer(_selectedBossId);
      else drawer.classList.add("hidden");
    }

    modal.classList.remove("hidden");
    modal.style.display = "flex";
    if (window.AudioEngine) { if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts(); window.AudioEngine.play("other_realm"); }
    playLoopVideo(modal.querySelector("#or-hub-video"));
  }

  function closeHubModal() {
    const modal = document.getElementById("modal-other-realm");
    if (!modal) return;
    pauseLoopVideo(modal.querySelector("#or-hub-video"));
    stopHutCrossfadeLoop();
    modal.classList.add("hidden");
    modal.style.display = "none";
    if (window.AudioEngine && (!window.CombatEngine || !window.CombatEngine.getState().active)) {
      window.AudioEngine.playBoardBgm((getSave() && getSave().boardIndex) || 1);
    }
  }

  function bootOtherRealm() {
    injectMythicRelicsIntoCatalog();
    guardLootSystemFromMythics();

    const btnOpen = document.getElementById("btn-other-realm");
    if (btnOpen) {
      btnOpen.innerHTML = `${ic("ui_other_realm", "🌌")}`;
      btnOpen.addEventListener("click", openHubModal);
    }
    syncHudBadge();
  }


  // ==================== ORIN'S RIDDLES (16 TIERED LORE RIDDLES) ====================
  const ORIN_RIDDLES = [
    // Tier 1: Easy — Otherworldly Nursery Rhymes (150 * Board # Rubies + 1 Consumable)
    {
      id: "r01", tier: 1, tierLabel: "Easy", rubyBase: 150, rewardType: "consumable",
      title: "The Hungry Box",
      text: "Gold on the trim and a latch on the wood,\nPromising riches that look mighty good.\nLift up the lid if you’re feeling quite brave—\nOne little word is the feast that it craves!",
      choices: ['"Gold!"', '"Food!"', '"Run!"', '"Shiny!"'],
      answer: 1
    },
    {
      id: "r02", tier: 1, tierLabel: "Easy", rubyBase: 150, rewardType: "consumable",
      title: "The Tax-Paying Merchant",
      text: "Twenty-five, fifty, and seventy-five,\nDusting his coat just to keep trade alive.\nPays all his taxes and sells on the trail—\nNo refunds for Mimics, no credit on sale!",
      choices: ["Archivist Orin", "Barnaby", "The Astral Blacksmith", "The Mysterious Peddler"],
      answer: 1
    },
    {
      id: "r03", tier: 1, tierLabel: "Easy", rubyBase: 150, rewardType: "consumable",
      title: "The Vanguard's Trio",
      text: "Red on his blade and a spark in his eye,\nLeading the charge underneath a split sky.\nFlame in the front, and bright light when he stands—\nWhat is the third force he holds in his hands?",
      choices: ["Lightning", "Ice", "Radiation", "Wind"],
      answer: 2
    },
    {
      id: "r04", tier: 1, tierLabel: "Easy", rubyBase: 150, rewardType: "consumable",
      title: "The Banned Telescope",
      text: "Brass on the roof pointed out to the sky,\nFogged by a breath and a very loud sigh.\nBeefstew stepped close just to steal him a peek—\nWhat did he rattle for most of the week?",
      choices: ["The owl's perch", "The constellations", "The hearth fire", "The floorboards"],
      answer: 1
    },
    // Tier 2: Medium — Otherworldly Nursery Rhymes (300 * Board # Rubies + 1 Rare Consumable)
    {
      id: "r05", tier: 2, tierLabel: "Medium", rubyBase: 300, rewardType: "rare_consumable",
      title: "The Ranger's Edge",
      text: "Quick as a gale and as cool as the snow,\nBending the breeze to the pull of her bow.\nHardest to pin when the battle turns bleak—\nWhich trait makes her strike before foes even speak?",
      choices: ["Tenacity", "Speed", "Wisdom", "Defense"],
      answer: 1
    },
    {
      id: "r06", tier: 2, tierLabel: "Medium", rubyBase: 300, rewardType: "rare_consumable",
      title: "The Permanent Hammer",
      text: "Blades may be traded and armor may crack,\nYet star-tempered steel never vanishes back.\nWhen you unequip old gear to put on the new,\nWhere does the Blacksmith’s bright blessing stay true?",
      choices: ["The old weapon", "Your Ruby pouch", "The equipment slot itself", "The board tile"],
      answer: 2
    },
    {
      id: "r07", tier: 2, tierLabel: "Medium", rubyBase: 300, rewardType: "rare_consumable",
      title: "The Two-Element Spark",
      text: "First leave a glow on the hide of your foe,\nThen strike with a rival to make it all blow.\nPair up two forces to shatter the seam—\nWhat is the name of this two-parted scheme?",
      choices: ["Primer & Detonator", "Ward & Counter", "Surge & Break", "Echo & Rift"],
      answer: 0
    },
    {
      id: "r08", tier: 2, tierLabel: "Medium", rubyBase: 300, rewardType: "rare_consumable",
      title: "The Voidweaver's Weight",
      text: "Poems of endings and dust from the grave,\nQuiet as shadow, yet oddly she saves.\nMonsters ignore her to swing at the rest—\nWhat is it, oddly, she seems to do best?",
      choices: ["Tank", "Support", "Counter", "Ambush"],
      answer: 1
    },
    // Tier 3: Hard — Archivist's Word-Vomit (600 * Board # Rubies + 1 Weapon/Armor Piece)
    {
      id: "r09", tier: 3, tierLabel: "Hard", rubyBase: 600, rewardType: "gear",
      title: "The Broken Wheel's Echoes",
      text: "Eight! Eight tidy spokes turning smooth as a brass astrolabe—Fire, Water, Earth, Wind, Lightning, Holy, Dark, Void—until somebody got loud in the Citadel and yanked the pin clean out, and suddenly the seam hissed and two uninvited little ghosts fell right through the cracks, one that bites colder than winter and one that hums after the flash fades, and now everyone pretends they were always on the wheel when they really just slipped loose together—what pair am I rambling about?",
      choices: ["Light & Shadow", "Frost & Fallout (Ice & Radiation)", "Thunder & Mist", "Stone & Void"],
      answer: 1
    },
    {
      id: "r10", tier: 3, tierLabel: "Hard", rubyBase: 600, rewardType: "gear",
      title: "The Steward's Fall",
      text: "People love calling him a tyrant from page one—no, no, read the margin notes! Before the yelling started, before the boards fractured like dropped teacups, he sat in the quiet dark of the Citadel doing the dullest, most vital job imaginable: tending the hush between the eight forces so none of them drowned out the rest—until the outer realms wouldn't stop buzzing and he snapped and tried to eat the whole chorus. What was he, before the fall?",
      choices: ["Forgemaster of the Keystone", "Steward of the silence between elements", "First Archivist of the Study", "Keeper of the Waygate"],
      answer: 1
    },
    {
      id: "r11", tier: 3, tierLabel: "Hard", rubyBase: 600, rewardType: "gear",
      title: "The Owl's Dilemma",
      text: "Do you know how old that bird is? Empires have crumbled to chalk dust right through that brass lens and he didn't even blink once—not a single feather out of place!—yet the very second one small, soft-spoken guest gets bored during my lecture and starts absentmindedly gnawing on the frayed hem of my velvet robe, the poor creature puffs up twice his size and won't come down from the rafters. What tiny menace broke his composure?",
      choices: ["Mal lighting sparks near the scrolls", "Lambchop chewing the hem of my robe", "Gen’s cold draft", "Barnaby’s tax receipts"],
      answer: 1
    },
    {
      id: "r12", tier: 3, tierLabel: "Hard", rubyBase: 600, rewardType: "gear",
      title: "The Two Tolls",
      text: "Do NOT mix him up with Barnaby—Barnaby dusts his coat, pays his road tax, and refuses to deal in anything that breathes back! No, the hooded one slips sideways through the cracks Malakor left behind, lays a relic on the air between you, and says coin or skin; refuse his glittering stones and you walk away stripped to a heartbeat, dry as a bone where your magic lives, knocked down a full tier of fury, with a purple curse clinging to your ribs for two fights. Name the price of the darker ink.",
      choices: ["Rubies, XP, and a weapon", "1 HP, 0 MP, and -100 Limit (plus Void Hex)", "Half your tiles, a Relic, and Blind", "2,000 Rubies and a boss rematch"],
      answer: 1
    },
    // Tier 4: Very Hard — Archivist's Word-Vomit (1000 * Board # Rubies + 1 Unowned Mastery Relic)
    {
      id: "r13", tier: 4, tierLabel: "Very Hard", rubyBase: 1000, rewardType: "relic",
      title: "The Unseen Link",
      text: "Four travelers, zero saddlebags, not a single wheelbarrow of parchment between you—and yet somehow, sixty trading cards in glossy sleeves, every beast you’ve met, and an entire rulebook keep showing up right in your pocket the instant you blink! I didn’t shrink the library, I’m not a pack mule, and I certainly didn't hand you the key to my shelves; I just blew one curling ribbon of magic pipe-smoke up through the rafters and linked my study straight to your pockets. What do you call it?",
      choices: ["A Waygate rune", "The Astral Cloud", "Malakor’s fracture", "The loaded d6"],
      answer: 1
    },
    {
      id: "r14", tier: 4, tierLabel: "Very Hard", rubyBase: 1000, rewardType: "relic",
      title: "The Stun Threshold",
      text: "Listen closely because nobody ever counts past two: the first blow locks their knees, fine; the second rattles their teeth and buys you another breath, splendid; then somebody gets greedy and swings a third time thinking the trick lasts forever, and suddenly their skull rings shut like a vault door—ignoring the stun flat out and flashing a cheeky little count-down badge before the whole cycle resets after five. What exact words flash on that third blocked blow?",
      choices: ["Stun Guard", "Immunity +3", "Iron Will", "Null Ward"],
      answer: 1
    },
    {
      id: "r15", tier: 4, tierLabel: "Very Hard", rubyBase: 1000, rewardType: "relic",
      title: "The Quiet Night",
      text: "Oh, you’d love the whole neat story right now, wouldn’t you? How an old archivist squinted across the dark between stars and plucked two elemental sparks and two wildly confused pasture-dwellers right out of thin air—well, save your ink, it’s a story for a much quieter night than this one, and all you’re getting out of me is that I happened to know someone important, and I’m very glad I listened to him. Who was it?",
      choices: ["King", "Mentor", "Father", "Creator"],
      answer: 2
    },
    {
      id: "r16", tier: 4, tierLabel: "Very Hard", rubyBase: 1000, rewardType: "relic",
      title: "The Forgemaster's Order",
      text: "Twelve slots on the Armory silhouette—looks neat, looks symmetrical, makes every neat-freak grin—until you actually climb the steps to the Titan's anvil with a sack of Rubies and realize two of those glowing sockets refuse the hammer completely because they aren’t forged steel at all, they’re ancient charms bound to the soul. Count the ones that will take the heat on a single hero—weapon included—and don’t get tripped up by the pair that won’t!",
      choices: ["6", "8", "10", "12"],
      answer: 2
    },
    {
      id: "r17", tier: 4, tierLabel: "Very Hard", rubyBase: 1000, rewardType: "relic",
      title: "The Missing Throne",
      text: "Count the islands out my window if you think your arithmetic is sharp: Realm Two blazes in marble, Three hoards gold in the dark, Four ticks backward in the storm, and Five stares straight into the eclipse—yet nobody ever stops at the bottom of the asteroid stair to ask where Realm One’s Sovereign went, why Malakor can’t boss us around while the Keystone sits torn from its socket, or why cosmic law forbids us from smacking the thief who holds it ourselves! Who traded a stone pedestal for bookshelves, an owl, and a kettle on the first haven?",
      choices: ["Barnaby the Wandering Peddler", "Archivist Orin", "The Astral Blacksmith", "The Mysterious Peddler"],
      answer: 1
    }
  ];

  let _activeRiddleIdx = 0;
  let _riddleWrongChoices = {};

  function openRiddlesModal() {
    const sd = getSave();
    if (!sd) return;
    ensureSaveFields(sd);
    if (!sd.orinRiddlesSolved || typeof sd.orinRiddlesSolved !== "object") sd.orinRiddlesSolved = {};

    let modal = document.getElementById("modal-orin-riddles");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "modal-orin-riddles";
      modal.className = "modal-backdrop";
      modal.style.cssText = "display:none;z-index:128;background:rgba(3,6,14,0.85);align-items:center;justify-content:center;padding:12px;";
      modal.innerHTML = `
        <div class="modal-card" style="max-width:420px;width:100%;max-height:86vh;display:flex;flex-direction:column;">
          <div class="modal-header">
            <span id="riddle-modal-title">🧩 ORIN'S RIDDLES</span>
            <button type="button" id="btn-close-riddles" class="modal-close-btn">✕</button>
          </div>
          <div class="modal-body" id="riddle-modal-body" style="overflow-y:auto;gap:8px;"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.querySelector("#btn-close-riddles").onclick = () => { modal.style.display = "none"; };
      modal.addEventListener("click", (ev) => { if (ev.target === modal) { modal.style.display = "none"; if (window.AudioEngine) { if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts(); window.AudioEngine.play("orin_study"); } } });
    }

    const renderRiddle = () => {
      const allFourNow = Boolean(sd && SUPERBOSSES.every(b => sd.otherRealmDefeated && sd.otherRealmDefeated[b.id]));
      const visibleRiddles = allFourNow ? ORIN_RIDDLES : ORIN_RIDDLES.filter(x => x.id !== "r17");
      if (_activeRiddleIdx >= visibleRiddles.length) _activeRiddleIdx = 0;
      const r = visibleRiddles[_activeRiddleIdx] || visibleRiddles[0];
      const solved = Boolean(sd.orinRiddlesSolved[r.id]);
      const wrongSet = _riddleWrongChoices[r.id] || new Set();
      const solvedCount = visibleRiddles.filter(x => sd.orinRiddlesSolved[x.id]).length;
      const body = modal.querySelector("#riddle-modal-body");
      const titleEl = modal.querySelector("#riddle-modal-title");
      if (titleEl) titleEl.textContent = `🧩 ORIN'S RIDDLES (${solvedCount}/${visibleRiddles.length})`;
      if (!body) return;

      const bIdx = Math.max(1, Number(sd.boardIndex || 1));
      const fullRuby = r.rubyBase * bIdx;
      const multByMisses = [1.0, 0.50, 0.25, 0.10];
      const curMult = multByMisses[Math.min(3, wrongSet.size)] || 0.10;
      const curRuby = Math.max(10, Math.round(fullRuby * curMult));
      const payoutLabel = wrongSet.size === 0
        ? `◆ ${fullRuby} Rubies + Bonus (1st Try)`
        : (wrongSet.size >= 3 ? `◆ ${curRuby} / ${fullRuby} Rubies (10% Default)` : `◆ ${curRuby} / ${fullRuby} Rubies (${Math.round(curMult * 100)}%)`);

      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.72rem;color:#fde047;font-weight:800;">
          <span>#${_activeRiddleIdx + 1} • ${r.tierLabel.toUpperCase()}</span>
          <span>${solved ? (sd.orinRiddleAwards && sd.orinRiddleAwards[r.id] ? `✅ WON ${sd.orinRiddleAwards[r.id].won} / ${sd.orinRiddleAwards[r.id].max} ◆` : "✅ SOLVED") : payoutLabel}</span>
        </div>
        <div style="font-size:0.92rem;font-weight:900;color:#f8fafc;">${r.title}</div>
        <div style="background:rgba(15,23,42,0.85);border:1px solid rgba(253,224,71,0.35);border-radius:10px;padding:10px;font-size:0.78rem;line-height:1.42;color:#e2e8f0;font-style:italic;white-space:pre-line;">"${r.text}"</div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
          ${r.choices.map((c, ci) => {
            const isWrong = wrongSet.has(ci);
            const isCorrect = solved && ci === r.answer;
            const styleExtra = isCorrect
              ? "border-color:#4ade80;background:rgba(20,83,45,0.65);color:#bbf7d0;"
              : (isWrong ? "opacity:0.42;text-decoration:line-through;" : "");
            return `<button type="button" class="title-btn" data-rchoice="${ci}" style="min-height:38px;font-size:0.76rem;text-align:left;padding:6px 10px;${styleExtra}" ${solved || isWrong ? "disabled" : ""}>${["A","B","C","D"][ci]}) ${c}</button>`;
          }).join("")}
        </div>
        <div style="display:flex;justify-content:space-between;gap:8px;margin-top:8px;">
          <button type="button" id="btn-riddle-prev" class="hud-chip-btn" ${_activeRiddleIdx <= 0 ? "disabled" : ""}>◀ PREV</button>
          <button type="button" id="btn-riddle-next" class="hud-chip-btn" ${_activeRiddleIdx >= visibleRiddles.length - 1 ? "disabled" : ""}>NEXT ▶</button>
        </div>
      `;

      body.querySelector("#btn-riddle-prev").onclick = () => { if (_activeRiddleIdx > 0) { _activeRiddleIdx--; renderRiddle(); } };
      body.querySelector("#btn-riddle-next").onclick = () => { if (_activeRiddleIdx < visibleRiddles.length - 1) { _activeRiddleIdx++; renderRiddle(); } };
      body.querySelectorAll("[data-rchoice]").forEach(btn => {
        btn.onclick = () => {
          const picked = Number(btn.dataset.rchoice);
          if (picked === r.answer) {
            const misses = wrongSet.size;
            const firstTry = misses === 0;
            const rubyReward = curRuby;
            sd.orinRiddlesSolved[r.id] = true;
            if (!sd.orinRiddleAwards || typeof sd.orinRiddleAwards !== "object") sd.orinRiddleAwards = {};
            sd.orinRiddleAwards[r.id] = { won: rubyReward, max: fullRuby, misses };
            sd.rubies = Number(sd.rubies || 0) + rubyReward;
            let extraNote = "";
            if (firstTry && window.LootSystem) {
              if (r.rewardType === "consumable" && typeof window.LootSystem.grantItemToSave === "function") {
                window.LootSystem.grantItemToSave("itm_hp_02", 1);
                extraNote = " + 1 Aetherial Elixir!";
              } else if (r.rewardType === "rare_consumable" && typeof window.LootSystem.grantItemToSave === "function") {
                window.LootSystem.grantItemToSave("itm_revive_01", 1);
                extraNote = " + 1 Phoenix Feather!";
              } else if (r.rewardType === "gear" && typeof window.LootSystem.rollSmartArmorDrop === "function") {
                const gr = window.LootSystem.rollSmartArmorDrop(Math.max(1, (bIdx - 1) * 3 + 1), Math.min(12, bIdx * 3), 50);
                if (gr && gr.item) extraNote = ` + ${gr.item.name}!`;
              } else if (r.id === "r17" && typeof window.LootSystem.grantItemToSave === "function") {
                window.LootSystem.grantItemToSave("REL_ORIN_KEYSTONE", 1);
                extraNote = " + 🌟 Keystone of the First Sovereign!";
              } else if (r.rewardType === "relic" && typeof window.LootSystem.rollSmartRelicDrop === "function") {
                const rr = window.LootSystem.rollSmartRelicDrop(50);
                if (rr && rr.item) extraNote = ` + Relic: ${rr.item.name}!`;
              }
            }
            if (r.id === "r17" && allFourNow) {
              sd.otherRealmUnlocks.sb_00_orin = true;
              const hutModal = document.getElementById("modal-other-realm");
              const tBtn = hutModal && hutModal.querySelector("#btn-orin-challenge-trial");
              if (tBtn) {
                tBtn.style.display = "block";
                tBtn.textContent = "☕ SPAR FOR THE TEACUP — SOVEREIGN I TRIAL (Lv.32)";
              }
              setOrinStudyText("Hah! Caught red-handed in my own study. Four outer crowns in your pack and my final riddle cracked… Very well. Whenever you think your gear, meals, gems, and summons are truly ready, tap the golden challenge banner below and I'll show you how all ten elements turn together.", "👑 Archivist Orin, First Sovereign");
              extraNote += " • ☕ Orin's Sovereign Trial Unlocked in Study!";
            }
            saveNow(sd);
            syncHudBadge();
            if (typeof window.updateBoardHud === "function") window.updateBoardHud();
            const toastMsg = firstTry
              ? `🎉 First try! Won ${rubyReward} / ${fullRuby} Rubies${extraNote}`
              : (misses >= 3
                  ? `😅 Solved by default! Won ${rubyReward} / ${fullRuby} Rubies (10% min).`
                  : `✅ Correct! Won ${rubyReward} / ${fullRuby} Rubies (${misses} miss${misses === 1 ? "" : "es"}).`);
            if (typeof window.showToast === "function") window.showToast(toastMsg);
            renderRiddle();
          } else {
            if (!_riddleWrongChoices[r.id]) _riddleWrongChoices[r.id] = new Set();
            _riddleWrongChoices[r.id].add(picked);
            if (typeof window.showToast === "function") window.showToast("🔮 Orin chuckles: \"Not quite! Try another guess.\"");
            renderRiddle();
          }
        };
      });
    };

    const firstUnsolved = ORIN_RIDDLES.findIndex(x => !sd.orinRiddlesSolved[x.id]);
    _activeRiddleIdx = firstUnsolved >= 0 ? firstUnsolved : 0;
    renderRiddle();
    modal.style.display = "flex";
  }


  // ==================== THE OWL'S WAGER (PARTIAL-INFO 2d6 DICE) ====================
  let _owlStreak = 0;

  function calcOwlOdds(pVis, oVis) {
    // Exact probability across the 36 hidden (pHid, oHid) outcomes
    let higher = 0, lower = 0, tie = 0;
    for (let ph = 1; ph <= 6; ph++) {
      for (let oh = 1; oh <= 6; oh++) {
        const pt = pVis + ph;
        const ot = oVis + oh;
        if (pt > ot) higher++;
        else if (pt < ot) lower++;
        else tie++;
      }
    }
    const safeMult = (wins) => {
      if (wins <= 0) return 5.0;
      const fair = 36 / wins;
      return Math.max(1.25, Math.min(6.0, Math.round((fair * 0.92) * 20) / 20));
    };
    return {
      higherMult: safeMult(higher),
      lowerMult: safeMult(lower),
      tieMult: 6.0,
      higherPct: Math.round((higher / 36) * 100),
      lowerPct: Math.round((lower / 36) * 100)
    };
  }

  function openOwlWagerModal() {
    const sd = getSave();
    if (!sd) return;
    ensureSaveFields(sd);

    let modal = document.getElementById("modal-owl-wager");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "modal-owl-wager";
      modal.className = "modal-backdrop";
      modal.style.cssText = "display:none;z-index:129;background:rgba(3,6,14,0.88);align-items:center;justify-content:center;padding:12px;";
      modal.innerHTML = `
        <div class="modal-card" style="max-width:410px;width:100%;max-height:88vh;display:flex;flex-direction:column;">
          <div class="modal-header">
            <span id="owl-modal-title">🦉 THE OWL'S WAGER</span>
            <button type="button" id="btn-close-owl" class="modal-close-btn">✕</button>
          </div>
          <div class="modal-body" id="owl-modal-body" style="overflow-y:auto;gap:10px;text-align:center;"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.querySelector("#btn-close-owl").onclick = () => { modal.style.display = "none"; if (window.AudioEngine) { if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts(); window.AudioEngine.play("orin_study"); } };
      modal.addEventListener("click", (ev) => { if (ev.target === modal) modal.style.display = "none"; });
    }

    let phase = "BET"; // "BET" | "RESULT"
    let stake = 100;
    let pVis = 1 + Math.floor(Math.random() * 6);
    let pHid = 1 + Math.floor(Math.random() * 6);
    let oVis = 1 + Math.floor(Math.random() * 6);
    let oHid = 1 + Math.floor(Math.random() * 6);
    let lastMsg = "";
    let lastColor = "#fde047";

    const rollNewHand = () => {
      pVis = 1 + Math.floor(Math.random() * 6);
      pHid = 1 + Math.floor(Math.random() * 6);
      oVis = 1 + Math.floor(Math.random() * 6);
      oHid = 1 + Math.floor(Math.random() * 6);
      phase = "BET";
    };

    const renderDieBox = (val, hidden = false, accent = "#fde047") => `
      <div style="width:48px;height:48px;border-radius:10px;background:${hidden ? "rgba(30,41,59,0.9)" : "linear-gradient(145deg,#fef3c7,#d97706)"};border:2px solid ${hidden ? "#64748b" : accent};color:${hidden ? "#94a3b8" : "#1e1b4b"};font-size:1.35rem;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.45);">
        ${hidden ? "?" : val}
      </div>
    `;

    const render = () => {
      const body = modal.querySelector("#owl-modal-body");
      if (!body) return;
      const rubies = Number(sd.rubies || 0);
      const odds = calcOwlOdds(pVis, oVis);
      const allInAmt = Math.min(5000, Math.floor(rubies * 0.5));
      if (stake > rubies && rubies > 0) stake = Math.min(100, rubies);

      const pTotal = pVis + pHid;
      const oTotal = oVis + oHid;
      const revealed = phase === "RESULT";

      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:#cbd5e1;font-weight:800;">
          <span>◆ ${rubies} Rubies</span>
          <span>Wins: ${sd.owlWins || 0} • Streak: ${_owlStreak} (Best: ${sd.owlBestStreak || 0})</span>
        </div>
        ${(() => {
          const owlFonts = (window.AchievementSystem && typeof window.AchievementSystem.getOwlWagerFontStatus === "function")
            ? window.AchievementSystem.getOwlWagerFontStatus(sd)
            : null;
          if (!owlFonts) return "";
          return `
            <div style="background:rgba(15,23,42,0.86);border:1px solid rgba(251,191,36,0.35);border-radius:9px;padding:6px 8px;text-align:left;">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.62rem;font-weight:900;color:#fde047;margin-bottom:3px;">
                <span>✒️ BUBO'S CALLSIGN FONTS</span>
                <span style="color:#4ade80;">${owlFonts.unlockedCount} / ${owlFonts.totalCount} WON</span>
              </div>
              <div style="font-size:0.61rem;color:#cbd5e1;line-height:1.28;">
                ${owlFonts.nextHint ? `Next Prize: <strong style="color:#fef08a;">${owlFonts.nextHint}</strong>` : `<strong style="color:#86efac;">✓ All 5 Parlor Callsign Fonts won! Equip in Trophy Hall.</strong>`}
              </div>
            </div>
          `;
        })()}

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:4px 0;">
          <div style="background:rgba(15,23,42,0.85);border:1px solid rgba(56,189,248,0.4);border-radius:10px;padding:8px;">
            <div style="font-size:0.65rem;font-weight:900;color:#7dd3fc;margin-bottom:6px;">YOUR 2d6 ${revealed ? `(${pTotal})` : ""}</div>
            <div style="display:flex;justify-content:center;gap:6px;">
              ${renderDieBox(pVis, false, "#38bdf8")}
              ${renderDieBox(pHid, !revealed, "#38bdf8")}
            </div>
          </div>
          <div style="background:rgba(15,23,42,0.85);border:1px solid rgba(192,132,252,0.4);border-radius:10px;padding:8px;">
            <div style="font-size:0.65rem;font-weight:900;color:#d8b4fe;margin-bottom:6px;">OWL'S 2d6 ${revealed ? `(${oTotal})` : ""}</div>
            <div style="display:flex;justify-content:center;gap:6px;">
              ${renderDieBox(oVis, false, "#c084fc")}
              ${renderDieBox(oHid, !revealed, "#c084fc")}
            </div>
          </div>
        </div>

        ${revealed ? `
          <div style="background:rgba(15,23,42,0.9);border:1.5px solid ${lastColor};border-radius:10px;padding:10px;font-size:0.80rem;font-weight:800;color:${lastColor};">
            ${lastMsg}
          </div>
          <button type="button" id="btn-owl-again" class="title-btn gold" style="min-height:42px;font-size:0.85rem;">🎲 ROLL AGAIN</button>
        ` : `
          <div style="font-size:0.66rem;font-weight:800;color:#94a3b8;text-transform:uppercase;letter-spacing:0.6px;">Select Stake</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
            ${[
              [100, "100"],
              [500, "500"],
              [1500, "1.5k"],
              [Math.max(100, allInAmt), "50%"]
            ].map(([amt, lbl]) => `
              <button type="button" class="hud-chip-btn owl-stake-btn" data-stake="${amt}" style="padding:5px 2px;font-size:0.68rem;${stake === amt ? "border-color:#fde047;background:rgba(180,83,9,0.75);color:#fff;" : ""}" ${rubies < amt ? "disabled" : ""}>◆ ${lbl}</button>
            `).join("")}
          </div>

          <div style="font-size:0.66rem;font-weight:800;color:#94a3b8;text-transform:uppercase;letter-spacing:0.6px;margin-top:2px;">Make Your Call</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            <button type="button" class="title-btn primary owl-call-btn" data-call="higher" style="min-height:38px;font-size:0.78rem;" ${rubies < stake || stake <= 0 ? "disabled" : ""}>📈 I'M HIGHER (${odds.higherPct}% • ${odds.higherMult.toFixed(2)}×)</button>
            <button type="button" class="title-btn owl-call-btn" data-call="lower" style="min-height:38px;font-size:0.78rem;border-color:#c084fc;" ${rubies < stake || stake <= 0 ? "disabled" : ""}>📉 I'M LOWER (${odds.lowerPct}% • ${odds.lowerMult.toFixed(2)}×)</button>
            <button type="button" class="title-btn gold owl-call-btn" data-call="tie" style="min-height:38px;font-size:0.78rem;" ${rubies < stake || stake <= 0 ? "disabled" : ""}>⚖️ DEAD TIE (6.00×)</button>
          </div>
          <div style="font-size:0.64rem;color:#94a3b8;font-style:italic;">"Even a bad hand pays if you call the loss." — Archivist Orin</div>
        `}
      `;

      if (revealed) {
        const againBtn = body.querySelector("#btn-owl-again");
        if (againBtn) againBtn.onclick = () => { rollNewHand(); render(); };
      } else {
        body.querySelectorAll(".owl-stake-btn").forEach(btn => {
          btn.onclick = () => { stake = Number(btn.dataset.stake); render(); };
        });
        body.querySelectorAll(".owl-call-btn").forEach(btn => {
          btn.onclick = () => {
            const call = btn.dataset.call;
            if (rubies < stake || stake <= 0) return;
            const oddsNow = calcOwlOdds(pVis, oVis);
            const outcome = pTotal > oTotal ? "higher" : (pTotal < oTotal ? "lower" : "tie");

            if (call === outcome) {
              const mult = call === "tie" ? oddsNow.tieMult : (call === "higher" ? oddsNow.higherMult : oddsNow.lowerMult);
              const payout = Math.round(stake * mult);
              const profit = payout - stake;
              sd.rubies = rubies + profit;
              sd.owlWins = Number(sd.owlWins || 0) + 1;
              _owlStreak++;
              if (_owlStreak > Number(sd.owlBestStreak || 0)) sd.owlBestStreak = _owlStreak;
              if (call === "tie" || (call === "higher" && pTotal === 12) || (call === "lower" && pTotal === 2)) {
                sd.owlTieWins = Number(sd.owlTieWins || 0) + 1;
              }
              if (stake >= 1500) {
                sd.owlHighStakeWins = Number(sd.owlHighStakeWins || 0) + 1;
              }

              let bonusNote = "";
              if (call === "higher" && pTotal === 12) {
                if (window.LootSystem && typeof window.LootSystem.grantItemToSave === "function") {
                  window.LootSystem.grantItemToSave("itm_revive_01", 1);
                  bonusNote = " + Phoenix Feather (Boxcars!)";
                }
              } else if (call === "lower" && pTotal === 2) {
                sd.rubies += 100;
                bonusNote = " + 100 Rubies (Snake Eyes! Orin: 'Even the abyss pays its debts.')";
              }
              let fontWonNote = "";
              if (window.AchievementSystem && typeof window.AchievementSystem.checkAndUnlockCallsignFonts === "function") {
                const newlyWon = window.AchievementSystem.checkAndUnlockCallsignFonts(sd);
                if (newlyWon && newlyWon.length > 0) {
                  const names = newlyWon.map(f => f.label).join(", ");
                  fontWonNote = ` • ✒️ NEW CALLSIGN FONT: ${names}!`;
                  if (typeof window.showToast === "function") {
                    window.showToast(`✒️ Bubo awards Callsign Font: "${names}"! (Equip in Trophy Hall)`);
                  }
                }
              }
              lastColor = "#4ade80";
              lastMsg = `🦉 You called ${call.toUpperCase()} and nailed it! +${profit} Rubies (${mult.toFixed(2)}×)${bonusNote}${fontWonNote}`;
            } else if (outcome === "tie" && call !== "tie") {
              lastColor = "#fde047";
              lastMsg = `⚖️ Dead Tie (${pTotal} vs ${oTotal})! Push — your ◆ ${stake} stake is returned.`;
            } else {
              sd.rubies = Math.max(0, rubies - stake);
              _owlStreak = 0;
              lastColor = "#f87171";
              lastMsg = `🦉 Wrong call (${pTotal} vs ${oTotal})! The Owl blinks smugly and takes ◆ ${stake} Rubies.`;
            }
            saveNow(sd);
            if (typeof window.updateBoardHud === "function") window.updateBoardHud();
            phase = "RESULT";
            render();
          };
        });
      }
    };

    render();
    if (window.AudioEngine) window.AudioEngine.play("owl_wager");
    modal.style.display = "flex";
  }


  // ==================== ORIN'S WALL STARCHART — 5-RING ASTROLABE PUZZLE (◆ +50 RUBIES) ====================
  const STARCHART_RING_PUZZLES = [
    {
      id: "sc_ring_01",
      title: "I. The Wheel of the Ten Elements",
      orinQuote: "Ten spokes turning around a single golden pin—mind the outer decoys, only the true meridian threads from core to crown!",
      customAssets: ["assets/starcharts/starchart_01.png", "assets/ui/starchart_01.png"],
      palette: { bg0: "#081229", bg1: "#172554", bg2: "#1e1b4b", gold: "#fbbf24", accentA: "#f97316", accentB: "#38bdf8", accentC: "#a855f7" },
      theme: "wheel"
    },
    {
      id: "sc_ring_02",
      title: "II. Bubo's Midnight Astrolabe",
      orinQuote: "He insisted on posing for that third-age engraving himself. Line up both wingspans and the lunar sightline—don't get fooled by the twin moons!",
      customAssets: ["assets/starcharts/starchart_02.png", "assets/ui/starchart_02.png"],
      palette: { bg0: "#070b19", bg1: "#0f172a", bg2: "#1e293b", gold: "#eab308", accentA: "#e2e8f0", accentB: "#60a5fa", accentC: "#facc15" },
      theme: "owl"
    },
    {
      id: "sc_ring_03",
      title: "III. The World-Bough of Verdant Wilds",
      orinQuote: "From gnarled roots to starlit canopy, a dozen decoy boughs tangle through the middle rings to test a sharp eye.",
      customAssets: ["assets/starcharts/starchart_03.png", "assets/ui/starchart_03.png"],
      palette: { bg0: "#051b14", bg1: "#064e3b", bg2: "#0f2922", gold: "#fbbf24", accentA: "#34d399", accentB: "#d97706", accentC: "#fef08a" },
      theme: "tree"
    },
    {
      id: "sc_ring_04",
      title: "IV. The Solar Seraph's Comet",
      orinQuote: "Three false meteor trails cross that sky-plate, yet only one true comet streaks unbroken from the outer rim straight through the ringed worlds.",
      customAssets: ["assets/starcharts/starchart_04.png", "assets/ui/starchart_04.png"],
      palette: { bg0: "#1a0812", bg1: "#3b0722", bg2: "#1e1b4b", gold: "#fde047", accentA: "#fb7185", accentB: "#f59e0b", accentC: "#38bdf8" },
      theme: "comet"
    },
    {
      id: "sc_ring_05",
      title: "V. The Five-Rune Waygate Eclipse",
      orinQuote: "Carved pillars below, the eclipsed sun at the heart, and five realm runes crowning the arch—line up the masonry seams carefully!",
      customAssets: ["assets/starcharts/starchart_05.png", "assets/ui/starchart_05.png"],
      palette: { bg0: "#0f0722", bg1: "#2e1065", bg2: "#170d33", gold: "#f59e0b", accentA: "#c084fc", accentB: "#2dd4bf", accentC: "#f43f5e" },
      theme: "waygate"
    }
  ];

  const _scRingArtCache = {}; // puzzleId -> Offscreen/HTMLCanvasElement (560x560)
  let _scRingDeck = [];
  let _scRingLastId = "";

  function playAstrolabeClickSfx(isWin = false) {
    const sd = getSave();
    if (sd && (sd.audioMuted || sd.sfxMuted)) return;
    const gainMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    if (gainMult <= 0) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = (typeof window.getSharedAudioCtx === "function" && window.getSharedAudioCtx()) || (Ctx ? new Ctx() : null);
      if (!ctx) return;
      if (ctx.state === "suspended" || ctx.state === "interrupted") ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      if (isWin) {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + i * 0.075);
          g.gain.setValueAtTime(0.001, now + i * 0.075);
          g.gain.linearRampToValueAtTime(0.14 * gainMult, now + i * 0.075 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.075 + 0.42);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + i * 0.075);
          osc.stop(now + i * 0.075 + 0.44);
        });
      } else {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
        g.gain.setValueAtTime(0.12 * gainMult, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      }
    } catch (_) {}
  }

  function nextShuffledStarchartPuzzle() {
    if (_scRingDeck.length === 0) {
      const pool = STARCHART_RING_PUZZLES.map(p => p.id);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      if (pool[0] === _scRingLastId && pool.length > 1) {
        const first = pool.shift();
        pool.push(first);
      }
      _scRingDeck = pool;
    }
    const nextId = _scRingDeck.shift();
    _scRingLastId = nextId;
    return STARCHART_RING_PUZZLES.find(p => p.id === nextId) || STARCHART_RING_PUZZLES[0];
  }

  // Paint rich, busy celestial astrolabe artwork (560x560) with plenty of background star-grids,
  // false ecliptic arcs, decoy constellations, and zodiac ticks so players genuinely have to read
  // the continuous multi-ring illustration rather than spotting one lone line!
  function buildProceduralStarchartCanvas(puz, onCustomLoaded) {
    if (_scRingArtCache[puz.id]) return _scRingArtCache[puz.id];

    const S = 560;
    const C = S / 2;
    const R = 266;
    const cvs = document.createElement("canvas");
    cvs.width = S;
    cvs.height = S;
    const ctx = cvs.getContext("2d");
    const pal = puz.palette;

    // Seeded PRNG per puzzle so background clutter is rich & deterministic
    let seed = 0;
    for (let i = 0; i < puz.id.length; i++) seed = (seed * 31 + puz.id.charCodeAt(i)) >>> 0;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // 1. Deep painted celestial nebula & parchment-tinted radial sky
    const bgGrad = ctx.createRadialGradient(C, C, 12, C, C, R);
    bgGrad.addColorStop(0, pal.bg1);
    bgGrad.addColorStop(0.55, pal.bg2);
    bgGrad.addColorStop(1, pal.bg0);
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.arc(C, C, R, 0, Math.PI * 2);
    ctx.fill();

    // 2. Dense off-center nebula clouds & Milky Way swirls (creates organic color patches across all 5 rings)
    for (let k = 0; k < 14; k++) {
      const ang = rnd() * Math.PI * 2;
      const dist = 35 + rnd() * (R - 55);
      const nx = C + Math.cos(ang) * dist;
      const ny = C + Math.sin(ang) * dist;
      const nr = 48 + rnd() * 78;
      const cols = [pal.accentA, pal.accentB, pal.accentC, pal.gold];
      const col = cols[k % cols.length];
      const ng = ctx.createRadialGradient(nx, ny, 2, nx, ny, nr);
      ng.addColorStop(0, col + "36");
      ng.addColorStop(0.5, col + "16");
      ng.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(nx, ny, nr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Complex Astrolabe Background Grid: 12 radial hour spokes + 7 off-center ecliptic circles + 72 degree ticks
    // (Because there are 12 spokes every 30° and multiple off-center circles, every 30° click lines UP the brass grid,
    // making it impossible to solve by just matching grid lines!)
    ctx.save();
    ctx.strokeStyle = "rgba(251, 191, 36, 0.20)";
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(C + Math.cos(a) * 18, C + Math.sin(a) * 18);
      ctx.lineTo(C + Math.cos(a) * R, C + Math.sin(a) * R);
      ctx.stroke();
    }
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI) / 18;
      ctx.beginPath();
      ctx.moveTo(C + Math.cos(a) * (R - 14), C + Math.sin(a) * (R - 14));
      ctx.lineTo(C + Math.cos(a) * R, C + Math.sin(a) * R);
      ctx.stroke();
    }
    // Off-center Ptolemaic epicycles & declination arcs crisscrossing rings at varied angles
    for (let e = 0; e < 8; e++) {
      const ea = (e * Math.PI * 2) / 8 + 0.37;
      const ed = 32 + (e % 3) * 28;
      const er = 85 + (e % 4) * 38;
      ctx.strokeStyle = e % 2 === 0 ? "rgba(253, 224, 71, 0.22)" : "rgba(148, 163, 184, 0.20)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash(e % 3 === 0 ? [5, 5] : []);
      ctx.beginPath();
      ctx.arc(C + Math.cos(ea) * ed, C + Math.sin(ea) * ed, er, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // 4. Dense Starfield & Decoy Minor Constellations scattered around all 360° and across all 5 ring radii
    const stars = [];
    for (let s = 0; s < 115; s++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * (R - 12);
      const sx = C + Math.cos(a) * r;
      const sy = C + Math.sin(a) * r;
      const sr = 0.9 + rnd() * 2.1;
      stars.push({ x: sx, y: sy, r: sr });
      ctx.fillStyle = s % 5 === 0 ? "#fef08a" : (s % 7 === 0 ? "#bae6fd" : "#f8fafc");
      ctx.globalAlpha = 0.45 + rnd() * 0.5;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Connect 16 small decoy constellation segments in background so stray star lines exist everywhere
    ctx.strokeStyle = "rgba(226, 232, 240, 0.26)";
    ctx.lineWidth = 1.15;
    for (let c = 0; c < 18; c++) {
      const s1 = stars[(c * 6) % stars.length];
      const s2 = stars[(c * 6 + 1) % stars.length];
      if (Math.hypot(s1.x - s2.x, s1.y - s2.y) < 115) {
        ctx.beginPath();
        ctx.moveTo(s1.x, s1.y);
        ctx.lineTo(s2.x, s2.y);
        ctx.stroke();
      }
    }

    // Arcane zodiac / alchemical glyphs distributed around multiple bands as background texture
    const glyphs = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
    ctx.save();
    ctx.font = "700 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let g = 0; g < 12; g++) {
      const ga = (g * Math.PI) / 6 + Math.PI / 12;
      ctx.fillStyle = "rgba(253, 224, 71, 0.34)";
      ctx.fillText(glyphs[g], C + Math.cos(ga) * 244, C + Math.sin(ga) * 244);
      ctx.fillStyle = "rgba(186, 230, 253, 0.24)";
      ctx.fillText(glyphs[(g + 5) % 12], C + Math.cos(ga - 0.18) * 144, C + Math.sin(ga - 0.18) * 144);
    }
    ctx.restore();

    // Helper for crisp outlined celestial ribbons/shapes that span cleanly across all 5 ring seams
    const drawStar4 = (x, y, rad, fillCol, strokeCol = "#fffbeb") => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = fillCol;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rr = i % 2 === 0 ? rad : rad * 0.36;
        const a = (i * Math.PI) / 4 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    // 5. PRIMARY MULTI-RING HERO ILLUSTRATION (Distinct per chart, spanning R=0..260 asymmetrically!)
    ctx.save();
    if (puz.theme === "wheel") {
      // Twin counter-sweeping elemental ribbons (Solar Fire right arc + Frost Lunar left arc) + Golden Meridian Spear pointing to 12 o'clock + 4 orbiting planetary spheres
      // Decoy counter-ribbons first
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(168, 85, 247, 0.42)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(C - 190, C - 120);
      ctx.bezierCurveTo(C - 40, C - 210, C + 150, C + 180, C + 45, C + 235);
      ctx.stroke();

      // Right Solar Flame Ribbon (sweeps from inner core R=22 out through all 5 rings to 2 o'clock & 5 o'clock)
      const fireGrad = ctx.createLinearGradient(C, C - 230, C + 220, C + 210);
      fireGrad.addColorStop(0, "#fde047");
      fireGrad.addColorStop(0.5, "#f97316");
      fireGrad.addColorStop(1, "#dc2626");
      ctx.strokeStyle = fireGrad;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(C + 12, C - 18);
      ctx.bezierCurveTo(C + 145, C - 135, C + 235, C + 45, C + 118, C + 215);
      ctx.stroke();
      ctx.strokeStyle = "#fff7ed";
      ctx.lineWidth = 4;
      ctx.stroke();

      // Left Tidal Frost Ribbon (sweeps from inner core R=22 out through all 5 rings to 10 o'clock & 8 o'clock)
      const iceGrad = ctx.createLinearGradient(C - 220, C - 190, C, C + 220);
      iceGrad.addColorStop(0, "#e0f2fe");
      iceGrad.addColorStop(0.5, "#38bdf8");
      iceGrad.addColorStop(1, "#1d4ed8");
      ctx.strokeStyle = iceGrad;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(C - 12, C + 18);
      ctx.bezierCurveTo(C - 155, C + 120, C - 230, C - 65, C - 108, C - 212);
      ctx.stroke();
      ctx.strokeStyle = "#f0f9ff";
      ctx.lineWidth = 4;
      ctx.stroke();

      // True Golden Meridian Spear from 6 o'clock pendulum weight straight through center sun to 12 o'clock Crown Star
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(C, C + 242);
      ctx.lineTo(C, C - 238);
      ctx.stroke();
      // Asymmetrical cross-bars at R=85, 138, 192
      [[85, 34], [138, 52], [192, 28]].forEach(([ry, hw]) => {
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(C - hw, C - ry);
        ctx.lineTo(C + hw, C - ry);
        ctx.stroke();
      });

      // Planetary orbs spanning ring boundaries so ring seams cut right through them!
      [[C + 148, C - 52, 22, "#f97316"], [C - 152, C + 44, 20, "#38bdf8"], [C + 72, C + 178, 17, "#a855f7"], [C - 78, C - 172, 16, "#4ade80"]].forEach(([px, py, pr, pc]) => {
        ctx.fillStyle = pc;
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      drawStar4(C, C - 236, 20, "#fde047");
      drawStar4(C, C, 32, "#fbbf24");
    } else if (puz.theme === "owl") {
      // Decoy twin crescents & diagonal brass chords in background
      ctx.strokeStyle = "rgba(250, 204, 21, 0.35)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(C - 210, C + 150);
      ctx.lineTo(C + 210, C - 150);
      ctx.stroke();

      // Outspread Snowy Star-Owl Wings & Tail Feathers spanning all 5 rings!
      // Tail feathers extending down to 6 o'clock (R=240)
      const wingGrad = ctx.createLinearGradient(C, C - 140, C, C + 245);
      wingGrad.addColorStop(0, "#f8fafc");
      wingGrad.addColorStop(0.55, "#cbd5e1");
      wingGrad.addColorStop(1, "#64748b");

      ctx.fillStyle = wingGrad;
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 3.5;
      // Left & Right sweeping wings reaching R=248 at 9:30 and 2:30
      ctx.beginPath();
      ctx.moveTo(C, C - 62);
      ctx.bezierCurveTo(C - 85, C - 155, C - 215, C - 145, C - 244, C - 32);
      ctx.bezierCurveTo(C - 195, C + 35, C - 125, C + 58, C - 56, C + 74);
      ctx.lineTo(C - 78, C + 226);
      ctx.lineTo(C, C + 248);
      ctx.lineTo(C + 78, C + 226);
      ctx.lineTo(C + 56, C + 74);
      ctx.bezierCurveTo(C + 125, C + 58, C + 195, C + 35, C + 244, C - 32);
      ctx.bezierCurveTo(C + 215, C - 145, C + 85, C - 155, C, C - 62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Feather rib lines radiating across wing & tail ring boundaries
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2.6;
      for (let f = -4; f <= 4; f++) {
        if (f === 0) continue;
        ctx.beginPath();
        ctx.moveTo(C + f * 10, C + 15);
        ctx.lineTo(C + f * 54, C - 18 + Math.abs(f) * 8);
        ctx.stroke();
      }
      for (let t = -2; t <= 2; t++) {
        ctx.beginPath();
        ctx.moveTo(C + t * 12, C + 75);
        ctx.lineTo(C + t * 30, C + 228);
        ctx.stroke();
      }

      // Owl Head & Slanted Eyebrows at Center-Top (spans Ring 1 & Ring 2)
      ctx.fillStyle = "#f1f5f9";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(C, C - 14, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Vibrant blue owl eyes + slanted brows
      [[-17, -18], [17, -18]].forEach(([dx, dy], idx) => {
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(C + dx, C + dy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#020617";
        ctx.beginPath();
        ctx.arc(C + dx, C + dy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(C + dx - (idx === 0 ? 13 : -13), C + dy - 14);
        ctx.lineTo(C + dx + (idx === 0 ? 11 : -11), C + dy - 6);
        ctx.stroke();
      });
      // Beak
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(C - 7, C - 8);
      ctx.lineTo(C + 7, C - 8);
      ctx.lineTo(C, C + 8);
      ctx.closePath();
      ctx.fill();

      // Golden Crescent Moon at 11 o'clock & Brass Telescope Sight-Line to 12 o'clock Star
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(C - 118, C - 176, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.bg2;
      ctx.beginPath();
      ctx.arc(C - 104, C - 182, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(C, C - 60);
      ctx.lineTo(C, C - 242);
      ctx.stroke();
      drawStar4(C, C - 238, 19, "#fef08a");
    } else if (puz.theme === "tree") {
      // Decoy golden vine wreath weaving around middle rings
      ctx.strokeStyle = "rgba(52, 211, 153, 0.34)";
      ctx.lineWidth = 7;
      for (let v = 0; v < 3; v++) {
        ctx.beginPath();
        ctx.arc(C, C, 92 + v * 52, v * 0.9, v * 0.9 + Math.PI * 1.35);
        ctx.stroke();
      }

      // Massive Twisting World-Oak Trunk from 6 o'clock roots (R=250) through center heartwood to 12 o'clock Canopy & Crown Star!
      ctx.strokeStyle = "#b45309";
      ctx.lineCap = "round";
      // Roots spanning bottom outer rings (5 o'clock to 7 o'clock)
      [[-115, 222], [-58, 244], [0, 252], [64, 242], [122, 218]].forEach(([rx, ry]) => {
        ctx.lineWidth = 11;
        ctx.strokeStyle = "#92400e";
        ctx.beginPath();
        ctx.moveTo(C, C + 55);
        ctx.quadraticCurveTo(C + rx * 0.45, C + 148, C + rx, C + ry);
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#fbbf24";
        ctx.stroke();
      });

      // Central S-curved trunk across Ring 1, 2, 3
      ctx.lineWidth = 30;
      ctx.strokeStyle = "#78350f";
      ctx.beginPath();
      ctx.moveTo(C, C + 85);
      ctx.bezierCurveTo(C - 34, C + 20, C + 32, C - 35, C, C - 105);
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#fde68a";
      ctx.stroke();

      // 5 Great Asymmetric Canopy Boughs & Leaf Clusters crossing Rings 2..5
      const boughs = [
        [-185, -115, 44, "#10b981"],
        [-112, -198, 48, "#34d399"],
        [0, -218, 52, "#059669"],
        [118, -192, 46, "#34d399"],
        [190, -102, 42, "#10b981"]
      ];
      boughs.forEach(([bx, by, br, bcol]) => {
        ctx.lineWidth = 10;
        ctx.strokeStyle = "#92400e";
        ctx.beginPath();
        ctx.moveTo(C, C - 78);
        ctx.quadraticCurveTo(C + bx * 0.55, C + by * 0.55, C + bx, C + by);
        ctx.stroke();

        ctx.fillStyle = bcol;
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(C + bx, C + by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Glowing Emerald Heart-Gem at C,C + 12 o'clock Crown Star
      drawStar4(C, C, 26, "#34d399", "#fef08a");
      drawStar4(C, C - 238, 20, "#fde047");
    } else if (puz.theme === "comet") {
      // 3 False Meteor Streaks at decoy angles so you have to match planet rings + true comet plume!
      [[-180, -160, 140, 190], [195, -130, -170, 165], [-210, 60, 205, 95]].forEach(([x1, y1, x2, y2]) => {
        ctx.strokeStyle = "rgba(251, 113, 133, 0.30)";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(C + x1, C + y1);
        ctx.lineTo(C + x2, C + y2);
        ctx.stroke();
      });

      // Giant Ringed Saturn-like Astral World sitting off-center across Rings 2, 3 & 4 (lower-right)
      ctx.save();
      ctx.translate(C + 92, C + 86);
      ctx.rotate(-0.42);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(0, 0, 96, 26, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#1d4ed8";
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Secondary crimson moon upper-left across Rings 3 & 4
      ctx.fillStyle = "#be123c";
      ctx.strokeStyle = "#fecdd3";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(C - 134, C - 84, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // True Blazing Solar Seraph Comet streaking from 7:30 outer rim (R=248) through center to 12:00 Apex!
      const tailGrad = ctx.createLinearGradient(C - 165, C + 195, C, C - 235);
      tailGrad.addColorStop(0, "rgba(244, 63, 94, 0.15)");
      tailGrad.addColorStop(0.45, "#f97316");
      tailGrad.addColorStop(1, "#fef08a");

      ctx.fillStyle = tailGrad;
      ctx.beginPath();
      ctx.moveTo(C, C - 235);
      ctx.quadraticCurveTo(C - 48, C + 15, C - 196, C + 168);
      ctx.lineTo(C - 122, C + 224);
      ctx.quadraticCurveTo(C + 26, C + 24, C, C - 235);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(C - 158, C + 196);
      ctx.quadraticCurveTo(C - 12, C + 18, C, C - 235);
      ctx.stroke();

      drawStar4(C, C - 235, 24, "#fef08a", "#fb7185");
      drawStar4(C - 14, C + 10, 22, "#fde047");
    } else {
      // Theme 5: The Five-Rune Waygate Eclipse
      // Decoy concentric stone masonry rings & false rune sparks
      ctx.strokeStyle = "rgba(192, 132, 252, 0.30)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(C, C, 168, 0.3, Math.PI * 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(C, C, 168, Math.PI * 1.15, Math.PI * 1.75);
      ctx.stroke();

      // Twin Carved Stone Waygate Pillars rising from 5 o'clock & 7 o'clock up to a Horseshoe Keystone Arch at 12 o'clock!
      ctx.strokeStyle = "#cbd5e1";
      ctx.fillStyle = "#334155";
      ctx.lineWidth = 4;

      // Left Pillar (crosses Rings 2, 3, 4, 5)
      ctx.fillRect(C - 138, C - 45, 38, 255);
      ctx.strokeRect(C - 138, C - 45, 38, 255);
      // Right Pillar
      ctx.fillRect(C + 100, C - 45, 38, 255);
      ctx.strokeRect(C + 100, C - 45, 38, 255);

      // Step threshold across bottom Rings 4 & 5
      ctx.fillStyle = "#475569";
      ctx.fillRect(C - 168, C + 182, 336, 30);
      ctx.strokeRect(C - 168, C + 182, 336, 30);

      // Great Archway spanning upper semicircle across Rings 3, 4, 5
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.arc(C, C - 42, 119, Math.PI, 0, false);
      ctx.stroke();
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(C, C - 42, 119, Math.PI, 0, false);
      ctx.stroke();

      // 5 Colored Elemental Rune-Gems set around the upper arch (10, 11, 12, 1, 2 o'clock)
      const runeCols = ["#22c55e", "#38bdf8", "#fde047", "#f97316", "#c084fc"];
      runeCols.forEach((rc, idx) => {
        const ra = Math.PI + ((idx + 0.5) / 5) * Math.PI;
        const rx = C + Math.cos(ra) * 195;
        const ry = C - 22 + Math.sin(ra) * 195;
        ctx.strokeStyle = rc;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(C, C);
        ctx.lineTo(rx, ry);
        ctx.stroke();
        drawStar4(rx, ry, idx === 2 ? 21 : 16, rc, "#ffffff");
      });

      // Eclipsed Black Sun at Center (Rings 1 & 2)
      const corGrad = ctx.createRadialGradient(C, C, 24, C, C, 68);
      corGrad.addColorStop(0, "#fef08a");
      corGrad.addColorStop(0.45, "#c084fc");
      corGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = corGrad;
      ctx.beginPath();
      ctx.arc(C, C, 68, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#090418";
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(C, C, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    _scRingArtCache[puz.id] = cvs;

    // Optional seamless custom PNG upgrade if user ever drops assets/starcharts/starchart_01..05.png into repo!
    if (Array.isArray(puz.customAssets) && puz.customAssets.length > 0 && !puz._probedCustom) {
      puz._probedCustom = true;
      let aIdx = 0;
      const tryNextAsset = () => {
        if (aIdx >= puz.customAssets.length) return;
        const url = puz.customAssets[aIdx++];
        const img = new Image();
        img.onload = () => {
          const customCvs = document.createElement("canvas");
          customCvs.width = S;
          customCvs.height = S;
          const cctx = customCvs.getContext("2d");
          cctx.drawImage(img, 0, 0, S, S);
          _scRingArtCache[puz.id] = customCvs;
          if (typeof onCustomLoaded === "function") onCustomLoaded();
        };
        img.onerror = tryNextAsset;
        img.src = url;
      };
      tryNextAsset();
    }

    return cvs;
  }

  function openStarchartRingsModal() {
    const sd = getSave();
    if (!sd) return;
    ensureSaveFields(sd);

    let modal = document.getElementById("modal-orin-ring-puzzle");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "modal-orin-ring-puzzle";
      modal.className = "modal-backdrop";
      modal.style.cssText = "display:none;z-index:131;background:rgba(3,6,15,0.92);align-items:center;justify-content:center;padding:8px;backdrop-filter:blur(5px);";
      modal.innerHTML = `
        <div class="modal-card" style="max-width:440px;width:100%;max-height:93dvh;display:flex;flex-direction:column;border-color:#d97706;box-shadow:0 0 36px rgba(245,158,11,0.35);">
          <div class="modal-header" style="background:linear-gradient(90deg,#1e1b4b,#451a03,#1e1b4b);">
            <span id="sc-ring-modal-title">☸️ ORIN'S STARCHART ASTROLABE</span>
            <button type="button" id="btn-close-sc-rings" class="modal-close-btn">✕</button>
          </div>
          <div class="modal-body" id="sc-ring-modal-body" style="overflow-y:auto;gap:7px;padding:9px 11px 12px;align-items:center;"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.querySelector("#btn-close-sc-rings").onclick = () => { modal.style.display = "none"; };
      modal.addEventListener("click", (ev) => { if (ev.target === modal) modal.style.display = "none"; });
    }

    const RING_COUNT = 5;
    const RING_LABELS = ["1. Core", "2. Inner", "3. Mid", "4. Outer", "5. Rim"];
    // Normalized outer radius fraction of each of the 5 rings (out of R=266 on a 560x560 canvas)
    const RING_BOUNDS = [0, 0.21, 0.40, 0.60, 0.80, 1.00];

    let activePuzzle = nextShuffledStarchartPuzzle();
    // Target angles are 0 mod 360; track logical steps (in multiples of 30 deg) + smooth visual display angles
    let ringSteps = [0, 0, 0, 0, 0];
    let displayDeg = [0, 0, 0, 0, 0];
    let selectedRing = 4; // default highlight outer rim
    let solved = false;
    let movesCount = 0;
    let animRaf = null;

    const scrambleRings = () => {
      solved = false;
      movesCount = 0;
      for (let i = 0; i < RING_COUNT; i++) {
        // Pick any of the 12 orientations (0..11 steps of 30°) and ensure adjacent rings never start pre-matched!
        let st = Math.floor(Math.random() * 12);
        if (i > 0 && st === (((ringSteps[i - 1] % 12) + 12) % 12)) {
          st = (st + 1 + Math.floor(Math.random() * 11)) % 12;
        }
        ringSteps[i] = st;
        displayDeg[i] = st * 30;
      }
    };

    // Orientation-agnostic completion: as soon as all 5 rings match the same 30° notch (even sideways or upside down), the image is complete!
    const isAllRingsAligned = () => {
      const m0 = ((ringSteps[0] % 12) + 12) % 12;
      return ringSteps.every(st => (((st % 12) + 12) % 12) === m0);
    };

    const drawDialCanvas = () => {
      const cvs = modal.querySelector("#sc-ring-dial-canvas");
      if (!cvs) return;
      const ctx = cvs.getContext("2d");
      const S = cvs.width; // 560
      const C = S / 2;
      const R = 264;
      const art = buildProceduralStarchartCanvas(activePuzzle, () => drawDialCanvas());

      ctx.clearRect(0, 0, S, S);

      // Outer dark brass bezel backing
      const bezelGrad = ctx.createRadialGradient(C, C, R - 4, C, C, C);
      bezelGrad.addColorStop(0, "#78350f");
      bezelGrad.addColorStop(0.55, "#d97706");
      bezelGrad.addColorStop(1, "#451a03");
      ctx.fillStyle = bezelGrad;
      ctx.beginPath();
      ctx.arc(C, C, C - 2, 0, Math.PI * 2);
      ctx.fill();

      // Render each of the 5 concentric rings clipped to its annulus & rotated by displayDeg[i]
      for (let i = 0; i < RING_COUNT; i++) {
        const rIn = RING_BOUNDS[i] * R;
        const rOut = RING_BOUNDS[i + 1] * R;
        ctx.save();
        ctx.beginPath();
        ctx.arc(C, C, rOut, 0, Math.PI * 2, false);
        if (rIn > 0) {
          ctx.arc(C, C, rIn, 0, Math.PI * 2, true);
        }
        ctx.clip();

        ctx.translate(C, C);
        ctx.rotate((displayDeg[i] * Math.PI) / 180);
        ctx.drawImage(art, -C, -C);
        ctx.restore();
      }

      // Crisp engraved brass ring dividers (subtle shadow + thin gold hair-line; selected ring glows softly when unsolved)
      for (let i = 1; i <= RING_COUNT; i++) {
        const rSeam = RING_BOUNDS[i] * R;
        ctx.save();
        ctx.strokeStyle = solved
          ? "rgba(253, 224, 71, 0.35)"
          : ((i - 1 === selectedRing || i === selectedRing) ? "rgba(253, 224, 71, 0.85)" : "rgba(15, 23, 42, 0.82)");
        ctx.lineWidth = solved ? 1.4 : ((i - 1 === selectedRing) ? 2.6 : 2.0);
        ctx.beginPath();
        ctx.arc(C, C, rSeam, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Uniform 12-notch brass bezel rivets around the housing (any orientation solves!)
      for (let n = 0; n < 12; n++) {
        const a = (n * Math.PI) / 6 - Math.PI / 2;
        const bx = C + Math.cos(a) * (R + 7);
        const by = C + Math.sin(a) * (R + 7);
        ctx.fillStyle = solved ? "#86efac" : "rgba(254, 243, 199, 0.62)";
        ctx.beginPath();
        ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (solved) {
        ctx.save();
        ctx.strokeStyle = "#4ade80";
        ctx.lineWidth = 5;
        ctx.shadowColor = "#4ade80";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(C, C, R + 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    };

    const startSmoothAnim = () => {
      if (animRaf) cancelAnimationFrame(animRaf);
      const stepFrame = () => {
        let moving = false;
        for (let i = 0; i < RING_COUNT; i++) {
          const target = ringSteps[i] * 30;
          const diff = target - displayDeg[i];
          if (Math.abs(diff) > 0.25) {
            displayDeg[i] += diff * 0.34;
            moving = true;
          } else {
            displayDeg[i] = target;
          }
        }
        drawDialCanvas();
        if (moving) animRaf = requestAnimationFrame(stepFrame);
        else animRaf = null;
      };
      animRaf = requestAnimationFrame(stepFrame);
    };

    const rotateRingBy = (ringIdx, deltaSteps) => {
      if (solved || ringIdx < 0 || ringIdx >= RING_COUNT) return;
      selectedRing = ringIdx;
      ringSteps[ringIdx] += deltaSteps;
      movesCount++;
      playAstrolabeClickSfx(false);

      if (isAllRingsAligned()) {
        solved = true;
        sd.rubies = Math.min(9999999, Number(sd.rubies || 0) + 50);
        sd.starchartRingsSolved = Number(sd.starchartRingsSolved || 0) + 1;
        saveNow(sd);
        if (typeof window.updateBoardHud === "function") window.updateBoardHud();
        playAstrolabeClickSfx(true);
        if (typeof window.showToast === "function") {
          window.showToast(`☸️ Starchart Aligned! +50 Rubies!`);
        }
        startSmoothAnim();
        renderModalDom();
        return;
      }

      startSmoothAnim();
      updateLightweightUi();
    };

    const updateLightweightUi = () => {
      const movesEl = modal.querySelector("#sc-ring-moves-lbl");
      if (movesEl) movesEl.textContent = `Moves: ${movesCount} • Solved: ${sd.starchartRingsSolved || 0}`;
      modal.querySelectorAll("[data-ring-row]").forEach(rowEl => {
        const ri = Number(rowEl.dataset.ringRow);
        rowEl.style.borderColor = ri === selectedRing ? "#fde047" : "rgba(71,85,105,0.6)";
        rowEl.style.background = ri === selectedRing ? "rgba(120,53,15,0.45)" : "rgba(15,23,42,0.82)";
      });
    };

    const renderModalDom = () => {
      const body = modal.querySelector("#sc-ring-modal-body");
      if (!body) return;

      body.innerHTML = `
        <div style="width:100%;display:flex;justify-content:space-between;align-items:center;font-size:0.70rem;font-weight:800;color:#cbd5e1;">
          <span style="color:#fde047;">◆ ${Number(sd.rubies || 0)} Rubies</span>
          <span id="sc-ring-moves-lbl">Moves: ${movesCount} • Solved: ${sd.starchartRingsSolved || 0}</span>
        </div>

        <div style="width:100%;text-align:center;">
          <div style="font-size:0.84rem;font-weight:900;color:#fef08a;letter-spacing:0.4px;">${activePuzzle.title}</div>
          <div style="font-size:0.63rem;color:#cbd5e1;font-style:italic;line-height:1.28;margin-top:2px;">"${activePuzzle.orinQuote}"</div>
        </div>

        <div style="position:relative;width:276px;height:276px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <canvas id="sc-ring-dial-canvas" width="560" height="560" style="width:276px;height:276px;border-radius:50%;touch-action:none;cursor:pointer;box-shadow:0 8px 26px rgba(0,0,0,0.8);"></canvas>
        </div>

        ${solved ? `
          <div style="width:100%;background:rgba(20,83,45,0.65);border:1.5px solid #4ade80;border-radius:10px;padding:9px 10px;text-align:center;">
            <div style="font-size:0.82rem;font-weight:900;color:#bbf7d0;">🌟 ASTROLABE ALIGNED! +50 RUBIES!</div>
            <div style="font-size:0.65rem;color:#dcfce7;margin-top:2px;">Completed in ${movesCount} rotations • Total Charts Restored: ${sd.starchartRingsSolved || 1}</div>
          </div>
          <button type="button" id="btn-sc-next-puzzle" class="title-btn gold" style="width:100%;min-height:42px;font-size:0.82rem;">
            ☸️ NEXT RANDOM STARCHART (◆ +50)
          </button>
        ` : `
          <div style="font-size:0.59rem;color:#94a3b8;text-align:center;margin-top:-2px;">
            Tap/drag any ring directly on the chart, or turn the 5 brass ring dials below:
          </div>
          <div style="width:100%;display:flex;flex-direction:column;gap:4px;">
            ${RING_LABELS.map((lbl, ri) => `
              <div data-ring-row="${ri}" style="display:grid;grid-template-columns:1fr 1.15fr 1fr;align-items:center;gap:6px;padding:3px 6px;border-radius:8px;border:1px solid ${ri === selectedRing ? "#fde047" : "rgba(71,85,105,0.6)"};background:${ri === selectedRing ? "rgba(120,53,15,0.45)" : "rgba(15,23,42,0.82)"};">
                <button type="button" class="hud-chip-btn sc-ring-turn-btn" data-ridx="${ri}" data-rdir="-1" style="padding:5px 4px;font-size:0.66rem;justify-content:center;">↺ CCW</button>
                <button type="button" class="sc-ring-select-lbl" data-rsel="${ri}" style="background:transparent;border:none;color:#fef3c7;font-size:0.66rem;font-weight:900;text-align:center;cursor:pointer;padding:2px;">${lbl}</button>
                <button type="button" class="hud-chip-btn sc-ring-turn-btn" data-ridx="${ri}" data-rdir="1" style="padding:5px 4px;font-size:0.66rem;justify-content:center;border-color:#fbbf24;color:#fef08a;">CW ↻</button>
              </div>
            `).join("")}
          </div>
          <div style="width:100%;display:flex;justify-content:space-between;gap:6px;margin-top:2px;">
            <button type="button" id="btn-sc-rescramble" class="hud-chip-btn" style="flex:1;padding:6px;font-size:0.63rem;justify-content:center;">🔀 RESCRAMBLE</button>
            <button type="button" id="btn-sc-skip-chart" class="hud-chip-btn" style="flex:1;padding:6px;font-size:0.63rem;justify-content:center;">⏭️ NEW CHART</button>
          </div>
        `}
      `;

      drawDialCanvas();

      // Bind thumb buttons
      body.querySelectorAll(".sc-ring-turn-btn").forEach(btn => {
        btn.onclick = () => {
          const ri = Number(btn.dataset.ridx);
          const dir = Number(btn.dataset.rdir);
          rotateRingBy(ri, dir);
        };
      });
      body.querySelectorAll(".sc-ring-select-lbl").forEach(btn => {
        btn.onclick = () => {
          selectedRing = Number(btn.dataset.rsel);
          updateLightweightUi();
          drawDialCanvas();
        };
      });

      const rescrambleBtn = body.querySelector("#btn-sc-rescramble");
      if (rescrambleBtn) {
        rescrambleBtn.onclick = () => {
          scrambleRings();
          renderModalDom();
        };
      }
      const skipBtn = body.querySelector("#btn-sc-skip-chart");
      if (skipBtn) {
        skipBtn.onclick = () => {
          activePuzzle = nextShuffledStarchartPuzzle();
          scrambleRings();
          renderModalDom();
        };
      }
      const nextBtn = body.querySelector("#btn-sc-next-puzzle");
      if (nextBtn) {
        nextBtn.onclick = () => {
          activePuzzle = nextShuffledStarchartPuzzle();
          scrambleRings();
          renderModalDom();
        };
      }

      // Direct Canvas Touch / Drag & Left/Right Half Tap Rotation!
      const cvs = body.querySelector("#sc-ring-dial-canvas");
      if (cvs && !solved) {
        let dragActive = false;
        let dragRing = -1;
        let startAngle = 0;
        let accumSteps = 0;
        let movedSignificantly = false;
        let downX = 0;

        const getRingAndAngle = (ev) => {
          const rect = cvs.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = ev.clientX - cx;
          const dy = ev.clientY - cy;
          const distFrac = Math.hypot(dx, dy) / (rect.width * (264 / 560));
          let rIdx = -1;
          for (let i = 0; i < RING_COUNT; i++) {
            if (distFrac <= RING_BOUNDS[i + 1] + 0.03) { rIdx = i; break; }
          }
          return { rIdx, angle: Math.atan2(dy, dx), dx };
        };

        cvs.addEventListener("pointerdown", (ev) => {
          if (solved) return;
          const info = getRingAndAngle(ev);
          if (info.rIdx < 0) return;
          dragActive = true;
          dragRing = info.rIdx;
          selectedRing = dragRing;
          startAngle = info.angle;
          accumSteps = 0;
          movedSignificantly = false;
          downX = info.dx;
          updateLightweightUi();
          drawDialCanvas();
          try { cvs.setPointerCapture(ev.pointerId); } catch (_) {}
        });

        cvs.addEventListener("pointermove", (ev) => {
          if (!dragActive || solved || dragRing < 0) return;
          const info = getRingAndAngle(ev);
          let deltaRad = info.angle - startAngle;
          while (deltaRad > Math.PI) deltaRad -= Math.PI * 2;
          while (deltaRad < -Math.PI) deltaRad += Math.PI * 2;
          const deltaDeg = (deltaRad * 180) / Math.PI;
          const stepThreshold = 24;
          const wantedSteps = Math.trunc(deltaDeg / stepThreshold);
          if (wantedSteps !== accumSteps) {
            const diffSteps = wantedSteps - accumSteps;
            accumSteps = wantedSteps;
            movedSignificantly = true;
            rotateRingBy(dragRing, diffSteps);
          }
        });

        const finishDrag = () => {
          if (!dragActive) return;
          const rIdx = dragRing;
          dragActive = false;
          dragRing = -1;
          // If it was a quick tap rather than a circular drag: right half = CW (+1), left half = CCW (-1)
          if (!movedSignificantly && !solved && rIdx >= 0) {
            rotateRingBy(rIdx, downX >= 0 ? 1 : -1);
          }
        };
        cvs.addEventListener("pointerup", finishDrag);
        cvs.addEventListener("pointercancel", () => { dragActive = false; dragRing = -1; });
      }
    };

    scrambleRings();
    renderModalDom();
    modal.style.display = "flex";
  }

  window.OtherRealm = {
    MYTHIC_RELICS,
    SUPERBOSSES,
    isMythicSuperbossRelic,
    injectMythicRelicsIntoCatalog,
    guardLootSystemFromMythics,
    partyHasMythicRelic,
    getGildedWyrmRubyBonusPct,
    ensureSaveFields,
    evaluateBoardTriggers,
    evaluatePostCombatTriggers,
    triggerSealShatter,
    openHubModal,
    closeHubModal,
    openOrinHutView,
    openRiddlesModal,
    openOwlWagerModal,
    openStarchartRingsModal,
    closeOrinHutView,
    ORIN_SOVEREIGN_DEF,
    isOrinTrialUnlocked,
    partyHasOrinTeacup,
    challengeBoss,
    challengeOrinBoss: (opts = {}) => challengeBoss("sb_00_orin", opts),
    restorePartyAfterRiftDefeat,
    grantSuperbossVictoryRewards,
    getSuperbossDef: (id) => {
      const low = String(id || "").trim().toLowerCase();
      if (low === "sb_00_orin" || low === "boss_sb_00_orin" || low === "orin") return ORIN_SOVEREIGN_DEF;
      return SUPERBOSSES.find(b => b.id === id || b.entity_id === id) || null;
    },
    debugUnsealAll: () => {
      const sd = getSave();
      if (!sd) return;
      ensureSaveFields(sd);
      SUPERBOSSES.forEach(b => { sd.otherRealmUnlocks[b.id] = true; });
      saveNow(sd);
      syncHudBadge();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootOtherRealm);
  } else {
    bootOtherRealm();
  }
})();
