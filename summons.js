// summons.js — Elementals v7.8.0 Astral Summon System, 15s Cut-In Player & Orin's Starchart Constellation Mini-Game
(function () {
  const FALLBACK_SUMMONS = [
  {
    "summon_id": "SUM_01_VULCAN",
    "stone_id": "STN_01_CINDERHEART",
    "stone_name": "Cinderheart Core",
    "summon_name": "Pyrebound Vulcan",
    "form_gender": "Beast (Male)",
    "element": "Fire",
    "board_gate": "1",
    "constellation_nodes": "6",
    "passive_stat_1": "STR_PCT",
    "passive_val_1": "0.1",
    "passive_stat_2": "FIRE_DMG_PCT",
    "passive_val_2": "0.12",
    "passive_trait": "Immune to [Burn]",
    "passive_summary": "+10% STR, +12% Fire DMG, Immune to [Burn]",
    "call_name": "Crucible Stampede",
    "mp_cost": "28",
    "power_mult": "3.4",
    "hit_count": "1",
    "primer_applied": "Fire",
    "call_effect": "AoE Fire DMG (3.4x); inflicts [Burn] (3 turns) + Fire Primer; grants party +15% ATK & INT (2 rounds)",
    "voice_bark": "[ Furnace Roar ]",
    "stone_icon": "assets/summons/stones/stn_01_cinderheart.png",
    "portrait_asset": "assets/summons/portraits/sum_01_vulcan.png",
    "cutin_video": "assets/videos/cutin_sum_01_vulcan.mp4",
    "lore_blurb": "When the elder smiths kindled the sun-furnace to hammer out the bones of Aetherguard, Vulcan was the colossal mastiff forged from living obsidian and hearth-magma to guard the hearth-coals. Too fierce to sleep while a single spark burned anywhere in creation, he once swallowed a falling comet whole\u2014forcing the Astral Blacksmith's kin to shackle his collar to two dark-iron mountain anvils before hanging him in the southern sky. Why They Answer (Loyal Good Boy & Professional Spite): Vulcan remembers the warmth of the Astral Blacksmith's hand and considers Malakor's cold, dead Void a personal insult to every honest hearth in creation. Mostly, though, he answers because he genuinely likes your party\u2014especially Beefstew\u2014and any excuse to slip his leash, drag two mountain anvils across a battlefield, and chew on Void-spawn is the highlight of his century.",
    "epithet": "The Chained Houndsman of the First Kiln",
    "mythos": "When the elder smiths kindled the sun-furnace to hammer out the bones of Aetherguard, Vulcan was the colossal mastiff forged from living obsidian and hearth-magma to guard the hearth-coals. Too fierce to sleep while a single spark burned anywhere in creation, he once swallowed a falling comet whole\u2014forcing the Astral Blacksmith's kin to shackle his collar to two dark-iron mountain anvils before hanging him in the southern sky.",
    "motive_title": "Loyal Good Boy & Professional Spite",
    "motive": "Vulcan remembers the warmth of the Astral Blacksmith's hand and considers Malakor's cold, dead Void a personal insult to every honest hearth in creation. Mostly, though, he answers because he genuinely likes your party\u2014especially Beefstew\u2014and any excuse to slip his leash, drag two mountain anvils across a battlefield, and chew on Void-spawn is the highlight of his century."
  },
  {
    "summon_id": "SUM_02_PELAGIA",
    "stone_id": "STN_02_TRENCH_PEARL",
    "stone_name": "Trench-Pearl Stone",
    "summon_name": "Pelagia, the Abyssal Choir",
    "form_gender": "Female",
    "element": "Water",
    "board_gate": "1",
    "constellation_nodes": "6",
    "passive_stat_1": "WIS_PCT",
    "passive_val_1": "0.1",
    "passive_stat_2": "WATER_DMG_PCT",
    "passive_val_2": "0.12",
    "passive_trait": "+5% Max MP Regen per turn",
    "passive_summary": "+10% WIS, +12% Water DMG, +5% Max MP Regen/turn",
    "call_name": "Hadal Undertow",
    "mp_cost": "30",
    "power_mult": "2.9",
    "hit_count": "1",
    "primer_applied": "Water",
    "call_effect": "AoE Water DMG (2.9x) + Water Primer; cleanses 2 negative statuses from all allies & heals party for 25% Max HP",
    "voice_bark": "Sink beneath the tide, and let the deep wash you clean.",
    "stone_icon": "assets/summons/stones/stn_02_trench_pearl.png",
    "portrait_asset": "assets/summons/portraits/sum_02_pelagia.png",
    "cutin_video": "assets/videos/cutin_sum_02_pelagia.mp4",
    "lore_blurb": "Before the first moon taught the oceans how to tide, Pelagia ruled the Midnight Trench\u2014a sunken basilica ten leagues beneath the waves where light had never been invited. Legend holds that when the upper seas boiled during the War of the First Wheel, Pelagia sang a single three-day chord so deep it cooled the crust of the world and taught rainwater how to heal bruised earth. Why They Answer (Simple Moral Duty \u2014 \"Someone Has to Mend What Breaks\"): Pelagia couldn't care less about thrones, prophecies, or cosmic politics, and she could easily wait out the apocalypse in the quiet dark of her trench. She answers purely because it is the right thing to do: mortals are fragile, the world above is hurting, and she refuses to sit idle in the deep while four bruised travelers stand in the surf trying to hold back the dark.",
    "epithet": "Empress of the Unlit Trench",
    "mythos": "Before the first moon taught the oceans how to tide, Pelagia ruled the Midnight Trench\u2014a sunken basilica ten leagues beneath the waves where light had never been invited. Legend holds that when the upper seas boiled during the War of the First Wheel, Pelagia sang a single three-day chord so deep it cooled the crust of the world and taught rainwater how to heal bruised earth.",
    "motive_title": "Simple Moral Duty \u2014 \"Someone Has to Mend What Breaks\"",
    "motive": "Pelagia couldn't care less about thrones, prophecies, or cosmic politics, and she could easily wait out the apocalypse in the quiet dark of her trench. She answers purely because it is the right thing to do: mortals are fragile, the world above is hurting, and she refuses to sit idle in the deep while four bruised travelers stand in the surf trying to hold back the dark."
  },
  {
    "summon_id": "SUM_03_SKADI",
    "stone_id": "STN_03_PERMAFROST_ANTLER",
    "stone_name": "Permafrost Antler",
    "summon_name": "Skadi & The Borealis Hind",
    "form_gender": "Female",
    "element": "Ice",
    "board_gate": "2",
    "constellation_nodes": "7",
    "passive_stat_1": "INT_PCT",
    "passive_val_1": "0.1",
    "passive_stat_2": "ICE_DMG_PCT",
    "passive_val_2": "0.12",
    "passive_trait": "+8% EVA",
    "passive_summary": "+10% INT, +12% Ice DMG, +8% EVA",
    "call_name": "Whiteout Solstice",
    "mp_cost": "32",
    "power_mult": "3.35",
    "hit_count": "1",
    "primer_applied": "Ice",
    "call_effect": "AoE Ice DMG (3.35x, 0 weaknesses); inflicts [Freeze] (2 turns) + Ice Primer & -20% enemy SPD (2 rounds)",
    "voice_bark": "Winter doesn't ask permission. Hold your breath.",
    "stone_icon": "assets/summons/stones/stn_03_permafrost_antler.png",
    "portrait_asset": "assets/summons/portraits/sum_03_skadi.png",
    "cutin_video": "assets/videos/cutin_sum_03_skadi.mp4",
    "lore_blurb": "In the age before seasons had borders, eternal summer threatened to scorch the young forests to cinder\u2014until Skadi rode down from the polar crown atop the Borealis Hind, a towering stag of living glacier crystal whose antlers snagged the northern auroras. Everywhere the Hind's hooves touched, winter took root and taught creation the mercy of stillness and sleep. Why They Answer (Cosmic Balance \u2014 The Seasons Must Turn): Skadi offers no pity and asks for no worship. To her, Malakor's endless Void isn't evil\u2014it is stagnation, a winter that never thaws into spring. When Malakor wrenched the Keystone loose and Frost spilled uncontrollably across the fractured boards, it profaned her domain; she rides to war strictly to restore the turning wheel so winter can return to its proper border.",
    "epithet": "Sovereign of the Long Solstice",
    "mythos": "In the age before seasons had borders, eternal summer threatened to scorch the young forests to cinder\u2014until Skadi rode down from the polar crown atop the Borealis Hind, a towering stag of living glacier crystal whose antlers snagged the northern auroras. Everywhere the Hind's hooves touched, winter took root and taught creation the mercy of stillness and sleep.",
    "motive_title": "Cosmic Balance \u2014 The Seasons Must Turn",
    "motive": "Skadi offers no pity and asks for no worship. To her, Malakor's endless Void isn't evil\u2014it is stagnation, a winter that never thaws into spring. When Malakor wrenched the Keystone loose and Frost spilled uncontrollably across the fractured boards, it profaned her domain; she rides to war strictly to restore the turning wheel so winter can return to its proper border."
  },
  {
    "summon_id": "SUM_04_TERRAMAW",
    "stone_id": "STN_04_TECTONIC_GEODE",
    "stone_name": "Tectonic Geode",
    "summon_name": "Terramaw",
    "form_gender": "Beast",
    "element": "Earth",
    "board_gate": "2",
    "constellation_nodes": "7",
    "passive_stat_1": "HP_PCT",
    "passive_val_1": "0.12",
    "passive_stat_2": "P_DEF_PCT",
    "passive_val_2": "0.12",
    "passive_trait": "+10 Tenacity",
    "passive_summary": "+12% Max HP, +12% P.DEF, +10 Tenacity",
    "call_name": "Continental Shift",
    "mp_cost": "30",
    "power_mult": "3.1",
    "hit_count": "1",
    "primer_applied": "Earth",
    "call_effect": "AoE Earth DMG (3.1x + P.DEF scaling) + Earth Primer; grants entire party a 30% Max HP Stone Guard Barrier (2 turns)",
    "voice_bark": "[ Tectonic Bellow ]",
    "stone_icon": "assets/summons/stones/stn_04_tectonic_geode.png",
    "portrait_asset": "assets/summons/portraits/sum_04_terramaw.png",
    "cutin_video": "assets/videos/cutin_sum_04_terramaw.mp4",
    "lore_blurb": "Oldest and heaviest of the Ten Constellations, Terramaw is the prehistoric monolith-tortoise upon whose canyon-carved shell the first stone temples were measured. Ancient geomancers swore earthquakes were nothing more than Terramaw shifting his shoulders after a century-long nap, and when three warring kings tried to quarry marble off his spine, he simply sat down\u2014tripling local gravity until their siege engines flattened into coins. Why They Answer (Grumpy Landlord Protecting His Nap): Terramaw was three hundred years into a very good thousand-year nap when Malakor cracked Aetherguard into five drifting boards. Now chunks of his favorite tectonic plates are floating around loose, Void tremors keep rattling his carapace, and his sleep is completely ruined. He drops onto your enemies like a falling continent because the fastest way to get some peace and quiet is to help you put the floor back together.",
    "epithet": "The Atlas Carapace",
    "mythos": "Oldest and heaviest of the Ten Constellations, Terramaw is the prehistoric monolith-tortoise upon whose canyon-carved shell the first stone temples were measured. Ancient geomancers swore earthquakes were nothing more than Terramaw shifting his shoulders after a century-long nap, and when three warring kings tried to quarry marble off his spine, he simply sat down\u2014tripling local gravity until their siege engines flattened into coins.",
    "motive_title": "Grumpy Landlord Protecting His Nap",
    "motive": "Terramaw was three hundred years into a very good thousand-year nap when Malakor cracked Aetherguard into five drifting boards. Now chunks of his favorite tectonic plates are floating around loose, Void tremors keep rattling his carapace, and his sleep is completely ruined. He drops onto your enemies like a falling continent because the fastest way to get some peace and quiet is to help you put the floor back together."
  },
  {
    "summon_id": "SUM_05_ZEPHYRA",
    "stone_id": "STN_05_GALE_SCRIPT",
    "stone_name": "Gale-Script Seal",
    "summon_name": "Zephyra, the Origami Tempest",
    "form_gender": "Female",
    "element": "Wind",
    "board_gate": "3",
    "constellation_nodes": "8",
    "passive_stat_1": "SPD_PCT",
    "passive_val_1": "0.12",
    "passive_stat_2": "WIND_DMG_PCT",
    "passive_val_2": "0.12",
    "passive_trait": "+10% EVA",
    "passive_summary": "+12% SPD, +12% Wind DMG, +10% EVA",
    "call_name": "Thousand-Cut Monsoon",
    "mp_cost": "32",
    "power_mult": "3.4",
    "hit_count": "4",
    "primer_applied": "Wind",
    "call_effect": "4-hit AoE Wind flurry (3.4x total) + Wind Primer; grants all allies +25% SPD & +15% EVA (2 rounds)",
    "voice_bark": "Every page has an edge\u2014try not to blink!",
    "stone_icon": "assets/summons/stones/stn_05_gale_script.png",
    "portrait_asset": "assets/summons/portraits/sum_05_zephyra.png",
    "cutin_video": "assets/videos/cutin_sum_05_zephyra.mp4",
    "lore_blurb": "Born when a typhoon tore the roof off the First Library of the Sky, Zephyra wove herself a body and three razor-edged wings out of ten thousand stolen oaths, love letters, and battle treaties inked in gold leaf. Proud, mercurial, and impossible to cage in stone, she challenged the East Wind to a race around the horizon and won by slicing the clouds in half on every turn. Why They Answer (A Story Worth Signing Her Name To): Every page in Zephyra's wings is a great tale from Aetherguard's past\u2014and if Malakor swallows creation into silent nothingness, no one will ever write a single interesting word again. Worse, she finds Malakor's brooding 'eternal silence' dreadfully boring. She fights alongside two elemental heroes and two bewildered pasture animals because an underdog story that ridiculous deserves an unforgettable final chapter, and she intends to write herself into the margins.",
    "epithet": "Archivist of the Unwritten Gale",
    "mythos": "Born when a typhoon tore the roof off the First Library of the Sky, Zephyra wove herself a body and three razor-edged wings out of ten thousand stolen oaths, love letters, and battle treaties inked in gold leaf. Proud, mercurial, and impossible to cage in stone, she challenged the East Wind to a race around the horizon and won by slicing the clouds in half on every turn.",
    "motive_title": "A Story Worth Signing Her Name To",
    "motive": "Every page in Zephyra's wings is a great tale from Aetherguard's past\u2014and if Malakor swallows creation into silent nothingness, no one will ever write a single interesting word again. Worse, she finds Malakor's brooding 'eternal silence' dreadfully boring. She fights alongside two elemental heroes and two bewildered pasture animals because an underdog story that ridiculous deserves an unforgettable final chapter, and she intends to write herself into the margins."
  },
  {
    "summon_id": "SUM_06_KAELEN",
    "stone_id": "STN_06_FULGARITE_COIL",
    "stone_name": "Fulgarite Coil",
    "summon_name": "Kaelen, the Fulgarite Dragoon",
    "form_gender": "Male",
    "element": "Lightning",
    "board_gate": "3",
    "constellation_nodes": "8",
    "passive_stat_1": "CRIT_PCT",
    "passive_val_1": "0.08",
    "passive_stat_2": "LIGHTNING_DMG_PCT",
    "passive_val_2": "0.12",
    "passive_trait": "+15 ACC",
    "passive_summary": "+8% Crit Chance, +12% Lightning DMG, +15 ACC",
    "call_name": "Arc-Rail Blitz",
    "mp_cost": "34",
    "power_mult": "3.6",
    "hit_count": "1",
    "primer_applied": "Lightning",
    "call_effect": "High-crit AoE Lightning DMG (3.6x) + Lightning Primer; 50% [Stun] chance (1 turn) & grants +25 LB to summoner",
    "voice_bark": "Clear the clouds\u2014I'm bringing the whole storm down with me!",
    "stone_icon": "assets/summons/stones/stn_06_fulgarite_coil.png",
    "portrait_asset": "assets/summons/portraits/sum_06_kaelen.png",
    "cutin_video": "assets/videos/cutin_sum_06_kaelen.mp4",
    "lore_blurb": "Once a mortal spear-captain who grew tired of watching storm-serpents terrorize the high crags, Kaelen forged armor of magnetic bronze coils and leaped from the tallest spire straight into a thunderhead to wrestle the storm's heart barehanded. The lightning struck him seven times before realizing he wasn't letting go\u2014fusing sand, iron, and skyfire into the Fulgarite Coil at his chest and ascending him among the constellations. Why They Answer (Thrill of the Fight & Mortal Solidarity): Kaelen is the only member of the pantheon who started out with muddy boots and mortal lungs, and eternity up in the quiet constellations has left him itching for a real scrap. He respects anyone gutsy enough to punch five weight classes above their station\u2014show him a towering monster that thinks it's untouchable, and Kaelen will happily dive spear-first from orbit just to prove a point.",
    "epithet": "The Sky-Breaker who Stole the Bolt",
    "mythos": "Once a mortal spear-captain who grew tired of watching storm-serpents terrorize the high crags, Kaelen forged armor of magnetic bronze coils and leaped from the tallest spire straight into a thunderhead to wrestle the storm's heart barehanded. The lightning struck him seven times before realizing he wasn't letting go\u2014fusing sand, iron, and skyfire into the Fulgarite Coil at his chest and ascending him among the constellations.",
    "motive_title": "Thrill of the Fight & Mortal Solidarity",
    "motive": "Kaelen is the only member of the pantheon who started out with muddy boots and mortal lungs, and eternity up in the quiet constellations has left him itching for a real scrap. He respects anyone gutsy enough to punch five weight classes above their station\u2014show him a towering monster that thinks it's untouchable, and Kaelen will happily dive spear-first from orbit just to prove a point."
  },
  {
    "summon_id": "SUM_07_AURELIA",
    "stone_id": "STN_07_SANCTUARY_CHIME",
    "stone_name": "Sanctuary Chime",
    "summon_name": "Aurelia, the Bell-Seraph",
    "form_gender": "Female",
    "element": "Holy",
    "board_gate": "4",
    "constellation_nodes": "9",
    "passive_stat_1": "HOLY_DMG_PCT",
    "passive_val_1": "0.12",
    "passive_stat_2": "M_DEF_PCT",
    "passive_val_2": "0.12",
    "passive_trait": "+15% Healing Received",
    "passive_summary": "+12% Holy DMG, +12% M.DEF, +15% Healing Received",
    "call_name": "Vesper Resonance",
    "mp_cost": "36",
    "power_mult": "3.25",
    "hit_count": "1",
    "primer_applied": "Holy",
    "call_effect": "AoE Holy DMG (3.25x, 0 weaknesses) + Holy Primer; revives KO'd allies at 35% HP (or heals living 20% HP) & grants party [Null Ward]",
    "voice_bark": "Hear the seventh chime, and rise.",
    "stone_icon": "assets/summons/stones/stn_07_sanctuary_chime.png",
    "portrait_asset": "assets/summons/portraits/sum_07_aurelia.png",
    "cutin_video": "assets/videos/cutin_sum_07_aurelia.mp4",
    "lore_blurb": "Cast from stained cathedral glass, spun gold, and flawless porcelain to toll the bells of truce between warring elements, Aurelia blindfolded herself on the day mortals first used light to burn rather than mend. Suspended inside a great golden sanctuary bell ringed by three turning astrolabes, she swore she would only ring seven chimes before the end of time\u2014each resonance strong enough to shatter curses and call fallen souls back from the threshold. Why They Answer (An Ancient Vow to Orin & Faith in Uncorrupted Hearts): Six of Aurelia's chimes were spent centuries ago holding Aetherguard's seams together, and she swore she would save the seventh solely for champions who carried no conquest in their hearts. Because your party didn't come to Aetherguard seeking empires or thrones\u2014just trying to save a broken world and get home\u2014she honors an old promise to Orin and lends her final vesper to keep your lanterns lit.",
    "epithet": "Keeper of the Seventh Vesper",
    "mythos": "Cast from stained cathedral glass, spun gold, and flawless porcelain to toll the bells of truce between warring elements, Aurelia blindfolded herself on the day mortals first used light to burn rather than mend. Suspended inside a great golden sanctuary bell ringed by three turning astrolabes, she swore she would only ring seven chimes before the end of time\u2014each resonance strong enough to shatter curses and call fallen souls back from the threshold.",
    "motive_title": "An Ancient Vow to Orin & Faith in Uncorrupted Hearts",
    "motive": "Six of Aurelia's chimes were spent centuries ago holding Aetherguard's seams together, and she swore she would save the seventh solely for champions who carried no conquest in their hearts. Because your party didn't come to Aetherguard seeking empires or thrones\u2014just trying to save a broken world and get home\u2014she honors an old promise to Orin and lends her final vesper to keep your lanterns lit."
  },
  {
    "summon_id": "SUM_08_BIGBEARD",
    "stone_id": "STN_08_ATOMIC_DUBLOON",
    "stone_name": "The Atomic Dubloon",
    "summon_name": "Captain Bigbeard",
    "form_gender": "Male",
    "element": "Radiation",
    "board_gate": "4",
    "constellation_nodes": "9",
    "passive_stat_1": "RADIATION_DMG_PCT",
    "passive_val_1": "0.12",
    "passive_stat_2": "DOT_POTENCY_PCT",
    "passive_val_2": "0.2",
    "passive_trait": "Ignore 10% Enemy P.DEF & M.DEF",
    "passive_summary": "+12% Radiation DMG, +20% DoT Potency, Ignore 10% DEF/M.DEF",
    "call_name": "Atomic Broadside",
    "mp_cost": "38",
    "power_mult": "3.85",
    "hit_count": "3",
    "primer_applied": "Radiation",
    "call_effect": "AoE Radiation broadside (3.85x) + [Irradiate] (3 turns) + Radiation Primer; shreds -20% enemy P.DEF & M.DEF (2 rounds)",
    "voice_bark": "Run out the heavy isotopes, lads\u2014FULL BROADSIDE!",
    "stone_icon": "assets/summons/stones/stn_08_atomic_dubloon.png",
    "portrait_asset": "assets/summons/portraits/sum_08_bigbeard.png",
    "cutin_video": "assets/videos/cutin_sum_08_bigbeard.mp4",
    "lore_blurb": "No pious temple claims Captain Bigbeard\u2014only tavern tall tales from the edge of the shattered wheel. When Malakor wrenched the Keystone free and Fallout leaked like glowing green phosphor into the astral void, a rogue dreadnought sailed straight into the radioactive maelstrom rather than pay harbor tolls, emerging three centuries later untouched, laughing, and trailing smoking fuses, glowing vials, and tiny brass skulls braided into his glorious beard. Why They Answer (Petty Turf War & Unpaid Salvage Rights): Bigbeard isn't here out of charity\u2014Malakor's Void legions sank his favorite astral tavern barge and tried to tax his smuggling lanes across the rift. Nobody muscles in on Captain Bigbeard's sea without eating a full heavy-isotope broadside. Besides, he worked out a gentleman's agreement with Barnaby: if the universe survives, his harbor tabs get wiped clean.",
    "epithet": "Scourge of the Isotope Sea",
    "mythos": "No pious temple claims Captain Bigbeard\u2014only tavern tall tales from the edge of the shattered wheel. When Malakor wrenched the Keystone free and Fallout leaked like glowing green phosphor into the astral void, a rogue dreadnought sailed straight into the radioactive maelstrom rather than pay harbor tolls, emerging three centuries later untouched, laughing, and trailing smoking fuses, glowing vials, and tiny brass skulls braided into his glorious beard.",
    "motive_title": "Petty Turf War & Unpaid Salvage Rights",
    "motive": "Bigbeard isn't here out of charity\u2014Malakor's Void legions sank his favorite astral tavern barge and tried to tax his smuggling lanes across the rift. Nobody muscles in on Captain Bigbeard's sea without eating a full heavy-isotope broadside. Besides, he worked out a gentleman's agreement with Barnaby: if the universe survives, his harbor tabs get wiped clean."
  },
  {
    "summon_id": "SUM_09_NOCTURNE",
    "stone_id": "STN_09_UMBRAL_SPINDLE",
    "stone_name": "Umbral Spindle",
    "summon_name": "Lady Nocturne, Velvet Marionette",
    "form_gender": "Female",
    "element": "Dark",
    "board_gate": "5",
    "constellation_nodes": "10",
    "passive_stat_1": "INT_PCT",
    "passive_val_1": "0.1",
    "passive_stat_2": "DARK_DMG_PCT",
    "passive_val_2": "0.12",
    "passive_trait": "+8% Lifesteal / Spell Vamp",
    "passive_summary": "+10% INT, +12% Dark DMG, +8% Lifesteal",
    "call_name": "Curtain of Night",
    "mp_cost": "38",
    "power_mult": "3.55",
    "hit_count": "1",
    "primer_applied": "Dark",
    "call_effect": "AoE Dark DMG (3.55x) + Dark Primer; inflicts [Blind] & [Void Hex] (2 turns) & siphons 15% HP & 15% MP to party",
    "voice_bark": "Such clumsy little puppets... allow me to cut your strings.",
    "stone_icon": "assets/summons/stones/stn_09_umbral_spindle.png",
    "portrait_asset": "assets/summons/portraits/sum_09_nocturne.png",
    "cutin_video": "assets/videos/cutin_sum_09_nocturne.mp4",
    "lore_blurb": "In the old court of night, Lady Nocturne was the weaver who stitched gentle twilight across the sky so weary mortals could dream without the sun glaring down on their secrets. When arrogant kings tried to command darkness as a weapon of terror, Nocturne forged giant shadow-shears, donned a porcelain half-mask, and slipped loops of moonlight around their wrists\u2014turning conquerors into stumbling stage puppets before the crowd. Why They Answer (Professional Indignation \u2014 Reclaiming the Dark's Good Name): Nocturne takes Malakor personally. Darkness was meant to be velvet rest, quiet theater, and starry dreams\u2014not a hungry Void pit giving night a terrible reputation across five realms. She answers the Umbral Spindle with aristocratic disdain to discipline an amateur who forgot the difference between shadow and ruin, snipping your enemies' strings like bad actors ruining her stage.",
    "epithet": "Mistress of the Silver Thread",
    "mythos": "In the old court of night, Lady Nocturne was the weaver who stitched gentle twilight across the sky so weary mortals could dream without the sun glaring down on their secrets. When arrogant kings tried to command darkness as a weapon of terror, Nocturne forged giant shadow-shears, donned a porcelain half-mask, and slipped loops of moonlight around their wrists\u2014turning conquerors into stumbling stage puppets before the crowd.",
    "motive_title": "Professional Indignation \u2014 Reclaiming the Dark's Good Name",
    "motive": "Nocturne takes Malakor personally. Darkness was meant to be velvet rest, quiet theater, and starry dreams\u2014not a hungry Void pit giving night a terrible reputation across five realms. She answers the Umbral Spindle with aristocratic disdain to discipline an amateur who forgot the difference between shadow and ruin, snipping your enemies' strings like bad actors ruining her stage."
  },
  {
    "summon_id": "SUM_10_NEBULA_WRATH",
    "stone_id": "STN_10_STAR_SLAB",
    "stone_name": "Star-Slab Materia",
    "summon_name": "Nebula Wrath",
    "form_gender": "Male",
    "element": "Void",
    "board_gate": "5",
    "constellation_nodes": "11",
    "passive_stat_1": "STR_INT_PCT",
    "passive_val_1": "0.1",
    "passive_stat_2": "VOID_DMG_PCT",
    "passive_val_2": "0.12",
    "passive_trait": "+20% Crit DMG",
    "passive_summary": "+10% STR & INT, +12% Void DMG, +20% Crit DMG",
    "call_name": "Starfall Slash",
    "mp_cost": "42",
    "power_mult": "4.2",
    "hit_count": "7",
    "primer_applied": "Void",
    "call_effect": "7-hit AoE Void flurry (4.2x total); auto-Detonates any active Primers on all foes at 1.5x power & leaves a fresh Void Primer",
    "voice_bark": "Not my problem... still billing you.",
    "stone_icon": "assets/summons/stones/stn_10_star_slab.png",
    "portrait_asset": "assets/summons/portraits/sum_10_nebula_wrath.png",
    "cutin_video": "assets/videos/cutin_sum_10_nebula_wrath.mp4",
    "lore_blurb": "Whispered of in the oldest margins as a wandering sell-sword from a collapsed firmament older than Aetherguard, Nebula Wrath drifted through deep space with prism-bright spiky hair and a greatsword hewn from a compressed galaxy core\u2014asking only to be left off everyone's prophecy list. Why They Answer (Lost a High-Stakes 2d6 Dice Bet to Bubo Montgomery): Neither the ancient Sovereigns nor Malakor could ever force Nebula Wrath into a binding contract. Unfortunately, on a slow Tuesday in Orin's Study, he thought he could out-bluff a snowy owl on a 'Dead Tie' call in 2d6 parlor dice. Bubo cleaned him out cold and transferred the marker straight to your party. Now, every time you crack the Star-Slab Materia, Nebula Wrath drops out of a supernova grumbling under his breath, dices the arena in seven effortless slashes to work off his tab, and reminds you he's counting every swing.",
    "epithet": "The Reluctant Star-Breaker",
    "mythos": "Whispered of in the oldest margins as a wandering sell-sword from a collapsed firmament older than Aetherguard, Nebula Wrath drifted through deep space with prism-bright spiky hair and a greatsword hewn from a compressed galaxy core\u2014asking only to be left off everyone's prophecy list.",
    "motive_title": "Lost a High-Stakes 2d6 Dice Bet to Bubo Montgomery",
    "motive": "Neither the ancient Sovereigns nor Malakor could ever force Nebula Wrath into a binding contract. Unfortunately, on a slow Tuesday in Orin's Study, he thought he could out-bluff a snowy owl on a 'Dead Tie' call in 2d6 parlor dice. Bubo cleaned him out cold and transferred the marker straight to your party. Now, every time you crack the Star-Slab Materia, Nebula Wrath drops out of a supernova grumbling under his breath, dices the arena in seven effortless slashes to work off his tab, and reminds you he's counting every swing."
  }
];

  // Unique sprite-pinned star constellation node coordinates (normalized 0..1, inside circular radius <= 0.425, >=1 star in every torn quadrant!)
  const CONSTELLATION_PATTERNS = {
    SUM_01_VULCAN:       [[0.18,0.27],[0.53,0.19],[0.86,0.36],[0.64,0.77],[0.41,0.46],[0.24,0.78]],
    SUM_02_PELAGIA:      [[0.67,0.20],[0.50,0.23],[0.32,0.33],[0.48,0.44],[0.31,0.71],[0.60,0.84]],
    SUM_03_SKADI:        [[0.23,0.20],[0.33,0.36],[0.52,0.15],[0.68,0.20],[0.79,0.30],[0.68,0.76],[0.32,0.85]],
    SUM_04_TERRAMAW:     [[0.28,0.49],[0.28,0.31],[0.46,0.15],[0.61,0.20],[0.76,0.43],[0.56,0.74],[0.21,0.66]],
    SUM_05_ZEPHYRA:      [[0.23,0.33],[0.34,0.18],[0.47,0.35],[0.82,0.22],[0.76,0.56],[0.62,0.86],[0.36,0.66],[0.19,0.64]],
    SUM_06_KAELEN:       [[0.28,0.30],[0.45,0.29],[0.66,0.14],[0.82,0.22],[0.55,0.52],[0.76,0.78],[0.41,0.66],[0.24,0.84]],
    SUM_07_AURELIA:      [[0.50,0.10],[0.30,0.24],[0.70,0.22],[0.23,0.38],[0.50,0.43],[0.77,0.38],[0.22,0.60],[0.78,0.60],[0.50,0.88]],
    SUM_08_BIGBEARD:     [[0.80,0.23],[0.71,0.32],[0.49,0.26],[0.36,0.26],[0.22,0.48],[0.34,0.78],[0.48,0.68],[0.64,0.73],[0.82,0.45]],
    SUM_09_NOCTURNE:     [[0.31,0.19],[0.49,0.16],[0.68,0.18],[0.50,0.35],[0.28,0.48],[0.34,0.78],[0.48,0.84],[0.70,0.76],[0.79,0.64],[0.66,0.47]],
    SUM_10_NEBULA_WRATH: [[0.21,0.21],[0.36,0.30],[0.49,0.19],[0.58,0.33],[0.68,0.41],[0.80,0.48],[0.46,0.46],[0.22,0.62],[0.28,0.85],[0.72,0.83],[0.76,0.66]]
  };

  const ELEMENT_COLORS = {
    Fire: "#fb923c",
    Water: "#38bdf8",
    Ice: "#67e8f9",
    Earth: "#f59e0b",
    Wind: "#6ee7b7",
    Lightning: "#fde047",
    Holy: "#fef08a",
    Radiation: "#a3e635",
    Dark: "#c084fc",
    Void: "#e879f9"
  };

  function getSave() {
    return window.saveData || window.GameState || null;
  }

  const SUMMON_MYTHOS_MAP = {
    "SUM_01_VULCAN": {
        "epithet": "The Chained Houndsman of the First Kiln",
        "mythos": "When the elder smiths kindled the sun-furnace to hammer out the bones of Aetherguard, Vulcan was the colossal mastiff forged from living obsidian and hearth-magma to guard the hearth-coals. Too fierce to sleep while a single spark burned anywhere in creation, he once swallowed a falling comet whole\u2014forcing the Astral Blacksmith's kin to shackle his collar to two dark-iron mountain anvils before hanging him in the southern sky.",
        "motive_title": "Loyal Good Boy & Professional Spite",
        "motive": "Vulcan remembers the warmth of the Astral Blacksmith's hand and considers Malakor's cold, dead Void a personal insult to every honest hearth in creation. Mostly, though, he answers because he genuinely likes your party\u2014especially Beefstew\u2014and any excuse to slip his leash, drag two mountain anvils across a battlefield, and chew on Void-spawn is the highlight of his century.",
        "full_lore": "When the elder smiths kindled the sun-furnace to hammer out the bones of Aetherguard, Vulcan was the colossal mastiff forged from living obsidian and hearth-magma to guard the hearth-coals. Too fierce to sleep while a single spark burned anywhere in creation, he once swallowed a falling comet whole\u2014forcing the Astral Blacksmith's kin to shackle his collar to two dark-iron mountain anvils before hanging him in the southern sky. Why They Answer (Loyal Good Boy & Professional Spite): Vulcan remembers the warmth of the Astral Blacksmith's hand and considers Malakor's cold, dead Void a personal insult to every honest hearth in creation. Mostly, though, he answers because he genuinely likes your party\u2014especially Beefstew\u2014and any excuse to slip his leash, drag two mountain anvils across a battlefield, and chew on Void-spawn is the highlight of his century."
    },
    "SUM_02_PELAGIA": {
        "epithet": "Empress of the Unlit Trench",
        "mythos": "Before the first moon taught the oceans how to tide, Pelagia ruled the Midnight Trench\u2014a sunken basilica ten leagues beneath the waves where light had never been invited. Legend holds that when the upper seas boiled during the War of the First Wheel, Pelagia sang a single three-day chord so deep it cooled the crust of the world and taught rainwater how to heal bruised earth.",
        "motive_title": "Simple Moral Duty \u2014 \"Someone Has to Mend What Breaks\"",
        "motive": "Pelagia couldn't care less about thrones, prophecies, or cosmic politics, and she could easily wait out the apocalypse in the quiet dark of her trench. She answers purely because it is the right thing to do: mortals are fragile, the world above is hurting, and she refuses to sit idle in the deep while four bruised travelers stand in the surf trying to hold back the dark.",
        "full_lore": "Before the first moon taught the oceans how to tide, Pelagia ruled the Midnight Trench\u2014a sunken basilica ten leagues beneath the waves where light had never been invited. Legend holds that when the upper seas boiled during the War of the First Wheel, Pelagia sang a single three-day chord so deep it cooled the crust of the world and taught rainwater how to heal bruised earth. Why They Answer (Simple Moral Duty \u2014 \"Someone Has to Mend What Breaks\"): Pelagia couldn't care less about thrones, prophecies, or cosmic politics, and she could easily wait out the apocalypse in the quiet dark of her trench. She answers purely because it is the right thing to do: mortals are fragile, the world above is hurting, and she refuses to sit idle in the deep while four bruised travelers stand in the surf trying to hold back the dark."
    },
    "SUM_03_SKADI": {
        "epithet": "Sovereign of the Long Solstice",
        "mythos": "In the age before seasons had borders, eternal summer threatened to scorch the young forests to cinder\u2014until Skadi rode down from the polar crown atop the Borealis Hind, a towering stag of living glacier crystal whose antlers snagged the northern auroras. Everywhere the Hind's hooves touched, winter took root and taught creation the mercy of stillness and sleep.",
        "motive_title": "Cosmic Balance \u2014 The Seasons Must Turn",
        "motive": "Skadi offers no pity and asks for no worship. To her, Malakor's endless Void isn't evil\u2014it is stagnation, a winter that never thaws into spring. When Malakor wrenched the Keystone loose and Frost spilled uncontrollably across the fractured boards, it profaned her domain; she rides to war strictly to restore the turning wheel so winter can return to its proper border.",
        "full_lore": "In the age before seasons had borders, eternal summer threatened to scorch the young forests to cinder\u2014until Skadi rode down from the polar crown atop the Borealis Hind, a towering stag of living glacier crystal whose antlers snagged the northern auroras. Everywhere the Hind's hooves touched, winter took root and taught creation the mercy of stillness and sleep. Why They Answer (Cosmic Balance \u2014 The Seasons Must Turn): Skadi offers no pity and asks for no worship. To her, Malakor's endless Void isn't evil\u2014it is stagnation, a winter that never thaws into spring. When Malakor wrenched the Keystone loose and Frost spilled uncontrollably across the fractured boards, it profaned her domain; she rides to war strictly to restore the turning wheel so winter can return to its proper border."
    },
    "SUM_04_TERRAMAW": {
        "epithet": "The Atlas Carapace",
        "mythos": "Oldest and heaviest of the Ten Constellations, Terramaw is the prehistoric monolith-tortoise upon whose canyon-carved shell the first stone temples were measured. Ancient geomancers swore earthquakes were nothing more than Terramaw shifting his shoulders after a century-long nap, and when three warring kings tried to quarry marble off his spine, he simply sat down\u2014tripling local gravity until their siege engines flattened into coins.",
        "motive_title": "Grumpy Landlord Protecting His Nap",
        "motive": "Terramaw was three hundred years into a very good thousand-year nap when Malakor cracked Aetherguard into five drifting boards. Now chunks of his favorite tectonic plates are floating around loose, Void tremors keep rattling his carapace, and his sleep is completely ruined. He drops onto your enemies like a falling continent because the fastest way to get some peace and quiet is to help you put the floor back together.",
        "full_lore": "Oldest and heaviest of the Ten Constellations, Terramaw is the prehistoric monolith-tortoise upon whose canyon-carved shell the first stone temples were measured. Ancient geomancers swore earthquakes were nothing more than Terramaw shifting his shoulders after a century-long nap, and when three warring kings tried to quarry marble off his spine, he simply sat down\u2014tripling local gravity until their siege engines flattened into coins. Why They Answer (Grumpy Landlord Protecting His Nap): Terramaw was three hundred years into a very good thousand-year nap when Malakor cracked Aetherguard into five drifting boards. Now chunks of his favorite tectonic plates are floating around loose, Void tremors keep rattling his carapace, and his sleep is completely ruined. He drops onto your enemies like a falling continent because the fastest way to get some peace and quiet is to help you put the floor back together."
    },
    "SUM_05_ZEPHYRA": {
        "epithet": "Archivist of the Unwritten Gale",
        "mythos": "Born when a typhoon tore the roof off the First Library of the Sky, Zephyra wove herself a body and three razor-edged wings out of ten thousand stolen oaths, love letters, and battle treaties inked in gold leaf. Proud, mercurial, and impossible to cage in stone, she challenged the East Wind to a race around the horizon and won by slicing the clouds in half on every turn.",
        "motive_title": "A Story Worth Signing Her Name To",
        "motive": "Every page in Zephyra's wings is a great tale from Aetherguard's past\u2014and if Malakor swallows creation into silent nothingness, no one will ever write a single interesting word again. Worse, she finds Malakor's brooding 'eternal silence' dreadfully boring. She fights alongside two elemental heroes and two bewildered pasture animals because an underdog story that ridiculous deserves an unforgettable final chapter, and she intends to write herself into the margins.",
        "full_lore": "Born when a typhoon tore the roof off the First Library of the Sky, Zephyra wove herself a body and three razor-edged wings out of ten thousand stolen oaths, love letters, and battle treaties inked in gold leaf. Proud, mercurial, and impossible to cage in stone, she challenged the East Wind to a race around the horizon and won by slicing the clouds in half on every turn. Why They Answer (A Story Worth Signing Her Name To): Every page in Zephyra's wings is a great tale from Aetherguard's past\u2014and if Malakor swallows creation into silent nothingness, no one will ever write a single interesting word again. Worse, she finds Malakor's brooding 'eternal silence' dreadfully boring. She fights alongside two elemental heroes and two bewildered pasture animals because an underdog story that ridiculous deserves an unforgettable final chapter, and she intends to write herself into the margins."
    },
    "SUM_06_KAELEN": {
        "epithet": "The Sky-Breaker who Stole the Bolt",
        "mythos": "Once a mortal spear-captain who grew tired of watching storm-serpents terrorize the high crags, Kaelen forged armor of magnetic bronze coils and leaped from the tallest spire straight into a thunderhead to wrestle the storm's heart barehanded. The lightning struck him seven times before realizing he wasn't letting go\u2014fusing sand, iron, and skyfire into the Fulgarite Coil at his chest and ascending him among the constellations.",
        "motive_title": "Thrill of the Fight & Mortal Solidarity",
        "motive": "Kaelen is the only member of the pantheon who started out with muddy boots and mortal lungs, and eternity up in the quiet constellations has left him itching for a real scrap. He respects anyone gutsy enough to punch five weight classes above their station\u2014show him a towering monster that thinks it's untouchable, and Kaelen will happily dive spear-first from orbit just to prove a point.",
        "full_lore": "Once a mortal spear-captain who grew tired of watching storm-serpents terrorize the high crags, Kaelen forged armor of magnetic bronze coils and leaped from the tallest spire straight into a thunderhead to wrestle the storm's heart barehanded. The lightning struck him seven times before realizing he wasn't letting go\u2014fusing sand, iron, and skyfire into the Fulgarite Coil at his chest and ascending him among the constellations. Why They Answer (Thrill of the Fight & Mortal Solidarity): Kaelen is the only member of the pantheon who started out with muddy boots and mortal lungs, and eternity up in the quiet constellations has left him itching for a real scrap. He respects anyone gutsy enough to punch five weight classes above their station\u2014show him a towering monster that thinks it's untouchable, and Kaelen will happily dive spear-first from orbit just to prove a point."
    },
    "SUM_07_AURELIA": {
        "epithet": "Keeper of the Seventh Vesper",
        "mythos": "Cast from stained cathedral glass, spun gold, and flawless porcelain to toll the bells of truce between warring elements, Aurelia blindfolded herself on the day mortals first used light to burn rather than mend. Suspended inside a great golden sanctuary bell ringed by three turning astrolabes, she swore she would only ring seven chimes before the end of time\u2014each resonance strong enough to shatter curses and call fallen souls back from the threshold.",
        "motive_title": "An Ancient Vow to Orin & Faith in Uncorrupted Hearts",
        "motive": "Six of Aurelia's chimes were spent centuries ago holding Aetherguard's seams together, and she swore she would save the seventh solely for champions who carried no conquest in their hearts. Because your party didn't come to Aetherguard seeking empires or thrones\u2014just trying to save a broken world and get home\u2014she honors an old promise to Orin and lends her final vesper to keep your lanterns lit.",
        "full_lore": "Cast from stained cathedral glass, spun gold, and flawless porcelain to toll the bells of truce between warring elements, Aurelia blindfolded herself on the day mortals first used light to burn rather than mend. Suspended inside a great golden sanctuary bell ringed by three turning astrolabes, she swore she would only ring seven chimes before the end of time\u2014each resonance strong enough to shatter curses and call fallen souls back from the threshold. Why They Answer (An Ancient Vow to Orin & Faith in Uncorrupted Hearts): Six of Aurelia's chimes were spent centuries ago holding Aetherguard's seams together, and she swore she would save the seventh solely for champions who carried no conquest in their hearts. Because your party didn't come to Aetherguard seeking empires or thrones\u2014just trying to save a broken world and get home\u2014she honors an old promise to Orin and lends her final vesper to keep your lanterns lit."
    },
    "SUM_08_BIGBEARD": {
        "epithet": "Scourge of the Isotope Sea",
        "mythos": "No pious temple claims Captain Bigbeard\u2014only tavern tall tales from the edge of the shattered wheel. When Malakor wrenched the Keystone free and Fallout leaked like glowing green phosphor into the astral void, a rogue dreadnought sailed straight into the radioactive maelstrom rather than pay harbor tolls, emerging three centuries later untouched, laughing, and trailing smoking fuses, glowing vials, and tiny brass skulls braided into his glorious beard.",
        "motive_title": "Petty Turf War & Unpaid Salvage Rights",
        "motive": "Bigbeard isn't here out of charity\u2014Malakor's Void legions sank his favorite astral tavern barge and tried to tax his smuggling lanes across the rift. Nobody muscles in on Captain Bigbeard's sea without eating a full heavy-isotope broadside. Besides, he worked out a gentleman's agreement with Barnaby: if the universe survives, his harbor tabs get wiped clean.",
        "full_lore": "No pious temple claims Captain Bigbeard\u2014only tavern tall tales from the edge of the shattered wheel. When Malakor wrenched the Keystone free and Fallout leaked like glowing green phosphor into the astral void, a rogue dreadnought sailed straight into the radioactive maelstrom rather than pay harbor tolls, emerging three centuries later untouched, laughing, and trailing smoking fuses, glowing vials, and tiny brass skulls braided into his glorious beard. Why They Answer (Petty Turf War & Unpaid Salvage Rights): Bigbeard isn't here out of charity\u2014Malakor's Void legions sank his favorite astral tavern barge and tried to tax his smuggling lanes across the rift. Nobody muscles in on Captain Bigbeard's sea without eating a full heavy-isotope broadside. Besides, he worked out a gentleman's agreement with Barnaby: if the universe survives, his harbor tabs get wiped clean."
    },
    "SUM_09_NOCTURNE": {
        "epithet": "Mistress of the Silver Thread",
        "mythos": "In the old court of night, Lady Nocturne was the weaver who stitched gentle twilight across the sky so weary mortals could dream without the sun glaring down on their secrets. When arrogant kings tried to command darkness as a weapon of terror, Nocturne forged giant shadow-shears, donned a porcelain half-mask, and slipped loops of moonlight around their wrists\u2014turning conquerors into stumbling stage puppets before the crowd.",
        "motive_title": "Professional Indignation \u2014 Reclaiming the Dark's Good Name",
        "motive": "Nocturne takes Malakor personally. Darkness was meant to be velvet rest, quiet theater, and starry dreams\u2014not a hungry Void pit giving night a terrible reputation across five realms. She answers the Umbral Spindle with aristocratic disdain to discipline an amateur who forgot the difference between shadow and ruin, snipping your enemies' strings like bad actors ruining her stage.",
        "full_lore": "In the old court of night, Lady Nocturne was the weaver who stitched gentle twilight across the sky so weary mortals could dream without the sun glaring down on their secrets. When arrogant kings tried to command darkness as a weapon of terror, Nocturne forged giant shadow-shears, donned a porcelain half-mask, and slipped loops of moonlight around their wrists\u2014turning conquerors into stumbling stage puppets before the crowd. Why They Answer (Professional Indignation \u2014 Reclaiming the Dark's Good Name): Nocturne takes Malakor personally. Darkness was meant to be velvet rest, quiet theater, and starry dreams\u2014not a hungry Void pit giving night a terrible reputation across five realms. She answers the Umbral Spindle with aristocratic disdain to discipline an amateur who forgot the difference between shadow and ruin, snipping your enemies' strings like bad actors ruining her stage."
    },
    "SUM_10_NEBULA_WRATH": {
        "epithet": "The Reluctant Star-Breaker",
        "mythos": "Whispered of in the oldest margins as a wandering sell-sword from a collapsed firmament older than Aetherguard, Nebula Wrath drifted through deep space with prism-bright spiky hair and a greatsword hewn from a compressed galaxy core\u2014asking only to be left off everyone's prophecy list.",
        "motive_title": "Lost a High-Stakes 2d6 Dice Bet to Bubo Montgomery",
        "motive": "Neither the ancient Sovereigns nor Malakor could ever force Nebula Wrath into a binding contract. Unfortunately, on a slow Tuesday in Orin's Study, he thought he could out-bluff a snowy owl on a 'Dead Tie' call in 2d6 parlor dice. Bubo cleaned him out cold and transferred the marker straight to your party. Now, every time you crack the Star-Slab Materia, Nebula Wrath drops out of a supernova grumbling under his breath, dices the arena in seven effortless slashes to work off his tab, and reminds you he's counting every swing.",
        "full_lore": "Whispered of in the oldest margins as a wandering sell-sword from a collapsed firmament older than Aetherguard, Nebula Wrath drifted through deep space with prism-bright spiky hair and a greatsword hewn from a compressed galaxy core\u2014asking only to be left off everyone's prophecy list. Why They Answer (Lost a High-Stakes 2d6 Dice Bet to Bubo Montgomery): Neither the ancient Sovereigns nor Malakor could ever force Nebula Wrath into a binding contract. Unfortunately, on a slow Tuesday in Orin's Study, he thought he could out-bluff a snowy owl on a 'Dead Tie' call in 2d6 parlor dice. Bubo cleaned him out cold and transferred the marker straight to your party. Now, every time you crack the Star-Slab Materia, Nebula Wrath drops out of a supernova grumbling under his breath, dices the arena in seven effortless slashes to work off his tab, and reminds you he's counting every swing."
    }
};

  function enrichSummonLore(rows) {
    return (rows || []).map(r => {
      const sid = String(r.summon_id || "").trim().toUpperCase();
      const m = SUMMON_MYTHOS_MAP[sid];
      if (!m) return r;
      return Object.assign({}, r, {
        epithet: r.epithet || m.epithet,
        mythos: r.mythos || m.mythos,
        motive_title: r.motive_title || m.motive_title,
        motive: r.motive || m.motive,
        lore_blurb: m.full_lore
      });
    });
  }

  function getCatalog() {
    const csvRows = window.GameData && window.GameData.tables && window.GameData.tables.summons;
    if (Array.isArray(csvRows) && csvRows.length >= 10) return enrichSummonLore(csvRows);
    return FALLBACK_SUMMONS;
  }

  function findSummon(idOrStoneId) {
    if (!idOrStoneId) return null;
    const up = String(idOrStoneId).trim().toUpperCase();
    return getCatalog().find(s =>
      String(s.summon_id || "").trim().toUpperCase() === up ||
      String(s.stone_id || "").trim().toUpperCase() === up
    ) || null;
  }

  function isSummonUnlocked(idOrStoneId, sdObj = null) {
    const sd = sdObj || getSave();
    const row = findSummon(idOrStoneId);
    if (!sd || !row) return false;
    const sumId = String(row.summon_id || "").toUpperCase();
    const stnId = String(row.stone_id || "").toUpperCase();
    const unl = (sd.armoryUnlocked && typeof sd.armoryUnlocked === "object") ? sd.armoryUnlocked : {};
    const sUnl = (sd.summonsUnlocked && typeof sd.summonsUnlocked === "object") ? sd.summonsUnlocked : {};
    if (sUnl[sumId] || sUnl[stnId] || unl[sumId] || unl[stnId] || unl[stnId.toLowerCase()]) return true;
    const invStones = sd.inventory && Array.isArray(sd.inventory.summons) ? sd.inventory.summons : [];
    return invStones.some(x => String(x || "").toUpperCase() === stnId || String(x || "").toUpperCase() === sumId);
  }

  function unlockSummon(idOrStoneId, sdObj = null) {
    const sd = sdObj || getSave();
    const row = findSummon(idOrStoneId);
    if (!sd || !row) return null;
    const sumId = String(row.summon_id).trim();
    const stnId = String(row.stone_id).trim();
    if (!sd.summonsUnlocked || typeof sd.summonsUnlocked !== "object") sd.summonsUnlocked = {};
    if (!sd.armoryUnlocked || typeof sd.armoryUnlocked !== "object") sd.armoryUnlocked = {};
    if (!sd.inventory || typeof sd.inventory !== "object") sd.inventory = { consumables: {}, weapons: [], armor: [], relics: [], summons: [] };
    if (!Array.isArray(sd.inventory.summons)) sd.inventory.summons = [];

    sd.summonsUnlocked[sumId] = true;
    sd.summonsUnlocked[stnId] = true;
    sd.armoryUnlocked[stnId] = true;
    sd.armoryUnlocked[sumId] = true;
    if (!sd.inventory.summons.includes(stnId)) sd.inventory.summons.push(stnId);
    return row;
  }

  function findStoneWearer(idOrStoneId, sdObj = null) {
    const sd = sdObj || getSave();
    const row = findSummon(idOrStoneId);
    if (!sd || !row || !Array.isArray(sd.party)) return null;
    const stnUp = String(row.stone_id).toUpperCase();
    const sumUp = String(row.summon_id).toUpperCase();
    for (let i = 0; i < sd.party.length; i++) {
      const h = sd.party[i];
      const cur = String((h && h.summonStoneId) || "").trim().toUpperCase();
      if (cur && (cur === stnUp || cur === sumUp)) {
        return { hero: h, heroIdx: i, summon: row };
      }
    }
    return null;
  }

  function getHeroSummon(hero, sdObj = null) {
    if (!hero || !hero.summonStoneId) return null;
    return findSummon(hero.summonStoneId);
  }

  function autoEquipStoneIfSlotOpen(idOrStoneId, preferredHeroIdx = null, sdObj = null) {
    const sd = sdObj || getSave();
    const row = findSummon(idOrStoneId);
    if (!sd || !row || !Array.isArray(sd.party)) return false;
    if (findStoneWearer(row.stone_id, sd)) return false;
    const elemLow = String(row.element || "").toLowerCase();
    const order = [];
    if (preferredHeroIdx !== null && sd.party[preferredHeroIdx]) order.push(Number(preferredHeroIdx));
    sd.party.forEach((h, idx) => {
      const hElems = [h.primary_element, h.secondary_element, h.sub_element].map(e => String(e || "").toLowerCase());
      if (hElems.includes(elemLow) && !order.includes(idx)) order.push(idx);
    });
    sd.party.forEach((_, idx) => { if (!order.includes(idx)) order.push(idx); });
    for (const idx of order) {
      const h = sd.party[idx];
      if (!h.summonStoneId) {
        h.summonStoneId = row.stone_id;
        return { equipped: true, heroName: h.name, heroIdx: idx, stoneName: row.stone_name };
      }
    }
    return false;
  }

  function getStoneIconCandidates(rowOrId) {
    const row = typeof rowOrId === "object" ? rowOrId : findSummon(rowOrId);
    if (!row) return ["assets/ui/icons/slot_relic1.png"];
    const stnLow = String(row.stone_id || "").toLowerCase();
    return Array.from(new Set([
      row.stone_icon || "",
      `assets/summons/stones/${stnLow}.png`,
      `assets/summons/stones/${stnLow}.jpg`,
      `assets/summons/stones/${stnLow}.webp`,
      `assets/summons/${stnLow}.png`
    ].filter(Boolean)));
  }

  function getPortraitCandidates(rowOrId) {
    const row = typeof rowOrId === "object" ? rowOrId : findSummon(rowOrId);
    if (!row) return [];
    const sumLow = String(row.summon_id || "").toLowerCase();
    return Array.from(new Set([
      row.portrait_asset || "",
      `assets/summons/portraits/${sumLow}.png`,
      `assets/summons/portraits/${sumLow}.PNG`,
      `assets/summons/portraits/${sumLow}.jpg`,
      `assets/summons/portraits/${sumLow}.JPG`,
      `assets/summons/portraits/${sumLow}.webp`,
      `assets/summons/${sumLow}.png`
    ].filter(Boolean)));
  }

  function getVideoCandidates(rowOrId) {
    const row = typeof rowOrId === "object" ? rowOrId : findSummon(rowOrId);
    if (!row) return [];
    const sumLow = String(row.summon_id || "").toLowerCase();
    return Array.from(new Set([
      `assets/videos/cutin_${sumLow}.mp4`,
      row.cutin_video || "",
      `assets/summons/videos/cutin_${sumLow}.mp4`,
      `assets/videos/${sumLow}.mp4`
    ].filter(Boolean)));
  }

  // Plays the 15-second Summon Cut-In MP4 in #cutinOverlay (works both in Battle AND from Encyclopedia "Preview Cut-In"!)
  function playSummonCutin(rowOrId, opts = {}) {
    const row = typeof rowOrId === "object" ? rowOrId : findSummon(rowOrId);
    const onDone = typeof opts.onDone === "function" ? opts.onDone : null;
    if (!row) { if (onDone) onDone(); return; }

    const token = `SUMMON_${String(row.summon_id || "").toUpperCase()}`;
    if (!opts.forcePlay && typeof window.shouldSkipSeenCutin === "function" && window.shouldSkipSeenCutin(token)) {
      if (onDone) onDone();
      return;
    }

    const overlay = document.getElementById("cutinOverlay") || document.getElementById("cutin-overlay");
    const video = document.getElementById("cutinVideo") || document.getElementById("cutin-video");
    const npcStage = document.getElementById("cutin-npc-stage");
    const dlgCard = document.getElementById("cutin-dialogue-card");
    const speakerEl = document.getElementById("cutin-speaker-badge");
    const barkEl = document.getElementById("cutin-bark-text");
    const skipBtn = document.getElementById("btn-skip-cutin");

    if (!overlay || !video) {
      if (onDone) onDone();
      return;
    }
    if (!opts.isPreview && typeof window.markCutinSeen === "function") {
      window.markCutinSeen(token);
    }

    const prevZ = overlay.style.zIndex;
    if (opts.isPreview) overlay.style.zIndex = "165";

    const candidates = getVideoCandidates(row);
    const portraits = getPortraitCandidates(row);
    let finished = false;
    let srcIdx = 0;
    let fallbackTimer = null;

    const cleanup = () => {
      if (finished) return;
      finished = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      video.onended = null;
      video.onerror = null;
      video.pause();
      video.removeAttribute("src");
      video.load();
      overlay.onclick = null;
      if (skipBtn) skipBtn.onclick = null;
      if (window.AudioEngine) {
        if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts();
        if (typeof window.AudioEngine.setDucked === "function") window.AudioEngine.setDucked(false);
      }
      overlay.style.opacity = "0";
      setTimeout(() => {
        overlay.classList.add("hidden");
        overlay.style.display = "none";
        overlay.style.zIndex = prevZ || "110";
        if (npcStage) { npcStage.classList.add("hidden"); npcStage.style.display = "none"; }
        if (dlgCard) { dlgCard.classList.add("hidden"); dlgCard.style.display = "none"; }
        if (onDone) onDone();
      }, 160);
    };

    const showSpriteFallback = () => {
      if (finished) return;
      video.pause();
      video.style.display = "none";
      if (npcStage) {
        npcStage.classList.remove("hidden");
        npcStage.style.display = "flex";
        const img = npcStage.querySelector("img");
        if (img && portraits.length) {
          let pIdx = 1;
          img.onerror = () => { if (pIdx < portraits.length) img.src = portraits[pIdx++]; };
          img.src = portraits[0];
        }
      }
      if (dlgCard) {
        dlgCard.classList.remove("hidden", "dock-bottom");
        dlgCard.style.display = "flex";
        if (speakerEl) speakerEl.textContent = `ASTRAL CALL • ${String(row.summon_name || "").toUpperCase()}`;
        if (barkEl) barkEl.textContent = `🔮 ${row.call_name}! ${row.voice_bark ? `"${row.voice_bark}"` : ""}`;
        if (typeof window.syncCutinScrollArrows === "function") window.syncCutinScrollArrows();
      }
      fallbackTimer = setTimeout(cleanup, 2200);
    };

    if (npcStage) { npcStage.classList.add("hidden"); npcStage.style.display = "none"; }
    if (dlgCard) {
      if (row.voice_bark) {
        dlgCard.classList.remove("hidden");
        dlgCard.classList.add("dock-bottom");
        dlgCard.style.display = "flex";
        if (speakerEl) speakerEl.textContent = `${String(row.summon_name || "").toUpperCase()} — ${String(row.call_name || "").toUpperCase()}`;
        if (barkEl) barkEl.textContent = String(row.voice_bark).startsWith("[") ? row.voice_bark : `"${row.voice_bark}"`;
        if (typeof window.syncCutinScrollArrows === "function") window.syncCutinScrollArrows();
      } else {
        dlgCard.classList.add("hidden");
        dlgCard.style.display = "none";
      }
    }

    const sd = getSave();
    const sfxGain = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    const shouldMute = Boolean((sd && (sd.audioMuted || sd.sfxMuted)) || sfxGain <= 0);
    if (window.AudioEngine && typeof window.AudioEngine.setDucked === "function") {
      window.AudioEngine.setDucked(true);
    }

    // Optional custom summon voice bark hook (assets/audio/voice/sum_01_vulcan.mp3 if ever added)
    if (typeof window.playVoiceLine === "function") {
      const sumVoiceKey = String(row.summon_id || "").toLowerCase();
      window.playVoiceLine(sumVoiceKey, { allowUnlisted: false });
    }

    const tryNextVideo = () => {
      if (finished) return;
      if (srcIdx >= candidates.length) {
        showSpriteFallback();
        return;
      }
      const nextSrc = candidates[srcIdx++];
      video.style.display = "block";
      video.style.opacity = "1";
      video.volume = sfxGain;
      video.muted = shouldMute;
      video.defaultMuted = shouldMute;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
      video.src = nextSrc;
      video.load();
      const p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch((err) => {
          if (finished) return;
          if (err && err.name === "AbortError") return;
          if (!shouldMute && err && (err.name === "NotAllowedError" || err.name === "NotSupportedError")) {
            video.muted = true;
            video.play().catch(tryNextVideo);
            return;
          }
          tryNextVideo();
        });
      }
    };

    overlay.classList.remove("hidden");
    overlay.style.display = "flex";
    overlay.style.transition = "opacity 0.32s ease";
    overlay.style.opacity = "1";

    const fadeCtrl = typeof window.attachUnifiedCutinFade === "function"
      ? window.attachUnifiedCutinFade({ overlay, video, onComplete: cleanup })
      : null;

    const skipOrFinish = () => {
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (fadeCtrl) fadeCtrl.triggerFadeOut();
      else cleanup();
    };

    video.onended = () => {
      if (fadeCtrl && !fadeCtrl.isFading()) fadeCtrl.triggerFadeOut();
      else if (!fadeCtrl) cleanup();
    };
    video.onerror = tryNextVideo;
    overlay.onclick = skipOrFinish;
    if (skipBtn) skipBtn.onclick = skipOrFinish;
    tryNextVideo();
  }

  // ==================== TORN 4-QUADRANT STAR MANUSCRIPTS & 3-SLOT TIERED BOSS DROP SHOE (v7.8.4) ====================
  // - 10 Summon Manuscripts x 4 Torn Quadrants (0: NW, 1: NE, 2: SW, 3: SE) = 40 total non-duplicate scraps!
  // - Tier-Shuffled Shoe: Shuffles the 2 summons within each Board tier (B1 -> B2 -> B3 -> B4 -> B5) per account.
  // - Sliding 3-Slot Active Pool: At most 3 incomplete manuscripts (<= 12 scraps) are active in the drop pool at once.
  //   Each Tile 100 Realm Boss drops 1 random unowned scrap from those active <=3 manuscripts; completing 4/4 graduates it and slides in the next!
  // - Ghost Summon Line-Art Etching: Hidden while 0/4..3/4 so early scraps don't spoil the silhouette; automatically etched onto the vellum once 4/4 pieces are restored, and flares in glowing starlight inside Orin's telescope upon unsealing!
  // - Open Telescope Challenge: Attempt ANY summon anytime (even at 0/4..3/4!) on a circular sky filled with 26-28 identical unlabeled stars rotated to a random compass bearing, with Blind Submit grading ("X of N stars resonated in true sequence") & 3 Free Lens Charges!

  const QUADRANT_NAMES = ["Top-Left (NW)", "Top-Right (NE)", "Bottom-Left (SW)", "Bottom-Right (SE)"];
  const QUADRANT_SHORT = ["NW", "NE", "SW", "SE"];
  const ROTATION_BEARINGS = [0, 45, 90, 135, 180, 225, 270, 315];
  const RECALIBRATE_RUBY_COST = 150;

  // Jagged torn-vellum clip-paths for each of the 4 quadrants (slight overlap along 50% seams so 4/4 locks together like real torn parchment)
  const TORN_QUAD_CLIPS = [
    "polygon(0% 0%, 51.5% 0%, 49% 14%, 52% 28%, 48.5% 41%, 51% 51%, 39% 49%, 26% 52%, 13% 48.5%, 0% 51%)",
    "polygon(49.5% 0%, 100% 0%, 100% 51%, 86% 49%, 73% 52%, 60% 48.5%, 49% 51%, 51.5% 39%, 48.5% 26%, 51% 13%)",
    "polygon(0% 49.5%, 13% 51.5%, 26% 48.5%, 39% 51%, 51% 49%, 48.5% 62%, 52% 75%, 49% 88%, 51% 100%, 0% 100%)",
    "polygon(49% 49%, 60% 51.5%, 73% 48.5%, 86% 51%, 100% 49.5%, 100% 100%, 49.5% 100%, 51.5% 87%, 48.5% 74%, 51% 61%)"
  ];

  // Golden-angle spiral candidate pool for identical unlabeled background stars inside circular lens radius <= 0.415
  const GOLDEN_STAR_POOL = Array.from({ length: 95 }, (_, idx) => {
    const i = idx + 1;
    const r = 0.415 * Math.sqrt(i / 96.0);
    const theta = i * 2.399963229728653;
    return [
      Math.round((0.5 + r * Math.cos(theta)) * 1000) / 1000,
      Math.round((0.5 + r * Math.sin(theta)) * 1000) / 1000
    ];
  });

  // Ambient faint dust specks (non-interactive background atmosphere)
  const AMBIENT_DUST = Array.from({ length: 24 }, (_, i) => ({
    x: ((i * 37 + 17) % 80) + 10,
    y: ((i * 53 + 23) % 80) + 10,
    r: (i % 3 === 0) ? 1.4 : 0.9,
    op: (0.14 + (i % 4) * 0.07).toFixed(2)
  }));

  function shuffleInPlace(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function ensureStarManuscriptState(sd = getSave()) {
    if (!sd) return null;
    const catalog = getCatalog();
    const validIds = catalog.map(s => s.summon_id);

    if (!sd.starManuscripts || typeof sd.starManuscripts !== "object") {
      sd.starManuscripts = {};
    }
    const sm = sd.starManuscripts;
    if (!sm.pieces || typeof sm.pieces !== "object") sm.pieces = {};

    validIds.forEach(sid => {
      if (!Array.isArray(sm.pieces[sid]) || sm.pieces[sid].length !== 4) {
        sm.pieces[sid] = [false, false, false, false];
      } else {
        sm.pieces[sid] = [0, 1, 2, 3].map(q => Boolean(sm.pieces[sid][q]));
      }
    });

    const isComplete = (sid) => sm.pieces[sid] && sm.pieces[sid].every(Boolean);

    // Initialize or repair the Tier-Shuffled Shoe + 3-Slot Active Pool
    if (!Array.isArray(sm.activePool) || !Array.isArray(sm.reserveShoe)) {
      const byTier = {};
      catalog.forEach(row => {
        const b = Math.min(5, Math.max(1, Number(row.board_gate || 1)));
        if (!byTier[b]) byTier[b] = [];
        byTier[b].push(row.summon_id);
      });
      const ordered = [];
      [1, 2, 3, 4, 5].forEach(b => {
        if (byTier[b]) ordered.push(...shuffleInPlace(byTier[b].slice()));
      });
      const incomplete = ordered.filter(sid => !isComplete(sid));
      sm.activePool = incomplete.slice(0, 3);
      sm.reserveShoe = incomplete.slice(3);
    } else {
      // Filter any completed or invalid IDs out of activePool & reserveShoe, and ensure all incomplete manuscripts are accounted for
      sm.activePool = sm.activePool.filter(sid => validIds.includes(sid) && !isComplete(sid));
      sm.reserveShoe = sm.reserveShoe.filter(sid => validIds.includes(sid) && !isComplete(sid) && !sm.activePool.includes(sid));
      validIds.forEach(sid => {
        if (!isComplete(sid) && !sm.activePool.includes(sid) && !sm.reserveShoe.includes(sid)) {
          sm.reserveShoe.push(sid);
        }
      });
      while (sm.activePool.length < 3 && sm.reserveShoe.length > 0) {
        sm.activePool.push(sm.reserveShoe.shift());
      }
    }

    if (typeof sm.lensCharges !== "number" || Number.isNaN(sm.lensCharges)) {
      sm.lensCharges = 3;
    }
    sm.lensCharges = Math.max(0, Math.min(3, Math.floor(sm.lensCharges)));
    return sm;
  }

  function getManuscriptPieceCount(summonId, sd = getSave()) {
    const sm = ensureStarManuscriptState(sd);
    const row = findSummon(summonId);
    if (!sm || !row) return 0;
    const arr = sm.pieces[row.summon_id] || [false, false, false, false];
    return arr.filter(Boolean).length;
  }

  function getTotalManuscriptPiecesStats(sd = getSave()) {
    const sm = ensureStarManuscriptState(sd);
    const cat = getCatalog();
    if (!sm) return { ownedPieces: 0, totalPieces: cat.length * 4, completedCharts: 0, totalCharts: cat.length };
    let ownedPieces = 0;
    let completedCharts = 0;
    cat.forEach(row => {
      const cnt = (sm.pieces[row.summon_id] || []).filter(Boolean).length;
      ownedPieces += cnt;
      if (cnt >= 4) completedCharts++;
    });
    return {
      ownedPieces,
      totalPieces: cat.length * 4,
      completedCharts,
      totalCharts: cat.length,
      activePoolCount: sm.activePool.length
    };
  }

  // Rolls 1 non-duplicate torn quadrant strictly from the <= 3 active manuscripts (max 12 pieces in pool at once!)
  function rollBossManuscriptDrop(sd = getSave()) {
    const sm = ensureStarManuscriptState(sd);
    if (!sd || !sm) return null;

    // Top up activePool to 3 if slots are open
    while (sm.activePool.length < 3 && sm.reserveShoe.length > 0) {
      sm.activePool.push(sm.reserveShoe.shift());
    }

    const candidatePool = [];
    sm.activePool.forEach(sid => {
      const arr = sm.pieces[sid] || [false, false, false, false];
      for (let q = 0; q < 4; q++) {
        if (!arr[q]) candidatePool.push({ summonId: sid, quadIdx: q });
      }
    });

    if (candidatePool.length === 0) return null; // All 40 scraps already collected!

    const picked = candidatePool[Math.floor(Math.random() * candidatePool.length)];
    sm.pieces[picked.summonId][picked.quadIdx] = true;

    const nowCount = sm.pieces[picked.summonId].filter(Boolean).length;
    let graduated = false;
    if (nowCount >= 4) {
      graduated = true;
      sm.activePool = sm.activePool.filter(id => id !== picked.summonId);
      while (sm.activePool.length < 3 && sm.reserveShoe.length > 0) {
        sm.activePool.push(sm.reserveShoe.shift());
      }
    }

    const row = findSummon(picked.summonId);
    const quadLabel = QUADRANT_SHORT[picked.quadIdx] || "Fragment";
    return {
      summonId: picked.summonId,
      summonName: row ? row.summon_name : picked.summonId,
      stoneName: row ? row.stone_name : "Astral Chart",
      element: row ? row.element : "Astral",
      quadIdx: picked.quadIdx,
      quadName: QUADRANT_NAMES[picked.quadIdx] || quadLabel,
      ownedCount: nowCount,
      totalPieces: 4,
      completedManuscript: graduated,
      lootItem: {
        id: `MS_${row ? row.element.toUpperCase() : "STAR"}_${quadLabel}`,
        name: `Torn Star-Chart: ${row ? row.element : "Astral"} (${quadLabel} • ${nowCount}/4)${graduated ? " ★ RESTORED!" : ""}`,
        category: "manuscript",
        rarity: graduated ? "Restored 4/4 Star Manuscript" : `Ancient Manuscript (${nowCount}/4 Pieces)`,
        qty: 1
      }
    };
  }

  function debugGrantAllManuscriptPieces() {
    const sd = getSave();
    const sm = ensureStarManuscriptState(sd);
    if (!sd || !sm) return 0;
    const cat = getCatalog();
    cat.forEach(row => {
      sm.pieces[row.summon_id] = [true, true, true, true];
    });
    sm.activePool = [];
    sm.reserveShoe = [];
    sm.lensCharges = 3;
    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    return cat.length * 4;
  }

  // ==================== CANVAS SOBEL EDGE-DETECTION GHOST OUTLINE CACHE ====================
  // Automatically converts each summon portrait PNG/JPG into:
  //  - "sepia": warm inked astronomer's line-art etching for restored 4/4 vellum manuscripts
  //  - "starlight": glowing elemental constellation line-art etching for unsealed night-sky displays
  const _ghostOutlineCache = {};

  function hexToRgb(hex) {
    const h = String(hex || "#fde047").replace("#", "").trim();
    const num = parseInt(h.length === 3 ? h.split("").map(c => c + c).join("") : h, 16) || 0xfde047;
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function generateGhostOutlineUrl(row, mode = "starlight", onReady = null) {
    if (!row) return "";
    const key = `${row.summon_id}_${mode}`;
    if (_ghostOutlineCache[key] && _ghostOutlineCache[key] !== "LOADING" && _ghostOutlineCache[key] !== "FAIL") {
      return _ghostOutlineCache[key];
    }
    if (_ghostOutlineCache[key] === "LOADING" || _ghostOutlineCache[key] === "FAIL") {
      return "";
    }
    _ghostOutlineCache[key] = "LOADING";
    const cands = getPortraitCandidates(row);
    if (!cands.length) {
      _ghostOutlineCache[key] = "FAIL";
      return "";
    }

    let cIdx = 0;
    const probe = new Image();
    probe.crossOrigin = "anonymous";
    const tryNext = () => {
      if (cIdx >= cands.length) {
        _ghostOutlineCache[key] = "FAIL";
        return;
      }
      probe.src = cands[cIdx++];
    };
    probe.onload = () => {
      try {
        const S = 240;
        const c = document.createElement("canvas");
        c.width = S;
        c.height = S;
        const ctx = c.getContext("2d");
        ctx.drawImage(probe, 0, 0, S, S);
        const src = ctx.getImageData(0, 0, S, S).data;
        const lum = new Float32Array(S * S);
        for (let i = 0, p = 0; i < src.length; i += 4, p++) {
          const a = src[i + 3] / 255;
          lum[p] = (0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]) * a;
        }
        const outImg = ctx.createImageData(S, S);
        const dst = outImg.data;
        const [er, eg, eb] = mode === "sepia" ? [92, 52, 20] : hexToRgb(ELEMENT_COLORS[row.element] || "#fde047");

        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const p = y * S + x;
            const gx = Math.abs(lum[p + 1] - lum[p - 1]) + 0.5 * Math.abs(lum[p - S + 1] - lum[p - S - 1]) + 0.5 * Math.abs(lum[p + S + 1] - lum[p + S - 1]);
            const gy = Math.abs(lum[p + S] - lum[p - S]) + 0.5 * Math.abs(lum[p + S - 1] - lum[p - S - 1]) + 0.5 * Math.abs(lum[p + S + 1] - lum[p - S + 1]);
            const mag = (gx + gy) * 1.45;
            if (mag < 18) continue;
            const alpha = Math.min(255, Math.round((mag - 14) * (mode === "sepia" ? 1.55 : 1.75)));
            const di = p * 4;
            dst[di] = er;
            dst[di + 1] = eg;
            dst[di + 2] = eb;
            dst[di + 3] = alpha;
          }
        }
        ctx.putImageData(outImg, 0, 0);
        const url = c.toDataURL("image/png");
        _ghostOutlineCache[key] = url;
        if (typeof onReady === "function") onReady(url);
      } catch (_) {
        _ghostOutlineCache[key] = "FAIL";
      }
    };
    probe.onerror = tryNext;
    tryNext();
    return "";
  }

  // ==================== ORIN'S TELESCOPE & TORN MANUSCRIPT MINI-GAME ====================
  let _activeStarchartIdx = 0;

  let _scSession = {
    summonId: "",
    rotationDeg: 0,
    skyNodes: [],      // [{ id, x, y, trueIdx (-1 for decoy) }] rotated for current bearing
    selectedIds: [],   // ordered list of skyNode.id chosen by player
    lastFeedback: "",  // Mastermind blind-submit result text
    lastFeedbackKind: "info", // "info" | "warn" | "win"
    zoomManuscript: false
  };

  function rotatePointAroundCenter(pt, deg) {
    const rad = (deg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const dx = pt[0] - 0.5;
    const dy = pt[1] - 0.5;
    return [
      0.5 + dx * cos - dy * sin,
      0.5 + dx * sin + dy * cos
    ];
  }

  function buildRotatedDenseSky(row, summonIdx, avoidDeg = null) {
    const trueCoords = CONSTELLATION_PATTERNS[row.summon_id] || CONSTELLATION_PATTERNS.SUM_01_VULCAN;
    const choices = ROTATION_BEARINGS.filter(d => d !== avoidDeg);
    const deg = choices[Math.floor(Math.random() * choices.length)] ?? 90;

    // Build 26-28 total stars in unrotated space first (so decoy spacing from true constellation is consistent across rotations)
    const decoys = [];
    const targetTotal = 28;
    for (let gi = 0; gi < GOLDEN_STAR_POOL.length && (trueCoords.length + decoys.length) < targetTotal; gi++) {
      const cand = GOLDEN_STAR_POOL[(gi + summonIdx * 11) % GOLDEN_STAR_POOL.length];
      const nearTrue = trueCoords.some(p => Math.hypot(cand[0] - p[0], cand[1] - p[1]) < 0.096);
      if (nearTrue) continue;
      const nearDecoy = decoys.some(d => Math.hypot(cand[0] - d[0], cand[1] - d[1]) < 0.096);
      if (nearDecoy) continue;
      decoys.push(cand);
    }

    const rawNodes = [];
    trueCoords.forEach((pt, tIdx) => {
      const rot = rotatePointAroundCenter(pt, deg);
      rawNodes.push({ trueIdx: tIdx, x: rot[0], y: rot[1] });
    });
    decoys.forEach(pt => {
      const rot = rotatePointAroundCenter(pt, deg);
      rawNodes.push({ trueIdx: -1, x: rot[0], y: rot[1] });
    });

    // Shuffle DOM order so DOM inspection or tab-order never leaks which buttons are the true constellation!
    shuffleInPlace(rawNodes);
    rawNodes.forEach((n, i) => { n.id = i; });

    _scSession.summonId = row.summon_id;
    _scSession.rotationDeg = deg;
    _scSession.skyNodes = rawNodes;
    _scSession.selectedIds = [];
  }

  function playStarChime(stepIdx, kind = "note") {
    const sd = getSave();
    if (sd && (sd.audioMuted || sd.sfxMuted)) return;
    const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    if (sfxMult <= 0) return;
    try {
      const ctx = typeof window.getSharedAudioCtx === "function" ? window.getSharedAudioCtx() : null;
      if (!ctx) return;
      if (ctx.state === "suspended" || ctx.state === "interrupted") ctx.resume().catch(() => {});
      const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51, 1567.98, 1760.00, 2093.00];
      const now = ctx.currentTime;
      const playTone = (freq, delay, dur, gainVal, type = "sine") => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + delay);
        g.gain.setValueAtTime(0.001, now + delay);
        g.gain.linearRampToValueAtTime(gainVal * sfxMult, now + delay + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      };
      if (kind === "complete") {
        [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98].forEach((f, i) => playTone(f, i * 0.06, 0.55, 0.16, "triangle"));
      } else if (kind === "miss") {
        playTone(195, 0, 0.20, 0.14, "sawtooth");
        playTone(142, 0.08, 0.24, 0.12, "sawtooth");
      } else if (kind === "undo") {
        playTone(440, 0, 0.14, 0.10, "sine");
      } else {
        playTone(scale[stepIdx % scale.length], 0, 0.20, 0.12, "sine");
      }
    } catch (_) {}
  }

  function renderTornManuscriptSvgAndQuads(row, piecesArr, unlocked, boxSizePx, rerenderCb) {
    const coords = CONSTELLATION_PATTERNS[row.summon_id] || CONSTELLATION_PATTERNS.SUM_01_VULCAN;
    const ownedCount = piecesArr.filter(Boolean).length;
    const showGhostOutline = ownedCount >= 4 || unlocked;
    const sepiaGhostUrl = showGhostOutline ? generateGhostOutlineUrl(row, "sepia", () => { if (rerenderCb) rerenderCb(); }) : "";

    const linesSvg = coords.map((pt, idx) => {
      if (idx === 0) return "";
      const prev = coords[idx - 1];
      return `<line x1="${(prev[0] * 100).toFixed(1)}%" y1="${(prev[1] * 100).toFixed(1)}%" x2="${(pt[0] * 100).toFixed(1)}%" y2="${(pt[1] * 100).toFixed(1)}%" stroke="#5c2d0c" stroke-width="2.1" stroke-linecap="round" />`;
    }).join("");

    const nodesHtml = coords.map((pt, idx) => {
      const rPx = boxSizePx >= 210 ? 18 : 13;
      const fs = boxSizePx >= 210 ? "0.62rem" : "0.48rem";
      return `<div style="position:absolute;left:${(pt[0] * 100).toFixed(1)}%;top:${(pt[1] * 100).toFixed(1)}%;transform:translate(-50%,-50%);width:${rPx}px;height:${rPx}px;border-radius:50%;background:#fef3c7;border:1.5px solid #451a03;color:#291002;font-size:${fs};font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 2px rgba(0,0,0,0.45);">${idx + 1}</div>`;
    }).join("");

    // Render each of the 4 torn vellum quadrants independently clipped!
    const quadsHtml = [0, 1, 2, 3].map(qIdx => {
      if (!piecesArr[qIdx] && !unlocked) {
        const posStyles = [
          "left:6%;top:10%;",
          "right:6%;top:10%;",
          "left:6%;bottom:10%;",
          "right:6%;bottom:10%;"
        ][qIdx];
        return `<div style="position:absolute;${posStyles}width:38%;height:34%;display:flex;align-items:center;justify-content:center;text-align:center;font-size:0.50rem;font-weight:800;color:rgba(148,163,184,0.42);border:1px dashed rgba(148,163,184,0.20);border-radius:6px;pointer-events:none;">Missing<br>${QUADRANT_SHORT[qIdx]}</div>`;
      }
      return `
        <div style="position:absolute;inset:0;clip-path:${TORN_QUAD_CLIPS[qIdx]};-webkit-clip-path:${TORN_QUAD_CLIPS[qIdx]};background:radial-gradient(circle at 45% 40%,#f5deb3 0%,#e2be84 62%,#c6995b 100%);box-shadow:inset 0 0 18px rgba(92,45,12,0.45);">
          <!-- Faint Astrolabe Reference Rings & North Mark on Parchment -->
          <div style="position:absolute;inset:7%;border-radius:50%;border:1px dashed rgba(92,45,12,0.34);pointer-events:none;"></div>
          <div style="position:absolute;inset:25%;border-radius:50%;border:1px dotted rgba(92,45,12,0.24);pointer-events:none;"></div>
          <div style="position:absolute;left:50%;top:2%;transform:translateX(-50%);font-size:0.52rem;font-weight:900;color:#7c2d12;letter-spacing:0.5px;">✦N</div>
          ${showGhostOutline && sepiaGhostUrl ? `<img src="${sepiaGhostUrl}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0.46;mix-blend-mode:multiply;pointer-events:none;" />` : ""}
          <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">${linesSvg}</svg>
          ${nodesHtml}
        </div>
      `;
    }).join("");

    return `
      <div style="position:relative;width:${boxSizePx}px;height:${boxSizePx}px;border-radius:10px;background:rgba(2,6,23,0.92);border:1.5px solid ${ownedCount >= 4 || unlocked ? "#d97706" : "#334155"};overflow:hidden;flex-shrink:0;box-shadow:0 4px 14px rgba(0,0,0,0.7);">
        ${quadsHtml}
      </div>
    `;
  }

  function injectManuscriptDebugButtons() {
    if (window.ENABLE_DEBUG_MENU === false) return;
    const modalDbg = document.getElementById("modal-debug");
    if (!modalDbg || document.getElementById("dbg-boss-star-scrap")) return;
    const sumBtn = document.getElementById("dbg-all-summons");
    if (!sumBtn || !sumBtn.parentElement) return;

    const btnOne = document.createElement("button");
    btnOne.id = "dbg-boss-star-scrap";
    btnOne.type = "button";
    btnOne.className = "debug-action-btn gold";
    btnOne.innerHTML = "📜 +1 Boss Scrap";
    btnOne.onclick = () => {
      const sd = getSave();
      const drop = rollBossManuscriptDrop(sd);
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
      if (!drop) {
        if (typeof window.showToast === "function") window.showToast("📜 All 40 Torn Star-Chart Scraps are already collected!");
      } else if (typeof window.showToast === "function") {
        window.showToast(`📜 Boss Pool Drop: ${drop.element} (${QUADRANT_SHORT[drop.quadIdx]} • ${drop.ownedCount}/4)${drop.completedManuscript ? " ★ CHART RESTORED!" : ""}`);
      }
    };

    const btnAll = document.createElement("button");
    btnAll.id = "dbg-all-star-scraps";
    btnAll.type = "button";
    btnAll.className = "debug-action-btn gold";
    btnAll.innerHTML = "📜 All 40 Scraps";
    btnAll.onclick = () => {
      modalDbg.classList.add("hidden");
      modalDbg.style.display = "none";
      const total = debugGrantAllManuscriptPieces();
      if (typeof window.showToast === "function") window.showToast(`📜 Restored all ${total} Torn Star-Chart Scraps (10/10 Manuscripts)!`);
    };

    sumBtn.parentElement.insertBefore(btnOne, sumBtn.nextSibling);
    sumBtn.parentElement.insertBefore(btnAll, btnOne.nextSibling);
  }

  function openStarchartModal(startSummonId = null) {
    const sd = getSave();
    if (!sd) return;
    const sm = ensureStarManuscriptState(sd);
    const catalog = getCatalog();

    if (startSummonId) {
      const foundIdx = catalog.findIndex(s => s.summon_id === startSummonId || s.stone_id === startSummonId);
      if (foundIdx >= 0) _activeStarchartIdx = foundIdx;
    } else {
      // Default to the unsealed summon with the most manuscript pieces collected so far!
      let bestIdx = -1;
      let bestPieces = -1;
      catalog.forEach((s, idx) => {
        if (isSummonUnlocked(s.summon_id, sd)) return;
        const cnt = getManuscriptPieceCount(s.summon_id, sd);
        if (cnt > bestPieces) {
          bestPieces = cnt;
          bestIdx = idx;
        }
      });
      if (bestIdx >= 0) _activeStarchartIdx = bestIdx;
    }

    const curRow = catalog[_activeStarchartIdx] || catalog[0];
    buildRotatedDenseSky(curRow, _activeStarchartIdx);
    _scSession.lastFeedback = "";
    _scSession.lastFeedbackKind = "info";
    _scSession.zoomManuscript = false;

    let modal = document.getElementById("modal-orin-starchart");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "modal-orin-starchart";
      modal.className = "modal-backdrop";
      modal.style.cssText = "display:none;z-index:132;background:rgba(3,6,16,0.93);align-items:center;justify-content:center;padding:8px;backdrop-filter:blur(5px);";
      modal.innerHTML = `
        <div class="modal-card" style="max-width:450px;width:100%;max-height:92dvh;display:flex;flex-direction:column;border-color:#a855f7;box-shadow:0 0 34px rgba(168,85,247,0.42);">
          <div class="modal-header" style="background:linear-gradient(90deg,#0f172a,#2e1065,#0f172a);">
            <span id="starchart-modal-title">✨ ORIN'S ASTRAL STARCHART</span>
            <button type="button" id="btn-close-starchart" class="modal-close-btn">✕</button>
          </div>
          <div class="modal-body" id="starchart-modal-body" style="overflow-y:auto;gap:8px;padding:9px 11px 13px;"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.querySelector("#btn-close-starchart").onclick = () => { modal.style.display = "none"; };
      modal.addEventListener("click", (ev) => { if (ev.target === modal) modal.style.display = "none"; });
    }

    const renderChart = () => {
      const row = catalog[_activeStarchartIdx] || catalog[0];
      if (_scSession.summonId !== row.summon_id) {
        buildRotatedDenseSky(row, _activeStarchartIdx);
        _scSession.lastFeedback = "";
      }
      const unlocked = isSummonUnlocked(row.summon_id, sd);
      const totalUnlocked = catalog.filter(s => isSummonUnlocked(s.summon_id, sd)).length;
      const elemClr = ELEMENT_COLORS[row.element] || "#fde047";
      const trueCoords = CONSTELLATION_PATTERNS[row.summon_id] || CONSTELLATION_PATTERNS.SUM_01_VULCAN;
      const reqCount = trueCoords.length;
      const piecesArr = (sm && sm.pieces[row.summon_id]) || [false, false, false, false];
      const ownedPieces = piecesArr.filter(Boolean).length;
      const msStats = getTotalManuscriptPiecesStats(sd);
      const inActiveShoe = sm && Array.isArray(sm.activePool) && sm.activePool.includes(row.summon_id);

      const titleEl = modal.querySelector("#starchart-modal-title");
      if (titleEl) titleEl.textContent = `✨ STARCHART (${totalUnlocked}/10 UNSEALED • ${msStats.ownedPieces}/40 SCRAPS)`;

      const body = modal.querySelector("#starchart-modal-body");
      if (!body) return;

      const stoneCands = getStoneIconCandidates(row);
      const portCands = getPortraitCandidates(row);
      const wearer = findStoneWearer(row.stone_id, sd);

      // Ghost starlight outline (only rendered in the sky AFTER unsealing!)
      const starlightGhostUrl = unlocked ? generateGhostOutlineUrl(row, "starlight", () => renderChart()) : "";

      // Build sky lines & stars:
      // - If UNLOCKED: display upright canonical constellation + glowing ghost summon etching + portrait aura!
      // - If SEALED: display circular rotated 28-star dense field with brass bezel & rotated ✦N bearing marker!
      let skyInnerHtml = "";
      if (unlocked) {
        const unlLines = trueCoords.map((pt, i) => {
          if (i === 0) return "";
          const prev = trueCoords[i - 1];
          return `<line x1="${(prev[0] * 100).toFixed(1)}%" y1="${(prev[1] * 100).toFixed(1)}%" x2="${(pt[0] * 100).toFixed(1)}%" y2="${(pt[1] * 100).toFixed(1)}%" stroke="${elemClr}" stroke-width="2.6" />`;
        }).join("");
        const dustSvg = AMBIENT_DUST.map(d => `<circle cx="${d.x}%" cy="${d.y}%" r="${d.r}" fill="#e2e8f0" opacity="${d.op}" />`).join("");

        skyInnerHtml = `
          <img src="${portCands[0] || ""}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0.24;pointer-events:none;" onerror="this.style.display='none';" />
          ${starlightGhostUrl ? `<img src="${starlightGhostUrl}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0.88;filter:drop-shadow(0 0 8px ${elemClr});pointer-events:none;" />` : ""}
          <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">${dustSvg}${unlLines}</svg>
          ${trueCoords.map((pt, idx) => `
            <div style="position:absolute;left:${(pt[0] * 100).toFixed(1)}%;top:${(pt[1] * 100).toFixed(1)}%;transform:translate(-50%,-50%);width:22px;height:22px;border-radius:50%;background:${elemClr};border:2px solid #ffffff;color:#090d16;font-size:0.60rem;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 0 12px ${elemClr};z-index:4;">${idx + 1}</div>
          `).join("")}
        `;
      } else {
        const nodeById = {};
        _scSession.skyNodes.forEach(n => { nodeById[n.id] = n; });
        const tracedLines = _scSession.selectedIds.map((nid, idx) => {
          if (idx === 0) return "";
          const a = nodeById[_scSession.selectedIds[idx - 1]];
          const b = nodeById[nid];
          if (!a || !b) return "";
          return `<line x1="${(a.x * 100).toFixed(1)}%" y1="${(a.y * 100).toFixed(1)}%" x2="${(b.x * 100).toFixed(1)}%" y2="${(b.y * 100).toFixed(1)}%" stroke="${elemClr}" stroke-width="2.4" stroke-linecap="round" />`;
        }).join("");
        const dustSvg = AMBIENT_DUST.map(d => `<circle cx="${d.x}%" cy="${d.y}%" r="${d.r}" fill="#e2e8f0" opacity="${d.op}" />`).join("");

        // Rotated True-North marker on the brass telescope bezel so players can mentally rotate their parchment!
        const northPt = rotatePointAroundCenter([0.50, 0.045], _scSession.rotationDeg);

        skyInnerHtml = `
          <!-- Brass Astrolabe Reticle Rings -->
          <div style="position:absolute;inset:6%;border-radius:50%;border:1px dashed rgba(253,224,71,0.22);pointer-events:none;"></div>
          <div style="position:absolute;inset:25%;border-radius:50%;border:1px dotted rgba(148,163,184,0.18);pointer-events:none;"></div>
          <div style="position:absolute;left:${(northPt[0] * 100).toFixed(1)}%;top:${(northPt[1] * 100).toFixed(1)}%;transform:translate(-50%,-50%);padding:1px 6px;border-radius:999px;background:rgba(120,53,15,0.92);border:1px solid #fde047;color:#fef08a;font-size:0.54rem;font-weight:900;z-index:6;pointer-events:none;box-shadow:0 0 8px rgba(253,224,71,0.45);">✦N</div>
          <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">${dustSvg}${tracedLines}</svg>
          ${_scSession.skyNodes.map(n => {
            const selOrder = _scSession.selectedIds.indexOf(n.id);
            const isPicked = selOrder >= 0;
            const sz = isPicked ? 24 : 18;
            return `
              <button type="button" data-sky-id="${n.id}" style="position:absolute;left:${(n.x * 100).toFixed(1)}%;top:${(n.y * 100).toFixed(1)}%;transform:translate(-50%,-50%);width:${sz}px;height:${sz}px;border-radius:50%;padding:0;border:${isPicked ? "2px solid #ffffff" : "1.5px solid rgba(226,232,240,0.72)"};background:${isPicked ? elemClr : "radial-gradient(circle,#f8fafc 0%,#94a3b8 65%,rgba(15,23,42,0.85) 100%)"};color:${isPicked ? "#090d16" : "transparent"};font-size:0.58rem;font-weight:900;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:${isPicked ? `0 0 12px ${elemClr}` : "0 0 6px rgba(248,250,252,0.45)"};z-index:${isPicked ? 5 : 3};-webkit-tap-highlight-color:transparent;">
                ${isPicked ? (selOrder + 1) : "•"}
              </button>
            `;
          }).join("")}
        `;
      }

      const chargesVal = sm ? sm.lensCharges : 3;
      const chargesPips = "🔭".repeat(chargesVal) + "⚫".repeat(Math.max(0, 3 - chargesVal));

      body.innerHTML = `
        <!-- 10-Summon Selector Strip -->
        <div style="display:flex;gap:4px;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch;">
          ${catalog.map((s, idx) => {
            const sUnl = isSummonUnlocked(s.summon_id, sd);
            const sPieces = getManuscriptPieceCount(s.summon_id, sd);
            const isCur = idx === _activeStarchartIdx;
            const c = ELEMENT_COLORS[s.element] || "#fde047";
            const badge = sUnl ? "★" : `${sPieces}/4`;
            return `<button type="button" class="hud-chip-btn" data-sc-pick="${idx}" style="flex-shrink:0;padding:4px 8px;font-size:0.60rem;border-color:${isCur ? "#fde047" : (sUnl ? "#4ade80" : (sPieces >= 4 ? c : "#334155"))};background:${isCur ? "rgba(120,53,15,0.82)" : "rgba(15,23,42,0.92)"};color:${sUnl ? "#bbf7d0" : (sPieces > 0 ? "#fef08a" : "#cbd5e1")};">${badge} ${idx + 1}. ${s.element}</button>`;
          }).join("")}
        </div>

        ${window.ENABLE_DEBUG_MENU !== false ? `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:5px;background:rgba(30,27,75,0.55);border:1px dashed rgba(253,224,71,0.45);border-radius:8px;padding:4px 7px;">
            <span style="font-size:0.56rem;font-weight:800;color:#fde047;">🛠️ DEBUG POOL (${sm.activePool.length}/3 Active):</span>
            <div style="display:flex;gap:4px;">
              <button type="button" id="btn-sc-dbg-drop1" class="hud-chip-btn" style="padding:2px 6px;font-size:0.55rem;border-color:#fde047;color:#fef08a;">+1 BOSS SCRAP</button>
              <button type="button" id="btn-sc-dbg-all40" class="hud-chip-btn" style="padding:2px 6px;font-size:0.55rem;border-color:#4ade80;color:#bbf7d0;">ALL 40 SCRAPS</button>
            </div>
          </div>
        ` : ""}

        <!-- Torn 4-Piece Manuscript Reference Card -->
        <div style="background:rgba(15,23,42,0.92);border:1px solid ${ownedPieces >= 4 || unlocked ? "#d97706" : "#334155"};border-radius:10px;padding:7px 9px;display:flex;gap:9px;align-items:center;">
          <div id="sc-manuscript-thumb-wrap" style="cursor:pointer;" title="Tap to zoom Manuscript">
            ${renderTornManuscriptSvgAndQuads(row, piecesArr, unlocked, _scSession.zoomManuscript ? 196 : 96, renderChart)}
          </div>
          <div style="min-width:0;flex:1;display:flex;flex-direction:column;gap:3px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
              <span style="font-size:0.72rem;font-weight:900;color:#fde047;">📜 ${row.element.toUpperCase()} MANUSCRIPT (${unlocked ? "UNSEALED" : `${ownedPieces}/4`})</span>
              <button type="button" id="btn-sc-zoom-ms" class="hud-chip-btn" style="padding:2px 6px;font-size:0.54rem;">${_scSession.zoomManuscript ? "🔍 SHRINK" : "🔍 ENLARGE"}</button>
            </div>
            <div style="font-size:0.61rem;color:#cbd5e1;line-height:1.28;">
              ${unlocked
                ? `Constellation etching restored! ${row.summon_name} answers your call.`
                : (ownedPieces >= 4
                    ? `All 4 scraps restored &amp; ghost outline revealed! Match <strong>✦N</strong> to the rotated telescope below and trace <strong>1 → ${reqCount}</strong>.`
                    : `Realm Bosses drop torn scraps (${inActiveShoe ? `<span style="color:#4ade80;font-weight:800;">In Active 3-Chart Pool!</span>` : `Queued in Reserve Tier ${row.board_gate}`}). You may still attempt the ${reqCount}-star alignment early!`)}
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:1px;">
              ${QUADRANT_SHORT.map((ql, qi) => `<span style="font-size:0.54rem;font-weight:900;padding:1px 5px;border-radius:4px;border:1px solid ${piecesArr[qi] || unlocked ? "#f59e0b" : "#334155"};background:${piecesArr[qi] || unlocked ? "rgba(120,53,15,0.65)" : "rgba(2,6,23,0.7)"};color:${piecesArr[qi] || unlocked ? "#fef3c7" : "#64748b"};">${piecesArr[qi] || unlocked ? "✓" : "✕"} ${ql}</span>`).join("")}
            </div>
          </div>
        </div>

        <!-- Telescope Status Strip -->
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.66rem;font-weight:800;color:#cbd5e1;">
          <span style="color:${elemClr};">${unlocked ? `✅ ${row.summon_name.toUpperCase()}` : `TELESCOPE BEARING: ${_scSession.rotationDeg}° (WATCH ✦N)`}</span>
          <span>${unlocked ? `${reqCount} Stars Aligned` : `Lens: ${chargesPips} • ${_scSession.selectedIds.length}/${reqCount}`}</span>
        </div>

        <!-- Circular Brass Telescope Sky Box (28 Identical Stars, Rotated) -->
        <div style="display:flex;justify-content:center;">
          <div id="starchart-sky-box" style="position:relative;width:268px;height:268px;border-radius:50%;overflow:hidden;border:3px solid ${unlocked ? "#fde047" : "#b45309"};background:radial-gradient(circle at 50% 45%,#1e1b4b 0%,#090d16 70%,#020617 100%);box-shadow:inset 0 0 32px rgba(0,0,0,0.92), 0 0 18px rgba(168,85,247,0.26);">
            ${skyInnerHtml}
          </div>
        </div>

        ${_scSession.lastFeedback ? `
          <div style="text-align:center;font-size:0.66rem;font-weight:800;padding:5px 9px;border-radius:8px;border:1px solid ${_scSession.lastFeedbackKind === "win" ? "#4ade80" : (_scSession.lastFeedbackKind === "warn" ? "#f87171" : "#38bdf8")};background:${_scSession.lastFeedbackKind === "win" ? "rgba(20,83,45,0.48)" : (_scSession.lastFeedbackKind === "warn" ? "rgba(127,29,29,0.45)" : "rgba(15,23,42,0.9)")};color:#f8fafc;">
            ${_scSession.lastFeedback}
          </div>
        ` : ""}

        <!-- Blind-Submit / Undo / Recalibrate Action Row -->
        ${!unlocked ? (
          chargesVal <= 0 ? `
            <button type="button" id="btn-sc-recalibrate" class="title-btn gold" style="min-height:40px;font-size:0.76rem;">
              🔭 RECALIBRATE TELESCOPE LENS (◆ ${RECALIBRATE_RUBY_COST} RUBIES → 3 CHARGES)
            </button>
          ` : `
            <div style="display:flex;gap:6px;align-items:center;">
              <button type="button" id="btn-sc-undo" class="hud-chip-btn" style="padding:8px 10px;font-size:0.66rem;" ${_scSession.selectedIds.length === 0 ? "disabled" : ""}>↩ UNDO</button>
              <button type="button" id="btn-sc-clear" class="hud-chip-btn" style="padding:8px 10px;font-size:0.66rem;" ${_scSession.selectedIds.length === 0 ? "disabled" : ""}>🧹 CLEAR</button>
              <button type="button" id="btn-sc-submit" class="title-btn gold" style="flex:1;min-height:38px;padding:6px 10px;font-size:0.73rem;" ${_scSession.selectedIds.length !== reqCount ? "disabled" : ""}>
                🔮 SUBMIT (${_scSession.selectedIds.length}/${reqCount})
              </button>
            </div>
          `
        ) : ""}

        <!-- Summon Stone Info & Equip Card -->
        <div style="background:rgba(15,23,42,0.88);border:1px solid #334155;border-radius:10px;padding:8px 10px;display:flex;gap:10px;align-items:center;">
          <img src="${stoneCands[0] || ""}" alt="${row.stone_name}" style="width:48px;height:48px;border-radius:10px;object-fit:contain;background:#020617;border:1.5px solid ${unlocked ? "#fde047" : "#475569"};padding:3px;flex-shrink:0;${unlocked ? "" : "filter:brightness(0.12);"}" onerror="this.style.display='none';" />
          <div style="min-width:0;flex:1;">
            <div style="font-size:0.82rem;font-weight:900;color:#fde047;">${unlocked ? row.summon_name : `Sealed Stone: ${row.stone_name}`}</div>
            <div style="font-size:0.65rem;color:#7dd3fc;font-weight:800;margin-top:1px;">${unlocked ? `${row.stone_name} • ${row.call_name} (${row.mp_cost} MP)` : `Align all ${reqCount} stars in exact sequence (1 → ${reqCount}) &amp; press Submit to unseal!`}</div>
            ${unlocked ? `<div style="font-size:0.63rem;color:#cbd5e1;margin-top:2px;">Passive: ${row.passive_summary}</div>` : ""}
          </div>
        </div>

        ${unlocked ? `
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" id="btn-sc-preview-cutin" class="hud-chip-btn" style="flex:1;border-color:#c084fc;color:#f3e8ff;padding:8px;font-size:0.68rem;">▶ PREVIEW CUT-IN</button>
            <button type="button" id="btn-sc-quick-equip" class="title-btn gold" style="flex:1.3;min-height:36px;padding:6px 10px;font-size:0.73rem;">
              ${wearer && wearer.hero ? `✓ ON ${wearer.hero.name.toUpperCase()}` : "⚡ EQUIP STONE"}
            </button>
          </div>
        ` : ""}
      `;

      // Bindings
      body.querySelectorAll("[data-sc-pick]").forEach(b => {
        b.onclick = () => {
          _activeStarchartIdx = Number(b.dataset.scPick || 0);
          const nextRow = catalog[_activeStarchartIdx] || catalog[0];
          buildRotatedDenseSky(nextRow, _activeStarchartIdx);
          _scSession.lastFeedback = "";
          renderChart();
        };
      });

      const toggleZoom = () => {
        _scSession.zoomManuscript = !_scSession.zoomManuscript;
        renderChart();
      };
      const zoomBtn = body.querySelector("#btn-sc-zoom-ms");
      if (zoomBtn) zoomBtn.onclick = toggleZoom;
      const thumbWrap = body.querySelector("#sc-manuscript-thumb-wrap");
      if (thumbWrap) thumbWrap.onclick = toggleZoom;

      const dbg1 = body.querySelector("#btn-sc-dbg-drop1");
      if (dbg1) {
        dbg1.onclick = () => {
          const drop = rollBossManuscriptDrop(sd);
          if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
          if (!drop) {
            if (typeof window.showToast === "function") window.showToast("📜 All 40 Torn Scraps already owned!");
          } else {
            const dIdx = catalog.findIndex(s => s.summon_id === drop.summonId);
            if (dIdx >= 0) _activeStarchartIdx = dIdx;
            if (typeof window.showToast === "function") {
              window.showToast(`📜 Dropped ${drop.element} (${QUADRANT_SHORT[drop.quadIdx]} • ${drop.ownedCount}/4)${drop.completedManuscript ? " ★ RESTORED!" : ""}`);
            }
          }
          renderChart();
        };
      }

      const dbgAll = body.querySelector("#btn-sc-dbg-all40");
      if (dbgAll) {
        dbgAll.onclick = () => {
          debugGrantAllManuscriptPieces();
          if (typeof window.showToast === "function") window.showToast("📜 Restored all 40 Torn Scraps (10/10 Manuscripts)!");
          renderChart();
        };
      }

      body.querySelectorAll("[data-sky-id]").forEach(b => {
        b.onclick = () => {
          if (unlocked || (sm && sm.lensCharges <= 0)) return;
          const nid = Number(b.dataset.skyId);
          const existingPos = _scSession.selectedIds.indexOf(nid);
          if (existingPos === _scSession.selectedIds.length - 1 && existingPos >= 0) {
            // Tapping the most recently placed star undoes it conveniently
            _scSession.selectedIds.pop();
            playStarChime(0, "undo");
            renderChart();
            return;
          }
          if (existingPos >= 0) return; // already in chain
          if (_scSession.selectedIds.length >= reqCount) {
            if (typeof window.showToast === "function") window.showToast(`🔮 ${reqCount}/${reqCount} stars plotted — tap SUBMIT or UNDO!`);
            return;
          }
          _scSession.selectedIds.push(nid);
          playStarChime(_scSession.selectedIds.length - 1, "note");
          renderChart();
        };
      });

      const undoBtn = body.querySelector("#btn-sc-undo");
      if (undoBtn) {
        undoBtn.onclick = () => {
          if (_scSession.selectedIds.length > 0) {
            _scSession.selectedIds.pop();
            playStarChime(0, "undo");
            renderChart();
          }
        };
      }

      const clearBtn = body.querySelector("#btn-sc-clear");
      if (clearBtn) {
        clearBtn.onclick = () => {
          _scSession.selectedIds = [];
          playStarChime(0, "undo");
          renderChart();
        };
      }

      const recalBtn = body.querySelector("#btn-sc-recalibrate");
      if (recalBtn) {
        recalBtn.onclick = () => {
          if (Number(sd.rubies || 0) < RECALIBRATE_RUBY_COST) {
            if (typeof window.showToast === "function") window.showToast(`⚠️ Need ◆ ${RECALIBRATE_RUBY_COST} Rubies to recalibrate Orin's lens!`);
            return;
          }
          sd.rubies = Math.max(0, Number(sd.rubies || 0) - RECALIBRATE_RUBY_COST);
          sm.lensCharges = 3;
          buildRotatedDenseSky(row, _activeStarchartIdx, _scSession.rotationDeg);
          _scSession.lastFeedback = "🔭 Lens recalibrated with 3 fresh charges and a new sky bearing!";
          _scSession.lastFeedbackKind = "info";
          if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
          if (typeof window.updateBoardHud === "function") window.updateBoardHud();
          renderChart();
        };
      }

      const submitBtn = body.querySelector("#btn-sc-submit");
      if (submitBtn) {
        submitBtn.onclick = () => {
          if (_scSession.selectedIds.length !== reqCount) return;
          const nodeById = {};
          _scSession.skyNodes.forEach(n => { nodeById[n.id] = n; });

          let exactMatches = 0;
          let rightStarWrongSlot = 0;
          _scSession.selectedIds.forEach((nid, stepIdx) => {
            const node = nodeById[nid];
            if (!node || node.trueIdx < 0) return;
            if (node.trueIdx === stepIdx) exactMatches++;
            else rightStarWrongSlot++;
          });

          if (exactMatches === reqCount) {
            playStarChime(reqCount, "complete");
            unlockSummon(row.summon_id, sd);
            const eqRes = autoEquipStoneIfSlotOpen(row.stone_id, null, sd);
            if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
            if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
            if (typeof window.updateBoardHud === "function") window.updateBoardHud();
            const eqMsg = eqRes && eqRes.equipped ? ` (Auto-equipped on ${eqRes.heroName}!)` : " (Ready in Armory & Bag!)";
            _scSession.lastFeedback = `🌟 Constellation Unsealed! ${row.summon_name} — ${row.stone_name}${eqMsg}`;
            _scSession.lastFeedbackKind = "win";
            if (typeof window.showToast === "function") {
              window.showToast(`🌟 Unsealed ${row.summon_name}${eqMsg}`);
            }
            renderChart();
          } else {
            playStarChime(0, "miss");
            sm.lensCharges = Math.max(0, Number(sm.lensCharges || 3) - 1);
            if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
            const prevDeg = _scSession.rotationDeg;
            buildRotatedDenseSky(row, _activeStarchartIdx, prevDeg);
            const nearNote = rightStarWrongSlot > 0 ? ` (${rightStarWrongSlot} true star${rightStarWrongSlot === 1 ? "" : "s"} out of order)` : "";
            _scSession.lastFeedback = `☄️ Rift static! ${exactMatches} of ${reqCount} stars resonated in true sequence${nearNote}. Sky rotated to ${_scSession.rotationDeg}°!`;
            _scSession.lastFeedbackKind = "warn";
            renderChart();
          }
        };
      }

      const prevBtn = body.querySelector("#btn-sc-preview-cutin");
      if (prevBtn) {
        prevBtn.onclick = () => playSummonCutin(row, { forcePlay: true, isPreview: true });
      }
      const eqBtn = body.querySelector("#btn-sc-quick-equip");
      if (eqBtn) {
        eqBtn.onclick = () => {
          if (typeof window.equipUnlockedItem === "function") {
            const res = window.equipUnlockedItem(row.stone_id);
            if (res && res.label && typeof window.showToast === "function") window.showToast(`🔮 ${res.label}`);
            renderChart();
          }
        };
      }
    };

    renderChart();
    modal.style.display = "flex";
  }

  function debugUnlockAllSummons() {
    const sd = getSave();
    if (!sd) return 0;
    const cat = getCatalog();
    cat.forEach(row => unlockSummon(row.summon_id, sd));
    cat.forEach(row => autoEquipStoneIfSlotOpen(row.stone_id, null, sd));
    if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();
    return cat.length;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(injectManuscriptDebugButtons, 400));
  } else {
    setTimeout(injectManuscriptDebugButtons, 400);
  }

  window.SummonSystem = {
    FALLBACK_SUMMONS,
    CONSTELLATION_PATTERNS,
    getCatalog,
    findSummon,
    isSummonUnlocked,
    unlockSummon,
    findStoneWearer,
    getHeroSummon,
    autoEquipStoneIfSlotOpen,
    getStoneIconCandidates,
    getPortraitCandidates,
    getVideoCandidates,
    playSummonCutin,
    openStarchartModal,
    ensureStarManuscriptState,
    getManuscriptPieceCount,
    getTotalManuscriptPiecesStats,
    rollBossManuscriptDrop,
    debugGrantAllManuscriptPieces,
    debugUnlockAllSummons
  };
})();
