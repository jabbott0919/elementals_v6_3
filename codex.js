// codex.js — Elementals v7.7.51 "The Astral Cloud & The Aetherguard Encyclopedia (+ Board Tile Legend & Collectible Inspector Popups)"
// Rulebook Guide (with Full Cover & Spoiler-Free Forge) + 10-Volume Paginated Collector's Tomes:
// Every Volume flows like a real book: Front Cover -> Dedicated Chapter Pages -> Back Cover -> Next Volume's Front Cover!
(function () {
  let currentPage = 0;
  let isFlipping = false;
  let touchStartX = null;
  let activeShelf = "codex"; // "codex" | "bestiary" | "binder" | "weapons" | "armor" | "relics" | "recipes" | "cosmetics" | "denizens"
  let volumePageIdx = 0;     // 0 = Front Cover, 1..N = Chapter Pages, N+1 = Back Cover
  let flippedRecipes = new Set();
  let _inspectRegistry = {};
  let _inspectSeq = 0;

  const ARMOR_SET_FALLBACK = {"gen|t1": {"set_name": "Traveler Set", "b2": "+6% INT & +3% SPD", "b4": "+10% Water/Wind DMG & +7% Crit Chance", "b6": "+18% Crit DMG; first skill each combat costs 0 MP", "b9": "Windwalker Opener: Turn 1 grants +25% SPD & +15% EVA for 2 rounds; basic attacks strike twice at 50% DMG"}, "traveler set": {"set_name": "Traveler Set", "b2": "+6% INT & +3% SPD", "b4": "+10% Water/Wind DMG & +7% Crit Chance", "b6": "+18% Crit DMG; first skill each combat costs 0 MP", "b9": "Windwalker Opener: Turn 1 grants +25% SPD & +15% EVA for 2 rounds; basic attacks strike twice at 50% DMG"}, "gen|t2": {"set_name": "Scout Set", "b2": "+7% EVA & +8% ACC", "b4": "Skills refund +10% Max MP on Crit & +12% Water/Wind DMG", "b6": "Crits apply [Freeze] (2 rounds) & grant +11% Limit Gauge", "b9": "Rime Volley: Crits have a 35% chance to inflict [Blind] (2 rounds) and refund 15% Max MP"}, "scout set": {"set_name": "Scout Set", "b2": "+7% EVA & +8% ACC", "b4": "Skills refund +10% Max MP on Crit & +12% Water/Wind DMG", "b6": "Crits apply [Freeze] (2 rounds) & grant +11% Limit Gauge", "b9": "Rime Volley: Crits have a 35% chance to inflict [Blind] (2 rounds) and refund 15% Max MP"}, "gen|t3": {"set_name": "Mistweave Set", "b2": "+16% DMG vs Frozen/Blinded targets", "b4": "Attacks & skills have a 21% chance to inflict [Freeze] (1 round)", "b6": "Freezes last +1 round; Shatter hits deal +24% bonus Water/Wind DMG", "b9": "Mistshroud Shatter: Hitting a Frozen target deals +25% bonus Water DMG and grants +10% EVA (2 rounds)"}, "mistweave set": {"set_name": "Mistweave Set", "b2": "+16% DMG vs Frozen/Blinded targets", "b4": "Attacks & skills have a 21% chance to inflict [Freeze] (1 round)", "b6": "Freezes last +1 round; Shatter hits deal +24% bonus Water/Wind DMG", "b9": "Mistshroud Shatter: Hitting a Frozen target deals +25% bonus Water DMG and grants +10% EVA (2 rounds)"}, "gen|t4": {"set_name": "Rimeguard Set", "b2": "+9% INT & +5% SPD", "b4": "+16% Water/Wind DMG & +10% Crit Chance", "b6": "+24% Crit DMG; first skill each combat costs 0 MP", "b9": "Windwalker Opener: Turn 1 grants +25% SPD & +15% EVA for 2 rounds; basic attacks strike twice at 50% DMG"}, "rimeguard set": {"set_name": "Rimeguard Set", "b2": "+9% INT & +5% SPD", "b4": "+16% Water/Wind DMG & +10% Crit Chance", "b6": "+24% Crit DMG; first skill each combat costs 0 MP", "b9": "Windwalker Opener: Turn 1 grants +25% SPD & +15% EVA for 2 rounds; basic attacks strike twice at 50% DMG"}, "gen|t5": {"set_name": "Adept Frost Set", "b2": "+10% EVA & +11% ACC", "b4": "Skills refund +13% Max MP on Crit & +15% Water/Wind DMG", "b6": "Crits apply [Freeze] (2 rounds) & grant +12% Limit Gauge", "b9": "Glacial Reset: Exploiting a Water/Wind weakness reduces all skill cooldowns by 1 turn (once per 2 turns)"}, "adept frost set": {"set_name": "Adept Frost Set", "b2": "+10% EVA & +11% ACC", "b4": "Skills refund +13% Max MP on Crit & +15% Water/Wind DMG", "b6": "Crits apply [Freeze] (2 rounds) & grant +12% Limit Gauge", "b9": "Glacial Reset: Exploiting a Water/Wind weakness reduces all skill cooldowns by 1 turn (once per 2 turns)"}, "gen|t6": {"set_name": "Runed Wind Set", "b2": "+22% DMG vs Frozen/Blinded targets", "b4": "Attacks & skills have a 27% chance to inflict [Freeze] (1 round)", "b6": "Freezes last +1 round; Shatter hits deal +30% bonus Water/Wind DMG", "b9": "Runed Gale Shatter: Hitting a Frozen target triggers a bonus strike for 34% Water/Wind DMG"}, "runed wind set": {"set_name": "Runed Wind Set", "b2": "+22% DMG vs Frozen/Blinded targets", "b4": "Attacks & skills have a 27% chance to inflict [Freeze] (1 round)", "b6": "Freezes last +1 round; Shatter hits deal +30% bonus Water/Wind DMG", "b9": "Runed Gale Shatter: Hitting a Frozen target triggers a bonus strike for 34% Water/Wind DMG"}, "gen|t7": {"set_name": "Vanguard Glacier Set", "b2": "+12% INT & +6% SPD", "b4": "+22% Water/Wind DMG & +13% Crit Chance", "b6": "+30% Crit DMG; first skill each combat costs 0 MP", "b9": "Cyclone Tempo: Start battle with +25% Action Meter; gain +6% INT & SPD per turn (max 5 stacks)"}, "vanguard glacier set": {"set_name": "Vanguard Glacier Set", "b2": "+12% INT & +6% SPD", "b4": "+22% Water/Wind DMG & +13% Crit Chance", "b6": "+30% Crit DMG; first skill each combat costs 0 MP", "b9": "Cyclone Tempo: Start battle with +25% Action Meter; gain +6% INT & SPD per turn (max 5 stacks)"}, "gen|t8": {"set_name": "Arcane Cyclone Set", "b2": "+13% EVA & +14% ACC", "b4": "Skills refund +16% Max MP on Crit & +18% Water/Wind DMG", "b6": "Crits apply [Freeze] (2 rounds) & grant +14% Limit Gauge", "b9": "Glacial Reset: Exploiting a Water/Wind weakness reduces all skill cooldowns by 1 turn (once per 2 turns)"}, "arcane cyclone set": {"set_name": "Arcane Cyclone Set", "b2": "+13% EVA & +14% ACC", "b4": "Skills refund +16% Max MP on Crit & +18% Water/Wind DMG", "b6": "Crits apply [Freeze] (2 rounds) & grant +14% Limit Gauge", "b9": "Glacial Reset: Exploiting a Water/Wind weakness reduces all skill cooldowns by 1 turn (once per 2 turns)"}, "gen|t9": {"set_name": "Sovereign Blizzard Set", "b2": "+14% EVA & +12% ACC", "b4": "Crits inflict [Blind] (2 rounds) & +24% Water/Wind DMG", "b6": "Party gains +12% EVA; dodging an attack restores 10% MP & +8% Limit Gauge", "b9": "Sovereign Whiteout: Grant all allies +20% EVA; every enemy miss or dodged projectile fires an automatic 35% Water/Wind ice-shard counter and builds +6% Limit Gauge"}, "sovereign blizzard set": {"set_name": "Sovereign Blizzard Set", "b2": "+14% EVA & +12% ACC", "b4": "Crits inflict [Blind] (2 rounds) & +24% Water/Wind DMG", "b6": "Party gains +12% EVA; dodging an attack restores 10% MP & +8% Limit Gauge", "b9": "Sovereign Whiteout: Grant all allies +20% EVA; every enemy miss or dodged projectile fires an automatic 35% Water/Wind ice-shard counter and builds +6% Limit Gauge"}, "gen|t10": {"set_name": "Astral Skywind Set", "b2": "+15% INT & +10% SPD", "b4": "+28% Water/Wind DMG; Water skills cleanse [Burn]/[Irradiate] on self and 1 ally", "b6": "+34% Crit DMG; cleansing or applying [Freeze] reduces active cooldowns by 1 turn", "b9": "Astral Thermal-Zero: Water/Wind Crits extinguish all enemy Fire buffs, cleanse party [Burn] DoTs into +12% Max HP Regen, and grant +20% Action Meter"}, "astral skywind set": {"set_name": "Astral Skywind Set", "b2": "+15% INT & +10% SPD", "b4": "+28% Water/Wind DMG; Water skills cleanse [Burn]/[Irradiate] on self and 1 ally", "b6": "+34% Crit DMG; cleansing or applying [Freeze] reduces active cooldowns by 1 turn", "b9": "Astral Thermal-Zero: Water/Wind Crits extinguish all enemy Fire buffs, cleanse party [Burn] DoTs into +12% Max HP Regen, and grant +20% Action Meter"}, "gen|t11": {"set_name": "Celestial Aurora Set", "b2": "Start battle with +15% EVA & a 15% Max HP Frost Veil Shield", "b4": "+28% Water/Wind DMG; [Freeze] or [Chill] reduces boss outgoing DMG by 12%", "b6": "Crits refresh a 16% Max HP Frost Veil on Gen and the lowest-HP ally", "b9": "Celestial Aurora Veil: While any ally is shielded, party takes -18% AoE/Ultimate DMG; once per battle, negate 50% of a lethal boss nuke and apply [Freeze]/[Chill]"}, "celestial aurora set": {"set_name": "Celestial Aurora Set", "b2": "Start battle with +15% EVA & a 15% Max HP Frost Veil Shield", "b4": "+28% Water/Wind DMG; [Freeze] or [Chill] reduces boss outgoing DMG by 12%", "b6": "Crits refresh a 16% Max HP Frost Veil on Gen and the lowest-HP ally", "b9": "Celestial Aurora Veil: While any ally is shielded, party takes -18% AoE/Ultimate DMG; once per battle, negate 50% of a lethal boss nuke and apply [Freeze]/[Chill]"}, "gen|t12": {"set_name": "Primordial Gale Set", "b2": "+32% DMG vs Frozen/Debuffed targets", "b4": "Water/Wind attacks ignore 20% M.DEF/P.DEF; Nat 18-20 rolls count as Super-Crits", "b6": "+40% Crit DMG; Super-Crits feed +12% Limit Gauge to the entire party", "b9": "Primordial Tempest Loop: Casting Gen's Limit Break grants an immediate free bonus turn, shreds 30% enemy DEF/M.DEF for 3 rounds, and refunds +25% Limit Gauge"}, "primordial gale set": {"set_name": "Primordial Gale Set", "b2": "+32% DMG vs Frozen/Debuffed targets", "b4": "Water/Wind attacks ignore 20% M.DEF/P.DEF; Nat 18-20 rolls count as Super-Crits", "b6": "+40% Crit DMG; Super-Crits feed +12% Limit Gauge to the entire party", "b9": "Primordial Tempest Loop: Casting Gen's Limit Break grants an immediate free bonus turn, shreds 30% enemy DEF/M.DEF for 3 rounds, and refunds +25% Limit Gauge"}, "gen|t13": {"set_name": "Seraphic North-Wind Set", "b2": "+18% INT & +12% SPD", "b4": "+32% Water/Wind DMG & +25% potency to weapon's MASTERED ability", "b6": "+45% Crit DMG; Crits apply [Freeze] & [Blind] (2 rounds) and restore 15% Action Meter", "b9": "Seraphic North-Wind Apex: Gain +6% INT/SPD/EVA/Crit DMG per turn (max 6 stacks); Frozen or Blinded foes take +35% DMG, shatter on Crit, and survive lethal once at 1 HP"}, "seraphic north-wind set": {"set_name": "Seraphic North-Wind Set", "b2": "+18% INT & +12% SPD", "b4": "+32% Water/Wind DMG & +25% potency to weapon's MASTERED ability", "b6": "+45% Crit DMG; Crits apply [Freeze] & [Blind] (2 rounds) and restore 15% Action Meter", "b9": "Seraphic North-Wind Apex: Gain +6% INT/SPD/EVA/Crit DMG per turn (max 6 stacks); Frozen or Blinded foes take +35% DMG, shatter on Crit, and survive lethal once at 1 HP"}, "mal|t1": {"set_name": "Squire Set", "b2": "+6% STR & +4% Crit Chance", "b4": "+10% Fire/Holy DMG & +7% P.DEF", "b6": "+18% Crit DMG; ignore 11% enemy P.DEF", "b9": "Sunlit Vanguard: Turn 1 attack is a guaranteed Crit dealing +25% Fire/Holy DMG"}, "squire set": {"set_name": "Squire Set", "b2": "+6% STR & +4% Crit Chance", "b4": "+10% Fire/Holy DMG & +7% P.DEF", "b6": "+18% Crit DMG; ignore 11% enemy P.DEF", "b9": "Sunlit Vanguard: Turn 1 attack is a guaranteed Crit dealing +25% Fire/Holy DMG"}, "mal|t2": {"set_name": "Iron-Forged Set", "b2": "Start battle with +14% Limit Gauge & +6% P.DEF", "b4": "Taking a hit grants +4% Limit Gauge; +12% Fire/Holy DMG", "b6": "Crits restore 10% Max HP & apply [Irradiate] (3 rounds)", "b9": "Iron-Forged Grit: Below 50% HP, gain +20% STR & +15% Lifesteal on Fire/Holy skills"}, "iron-forged set": {"set_name": "Iron-Forged Set", "b2": "Start battle with +14% Limit Gauge & +6% P.DEF", "b4": "Taking a hit grants +4% Limit Gauge; +12% Fire/Holy DMG", "b6": "Crits restore 10% Max HP & apply [Irradiate] (3 rounds)", "b9": "Iron-Forged Grit: Below 50% HP, gain +20% STR & +15% Lifesteal on Fire/Holy skills"}, "mal|t3": {"set_name": "Cinderplate Set", "b2": "+18% Irradiate DoT Potency & +11% DMG vs Irradiated", "b4": "Crits (and Nat 1/20) apply [Irradiate] (3 rounds); +10% Fire/Holy DMG", "b6": "Solar Flare: Hitting an Irradiated target triggers an instant burn tick for 21% DMG", "b9": "Cinderplate Detonation: Irradiate stacks up to 2 times; Crits trigger both ticks at 50% power"}, "cinderplate set": {"set_name": "Cinderplate Set", "b2": "+18% Irradiate DoT Potency & +11% DMG vs Irradiated", "b4": "Crits (and Nat 1/20) apply [Irradiate] (3 rounds); +10% Fire/Holy DMG", "b6": "Solar Flare: Hitting an Irradiated target triggers an instant burn tick for 21% DMG", "b9": "Cinderplate Detonation: Irradiate stacks up to 2 times; Crits trigger both ticks at 50% power"}, "mal|t4": {"set_name": "Sunlit Set", "b2": "+9% STR & +6% Crit Chance", "b4": "+16% Fire/Holy DMG & +10% P.DEF", "b6": "+24% Crit DMG; ignore 14% enemy P.DEF", "b9": "Sunlit Vanguard: Turn 1 attack is a guaranteed Crit dealing +25% Fire/Holy DMG"}, "sunlit set": {"set_name": "Sunlit Set", "b2": "+9% STR & +6% Crit Chance", "b4": "+16% Fire/Holy DMG & +10% P.DEF", "b6": "+24% Crit DMG; ignore 14% enemy P.DEF", "b9": "Sunlit Vanguard: Turn 1 attack is a guaranteed Crit dealing +25% Fire/Holy DMG"}, "mal|t5": {"set_name": "Adept Pyre Set", "b2": "Start battle with +17% Limit Gauge & +7% P.DEF", "b4": "Taking a hit grants +5% Limit Gauge; +15% Fire/Holy DMG", "b6": "Crits restore 13% Max HP & apply [Irradiate] (3 rounds)", "b9": "Halo Undying: Once per battle, survive lethal damage at 1 HP and heal 25% Max HP"}, "adept pyre set": {"set_name": "Adept Pyre Set", "b2": "Start battle with +17% Limit Gauge & +7% P.DEF", "b4": "Taking a hit grants +5% Limit Gauge; +15% Fire/Holy DMG", "b6": "Crits restore 13% Max HP & apply [Irradiate] (3 rounds)", "b9": "Halo Undying: Once per battle, survive lethal damage at 1 HP and heal 25% Max HP"}, "mal|t6": {"set_name": "Runed Sanctum Set", "b2": "+24% Irradiate DoT Potency & +14% DMG vs Irradiated", "b4": "Crits (and Nat 1/20) apply [Irradiate] (3 rounds); +10% Fire/Holy DMG", "b6": "Solar Flare: Hitting an Irradiated target triggers an instant burn tick for 27% DMG", "b9": "Sanctum Pyre: Irradiated targets have -15% P.DEF and take +32% Crit DMG"}, "runed sanctum set": {"set_name": "Runed Sanctum Set", "b2": "+24% Irradiate DoT Potency & +14% DMG vs Irradiated", "b4": "Crits (and Nat 1/20) apply [Irradiate] (3 rounds); +10% Fire/Holy DMG", "b6": "Solar Flare: Hitting an Irradiated target triggers an instant burn tick for 27% DMG", "b9": "Sanctum Pyre: Irradiated targets have -15% P.DEF and take +32% Crit DMG"}, "mal|t7": {"set_name": "Vanguard Brimstone Set", "b2": "+12% STR & +7% Crit Chance", "b4": "+22% Fire/Holy DMG & +13% P.DEF", "b6": "+30% Crit DMG; ignore 17% enemy P.DEF", "b9": "Brimstone Ramp: Gain +6% STR & Crit DMG per turn (max 5 stacks); ignore 15% P.DEF"}, "vanguard brimstone set": {"set_name": "Vanguard Brimstone Set", "b2": "+12% STR & +7% Crit Chance", "b4": "+22% Fire/Holy DMG & +13% P.DEF", "b6": "+30% Crit DMG; ignore 17% enemy P.DEF", "b9": "Brimstone Ramp: Gain +6% STR & Crit DMG per turn (max 5 stacks); ignore 15% P.DEF"}, "mal|t8": {"set_name": "Arcane Halo Set", "b2": "Start battle with +20% Limit Gauge & +9% P.DEF", "b4": "Taking a hit grants +6% Limit Gauge; +18% Fire/Holy DMG", "b6": "Crits restore 16% Max HP & apply [Irradiate] (3 rounds)", "b9": "Halo Undying: Once per battle, survive lethal damage at 1 HP and heal 25% Max HP"}, "arcane halo set": {"set_name": "Arcane Halo Set", "b2": "Start battle with +20% Limit Gauge & +9% P.DEF", "b4": "Taking a hit grants +6% Limit Gauge; +18% Fire/Holy DMG", "b6": "Crits restore 16% Max HP & apply [Irradiate] (3 rounds)", "b9": "Halo Undying: Once per battle, survive lethal damage at 1 HP and heal 25% Max HP"}, "mal|t9": {"set_name": "Sovereign Solar Set", "b2": "Start battle with +20% Limit Gauge & +10% P.DEF", "b4": "Each hit taken grants +5% Limit Gauge & +3% STR (stacks up to 8 times per round)", "b6": "+32% Fire/Holy DMG; Holy attacks never miss regardless of enemy EVA or [Blind]", "b9": "Sovereign Solar Retribution: Multi-hit barrages fuel Mal—each hit taken restores 4% Max HP, grants +7% Limit Gauge, and unleashes a 45% Holy Nova after 5+ hits"}, "sovereign solar set": {"set_name": "Sovereign Solar Set", "b2": "Start battle with +20% Limit Gauge & +10% P.DEF", "b4": "Each hit taken grants +5% Limit Gauge & +3% STR (stacks up to 8 times per round)", "b6": "+32% Fire/Holy DMG; Holy attacks never miss regardless of enemy EVA or [Blind]", "b9": "Sovereign Solar Retribution: Multi-hit barrages fuel Mal—each hit taken restores 4% Max HP, grants +7% Limit Gauge, and unleashes a 45% Holy Nova after 5+ hits"}, "mal|t10": {"set_name": "Astral Corona Set", "b2": "+16% STR & +25% Fire/Burn Resistance", "b4": "+28% Holy/Fire DMG; incoming Fire or [Burn] DMG heals Mal for 20% instead of ticking", "b6": "+36% Crit DMG; Holy skills deal +30% bonus DMG against Fire-aligned or Burning bosses", "b9": "Astral Corona Conversion: Reduce incoming Fire DMG to the party by 25%; absorb [Burn] effects on Mal into +8% STR stacks (max 5) and convert Fire skills to pure Holy Pierce"}, "astral corona set": {"set_name": "Astral Corona Set", "b2": "+16% STR & +25% Fire/Burn Resistance", "b4": "+28% Holy/Fire DMG; incoming Fire or [Burn] DMG heals Mal for 20% instead of ticking", "b6": "+36% Crit DMG; Holy skills deal +30% bonus DMG against Fire-aligned or Burning bosses", "b9": "Astral Corona Conversion: Reduce incoming Fire DMG to the party by 25%; absorb [Burn] effects on Mal into +8% STR stacks (max 5) and convert Fire skills to pure Holy Pierce"}, "mal|t11": {"set_name": "Celestial Phoenix Set", "b2": "+18% Max HP & +12% P.DEF", "b4": "+28% Fire/Holy DMG; gain a 20% Max HP Solar Ward whenever casting a Holy skill", "b6": "Crits heal the party for 10% of DMG dealt; overhealing converts into a 15% Max HP Shield", "b9": "Celestial Phoenix Rebirth: Once per battle, when a lethal nuke hits, Mal revives at 50% Max HP, grants allies a 20% Max HP Phoenix Shield, and gains +50% Limit Gauge"}, "celestial phoenix set": {"set_name": "Celestial Phoenix Set", "b2": "+18% Max HP & +12% P.DEF", "b4": "+28% Fire/Holy DMG; gain a 20% Max HP Solar Ward whenever casting a Holy skill", "b6": "Crits heal the party for 10% of DMG dealt; overhealing converts into a 15% Max HP Shield", "b9": "Celestial Phoenix Rebirth: Once per battle, when a lethal nuke hits, Mal revives at 50% Max HP, grants allies a 20% Max HP Phoenix Shield, and gains +50% Limit Gauge"}, "mal|t12": {"set_name": "Primordial Core-Forged Set", "b2": "+35% Irradiate Potency & ignore 15% enemy P.DEF", "b4": "Attacks shred 10% enemy P.DEF (stacks up to 3 times) & strip 1 enemy buff on Crit", "b6": "+42% Crit DMG; Crits against debuffed/shredded bosses grant +15% Limit Gauge", "b9": "Primordial Core-Breaker: Ignore 35% enemy P.DEF; casting Mal's Limit Break detonates all [Irradiate] stacks for 250% DMG and grants all other allies +25% Limit Gauge"}, "primordial core-forged set": {"set_name": "Primordial Core-Forged Set", "b2": "+35% Irradiate Potency & ignore 15% enemy P.DEF", "b4": "Attacks shred 10% enemy P.DEF (stacks up to 3 times) & strip 1 enemy buff on Crit", "b6": "+42% Crit DMG; Crits against debuffed/shredded bosses grant +15% Limit Gauge", "b9": "Primordial Core-Breaker: Ignore 35% enemy P.DEF; casting Mal's Limit Break detonates all [Irradiate] stacks for 250% DMG and grants all other allies +25% Limit Gauge"}, "mal|t13": {"set_name": "Seraphic Eternal-Flame Set", "b2": "+18% STR & +12% Crit Chance", "b4": "+32% Fire/Holy DMG & +25% potency to weapon's MASTERED ability", "b6": "+48% Crit DMG; Crits apply [Irradiate] (3 rounds), ignore 20% DEF, & grant +15% Limit Gauge", "b9": "Seraphic Eternal-Flame Apex: Gain +6% STR/P.DEF/Crit DMG per turn (max 6 stacks); survive lethal once at 1 HP with instant 100% Limit Break & guaranteed Super-Crit next turn"}, "seraphic eternal-flame set": {"set_name": "Seraphic Eternal-Flame Set", "b2": "+18% STR & +12% Crit Chance", "b4": "+32% Fire/Holy DMG & +25% potency to weapon's MASTERED ability", "b6": "+48% Crit DMG; Crits apply [Irradiate] (3 rounds), ignore 20% DEF, & grant +15% Limit Gauge", "b9": "Seraphic Eternal-Flame Apex: Gain +6% STR/P.DEF/Crit DMG per turn (max 6 stacks); survive lethal once at 1 HP with instant 100% Limit Break & guaranteed Super-Crit next turn"}, "beefstew|t1": {"set_name": "Stonehide Set", "b2": "+8% Max HP & +5% P.DEF", "b4": "+10% Earth/Lightning DMG & +9% Shield Mitigation", "b6": "+13% DMG Reduction while above 50% HP", "b9": "Stormplate Bulwark: Gain +15% P.DEF/M.DEF and taunt single-target hits on Turn 1–2"}, "stonehide set": {"set_name": "Stonehide Set", "b2": "+8% Max HP & +5% P.DEF", "b4": "+10% Earth/Lightning DMG & +9% Shield Mitigation", "b6": "+13% DMG Reduction while above 50% HP", "b9": "Stormplate Bulwark: Gain +15% P.DEF/M.DEF and taunt single-target hits on Turn 1–2"}, "bee|t1": {"set_name": "Stonehide Set", "b2": "+8% Max HP & +5% P.DEF", "b4": "+10% Earth/Lightning DMG & +9% Shield Mitigation", "b6": "+13% DMG Reduction while above 50% HP", "b9": "Stormplate Bulwark: Gain +15% P.DEF/M.DEF and taunt single-target hits on Turn 1–2"}, "beefstew|t2": {"set_name": "Studded Bull-Hide Set", "b2": "Start battle with a 14% Max HP Earth Shield", "b4": "Crits grant a 10% Max HP Earth Shield & cleanse 1 debuff every 3 turns", "b6": "While shielded, take -14% incoming DMG and gain +7% Limit Gauge when hit", "b9": "Bull-Hide Stand: First time Shield breaks each battle, instantly reform a 20% Max HP Shield"}, "studded bull-hide set": {"set_name": "Studded Bull-Hide Set", "b2": "Start battle with a 14% Max HP Earth Shield", "b4": "Crits grant a 10% Max HP Earth Shield & cleanse 1 debuff every 3 turns", "b6": "While shielded, take -14% incoming DMG and gain +7% Limit Gauge when hit", "b9": "Bull-Hide Stand: First time Shield breaks each battle, instantly reform a 20% Max HP Shield"}, "bee|t2": {"set_name": "Studded Bull-Hide Set", "b2": "Start battle with a 14% Max HP Earth Shield", "b4": "Crits grant a 10% Max HP Earth Shield & cleanse 1 debuff every 3 turns", "b6": "While shielded, take -14% incoming DMG and gain +7% Limit Gauge when hit", "b9": "Bull-Hide Stand: First time Shield breaks each battle, instantly reform a 20% Max HP Shield"}, "beefstew|t3": {"set_name": "Granite Guard Set", "b2": "While shielded, deal +13% Earth/Lightning DMG", "b4": "25% chance when hit to reflect 18% of damage taken as Lightning DMG", "b6": "Tectonic Thorns: Reflect 24% incoming DMG while shielded; +15% Stun/Shock chance", "b9": "Granite Counter: Whenever your Earth Shield absorbs a hit, counterattack for 30% Earth DMG"}, "granite guard set": {"set_name": "Granite Guard Set", "b2": "While shielded, deal +13% Earth/Lightning DMG", "b4": "25% chance when hit to reflect 18% of damage taken as Lightning DMG", "b6": "Tectonic Thorns: Reflect 24% incoming DMG while shielded; +15% Stun/Shock chance", "b9": "Granite Counter: Whenever your Earth Shield absorbs a hit, counterattack for 30% Earth DMG"}, "bee|t3": {"set_name": "Granite Guard Set", "b2": "While shielded, deal +13% Earth/Lightning DMG", "b4": "25% chance when hit to reflect 18% of damage taken as Lightning DMG", "b6": "Tectonic Thorns: Reflect 24% incoming DMG while shielded; +15% Stun/Shock chance", "b9": "Granite Counter: Whenever your Earth Shield absorbs a hit, counterattack for 30% Earth DMG"}, "beefstew|t4": {"set_name": "Stormplate Set", "b2": "+11% Max HP & +7% P.DEF", "b4": "+16% Earth/Lightning DMG & +12% Shield Mitigation", "b6": "+16% DMG Reduction while above 50% HP", "b9": "Stormplate Bulwark: Gain +15% P.DEF/M.DEF and taunt single-target hits on Turn 1–2"}, "stormplate set": {"set_name": "Stormplate Set", "b2": "+11% Max HP & +7% P.DEF", "b4": "+16% Earth/Lightning DMG & +12% Shield Mitigation", "b6": "+16% DMG Reduction while above 50% HP", "b9": "Stormplate Bulwark: Gain +15% P.DEF/M.DEF and taunt single-target hits on Turn 1–2"}, "bee|t4": {"set_name": "Stormplate Set", "b2": "+11% Max HP & +7% P.DEF", "b4": "+16% Earth/Lightning DMG & +12% Shield Mitigation", "b6": "+16% DMG Reduction while above 50% HP", "b9": "Stormplate Bulwark: Gain +15% P.DEF/M.DEF and taunt single-target hits on Turn 1–2"}, "beefstew|t5": {"set_name": "Adept Basalt Set", "b2": "Start battle with a 20% Max HP Earth Shield", "b4": "Crits grant a 13% Max HP Earth Shield & cleanse 1 debuff every 3 turns", "b6": "While shielded, take -17% incoming DMG and gain +8% Limit Gauge when hit", "b9": "Arcane Bastion Guard: Once per battle, survive lethal damage at 1 HP with a 25% Max HP Earth Shield"}, "adept basalt set": {"set_name": "Adept Basalt Set", "b2": "Start battle with a 20% Max HP Earth Shield", "b4": "Crits grant a 13% Max HP Earth Shield & cleanse 1 debuff every 3 turns", "b6": "While shielded, take -17% incoming DMG and gain +8% Limit Gauge when hit", "b9": "Arcane Bastion Guard: Once per battle, survive lethal damage at 1 HP with a 25% Max HP Earth Shield"}, "bee|t5": {"set_name": "Adept Basalt Set", "b2": "Start battle with a 20% Max HP Earth Shield", "b4": "Crits grant a 13% Max HP Earth Shield & cleanse 1 debuff every 3 turns", "b6": "While shielded, take -17% incoming DMG and gain +8% Limit Gauge when hit", "b9": "Arcane Bastion Guard: Once per battle, survive lethal damage at 1 HP with a 25% Max HP Earth Shield"}, "beefstew|t6": {"set_name": "Runed Fulgarite Set", "b2": "While shielded, deal +16% Earth/Lightning DMG", "b4": "25% chance when hit to reflect 24% of damage taken as Lightning DMG", "b6": "Tectonic Thorns: Reflect 30% incoming DMG while shielded; +15% Stun/Shock chance", "b9": "Fulgarite Discharge: Breaking or refreshing an Earth Shield zaps all foes for 37% Lightning DMG"}, "runed fulgarite set": {"set_name": "Runed Fulgarite Set", "b2": "While shielded, deal +16% Earth/Lightning DMG", "b4": "25% chance when hit to reflect 24% of damage taken as Lightning DMG", "b6": "Tectonic Thorns: Reflect 30% incoming DMG while shielded; +15% Stun/Shock chance", "b9": "Fulgarite Discharge: Breaking or refreshing an Earth Shield zaps all foes for 37% Lightning DMG"}, "bee|t6": {"set_name": "Runed Fulgarite Set", "b2": "While shielded, deal +16% Earth/Lightning DMG", "b4": "25% chance when hit to reflect 24% of damage taken as Lightning DMG", "b6": "Tectonic Thorns: Reflect 30% incoming DMG while shielded; +15% Stun/Shock chance", "b9": "Fulgarite Discharge: Breaking or refreshing an Earth Shield zaps all foes for 37% Lightning DMG"}, "beefstew|t7": {"set_name": "Vanguard Bastion Set", "b2": "+14% Max HP & +8% P.DEF", "b4": "+22% Earth/Lightning DMG & +15% Shield Mitigation", "b6": "+19% DMG Reduction while above 50% HP", "b9": "Bastion Monolith: Gain +6% P.DEF & Max HP Shield per turn (max 5 stacks)"}, "vanguard bastion set": {"set_name": "Vanguard Bastion Set", "b2": "+14% Max HP & +8% P.DEF", "b4": "+22% Earth/Lightning DMG & +15% Shield Mitigation", "b6": "+19% DMG Reduction while above 50% HP", "b9": "Bastion Monolith: Gain +6% P.DEF & Max HP Shield per turn (max 5 stacks)"}, "bee|t7": {"set_name": "Vanguard Bastion Set", "b2": "+14% Max HP & +8% P.DEF", "b4": "+22% Earth/Lightning DMG & +15% Shield Mitigation", "b6": "+19% DMG Reduction while above 50% HP", "b9": "Bastion Monolith: Gain +6% P.DEF & Max HP Shield per turn (max 5 stacks)"}, "beefstew|t8": {"set_name": "Arcane Monolith Set", "b2": "Start battle with a 26% Max HP Earth Shield", "b4": "Crits grant a 16% Max HP Earth Shield & cleanse 1 debuff every 3 turns", "b6": "While shielded, take -20% incoming DMG and gain +10% Limit Gauge when hit", "b9": "Arcane Bastion Guard: Once per battle, survive lethal damage at 1 HP with a 25% Max HP Earth Shield"}, "arcane monolith set": {"set_name": "Arcane Monolith Set", "b2": "Start battle with a 26% Max HP Earth Shield", "b4": "Crits grant a 16% Max HP Earth Shield & cleanse 1 debuff every 3 turns", "b6": "While shielded, take -20% incoming DMG and gain +10% Limit Gauge when hit", "b9": "Arcane Bastion Guard: Once per battle, survive lethal damage at 1 HP with a 25% Max HP Earth Shield"}, "bee|t8": {"set_name": "Arcane Monolith Set", "b2": "Start battle with a 26% Max HP Earth Shield", "b4": "Crits grant a 16% Max HP Earth Shield & cleanse 1 debuff every 3 turns", "b6": "While shielded, take -20% incoming DMG and gain +10% Limit Gauge when hit", "b9": "Arcane Bastion Guard: Once per battle, survive lethal damage at 1 HP with a 25% Max HP Earth Shield"}, "beefstew|t9": {"set_name": "Sovereign Titan Set", "b2": "+18% Max HP & flat -10% multi-hit projectile DMG taken", "b4": "Start battle with a 25% Max HP Earth Shield; each hit taken grants +4% P.DEF (max 8 stacks)", "b6": "Lightning Rod: Intercept 35% of stray multi-hit barrages aimed at allies while shielded", "b9": "Sovereign Titan Fortress: Reduce every individual hit of multi-hit attacks by 30%; every 3 hits absorbed triggers a party-wide 10% Max HP Earth Shield & +10% Limit Gauge"}, "sovereign titan set": {"set_name": "Sovereign Titan Set", "b2": "+18% Max HP & flat -10% multi-hit projectile DMG taken", "b4": "Start battle with a 25% Max HP Earth Shield; each hit taken grants +4% P.DEF (max 8 stacks)", "b6": "Lightning Rod: Intercept 35% of stray multi-hit barrages aimed at allies while shielded", "b9": "Sovereign Titan Fortress: Reduce every individual hit of multi-hit attacks by 30%; every 3 hits absorbed triggers a party-wide 10% Max HP Earth Shield & +10% Limit Gauge"}, "bee|t9": {"set_name": "Sovereign Titan Set", "b2": "+18% Max HP & flat -10% multi-hit projectile DMG taken", "b4": "Start battle with a 25% Max HP Earth Shield; each hit taken grants +4% P.DEF (max 8 stacks)", "b6": "Lightning Rod: Intercept 35% of stray multi-hit barrages aimed at allies while shielded", "b9": "Sovereign Titan Fortress: Reduce every individual hit of multi-hit attacks by 30%; every 3 hits absorbed triggers a party-wide 10% Max HP Earth Shield & +10% Limit Gauge"}, "beefstew|t10": {"set_name": "Astral Obsidian Set", "b2": "Start battle with a 24% Max HP Earth Shield & +25% DoT Mitigation", "b4": "While shielded, Beefstew and adjacent allies are immune to new [Burn] & [Armor Break] stacks", "b6": "+25% DMG Reduction; refreshing an Earth Shield cleanses 2 DoTs from the party", "b9": "Astral Obsidian Carapace: Convert 50% of prevented Fire/DoT damage into bonus Earth/Lightning attack power; party takes -25% DoT DMG and gains +20% M.DEF"}, "astral obsidian set": {"set_name": "Astral Obsidian Set", "b2": "Start battle with a 24% Max HP Earth Shield & +25% DoT Mitigation", "b4": "While shielded, Beefstew and adjacent allies are immune to new [Burn] & [Armor Break] stacks", "b6": "+25% DMG Reduction; refreshing an Earth Shield cleanses 2 DoTs from the party", "b9": "Astral Obsidian Carapace: Convert 50% of prevented Fire/DoT damage into bonus Earth/Lightning attack power; party takes -25% DoT DMG and gains +20% M.DEF"}, "bee|t10": {"set_name": "Astral Obsidian Set", "b2": "Start battle with a 24% Max HP Earth Shield & +25% DoT Mitigation", "b4": "While shielded, Beefstew and adjacent allies are immune to new [Burn] & [Armor Break] stacks", "b6": "+25% DMG Reduction; refreshing an Earth Shield cleanses 2 DoTs from the party", "b9": "Astral Obsidian Carapace: Convert 50% of prevented Fire/DoT damage into bonus Earth/Lightning attack power; party takes -25% DoT DMG and gains +20% M.DEF"}, "beefstew|t11": {"set_name": "Celestial Colossus Set", "b2": "Start battle with a 30% Max HP Earth Shield", "b4": "+25% Shield Mitigation; Earth Shields created by Beefstew are 30% stronger", "b6": "Over-shielding Beefstew spills 50% of excess Shield over to all party members", "b9": "Celestial Colossus Aegis: Party Max HP Shields cannot be one-shot—any single hit dealing >60% Max HP is reduced by 35% while shielded, and once per battle allies survive a 100% HP nuke at 1 HP"}, "celestial colossus set": {"set_name": "Celestial Colossus Set", "b2": "Start battle with a 30% Max HP Earth Shield", "b4": "+25% Shield Mitigation; Earth Shields created by Beefstew are 30% stronger", "b6": "Over-shielding Beefstew spills 50% of excess Shield over to all party members", "b9": "Celestial Colossus Aegis: Party Max HP Shields cannot be one-shot—any single hit dealing >60% Max HP is reduced by 35% while shielded, and once per battle allies survive a 100% HP nuke at 1 HP"}, "bee|t11": {"set_name": "Celestial Colossus Set", "b2": "Start battle with a 30% Max HP Earth Shield", "b4": "+25% Shield Mitigation; Earth Shields created by Beefstew are 30% stronger", "b6": "Over-shielding Beefstew spills 50% of excess Shield over to all party members", "b9": "Celestial Colossus Aegis: Party Max HP Shields cannot be one-shot—any single hit dealing >60% Max HP is reduced by 35% while shielded, and once per battle allies survive a 100% HP nuke at 1 HP"}, "beefstew|t12": {"set_name": "Primordial Core-Stone Set", "b2": "While shielded, deal +24% Earth/Lightning DMG & +15% Shield Bash Potency", "b4": "Earth/Lightning attacks add 25% of Beefstew's current P.DEF & Shield value as bonus DMG", "b6": "Crits apply [Shatter Armor] (-25% P.DEF/M.DEF, 2 rounds) and grant +12% Limit Gauge", "b9": "Primordial Core-Stone Tremor: Casting Beefstew's Limit Break grants the entire party a 35% Max HP Earth Shield, stuns/staggers non-immune foes, and feeds +25% Limit Gauge to all allies"}, "primordial core-stone set": {"set_name": "Primordial Core-Stone Set", "b2": "While shielded, deal +24% Earth/Lightning DMG & +15% Shield Bash Potency", "b4": "Earth/Lightning attacks add 25% of Beefstew's current P.DEF & Shield value as bonus DMG", "b6": "Crits apply [Shatter Armor] (-25% P.DEF/M.DEF, 2 rounds) and grant +12% Limit Gauge", "b9": "Primordial Core-Stone Tremor: Casting Beefstew's Limit Break grants the entire party a 35% Max HP Earth Shield, stuns/staggers non-immune foes, and feeds +25% Limit Gauge to all allies"}, "bee|t12": {"set_name": "Primordial Core-Stone Set", "b2": "While shielded, deal +24% Earth/Lightning DMG & +15% Shield Bash Potency", "b4": "Earth/Lightning attacks add 25% of Beefstew's current P.DEF & Shield value as bonus DMG", "b6": "Crits apply [Shatter Armor] (-25% P.DEF/M.DEF, 2 rounds) and grant +12% Limit Gauge", "b9": "Primordial Core-Stone Tremor: Casting Beefstew's Limit Break grants the entire party a 35% Max HP Earth Shield, stuns/staggers non-immune foes, and feeds +25% Limit Gauge to all allies"}, "beefstew|t13": {"set_name": "Seraphic Earth-Fortress Set", "b2": "+22% Max HP & +15% P.DEF", "b4": "+30% Earth/Lightning DMG, +25% Shield Mitigation, & +25% MASTERED weapon potency", "b6": "+32% DMG Reduction; Crits grant a 25% Max HP Earth Shield to self & 15% to allies, plus cleanse 1 debuff", "b9": "Seraphic Earth-Fortress Apex: Gain +6% HP/P.DEF/M.DEF per turn (max 6 stacks); start battle with a 35% Party Earth Shield, reflect 35% DMG, and survive lethal once at 1 HP"}, "seraphic earth-fortress set": {"set_name": "Seraphic Earth-Fortress Set", "b2": "+22% Max HP & +15% P.DEF", "b4": "+30% Earth/Lightning DMG, +25% Shield Mitigation, & +25% MASTERED weapon potency", "b6": "+32% DMG Reduction; Crits grant a 25% Max HP Earth Shield to self & 15% to allies, plus cleanse 1 debuff", "b9": "Seraphic Earth-Fortress Apex: Gain +6% HP/P.DEF/M.DEF per turn (max 6 stacks); start battle with a 35% Party Earth Shield, reflect 35% DMG, and survive lethal once at 1 HP"}, "bee|t13": {"set_name": "Seraphic Earth-Fortress Set", "b2": "+22% Max HP & +15% P.DEF", "b4": "+30% Earth/Lightning DMG, +25% Shield Mitigation, & +25% MASTERED weapon potency", "b6": "+32% DMG Reduction; Crits grant a 25% Max HP Earth Shield to self & 15% to allies, plus cleanse 1 debuff", "b9": "Seraphic Earth-Fortress Apex: Gain +6% HP/P.DEF/M.DEF per turn (max 6 stacks); start battle with a 35% Party Earth Shield, reflect 35% DMG, and survive lethal once at 1 HP"}, "lambchop|t1": {"set_name": "Bone-Etched Set", "b2": "+6% INT & +6% WIS", "b4": "+10% Dark/Void DMG & +9% Debuff/DoT Potency", "b6": "+13% Magic Pen & +6% Crit Chance", "b9": "Voidweave Surge: First Dark/Void spell costs 0 MP and applies +1 bonus debuff stack"}, "bone-etched set": {"set_name": "Bone-Etched Set", "b2": "+6% INT & +6% WIS", "b4": "+10% Dark/Void DMG & +9% Debuff/DoT Potency", "b6": "+13% Magic Pen & +6% Crit Chance", "b9": "Voidweave Surge: First Dark/Void spell costs 0 MP and applies +1 bonus debuff stack"}, "lam|t1": {"set_name": "Bone-Etched Set", "b2": "+6% INT & +6% WIS", "b4": "+10% Dark/Void DMG & +9% Debuff/DoT Potency", "b6": "+13% Magic Pen & +6% Crit Chance", "b9": "Voidweave Surge: First Dark/Void spell costs 0 MP and applies +1 bonus debuff stack"}, "lambchop|t2": {"set_name": "Woolen Set", "b2": "Restore +5% Max MP per turn & +7% WIS", "b4": "Crits restore 12% Max MP & +7% Limit Gauge", "b6": "Cleanse 1 party debuff every 2 turns & +14% Debuff Resistance", "b9": "Woolen Hex-Ward: Start battle with a 2-turn Debuff Ward; casting spells heals lowest ally for 8% HP"}, "woolen set": {"set_name": "Woolen Set", "b2": "Restore +5% Max MP per turn & +7% WIS", "b4": "Crits restore 12% Max MP & +7% Limit Gauge", "b6": "Cleanse 1 party debuff every 2 turns & +14% Debuff Resistance", "b9": "Woolen Hex-Ward: Start battle with a 2-turn Debuff Ward; casting spells heals lowest ally for 8% HP"}, "lam|t2": {"set_name": "Woolen Set", "b2": "Restore +5% Max MP per turn & +7% WIS", "b4": "Crits restore 12% Max MP & +7% Limit Gauge", "b6": "Cleanse 1 party debuff every 2 turns & +14% Debuff Resistance", "b9": "Woolen Hex-Ward: Start battle with a 2-turn Debuff Ward; casting spells heals lowest ally for 8% HP"}, "lambchop|t3": {"set_name": "Shadowsilk Set", "b2": "+18% Debuff/DoT Potency; DoTs last +1 round", "b4": "Heal party for 9% of Dark/Void DoT & direct damage dealt", "b6": "Abyssal Siphon: +16% Magic Pen; enemies with 2+ debuffs take +17% DMG", "b9": "Shadowsilk Drain: Enemies with 2+ DoTs deal -12% DMG and restore 8% MP to Lambchop per tick"}, "shadowsilk set": {"set_name": "Shadowsilk Set", "b2": "+18% Debuff/DoT Potency; DoTs last +1 round", "b4": "Heal party for 9% of Dark/Void DoT & direct damage dealt", "b6": "Abyssal Siphon: +16% Magic Pen; enemies with 2+ debuffs take +17% DMG", "b9": "Shadowsilk Drain: Enemies with 2+ DoTs deal -12% DMG and restore 8% MP to Lambchop per tick"}, "lam|t3": {"set_name": "Shadowsilk Set", "b2": "+18% Debuff/DoT Potency; DoTs last +1 round", "b4": "Heal party for 9% of Dark/Void DoT & direct damage dealt", "b6": "Abyssal Siphon: +16% Magic Pen; enemies with 2+ debuffs take +17% DMG", "b9": "Shadowsilk Drain: Enemies with 2+ DoTs deal -12% DMG and restore 8% MP to Lambchop per tick"}, "lambchop|t4": {"set_name": "Voidweave Set", "b2": "+9% INT & +9% WIS", "b4": "+16% Dark/Void DMG & +12% Debuff/DoT Potency", "b6": "+16% Magic Pen & +8% Crit Chance", "b9": "Voidweave Surge: First Dark/Void spell costs 0 MP and applies +1 bonus debuff stack"}, "voidweave set": {"set_name": "Voidweave Set", "b2": "+9% INT & +9% WIS", "b4": "+16% Dark/Void DMG & +12% Debuff/DoT Potency", "b6": "+16% Magic Pen & +8% Crit Chance", "b9": "Voidweave Surge: First Dark/Void spell costs 0 MP and applies +1 bonus debuff stack"}, "lam|t4": {"set_name": "Voidweave Set", "b2": "+9% INT & +9% WIS", "b4": "+16% Dark/Void DMG & +12% Debuff/DoT Potency", "b6": "+16% Magic Pen & +8% Crit Chance", "b9": "Voidweave Surge: First Dark/Void spell costs 0 MP and applies +1 bonus debuff stack"}, "lambchop|t5": {"set_name": "Adept Dusk Set", "b2": "Restore +6% Max MP per turn & +10% WIS", "b4": "Crits restore 15% Max MP & +8% Limit Gauge", "b6": "Cleanse 1 party debuff every 2 turns & +17% Debuff Resistance", "b9": "Abyssal Echo: 21% chance for non-ultimate Dark/Void skills to double-cast at 50% power"}, "adept dusk set": {"set_name": "Adept Dusk Set", "b2": "Restore +6% Max MP per turn & +10% WIS", "b4": "Crits restore 15% Max MP & +8% Limit Gauge", "b6": "Cleanse 1 party debuff every 2 turns & +17% Debuff Resistance", "b9": "Abyssal Echo: 21% chance for non-ultimate Dark/Void skills to double-cast at 50% power"}, "lam|t5": {"set_name": "Adept Dusk Set", "b2": "Restore +6% Max MP per turn & +10% WIS", "b4": "Crits restore 15% Max MP & +8% Limit Gauge", "b6": "Cleanse 1 party debuff every 2 turns & +17% Debuff Resistance", "b9": "Abyssal Echo: 21% chance for non-ultimate Dark/Void skills to double-cast at 50% power"}, "lambchop|t6": {"set_name": "Runed Nether Set", "b2": "+24% Debuff/DoT Potency; DoTs last +1 round", "b4": "Heal party for 12% of Dark/Void DoT & direct damage dealt", "b6": "Abyssal Siphon: +16% Magic Pen; enemies with 2+ debuffs take +20% DMG", "b9": "Nether Harvest: Dark/Void Crits instantly tick all active DoTs on the target for 40% DMG"}, "runed nether set": {"set_name": "Runed Nether Set", "b2": "+24% Debuff/DoT Potency; DoTs last +1 round", "b4": "Heal party for 12% of Dark/Void DoT & direct damage dealt", "b6": "Abyssal Siphon: +16% Magic Pen; enemies with 2+ debuffs take +20% DMG", "b9": "Nether Harvest: Dark/Void Crits instantly tick all active DoTs on the target for 40% DMG"}, "lam|t6": {"set_name": "Runed Nether Set", "b2": "+24% Debuff/DoT Potency; DoTs last +1 round", "b4": "Heal party for 12% of Dark/Void DoT & direct damage dealt", "b6": "Abyssal Siphon: +16% Magic Pen; enemies with 2+ debuffs take +20% DMG", "b9": "Nether Harvest: Dark/Void Crits instantly tick all active DoTs on the target for 40% DMG"}, "lambchop|t7": {"set_name": "Vanguard Eclipse Set", "b2": "+12% INT & +12% WIS", "b4": "+22% Dark/Void DMG & +15% Debuff/DoT Potency", "b6": "+19% Magic Pen & +9% Crit Chance", "b9": "Eclipse Momentum: Gain +6% INT/WIS & Magic Pen per turn (max 5 stacks)"}, "vanguard eclipse set": {"set_name": "Vanguard Eclipse Set", "b2": "+12% INT & +12% WIS", "b4": "+22% Dark/Void DMG & +15% Debuff/DoT Potency", "b6": "+19% Magic Pen & +9% Crit Chance", "b9": "Eclipse Momentum: Gain +6% INT/WIS & Magic Pen per turn (max 5 stacks)"}, "lam|t7": {"set_name": "Vanguard Eclipse Set", "b2": "+12% INT & +12% WIS", "b4": "+22% Dark/Void DMG & +15% Debuff/DoT Potency", "b6": "+19% Magic Pen & +9% Crit Chance", "b9": "Eclipse Momentum: Gain +6% INT/WIS & Magic Pen per turn (max 5 stacks)"}, "lambchop|t8": {"set_name": "Arcane Abyssal Set", "b2": "Restore +8% Max MP per turn & +13% WIS", "b4": "Crits restore 18% Max MP & +10% Limit Gauge", "b6": "Cleanse 1 party debuff every 2 turns & +20% Debuff Resistance", "b9": "Abyssal Echo: 24% chance for non-ultimate Dark/Void skills to double-cast at 50% power"}, "arcane abyssal set": {"set_name": "Arcane Abyssal Set", "b2": "Restore +8% Max MP per turn & +13% WIS", "b4": "Crits restore 18% Max MP & +10% Limit Gauge", "b6": "Cleanse 1 party debuff every 2 turns & +20% Debuff Resistance", "b9": "Abyssal Echo: 24% chance for non-ultimate Dark/Void skills to double-cast at 50% power"}, "lam|t8": {"set_name": "Arcane Abyssal Set", "b2": "Restore +8% Max MP per turn & +13% WIS", "b4": "Crits restore 18% Max MP & +10% Limit Gauge", "b6": "Cleanse 1 party debuff every 2 turns & +20% Debuff Resistance", "b9": "Abyssal Echo: 24% chance for non-ultimate Dark/Void skills to double-cast at 50% power"}, "lambchop|t9": {"set_name": "Sovereign Umbral Set", "b2": "+14% INT/WIS & enemies hit by Dark/Void skills lose -10% ACC (2 rounds)", "b4": "+26% Dark/Void DMG; apply [Umbral Slow] (-18% SPD & -12% ACC) on Crit", "b6": "Each enemy projectile miss against the party triggers a 20% Void backlash DoT on the attacker", "b9": "Sovereign Umbral Horizon: Enemies suffer -20% ACC & -20% SPD while cursed; multi-hit attacks against the party heal all allies for 4% Max HP per debuff on the boss"}, "sovereign umbral set": {"set_name": "Sovereign Umbral Set", "b2": "+14% INT/WIS & enemies hit by Dark/Void skills lose -10% ACC (2 rounds)", "b4": "+26% Dark/Void DMG; apply [Umbral Slow] (-18% SPD & -12% ACC) on Crit", "b6": "Each enemy projectile miss against the party triggers a 20% Void backlash DoT on the attacker", "b9": "Sovereign Umbral Horizon: Enemies suffer -20% ACC & -20% SPD while cursed; multi-hit attacks against the party heal all allies for 4% Max HP per debuff on the boss"}, "lam|t9": {"set_name": "Sovereign Umbral Set", "b2": "+14% INT/WIS & enemies hit by Dark/Void skills lose -10% ACC (2 rounds)", "b4": "+26% Dark/Void DMG; apply [Umbral Slow] (-18% SPD & -12% ACC) on Crit", "b6": "Each enemy projectile miss against the party triggers a 20% Void backlash DoT on the attacker", "b9": "Sovereign Umbral Horizon: Enemies suffer -20% ACC & -20% SPD while cursed; multi-hit attacks against the party heal all allies for 4% Max HP per debuff on the boss"}, "lambchop|t10": {"set_name": "Astral Starless Set", "b2": "Restore +10% Max MP per turn & +25% Status/Burn Resistance", "b4": "Every skill cast cleanses 1 [Burn]/DoT from all allies and grants +26% Dark/Void DMG", "b6": "+28% Magic Pen; each cleansed debuff heals the party for 8% Max HP & grants +6% Limit Gauge", "b9": "Astral Starless Inversion: Invert cleansed party [Burn]/DoT effects onto the enemy as unresistable Void DoTs (+35% potency) and grant allies a 2-round DoT Immunity Veil"}, "astral starless set": {"set_name": "Astral Starless Set", "b2": "Restore +10% Max MP per turn & +25% Status/Burn Resistance", "b4": "Every skill cast cleanses 1 [Burn]/DoT from all allies and grants +26% Dark/Void DMG", "b6": "+28% Magic Pen; each cleansed debuff heals the party for 8% Max HP & grants +6% Limit Gauge", "b9": "Astral Starless Inversion: Invert cleansed party [Burn]/DoT effects onto the enemy as unresistable Void DoTs (+35% potency) and grant allies a 2-round DoT Immunity Veil"}, "lam|t10": {"set_name": "Astral Starless Set", "b2": "Restore +10% Max MP per turn & +25% Status/Burn Resistance", "b4": "Every skill cast cleanses 1 [Burn]/DoT from all allies and grants +26% Dark/Void DMG", "b6": "+28% Magic Pen; each cleansed debuff heals the party for 8% Max HP & grants +6% Limit Gauge", "b9": "Astral Starless Inversion: Invert cleansed party [Burn]/DoT effects onto the enemy as unresistable Void DoTs (+35% potency) and grant allies a 2-round DoT Immunity Veil"}, "lambchop|t11": {"set_name": "Celestial Twilight Set", "b2": "+16% WIS & enemies take +4% DMG / deal -4% DMG per active debuff (max 3)", "b4": "+28% Dark/Void DMG; heal the entire party for 12% of all Dark/Void & DoT damage dealt", "b6": "+30% Magic Pen; bosses with 3+ debuffs deal -20% Ultimate/Nuke damage", "b9": "Celestial Twilight Dampener: Cursed bosses with 3+ debuffs lose -25% outgoing Ultimate DMG; excess DoT healing converts into a stacking 25% Max HP Void Barrier for the whole party"}, "celestial twilight set": {"set_name": "Celestial Twilight Set", "b2": "+16% WIS & enemies take +4% DMG / deal -4% DMG per active debuff (max 3)", "b4": "+28% Dark/Void DMG; heal the entire party for 12% of all Dark/Void & DoT damage dealt", "b6": "+30% Magic Pen; bosses with 3+ debuffs deal -20% Ultimate/Nuke damage", "b9": "Celestial Twilight Dampener: Cursed bosses with 3+ debuffs lose -25% outgoing Ultimate DMG; excess DoT healing converts into a stacking 25% Max HP Void Barrier for the whole party"}, "lam|t11": {"set_name": "Celestial Twilight Set", "b2": "+16% WIS & enemies take +4% DMG / deal -4% DMG per active debuff (max 3)", "b4": "+28% Dark/Void DMG; heal the entire party for 12% of all Dark/Void & DoT damage dealt", "b6": "+30% Magic Pen; bosses with 3+ debuffs deal -20% Ultimate/Nuke damage", "b9": "Celestial Twilight Dampener: Cursed bosses with 3+ debuffs lose -25% outgoing Ultimate DMG; excess DoT healing converts into a stacking 25% Max HP Void Barrier for the whole party"}, "lambchop|t12": {"set_name": "Primordial Void-Silk Set", "b2": "+36% Debuff/DoT Potency; DoTs last +1 round & cannot be cleansed", "b4": "+30% Dark/Void DMG; Void skills strip 1 boss defense/greed buff and convert it into +10% INT", "b6": "+35% Magic Pen; double-cast triggers (25% chance) generate +15% Limit Gauge for all allies", "b9": "Primordial Void-Singularity: Ignore 45% M.DEF; casting Lambchop's Limit Break double-casts her next skill for 0 MP, extends all boss debuffs by 2 rounds, and grants allies +25% Limit Gauge"}, "primordial void-silk set": {"set_name": "Primordial Void-Silk Set", "b2": "+36% Debuff/DoT Potency; DoTs last +1 round & cannot be cleansed", "b4": "+30% Dark/Void DMG; Void skills strip 1 boss defense/greed buff and convert it into +10% INT", "b6": "+35% Magic Pen; double-cast triggers (25% chance) generate +15% Limit Gauge for all allies", "b9": "Primordial Void-Singularity: Ignore 45% M.DEF; casting Lambchop's Limit Break double-casts her next skill for 0 MP, extends all boss debuffs by 2 rounds, and grants allies +25% Limit Gauge"}, "lam|t12": {"set_name": "Primordial Void-Silk Set", "b2": "+36% Debuff/DoT Potency; DoTs last +1 round & cannot be cleansed", "b4": "+30% Dark/Void DMG; Void skills strip 1 boss defense/greed buff and convert it into +10% INT", "b6": "+35% Magic Pen; double-cast triggers (25% chance) generate +15% Limit Gauge for all allies", "b9": "Primordial Void-Singularity: Ignore 45% M.DEF; casting Lambchop's Limit Break double-casts her next skill for 0 MP, extends all boss debuffs by 2 rounds, and grants allies +25% Limit Gauge"}, "lambchop|t13": {"set_name": "Seraphic Silent-Void Set", "b2": "+18% INT & +18% WIS", "b4": "+34% Dark/Void DMG, +25% Debuff/DoT Potency, & +25% MASTERED weapon potency", "b6": "+38% Magic Pen; Crits restore 20% Max MP, heal party 10% HP, & grant +15% Limit Gauge", "b9": "Seraphic Silent-Void Apex: Gain +6% INT/WIS/Dark DMG per turn (max 6 stacks); 30% skill double-cast, grant all allies +15% Magic Pen, and survive lethal once at 1 HP"}, "seraphic silent-void set": {"set_name": "Seraphic Silent-Void Set", "b2": "+18% INT & +18% WIS", "b4": "+34% Dark/Void DMG, +25% Debuff/DoT Potency, & +25% MASTERED weapon potency", "b6": "+38% Magic Pen; Crits restore 20% Max MP, heal party 10% HP, & grant +15% Limit Gauge", "b9": "Seraphic Silent-Void Apex: Gain +6% INT/WIS/Dark DMG per turn (max 6 stacks); 30% skill double-cast, grant all allies +15% Magic Pen, and survive lethal once at 1 HP"}, "lam|t13": {"set_name": "Seraphic Silent-Void Set", "b2": "+18% INT & +18% WIS", "b4": "+34% Dark/Void DMG, +25% Debuff/DoT Potency, & +25% MASTERED weapon potency", "b6": "+38% Magic Pen; Crits restore 20% Max MP, heal party 10% HP, & grant +15% Limit Gauge", "b9": "Seraphic Silent-Void Apex: Gain +6% INT/WIS/Dark DMG per turn (max 6 stacks); 30% skill double-cast, grant all allies +15% Magic Pen, and survive lethal once at 1 HP"}};

  function resetInspectRegistry() {
    _inspectRegistry = {};
    _inspectSeq = 0;
  }

  function registerInspectEntry(payload) {
    const key = "cxi_" + (++_inspectSeq);
    _inspectRegistry[key] = payload;
    return key;
  }

  function resolveArmorSetBonuses(row) {
    if (!row) return { setName: "Astral Set", b2: "", b4: "", b6: "", b9: "" };
    const rawHero = String(row.hero || row.hero_id || "").trim().toLowerCase().replace(/^hero_/, "");
    const tNum = Number(row.tier_num || String(row.tier || "1").replace(/\D+/g, "") || 1);
    const sName = String(row.set_name || "").trim();
    const fb = ARMOR_SET_FALLBACK[`${rawHero}|t${tNum}`] || ARMOR_SET_FALLBACK[sName.toLowerCase()] || null;
    return {
      setName: sName || (fb && fb.set_name) || "Astral Set",
      b2: String(row.set_bonus_2pc || (fb && fb.b2) || "").trim(),
      b4: String(row.set_bonus_4pc || (fb && fb.b4) || "").trim(),
      b6: String(row.set_bonus_6pc || (fb && fb.b6) || "").trim(),
      b9: String(row.set_bonus_9pc || (fb && fb.b9) || "").trim()
    };
  }

  function scaleRecipeBuffLabel(baseLabel, mult) {
    const txt = String(baseLabel || "").trim();
    if (!txt || mult === 1) return txt;
    return txt.replace(/([+-]?\d+(?:\.\d+)?)(%)/g, (_, numStr, pct) => {
      const val = parseFloat(numStr);
      if (Number.isNaN(val)) return numStr + pct;
      const prefix = numStr.startsWith("+") ? "+" : (numStr.startsWith("-") ? "-" : "");
      const absScaled = Math.max(1, Math.round(Math.abs(val) * mult));
      return prefix + absScaled + pct;
    });
  }

  function formatStatKeyLabel(rawKey) {
    const map = {
      STR: "STR (Phys. Power)",
      INT: "INT (Magic Power)",
      WIS: "WIS (Heal / Support)",
      P_DEF: "P.DEF (Phys. Defense)",
      M_DEF: "M.DEF (Magic Defense)",
      DEF: "DEF",
      SPD: "SPD (Initiative)",
      ACC: "ACC (Accuracy)",
      EVA: "EVA (Evasion)",
      HP: "Max HP",
      MP: "Max MP",
      fire_dmg_pct: "Fire DMG",
      fire_radiation_dmg_pct: "Fire & Rad. DMG",
      fire_res_pct: "Fire RES",
      water_dmg_pct: "Water DMG",
      water_ice_dmg_pct: "Water & Ice DMG",
      water_res_pct: "Water RES",
      earth_dmg_pct: "Earth DMG",
      earth_res_pct: "Earth RES",
      wind_dmg_pct: "Wind DMG",
      wind_res_pct: "Wind RES",
      lightning_dmg_pct: "Lightning DMG",
      lightning_res_pct: "Lightning RES",
      holy_dmg_pct: "Holy DMG",
      holy_res_pct: "Holy RES",
      dark_dmg_pct: "Dark DMG",
      dark_res_pct: "Dark RES",
      void_dmg_pct: "Void DMG",
      void_res_pct: "Void RES"
    };
    const k = String(rawKey || "").trim();
    if (!k) return "";
    if (map[k]) return map[k];
    return k.replace(/_pct$/i, " %").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  }

  function formatRelicPrimaryStatVal(rawKey, rawVal) {
    if (rawVal === undefined || rawVal === null || rawVal === "") return "";
    const num = Number(rawVal);
    if (Number.isNaN(num)) return String(rawVal);
    if (String(rawKey || "").toLowerCase().includes("pct") || (num > 0 && num < 1)) {
      return "+" + Math.round(num * 100) + "%";
    }
    return (num >= 0 ? "+" : "") + num;
  }

  function getRarityBadgeStyle(rarity) {
    const r = String(rarity || "").toLowerCase();
    if (r.includes("divine") || r.includes("pinnacle")) return "background:linear-gradient(135deg,#7c2d12,#b45309);color:#fef08a;border-color:#fde047;";
    if (r.includes("mythic")) return "background:linear-gradient(135deg,#581c87,#86198f);color:#f5d0fe;border-color:#e879f9;";
    if (r.includes("legendary")) return "background:linear-gradient(135deg,#78350f,#b45309);color:#fef3c7;border-color:#fbbf24;";
    if (r.includes("epic")) return "background:rgba(107,33,168,0.88);color:#f3e8ff;border-color:#c084fc;";
    if (r.includes("rare")) return "background:rgba(3,105,161,0.88);color:#e0f2fe;border-color:#38bdf8;";
    if (r.includes("uncommon")) return "background:rgba(21,128,61,0.88);color:#dcfce7;border-color:#4ade80;";
    return "background:rgba(51,65,85,0.88);color:#f1f5f9;border-color:#94a3b8;";
  }

  const SHELF_ORDER = [
    "bestiary",
    "binder",
    "weapons",
    "armor",
    "relics",
    "recipes",
    "cosmetics",
    "denizens",
    "summons",
    "gemstones"
  ];

  function getSave() {
    return window.saveData || window.GameState || {};
  }

  function getTables() {
    return (window.GameData && window.GameData.tables) || {};
  }

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function playPageTurnSfx() {
    const sd = getSave();
    if (sd && (sd.audioMuted || sd.sfxMuted)) return;
    if (typeof window.tryPlayCustomSfxMp3 === "function") {
      window.tryPlayCustomSfxMp3("sfx_page_turn", synthPaperRustle);
    } else {
      synthPaperRustle();
    }
  }

  function synthPaperRustle() {
    const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    if (sfxMult <= 0) return;
    try {
      const ctx = (typeof window.getSharedAudioCtx === "function" ? window.getSharedAudioCtx() : null);
      if (!ctx) return;
      if (ctx.state === "suspended" || ctx.state === "interrupted") ctx.resume().catch(() => {});
      const dur = 0.14;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(650, ctx.currentTime + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11 * sfxMult, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start();
    } catch (_) {}
  }

  // ==================== CONCURRENCY-LIMITED LAZY IMAGE LOADER ====================
  const MAX_CONCURRENT_IMG_LOADS = 6;
  let _imgQueue = [];
  let _activeImgLoads = 0;
  let _imgObserver = null;
  let _loadGeneration = 0;

  function expandCandidateVariants(rawList) {
    const out = [];
    (rawList || []).forEach(u => {
      const clean = String(u || "").trim();
      if (!clean) return;
      out.push(clean);
      if (/\.png(\?.*)?$/i.test(clean)) {
        out.push(clean.replace(/\.png(\?.*)?$/i, ".PNG$1"));
        out.push(clean.replace(/\.png(\?.*)?$/i, ".jpg$1"));
        out.push(clean.replace(/\.png(\?.*)?$/i, ".jpeg$1"));
        out.push(clean.replace(/\.png(\?.*)?$/i, ".webp$1"));
      }
    });
    return Array.from(new Set(out));
  }

  function renderSmartImgHtml(candidates, opts = {}) {
    const list = expandCandidateVariants(candidates);
    const cls = opts.className ? `cx-smart-img ${opts.className}` : "cx-smart-img";
    const style = opts.style || "";
    const alt = escapeHtml(opts.alt || "");
    const trimMode = opts.trimMode || ""; // "frame" | "bg" | ""
    const fallbackGlyph = opts.fallbackGlyph || "";
    if (!list.length) {
      return fallbackGlyph
        ? `<span class="cx-img-glyph-fb" style="display:inline-flex;">${fallbackGlyph}</span>`
        : "";
    }
    const glyphHtml = fallbackGlyph
      ? `<span class="cx-img-glyph-fb" style="display:none;">${fallbackGlyph}</span>`
      : "";
    return `<img class="${cls}" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-cx-candidates="${escapeHtml(list.join("|"))}" data-cx-trim="${trimMode}" alt="${alt}" style="${style}" />${glyphHtml}`;
  }

  function resetSmartImageQueue() {
    _loadGeneration++;
    _imgQueue = [];
    _activeImgLoads = 0;
    if (_imgObserver) {
      try { _imgObserver.disconnect(); } catch (_) {}
      _imgObserver = null;
    }
  }

  function pumpSmartImageQueue(gen) {
    if (gen !== _loadGeneration) return;
    while (_activeImgLoads < MAX_CONCURRENT_IMG_LOADS && _imgQueue.length > 0) {
      const imgEl = _imgQueue.shift();
      if (!imgEl || !imgEl.isConnected || imgEl.dataset.cxLoaded === "1") continue;
      _activeImgLoads++;
      loadSingleSmartImage(imgEl, gen);
    }
  }

  function loadSingleSmartImage(imgEl, gen) {
    const list = (imgEl.dataset.cxCandidates || "").split("|").filter(Boolean);
    const trimMode = imgEl.dataset.cxTrim || "";
    let idx = 0;
    let retriedPass = false;

    const finish = (ok) => {
      if (gen === _loadGeneration) {
        _activeImgLoads = Math.max(0, _activeImgLoads - 1);
        pumpSmartImageQueue(gen);
      }
      if (!imgEl.isConnected) return;
      imgEl.dataset.cxLoaded = "1";
      if (!ok) {
        imgEl.style.display = "none";
        const nextSib = imgEl.nextElementSibling;
        if (nextSib && nextSib.classList.contains("cx-img-glyph-fb")) {
          nextSib.style.display = "inline-flex";
        }
      }
    };

    const tryCandidate = () => {
      if (gen !== _loadGeneration || !imgEl.isConnected) {
        finish(false);
        return;
      }
      if (idx >= list.length) {
        if (!retriedPass && list.length > 0) {
          retriedPass = true;
          idx = 0;
          setTimeout(tryCandidate, 420);
          return;
        }
        finish(false);
        return;
      }
      const url = list[idx++];
      const probe = new Image();
      probe.onload = () => {
        if (!imgEl.isConnected) { finish(false); return; }
        imgEl.onload = function () {
          if (trimMode === "frame" && typeof window._autoTrimFrameImg === "function") {
            window._autoTrimFrameImg(imgEl);
          } else if (trimMode === "bg" && typeof window._autoTrimBgImg === "function") {
            window._autoTrimBgImg(imgEl);
          } else if (trimMode === "weapon" && typeof window._autoStripWhiteWeaponBg === "function") {
            window._autoStripWhiteWeaponBg(imgEl);
          }
        };
        imgEl.src = url;
        imgEl.classList.add("is-ready");
        finish(true);
      };
      probe.onerror = () => {
        tryCandidate();
      };
      probe.src = url;
    };

    tryCandidate();
  }

  function hydrateSmartImages(containerEl) {
    resetSmartImageQueue();
    if (!containerEl) return;
    const gen = _loadGeneration;
    const imgs = Array.from(containerEl.querySelectorAll("img[data-cx-candidates]"));
    if (!imgs.length) return;

    // Eagerly queue the first 10 above-the-fold images immediately (avoids CSS 3D flip-in IntersectionObserver blind spots)
    const eager = imgs.slice(0, 10);
    const lazyRest = imgs.slice(10);
    eager.forEach(el => {
      el.dataset.cxQueued = "1";
      _imgQueue.push(el);
    });
    pumpSmartImageQueue(gen);

    if (lazyRest.length > 0 && "IntersectionObserver" in window) {
      _imgObserver = new IntersectionObserver((entries) => {
        if (gen !== _loadGeneration) return;
        entries.forEach(ent => {
          if (ent.isIntersecting || ent.intersectionRatio > 0) {
            const el = ent.target;
            if (_imgObserver) _imgObserver.unobserve(el);
            if (el.dataset.cxQueued !== "1") {
              el.dataset.cxQueued = "1";
              _imgQueue.push(el);
            }
          }
        });
        pumpSmartImageQueue(gen);
      }, {
        root: containerEl,
        rootMargin: "320px 0px",
        threshold: 0.01
      });
      lazyRest.forEach(el => _imgObserver.observe(el));
    } else if (lazyRest.length > 0) {
      lazyRest.forEach(el => { el.dataset.cxQueued = "1"; _imgQueue.push(el); });
      pumpSmartImageQueue(gen);
    } else {
      imgs.forEach(el => { el.dataset.cxQueued = "1"; _imgQueue.push(el); });
      pumpSmartImageQueue(gen);
    }
  }


  // ==================== CUSTOM INTERIOR PARCHMENT PAGE ARTWORK (assets/ui/volumes/vol_page_bg.*) ====================
  let _resolvedPageBgUrl = null;
  let _pageBgProbeStarted = false;

  const PAGE_BG_CANDIDATES = [
    "assets/ui/volumes/vol_page_bg.png?v=7.7.42",
    "assets/ui/volumes/vol_page_bg.jpg?v=7.7.42",
    "assets/ui/volumes/vol_page_bg.jpeg?v=7.7.42",
    "assets/ui/volumes/vol_page_bg.PNG?v=7.7.42",
    "assets/ui/volumes/vol_page_bg.JPG?v=7.7.42",
    "assets/ui/volumes/vol_page_bg.JPEG?v=7.7.42",
    "assets/ui/volumes/vol_page_bg.webp?v=7.7.42",
    "assets/ui/vol_page_bg.png?v=7.7.42",
    "assets/ui/vol_page_bg.jpg?v=7.7.42",
    "assets/ui/vol_page_bg.jpeg?v=7.7.42"
  ];

  function applyResolvedPageBgToWrap() {
    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (!wrapEl) return;
    if (_resolvedPageBgUrl) {
      wrapEl.style.setProperty("--cx-page-bg-img", `url("${_resolvedPageBgUrl}")`);
      wrapEl.classList.add("has-page-bg-art");
    }
  }

  function ensurePageBackgroundProbed() {
    if (_resolvedPageBgUrl) {
      applyResolvedPageBgToWrap();
      return;
    }
    if (_pageBgProbeStarted) return;
    _pageBgProbeStarted = true;

    let idx = 0;
    const tryNext = () => {
      if (idx >= PAGE_BG_CANDIDATES.length) {
        // Allow retry next time modal opens in case user just uploaded the image
        _pageBgProbeStarted = false;
        return;
      }
      const candidate = PAGE_BG_CANDIDATES[idx++];
      const img = new Image();
      img.onload = () => {
        _resolvedPageBgUrl = candidate;
        applyResolvedPageBgToWrap();
      };
      img.onerror = () => {
        tryNext();
      };
      img.src = candidate;
    };
    tryNext();
  }

  // ==================== 8 VOLUME COVERS METADATA (assets/ui/volumes/) ====================
  const VOLUME_META = {
    bestiary: {
      roman: "VOLUME I",
      shortRoman: "Vol. I",
      title: "THE BESTIARY",
      subtitle: "Beasts, Wardens & Sovereigns of Aetherguard",
      crest: "👹",
      slug: "vol_01_bestiary",
      grad: "linear-gradient(160deg,#4a0e14 0%,#26070a 65%,#140406 100%)",
      border: "#d97706"
    },
    binder: {
      roman: "VOLUME II",
      shortRoman: "Vol. II",
      title: "ASTRAL EVENTS",
      subtitle: "Blessings, Hazards & Wild Magic of the Deck",
      crest: "🃏",
      slug: "vol_02_events",
      grad: "linear-gradient(160deg,#122254 0%,#0a1330 65%,#060b1c 100%)",
      border: "#eab308"
    },
    weapons: {
      roman: "VOLUME III",
      shortRoman: "Vol. III",
      title: "ASTRAL ARSENAL",
      subtitle: "Sacred Arms & Forged Steel of the Four Heroes",
      crest: "⚔️",
      slug: "vol_03_weapons",
      grad: "linear-gradient(160deg,#0f3d29 0%,#072116 65%,#04120c 100%)",
      border: "#d4a64a"
    },
    armor: {
      roman: "VOLUME IV",
      shortRoman: "Vol. IV",
      title: "EQUIPMENT VAULT",
      subtitle: "Vestments, Regalia & Sacred Set Synergies",
      crest: "🛡️",
      slug: "vol_04_armor",
      grad: "linear-gradient(160deg,#4f2d0d 0%,#291606 65%,#170c03 100%)",
      border: "#fbbf24"
    },
    relics: {
      roman: "VOLUME V",
      shortRoman: "Vol. V",
      title: "CURIO VAULT",
      subtitle: "Soul-Bound Relics & Elemental Artifacts",
      crest: "🔮",
      slug: "vol_05_relics",
      grad: "linear-gradient(160deg,#301157 0%,#19082e 65%,#0e041a 100%)",
      border: "#e9d5ff"
    },
    recipes: {
      roman: "VOLUME VI",
      shortRoman: "Vol. VI",
      title: "HEARTH KITCHEN",
      subtitle: "Culinary Scrolls, Foraged Pantry & Feasts",
      crest: "🍳",
      slug: "vol_06_recipes",
      grad: "linear-gradient(160deg,#4d1532 0%,#290a1a 65%,#17050e 100%)",
      border: "#f59e0b"
    },
    cosmetics: {
      roman: "VOLUME VII",
      shortRoman: "Vol. VII",
      title: "PRESTIGE & HONORS",
      subtitle: "Trophies, Titles, Frames & Realm Tapestries",
      crest: "👑",
      slug: "vol_07_cosmetics",
      grad: "linear-gradient(160deg,#0e3b47 0%,#072026 65%,#041216 100%)",
      border: "#fde047"
    },
    denizens: {
      roman: "VOLUME VIII",
      shortRoman: "Vol. VIII",
      title: "REALM DENIZENS",
      subtitle: "Wayfarers, Merchants & Encounters of the Road",
      crest: "🤝",
      slug: "vol_08_denizens",
      grad: "linear-gradient(160deg,#2e2218 0%,#1a120d 65%,#0f0a07 100%)",
      border: "#d4a64a"
    },
    summons: {
      roman: "VOLUME IX",
      shortRoman: "Vol. IX",
      title: "ASTRAL SUMMONS",
      subtitle: "Ten Constellation Entities, Summoning Stones & Astral Calls",
      crest: "🌟",
      slug: "vol_09_summons",
      grad: "linear-gradient(160deg,#2a0d47 0%,#150629 65%,#090214 100%)",
      border: "#e879f9"
    },
    gemstones: {
      roman: "VOLUME X",
      shortRoman: "Vol. X",
      title: "ASTRAL GEMSTONES",
      subtitle: "Thirty Faceted Jewels, Forge Sockets & 3-to-1 Lapidary Cuts",
      crest: "💎",
      slug: "vol_10_gemstones",
      grad: "linear-gradient(160deg,#082f49 0%,#0f172a 65%,#050811 100%)",
      border: "#38bdf8"
    }
  };

  const VOLUME_SLUG_ALIASES = {
    vol_01_bestiary:  ["vol_01_bestiary", "vol_01_beasts", "vol_1_bestiary", "vol_01"],
    vol_02_events:    ["vol_02_events", "vol_02_astral_events", "vol_02_binder", "vol_2_events", "vol_02"],
    vol_03_weapons:   ["vol_03_weapons", "vol_03_arsenal", "vol_03_astral_arsenal", "vol_3_weapons", "vol_03"],
    vol_04_armor:     ["vol_04_armor", "vol_04_gear", "vol_04_equipment", "vol_04_equipment_vault", "vol_4_armor", "vol_4_gear", "vol_04"],
    vol_05_relics:    ["vol_05_relics", "vol_05_curio", "vol_05_curio_vault", "vol_5_relics", "vol_05"],
    vol_06_recipes:   ["vol_06_recipes", "vol_06_kitchen", "vol_06_hearth_kitchen", "vol_6_recipes", "vol_06"],
    vol_07_cosmetics: ["vol_07_cosmetics", "vol_07_prestige", "vol_07_prestige_honors", "vol_7_cosmetics", "vol_07"],
    vol_08_denizens:  ["vol_08_denizens", "vol_08_realm_denizens", "vol_08_npcs", "vol_08_npc", "vol_8_denizens", "vol_08"],
    vol_09_summons:   ["vol_09_summons", "vol_09_astral_summons", "vol_9_summons", "vol_09"],
    vol_10_gemstones: ["vol_10_gemstones", "vol_10_gems", "vol_10_astral_gemstones", "vol_10", "vol_10_gem", "vol10_gemstones", "vol10_gems"]
  };

  const _resolvedVolCoverCache = {};

  function getVolumeCoverCandidates(slug, isBack = false) {
    const roots = VOLUME_SLUG_ALIASES[slug] || [slug];
    const exts = ["png", "jpg", "jpeg", "PNG", "JPG", "JPEG", "webp"];
    const dirs = ["assets/ui/volumes", "assets/volumes", "assets/ui", "assets/gems"];
    const out = [];
    dirs.forEach(d => {
      roots.forEach(r => {
        const names = isBack ? [`${r}_back`, `${r}-back`, `${r}back`] : [r];
        names.forEach(n => {
          exts.forEach(ext => out.push(`${d}/${n}.${ext}?v=7.8.7`));
        });
      });
    });
    return Array.from(new Set(out));
  }

  function probeVolumeCoverArt(cacheKey, candidates, imgEl, stageEl, fbEl) {
    if (!imgEl || !stageEl) return;
    if (_resolvedVolCoverCache[cacheKey]) {
      imgEl.src = _resolvedVolCoverCache[cacheKey];
      stageEl.style.opacity = "1";
      if (fbEl) fbEl.style.display = "none";
      return;
    }
    let idx = 0;
    let settled = false;
    const BATCH = 6;

    const runBatch = () => {
      if (settled || !imgEl.isConnected) return;
      if (idx >= candidates.length) return;
      const slice = candidates.slice(idx, idx + BATCH);
      idx += slice.length;
      let pending = slice.length;
      slice.forEach(url => {
        const p = new Image();
        p.onload = () => {
          if (settled || !imgEl.isConnected) return;
          settled = true;
          _resolvedVolCoverCache[cacheKey] = url;
          imgEl.src = url;
          stageEl.style.opacity = "1";
          if (fbEl) fbEl.style.display = "none";
        };
        p.onerror = () => {
          pending--;
          if (!settled && pending <= 0) runBatch();
        };
        p.src = url;
      });
    };
    runBatch();
  }

  function getAdjacentVolumeKey(shelfKey, delta) {
    const idx = SHELF_ORDER.indexOf(shelfKey);
    if (idx === -1) return "bestiary";
    const nextIdx = (idx + delta + SHELF_ORDER.length) % SHELF_ORDER.length;
    return SHELF_ORDER[nextIdx];
  }

  function scrollActiveShelfBtnIntoView() {
    const activeBtn = document.querySelector(`.cx-shelf-btn[data-cx-shelf="${activeShelf}"]`);
    if (activeBtn && typeof activeBtn.scrollIntoView === "function") {
      try { activeBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); } catch (_) {}
    }
  }

  // Book-style ornate chapter header + quick-jump chapter ribbon inside multi-page Volumes!
  function renderBookChapterHeaderHtml({ shelfKey, chapterIndex, chapters, kicker, title, subtitle = "", countBadge = "" }) {
    const meta = VOLUME_META[shelfKey] || VOLUME_META.bestiary;
    const chapterPillsHtml = chapters.length > 1
      ? `
        <div class="cx-vol-chapter-ribbon">
          ${chapters.map((ch, idx) => `
            <button type="button" class="cx-vol-ch-pill ${idx === chapterIndex ? "active" : ""}" data-cx-vpage="${idx + 1}">
              ${escapeHtml(ch.tabLabel)}
            </button>
          `).join("")}
        </div>
      `
      : "";

    return `
      <div class="cx-book-ch-head">
        <div class="cx-book-ch-top">
          <span class="cx-chapter-kicker" style="margin:0;">${escapeHtml(meta.roman)} • ${escapeHtml(kicker)}</span>
          <div style="display:flex;align-items:center;gap:5px;">
            ${countBadge ? `<span class="cx-book-count-pill">${escapeHtml(countBadge)}</span>` : ""}
            <button type="button" class="cx-back-cover-btn" data-cx-vpage="0" title="Return to Volume Cover">◀ COVER</button>
          </div>
        </div>
        <h2 class="cx-book-ch-title">${title}</h2>
        <div class="cx-book-flourish"><span>✦</span></div>
        ${subtitle ? `<p class="cx-book-ch-sub">${subtitle}</p>` : ""}
        ${chapterPillsHtml}
      </div>
    `;
  }

  // ==================== GUIDEBOOK PAGES (THE ASTRAL CLOUD) ====================
  const GUIDE_TAB_RANGES = [
    [1,  "TOC",    2.78, 11.46],
    [2,  "Board",  11.46, 19.18],
    [3,  "Party",  19.18, 26.91],
    [4,  "Combat", 26.91, 34.64],
    [5,  "Elem",   34.64, 42.45],
    [6,  "Combos", 42.45, 50.17],
    [7,  "Limit",  50.17, 57.81],
    [8,  "Status", 57.81, 65.62],
    [9,  "World",  65.62, 73.26],
    [10, "Forge",  73.26, 80.90],
    [11, "Rift",   80.90, 88.63],
    [12, "Icons",  88.63, 97.05]
  ];

  const GUIDE_COVER_FALLBACKS = [
    "assets/ui/guidebook_cover.jpg?v=7.7.41",
    "assets/ui/guidebook_cover.jpeg?v=7.7.41",
    "assets/ui/guidebook_cover.PNG?v=7.7.41",
    "assets/ui/guidebook_cover.JPG?v=7.7.41",
    "assets/ui/guidebook_cover.JPEG?v=7.7.41",
    "assets/ui/guidebook_cover.webp?v=7.7.41",
    "assets/ui/icons/guidebook_cover.png?v=7.7.41",
    "assets/ui/icons/guidebook_cover.jpg?v=7.7.41",
    "assets/ui/icons/guidebook_cover.jpeg?v=7.7.41"
  ].join("|");

  const PAGES = [
    // 0: Cover
    {
      tab: "Cover",
      html: () => `
        <div class="cx-cover-art-stage" id="cx-cover-art-stage">
          <div class="cx-cover-art-box">
            <img
              class="cx-cover-art-img"
              src="assets/ui/guidebook_cover.png?v=7.7.41"
              alt="The Astral Cloud — Adventurer's Field Guidebook"
              data-fallbacks="${GUIDE_COVER_FALLBACKS}"
              onload="var w=document.querySelector('#modal-codex .cx-book-wrap');if(w)w.classList.add('has-cover-art');"
              onerror="var l=(this.dataset.fallbacks||'').split('|').filter(Boolean);if(l.length){this.dataset.fallbacks=l.slice(1).join('|');this.src=l[0];}else{var st=document.getElementById('cx-cover-art-stage');if(st)st.style.display='none';var fb=document.getElementById('cx-cover-fallback');if(fb)fb.style.display='flex';var w=document.querySelector('#modal-codex .cx-book-wrap');if(w)w.classList.remove('has-cover-art');}"
            />
            <button type="button" class="cx-cover-body-hit" data-cx-go="1" title="Tap Cover to Open Guidebook" aria-label="Open Guidebook">
              <span class="cx-cover-tap-pill">TAP TO OPEN ▶</span>
            </button>
            ${GUIDE_TAB_RANGES.map(([pIdx, lbl, y0, y1]) => `<button type="button" class="cx-cover-tab-hit" data-cx-go="${pIdx}" title="${lbl}" aria-label="Open ${lbl}" style="top:${y0}%;height:${(y1 - y0).toFixed(2)}%;"></button>`).join("")}
          </div>
        </div>
        <div class="cx-cover" id="cx-cover-fallback" style="display:none;">
          <div class="cx-cover-crest">☁️</div>
          <div class="cx-cover-kicker">ORIN'S STAR-CHART UPLINK</div>
          <h1 class="cx-cover-title">THE<br>ASTRAL<br>CLOUD</h1>
          <div class="cx-cover-rule"></div>
          <p class="cx-cover-sub">Adventurer's Field Guidebook to the Five Realms, Elemental Matrix, Combat Synergies, Forge &amp; Icon Codex</p>
          <button type="button" class="cx-open-btn" data-cx-go="1">TAP TO OPEN ▶</button>
        </div>
      `
    },
    // 1: Table of Contents
    {
      tab: "TOC",
      html: () => `
        <div class="cx-chapter-kicker">ASTRAL CLOUD ARCHIVE</div>
        <h2 class="cx-h2">Guidebook Contents</h2>
        <div class="cx-toc-list">
          <button type="button" class="cx-toc-row" data-cx-go="2"><span>I. The Mission &amp; The Board</span><b>p. 3</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="3"><span>II. Meet the Elementals</span><b>p. 4</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="4"><span>III. Turn-Based Combat</span><b>p. 5</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="5"><span>IV. The Elemental Matrix</span><b>p. 6</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="6"><span>V. Primers &amp; Detonators</span><b>p. 7</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="7"><span>VI. Limit Breaks (300 LB)</span><b>p. 8</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="8"><span>VII. Statuses &amp; Tenacity</span><b>p. 9</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="9"><span>VIII. Shops, Chests &amp; Events</span><b>p. 10</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="10"><span>IX. The Astral Blacksmith</span><b>p. 11</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="11"><span>X. The Other Realm</span><b>p. 12</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="12"><span>XI. Board Tile &amp; Icon Codex</span><b>p. 13</b></button>
        </div>
        <p class="cx-tip">💡 Swipe left/right or tap the chapter tabs along the right edge to flip pages. Tap <b>The Aetherguard Encyclopedia</b> bookshelf button on the board for your 10 Collector's Volumes!</p>
      `
    },
    // 2: The Mission & The Board
    {
      tab: "Board",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER I</div>
        <h2 class="cx-h2">The Mission &amp; The Board</h2>
        <p class="cx-p">Journey across <strong>5 Elemental Realms</strong>—from the sunlit <em>Verdant Wilds</em> to <em>The Void Citadel</em>—to reach <strong>Tile 100</strong> on each board and defeat its Sovereign Guardian.</p>
        <div class="cx-grid-2">
          <div class="cx-mini-card"><b>🎲 Rolling (1d6)</b><span>Tap the die button to roll 1d6 and step forward tile by tile (+6 base XP per tile).</span></div>
          <div class="cx-mini-card"><b>🔱 Split Paths</b><span>At fork tiles, tap a pulsing blue tile on the map (or choose A/B) to pick your route.</span></div>
          <div class="cx-mini-card"><b>⚔️ Battle / Elite</b><span>Defeat realm foes for XP, Rubies, weapons, armor, ingredients, and Mastery Relics.</span></div>
          <div class="cx-mini-card"><b>🎁 Chest / Rest</b><span>Loot treasure chests for gear &amp; Rubies, or rest at Campfires to recover HP/MP.</span></div>
          <div class="cx-mini-card"><b>🛒 Shop / Peddler</b><span>Spend Rubies at Barnaby's Emporium or brave the Mysterious Peddler's bargains.</span></div>
          <div class="cx-mini-card"><b>✨ Astral Events</b><span>Draw from the 60-card Event Deck and roll a d20 to test your fate.</span></div>
        </div>
      `
    },
    // 3: Meet the Party
    {
      tab: "Party",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER II</div>
        <h2 class="cx-h2">Meet the Elementals</h2>
        <p class="cx-p">Each hero brings distinct elements, weapons, and a base <strong>Tenacity</strong> rating that governs single-target enemy hate:</p>
        <div class="cx-hero-list">
          <div class="cx-hero-row">
            <img src="assets/heroes/portraits/portrait_mal.png" alt="Mal" onerror="this.style.display='none'" />
            <div><b>Mal — Radiant Vanguard</b><div class="cx-tag-row"><span>Fire / Holy / Radiation</span><span>Tenacity: 25</span></div><p>Frontline bruiser and clever strategist. Masters critical strikes and heavy solar blades.</p></div>
          </div>
          <div class="cx-hero-row">
            <img src="assets/heroes/portraits/portrait_gen.png" alt="Gen" onerror="this.style.display='none'" />
            <div><b>Gen — Frostwind Ranger</b><div class="cx-tag-row"><span>Water / Wind / Ice</span><span>Tenacity: 15</span></div><p>Swift ranged striker with high speed and evasion. Keeps foes frozen and off-balance.</p></div>
          </div>
          <div class="cx-hero-row">
            <img src="assets/heroes/portraits/portrait_beefstew.png" alt="Beefstew" onerror="this.style.display='none'" />
            <div><b>Beefstew — Thunderstone Sentinel</b><div class="cx-tag-row"><span>Earth / Lightning</span><span>Tenacity: 45</span></div><p>Immovable main tank who draws enemy focus, shields the party, and shatters armor.</p></div>
          </div>
          <div class="cx-hero-row">
            <img src="assets/heroes/portraits/portrait_lambchop.png" alt="Lambchop" onerror="this.style.display='none'" />
            <div><b>Lambchop — Voidweaver Cleric</b><div class="cx-tag-row"><span>Dark / Void</span><span>Tenacity: 10</span></div><p>Party healer and void caster. Keeps the team alive while siphoning life and mana.</p></div>
          </div>
        </div>
      `
    },
    // 4: Turn-Based Combat
    {
      tab: "Combat",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER III</div>
        <h2 class="cx-h2">Turn-Based Combat</h2>
        <p class="cx-p">Turn order is determined by each unit's <strong>SPD</strong> stat. Tap <strong>⚡ ACTION</strong> on your hero's turn to open the command tree:</p>
        <ul class="cx-ul">
          <li><strong>1. Attack:</strong> Choose <em>Regular</em> (100% DMG, +15 LB) or <em>Accurate</em> (50% DMG, +50 ACC, +10 LB).</li>
          <li><strong>2. Spells:</strong> Spend MP for elemental magic, heals, cleanses, Primers, and Detonators.</li>
          <li><strong>3. Limit:</strong> Unleash charged Limit Breaks at 100 / 200 / 300 LB.</li>
          <li><strong>4. Defend:</strong> Halve incoming damage until next turn, +10 LB, and +4 MP.</li>
          <li><strong>5. Items:</strong> Use potions, elixirs, revives, or tactical items.</li>
          <li><strong>6. Flee:</strong> Escape standard battles (blocked on Bosses &amp; Superbosses).</li>
        </ul>
        <div class="cx-callout"><b>🎲 d20 Criticals:</b> Every strike rolls a d20. <strong>Nat 20</strong> lands a <strong>2.0× Super Crit</strong> (+20 LB). <strong>Nat 1</strong> triggers a <strong>1.5× Crit</strong>!</div>
      `
    },
    // 5: Elemental Matrix
    {
      tab: "Elem",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER IV</div>
        <h2 class="cx-h2">The Elemental Matrix</h2>
        <p class="cx-p">Exploiting an enemy's weakness deals <strong>1.5× damage</strong>. Hitting a resistant element deals <strong>0.5× damage</strong>. Tap any enemy in combat to inspect its Bestiary card!</p>
        <table class="cx-table">
          <thead><tr><th>Attack</th><th>1.5× Strong vs</th><th>0.5× Weak vs</th></tr></thead>
          <tbody>
            <tr><td>🔥 Fire</td><td>Wind, Dark</td><td>Water, Earth</td></tr>
            <tr><td>💧 Water</td><td>Fire, Earth</td><td>Wind, Lightning</td></tr>
            <tr><td>🌍 Earth</td><td>Fire, Lightning</td><td>Water, Void</td></tr>
            <tr><td>💨 Wind</td><td>Water, Void</td><td>Fire, Lightning</td></tr>
            <tr><td>⚡ Lightning</td><td>Water, Wind</td><td>Earth, Dark</td></tr>
            <tr><td>✨ Holy</td><td>Dark, Void</td><td><em>None</em></td></tr>
            <tr><td>🌑 Dark</td><td>Holy, Lightning</td><td>Fire</td></tr>
            <tr><td>🌀 Void</td><td>Earth, Holy</td><td>Wind</td></tr>
            <tr><td><strong>❄️ Ice</strong> <em>(Asc.)</em></td><td>Fire, Earth, Wind</td><td><em>None</em></td></tr>
            <tr><td><strong>☢️ Rad.</strong> <em>(Asc.)</em></td><td>Holy, Dark, Void</td><td><em>None</em></td></tr>
          </tbody>
        </table>
        <p class="cx-tip">Every combat arena also boosts 2 elements (+10% to +15% DMG) shown in the top-right chip.</p>
      `
    },
    // 6: Primers & Detonators
    {
      tab: "Combos",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER V</div>
        <h2 class="cx-h2">Primers &amp; Detonators</h2>
        <p class="cx-p">Hitting an enemy with an elemental skill leaves an active <strong>Primer</strong> on them (glowing aura + badge). Following up with a <em>different</em> element <strong>Detonates</strong> the combo for <strong>1.30×–1.50× bonus damage</strong> and extra Limit Gauge!</p>
        <div class="cx-callout">
          <b>Why It Matters Against Superbosses:</b><br>
          When an Other Realm Sovereign activates its Phase 2 <em>Astral Barrier</em>, <strong>Primer Detonations shred that shield at 2.5× speed!</strong>
        </div>
        <ul class="cx-ul">
          <li><strong>Step 1:</strong> Cast a <em>Primer</em> spell (e.g., Mal's Fire or Gen's Ice).</li>
          <li><strong>Step 2:</strong> Switch heroes and strike with a different element (e.g., Lightning or Void).</li>
          <li><strong>Step 3:</strong> Enjoy massive bonus damage, +5 LB, and bonus combo statuses.</li>
        </ul>
      `
    },
    // 7: Limit Breaks
    {
      tab: "Limit",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER VI</div>
        <h2 class="cx-h2">Limit Breaks (300 LB)</h2>
        <p class="cx-p">Your party builds a personal 3-tier Limit Gauge up to <strong>300 LB</strong>. Charge it by attacking (+15), defending (+10), taking hits (+10 to +20), critting (+20), or triggering Primers (+5).</p>
        <div class="cx-grid-1">
          <div class="cx-mini-card"><b>Tier 1 — Normal Limit (100 LB)</b><span>High-impact burst strike or utility opener (3.2×–3.5× power).</span></div>
          <div class="cx-mini-card"><b>Tier 2 — Super Limit (200 LB)</b><span>Secondary-element AoE or party-wide Stone Guard barrier (3.8×–4.2× power).</span></div>
          <div class="cx-mini-card"><b>Tier 3 — Hyper Limit (300 LB)</b><span>Devastating sub-element overdrive (5.8×–6.5× power) with full cut-in!</span></div>
        </div>
      `
    },
    // 8: Status Effects & Tenacity
    {
      tab: "Status",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER VII</div>
        <h2 class="cx-h2">Statuses &amp; Tenacity</h2>
        <p class="cx-p">Key battlefield statuses to watch for on both allies and enemies:</p>
        <ul class="cx-ul">
          <li><strong>Burn / Irradiate / Poison:</strong> Deals damage at the end of the target's turn (DoTs).</li>
          <li><strong>Freeze:</strong> Increases incoming magic damage taken.</li>
          <li><strong>Stun:</strong> Target skips their next turn. <em>Diminishing Returns:</em> after 2 stuns on an enemy, they briefly gain Immunity +3/+2/+1 before resetting.</li>
          <li><strong>Void Hex:</strong> Reduces DEF/M.RES by 25% and drains MP.</li>
          <li><strong>Stone Guard / Null Ward:</strong> Grants a protective barrier or blocks 1 negative status.</li>
        </ul>
        <div class="cx-callout"><b>🛡️ Tenacity (Mob Hate):</b> On Standard, Veteran, and Ascendant difficulties, single-target enemies weight their attacks by each living hero's Tenacity. Beefstew (45) naturally absorbs most hits!</div>
      `
    },
    // 9: Shops, Chests & Events
    {
      tab: "World",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER VIII</div>
        <h2 class="cx-h2">Shops, Chests &amp; Events</h2>
        <ul class="cx-ul">
          <li><strong>Barnaby's Emporium:</strong> 6-tab shop at Tiles 25, 50, and 75 for Weapons, Armor, Luxury Mastery Relics, Consumables, Pantry staples, and Recipes.</li>
          <li><strong>Hearth Kitchen Cooking:</strong> Cook 3-ingredient recipes into 1★–3★ dishes stored in your Bag, then eat them from your Bag whenever you want a combat buff!</li>
          <li><strong>The Mysterious Peddler:</strong> Offers 1 unowned Mastery Relic per visit—choose between the clean <em>Ruby Toll</em> or the dangerous <em>Blood Pact</em>.</li>
          <li><strong>60-Card Event Deck:</strong> Blessings, Hazards, and Wild Cards resolved with a d20 roll.</li>
        </ul>
      `
    },
    // 10: The Astral Blacksmith (Spoiler-Free + Expanded Tempering & Armory Milestone Guide)
    {
      tab: "Forge",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER IX</div>
        <h2 class="cx-h2">The Astral Blacksmith</h2>
        <p class="cx-p">After defeating a Realm Boss at Tile 100, the <strong>Astral Blacksmith</strong> awakens his anvil between boards to permanently reinforce your heroes.</p>
        <div class="cx-callout">
          <b>Slot-Bound Tempering (Persists Forever)</b><br>
          Tempers bind directly to a hero's <strong>equipment slot</strong> (Weapon, Head, Chest, Gloves, Legs, Feet, Cloak, Neck, Ring 1, and Ring 2)—never to a single item. Swapping to stronger gear or starting a New Game+ run keeps 100% of your forged ranks!
        </div>
        <table class="cx-table" style="margin-bottom:8px;">
          <thead><tr><th>Rank</th><th>Cost</th><th>Flat Bonus</th><th>Slot %</th></tr></thead>
          <tbody>
            <tr><td><strong>+1</strong> Apprentice</td><td>◆ 50</td><td>+4 Pri / +2 Sec</td><td>+3%</td></tr>
            <tr><td><strong>+2</strong> Tempered</td><td>◆ 125</td><td>+8 Pri / +4 Sec</td><td>+6%</td></tr>
            <tr><td><strong>+3</strong> Runed</td><td>◆ 250</td><td>+12 Pri / +6 Sec</td><td>+9%</td></tr>
            <tr><td><strong>+4</strong> Masterwork</td><td>◆ 450</td><td>+16 Pri / +8 Sec</td><td>+12%</td></tr>
            <tr><td><strong>+5</strong> Sovereign</td><td>◆ 750</td><td>+20 Pri / +10 Sec</td><td>+15%</td></tr>
          </tbody>
        </table>
        <div style="font-family:system-ui,sans-serif;font-size:0.60rem;font-weight:900;color:#8a5a18;margin:4px 0 3px;">🏛️ PERSISTENT ARMORY MILESTONES (468 PIECES)</div>
        <ul class="cx-ul" style="margin-bottom:4px;">
          <li><strong>25% (117 pcs):</strong> +10% Ruby Drops &amp; +100 Starting Rubies.</li>
          <li><strong>50% (234 pcs):</strong> +15% Ruby Drops; start runs with 1 Loaded 1d6 &amp; 1 Overdrive Core.</li>
          <li><strong>75% (351 pcs):</strong> +20% Ruby Drops; Battle 1 begins with +25% Limit Gauge.</li>
          <li><strong>100% (468 pcs):</strong> +30% Ruby Drops &amp; +1 Free Weapon Slot Temper on all 4 Heroes.</li>
        </ul>
      `
    },
    // 11: The Other Realm (Spoiler-Free)
    {
      tab: "Rift",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER X</div>
        <h2 class="cx-h2">The Other Realm</h2>
        <p class="cx-p">Whispers speak of a quiet pocket between the boards known as <strong>The Other Realm</strong>—where Archivist Orin tends his study and watches over four sealed islands.</p>
        <div class="cx-callout">
          <b>??? — Sealed Mysteries</b><br>
          Very little is recorded about what waits behind those seals. Visit <strong>Orin's Study</strong> (tap the cottage in the lower-left of The Other Realm) as your journey unfolds to hear what rumors he has uncovered.
        </div>
        <p class="cx-tip">Good luck, Elementals!</p>
      `
    },
    // 12: Board Tile Legend & Icon Codex
    {
      tab: "Icons",
      html: () => {
        const groups = [
          {
            title: "Board Tile Legend",
            items: [
              ["tile_safe", "🌿", "Safe / Waypoint Tile", "Quiet trail & fork junction tile (+6 base XP per step). Restores +25% HP & MP on Story difficulty."],
              ["tile_battle", "⚔️", "Battle Tile", "Standard realm monster encounter for XP, Rubies, gear, and wild cooking ingredients."],
              ["tile_elite", "🔥", "Elite / Miniboss Tile", "Fiercer realm champion guarding higher-tier weapons, armor, Mastery Relics, and bonus Rubies."],
              ["tile_chest", "🎁", "Treasure Chest Tile", "Free board loot cache with Rubies, equipment, or items (board Chest tiles never spawn Mimics)."],
              ["tile_rest", "⛺", "Campfire Sanctuary Tile", "Safe hearth to rest around the Astral Flame and recover party HP & MP."],
              ["tile_event", "✨", "Astral Event Tile", "Draw from the 60-card Event Deck (Blessings, Hazards, Wild Magic, or Peddler) and roll 1d20."],
              ["tile_shop", "🛒", "Barnaby's Emporium Tile", "Mandatory Stop (Tiles 25, 50 & 75—halts remaining steps) for gear, relics, items, pantry & recipes."],
              ["tile_boss", "👑", "Realm Boss Tile (Tile 100)", "Mandatory Stop against the board's Sovereign Warden; victory awakens the Astral Blacksmith's Forge."],
              ["token_shared_party", "🛡️", "Party Token & Gold Ring", "Marks your party's active position on the map, highlighted with a glowing gold ring."],
              ["ui_fork", "🔱", "Split-Path Fork & Blue Rings", "Gold path lines mark upcoming forks; pulsing blue rings highlight valid next tiles to tap."]
            ]
          },
          {
            title: "Elements",
            items: [
              ["elem_fire", "🔥", "Fire", "Strong vs Wind/Dark; weak vs Water/Earth."],
              ["elem_water", "💧", "Water", "Strong vs Fire/Earth; weak vs Wind/Lightning."],
              ["elem_ice", "❄️", "Ice (Ascendant)", "Strong vs Fire/Earth/Wind; 0 weaknesses."],
              ["elem_earth", "🌍", "Earth", "Strong vs Fire/Lightning; weak vs Water/Void."],
              ["elem_wind", "💨", "Wind", "Strong vs Water/Void; weak vs Fire/Lightning."],
              ["elem_lightning", "⚡", "Lightning", "Strong vs Water/Wind; weak vs Earth/Dark."],
              ["elem_holy", "✨", "Holy", "Strong vs Dark/Void; 0 weaknesses."],
              ["elem_radiation", "☢️", "Radiation (Ascendant)", "Strong vs Holy/Dark/Void; applies DoT burn."],
              ["elem_dark", "🌑", "Dark", "Strong vs Holy/Lightning; weak vs Fire."],
              ["elem_void", "🌀", "Void", "Strong vs Earth/Holy; weak vs Wind."]
            ]
          },
          {
            title: "HUD & Navigation",
            items: [
              ["ui_cloud", "☁️", "The Astral Cloud", "Opens Orin's Field Guidebook & rule reference."],
              ["ui_encyclopedia_icon", "📚", "Aetherguard Encyclopedia", "Opens the 10-Volume Collector's Tomes."],
              ["ui_bag", "🎒", "Inventory / Bag", "Weapons, armor, accessories, cooked meals, items & relics."],
              ["ui_party", "🛡️", "Party / Armory", "Tap Party or any hero portrait to open Character Sheets."],
              ["ui_forge", "🔨", "Astral Forge", "Permanent slot tempering (+1 to +5 Sovereign)."],
              ["ui_other_realm", "🌌", "The Other Realm", "Portal to Orin's Study & the 4 sealed havens."],
              ["ui_mimic", "🎁", "Mimic", "A disguised chest encountered via Event cards that ambushes the party."]
            ]
          },
          {
            title: "Equipment Slots",
            items: [
              ["slot_weapon", "⚔️", "Weapon", "Hero's primary armament & passive trigger."],
              ["slot_head", "👑", "Head", "Helm or crown slot (DEF/M.RES/HP)."],
              ["slot_chest", "🛡️", "Chest", "Main armor piece (P.DEF/HP)."],
              ["slot_gloves", "🧤", "Gloves", "Hands slot (STR/ACC)."],
              ["slot_legs", "🦵", "Legs", "Greaves slot (P.DEF/SPD)."],
              ["slot_boots", "🥾", "Boots", "Feet slot (SPD/EVA)."],
              ["slot_cloak", "🧥", "Cloak", "Accessory slot (M.DEF/EVA)."],
              ["slot_neck", "📿", "Neck", "Amulet slot (INT/WIS)."],
              ["slot_ring1", "💍", "Ring 1 / 2", "Accessory ring slots for bonus stats."],
              ["slot_relic1", "🔮", "Relic 1 / 2", "Personal Mastery Relic slots (2 per hero)."],
              ["slot_consumable", "🧪", "Consumable", "Potions, cooked dishes, revives & board utilities."]
            ]
          }
        ];

        const resolveLegendCandidates = (slug) => {
          if (slug.startsWith("tile_")) {
            return [
              `assets/tiles/${slug}.png`,
              `assets/boards/${slug}.png`,
              `assets/ui/${slug}.png`,
              `assets/ui/icons/${slug}.png`
            ];
          }
          if (slug === "token_shared_party") {
            return [
              "assets/tokens/token_shared_party.png",
              "assets/tokens/party_token.png",
              "assets/ui/token_shared_party.png",
              "assets/ui/icons/ui_party.png"
            ];
          }
          if (slug === "ui_mimic") {
            return [
              "assets/ui/icons/ui_mimic.png",
              "assets/enemies/enemy_mimic.png",
              "assets/npcs/npc_18_gilded_mimic.png",
              "assets/ui/icons/mimic.png"
            ];
          }
          if (slug === "ui_encyclopedia_icon") {
            return [
              "assets/ui/icons/ui_encyclopedia_icon.png",
              "assets/ui/icons/ui_guidebook_icon.png"
            ];
          }
          return [`assets/ui/icons/${slug}.png`];
        };

        const renderRow = ([slug, emoji, name, desc]) => {
          const cands = resolveLegendCandidates(slug);
          const isTile = slug.startsWith("tile_") || slug === "token_shared_party";
          return `
            <div class="cx-hero-row" style="padding:4px 6px;gap:8px;">
              ${renderSmartImgHtml(cands, {
                alt: name,
                style: isTile
                  ? "width:32px;height:32px;border-radius:50%;object-fit:contain;background:rgba(15,23,42,0.18);border:1px solid rgba(138,90,24,0.45);flex-shrink:0;"
                  : "width:28px;height:28px;border-radius:6px;object-fit:contain;background:rgba(15,23,42,0.12);border:1px solid rgba(138,90,24,0.35);flex-shrink:0;",
                fallbackGlyph: emoji
              })}
              <div style="min-width:0;">
                <b style="font-size:0.72rem;color:#2b1606;">${name}</b>
                <p style="margin:1px 0 0;font-size:0.64rem;line-height:1.25;">${desc}</p>
              </div>
            </div>
          `;
        };

        return `
          <div class="cx-chapter-kicker">CHAPTER XI</div>
          <h2 class="cx-h2">Board Tile &amp; Icon Codex</h2>
          <p class="cx-p">Quick reference for every carved board tile medallion, map marker, element, and symbol across the realms:</p>
          ${groups.map(g => `
            <div style="font-family:system-ui,sans-serif;font-size:0.62rem;font-weight:900;letter-spacing:1.2px;color:#8a5a18;margin:7px 0 4px;text-transform:uppercase;">${g.title}</div>
            <div class="cx-hero-list" style="gap:4px;">${g.items.map(renderRow).join("")}</div>
          `).join("")}
        `;
      }
    }
  ];

  // ==================== STYLES ====================
  function injectStyles() {
    if (document.getElementById("codex-styles")) return;
    const style = document.createElement("style");
    style.id = "codex-styles";
    style.textContent = `
      #modal-codex { position:fixed; inset:0; z-index:125; background:rgba(3,6,14,0.82); display:none; align-items:center; justify-content:center; padding:10px; backdrop-filter:blur(4px); }
      .cx-book-wrap { position:relative; width:100%; max-width:430px; height:min(88vh, 720px); perspective:1400px; display:flex; align-items:stretch; }
      .cx-tome { position:relative; flex:1; min-width:0; background:linear-gradient(135deg,#2a1b12 0%,#1a110b 100%); border:3px solid #b48a3e; border-radius:10px 16px 16px 10px; padding:7px 5px 7px 10px; box-shadow:0 20px 55px rgba(0,0,0,0.85), inset 6px 0 14px rgba(0,0,0,0.65); display:flex; flex-direction:column; overflow:hidden; }
      .cx-spine { position:absolute; left:0; top:0; bottom:0; width:10px; background:linear-gradient(90deg,#120b07,#4f361a,#1b1109); border-right:1px solid rgba(251,191,36,0.4); }
      .cx-shelf-bar { display:flex; gap:4px; overflow-x:auto; padding:0 2px 6px; margin:0 0 4px; -webkit-overflow-scrolling:touch; scrollbar-width:none; }
      .cx-shelf-bar::-webkit-scrollbar { display:none; }
      .cx-shelf-btn { flex-shrink:0; background:rgba(15,23,42,0.88); border:1px solid #8a5a18; color:#e7d5ad; border-radius:6px; padding:5px 8px; font-size:0.60rem; font-weight:800; cursor:pointer; white-space:nowrap; }
      .cx-shelf-btn.active { background:linear-gradient(180deg,#f59e0b,#b45309); border-color:#fef08a; color:#fff; }
      .cx-back-cover-btn { background:rgba(42,27,18,0.10); border:1px solid #8a5a18; color:#5a2e08; border-radius:999px; padding:2px 8px; font-family:system-ui,sans-serif; font-size:0.54rem; font-weight:900; letter-spacing:0.5px; cursor:pointer; flex-shrink:0; }
      .cx-back-cover-btn:active { background:#8a5a18; color:#fffbeb; }

      /* Ornate Book Chapter Headers & Chapter Jump Ribbon */
      .cx-book-ch-head { margin-bottom:9px; text-align:center; }
      .cx-book-ch-top { display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px; }
      .cx-book-count-pill { font-family:system-ui,sans-serif; font-size:0.55rem; font-weight:900; color:#5a2e08; background:rgba(180,138,62,0.22); border:1px solid rgba(138,90,24,0.45); border-radius:999px; padding:1px 7px; }
      .cx-book-ch-title { margin:2px 0 3px; font-family:'Cinzel',Georgia,'Times New Roman',serif; font-size:1.12rem; font-weight:800; color:#2b1606; letter-spacing:0.55px; line-height:1.18; }
      .cx-book-flourish { display:flex; align-items:center; justify-content:center; gap:8px; color:#9a6b21; font-size:0.66rem; margin:2px 0 5px; }
      .cx-book-flourish::before, .cx-book-flourish::after { content:""; flex:1; max-width:95px; height:1.5px; background:linear-gradient(90deg,transparent,rgba(138,90,24,0.62),transparent); }
      .cx-book-ch-sub { margin:0 0 6px; font-size:0.72rem; font-style:italic; color:#4f3314; line-height:1.34; }
      .cx-vol-chapter-ribbon { display:flex; gap:4px; overflow-x:auto; justify-content:flex-start; padding:2px 1px 4px; margin-top:4px; -webkit-overflow-scrolling:touch; scrollbar-width:none; border-bottom:1px solid rgba(138,90,24,0.28); }
      .cx-vol-chapter-ribbon::-webkit-scrollbar { display:none; }
      .cx-vol-ch-pill { flex-shrink:0; padding:3px 8px; border-radius:999px; border:1px solid rgba(138,90,24,0.55); background:rgba(255,255,255,0.42); color:#3b210a; font-family:system-ui,sans-serif; font-size:0.56rem; font-weight:800; cursor:pointer; white-space:nowrap; }
      .cx-vol-ch-pill.active { background:linear-gradient(180deg,#92400e,#5a2506); border-color:#d97706; color:#fef3c7; box-shadow:0 1px 4px rgba(0,0,0,0.22); }

      /* Smart Image & Glyph Fallback */
      .cx-smart-img { opacity:0.15; transition:opacity 0.18s ease; }
      .cx-smart-img.is-ready { opacity:1; }
      .cx-img-glyph-fb { width:32px; height:32px; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }

      /* Full-Card Event Binder Slots (Transparent Outline When Undiscovered -> Full Card PNG When Discovered) */
      .cx-binder-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:6px; }
      .cx-binder-slot { position:relative; aspect-ratio:3 / 4.15; min-height:178px; background:transparent; border:1.75px dashed rgba(122,78,20,0.58); border-radius:9px; padding:8px; text-align:center; display:flex; flex-direction:column; align-items:center; justify-content:center; overflow:hidden; box-sizing:border-box; }
      .cx-binder-slot.unowned-outline::before { content:""; position:absolute; inset:5px; border:1px solid rgba(138,90,24,0.22); border-radius:6px; pointer-events:none; }
      .cx-binder-outline-num { font-family:'Cinzel',Georgia,serif; font-size:0.72rem; font-weight:700; letter-spacing:1.1px; color:rgba(90,46,8,0.78); }
      .cx-binder-slot.owned { padding:0; border:2px solid #b48a3e; background:#140d08; box-shadow:0 4px 12px rgba(0,0,0,0.32); }
      .cx-binder-slot.owned::after { content:""; position:absolute; inset:0; background:linear-gradient(125deg,rgba(255,255,255,0.20) 0%,transparent 42%); pointer-events:none; z-index:3; }
      .cx-binder-full-art { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; z-index:1; }
      .cx-binder-caption { position:absolute; left:0; right:0; bottom:0; z-index:2; padding:18px 6px 6px; background:linear-gradient(180deg,rgba(8,5,3,0) 0%,rgba(8,5,3,0.82) 42%,rgba(8,5,3,0.95) 100%); display:flex; flex-direction:column; align-items:center; gap:1px; }
      .cx-binder-name { font-size:0.64rem; font-weight:800; color:#fef3c7; line-height:1.15; text-shadow:0 1px 3px #000; }
      .cx-binder-id { font-family:system-ui,sans-serif; font-size:0.53rem; color:#fbbf24; font-weight:800; letter-spacing:0.5px; }

      /* Fancy Readable Fantasy Honorific Title Cards (Vol. VII Ch. 3) */
      .cx-title-card { background:rgba(255,252,243,0.68); border:1.5px solid rgba(164,118,43,0.65); border-radius:8px; padding:7px 7px 6px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:4px; box-shadow:inset 0 0 10px rgba(180,138,62,0.12); min-height:58px; }
      .cx-title-card.locked { background:transparent; border:1.5px dashed rgba(138,90,24,0.42); box-shadow:none; opacity:0.65; }
      .cx-title-plaque { width:100%; box-sizing:border-box; padding:4px 6px; border-radius:6px; border:1.25px solid #d4a64a; font-family:'Cinzel',Georgia,'Times New Roman',serif; font-size:0.63rem; font-weight:700; letter-spacing:0.35px; line-height:1.22; text-shadow:0 1px 3px rgba(0,0,0,0.92); box-shadow:inset 0 1px 0 rgba(255,255,255,0.22), 0 2px 5px rgba(0,0,0,0.18); word-break:keep-all; overflow-wrap:break-word; }
      .cx-title-plaque.is-plat { background-size:200% 100% !important; animation:cxPlatShimmer 4.5s ease-in-out infinite; }
      @keyframes cxPlatShimmer { 0%,100% { background-position:0% 50%; } 50% { background-position:100% 50%; } }
      .cx-title-plaque-locked { font-family:'Cinzel',Georgia,serif; font-size:0.64rem; font-weight:700; color:#7c531d; letter-spacing:1.2px; }
      .cx-title-buff { font-family:Georgia,'Times New Roman',serif; font-size:0.57rem; font-style:italic; color:#3f2610; line-height:1.22; }

      .cx-topbar { display:flex; justify-content:space-between; align-items:center; padding:0 2px 6px; color:#f3d28e; font-size:0.66rem; font-weight:800; letter-spacing:0.7px; }
      .cx-close-btn { background:rgba(15,23,42,0.8); border:1px solid #b48a3e; color:#fef08a; border-radius:8px; padding:3px 9px; font-weight:900; cursor:pointer; }
      .cx-page-stage { position:relative; flex:1; transform-style:preserve-3d; overflow:hidden; border-radius:8px; }
      .cx-page-bg-layer { display:none; position:absolute; inset:0; background-image:var(--cx-page-bg-img); background-size:108.5% 100%; background-position:right center; background-repeat:no-repeat; pointer-events:none; z-index:0; border-radius:8px; }
      .cx-book-wrap.has-page-bg-art:not(.is-cover-page):not(.is-vol-cover) .cx-page-bg-layer { display:block; }
      .cx-page { position:absolute; inset:0; z-index:1; background:radial-gradient(circle at 20% 10%,#f8eed4 0%,#ebd9ad 62%,#dfc68e 100%); color:#2b1d0e; padding:12px 11px 14px; overflow-y:auto; transform-origin:left center; transition:transform 0.42s cubic-bezier(0.22,0.61,0.36,1), opacity 0.28s ease; box-shadow:inset 10px 0 18px rgba(92,62,22,0.14); border:1px solid rgba(120,86,38,0.35); font-family:Georgia, 'Times New Roman', serif; }
      .cx-book-wrap.has-page-bg-art:not(.is-cover-page):not(.is-vol-cover) .cx-page { background:transparent; box-shadow:none; border-color:rgba(120,86,38,0.22); padding:20px 16px 22px 16px; }
      .cx-book-wrap.has-page-bg-art:not(.is-cover-page):not(.is-vol-cover) .cx-page.flip-out-next,
      .cx-book-wrap.has-page-bg-art:not(.is-cover-page):not(.is-vol-cover) .cx-page.flip-out-prev { background-image:var(--cx-page-bg-img); background-size:108.5% 100%; background-position:right center; }
      .cx-page.flip-out-next { transform:rotateY(-85deg); opacity:0; }
      .cx-page.flip-out-prev { transform:rotateY(55deg); opacity:0; }
      .cx-page.flip-in { animation:cxPageIn 0.34s ease; }
      @keyframes cxPageIn { from { opacity:0.2; transform:scale(0.985); } to { opacity:1; transform:scale(1); } }

      /* Guidebook, Front Volume Covers & Back Volume Covers */
      .cx-cover { width:100%; height:100%; box-sizing:border-box; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; background:linear-gradient(160deg,#2e1a12 0%,#1a0f0a 65%,#120a07 100%); color:#f7e2a8; border-radius:10px; border:2.5px solid #d4a64a; padding:18px; box-shadow:inset 0 0 28px rgba(0,0,0,0.65); position:relative; }
      .cx-cover.is-back-fallback { border-radius:14px 8px 8px 14px; box-shadow:inset -12px 0 24px rgba(0,0,0,0.75), inset 0 0 28px rgba(0,0,0,0.55); }
      .cx-back-seal-ring { width:84px; height:84px; border-radius:50%; border:2px solid rgba(251,191,36,0.55); background:rgba(0,0,0,0.28); display:flex; align-items:center; justify-content:center; font-size:2rem; box-shadow:0 0 20px rgba(0,0,0,0.6), inset 0 0 14px rgba(251,191,36,0.18); margin-bottom:10px; }
      .cx-cover-art-stage { width:100%; height:100%; display:flex; align-items:center; justify-content:center; }
      .cx-cover-art-box { position:relative; aspect-ratio:3 / 4; height:100%; max-width:100%; max-height:100%; display:flex; align-items:center; justify-content:center; border-radius:10px; overflow:hidden; box-shadow:0 18px 46px rgba(0,0,0,0.88); }
      .cx-cover-art-img { width:100%; height:100%; object-fit:fill; display:block; user-select:none; -webkit-user-drag:none; transform:scale(1.015); transform-origin:center; }
      .cx-cover-body-hit { position:absolute; left:0; top:0; bottom:0; width:90.8%; background:transparent; border:none; padding:0; cursor:pointer; }
      .cx-cover-tap-pill { position:absolute; left:50%; top:63.5%; transform:translate(-50%, -50%); white-space:nowrap; background:rgba(15,10,6,0.84); border:1.5px solid rgba(254,240,138,0.82); color:#fef08a; font-family:system-ui,sans-serif; font-size:0.63rem; font-weight:900; letter-spacing:1.1px; padding:6px 16px; border-radius:999px; box-shadow:0 5px 16px rgba(0,0,0,0.85); transition:transform 0.14s ease, background 0.14s ease; }
      .cx-cover-body-hit:active .cx-cover-tap-pill { transform:translate(-50%, -50%) scale(0.95); background:rgba(180,83,9,0.92); }
      .cx-back-cover-actions { position:absolute; left:0; right:0; bottom:7%; display:flex; flex-direction:column; align-items:center; gap:7px; z-index:4; pointer-events:none; }
      .cx-back-cover-actions button { pointer-events:auto; }
      .cx-next-vol-pill { background:linear-gradient(180deg,rgba(180,83,9,0.94),rgba(120,53,15,0.96)); border:1.5px solid #fef08a; color:#fffbeb; font-family:system-ui,sans-serif; font-size:0.63rem; font-weight:900; letter-spacing:0.9px; padding:7px 16px; border-radius:999px; cursor:pointer; box-shadow:0 6px 18px rgba(0,0,0,0.85); }
      .cx-next-vol-pill:active { transform:scale(0.96); }
      .cx-reopen-vol-pill { background:rgba(15,10,6,0.80); border:1px solid rgba(254,240,138,0.55); color:#e7d5ad; font-family:system-ui,sans-serif; font-size:0.56rem; font-weight:800; letter-spacing:0.7px; padding:4px 12px; border-radius:999px; cursor:pointer; }
      .cx-cover-tab-hit { position:absolute; right:0; width:9.2%; background:transparent; border:none; padding:0; cursor:pointer; border-radius:0 5px 5px 0; }
      .cx-cover-tab-hit:active { background:rgba(254,240,138,0.24); }

      /* Full-book cover chrome (Guidebook Page 0) */
      .cx-book-wrap.is-cover-page.has-cover-art .cx-tome { background:transparent; border-color:transparent; box-shadow:none; padding:4px 0; }
      .cx-book-wrap.is-cover-page.has-cover-art .cx-spine { display:none; }
      .cx-book-wrap.is-cover-page.has-cover-art .cx-page-stage { border-radius:10px; overflow:visible; }
      .cx-book-wrap.is-cover-page.has-cover-art .cx-page { background:transparent; border:none; box-shadow:none; padding:0; overflow:hidden; display:flex; align-items:center; justify-content:center; }
      .cx-book-wrap.is-cover-page.has-cover-art #cx-tabs { display:none !important; }

      /* Volume Front & Back Cover chrome (Zero outer margin strip + no floating pills) */
      .cx-book-wrap.is-vol-cover .cx-page-stage { border-radius:9px; background:#0c0704; }
      .cx-book-wrap.is-vol-cover .cx-page { background:transparent; border:none; box-shadow:none; padding:0; overflow:hidden; display:flex; align-items:stretch; justify-content:stretch; }
      .cx-book-wrap.is-vol-cover .cx-cover-art-stage { width:100%; height:100%; }
      .cx-book-wrap.is-vol-cover .cx-cover-art-box { width:100%; height:100%; aspect-ratio:auto; border-radius:9px; }
      .cx-book-wrap.is-vol-cover .cx-cover-art-img { width:100%; height:100%; object-fit:fill; transform:scale(1.022); transform-origin:center; }
      .cx-cover-tap-pill, .cx-back-cover-actions { display:none !important; }

      .cx-cover-crest { font-size:2.4rem; color:#fbbf24; text-shadow:0 0 18px rgba(251,191,36,0.7); margin-bottom:6px; }
      .cx-cover-kicker { font-size:0.64rem; letter-spacing:2px; color:#fbbf24; font-family:system-ui,sans-serif; font-weight:900; margin-bottom:8px; }
      .cx-cover-title { font-size:1.52rem; line-height:1.15; letter-spacing:1.2px; margin:0; text-shadow:0 3px 12px rgba(0,0,0,0.9); }
      .cx-cover-rule { width:120px; height:2px; background:linear-gradient(90deg,transparent,#fbbf24,transparent); margin:12px 0; }
      .cx-cover-sub { font-size:0.78rem; color:#e7d5ad; line-height:1.4; max-width:260px; margin:0 0 18px; font-style:italic; }
      .cx-open-btn { background:linear-gradient(180deg,#f59e0b,#b45309); border:1.5px solid #fef08a; color:#fff; font-weight:900; font-family:system-ui,sans-serif; letter-spacing:0.8px; padding:9px 18px; border-radius:999px; cursor:pointer; box-shadow:0 6px 18px rgba(0,0,0,0.5); }
      .cx-chapter-kicker { font-family:system-ui,sans-serif; font-size:0.60rem; font-weight:900; letter-spacing:1.6px; color:#8a5a18; margin-bottom:2px; text-transform:uppercase; }
      .cx-h2 { margin:0 0 8px; font-size:1.12rem; color:#2b1606; border-bottom:1.5px solid rgba(138,90,24,0.45); padding-bottom:4px; }
      .cx-p { font-size:0.77rem; line-height:1.4; margin:0 0 8px; }
      .cx-ul { margin:0 0 8px; padding-left:16px; font-size:0.74rem; line-height:1.38; }
      .cx-ul li { margin-bottom:4px; }
      .cx-ul code { background:rgba(15,23,42,0.12); padding:1px 4px; border-radius:4px; font-family:system-ui,sans-serif; font-weight:800; font-size:0.69rem; color:#0f172a; }
      .cx-tip { font-size:0.70rem; font-style:italic; color:#5b3d16; background:rgba(180,138,62,0.15); border-left:3px solid #b48a3e; padding:6px 8px; border-radius:4px; margin:8px 0 0; }
      .cx-callout { font-size:0.72rem; line-height:1.36; background:rgba(120,53,15,0.1); border:1px solid rgba(120,53,15,0.35); border-radius:8px; padding:7px 9px; margin:7px 0; }
      .cx-toc-list { display:flex; flex-direction:column; gap:5px; margin-bottom:10px; }
      .cx-toc-row { display:flex; justify-content:space-between; align-items:center; width:100%; background:rgba(255,255,255,0.42); border:1px solid rgba(138,90,24,0.35); border-radius:6px; padding:7px 10px; color:#2b1606; font-family:Georgia,serif; font-size:0.78rem; font-weight:700; cursor:pointer; }
      .cx-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:6px; }
      .cx-grid-3 { display:grid; grid-template-columns:repeat(3, 1fr); gap:5px; }
      .cx-grid-1 { display:flex; flex-direction:column; gap:6px; }
      .cx-mini-card { background:rgba(255,255,255,0.48); border:1px solid rgba(138,90,24,0.35); border-radius:7px; padding:6px 7px; display:flex; flex-direction:column; gap:2px; font-size:0.68rem; line-height:1.28; }
      .cx-mini-card b { color:#5a2e08; font-family:system-ui,sans-serif; font-size:0.68rem; }

      /* Cosmetics Frame & Full-Portrait Background Showcase Boxes */
      .cx-frame-preview-box { position:relative; width:100%; height:64px; border-radius:6px; background:rgba(15,23,42,0.90); border:1px solid rgba(71,85,105,0.55); overflow:hidden; margin-bottom:3px; display:flex; align-items:center; justify-content:center; }
      .cx-frame-preview-box img { width:100%; height:100%; object-fit:fill; display:block; }
      .cx-bg-portrait-box { position:relative; width:86px; aspect-ratio:9 / 16; border-radius:7px; background:rgba(15,23,42,0.92); border:1px solid rgba(138,90,24,0.45); overflow:hidden; margin:2px auto 4px; box-shadow:0 3px 9px rgba(0,0,0,0.28); flex-shrink:0; }
      .cx-bg-portrait-box img { width:100%; height:100%; object-fit:fill; display:block; }

      .cx-hero-list { display:flex; flex-direction:column; gap:6px; }
      .cx-hero-row { display:flex; gap:8px; align-items:center; background:rgba(255,255,255,0.44); border:1px solid rgba(138,90,24,0.35); border-radius:8px; padding:6px; }
      .cx-hero-row img { width:44px; height:44px; border-radius:8px; object-fit:cover; border:1px solid #8a5a18; background:rgba(15,23,42,0.10); flex-shrink:0; }
      .cx-hero-row b { font-size:0.74rem; color:#2b1606; }
      .cx-hero-row p { margin:2px 0 0; font-size:0.65rem; line-height:1.26; }
      .cx-tag-row { display:flex; gap:4px; flex-wrap:wrap; margin:2px 0; }
      .cx-tag-row span { font-family:system-ui,sans-serif; font-size:0.58rem; font-weight:800; background:rgba(138,90,24,0.16); color:#5a2e08; padding:1px 5px; border-radius:4px; }
      .cx-table { width:100%; border-collapse:collapse; font-size:0.66rem; margin-top:4px; }
      .cx-table th { background:rgba(138,90,24,0.22); color:#2b1606; padding:4px 5px; text-align:left; font-family:system-ui,sans-serif; border:1px solid rgba(138,90,24,0.35); }
      .cx-table td { padding:4px 5px; border:1px solid rgba(138,90,24,0.28); background:rgba(255,255,255,0.32); }
      .cx-footer { display:flex; justify-content:space-between; align-items:center; padding-top:7px; gap:8px; min-height:28px; }
      .cx-nav-btn { background:rgba(15,23,42,0.85); border:1px solid #b48a3e; color:#fef08a; border-radius:8px; padding:5px 11px; font-size:0.66rem; font-weight:800; cursor:pointer; white-space:nowrap; }
      .cx-nav-btn:disabled { opacity:0.35; cursor:default; }
      .cx-page-num { color:#e7d5ad; font-size:0.64rem; font-weight:800; text-align:center; flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .cx-tabs { display:flex; flex-direction:column; gap:3px; padding:26px 0 38px; margin-left:-2px; z-index:2; }
      .cx-tab-btn { writing-mode:vertical-rl; transform:rotate(180deg); background:#3b2615; color:#f3d28e; border:1px solid #b48a3e; border-left:none; border-radius:6px 0 0 6px; padding:6px 3px; font-size:0.55rem; font-weight:800; letter-spacing:0.6px; cursor:pointer; max-height:58px; overflow:hidden; }
      .cx-tab-btn.active { background:#d4a64a; color:#1a110b; }

      /* Tap-to-Inspect Collectible Cards & Encyclopedia Detail Popup (v7.7.50) */
      [data-cx-inspect] { cursor:pointer; transition:transform 0.12s ease, box-shadow 0.14s ease, border-color 0.14s ease; }
      [data-cx-inspect]:active { transform:scale(0.97); }
      .cx-mini-card[data-cx-inspect]:hover { box-shadow:0 3px 10px rgba(90,46,8,0.22); }
      .cx-recipe-inspect-pill { margin-top:3px; padding:2px 8px; border-radius:999px; border:1px solid rgba(138,90,24,0.72); background:rgba(255,248,231,0.9); color:#5a2e08; font-family:system-ui,sans-serif; font-size:0.50rem; font-weight:900; letter-spacing:0.4px; cursor:pointer; }
      .cx-recipe-inspect-pill.dark { background:rgba(254,240,138,0.16); border-color:#fbbf24; color:#fef08a; }
      .cx-recipe-inspect-pill:active { transform:scale(0.94); }

      #cx-inspect-backdrop { position:fixed; inset:0; z-index:145; background:rgba(4,7,16,0.85); backdrop-filter:blur(5px); -webkit-backdrop-filter:blur(5px); display:none; align-items:center; justify-content:center; padding:14px; }
      #cx-inspect-backdrop.is-open { display:flex; animation:cxInspFadeIn 0.16s ease-out; }
      @keyframes cxInspFadeIn { from { opacity:0; transform:scale(0.96); } to { opacity:1; transform:scale(1); } }
      .cx-insp-card { position:relative; width:100%; max-width:402px; max-height:87dvh; display:flex; flex-direction:column; background:radial-gradient(circle at 20% 10%,#fbf2dc 0%,#eedcb3 60%,#e0c68c 100%); color:#2b1606; border:2.5px solid #b48a3e; border-radius:14px; box-shadow:0 22px 55px rgba(0,0,0,0.92), inset 0 0 22px rgba(138,90,24,0.18); overflow:hidden; font-family:Georgia,'Times New Roman',serif; }
      .cx-insp-header { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 12px; background:linear-gradient(180deg,#2c1b10 0%,#1a0f09 100%); border-bottom:1.5px solid #b48a3e; color:#f5d996; flex-shrink:0; }
      .cx-insp-kicker { font-family:'Cinzel',Georgia,serif; font-size:0.62rem; font-weight:800; letter-spacing:1px; text-transform:uppercase; color:#fbbf24; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .cx-insp-close { background:rgba(15,23,42,0.88); border:1px solid #d4a64a; color:#fef08a; border-radius:7px; padding:3px 10px; font-family:system-ui,sans-serif; font-size:0.64rem; font-weight:900; cursor:pointer; flex-shrink:0; }
      .cx-insp-close:active { transform:scale(0.94); }
      .cx-insp-body { padding:12px 13px 16px; overflow-y:auto; -webkit-overflow-scrolling:touch; display:flex; flex-direction:column; gap:9px; }
      .cx-insp-art-stage { position:relative; width:100%; min-height:146px; padding:12px; border-radius:11px; background:radial-gradient(circle at 50% 45%,rgba(30,41,59,0.94) 0%,rgba(9,13,22,0.98) 86%); border:1.5px solid #9a6b21; box-shadow:inset 0 0 18px rgba(0,0,0,0.78), 0 4px 12px rgba(0,0,0,0.22); display:flex; align-items:center; justify-content:center; overflow:hidden; flex-shrink:0; }
      .cx-insp-art-stage.tall-card { min-height:262px; padding:8px; }
      .cx-insp-art-stage img.cxi-smart-img { width:130px; height:130px; object-fit:contain; filter:drop-shadow(0 6px 14px rgba(0,0,0,0.85)); }
      .cx-insp-art-stage.tall-card img.cxi-smart-img { width:auto; max-width:100%; height:244px; border-radius:8px; object-fit:contain; }
      .cx-insp-art-stage.frame-wide img.cxi-smart-img { width:100%; max-width:302px; height:88px; object-fit:fill; border-radius:7px; }
      .cx-insp-art-stage .cxi-glyph-fb { display:inline-flex; align-items:center; justify-content:center; width:88px; height:88px; font-size:2.9rem; color:#fde68a; filter:drop-shadow(0 4px 10px rgba(0,0,0,0.75)); }
      .cx-insp-title-block { text-align:center; display:flex; flex-direction:column; align-items:center; gap:4px; }
      .cx-insp-title { margin:0; font-family:'Cinzel',Georgia,serif; font-size:1.05rem; font-weight:900; color:#261405; line-height:1.2; letter-spacing:0.4px; }
      .cx-insp-sub { font-family:system-ui,sans-serif; font-size:0.65rem; font-weight:800; color:#6b3e11; }
      .cx-insp-badges { display:flex; flex-wrap:wrap; justify-content:center; gap:4px; margin-top:1px; }
      .cx-insp-pill { font-family:system-ui,sans-serif; font-size:0.57rem; font-weight:900; letter-spacing:0.4px; padding:2px 8px; border-radius:999px; border:1px solid rgba(138,90,24,0.55); background:rgba(255,255,255,0.65); color:#3b210a; }
      .cx-insp-sec-label { font-family:'Cinzel',Georgia,serif; font-size:0.61rem; font-weight:900; letter-spacing:0.9px; color:#7c4a12; text-transform:uppercase; border-bottom:1px solid rgba(138,90,24,0.35); padding-bottom:2px; margin-top:2px; }
      .cx-insp-stat-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:5px; }
      .cx-insp-stat-grid.cols-3 { grid-template-columns:repeat(3, minmax(0, 1fr)); }
      .cx-insp-stat-box { background:rgba(255,255,255,0.62); border:1px solid rgba(138,90,24,0.38); border-radius:7px; padding:5px 7px; display:flex; justify-content:space-between; align-items:center; gap:4px; font-family:system-ui,sans-serif; font-size:0.63rem; }
      .cx-insp-stat-box span { color:#5a3714; font-weight:700; }
      .cx-insp-stat-box b { color:#0f172a; font-weight:900; }
      .cx-insp-stat-box b.pos { color:#15803d; }
      .cx-insp-stat-box b.mastered { color:#7e22ce; font-size:0.59rem; letter-spacing:0.3px; }
      .cx-insp-effect-box { background:rgba(120,53,15,0.11); border:1.25px solid rgba(138,90,24,0.52); border-radius:8px; padding:8px 10px; font-size:0.72rem; line-height:1.38; color:#2b1606; }
      .cx-insp-set-list { display:flex; flex-direction:column; gap:5px; }
      .cx-insp-set-row { background:rgba(255,255,255,0.60); border:1px solid rgba(138,90,24,0.38); border-left:3px solid #b45309; border-radius:7px; padding:5px 8px; font-size:0.66rem; line-height:1.33; color:#2b1606; }
      .cx-insp-set-row b { font-family:system-ui,sans-serif; font-size:0.59rem; font-weight:900; color:#7c2d12; display:inline-block; min-width:40px; }
      .cx-insp-ing-grid { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:5px; }
      .cx-insp-ing-card { background:rgba(255,255,255,0.62); border:1px solid rgba(138,90,24,0.38); border-radius:7px; padding:6px 4px; display:flex; flex-direction:column; align-items:center; text-align:center; gap:2px; font-family:system-ui,sans-serif; }
      .cx-insp-ing-card img.cxi-smart-img { width:34px; height:34px; object-fit:contain; }
      .cx-insp-ing-card .cxi-glyph-fb { font-size:1.2rem; }
      .cx-insp-locked-note { background:rgba(15,23,42,0.08); border:1.5px dashed rgba(138,90,24,0.55); border-radius:9px; padding:10px 12px; text-align:center; font-size:0.72rem; font-style:italic; color:#4f3314; line-height:1.38; }
    `;
    document.head.appendChild(style);
  }

  // ==================== BUILD PAGINATED CHAPTERS FOR EACH OF THE 8 VOLUMES ====================
  function isItemUnlockedInSave(id, sd) {
    if (!id) return false;
    const up = String(id).trim().toUpperCase();
    if (up.endsWith("_T00")) return true;
    const unlocked = (sd && sd.armoryUnlocked && typeof sd.armoryUnlocked === "object") ? sd.armoryUnlocked : {};
    if (unlocked[id] || unlocked[up] || unlocked[String(id).toLowerCase()]) return true;
    const inv = (sd && sd.inventory) || {};
    if (Array.isArray(inv.weapons) && inv.weapons.some(x => String(x).toUpperCase() === up)) return true;
    if (Array.isArray(inv.armor) && inv.armor.some(x => String(x).toUpperCase() === up)) return true;
    if (Array.isArray(inv.relics) && inv.relics.some(x => String(x).toUpperCase() === up)) return true;
    return false;
  }

  function getEventCardImageCandidates(cid, cardRow = null) {
    const low = String(cid || "").toLowerCase();
    const list = [];
    if (cardRow && (cardRow.card_art || cardRow.image || cardRow.sprite_asset)) {
      list.push(String(cardRow.card_art || cardRow.image || cardRow.sprite_asset));
    }
    if (cid === "EVT_PEDDLER") {
      list.push(
        "assets/events/evt_peddler.png",
        "assets/events/evt_peddler.jpg",
        "assets/events/evt_peddler.webp",
        "assets/npc/npc_wandering_peddler.png",
        "assets/npcs/npc_wandering_peddler.png",
        "assets/npcs/npc_10_rift_walker.png",
        "assets/events/wild_04.png"
      );
    } else {
      list.push(
        `assets/events/${low}.png`,
        `assets/events/${low}.jpg`,
        `assets/events/${low}.jpeg`,
        `assets/events/${low}.webp`,
        `assets/events/cards/${low}.png`
      );
    }
    return list;
  }

  const EVENT_NPC_KEYWORDS = /\b(peddler|merchant|trader|vendor|bard|minstrel|hermit|monk|priest|priestess|cleric|oracle|seer|witch|wizard|mage|scholar|archivist|scribe|alchemist|apothecary|blacksmith|smith|forger|knight|paladin|sentinel|wanderer|traveler|wayfarer|pilgrim|stranger|gambler|trickster|jester|thief|rogue|bandit|hunter|ranger|scout|spirit|ghost|phantom|wraith|fairy|fae|nymph|dryad|druid|elder|sage|cartographer|collector|curator|chef|cook|innkeeper|ferryman|warden|guardian|child|girl|boy|old man|crone|beggar|king|queen|prince|angel|seraph|demon|imp|goblin|dwarf|elf|astrologer)\b/i;

  const FALLBACK_WAYFARER_EVENT_CARDS = [
    { card_id: "BLESS_02", card_name: "Wandering Herbalist", category: "Blessing" },
    { card_id: "BLESS_04", card_name: "Starlight Pilgrim", category: "Blessing" },
    { card_id: "BLESS_06", card_name: "Grove Druid's Blessing", category: "Blessing" },
    { card_id: "BLESS_08", card_name: "Apprentice Forgesmith", category: "Blessing" },
    { card_id: "BLESS_11", card_name: "Traveling Bard's Ballad", category: "Blessing" },
    { card_id: "BLESS_14", card_name: "Generous Caravan Trader", category: "Blessing" },
    { card_id: "BLESS_17", card_name: "Astral Seer's Counsel", category: "Blessing" },
    { card_id: "HAZ_03",   card_name: "Tollbridge Mercenary", category: "Hazard" },
    { card_id: "HAZ_07",   card_name: "Cursed Hermit's Warning", category: "Hazard" },
    { card_id: "HAZ_12",   card_name: "Cutpurse of the Crossroads", category: "Hazard" },
    { card_id: "HAZ_16",   card_name: "Phantom Ferryman", category: "Hazard" },
    { card_id: "HAZ_19",   card_name: "Rift-Touched Zealot", category: "Hazard" },
    { card_id: "WILD_01",  card_name: "The Blind Astrologer", category: "Wild Magic" },
    { card_id: "WILD_03",  card_name: "Masked Dice Gambler", category: "Wild Magic" },
    { card_id: "WILD_06",  card_name: "Wandering Alchemist", category: "Wild Magic" },
    { card_id: "WILD_09",  card_name: "Mirror-Cloaked Stranger", category: "Wild Magic" },
    { card_id: "WILD_12",  card_name: "Clockwork Tinker", category: "Wild Magic" },
    { card_id: "WILD_15",  card_name: "Whispering Void Oracle", category: "Wild Magic" },
    { card_id: "WILD_18",  card_name: "Fae Trickster of the Glade", category: "Wild Magic" },
    { card_id: "WILD_20",  card_name: "The Forgotten Chronicler", category: "Wild Magic" }
  ];

  function getLiveEventRows() {
    const tEvents = getTables().events;
    if (Array.isArray(tEvents) && tEvents.length > 0) return tEvents;
    const es = window.EventSystem || window.EventsEngine || {};
    if (typeof es.getAllCards === "function") {
      const c = es.getAllCards();
      if (Array.isArray(c) && c.length > 0) return c;
    }
    if (typeof es.getDeck === "function") {
      const c = es.getDeck();
      if (Array.isArray(c) && c.length > 0) return c;
    }
    for (const k of ["CARDS", "EVENT_CARDS", "DECK", "cards", "deck"]) {
      if (Array.isArray(es[k]) && es[k].length > 0) return es[k];
    }
    return [];
  }

  function extractEventDeckNpcs(sd) {
    const discovered = (sd.eventsDiscovered && typeof sd.eventsDiscovered === "object") ? sd.eventsDiscovered : {};
    const rawEvents = getLiveEventRows();
    const results = [];
    const seenIds = new Set(["EVT_PEDDLER"]);

    rawEvents.forEach(row => {
      const cid = String(row.card_id || row.event_id || row.id || "").trim().toUpperCase();
      if (!cid || seenIds.has(cid)) return;
      const explicitNpc = String(row.npc_name || row.speaker || row.character || "").trim();
      const title = String(row.card_name || row.event_name || row.name || row.title || "").trim();
      const allValuesText = Object.values(row || {}).map(v => String(v || "")).join(" ");
      const body = String(
        row.flavor_text || row.description || row.event_text || row.narrative ||
        row.story_text || row.card_text || row.prompt || row.summary || row.effect_desc || ""
      ).trim();
      const combined = `${explicitNpc} ${title} ${body} ${allValuesText}`;
      const isNpcCard = Boolean(explicitNpc) || EVENT_NPC_KEYWORDS.test(combined);
      if (!isNpcCard) return;

      seenIds.add(cid);
      const isMet = Boolean(discovered[cid]);
      const cat = String(row.category || row.card_type || (cid.startsWith("BLESS") ? "Blessing" : (cid.startsWith("HAZ") ? "Hazard" : "Wild Magic"))).trim();
      const npcDisplayName = explicitNpc || title || cid;
      const slug = typeof window.slugifyAssetName === "function" ? window.slugifyAssetName(npcDisplayName) : "";
      const npcImgs = [];
      if (row.npc_portrait || row.npc_asset || row.portrait_asset) {
        npcImgs.push(String(row.npc_portrait || row.npc_asset || row.portrait_asset));
      }
      if (slug) {
        npcImgs.push(`assets/npc/${slug}.png`, `assets/npc/npc_${slug}.png`, `assets/npcs/${slug}.png`, `assets/npcs/npc_${slug}.png`);
      }
      npcImgs.push(...getEventCardImageCandidates(cid, row));

      const loreText = body
        ? (body.length > 145 ? `${body.slice(0, 142).trim()}...` : body)
        : `Encountered via Astral Event Card ${cid} (${cat}).`;

      results.push({
        cid,
        name: npcDisplayName,
        role: `${cat} (${cid})`,
        desc: loreText,
        fullDesc: body || loreText,
        rawRow: row,
        isMet,
        cands: npcImgs
      });
    });

    if (results.length === 0) {
      const byId = {};
      rawEvents.forEach(r => {
        const k = String(r.card_id || r.event_id || r.id || "").trim().toUpperCase();
        if (k) byId[k] = r;
      });
      FALLBACK_WAYFARER_EVENT_CARDS.forEach(fb => {
        const cid = fb.card_id;
        const live = byId[cid] || null;
        const isMet = Boolean(discovered[cid]);
        const name = (live && (live.npc_name || live.card_name || live.title || live.name)) || fb.card_name;
        const cat = (live && (live.category || live.card_type)) || fb.category;
        results.push({
          cid,
          name,
          role: `${cat} (${cid})`,
          desc: `Encountered on the board via Event Card ${cid}.`,
          fullDesc: (live && (live.flavor_text || live.description || live.event_text || live.narrative)) || `Encountered on the board via Event Card ${cid}.`,
          rawRow: live,
          isMet,
          cands: getEventCardImageCandidates(cid, live)
        });
      });
    }

    return results;
  }

  // 1. VOL I CHAPTERS (3 Pages: Sovereigns | Realm Wardens | Realm Beasts & Mimic)
  function buildBestiaryChapters(sd) {
    const seen = (sd.enemiesEncountered && typeof sd.enemiesEncountered === "object") ? sd.enemiesEncountered : {};
    const bossesDef = (sd.bossesDefeated && typeof sd.bossesDefeated === "object") ? sd.bossesDefeated : {};
    const orUnlocks = (sd.otherRealmUnlocks && typeof sd.otherRealmUnlocks === "object") ? sd.otherRealmUnlocks : {};
    const orDefeated = (sd.otherRealmDefeated && typeof sd.otherRealmDefeated === "object") ? sd.otherRealmDefeated : {};
    const loreMap = (window.ENEMY_BESTIARY_LORE && typeof window.ENEMY_BESTIARY_LORE === "object") ? window.ENEMY_BESTIARY_LORE : {};

    const enemies = (getTables().enemies || []).slice();
    const boardBossCards = [];
    const regularMobCards = [];

    enemies.forEach((e, idx) => {
      const bNum = Number(e.board_index || 1);
      const isBoss = String(e.is_boss || "").toLowerCase() === "true";
      const cKey = (window.CombatEngine && typeof window.CombatEngine.resolveCanonicalKey === "function")
        ? window.CombatEngine.resolveCanonicalKey(e, bNum, isBoss, idx)
        : String(e.entity_id || e.enemy_id || "ENEMY_B1_01").toUpperCase();
      const catMeta = (window.CombatEngine && typeof window.CombatEngine.getCatalogMeta === "function")
        ? window.CombatEngine.getCatalogMeta(cKey)
        : null;
      const dispName = (catMeta && catMeta.name) || e.enemy_name || cKey;
      const dispElem = (catMeta && catMeta.element) || e.element_primary || "Neutral";
      const isSeen = Boolean(
        seen[cKey] ||
        seen[String(e.entity_id || "").toUpperCase()] ||
        (isBoss && (bossesDef[`B${bNum}`] || Number(sd.clearCount || 0) > 0))
      );
      const lore = isSeen ? (loreMap[cKey] || "") : "Not yet encountered.";
      const sprLower = cKey.toLowerCase();
      const rawLower = String(e.entity_id || e.enemy_id || "").toLowerCase();
      const cands = [
        `assets/enemies/${sprLower}.png`,
        rawLower ? `assets/enemies/${rawLower}.png` : "",
        e.sprite_filename ? `assets/enemies/${String(e.sprite_filename).trim()}` : ""
      ].filter(Boolean);
      const cardObj = { cKey, dispName, dispElem, bNum, isBoss, isSeen, lore, cands, rawEnemy: e };
      if (isBoss) boardBossCards.push(cardObj);
      else regularMobCards.push(cardObj);
    });

    const mimicSeen = Boolean(seen.MIMIC_CHEST || (sd.achievements && sd.achievements.stats && Number(sd.achievements.stats.mimicsSlain || 0) > 0));
    regularMobCards.push({
      cKey: "MIMIC_CHEST",
      dispName: "The Gilded Mimic",
      dispElem: "Dark / Void",
      bNum: "1–5",
      isBoss: false,
      isSeen: mimicSeen,
      lore: mimicSeen ? (loreMap.MIMIC_CHEST || "Gold on the trim, ruby eyes beneath the lid. Known quote: 'FOOD!'") : "Lurks disguised among Astral Event chests.",
      cands: ["assets/npc/enemy_mimic.png", "assets/enemies/enemy_mimic.png", "assets/npcs/npc_18_gilded_mimic.png", "assets/enemies/npc_18_gilded_mimic.png"]
    });

    const sbDefs = (window.OtherRealm && Array.isArray(window.OtherRealm.SUPERBOSSES)) ? window.OtherRealm.SUPERBOSSES : [];
    const allFourSbCleared = sbDefs.length >= 4 && sbDefs.every(b => Boolean(orDefeated[b.id]));
    const orinBossBeaten = Boolean(orDefeated.sb_00_orin || orDefeated.sb_05_orin || orDefeated.orin || orDefeated.archivist_orin || sd.orinDefeated || sd.orinBossDefeated);
    const orinLoreRevealed = Boolean(orinBossBeaten || (allFourSbCleared && sd.orinRiddlesSolved && sd.orinRiddlesSolved.r17));
    const superbossCards = [
      {
        id: "sb_00_orin",
        name: "Archivist Orin, the First Sovereign",
        realmLabel: "Realm 1 Sovereign • Lv.32",
        elem: "All 10 Elements (Omni-Aegis)",
        isSeen: orinLoreRevealed,
        vanquished: Boolean(orDefeated.sb_00_orin),
        cands: ["assets/enemies/boss_sb_00_orin.png", "assets/npc/npc_orin.png", "assets/npcs/npc_orin.png", "assets/npcs/orin.png", "assets/npcs/portrait_orin.png", "assets/other_realm/orin.png", "assets/ui/orin_portrait.png", "assets/ui/icons/ui_cloud.png"],
        lore: orinBossBeaten
          ? "First Sovereign of the Elemental Wheel who turns all ten elements—Frost and Fallout included—with zero weaknesses. Yielded a steaming Cup of Orin's Tea after your pinnacle duel."
          : (orinLoreRevealed
              ? "Unmasked by Riddle #17 as the First Sovereign! Challenge him in Orin's Study to test every build, meal, gemstone, and summon against all 10 elements."
              : "Sealed First Sovereign Card — Conquer all 4 Other Realm Havens and solve Orin's final riddle to reveal.")
      },
      ...sbDefs.map(sb => {
        const unsealed = Boolean(orUnlocks[sb.id]);
        const defeated = Boolean(orDefeated[sb.id]);
        const seenSb = Boolean(unsealed || defeated || seen[String(sb.entity_id || "").toUpperCase()]);
        const sbLoreMap = {
          sb_01_ignis_prime: "The winged Solar Seraph who burned away armies trying to hold onto the fading light of the golden steps.",
          sb_02_avaros: "Ancient Gilded Wyrm whose scales clink with the swallowed wealth of fallen kingdoms.",
          sb_03_chronos_null: "Frozen clockmaker who stalled his own gears to trap the cosmos inside the broken second.",
          sb_04_primordial_zero: "The Tenth Eclipse—the living shadow left inside the wound where the Keystone once turned."
        };
        return {
          id: sb.id,
          name: sb.name,
          realmLabel: `Realm ${sb.realmBoard} Sovereign • Lv.${sb.level}`,
          elem: `${sb.element} / ${sb.secondaryElement}`,
          isSeen: seenSb,
          vanquished: defeated,
          cands: [sb.sprite, sb.bossIcon].filter(Boolean),
          lore: seenSb ? (sbLoreMap[sb.id] || sb.unlockSummary) : "Unseal this Sovereign's island in The Other Realm to reveal."
        };
      })
    ];

    const renderMobCard = (m) => {
      const iKey = registerInspectEntry({ kind: "enemy", data: m });
      return `
      <div class="cx-mini-card" data-cx-inspect="${iKey}" style="align-items:center;text-align:center;${m.isSeen ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.72;"}">
        ${renderSmartImgHtml(m.cands, {
          alt: m.isSeen ? m.dispName : "???",
          style: `width:48px;height:48px;object-fit:contain;${m.isSeen ? "" : "filter:brightness(0.08);"}`,
          fallbackGlyph: "👾"
        })}
        <b>${m.isSeen ? escapeHtml(m.dispName) : "???"}</b>
        <span style="font-size:0.58rem;color:#5a2e08;font-weight:800;">${m.isSeen ? `${escapeHtml(m.dispElem)} • B${m.bNum}` : `Board ${m.bNum}`}</span>
        <span style="font-size:0.56rem;line-height:1.24;color:#3f2610;font-style:italic;margin-top:2px;">${escapeHtml(m.lore)}</span>
      </div>
    `;
    };

    const sbSeenCnt = superbossCards.filter(x => x.isSeen).length;
    const bossSeenCnt = boardBossCards.filter(x => x.isSeen).length;
    const mobSeenCnt = regularMobCards.filter(x => x.isSeen).length;

    return [
      {
        tabLabel: `I. Sovereigns (${sbSeenCnt}/5)`,
        kicker: "CHAPTER I",
        title: "The Five Realm Sovereigns",
        subtitle: "Ancient rulers sealed beyond the Astral Veil in The Other Realm.",
        countBadge: `${sbSeenCnt} / 5`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${superbossCards.map(sb => {
              const iKey = registerInspectEntry({ kind: "superboss", data: sb });
              return `
              <div class="cx-mini-card" data-cx-inspect="${iKey}" style="align-items:center;text-align:center;${sb.isSeen ? "border-color:#7e22ce;background:linear-gradient(160deg,rgba(243,232,255,0.75),rgba(254,243,199,0.65));" : "opacity:0.75;"}">
                ${(!sb.isSeen && sb.id === "sb_00_orin")
                  ? `<svg viewBox="0 0 64 64" width="54" height="54" style="display:block;filter:drop-shadow(0 2px 5px rgba(0,0,0,0.35));" aria-hidden="true"><path d="M32 4 C43 7, 55 16, 57 29 C59 42, 49 55, 36 59 C24 62, 10 53, 7 40 C4 26, 13 12, 25 6 Z" fill="#130d0a"/><path d="M32 9 L45 21 L41 48 L32 56 L23 48 L19 21 Z" fill="#090605"/><circle cx="32" cy="31" r="17" fill="none" stroke="#1f1612" stroke-width="2.5" stroke-dasharray="5 3"/></svg>`
                  : renderSmartImgHtml(sb.cands, {
                      alt: sb.isSeen ? sb.name : "???",
                      style: `width:54px;height:54px;object-fit:contain;${sb.isSeen ? "" : "filter:brightness(0.08);"}`,
                      fallbackGlyph: "🌌"
                    })}
                <b style="color:#3b0764;">${sb.isSeen ? escapeHtml(sb.name) : "???"} ${sb.vanquished ? "👑" : ""}</b>
                <span style="font-size:0.57rem;color:#6b21a8;font-weight:800;">${sb.isSeen ? `${escapeHtml(sb.elem)} • ${escapeHtml(sb.realmLabel)}` : escapeHtml(sb.realmLabel)}</span>
                <span style="font-size:0.56rem;line-height:1.24;color:#3f2610;font-style:italic;margin-top:2px;">${escapeHtml(sb.lore)}</span>
              </div>
              `;
            }).join("")}
          </div>
        `
      },
      {
        tabLabel: `II. Bosses (${bossSeenCnt}/${boardBossCards.length})`,
        kicker: "CHAPTER II",
        title: "Realm Board Wardens",
        subtitle: "Colossal guardians standing watch at Tile 100 of each Elemental Board.",
        countBadge: `${bossSeenCnt} / ${boardBossCards.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${boardBossCards.map(renderMobCard).join("")}
          </div>
        `
      },
      {
        tabLabel: `III. Beasts (${mobSeenCnt}/${regularMobCards.length})`,
        kicker: "CHAPTER III",
        title: "Realm Beasts &amp; The Mimic",
        subtitle: "Denizens of the wild trails, caverns, calderas, skylands, and citadel.",
        countBadge: `${mobSeenCnt} / ${regularMobCards.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${regularMobCards.map(renderMobCard).join("")}
          </div>
        `
      }
    ];
  }

  // 2. VOL II CHAPTERS (3 Pages: Blessings | Hazards | Wild Magic & Rift)
  function buildBinderChapters(sd) {
    const discovered = (sd.eventsDiscovered && typeof sd.eventsDiscovered === "object") ? sd.eventsDiscovered : {};
    const rawEvents = getLiveEventRows();
    const cards = rawEvents.length > 0
      ? rawEvents.slice()
      : Array.from({ length: 60 }, (_, i) => {
          const grp = i < 20 ? "BLESS" : (i < 40 ? "HAZ" : "WILD");
          const num = String((i % 20) + 1).padStart(2, "0");
          return { card_id: `${grp}_${num}`, card_name: `${grp} #${num}`, category: grp };
        });
    if (!cards.some(c => String(c.card_id || "").toUpperCase() === "EVT_PEDDLER")) {
      cards.push({ card_id: "EVT_PEDDLER", card_name: "The Mysterious Peddler", category: "Wild Magic" });
    }

    const blessCards = [];
    const hazCards = [];
    const wildCards = [];

    cards.forEach(c => {
      const cid = String(c.card_id || "").toUpperCase();
      const cat = String(c.category || "").toLowerCase();
      if (cid.startsWith("BLESS") || cat.includes("bless")) blessCards.push(c);
      else if (cid.startsWith("HAZ") || cat.includes("haz")) hazCards.push(c);
      else wildCards.push(c);
    });

    const renderCardGrid = (subset) => `
      <div class="cx-binder-grid">
        ${subset.map(c => {
          const cid = String(c.card_id || "").toUpperCase();
          const owned = Boolean(discovered[cid]);
          const cands = getEventCardImageCandidates(cid, c);
          const iKey = registerInspectEntry({ kind: "event", cid, owned, row: c, cands });
          if (!owned) {
            return `
              <div class="cx-binder-slot unowned-outline" data-cx-inspect="${iKey}">
                <span class="cx-binder-outline-num">${escapeHtml(cid)}</span>
              </div>
            `;
          }
          return `
            <div class="cx-binder-slot owned" data-cx-inspect="${iKey}">
              ${renderSmartImgHtml(cands, {
                className: "cx-binder-full-art",
                alt: c.card_name || cid,
                fallbackGlyph: "🃏"
              })}
              <div class="cx-binder-caption">
                <div class="cx-binder-name">${escapeHtml(c.card_name || cid)}</div>
                <div class="cx-binder-id">${escapeHtml(cid)}</div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    const cntOwned = (arr) => arr.filter(c => discovered[String(c.card_id || "").toUpperCase()]).length;

    return [
      {
        tabLabel: `I. Blessings (${cntOwned(blessCards)}/${blessCards.length})`,
        kicker: "CHAPTER I",
        title: "Astral Blessings",
        subtitle: "Benevolent shrines, boons, and starlit fortunes drawn from the deck.",
        countBadge: `${cntOwned(blessCards)} / ${blessCards.length}`,
        bodyHtml: () => renderCardGrid(blessCards)
      },
      {
        tabLabel: `II. Hazards (${cntOwned(hazCards)}/${hazCards.length})`,
        kicker: "CHAPTER II",
        title: "Realm Hazards",
        subtitle: "Traps, ambushes, and elemental trials weathered by a 1d20 roll.",
        countBadge: `${cntOwned(hazCards)} / ${hazCards.length}`,
        bodyHtml: () => renderCardGrid(hazCards)
      },
      {
        tabLabel: `III. Wild Magic (${cntOwned(wildCards)}/${wildCards.length})`,
        kicker: "CHAPTER III",
        title: "Wild Magic &amp; Rift Bargains",
        subtitle: "High-stakes wagers, unstable anomalies, and the Mysterious Peddler.",
        countBadge: `${cntOwned(wildCards)} / ${wildCards.length}`,
        bodyHtml: () => renderCardGrid(wildCards)
      }
    ];
  }

  // 3. VOL III CHAPTERS (4 Pages: Mal | Gen | Beefstew | Lambchop — T00 through T13-S Only)
  function buildWeaponsChapters(sd) {
    const allWeapons = (getTables().weapons || []).filter(w => {
      const wid = String(w.item_id || w.weapon_id || "").trim().toUpperCase();
      const tStr = String(w.tier || "").trim().toUpperCase();
      const tNum = Number(w.tier_num ?? 0);
      if (wid.endsWith("_T14") || wid.includes("_T14_") || tStr === "T14" || tNum >= 14) return false;
      return true;
    });
    const heroGroups = [
      { key: "mal",      roman: "I",   tab: "I. Mal",      title: "Mal's Solar Greatswords",    sub: "Radiant blades tempered in Fire, Holy light, and solar overdrive." },
      { key: "gen",      roman: "II",  tab: "II. Gen",     title: "Gen's Frostwind Bows",       sub: "Precision longbows channeling Gale winds, tidal Water, and permafrost." },
      { key: "beefstew", roman: "III", tab: "III. Beefstew",title: "Beefstew's Thunder Hammers", sub: "Earth-shattering warhammers resonating with storm and bedrock." },
      { key: "lambchop", roman: "IV",  tab: "IV. Lambchop",title: "Lambchop's Void Scythes",    sub: "Crescent reapers woven from twilight shadow and astral singularity." }
    ];

    const matchHero = (w, hKey) => {
      const h = String(w.hero || w.hero_id || "").toLowerCase().replace(/^hero_/, "");
      const wid = String(w.item_id || w.weapon_id || "").toLowerCase();
      if (hKey === "beefstew" && (h === "bee" || h.includes("beef") || wid.includes("_beefstew_") || wid.includes("_bee_"))) return true;
      if (hKey === "lambchop" && (h === "lam" || h.includes("lamb") || wid.includes("_lambchop_") || wid.includes("_lam_"))) return true;
      return h === hKey || wid.includes(`_${hKey}_`);
    };

    const renderWeaponSet = (subset) => {
      const sorted = subset.slice().sort((a, b) => {
        const ta = Number(a.tier_num ?? 0), tb = Number(b.tier_num ?? 0);
        if (ta !== tb) return ta - tb;
        return String(a.item_id || a.weapon_id || "").localeCompare(String(b.item_id || b.weapon_id || ""));
      });
      return `
        <div class="cx-grid-2">
          ${sorted.map(w => {
            const wid = w.item_id || w.weapon_id;
            const upId = String(wid || "").toUpperCase();
            const owned = isItemUnlockedInSave(wid, sd);
            const isSecretWeapon = upId.endsWith("_T13S") || String(w.tier || "").toUpperCase() === "T13-S";
            const icons = typeof window.getWeaponSpriteCandidates === "function"
              ? window.getWeaponSpriteCandidates(wid, w)
              : [`assets/weapons/${String(wid).toLowerCase()}.png`];
            const rawTierBadge = w.tier || `T${String(w.tier_num ?? 0).padStart(2, "0")}`;
            const shownTierBadge = (!owned && isSecretWeapon) ? "Secret Tier" : rawTierBadge;
            const iKey = registerInspectEntry({ kind: "weapon", wid, owned, isSecretWeapon, icons, row: w });
            return `
              <div class="cx-mini-card" data-cx-inspect="${iKey}" style="align-items:center;text-align:center;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.65;"}">
                ${(!owned && isSecretWeapon)
                  ? `<span style="width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;font-size:1.3rem;opacity:0.55;">❔</span>`
                  : renderSmartImgHtml(icons, {
                      alt: owned ? (w.weapon_name || w.item_name || wid) : "???",
                      style: `width:46px;height:46px;object-fit:contain;${owned ? "" : "filter:brightness(0.08);"}`,
                      trimMode: "weapon",
                      fallbackGlyph: "⚔️"
                    })}
                <b>${owned ? escapeHtml(w.weapon_name || w.item_name || wid) : "???"}</b>
                <span style="font-size:0.57rem;color:#8a5a18;font-weight:800;">${escapeHtml(shownTierBadge)}${w.rarity ? ` • ${escapeHtml(w.rarity)}` : ""}</span>
                ${owned && w.passive_bonus ? `<span style="font-size:0.55rem;color:#3f2610;">${escapeHtml(w.passive_bonus)}</span>` : ""}
              </div>
            `;
          }).join("")}
        </div>
      `;
    };

    return heroGroups.map(hg => {
      const subset = allWeapons.filter(w => matchHero(w, hg.key));
      const ownedCnt = subset.filter(w => isItemUnlockedInSave(w.item_id || w.weapon_id, sd)).length;
      return {
        tabLabel: `${hg.tab} (${ownedCnt}/${subset.length})`,
        kicker: `CHAPTER ${hg.roman}`,
        title: hg.title,
        subtitle: hg.sub,
        countBadge: `${ownedCnt} / ${subset.length}`,
        bodyHtml: () => renderWeaponSet(subset)
      };
    });
  }

  // 4. VOL IV CHAPTERS (4 Pages: Mal | Gen | Beefstew | Lambchop Regalia)
  function buildArmorChapters(sd) {
    const allArmor = getTables().armor || [];
    const heroGroups = [
      { key: "mal",      roman: "I",   tab: "I. Mal",      title: "Mal's Vanguard Regalia",       sub: "Heavy solar plate, cloaks, and signets across Tiers 1–13." },
      { key: "gen",      roman: "II",  tab: "II. Gen",     title: "Gen's Windrunner Vestments",   sub: "Swift ranger leathers, frost-lined cloaks, and precision bands." },
      { key: "beefstew", roman: "III", tab: "III. Beefstew",title: "Beefstew's Bastion Plate",    sub: "Unbreakable bulwark armor and thunder-warded talismans." },
      { key: "lambchop", roman: "IV",  tab: "IV. Lambchop",title: "Lambchop's Voidweaver Robes",  sub: "Astral silk vestments, siphon pendants, and eclipse rings." }
    ];

    const slotFallbackEmoji = (rawSlot) => {
      const s = String(rawSlot || "").toLowerCase();
      if (s.includes("helm") || s.includes("head")) return "👑";
      if (s.includes("glove") || s.includes("hand")) return "🧤";
      if (s.includes("leg")) return "🦵";
      if (s.includes("feet") || s.includes("boot")) return "🥾";
      if (s.includes("cape") || s.includes("cloak")) return "🧥";
      if (s.includes("neck") || s.includes("pendant")) return "📿";
      if (s.includes("ring")) return "💍";
      return "🛡️";
    };

    const matchHero = (a, hKey) => {
      const h = String(a.hero || a.hero_id || "").toLowerCase().replace(/^hero_/, "");
      if (hKey === "beefstew" && h === "bee") return true;
      if (hKey === "lambchop" && h === "lam") return true;
      return h.includes(hKey);
    };

    return heroGroups.map(hg => {
      const subset = allArmor.filter(a => matchHero(a, hg.key));
      const ownedCnt = subset.filter(a => isItemUnlockedInSave(a.item_id || a.armor_id, sd)).length;
      return {
        tabLabel: `${hg.tab} (${ownedCnt}/${subset.length})`,
        kicker: `CHAPTER ${hg.roman}`,
        title: hg.title,
        subtitle: hg.sub,
        countBadge: `${ownedCnt} / ${subset.length}`,
        bodyHtml: () => `
          <div class="cx-grid-3">
            ${subset.map(a => {
              const aid = a.item_id || a.armor_id;
              const owned = isItemUnlockedInSave(aid, sd);
              const icons = typeof window.getEquipmentIconCandidates === "function" ? window.getEquipmentIconCandidates(a) : [];
              const iKey = registerInspectEntry({ kind: "armor", aid, owned, icons, fallbackGlyph: slotFallbackEmoji(a.slot), row: a });
              return `
                <div class="cx-mini-card" data-cx-inspect="${iKey}" style="align-items:center;text-align:center;padding:5px 4px;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.6;"}">
                  ${renderSmartImgHtml(icons, {
                    alt: owned ? (a.item_name || a.armor_name || aid) : "",
                    style: `width:36px;height:36px;object-fit:contain;${owned ? "" : "filter:brightness(0.08);"}`,
                    fallbackGlyph: slotFallbackEmoji(a.slot)
                  })}
                  <b style="font-size:0.60rem;line-height:1.15;">${owned ? escapeHtml(a.item_name || a.armor_name || aid) : "???"}</b>
                  <span style="font-size:0.53rem;color:#8a5a18;font-weight:800;">T${escapeHtml(a.tier_num || a.tier || 1)} ${escapeHtml(a.slot || "")}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      };
    });
  }

  // 5. VOL V CHAPTERS (2 Pages: Prime Elemental Effigies | Mastery & Mythic Relics)
  function buildRelicsChapters(sd) {
    const relics = getTables().relics || [];
    const ownedCount = relics.filter(r => isItemUnlockedInSave(r.relic_id || r.item_id, sd)).length;
    const sbMats = (sd.superbossMaterials && typeof sd.superbossMaterials === "object") ? sd.superbossMaterials : {};
    const effigies = [
      {
        id: "mat_sb_extra_large_match",
        name: "Extra-Large Match",
        boss: "Ignis-Prime",
        elem: "Fire",
        lore: "An impossibly hot sulfur-tipped brand plucked from the Solar Seraph's brazier—never burns down.",
        emoji: "🔥",
        icons: [
          "assets/materials/mat_sb_extra_large_match.png",
          "assets/consumables/mat_sb_extra_large_match.png",
          "assets/ui/icons/mat_sb_extra_large_match.png",
          "assets/items/mat_sb_extra_large_match.png",
          "assets/relics/mat_sb_extra_large_match.png",
          "assets/ui/icons/elem_fire.png"
        ]
      },
      {
        id: "mat_sb_shiny_rock",
        name: "Shiny Rock",
        boss: "Avaros",
        elem: "Earth",
        lore: "A suspiciously heavy nugget of compressed sovereign ore Prized above entire kingdoms by the Gilded Wyrm.",
        emoji: "🌍",
        icons: [
          "assets/materials/mat_sb_shiny_rock.png",
          "assets/consumables/mat_sb_shiny_rock.png",
          "assets/ui/icons/mat_sb_shiny_rock.png",
          "assets/items/mat_sb_shiny_rock.png",
          "assets/relics/mat_sb_shiny_rock.png",
          "assets/ui/icons/elem_earth.png"
        ]
      },
      {
        id: "mat_sb_fake_ice_cubes",
        name: "Fake Ice Cubes",
        boss: "Chronos-Null",
        elem: "Ice",
        lore: "Crystalline cubes of stalled time that clink in the glass yet refuse to melt across millennia.",
        emoji: "❄️",
        icons: [
          "assets/materials/mat_sb_fake_ice_cubes.png",
          "assets/consumables/mat_sb_fake_ice_cubes.png",
          "assets/ui/icons/mat_sb_fake_ice_cubes.png",
          "assets/items/mat_sb_fake_ice_cubes.png",
          "assets/relics/mat_sb_fake_ice_cubes.png",
          "assets/ui/icons/elem_ice.png"
        ]
      },
      {
        id: "mat_sb_sleeping_mask",
        name: "Sleeping Mask",
        boss: "Primordial Zero",
        elem: "Dark",
        lore: "Velvet-black eye-shade woven from the Tenth Eclipse—hummed softly when held near an awakened anvil.",
        emoji: "🌑",
        icons: [
          "assets/materials/mat_sb_sleeping_mask.png",
          "assets/consumables/mat_sb_sleeping_mask.png",
          "assets/ui/icons/mat_sb_sleeping_mask.png",
          "assets/items/mat_sb_sleeping_mask.png",
          "assets/relics/mat_sb_sleeping_mask.png",
          "assets/ui/icons/elem_dark.png"
        ]
      }
    ];

    const effigiesFound = effigies.filter(ef => Number(sbMats[ef.id] || 0) > 0).length;

    return [
      {
        tabLabel: `I. Effigies (${effigiesFound}/4)`,
        kicker: "CHAPTER I",
        title: "Prime Elemental Effigies",
        subtitle: "Peculiar sovereign curios dropped only by the rulers of The Other Realm.",
        countBadge: `${effigiesFound} / 4`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${effigies.map(ef => {
              const q = Number(sbMats[ef.id] || 0);
              const iKey = registerInspectEntry({ kind: "effigy", owned: q > 0, qty: q, data: ef });
              return `
                <div class="cx-mini-card" data-cx-inspect="${iKey}" style="align-items:center;text-align:center;padding:9px 8px;${q > 0 ? "border-color:#0284c7;background:rgba(224,242,254,0.68);" : "opacity:0.68;"}">
                  ${renderSmartImgHtml(ef.icons, {
                    alt: q > 0 ? ef.name : "???",
                    style: `width:46px;height:46px;object-fit:contain;${q > 0 ? "" : "filter:brightness(0.08);"}`,
                    fallbackGlyph: ef.emoji
                  })}
                  <b>${q > 0 ? escapeHtml(ef.name) : "???"}</b>
                  <span style="font-size:0.57rem;color:#0369a1;font-weight:800;">${escapeHtml(ef.boss)} • Held: ${q}</span>
                  <span style="font-size:0.56rem;line-height:1.24;color:#3f2610;font-style:italic;margin-top:2px;">${q > 0 ? escapeHtml(ef.lore) : "Conquer this Sovereign in The Other Realm to claim."}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      },
      {
        tabLabel: `II. Relics (${ownedCount}/${relics.length})`,
        kicker: "CHAPTER II",
        title: "Mastery &amp; Mythic Relics",
        subtitle: "Soul-bound elemental talismans—each hero may attune up to two at once.",
        countBadge: `${ownedCount} / ${relics.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${relics.map(r => {
              const rid = r.relic_id || r.item_id;
              const owned = isItemUnlockedInSave(rid, sd);
              const icons = typeof window.getItemIconCandidates === "function"
                ? window.getItemIconCandidates(r, "relics")
                : [`assets/relics/${String(rid).toLowerCase()}.png`];
              const iKey = registerInspectEntry({ kind: "relic", rid, owned, icons, row: r });
              return `
                <div class="cx-mini-card" data-cx-inspect="${iKey}" style="align-items:center;text-align:center;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.65;"}">
                  ${renderSmartImgHtml(icons, {
                    alt: owned ? (r.relic_name || r.item_name || rid) : "???",
                    style: `width:40px;height:40px;object-fit:contain;${owned ? "" : "filter:brightness(0.08);"}`,
                    fallbackGlyph: "🔮"
                  })}
                  <b>${owned ? escapeHtml(r.relic_name || r.item_name || rid) : "???"}</b>
                  <span style="font-size:0.56rem;color:#8a5a18;font-weight:800;">${escapeHtml(r.rarity || "Relic")} • ${escapeHtml(r.element || "Astral")}</span>
                  ${owned ? `<span style="font-size:0.55rem;line-height:1.22;color:#3f2610;">${escapeHtml(r.effect_description || "")}</span>` : ""}
                </div>
              `;
            }).join("")}
          </div>
        `
      }
    ];
  }

  // 6. VOL VI CHAPTERS (2 Pages: Culinary Scrolls & Dish Cards | Foraged Pantry)
  function buildRecipesChapters(sd) {
    const recipes = (window.CookingSystem && typeof window.CookingSystem.getRecipes === "function")
      ? window.CookingSystem.getRecipes()
      : (getTables().recipes || []);
    const ingredients = (window.CookingSystem && typeof window.CookingSystem.getIngredients === "function")
      ? window.CookingSystem.getIngredients()
      : (getTables().ingredients || []);
    const unlockedSet = new Set(Array.isArray(sd.unlockedRecipes) ? sd.unlockedRecipes : ["rec_hearthwood_stew"]);
    const cookedMap = (sd.cookedDishes && typeof sd.cookedDishes === "object") ? sd.cookedDishes : {};
    const ownedIngs = (sd.ingredients && typeof sd.ingredients === "object") ? sd.ingredients : {};

    const unlockedCnt = recipes.filter(r => unlockedSet.has(r.recipe_id)).length;
    const cookedCnt = recipes.filter(r => Boolean(cookedMap[r.recipe_id])).length;
    const foundIngCnt = ingredients.filter(i => Number(ownedIngs[i.ingredient_id] || 0) > 0).length;

    return [
      {
        tabLabel: `I. Recipes (${unlockedCnt}/${recipes.length})`,
        kicker: "CHAPTER I",
        title: "Culinary Scrolls &amp; Dish Cards",
        subtitle: `Cooked dishes go to your Bag (${cookedCnt}/${recipes.length} tasted). Tap any cooked card to flip!`,
        countBadge: `${unlockedCnt} / ${recipes.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${recipes.map(r => {
              const rid = r.recipe_id;
              const unlocked = unlockedSet.has(rid);
              const dish = cookedMap[rid] || null;
              const isFlipped = dish && flippedRecipes.has(rid);
              const dishImg = (window.CookingSystem && typeof window.CookingSystem.getRecipeIconPath === "function")
                ? window.CookingSystem.getRecipeIconPath(rid)
                : `assets/consumables/${String(rid).replace(/^rec_/, "food_")}.png`;
              const ingDetails = [r.ing_1, r.ing_2, r.ing_3].filter(Boolean).map(iid => {
                const m = ingredients.find(x => x.ingredient_id === iid);
                const low = String(iid).toLowerCase();
                return {
                  id: iid,
                  name: m ? m.name : iid,
                  qty: Number(ownedIngs[iid] || 0),
                  icons: [`assets/ui/ingredients/${low}.png`, `assets/ingredients/${low}.png`]
                };
              });
              const iKey = registerInspectEntry({ kind: "recipe", rid, unlocked, dish, dishImg, ingDetails, row: r });
              if (!unlocked) {
                return `
                  <div class="cx-mini-card" data-cx-inspect="${iKey}" style="align-items:center;text-align:center;opacity:0.65;">
                    ${renderSmartImgHtml(["assets/ui/icons/icon_recipe_scroll.png"], {
                      alt: "Locked",
                      style: "width:36px;height:36px;object-fit:contain;opacity:0.5;",
                      fallbackGlyph: "📜"
                    })}
                    <b>???</b>
                    <span style="font-size:0.56rem;color:#8a5a18;">Barnaby's Shop (Board ${escapeHtml(r.board_tier || 1)}+)</span>
                  </div>
                `;
              }
              if (isFlipped) {
                const stars = Math.max(1, Math.min(3, Number(dish.bestStars || 1)));
                const starMult = stars >= 3 ? 1.25 : (stars === 1 ? 0.75 : 1.0);
                const scaledBuff = scaleRecipeBuffLabel(r.buff_2star_label || "", starMult);
                return `
                  <div class="cx-mini-card" data-cx-rflip="${escapeHtml(rid)}" style="align-items:center;text-align:center;cursor:pointer;border-color:#d97706;background:rgba(30,20,10,0.88);color:#fef3c7;">
                    ${renderSmartImgHtml([dishImg], {
                      alt: r.name,
                      style: "width:52px;height:52px;object-fit:contain;",
                      fallbackGlyph: "🍲"
                    })}
                    <b style="color:#fde047;">${escapeHtml(r.name)}</b>
                    <span style="color:#fde047;font-size:0.75rem;">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span>
                    <span style="font-size:0.56rem;color:#e2e8f0;">Best (${stars}★): ${escapeHtml(scaledBuff)}</span>
                    <div style="display:flex;align-items:center;justify-content:center;gap:5px;margin-top:2px;flex-wrap:wrap;">
                      <span style="font-size:0.49rem;color:#fbbf24;font-weight:800;">↻ FLIP</span>
                      <button type="button" class="cx-recipe-inspect-pill dark" data-cx-inspect="${iKey}">🔍 BUFFS &amp; DETAILS</button>
                    </div>
                  </div>
                `;
              }
              const ingNames = ingDetails.map(x => `${x.name} (×${x.qty})`).join(" • ");
              return `
                <div class="cx-mini-card" ${dish ? `data-cx-rflip="${escapeHtml(rid)}" style="cursor:pointer;border-color:#b48a3e;background:rgba(255,255,255,0.65);"` : `data-cx-inspect="${iKey}" style="border-color:#b48a3e;background:rgba(255,255,255,0.52);"`}>
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <b>${escapeHtml(r.name)}</b>
                    <span style="font-size:0.54rem;font-weight:900;color:#8a5a18;">B${escapeHtml(r.board_tier || 1)}</span>
                  </div>
                  <span style="font-size:0.56rem;color:#3f2610;">${escapeHtml(ingNames)}</span>
                  <span style="font-size:0.56rem;color:#0369a1;font-weight:700;">2★ Buff: ${escapeHtml(r.buff_2star_label || "")}</span>
                  ${dish
                    ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:4px;margin-top:2px;">
                         <span style="font-size:0.49rem;color:#8a5a18;font-weight:800;">↻ TAP FOR DISH</span>
                         <button type="button" class="cx-recipe-inspect-pill" data-cx-inspect="${iKey}">🔍 BUFFS</button>
                       </div>`
                    : `<span style="font-size:0.50rem;color:#8a5a18;font-weight:800;margin-top:2px;">Cook 1★+ for Dish Card • Tap for Buffs</span>`}
                </div>
              `;
            }).join("")}
          </div>
        `
      },
      {
        tabLabel: `II. Pantry (${foundIngCnt}/${ingredients.length})`,
        kicker: "CHAPTER II",
        title: "Pantry &amp; Foraged Ingredients",
        subtitle: "Region-foraged wild goods and Barnaby's pantry staples currently in stock.",
        countBadge: `${foundIngCnt} / ${ingredients.length}`,
        bodyHtml: () => `
          <div class="cx-grid-3">
            ${ingredients.map(ing => {
              const qty = Number(ownedIngs[ing.ingredient_id] || 0);
              const discoveredIng = Boolean(qty > 0 || (sd.ingredientsDiscovered && sd.ingredientsDiscovered[ing.ingredient_id]));
              const ingLow = String(ing.ingredient_id).toLowerCase();
              const icons = [`assets/ui/ingredients/${ingLow}.png`, `assets/ingredients/${ingLow}.png`];
              const iKey = registerInspectEntry({ kind: "ingredient", owned: discoveredIng, qty, icons, row: ing });
              return `
                <div class="cx-mini-card" data-cx-inspect="${iKey}" style="align-items:center;text-align:center;padding:5px 4px;${discoveredIng ? "border-color:#b48a3e;background:rgba(255,255,255,0.6);" : "opacity:0.65;"}">
                  ${renderSmartImgHtml(icons, {
                    alt: discoveredIng ? ing.name : "???",
                    style: `width:30px;height:30px;object-fit:contain;${discoveredIng ? "" : "filter:brightness(0.08);"}`,
                    fallbackGlyph: "🌿"
                  })}
                  <b style="font-size:0.58rem;">${discoveredIng ? escapeHtml(ing.name) : "???"}</b>
                  <span style="font-size:0.52rem;color:${qty > 0 ? "#15803d" : "#8a5a18"};font-weight:800;">B${escapeHtml(ing.board_tier || 1)} • ×${qty}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      }
    ];
  }

  // 7. VOL VII CHAPTERS (4 Pages: Leaderboard Frames | Profile Backgrounds | Player Titles | Crest Badges)
  function buildCosmeticsChapters(sd) {
    const achSys = window.AchievementSystem || {};
    const unlockedAch = (sd.achievements && sd.achievements.unlocked) || {};
    const totalAchs = Array.isArray(achSys.ACHIEVEMENTS) ? achSys.ACHIEVEMENTS.length : 106;
    const unlockedAchCnt = Object.keys(unlockedAch).length;

    const frames = Array.isArray(achSys.FRAME_CATALOG) ? achSys.FRAME_CATALOG : [];
    const backgrounds = Array.isArray(achSys.BACKGROUND_CATALOG) ? achSys.BACKGROUND_CATALOG : [];
    const titlesMap = achSys.TITLE_PASSIVES || {};
    const allTitles = Object.keys(titlesMap);
    const badgesMap = achSys.BADGE_PASSIVES || {};
    const allBadges = Object.keys(badgesMap).filter(k => k !== "🪐");

    const unlockedTitles = new Set(["Astral Traveler"]);
    const unlockedBadges = new Set(["🏆"]);
    (achSys.ACHIEVEMENTS || []).forEach(a => {
      if (unlockedAch[a.id] && a.reward) {
        if (a.reward.title) unlockedTitles.add(a.reward.title);
        if (a.reward.badge) unlockedBadges.add(a.reward.badge);
      }
    });

    const framesOwnedCnt = frames.filter(f => !f.ach || unlockedAch[f.ach]).length;
    const bgsOwnedCnt = backgrounds.filter(b => !b.ach || unlockedAch[b.ach]).length;
    const riddlesSolved = sd.orinRiddlesSolved ? Object.keys(sd.orinRiddlesSolved).filter(k => sd.orinRiddlesSolved[k]).length : 0;

    return [
      {
        tabLabel: `I. Frames (${framesOwnedCnt}/${frames.length})`,
        kicker: "CHAPTER I",
        title: "Leaderboard Frames",
        subtitle: "Ornate culinary-blessed nameplates displayed across the Trophy Hall and Leaderboard.",
        countBadge: `${framesOwnedCnt} / ${frames.length}`,
        bodyHtml: () => `
          <div class="cx-callout" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:0;">
            <span>🏆 <b>Trophies:</b> ${unlockedAchCnt}/${totalAchs}</span>
            <span>🧩 <b>Riddles:</b> ${riddlesSolved}/17</span>
            <span>🦉 <b>Bubo Streak:</b> ${Number(sd.owlBestStreak || 0)}×</span>
          </div>
          <div class="cx-grid-2">
            ${frames.map(f => {
              const owned = !f.ach || Boolean(unlockedAch[f.ach]);
              const frameCands = typeof achSys.getFrameImageCandidates === "function"
                ? achSys.getFrameImageCandidates(f)
                : (f.img ? [f.img, ...(f.id === "frost" ? ["assets/ui/frames/frame_frostglass.png"] : [])] : []);
              const iKey = registerInspectEntry({ kind: "cosmetic_frame", owned, cands: frameCands, data: f });
              return `
                <div class="cx-mini-card" data-cx-inspect="${iKey}" style="position:relative;overflow:hidden;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.65);" : "opacity:0.62;"}">
                  ${owned
                    ? `<div class="cx-frame-preview-box" style="${typeof achSys.getFrameBackdropInlineStyle === "function" ? achSys.getFrameBackdropInlineStyle(f.id) : ""}">${
                        frameCands.length
                          ? renderSmartImgHtml(frameCands, { alt: f.label, trimMode: "frame", fallbackGlyph: "🖼️" })
                          : `<span style="font-size:0.55rem;color:#94a3b8;font-family:system-ui,sans-serif;font-weight:800;">DEFAULT SLATE</span>`
                      }</div>`
                    : ""}
                  <b>${owned ? escapeHtml(f.label) : "🔒 Locked Frame"}</b>
                  <span style="font-size:0.55rem;color:#3f2610;">${owned ? escapeHtml(f.passive && f.passive.label) : "Unlock via Trophy Hall"}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      },
      {
        tabLabel: `II. Tapestries (${bgsOwnedCnt}/${backgrounds.length})`,
        kicker: "CHAPTER II",
        title: "Profile Backgrounds",
        subtitle: "Vertical realm tapestries granting board travel, shop, rest, and meal passives.",
        countBadge: `${bgsOwnedCnt} / ${backgrounds.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${backgrounds.map(b => {
              const owned = !b.ach || Boolean(unlockedAch[b.ach]);
              const bgCands = typeof achSys.getBackgroundImageCandidates === "function"
                ? achSys.getBackgroundImageCandidates(b)
                : [
                    b.img || "",
                    ...(Array.isArray(b.altImgs) ? b.altImgs : []),
                    b.fallbackImg || ""
                  ].filter(Boolean);
              const iKey = registerInspectEntry({ kind: "cosmetic_bg", owned, cands: bgCands, data: b });
              return `
                <div class="cx-mini-card" data-cx-inspect="${iKey}" style="align-items:center;text-align:center;position:relative;overflow:hidden;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.65);" : "opacity:0.62;"}">
                  ${owned
                    ? `<div class="cx-bg-portrait-box" style="border-color:${b.border || "#475569"};background:${b.tint || "rgba(15,23,42,0.92)"};">${
                        bgCands.length
                          ? renderSmartImgHtml(bgCands, { alt: b.label, trimMode: "bg", fallbackGlyph: "🏞️" })
                          : `<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:0.52rem;color:#94a3b8;font-family:system-ui,sans-serif;font-weight:800;padding:4px;">DEFAULT SLATE</span>`
                      }</div>`
                    : ""}
                  <b>${owned ? escapeHtml(b.label) : "🔒 Locked Background"}</b>
                  <span style="font-size:0.55rem;color:#3f2610;">${owned ? escapeHtml(b.passive && b.passive.label) : "Unlock via Trophy Hall"}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      },
      {
        tabLabel: `III. Titles (${unlockedTitles.size}/${allTitles.length})`,
        kicker: "CHAPTER III",
        title: "Player Honorific Titles",
        subtitle: "Earned epithets inscribed beneath your Callsign for combat and exploration buffs.",
        countBadge: `${unlockedTitles.size} / ${allTitles.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${allTitles.map(t => {
              const owned = unlockedTitles.has(t);
              const st = (typeof achSys.getTitleVisualStyle === "function")
                ? achSys.getTitleVisualStyle(t)
                : { bg: "linear-gradient(180deg,#3b2312,#1f1209)", border: "#d4a64a", text: "#fef3c7" };
              const iKey = registerInspectEntry({ kind: "cosmetic_title", owned, title: t, style: st, passive: titlesMap[t] });
              if (!owned) {
                return `
                  <div class="cx-title-card locked" data-cx-inspect="${iKey}">
                    <div class="cx-title-plaque-locked">✦ ??? ✦</div>
                    <span class="cx-title-buff">Locked Title</span>
                  </div>
                `;
              }
              const plaqueCls = `cx-title-plaque${st.plat ? " is-plat" : ""}`;
              return `
                <div class="cx-title-card" data-cx-inspect="${iKey}">
                  <div class="${plaqueCls}" style="background:${st.bg};border-color:${st.border};color:${st.text};">&laquo;&nbsp;${escapeHtml(t)}&nbsp;&raquo;</div>
                  <span class="cx-title-buff">${escapeHtml(titlesMap[t].label)}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      },
      {
        tabLabel: `IV. Badges (${unlockedBadges.size}/${allBadges.length})`,
        kicker: "CHAPTER IV",
        title: "Heraldic Crest Badges",
        subtitle: "Trophy emblems set beside your nameplate, each carrying an enduring stat blessing.",
        countBadge: `${unlockedBadges.size} / ${allBadges.length}`,
        bodyHtml: () => `
          <div class="cx-grid-3">
            ${allBadges.map(bKey => {
              const owned = unlockedBadges.has(bKey);
              const badgeFiles = achSys.BADGE_ICON_FILES || {};
              const bSrc = badgeFiles[bKey] || (String(bKey).startsWith("badge_") ? `assets/ui/trophies/${bKey}.png` : "assets/ui/trophies/trophy_default.png");
              const iKey = registerInspectEntry({ kind: "cosmetic_badge", owned, badgeKey: bKey, cands: [bSrc, "assets/ui/trophies/trophy_default.png"], passive: badgesMap[bKey] });
              return `
                <div class="cx-mini-card" data-cx-inspect="${iKey}" style="align-items:center;text-align:center;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.65);" : "opacity:0.58;"}">
                  ${owned
                    ? renderSmartImgHtml([bSrc, "assets/ui/trophies/trophy_default.png"], {
                        alt: badgesMap[bKey].label,
                        style: "width:30px;height:30px;object-fit:contain;",
                        fallbackGlyph: "🏆"
                      })
                    : `<span style="font-size:1.1rem;">🔒</span>`}
                  <span style="font-size:0.54rem;color:#3f2610;font-weight:700;">${owned ? escapeHtml(badgesMap[bKey].label) : "Locked"}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      },
      (() => {
        const fontCatalog = Array.isArray(achSys.CALLSIGN_FONT_CATALOG) ? achSys.CALLSIGN_FONT_CATALOG : [];
        const colorCatalog = Array.isArray(achSys.CALLSIGN_COLOR_CATALOG) ? achSys.CALLSIGN_COLOR_CATALOG : [];
        const isFontOwned = (fid) => typeof achSys.isCallsignFontUnlocked === "function" ? achSys.isCallsignFontUnlocked(fid, sd) : (fid === "default");
        const fontsOwnedCnt = fontCatalog.filter(f => isFontOwned(f.id)).length;
        const previewCallsign = (sd && sd.achievements && sd.achievements.profile && sd.achievements.profile.callsign) || "Astral Hero";
        const previewColor = (sd && sd.achievements && sd.achievements.profile && sd.achievements.profile.equippedColor) || "gold";
        return {
          tabLabel: `V. Fonts (${fontsOwnedCnt}/${fontCatalog.length})`,
          kicker: "CHAPTER V",
          title: "Callsign Fonts &amp; 8 Ink Colors",
          subtitle: "Stylized display typefaces (5 won at Bubo's Owl's Wager!) paired with 8 primary ink colors.",
          countBadge: `${fontsOwnedCnt} / ${fontCatalog.length}`,
          bodyHtml: () => `
            <div style="display:flex;justify-content:center;gap:6px;margin-bottom:8px;padding:6px;border-radius:8px;background:rgba(15,23,42,0.88);border:1px solid #8a5a18;">
              ${colorCatalog.map(c => `<span title="${escapeHtml(c.label)}" style="width:18px;height:18px;border-radius:50%;background:${c.hex};border:1.5px solid rgba(255,255,255,0.6);box-shadow:0 0 6px ${c.glow};display:inline-block;"></span>`).join("")}
            </div>
            <div class="cx-grid-2">
              ${fontCatalog.map(f => {
                const owned = isFontOwned(f.id);
                const iKey = registerInspectEntry({ kind: "cosmetic_font", owned, font: f, previewCallsign, previewColor });
                return `
                  <div class="cx-mini-card" data-cx-inspect="${iKey}" style="align-items:center;text-align:center;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.68);" : "opacity:0.62;"}">
                    <div style="width:100%;padding:6px 5px;border-radius:6px;background:rgba(15,23,42,0.92);border:1px solid #475569;margin-bottom:2px;">
                      <span style="${owned && typeof achSys.getCallsignInlineStyle === "function" ? achSys.getCallsignInlineStyle(f.id, previewColor, 0.78) : "font-size:0.70rem;color:#94a3b8;font-weight:800;"}">${owned ? escapeHtml(previewCallsign) : "🔒 ???"}</span>
                    </div>
                    <b>${owned ? escapeHtml(f.label) : `🔒 ${escapeHtml(f.source)}`}</b>
                    <span style="font-size:0.54rem;color:#3f2610;">${escapeHtml(f.unlockDesc)}</span>
                  </div>
                `;
              }).join("")}
            </div>
          `
        };
      })()
    ];
  }

  // 8. VOL VIII CHAPTERS (2 Pages: Key Realm Denizens | Event Deck Wayfarers)
  function buildDenizensChapters(sd) {
    const seenEnemies = (sd.enemiesEncountered && typeof sd.enemiesEncountered === "object") ? sd.enemiesEncountered : {};
    const achStats = (sd.achievements && sd.achievements.stats) || {};
    const discoveredEvents = (sd.eventsDiscovered && typeof sd.eventsDiscovered === "object") ? sd.eventsDiscovered : {};

    const orDefeated = (sd.otherRealmDefeated && typeof sd.otherRealmDefeated === "object") ? sd.otherRealmDefeated : {};
    const orinIdentityUnsealed = Boolean(
      orDefeated.sb_00_orin ||
      orDefeated.sb_05_orin ||
      orDefeated.orin ||
      orDefeated.archivist_orin ||
      seenEnemies.BOSS_SB_00_ORIN ||
      sd.orinDefeated ||
      sd.orinBossDefeated
    );
    const mimicMet = Boolean(seenEnemies.MIMIC_CHEST || Number(achStats.mimicsSlain || 0) > 0);
    const peddlerMet = Boolean(discoveredEvents.EVT_PEDDLER || discoveredEvents.WILD_04 || Number(achStats.peddlerDeals || 0) > 0);

    // Pull live modal DOM avatar srcs first if available so Denizen portraits match active in-game NPC portraits!
    const liveBarnabySrc = (document.getElementById("shop-barnaby-avatar") && document.getElementById("shop-barnaby-avatar").getAttribute("src")) || "";
    const liveSmithSrc = (document.getElementById("blacksmith-avatar") && document.getElementById("blacksmith-avatar").getAttribute("src")) || "";
    const cleanLive = (s) => (s && !s.startsWith("data:") && !s.includes("/events/") && !s.includes("ui_forge")) ? s : "";

    const coreDenizens = [
      {
        name: "Archivist Orin",
        role: orinIdentityUnsealed ? "The First Sovereign • Keeper of the First Haven" : "Chronicler of the Astral Cloud",
        isMet: true,
        identityLocked: !orinIdentityUnsealed,
        pills: orinIdentityUnsealed ? ["First Sovereign", "Identity Unsealed"] : ["Recorded Ally", "Identity: ???"],
        lockedFooterNote: "Undiscovered Identity — The earliest chapters of Orin's personal ledger remain sealed under astral wax.",
        cands: [
          "assets/npc/npc_orin.png",
          "assets/npc/orin.png",
          "assets/npcs/npc_orin.png",
          "assets/npcs/orin.png",
          "assets/npcs/archivist_orin.png",
          "assets/other_realm/orin.png",
          "assets/ui/orin_portrait.png"
        ],
        glyph: "🧙‍♂️",
        desc: orinIdentityUnsealed
          ? "Ancient First Sovereign who traded his stone pedestal for a crooked study, pulled your party across the stars to break Malakor's grip, and uses a live fourth-shelf spatial rift as a bookend."
          : "Pipe-smoking archivist of The Other Realm who pulled your party across the stars and sewed tether-charms into your coats—though his own past before the fracture remains suspiciously blank.",
        history: orinIdentityUnsealed
          ? "Long before he traded a stone pedestal for a crooked cottage and a velvet armchair, Orin stood as the First Sovereign—bound directly to the Elemental Keystone alongside the four outer Titans. Because cosmic law forbids any Keystone guardian from striking the one who holds it, Orin reached across the stars after Malakor's betrayal to summon four unbound outsiders who could take the swing for him—and finally tested their full measure himself."
          : "An eccentric star-gazer who claims to be nothing more than a retired librarian cataloguing loose constellations from a crooked cottage in The Other Realm. He plucked two elemental champions—and two bewildered pasture animals—across the dark between stars to stand against Malakor, yet every page of his own archive dated before the Keystone's fracture has been neatly razored out and sealed in wax.",
        quirk: orinIdentityUnsealed
          ? "Hopelessly scatterbrained about mundane chores despite remembering three millennia of celestial history; he color-codes his tea tins by 'emotional resonance,' misplaces his spare inkwell twice a night, and uses a volatile fourth-shelf spatial rift purely as a bookend because he likes how it hums."
          : "Hopelessly scatterbrained about mundane chores despite remembering centuries of celestial history; he color-codes his tea tins by 'emotional resonance,' misplaces his spare inkwell twice a night, and uses a volatile fourth-shelf spatial rift purely as a bookend because he likes how it hums."
      },
      {
        name: "Bubo Montgomery",
        role: "Orin's Star-Owl • Silent Arbiter",
        isMet: true,
        cands: [
          "assets/npc/orin_owl.png",
          "assets/npc/npc_orin_owl.png",
          "assets/npc/npc_owl.png",
          "assets/npc/bubo_montgomery.png",
          "assets/npc/npc_bubo.png",
          "assets/npc/npc_star_owl.png",
          "assets/npc/owl.png",
          "assets/npcs/orin_owl.png",
          "assets/npcs/npc_orin_owl.png",
          "assets/npcs/npc_owl.png",
          "assets/npcs/owl.png",
          "assets/other_realm/orin_owl.png"
        ],
        glyph: "🦉",
        desc: "Ancient star-owl older than the Void Citadel's mortar—runs a cutthroat 2d6 parlor dice hustle from his perch yet panics whenever Lambchop chews near Orin's robe.",
        history: "Older than the Void Citadel's mortar, Bubo has perched on the rafters of the First Haven since the elements were first counted, watching empires rise and crumble through the brass telescope without blinking once. Orin claims Bubo is an impartial cosmic observer, though half the archmages in recorded history suspect the bird is actually the one auditing the timeline.",
        quirk: "Runs a cutthroat 2d6 parlor dice hustle from his perch and hoards thousands of Rubies in a hollow rafter despite having zero use for currency—yet completely loses his composure and puffs up to twice his size whenever Lambchop chews near the hem of Orin's robe."
      },
      {
        name: "Barnaby",
        role: "Wandering Peddler",
        isMet: true,
        cands: [
          "assets/npc/npc_barnaby.png",
          "assets/npc/barnaby.png",
          "assets/npcs/npc_barnaby.png",
          "assets/npcs/npc_01_wandering_peddler.png",
          "assets/npcs/barnaby.png",
          "assets/ui/npc_01_wandering_peddler.png",
          cleanLive(liveBarnabySrc)
        ].filter(Boolean),
        glyph: "🛒",
        desc: "Former Royal Caravan Quartermaster-General who refuses to close shop across the fractured boards—still filing Astral Road taxes and packing four spare velvet coats.",
        history: "Once the Quartermaster-General of Aetherguard's Royal Caravan Guild, Barnaby refused to close shop when the world fractured into five drifting boards. Armed with an ironclad charter and an uncanny knack for arriving five minutes before adventurers do, he still sets up his Emporium at Tiles 25, 50, and 75 across every realm.",
        quirk: "Obsessively files itemized Astral Road tax returns to a treasury that no longer exists, carries four spare velvet coats and a horsehair lint brush through active volcanic ashfalls, and flatly refuses to accept returns on anything that 'growled, bit, or turned out to be furniture.'"
      },
      {
        name: "The Astral Blacksmith",
        role: "Titan of the Anvil",
        isMet: true,
        cands: [
          "assets/npc/astral_blacksmith.png",
          "assets/npc/npc_astral_blacksmith.png",
          "assets/npc/npc_blacksmith.png",
          "assets/npc/the_astral_blacksmith.png",
          "assets/npc/blacksmith.png",
          "assets/npc/npc_02_spectral_blacksmith.png",
          "assets/npc/spectral_blacksmith.png",
          "assets/npcs/astral_blacksmith.png",
          "assets/npcs/npc_astral_blacksmith.png",
          "assets/npcs/npc_blacksmith.png",
          "assets/npcs/npc_02_spectral_blacksmith.png",
          "assets/npcs/blacksmith.png",
          "assets/ui/npc_02_spectral_blacksmith.png",
          cleanLive(liveSmithSrc)
        ].filter(Boolean),
        glyph: "🔨",
        desc: "Elder forge-spirit who chained his anvil between collapsing Waygates to weld star-metal straight into soul-slots—and secretly collects tiny fragile glass figurines.",
        history: "The silent elder brother of the old forge-spirits who hammered the original frames of the five realms. When Malakor shattered the Keystone, the Blacksmith chained his own anvil between the collapsing Waygates so that whatever star-metal he tempers is welded straight into a warrior's equipment slot rather than brittle mortal steel.",
        quirk: "Refuses to speak above a furnace rumble during working hours, judges every hero's character strictly by how dented their boots are, and secretly collects tiny, fragile glass knick-knacks on a shelf behind his anvil where stray sparks can't reach them."
      },
      {
        name: "The Mysterious Peddler",
        role: "Rift Smuggler",
        isMet: peddlerMet,
        cands: [
          "assets/npc/npc_wandering_peddler.png",
          "assets/npc/npc_peddler.png",
          "assets/npc/npc_mysterious_peddler.png",
          "assets/npcs/npc_wandering_peddler.png",
          "assets/npcs/npc_10_rift_walker.png",
          "assets/npcs/mysterious_peddler.png",
          "assets/events/evt_peddler.png"
        ],
        glyph: "🧳",
        desc: peddlerMet
          ? "Rogue timeline smuggler who slipped into the silvery seam between worlds to trade Mastery Relics for coin or Blood Pacts while arguing with his own shadow."
          : "Rumored hooded smuggler who steps out from cracks between the boards during Astral Events.",
        history: "A rogue wayfarer who slipped sideways into the silvery seam between worlds the exact instant Malakor wrenched the Keystone free. Walking the hairline cracks where Barnaby's lawful roads don't reach, he scavenges forbidden Mastery Relics from collapsed timelines and trades them for either glittering Rubies or living vitality.",
        quirk: "Wears three layered travelling cloaks regardless of the weather, insists on paying exact change for things nobody is selling, and talks to his own shadow like an exasperated business partner who keeps auditing his margins."
      },
      {
        name: "The Gilded Mimic",
        role: "Voracious Chest Trickster",
        isMet: mimicMet,
        cands: [
          "assets/npc/enemy_mimic.png",
          "assets/enemies/enemy_mimic.png",
          "assets/npcs/npc_18_gilded_mimic.png",
          "assets/enemies/npc_18_gilded_mimic.png"
        ],
        glyph: "🎁",
        desc: mimicMet
          ? "Feral Void Citadel vault-lock disguised as a gleaming oak chest—obsessively polishes its own brass hinges for compliments and only knows one word: 'FOOD!'"
          : "Whispers warn that not every gilded chest among the Astral Event cards is uninhabited.",
        history: "Originally bred by paranoid Void Citadel treasurers as living vault-locks to guard royal tribute, the Mimics went feral when the realms broke apart—scattering across the boards disguised as gilded oak chests and waiting patiently among Astral Event cards for greedy knuckles to lift the latch.",
        quirk: "Surprisingly self-conscious about woodworking craftsmanship; a Mimic will spend three days polishing its own brass hinges to a mirror shine so adventurers compliment the trim before screaming, and only ever learned a single mortal word—'Food!'"
      }
    ];

    const metCoreCnt = coreDenizens.filter(d => d.isMet).length;

    return [
      {
        tabLabel: `I. Realm Denizens (${metCoreCnt}/${coreDenizens.length})`,
        kicker: "CHAPTER I",
        title: "Denizens of Aetherguard",
        subtitle: "Recurring allies, companions, merchants, smiths, and tricksters met across the five realms.",
        countBadge: `${metCoreCnt} / ${coreDenizens.length}`,
        bodyHtml: () => `
          <div class="cx-hero-list" style="gap:6px;">
            ${coreDenizens.map(d => {
              const iKey = registerInspectEntry({ kind: "denizen", data: d });
              return `
              <div class="cx-hero-row" data-cx-inspect="${iKey}" style="padding:6px;${d.isMet ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.68;"}">
                ${renderSmartImgHtml(d.cands, {
                  alt: d.isMet ? d.name : "???",
                  style: `width:48px;height:48px;border-radius:8px;object-fit:cover;${d.isMet ? "" : "filter:brightness(0.08);"}`,
                  fallbackGlyph: d.glyph
                })}
                <div style="min-width:0;">
                  <b>${d.isMet ? escapeHtml(d.name) : "???"}</b>
                  <span style="font-size:0.59rem;color:#8a5a18;font-weight:800;"> • ${escapeHtml(d.role)}</span>
                  <p>${escapeHtml(d.desc)}</p>
                </div>
              </div>
              `;
            }).join("")}
          </div>
        `
      }
    ];
  }


  // 9. VOL IX CHAPTERS (2 Pages: The Ten Astral Summons | Summoning Stones & Passives)
  function buildSummonsChapters(sd) {
    const catalog = (window.SummonSystem && typeof window.SummonSystem.getCatalog === "function")
      ? window.SummonSystem.getCatalog()
      : (getTables().summons || []);
    const isUnl = (row) => (window.SummonSystem && typeof window.SummonSystem.isSummonUnlocked === "function")
      ? window.SummonSystem.isSummonUnlocked(row.summon_id, sd)
      : isItemUnlockedInSave(row.stone_id, sd);

    const unlockedCnt = catalog.filter(isUnl).length;

    return [
      {
        tabLabel: `I. Entities (${unlockedCnt}/${catalog.length})`,
        kicker: "CHAPTER I",
        title: "The Ten Astral Summons",
        subtitle: "Unsealed via Orin's Starchart across Boards 1–5. Tap any card to inspect & preview its 15s Cut-In!",
        countBadge: `${unlockedCnt} / ${catalog.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${catalog.map(s => {
              const owned = isUnl(s);
              const portCands = (window.SummonSystem && typeof window.SummonSystem.getPortraitCandidates === "function")
                ? window.SummonSystem.getPortraitCandidates(s)
                : [`assets/summons/portraits/${String(s.summon_id || "").toLowerCase()}.png`];
              const stoneCands = (window.SummonSystem && typeof window.SummonSystem.getStoneIconCandidates === "function")
                ? window.SummonSystem.getStoneIconCandidates(s)
                : [`assets/summons/stones/${String(s.stone_id || "").toLowerCase()}.png`];
              const iKey = registerInspectEntry({ kind: "summon", owned, portCands, stoneCands, row: s });
              return `
                <div class="cx-mini-card" data-cx-inspect="${iKey}" style="position:relative;align-items:center;text-align:center;padding:8px 6px;${owned ? "border-color:#a855f7;background:linear-gradient(165deg,rgba(250,245,255,0.78),rgba(254,243,199,0.68));" : "opacity:0.68;"}">
                  <div style="position:relative;width:64px;height:64px;display:flex;align-items:center;justify-content:center;">
                    ${renderSmartImgHtml(portCands, {
                      alt: owned ? s.summon_name : "???",
                      style: `width:62px;height:62px;border-radius:8px;object-fit:contain;${owned ? "" : "filter:brightness(0.06);"}`,
                      fallbackGlyph: "🌟"
                    })}
                    ${owned ? `<div style="position:absolute;right:-6px;bottom:-4px;width:24px;height:24px;border-radius:50%;background:#0f172a;border:1.5px solid #fde047;padding:2px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.65);">${renderSmartImgHtml(stoneCands, { alt: s.stone_name, style: "width:18px;height:18px;object-fit:contain;", fallbackGlyph: "🔮" })}</div>` : ""}
                  </div>
                  <b style="margin-top:3px;color:#3b0764;">${owned ? escapeHtml(s.summon_name) : "???"}</b>
                  ${owned && s.epithet ? `<span style="font-size:0.53rem;color:#7e22ce;font-style:italic;line-height:1.15;">${escapeHtml(s.epithet)}</span>` : ""}
                  <span style="font-size:0.56rem;color:#6b21a8;font-weight:800;">${escapeHtml(s.element)} • Board ${escapeHtml(s.board_gate)} (${escapeHtml(s.constellation_nodes)}★)</span>
                  <span style="font-size:0.55rem;line-height:1.22;color:#3f2610;">${owned ? escapeHtml(`${s.call_name} (${s.mp_cost} MP)`) : `Unseal in Orin's Starchart (Board ${escapeHtml(s.board_gate)}+)`}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      },
      {
        tabLabel: `II. Stones (${unlockedCnt}/${catalog.length})`,
        kicker: "CHAPTER II",
        title: "Summoning Stones &amp; Passives",
        subtitle: "Each hero may attune one unique Summoning Stone in the Astral Armory for permanent passive traits.",
        countBadge: `${unlockedCnt} / ${catalog.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${catalog.map(s => {
              const owned = isUnl(s);
              const portCands = (window.SummonSystem && typeof window.SummonSystem.getPortraitCandidates === "function")
                ? window.SummonSystem.getPortraitCandidates(s)
                : [`assets/summons/portraits/${String(s.summon_id || "").toLowerCase()}.png`];
              const stoneCands = (window.SummonSystem && typeof window.SummonSystem.getStoneIconCandidates === "function")
                ? window.SummonSystem.getStoneIconCandidates(s)
                : [`assets/summons/stones/${String(s.stone_id || "").toLowerCase()}.png`];
              const wearer = (window.SummonSystem && typeof window.SummonSystem.findStoneWearer === "function")
                ? window.SummonSystem.findStoneWearer(s.stone_id, sd)
                : null;
              const iKey = registerInspectEntry({ kind: "summon", owned, portCands, stoneCands, row: s });
              return `
                <div class="cx-mini-card" data-cx-inspect="${iKey}" style="align-items:center;text-align:center;padding:7px 6px;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.66);" : "opacity:0.65;"}">
                  ${renderSmartImgHtml(stoneCands, {
                    alt: owned ? s.stone_name : "???",
                    style: `width:46px;height:46px;object-fit:contain;${owned ? "" : "filter:brightness(0.06);"}`,
                    fallbackGlyph: "🔮"
                  })}
                  <b>${owned ? escapeHtml(s.stone_name) : "???"}</b>
                  <span style="font-size:0.55rem;color:#8a5a18;font-weight:800;">${owned ? escapeHtml(s.summon_name) : `${escapeHtml(s.element)} Stone • B${escapeHtml(s.board_gate)}`}</span>
                  <span style="font-size:0.54rem;line-height:1.22;color:#3f2610;">${owned ? escapeHtml(s.passive_summary) : "Sealed Constellation"}</span>
                  ${owned && wearer && wearer.hero ? `<span style="font-size:0.52rem;color:#15803d;font-weight:900;">✓ Attuned: ${escapeHtml(wearer.hero.name)}</span>` : ""}
                </div>
              `;
            }).join("")}
          </div>
        `
      }
    ];
  }


  // 10. VOL X CHAPTERS (3 Pages: Fractured T1 | Rough-Cut T2 | Master-Cut Sovereign T3 + Socket Rules)
  function buildGemstonesChapters(sd) {
    const catalog = (window.GemSystem && typeof window.GemSystem.getCatalog === "function")
      ? window.GemSystem.getCatalog()
      : (getTables().gemstones || []);
    const isDisc = (g) => (window.GemSystem && typeof window.GemSystem.isGemDiscovered === "function")
      ? window.GemSystem.isGemDiscovered(g.gem_id, sd)
      : false;

    const renderTierPage = (tierNum, romanNum, shortTab, title, subtitle) => {
      const rows = catalog.filter(g => Number(g.tier_num) === tierNum);
      const tierDisc = rows.filter(isDisc).length;
      const borderCol = tierNum === 3 ? "#facc15" : (tierNum === 2 ? "#38bdf8" : "#64748b");

      return {
        tabLabel: `${romanNum}. ${shortTab} (${tierDisc}/${rows.length})`,
        kicker: `CHAPTER ${romanNum}`,
        title,
        subtitle: `${subtitle} • Heroes awaken 5 Gem Sockets at 10 / 20 / 30 / 40 / 50 Forge Tempers.`,
        countBadge: `${tierDisc} / ${rows.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${rows.map(g => {
              const owned = isDisc(g);
              const cands = (window.GemSystem && typeof window.GemSystem.getGemIconCandidates === "function")
                ? window.GemSystem.getGemIconCandidates(g)
                : [`assets/gems/${String(g.icon_slug || g.gem_id || "").toLowerCase()}.png`];
              const totalCnt = (window.GemSystem && typeof window.GemSystem.getTotalOwnedGemCount === "function")
                ? window.GemSystem.getTotalOwnedGemCount(g.gem_id, sd)
                : 0;
              const socketedHeroes = [];
              if (owned && Array.isArray(sd.party) && window.GemSystem) {
                sd.party.forEach(h => {
                  const unlocked = window.GemSystem.getHeroUnlockedSocketCount(h, sd);
                  const socks = window.GemSystem.ensureHeroGemSockets(h);
                  let cnt = 0;
                  for (let i = 0; i < unlocked; i++) {
                    if (socks[i] && String(socks[i]).toLowerCase() === String(g.gem_id).toLowerCase()) cnt++;
                  }
                  if (cnt > 0) socketedHeroes.push(cnt > 1 ? `${h.name} ×${cnt}` : h.name);
                });
              }
              const iKey = registerInspectEntry({ kind: "gemstone", row: g, owned, cands });
              return `
                <div class="cx-mini-card" data-cx-inspect="${iKey}" style="flex-direction:row;align-items:center;gap:8px;padding:7px;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.68);" : "opacity:0.65;"}">
                  <div style="width:46px;height:46px;flex-shrink:0;border-radius:8px;background:rgba(15,23,42,0.90);display:flex;align-items:center;justify-content:center;border:1.5px solid ${borderCol};box-shadow:inset 0 0 10px rgba(0,0,0,0.6);">
                    ${renderSmartImgHtml(cands, {
                      alt: owned ? g.gem_name : "???",
                      trimMode: "weapon",
                      style: `width:40px;height:40px;object-fit:contain;${owned ? "" : "filter:brightness(0.06);"}`,
                      fallbackGlyph: "💎"
                    })}
                  </div>
                  <div style="min-width:0;flex:1;display:flex;flex-direction:column;gap:1px;text-align:left;">
                    <b style="font-size:0.66rem;color:#2b1606;line-height:1.15;">${owned ? escapeHtml(g.gem_name) : `??? (${escapeHtml(g.gem_family)})`}</b>
                    <span style="font-size:0.55rem;font-weight:800;color:${owned ? "#15803d" : "#6b3e11"};line-height:1.2;">${owned ? escapeHtml(g.stat_summary) : `Tier ${tierNum} ${escapeHtml(g.tier_label)}`}</span>
                    <span style="font-size:0.53rem;color:#5a3714;">${owned ? `Owned: ${totalCnt}${socketedHeroes.length ? ` • ${escapeHtml(socketedHeroes.join(", "))}` : ""}` : "Undiscovered"}</span>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `
      };
    };

    return [
      renderTierPage(1, "I", "Fractured", "Fractured Shards (Tier I)", "Found in Chests, Mimics, Elites & Barnaby's Emporium"),
      renderTierPage(2, "II", "Rough-Cut", "Rough-Cut Jewels (Tier II)", "Cut 3 Fractured → 1 Rough-Cut (◆ 75) or Board 3+ Boss Drops"),
      renderTierPage(3, "III", "Master-Cut", "Master-Cut Sovereigns (Tier III)", "Cut 3 Rough-Cut → 1 Master-Cut (◆ 225) or Board 5 / Superboss Drops")
    ];
  }

  function getVolumeChapters(shelfKey, sd = getSave()) {
    if (shelfKey === "bestiary") return buildBestiaryChapters(sd);
    if (shelfKey === "binder") return buildBinderChapters(sd);
    if (shelfKey === "weapons") return buildWeaponsChapters(sd);
    if (shelfKey === "armor") return buildArmorChapters(sd);
    if (shelfKey === "relics") return buildRelicsChapters(sd);
    if (shelfKey === "recipes") return buildRecipesChapters(sd);
    if (shelfKey === "cosmetics") return buildCosmeticsChapters(sd);
    if (shelfKey === "denizens") return buildDenizensChapters(sd);
    if (shelfKey === "summons") return buildSummonsChapters(sd);
    if (shelfKey === "gemstones") return buildGemstonesChapters(sd);
    return buildBestiaryChapters(sd);
  }

  // ==================== VOLUME FRONT COVER, CHAPTER PAGES & BACK COVER RENDERERS ====================
  function renderVolumeFrontCoverView(shelfKey, chapters, animDir = null) {
    resetSmartImageQueue();
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const meta = VOLUME_META[shelfKey] || VOLUME_META.bestiary;
    const cacheKey = `front:${meta.slug}`;
    const cachedUrl = _resolvedVolCoverCache[cacheKey] || "";
    const cands = getVolumeCoverCandidates(meta.slug, false);
    const shelfIdx = SHELF_ORDER.indexOf(shelfKey);
    const prevShelf = shelfIdx > 0 ? SHELF_ORDER[shelfIdx - 1] : null;
    const prevMeta = prevShelf ? VOLUME_META[prevShelf] : null;

    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (wrapEl) wrapEl.classList.add("is-vol-cover");

    pageEl.className = "cx-page" + (animDir ? " flip-in" : "");
    pageEl.innerHTML = `
      <div class="cx-cover cx-vol-fallback-tome cx-vol-open-trigger" id="cx-vol-cover-fb" style="cursor:pointer;display:${cachedUrl ? "none" : "flex"};background:${meta.grad};border-color:${meta.border};">
        <div class="cx-cover-crest">${meta.crest}</div>
        <div class="cx-cover-kicker">${escapeHtml(meta.roman)}</div>
        <h1 class="cx-cover-title">${escapeHtml(meta.title)}</h1>
        <div class="cx-cover-rule"></div>
        <p class="cx-cover-sub" style="margin-bottom:0;">${escapeHtml(meta.subtitle)}</p>
      </div>
      <div class="cx-cover-art-stage" id="cx-vol-cover-stage" style="position:absolute;inset:0;z-index:2;opacity:${cachedUrl ? "1" : "0"};transition:opacity 0.16s ease;">
        <div class="cx-cover-art-box">
          <img
            id="cx-vol-front-img"
            class="cx-cover-art-img"
            src="${cachedUrl || "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"}"
            alt="${escapeHtml(meta.roman + " — " + meta.title)}"
          />
          <button type="button" class="cx-cover-body-hit cx-vol-open-trigger" style="width:100%;" title="Tap to Open ${escapeHtml(meta.title)}" aria-label="Open ${escapeHtml(meta.title)}"></button>
        </div>
      </div>
    `;

    if (!cachedUrl) {
      probeVolumeCoverArt(
        cacheKey,
        cands,
        document.getElementById("cx-vol-front-img"),
        document.getElementById("cx-vol-cover-stage"),
        document.getElementById("cx-vol-cover-fb")
      );
    }

    pageEl.querySelectorAll(".cx-vol-open-trigger").forEach(btn => {
      btn.onclick = () => goToVolumePage(1);
    });

    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (numEl) numEl.textContent = `${meta.shortRoman} • ${chapters.length} ${chapters.length === 1 ? "Chapter" : "Chapters"}`;
    if (prevBtn) {
      prevBtn.textContent = prevMeta ? `◀ ${prevMeta.shortRoman.toUpperCase()}` : "◀ PREV";
      prevBtn.style.visibility = prevMeta ? "visible" : "hidden";
      prevBtn.disabled = !prevMeta;
    }
    if (nextBtn) {
      nextBtn.textContent = "OPEN ▶";
      nextBtn.style.visibility = "visible";
      nextBtn.disabled = false;
      nextBtn.style.opacity = "";
    }
  }

  function renderVolumeBackCoverView(shelfKey, chapters, animDir = null) {
    resetSmartImageQueue();
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const meta = VOLUME_META[shelfKey] || VOLUME_META.bestiary;
    const cacheKey = `back:${meta.slug}`;
    const cachedUrl = _resolvedVolCoverCache[cacheKey] || "";
    const cands = getVolumeCoverCandidates(meta.slug, true);

    const nextShelf = getAdjacentVolumeKey(shelfKey, 1);
    const nextMeta = VOLUME_META[nextShelf] || VOLUME_META.bestiary;
    const isLastVol = (SHELF_ORDER.indexOf(shelfKey) === SHELF_ORDER.length - 1);
    const nextPromptLabel = isLastVol
      ? `RETURN TO ${nextMeta.roman} ▶`
      : `OPEN ${nextMeta.roman}: ${nextMeta.title} ▶`;

    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (wrapEl) wrapEl.classList.add("is-vol-cover");

    pageEl.className = "cx-page" + (animDir ? " flip-in" : "");
    pageEl.innerHTML = `
      <div class="cx-cover is-back-fallback cx-vol-next-tome-trigger" id="cx-vol-back-fb" style="cursor:pointer;display:${cachedUrl ? "none" : "flex"};background:${meta.grad};border-color:${meta.border};">
        <div class="cx-back-seal-ring">${meta.crest}</div>
        <div class="cx-cover-kicker">END OF ${escapeHtml(meta.roman)}</div>
        <div class="cx-cover-rule"></div>
        <p class="cx-cover-sub" style="margin-bottom:0;">${escapeHtml(meta.title)} Closed</p>
      </div>
      <div class="cx-cover-art-stage" id="cx-vol-back-stage" style="position:absolute;inset:0;z-index:2;opacity:${cachedUrl ? "1" : "0"};transition:opacity 0.16s ease;">
        <div class="cx-cover-art-box">
          <img
            id="cx-vol-back-img"
            class="cx-cover-art-img"
            src="${cachedUrl || "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"}"
            alt="${escapeHtml(meta.roman + " — Back Cover")}"
          />
          <button type="button" class="cx-cover-body-hit cx-vol-next-tome-trigger" style="width:100%;" title="${escapeHtml(nextPromptLabel)}" aria-label="${escapeHtml(nextPromptLabel)}"></button>
        </div>
      </div>
    `;

    if (!cachedUrl) {
      probeVolumeCoverArt(
        cacheKey,
        cands,
        document.getElementById("cx-vol-back-img"),
        document.getElementById("cx-vol-back-stage"),
        document.getElementById("cx-vol-back-fb")
      );
    }

    pageEl.querySelectorAll(".cx-vol-next-tome-trigger").forEach(btn => {
      btn.onclick = () => advanceToNextVolume();
    });
    pageEl.querySelectorAll(".cx-vol-prev-ch-trigger").forEach(btn => {
      btn.onclick = () => goToVolumePage(chapters.length);
    });

    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (numEl) numEl.textContent = `End of ${meta.shortRoman}`;
    if (prevBtn) {
      prevBtn.textContent = "◀ PREV";
      prevBtn.style.visibility = "visible";
      prevBtn.disabled = false;
    }
    if (nextBtn) {
      nextBtn.textContent = `${nextMeta.shortRoman.toUpperCase()} ▶`;
      nextBtn.style.visibility = "visible";
      nextBtn.disabled = false;
      nextBtn.style.opacity = "";
    }
  }

  function renderVolumeChapterPageView(shelfKey, chapters, chIdx, animDir = null, preserveScrollTop = null) {
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const meta = VOLUME_META[shelfKey] || VOLUME_META.bestiary;
    const ch = chapters[chIdx] || chapters[0];

    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (wrapEl) wrapEl.classList.remove("is-vol-cover");

    resetInspectRegistry();
    pageEl.className = "cx-page" + (animDir ? " flip-in" : "");
    pageEl.innerHTML = `
      ${renderBookChapterHeaderHtml({
        shelfKey,
        chapterIndex: chIdx,
        chapters,
        kicker: ch.kicker,
        title: ch.title,
        subtitle: ch.subtitle,
        countBadge: ch.countBadge
      })}
      ${ch.bodyHtml()}
    `;
    pageEl.scrollTop = preserveScrollTop !== null ? preserveScrollTop : 0;

    pageEl.querySelectorAll("[data-cx-vpage]").forEach(btn => {
      btn.onclick = () => goToVolumePage(Number(btn.dataset.cxVpage));
    });

    // Collectible detail popup binding across all 8 Volumes
    pageEl.querySelectorAll("[data-cx-inspect]").forEach(el => {
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const key = el.getAttribute("data-cx-inspect");
        if (key && _inspectRegistry[key]) {
          openCollectibleInspector(_inspectRegistry[key]);
        }
      });
    });

    // Recipe card flip binding (in-place without losing scroll position)
    pageEl.querySelectorAll("[data-cx-rflip]").forEach(card => {
      card.onclick = (ev) => {
        if (ev.target && ev.target.closest("[data-cx-inspect]")) return;
        const rid = card.dataset.cxRflip;
        if (flippedRecipes.has(rid)) flippedRecipes.delete(rid);
        else flippedRecipes.add(rid);
        const keepY = pageEl.scrollTop;
        const latestChapters = getVolumeChapters(shelfKey);
        renderVolumeChapterPageView(shelfKey, latestChapters, chIdx, null, keepY);
      };
    });

    hydrateSmartImages(pageEl);

    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (numEl) {
      numEl.textContent = `${meta.shortRoman} • Ch. ${chIdx + 1}/${chapters.length} (${ch.countBadge})`;
    }
    if (prevBtn) {
      prevBtn.textContent = chIdx === 0 ? "◀ COVER" : "◀ PREV";
      prevBtn.style.visibility = "visible";
      prevBtn.disabled = false;
    }
    if (nextBtn) {
      nextBtn.textContent = chIdx >= chapters.length - 1 ? "CLOSE TOME ▶" : "NEXT ▶";
      nextBtn.style.visibility = "visible";
      nextBtn.disabled = false;
      nextBtn.style.opacity = "";
    }
  }

  // Animated page turn within or across Volumes!
  function animateTomeFlip(dir, applyStateFn) {
    if (isFlipping) return;
    isFlipping = true;
    playPageTurnSfx();
    const pageEl = document.getElementById("cx-page-el");
    if (pageEl) pageEl.classList.add(dir === "next" ? "flip-out-next" : "flip-out-prev");
    setTimeout(() => {
      applyStateFn(dir);
      isFlipping = false;
    }, 185);
  }

  function goToVolumePage(targetPageIdx) {
    const chapters = getVolumeChapters(activeShelf);
    const maxIdx = chapters.length + 1; // 0 = Front Cover, 1..N = Chapters, N+1 = Back Cover
    const clamped = Math.max(0, Math.min(maxIdx, Number(targetPageIdx || 0)));
    if (clamped === volumePageIdx || isFlipping) return;
    const dir = clamped > volumePageIdx ? "next" : "prev";
    animateTomeFlip(dir, (d) => {
      volumePageIdx = clamped;
      renderActiveShelf(d);
    });
  }

  function advanceToNextVolume() {
    const nextShelf = getAdjacentVolumeKey(activeShelf, 1);
    animateTomeFlip("next", (d) => {
      activeShelf = nextShelf;
      volumePageIdx = 0;
      renderActiveShelf(d);
      scrollActiveShelfBtnIntoView();
    });
  }

  function stepBackToPrevVolume() {
    const curIdx = SHELF_ORDER.indexOf(activeShelf);
    if (curIdx <= 0) return;
    const prevShelf = SHELF_ORDER[curIdx - 1];
    const prevChapters = getVolumeChapters(prevShelf);
    animateTomeFlip("prev", (d) => {
      activeShelf = prevShelf;
      volumePageIdx = prevChapters.length + 1; // Land on previous Volume's Back Cover!
      renderActiveShelf(d);
      scrollActiveShelfBtnIntoView();
    });
  }

  function handleVolumeNextStep() {
    const chapters = getVolumeChapters(activeShelf);
    const backCoverIdx = chapters.length + 1;
    if (volumePageIdx < backCoverIdx) {
      goToVolumePage(volumePageIdx + 1);
    } else {
      advanceToNextVolume();
    }
  }

  function handleVolumePrevStep() {
    if (volumePageIdx > 0) {
      goToVolumePage(volumePageIdx - 1);
    } else {
      stepBackToPrevVolume();
    }
  }

  // ==================== MODAL DOM & NAVIGATION BINDINGS ====================
  function ensureModal() {
    injectStyles();
    let modal = document.getElementById("modal-codex");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "modal-codex";
    modal.innerHTML = `
      <div class="cx-book-wrap">
        <div class="cx-tome">
          <div class="cx-spine"></div>
          <div class="cx-topbar">
            <span style="display:flex;align-items:center;gap:6px;"><img id="cx-topbar-icon" src="assets/ui/icons/ui_cloud.png" alt="" style="width:18px;height:18px;object-fit:contain;vertical-align:middle;" onerror="this.style.display='none';" /><span id="cx-topbar-title">THE ASTRAL CLOUD • GUIDEBOOK</span></span>
            <button type="button" class="cx-close-btn" id="btn-close-codex">✕ CLOSE</button>
          </div>
          <div class="cx-shelf-bar" id="cx-shelf-bar">
            <button type="button" class="cx-shelf-btn" data-cx-shelf="bestiary">👹 Bestiary</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="binder">🃏 Events</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="weapons">⚔️ Weapons</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="armor">🛡️ Gear</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="relics">🔮 Relics</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="recipes">🍳 Recipes</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="cosmetics">👑 Cosmetics</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="denizens">🤝 Denizens</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="summons">🌟 Summons</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="gemstones">💎 Gems</button>
          </div>
          <div class="cx-page-stage" id="cx-page-stage">
            <div class="cx-page-bg-layer" id="cx-page-bg-layer"></div>
            <div class="cx-page" id="cx-page-el"></div>
          </div>
          <div class="cx-footer">
            <button type="button" class="cx-nav-btn" id="cx-prev-btn">◀ PREV</button>
            <span class="cx-page-num" id="cx-page-num"></span>
            <button type="button" class="cx-nav-btn" id="cx-next-btn">NEXT ▶</button>
          </div>
        </div>
        <div class="cx-tabs" id="cx-tabs"></div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById("btn-close-codex").onclick = close;
    modal.addEventListener("click", (ev) => { if (ev.target === modal) close(); });

    document.querySelectorAll(".cx-shelf-btn").forEach(btn => {
      btn.onclick = () => {
        playPageTurnSfx();
        setShelf(btn.dataset.cxShelf, { showCover: true });
      };
    });

    document.getElementById("cx-prev-btn").onclick = () => {
      if (activeShelf === "codex") goToPage(currentPage - 1);
      else handleVolumePrevStep();
    };

    let _marginTaps = 0;
    document.getElementById("cx-next-btn").onclick = () => {
      if (activeShelf !== "codex") {
        handleVolumeNextStep();
        return;
      }
      if (currentPage >= PAGES.length - 1) {
        _marginTaps++;
        if (_marginTaps >= 3) {
          _marginTaps = 0;
          if (typeof window.showToast === "function") {
            window.showToast('📜 Torn Margin Note: "Note to self: DO NOT leave the Elemental Matrix page near Beefstew again." — Orin');
          }
        }
        return;
      }
      _marginTaps = 0;
      goToPage(currentPage + 1);
    };

    let touchStartY = null;
    const stage = document.getElementById("cx-page-stage");
    stage.addEventListener("pointerdown", (ev) => {
      touchStartX = ev.clientX;
      touchStartY = ev.clientY;
    });
    stage.addEventListener("pointerup", (ev) => {
      if (touchStartX === null) return;
      const dx = ev.clientX - touchStartX;
      const dy = touchStartY !== null ? Math.abs(ev.clientY - touchStartY) : 0;
      touchStartX = null;
      touchStartY = null;
      // Ignore vertical scroll drags; only flip on clear horizontal swipe!
      if (Math.abs(dx) < 46 || Math.abs(dx) < dy * 1.25) return;
      if (activeShelf === "codex") {
        if (dx < 0) goToPage(currentPage + 1);
        else goToPage(currentPage - 1);
      } else {
        if (dx < 0) handleVolumeNextStep();
        else handleVolumePrevStep();
      }
    });

    const tabsEl = document.getElementById("cx-tabs");
    tabsEl.innerHTML = PAGES.map((p, i) => (
      i === 0 ? "" : `<button type="button" class="cx-tab-btn" data-cx-tab="${i}">${p.tab}</button>`
    )).join("");
    tabsEl.querySelectorAll(".cx-tab-btn").forEach(btn => {
      btn.onclick = () => goToPage(Number(btn.dataset.cxTab));
    });

    return modal;
  }

  function renderCurrentPage(animDir = null) {
    resetSmartImageQueue();
    const pageEl = document.getElementById("cx-page-el");
    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (!pageEl) return;

    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (wrapEl) {
      wrapEl.classList.remove("is-vol-cover");
      const onCover = (activeShelf === "codex" && currentPage === 0);
      wrapEl.classList.toggle("is-cover-page", onCover);
      if (onCover) wrapEl.classList.add("has-cover-art");
    }
    const p = PAGES[currentPage] || PAGES[0];
    pageEl.className = "cx-page" + (animDir ? " flip-in" : "");
    pageEl.innerHTML = p.html();
    pageEl.scrollTop = 0;
    pageEl.querySelectorAll("[data-cx-go]").forEach(btn => {
      btn.onclick = () => goToPage(Number(btn.dataset.cxGo));
    });
    hydrateSmartImages(pageEl);

    if (numEl) numEl.textContent = currentPage === 0 ? "" : `Page ${currentPage + 1} / ${PAGES.length}`;
    if (prevBtn) {
      prevBtn.textContent = "◀ PREV";
      prevBtn.style.visibility = "visible";
      prevBtn.disabled = currentPage <= 0;
    }
    if (nextBtn) {
      nextBtn.textContent = "NEXT ▶";
      nextBtn.style.visibility = "visible";
      nextBtn.disabled = false;
      nextBtn.style.opacity = currentPage >= PAGES.length - 1 ? "0.48" : "";
    }
    document.querySelectorAll("#cx-tabs .cx-tab-btn").forEach(b => {
      b.classList.toggle("active", Number(b.dataset.cxTab) === currentPage);
    });
  }

  function goToPage(targetIdx) {
    const next = Math.max(0, Math.min(PAGES.length - 1, Number(targetIdx || 0)));
    if (next === currentPage || isFlipping) return;
    isFlipping = true;
    const dir = next > currentPage ? "next" : "prev";
    playPageTurnSfx();
    const pageEl = document.getElementById("cx-page-el");
    if (pageEl) pageEl.classList.add(dir === "next" ? "flip-out-next" : "flip-out-prev");
    setTimeout(() => {
      currentPage = next;
      renderCurrentPage(dir);
      isFlipping = false;
    }, 190);
  }

  function applyModalModeChrome(isGuideMode) {
    const shelfBar = document.getElementById("cx-shelf-bar");
    const tabsEl = document.getElementById("cx-tabs");
    const footerEl = document.querySelector("#modal-codex .cx-footer");
    const iconEl = document.getElementById("cx-topbar-icon");
    const titleEl = document.getElementById("cx-topbar-title");

    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (wrapEl && !isGuideMode) wrapEl.classList.remove("is-cover-page");
    if (wrapEl && isGuideMode) wrapEl.classList.remove("is-vol-cover");
    if (shelfBar) shelfBar.style.display = isGuideMode ? "none" : "flex";
    if (tabsEl) tabsEl.style.display = isGuideMode ? "flex" : "none";
    if (footerEl) footerEl.style.justifyContent = "space-between";

    if (iconEl) {
      iconEl.style.display = "";
      if (isGuideMode) {
        iconEl.onerror = function () { this.style.display = "none"; };
        iconEl.src = "assets/ui/icons/ui_cloud.png";
      } else {
        iconEl.onerror = function () {
          this.onerror = function () { this.style.display = "none"; };
          this.src = "assets/ui/icons/ui_guidebook_icon.png";
        };
        iconEl.src = "assets/ui/icons/ui_encyclopedia_icon.png";
      }
    }
    if (titleEl) {
      titleEl.textContent = isGuideMode ? "THE ASTRAL CLOUD • GUIDEBOOK" : "THE AETHERGUARD ENCYCLOPEDIA";
    }
  }

  function renderActiveShelf(animDir = null) {
    ensurePageBackgroundProbed();
    const isGuideMode = (activeShelf === "codex");
    applyModalModeChrome(isGuideMode);
    document.querySelectorAll(".cx-shelf-btn").forEach(b => b.classList.toggle("active", b.dataset.cxShelf === activeShelf));

    if (isGuideMode) {
      renderCurrentPage(animDir);
      return;
    }

    const chapters = getVolumeChapters(activeShelf);
    const backCoverIdx = chapters.length + 1;
    if (volumePageIdx <= 0) {
      volumePageIdx = 0;
      renderVolumeFrontCoverView(activeShelf, chapters, animDir);
    } else if (volumePageIdx >= backCoverIdx) {
      volumePageIdx = backCoverIdx;
      renderVolumeBackCoverView(activeShelf, chapters, animDir);
    } else {
      renderVolumeChapterPageView(activeShelf, chapters, volumePageIdx - 1, animDir);
    }
  }

  function setShelf(shelf, opts = {}) {
    activeShelf = shelf || "codex";
    if (activeShelf === "codex") {
      volumePageIdx = 0;
    } else if (typeof opts.startVolumePage === "number") {
      volumePageIdx = opts.startVolumePage;
    } else {
      volumePageIdx = opts.showCover === false ? 1 : 0;
    }
    renderActiveShelf(null);
    scrollActiveShelfBtnIntoView();
  }

  function openGuidebook(startPage = 0) {
    const modal = ensureModal();
    currentPage = Math.max(0, Math.min(PAGES.length - 1, Number(startPage || 0)));
    setShelf("codex", { showCover: false });
    modal.style.display = "flex";
  }

  function openEncyclopedia(startShelf = "bestiary", opts = {}) {
    const modal = ensureModal();
    const target = SHELF_ORDER.includes(String(startShelf)) ? String(startShelf) : "bestiary";
    const showCover = opts.showCover !== undefined ? Boolean(opts.showCover) : true;
    setShelf(target, { showCover });
    modal.style.display = "flex";
  }

  function open(startPageOrShelf = 0) {
    if (typeof startPageOrShelf === "string" && startPageOrShelf !== "codex") {
      openEncyclopedia(startPageOrShelf);
    } else {
      openGuidebook(typeof startPageOrShelf === "number" ? startPageOrShelf : 0);
    }
  }


  // ==================== COLLECTIBLE DETAIL INSPECTOR POPUP (ALL 8 VOLUMES) ====================
  function renderInspectorImgHtml(candidates, opts = {}) {
    const list = expandCandidateVariants(candidates);
    const alt = escapeHtml(opts.alt || "");
    const style = opts.style || "";
    const trimMode = opts.trimMode || "";
    const fb = opts.fallbackGlyph || "✦";
    if (!list.length) {
      return `<span class="cxi-glyph-fb" style="${style}">${fb}</span>`;
    }
    return `<img class="cxi-smart-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-cxi-candidates="${escapeHtml(list.join("|"))}" data-cxi-trim="${trimMode}" alt="${alt}" style="${style}" /><span class="cxi-glyph-fb" style="display:none;${style}">${fb}</span>`;
  }

  function hydrateInspectorImages(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll("img[data-cxi-candidates]").forEach(imgEl => {
      const list = (imgEl.dataset.cxiCandidates || "").split("|").filter(Boolean);
      const trimMode = imgEl.dataset.cxiTrim || "";
      let idx = 0;
      const tryNext = () => {
        if (!imgEl.isConnected) return;
        if (idx >= list.length) {
          imgEl.style.display = "none";
          if (imgEl.nextElementSibling && imgEl.nextElementSibling.classList.contains("cxi-glyph-fb")) {
            imgEl.nextElementSibling.style.display = "inline-flex";
          }
          return;
        }
        const url = list[idx++];
        const probe = new Image();
        probe.onload = () => {
          if (!imgEl.isConnected) return;
          imgEl.onload = function () {
            if (trimMode === "frame" && typeof window._autoTrimFrameImg === "function") {
              window._autoTrimFrameImg(imgEl);
            } else if (trimMode === "bg" && typeof window._autoTrimBgImg === "function") {
              window._autoTrimBgImg(imgEl);
            } else if (trimMode === "weapon" && typeof window._autoStripWhiteWeaponBg === "function") {
              window._autoStripWhiteWeaponBg(imgEl);
            }
          };
          imgEl.src = url;
        };
        probe.onerror = tryNext;
        probe.src = url;
      };
      tryNext();
    });
  }

  function ensureInspectModal() {
    let backdrop = document.getElementById("cx-inspect-backdrop");
    if (backdrop) return backdrop;
    backdrop = document.createElement("div");
    backdrop.id = "cx-inspect-backdrop";
    backdrop.innerHTML = `
      <div class="cx-insp-card" role="dialog" aria-modal="true">
        <div class="cx-insp-header">
          <span class="cx-insp-kicker" id="cx-insp-kicker">AETHERGUARD ARCHIVE</span>
          <button type="button" class="cx-insp-close" id="btn-cx-insp-close">✕ CLOSE</button>
        </div>
        <div class="cx-insp-body" id="cx-insp-body"></div>
      </div>
    `;
    document.body.appendChild(backdrop);
    document.getElementById("btn-cx-insp-close").onclick = closeInspectModal;
    backdrop.addEventListener("click", (ev) => {
      if (ev.target === backdrop) closeInspectModal();
    });
    return backdrop;
  }

  function closeInspectModal() {
    const backdrop = document.getElementById("cx-inspect-backdrop");
    if (backdrop) backdrop.classList.remove("is-open");
  }

  function showInspectorDialog({ kicker, stageClass = "", stageStyle = "", artHtml = "", title, subtitle = "", pills = [], bodyHtml = "" }) {
    const backdrop = ensureInspectModal();
    const kickerEl = document.getElementById("cx-insp-kicker");
    const bodyEl = document.getElementById("cx-insp-body");
    if (kickerEl) kickerEl.textContent = kicker || "AETHERGUARD ARCHIVE";
    if (bodyEl) {
      bodyEl.innerHTML = `
        ${artHtml ? `<div class="cx-insp-art-stage ${stageClass}" style="${stageStyle}">${artHtml}</div>` : ""}
        <div class="cx-insp-title-block">
          <h3 class="cx-insp-title">${escapeHtml(title)}</h3>
          ${subtitle ? `<div class="cx-insp-sub">${escapeHtml(subtitle)}</div>` : ""}
          ${pills.length ? `<div class="cx-insp-badges">${pills.map(p => (typeof p === "object" ? `<span class="cx-insp-pill" style="${p.style || ""}">${escapeHtml(p.text)}</span>` : `<span class="cx-insp-pill">${escapeHtml(p)}</span>`)).join("")}</div>` : ""}
        </div>
        ${bodyHtml}
      `;
      bodyEl.scrollTop = 0;
      hydrateInspectorImages(bodyEl);
    }
    backdrop.classList.add("is-open");
  }

  function openCollectibleInspector(entry) {
    if (!entry) return;
    const kind = entry.kind;

    // 1. VOL III: WEAPONS ARSENAL (Comprehensive CSV Stat Panel)
    if (kind === "weapon") {
      const w = entry.row || {};
      const wid = entry.wid || w.item_id || w.weapon_id || "";
      const owned = Boolean(entry.owned);
      const isSecret = Boolean(entry.isSecretWeapon);
      const tierLabel = w.tier || `T${String(w.tier_num ?? 0).padStart(2, "0")}`;

      if (!owned) {
        return showInspectorDialog({
          kicker: "VOLUME III • ASTRAL ARSENAL",
          artHtml: isSecret
            ? `<span class="cxi-glyph-fb" style="opacity:0.55;">❔</span>`
            : renderInspectorImgHtml(entry.icons, { alt: "???", style: "filter:brightness(0.06) drop-shadow(0 0 8px rgba(251,191,36,0.28));", trimMode: "weapon", fallbackGlyph: "⚔️" }),
          title: "??? — Undiscovered Armament",
          subtitle: isSecret ? "Classified Sovereign Forge Blueprint" : `${w.hero || "Hero"} • ${tierLabel} Armament`,
          pills: isSecret ? ["Secret Tier"] : [`Board: ${w.board || "B1"}`, `Req. Lv.${w.req_level || 1}`],
          bodyHtml: `<div class="cx-insp-locked-note">${isSecret
            ? "Whispered of only beside an awakened Astral Anvil. Claim the curious effigies of The Other Realm's Sovereigns to uncover this armament."
            : `Discover or purchase this weapon on <b>${escapeHtml(w.board || "your journey")}</b> to unlock its full artwork, 6-stat profile, and passive mastery.`}</div>`
        });
      }

      const fmtStat = (v) => {
        const raw = String(v ?? "0").trim();
        if (raw.toUpperCase() === "MASTERED") return `<b class="mastered">✦ MASTERED</b>`;
        const n = Number(raw);
        if (!Number.isNaN(n)) return `<b class="${n > 0 ? "pos" : ""}">${n > 0 ? "+" + n : n}</b>`;
        return `<b class="pos">${escapeHtml(raw)}</b>`;
      };

      const shopCost = Number(w.shop_cost_rubies || 0);
      const sellVal = Number(w.sell_value_rubies || Math.floor(shopCost / 2));
      const acqLabel = isSecret
        ? "Astral Anvil (4 Sovereign Effigies)"
        : (shopCost > 0 ? `Shop: ◆ ${shopCost} • Sell: ◆ ${sellVal}` : "Starter / Special Armament");

      return showInspectorDialog({
        kicker: "VOLUME III • WEAPON STAT PANEL",
        artHtml: renderInspectorImgHtml(entry.icons, { alt: w.weapon_name || wid, trimMode: "weapon", fallbackGlyph: "⚔️" }),
        title: w.weapon_name || w.item_name || wid,
        subtitle: `${w.hero || "Hero"} • ${w.weapon_type || "Weapon"} • ${w.elements || "Elemental"}`,
        pills: [
          tierLabel,
          { text: w.rarity || "Common", style: getRarityBadgeStyle(w.rarity) },
          `Board: ${w.board || "B1"}`,
          `Req. Lv.${w.req_level || 1}`
        ],
        bodyHtml: `
          <div class="cx-insp-sec-label">Comprehensive Combat Stats</div>
          <div class="cx-insp-stat-grid cols-3">
            <div class="cx-insp-stat-box"><span>ATK</span>${fmtStat(w.atk_bonus)}</div>
            <div class="cx-insp-stat-box"><span>INT</span>${fmtStat(w.int_bonus)}</div>
            <div class="cx-insp-stat-box"><span>DEF</span>${fmtStat(w.def_bonus)}</div>
            <div class="cx-insp-stat-box"><span>Max HP</span>${fmtStat(w.hp_bonus)}</div>
            <div class="cx-insp-stat-box"><span>SPD</span>${fmtStat(w.spd_bonus)}</div>
            <div class="cx-insp-stat-box"><span>ACC</span>${fmtStat(w.acc_bonus)}</div>
          </div>
          <div class="cx-insp-stat-box"><span>Acquisition / Value</span><b>${escapeHtml(acqLabel)}</b></div>
          <div class="cx-insp-sec-label">Weapon Passive &amp; Mastery</div>
          <div class="cx-insp-effect-box">${w.passive_bonus ? escapeHtml(w.passive_bonus) : "<i>Balanced realm steel—relies on raw combat attributes with no conditional proc.</i>"}</div>
        `
      });
    }

    // 2. VOL IV: EQUIPMENT VAULT (Comprehensive Armor Stat & 2/4/6/9 Set Bonus Panel)
    if (kind === "armor") {
      const a = entry.row || {};
      const aid = entry.aid || a.item_id || a.armor_id || "";
      const owned = Boolean(entry.owned);
      const tNum = a.tier_num || a.tier || 1;

      if (!owned) {
        return showInspectorDialog({
          kicker: "VOLUME IV • EQUIPMENT VAULT",
          artHtml: renderInspectorImgHtml(entry.icons, { alt: "???", style: "filter:brightness(0.06) drop-shadow(0 0 8px rgba(251,191,36,0.28));", fallbackGlyph: entry.fallbackGlyph || "🛡️" }),
          title: "??? — Undiscovered Regalia",
          subtitle: `${a.hero || "Hero"} • Tier ${tNum} ${a.slot || "Equipment"}`,
          pills: [a.board_source || "Realm Spoils", `Req. Lv.${a.req_level || 1}`],
          bodyHtml: `<div class="cx-insp-locked-note">Obtain this piece from <b>${escapeHtml(a.board_source || "battle spoils, treasure chests, or Barnaby's Emporium")}</b> to reveal its stats and 2/4/6/9-piece set bonuses.</div>`
        });
      }

      const sb = resolveArmorSetBonuses(a);
      const cost = Number(a.ruby_cost || 0);

      return showInspectorDialog({
        kicker: "VOLUME IV • REGALIA & SET SYNERGY",
        artHtml: renderInspectorImgHtml(entry.icons, { alt: a.item_name || aid, fallbackGlyph: entry.fallbackGlyph || "🛡️" }),
        title: a.item_name || a.armor_name || aid,
        subtitle: `${a.hero || "Hero"} • ${sb.setName} (${a.slot || "Gear"})`,
        pills: [
          `Tier ${tNum}`,
          { text: a.rarity || "Common", style: getRarityBadgeStyle(a.rarity) },
          `Req. Lv.${a.req_level || 1}`,
          cost > 0 ? `Shop: ◆ ${cost}` : "Starter"
        ],
        bodyHtml: `
          <div class="cx-insp-sec-label">Piece Stat Bonuses (${escapeHtml(a.board_source || "Aetherguard")})</div>
          <div class="cx-insp-stat-grid">
            <div class="cx-insp-stat-box"><span>${escapeHtml(formatStatKeyLabel(a.primary_stat))}</span><b class="pos">+${escapeHtml(a.primary_val ?? 0)}</b></div>
            <div class="cx-insp-stat-box"><span>${escapeHtml(formatStatKeyLabel(a.secondary_stat))}</span><b class="pos">+${escapeHtml(a.secondary_val ?? 0)}</b></div>
          </div>
          <div class="cx-insp-sec-label">${escapeHtml(sb.setName)} — Set Synergies</div>
          <div class="cx-insp-set-list">
            ${sb.b2 ? `<div class="cx-insp-set-row"><b>[2-PC]</b> ${escapeHtml(sb.b2)}</div>` : ""}
            ${sb.b4 ? `<div class="cx-insp-set-row"><b>[4-PC]</b> ${escapeHtml(sb.b4)}</div>` : ""}
            ${sb.b6 ? `<div class="cx-insp-set-row"><b>[6-PC]</b> ${escapeHtml(sb.b6)}</div>` : ""}
            ${sb.b9 ? `<div class="cx-insp-set-row"><b>[9-PC]</b> ${escapeHtml(sb.b9)}</div>` : ""}
          </div>
        `
      });
    }

    // 3. VOL V: PRIME ELEMENTAL EFFIGIES & MASTERY RELICS
    if (kind === "effigy") {
      const ef = entry.data || {};
      if (!entry.owned) {
        return showInspectorDialog({
          kicker: "VOLUME V • PRIME ELEMENTAL EFFIGIES",
          artHtml: renderInspectorImgHtml(ef.icons, { alt: "???", style: "filter:brightness(0.06) drop-shadow(0 0 8px rgba(56,189,248,0.32));", fallbackGlyph: ef.emoji || "🔮" }),
          title: "??? — Sealed Sovereign Curio",
          subtitle: `Guarded by ${ef.boss || "an Other Realm Sovereign"}`,
          pills: [`${ef.elem || "Astral"} Alignment`, "Held: 0"],
          bodyHtml: `<div class="cx-insp-locked-note">Conquer <b>${escapeHtml(ef.boss || "this Sovereign")}</b> in The Other Realm to claim this curio and reveal its purpose at the Astral Anvil.</div>`
        });
      }
      return showInspectorDialog({
        kicker: "VOLUME V • PRIME ELEMENTAL EFFIGY",
        artHtml: renderInspectorImgHtml(ef.icons, { alt: ef.name, fallbackGlyph: ef.emoji || "🔮" }),
        title: ef.name,
        subtitle: `Dropped by ${ef.boss} • ${ef.elem} Sovereign Curio`,
        pills: [{ text: "Mythic Effigy", style: getRarityBadgeStyle("Mythic") }, `Held in Bag: ×${entry.qty}`],
        bodyHtml: `
          <div class="cx-insp-sec-label">Curio Chronicle &amp; Forge Use</div>
          <div class="cx-insp-effect-box">${escapeHtml(ef.lore)}</div>
        `
      });
    }

    if (kind === "relic") {
      const r = entry.row || {};
      const rid = entry.rid || r.relic_id || r.item_id || "";
      if (!entry.owned) {
        return showInspectorDialog({
          kicker: "VOLUME V • CURIO VAULT",
          artHtml: renderInspectorImgHtml(entry.icons, { alt: "???", style: "filter:brightness(0.06) drop-shadow(0 0 8px rgba(192,132,252,0.32));", fallbackGlyph: "🔮" }),
          title: "??? — Unattuned Mastery Relic",
          subtitle: `${r.element || "Astral"} Alignment • ${r.role_type || "Mastery Relic"}`,
          pills: [{ text: r.rarity || "Relic", style: getRarityBadgeStyle(r.rarity) }],
          bodyHtml: `<div class="cx-insp-locked-note">Claim this Mastery Relic from Elite/Boss spoils, Barnaby's Luxury Curios, The Mysterious Peddler, or The Other Realm to inspect its passive powers.</div>`
        });
      }
      const pStatLbl = formatStatKeyLabel(r.primary_stat_key);
      const pStatVal = formatRelicPrimaryStatVal(r.primary_stat_key, r.primary_stat_val);
      const cost = Number(r.ruby_cost || 0);
      const heroNote = (r.hero_restriction && String(r.hero_restriction).toLowerCase() !== "any")
        ? `Restricted: ${r.hero_restriction}`
        : "Any Hero (Relic Slot 1 / 2)";

      return showInspectorDialog({
        kicker: "VOLUME V • MASTERY RELIC PANEL",
        artHtml: renderInspectorImgHtml(entry.icons, { alt: r.relic_name || rid, fallbackGlyph: "🔮" }),
        title: r.relic_name || r.item_name || rid,
        subtitle: `${r.element || "Astral"} • ${r.role_type || "Mastery"} Relic`,
        pills: [
          { text: r.rarity || "Relic", style: getRarityBadgeStyle(r.rarity) },
          cost > 0 ? `Value: ◆ ${cost}` : "Sovereign Drop",
          heroNote
        ],
        bodyHtml: `
          ${pStatLbl ? `
            <div class="cx-insp-sec-label">Primary Stat Attunement</div>
            <div class="cx-insp-stat-box"><span>${escapeHtml(pStatLbl)}</span><b class="pos">${escapeHtml(pStatVal)}</b></div>
          ` : ""}
          <div class="cx-insp-sec-label">Soul-Bound Passive Effect</div>
          <div class="cx-insp-effect-box">${escapeHtml(r.effect_description || "Grants enduring elemental resonance while equipped.")}</div>
        `
      });
    }

    // 4. VOL VI: HEARTH KITCHEN RECIPES & PANTRY INGREDIENTS
    if (kind === "recipe") {
      const r = entry.row || {};
      if (!entry.unlocked) {
        return showInspectorDialog({
          kicker: "VOLUME VI • HEARTH KITCHEN",
          artHtml: renderInspectorImgHtml(["assets/ui/icons/icon_recipe_scroll.png"], { alt: "???", style: "filter:brightness(0.08);", fallbackGlyph: "📜" }),
          title: "??? — Undiscovered Recipe Scroll",
          subtitle: `Board ${r.board_tier || 1} Culinary Scroll`,
          pills: [`Barnaby's Emporium (Board ${r.board_tier || 1}+)`],
          bodyHtml: `<div class="cx-insp-locked-note">Purchase this culinary scroll from Barnaby's Recipes tab on <b>Board ${escapeHtml(r.board_tier || 1)}+</b> to reveal its 3 ingredients and meal buffs.</div>`
        });
      }
      const dish = entry.dish;
      const baseBuff = r.buff_2star_label || "";
      const cost = Number(r.shop_cost_gold || 0);
      const artList = dish ? [entry.dishImg, "assets/ui/icons/icon_recipe_scroll.png"] : ["assets/ui/icons/icon_recipe_scroll.png", entry.dishImg];

      return showInspectorDialog({
        kicker: "VOLUME VI • CULINARY SCROLL & DISH BUFFS",
        artHtml: renderInspectorImgHtml(artList, { alt: r.name, fallbackGlyph: dish ? "🍲" : "📜" }),
        title: r.name,
        subtitle: dish
          ? `Best Dish Rating: ${"★".repeat(dish.bestStars || 1)}${"☆".repeat(3 - (dish.bestStars || 1))} • Cooked ${dish.timesCooked || 1}×`
          : "Recipe Unlocked • Cook in Hearth Kitchen to unlock Dish Card",
        pills: [`Board ${r.board_tier || 1}`, `Timing: ${r.difficulty || "Standard"}`, cost > 0 ? `Scroll: ◆ ${cost}` : "Starter Recipe"],
        bodyHtml: `
          <div class="cx-insp-sec-label">Required Ingredients</div>
          <div class="cx-insp-ing-grid">
            ${(entry.ingDetails || []).map(ing => `
              <div class="cx-insp-ing-card">
                ${renderInspectorImgHtml(ing.icons, { alt: ing.name, fallbackGlyph: "🌿" })}
                <b style="font-size:0.58rem;color:#2b1606;line-height:1.15;">${escapeHtml(ing.name)}</b>
                <span style="font-size:0.54rem;font-weight:900;color:${ing.qty > 0 ? "#15803d" : "#991b1b"};">Held: ×${ing.qty}</span>
              </div>
            `).join("")}
          </div>
          <div class="cx-insp-sec-label">Cooked Dish Combat Buffs (1★ / 2★ / 3★)</div>
          <div class="cx-insp-set-list">
            <div class="cx-insp-set-row"><b>1★ (0.75×)</b> ${escapeHtml(scaleRecipeBuffLabel(baseBuff, 0.75))}</div>
            <div class="cx-insp-set-row"><b>2★ (1.00×)</b> ${escapeHtml(baseBuff)}</div>
            <div class="cx-insp-set-row"><b>3★ (1.25×)</b> ${escapeHtml(scaleRecipeBuffLabel(baseBuff, 1.25))}</div>
          </div>
        `
      });
    }

    if (kind === "ingredient") {
      const ing = entry.row || {};
      if (!entry.owned) {
        return showInspectorDialog({
          kicker: "VOLUME VI • FORAGED PANTRY",
          artHtml: renderInspectorImgHtml(entry.icons, { alt: "???", style: "filter:brightness(0.06);", fallbackGlyph: "🌿" }),
          title: "??? — Unforaged Ingredient",
          subtitle: `Board ${ing.board_tier || 1} • ${ing.region || "Aetherguard"}`,
          pills: [ing.source_type === "barnaby_shop" ? "Barnaby's Pantry" : "Wild Loot Drop"],
          bodyHtml: `<div class="cx-insp-locked-note">Gather this ingredient from <b>${escapeHtml(ing.source_type === "barnaby_shop" ? "Barnaby's Pantry tab" : `${ing.region || `Board ${ing.board_tier || 1}`} battles and chests`)}</b> to record it in your kitchen ledger.</div>`
        });
      }
      const isShop = ing.source_type === "barnaby_shop";
      return showInspectorDialog({
        kicker: "VOLUME VI • PANTRY INGREDIENT",
        artHtml: renderInspectorImgHtml(entry.icons, { alt: ing.name, fallbackGlyph: "🌿" }),
        title: ing.name,
        subtitle: `${ing.region === "All" ? "All Five Realms" : (ing.region || "Aetherguard")} • ${isShop ? `Barnaby's Pantry (◆ ${ing.shop_cost_gold || 0})` : "Wild Monster & Chest Spoils"}`,
        pills: [`Board ${ing.board_tier || 1}`, `In Stock: ×${entry.qty}`],
        bodyHtml: `
          <div class="cx-insp-sec-label">Forager's Notes</div>
          <div class="cx-insp-effect-box">${escapeHtml(ing.description || "Culinary staple used in Hearth Kitchen recipes.")}</div>
        `
      });
    }

    // 5. VOL I: BESTIARY (Sovereigns, Board Bosses, Realm Beasts & Mimic)
    if (kind === "superboss") {
      const sb = entry.data || {};
      if (!sb.isSeen) {
        return showInspectorDialog({
          kicker: "VOLUME I • REALM SOVEREIGNS",
          artHtml: sb.id === "sb_00_orin"
            ? `<span class="cxi-glyph-fb" style="opacity:0.45;">🌌</span>`
            : renderInspectorImgHtml(sb.cands, { alt: "???", style: "filter:brightness(0.06) drop-shadow(0 0 10px rgba(168,85,247,0.45));", fallbackGlyph: "🌌" }),
          title: "??? — Sealed Realm Sovereign",
          subtitle: sb.realmLabel || "The Other Realm",
          pills: ["Astral Seal Intact"],
          bodyHtml: `<div class="cx-insp-locked-note">${escapeHtml(sb.lore || "Unseal this Sovereign's haven in The Other Realm to reveal their chronicle.")}</div>`
        });
      }
      return showInspectorDialog({
        kicker: "VOLUME I • REALM SOVEREIGN",
        artHtml: renderInspectorImgHtml(sb.cands, { alt: sb.name, fallbackGlyph: "🌌" }),
        title: `${sb.name}${sb.vanquished ? " 👑" : ""}`,
        subtitle: `${sb.elem} • ${sb.realmLabel}`,
        pills: [sb.vanquished ? "Vanquished" : "Unsealed", "The Other Realm"],
        bodyHtml: `
          <div class="cx-insp-sec-label">Sovereign Chronicle</div>
          <div class="cx-insp-effect-box">${escapeHtml(sb.lore)}</div>
        `
      });
    }

    if (kind === "enemy") {
      const m = entry.data || {};
      const e = m.rawEnemy || null;
      if (!m.isSeen) {
        return showInspectorDialog({
          kicker: "VOLUME I • THE BESTIARY",
          artHtml: renderInspectorImgHtml(m.cands, { alt: "???", style: "filter:brightness(0.06);", fallbackGlyph: "👾" }),
          title: "??? — Unencountered Foe",
          subtitle: `Board ${m.bNum} ${m.isBoss ? "Realm Warden" : "Denizen"}`,
          pills: [`Board ${m.bNum}`],
          bodyHtml: `<div class="cx-insp-locked-note">Encounter this ${m.isBoss ? "Realm Warden at Tile 100" : "creature"} on <b>Board ${escapeHtml(m.bNum)}</b> to record its Bestiary portrait, stats, and battle taunt.</div>`
        });
      }
      const secElem = e && e.element_secondary && e.element_secondary !== "None" ? ` / ${e.element_secondary}` : "";
      const elemText = e ? `${e.element_primary || m.dispElem}${secElem}` : m.dispElem;
      const statsHtml = e ? `
        <div class="cx-insp-sec-label">Base Combat Profile (Board ${escapeHtml(m.bNum)})</div>
        <div class="cx-insp-stat-grid cols-3">
          <div class="cx-insp-stat-box"><span>HP</span><b>${escapeHtml(e.hp_base)}</b></div>
          <div class="cx-insp-stat-box"><span>STR</span><b>${escapeHtml(e.str)}</b></div>
          <div class="cx-insp-stat-box"><span>INT</span><b>${escapeHtml(e.int)}</b></div>
          <div class="cx-insp-stat-box"><span>P.DEF</span><b>${escapeHtml(e.p_def)}</b></div>
          <div class="cx-insp-stat-box"><span>M.DEF</span><b>${escapeHtml(e.m_def)}</b></div>
          <div class="cx-insp-stat-box"><span>SPD</span><b>${escapeHtml(e.spd)}</b></div>
          <div class="cx-insp-stat-box"><span>ACC / EVA</span><b>${escapeHtml(e.acc)} / ${escapeHtml(e.eva)}</b></div>
          <div class="cx-insp-stat-box"><span>Base XP</span><b class="pos">+${escapeHtml(e.xp_reward)}</b></div>
          <div class="cx-insp-stat-box"><span>Rubies</span><b class="pos">◆ ${escapeHtml(e.ruby_drop)}</b></div>
        </div>
      ` : "";

      return showInspectorDialog({
        kicker: m.isBoss ? "VOLUME I • REALM BOARD WARDEN" : "VOLUME I • BESTIARY RECORD",
        artHtml: renderInspectorImgHtml(m.cands, { alt: m.dispName, fallbackGlyph: "👾" }),
        title: m.dispName,
        subtitle: `${elemText} • Board ${m.bNum}${m.isBoss ? " Boss" : ""}`,
        pills: [m.isBoss ? "Tile 100 Warden" : "Realm Beast", `Board ${m.bNum}`],
        bodyHtml: `
          ${statsHtml}
          ${m.lore ? `<div class="cx-insp-sec-label">Field Notes</div><div class="cx-insp-effect-box">${escapeHtml(m.lore)}</div>` : ""}
          ${e && e.battle_taunt ? `<div class="cx-insp-sec-label">Signature Battle Taunt</div><div class="cx-insp-effect-box"><i>"${escapeHtml(e.battle_taunt)}"</i></div>` : ""}
        `
      });
    }

    // 6. VOL II: ASTRAL EVENT CARDS
    if (kind === "event") {
      const c = entry.row || {};
      const cid = entry.cid || "EVENT";
      if (!entry.owned) {
        return showInspectorDialog({
          kicker: "VOLUME II • ASTRAL EVENT DECK",
          stageClass: "tall-card",
          artHtml: `<span class="cxi-glyph-fb" style="opacity:0.4;">🃏</span>`,
          title: `${cid} — Undiscovered Card`,
          subtitle: "Astral Event Deck",
          pills: ["Locked Slot"],
          bodyHtml: `<div class="cx-insp-locked-note">Draw this card by landing on <b>✨ Astral Event</b> tiles during your journey to unlock its full illustration and chronicle.</div>`
        });
      }
      const desc = c.flavor_text || c.description || c.event_text || c.narrative || c.story_text || c.card_text || "An astral twist of fate resolved across the boards.";
      const eff = c.effect_desc || c.effect_summary || c.summary || c.outcome || "";
      const stakes = c.d20_stakes || c.stakes || "";
      return showInspectorDialog({
        kicker: `VOLUME II • ${cid}`,
        stageClass: "tall-card",
        artHtml: renderInspectorImgHtml(entry.cands, { alt: c.card_name || cid, fallbackGlyph: "🃏" }),
        title: c.card_name || c.event_name || c.title || cid,
        subtitle: `${c.category || "Astral Event"} Card`,
        pills: [cid],
        bodyHtml: `
          <div class="cx-insp-sec-label">Event Narrative</div>
          <div class="cx-insp-effect-box">${escapeHtml(desc)}</div>
          ${stakes ? `<div class="cx-insp-sec-label">1d20 Stakes</div><div class="cx-insp-effect-box">${escapeHtml(stakes)}</div>` : ""}
          ${eff ? `<div class="cx-insp-sec-label">Card Effect</div><div class="cx-insp-effect-box">${escapeHtml(eff)}</div>` : ""}
        `
      });
    }

    // 7. VOL VII: COSMETICS (Frames, Tapestries, Honorific Titles, Crest Badges)
    if (kind === "cosmetic_frame") {
      const f = entry.data || {};
      if (!entry.owned) {
        return showInspectorDialog({
          kicker: "VOLUME VII • LEADERBOARD FRAMES",
          stageClass: "frame-wide",
          artHtml: `<span class="cxi-glyph-fb" style="opacity:0.4;">🔒</span>`,
          title: "??? — Locked Leaderboard Frame",
          subtitle: "Astral Trophy Hall Cosmetic",
          pills: ["Locked"],
          bodyHtml: `<div class="cx-insp-locked-note">Complete its corresponding milestone in the <b>🏆 Astral Trophy Hall</b> to unlock this nameplate frame and its passive bonus.</div>`
        });
      }
      return showInspectorDialog({
        kicker: "VOLUME VII • LEADERBOARD FRAME",
        stageClass: "frame-wide",
        artHtml: (entry.cands && entry.cands.length)
          ? renderInspectorImgHtml(entry.cands, { alt: f.label, trimMode: "frame", fallbackGlyph: "🖼️" })
          : `<span style="font-family:system-ui,sans-serif;font-size:0.74rem;font-weight:900;color:#cbd5e1;letter-spacing:1px;">DEFAULT SLATE FRAME</span>`,
        title: f.label || "Leaderboard Frame",
        subtitle: "Nameplate & Public Leaderboard Frame",
        pills: ["Unlocked"],
        bodyHtml: `
          <div class="cx-insp-sec-label">Equipped Passive Bonus</div>
          <div class="cx-insp-effect-box"><b>Active Blessing:</b> ${escapeHtml((f.passive && f.passive.label) || "Standard slate trim.")}</div>
        `
      });
    }

    if (kind === "cosmetic_bg") {
      const b = entry.data || {};
      if (!entry.owned) {
        return showInspectorDialog({
          kicker: "VOLUME VII • PROFILE TAPESTRIES",
          stageClass: "tall-card",
          artHtml: `<span class="cxi-glyph-fb" style="opacity:0.4;">🔒</span>`,
          title: "??? — Locked Realm Tapestry",
          subtitle: "Astral Trophy Hall Background",
          pills: ["Locked"],
          bodyHtml: `<div class="cx-insp-locked-note">Unlock this vertical profile tapestry through the <b>🏆 Astral Trophy Hall</b> to view its full artwork and exploration passive.</div>`
        });
      }
      return showInspectorDialog({
        kicker: "VOLUME VII • PROFILE TAPESTRY",
        stageClass: "tall-card",
        stageStyle: b.tint ? `background:${b.tint};` : "",
        artHtml: (entry.cands && entry.cands.length)
          ? renderInspectorImgHtml(entry.cands, { alt: b.label, trimMode: "bg", fallbackGlyph: "🏞️" })
          : `<span style="font-family:system-ui,sans-serif;font-size:0.74rem;font-weight:900;color:#cbd5e1;letter-spacing:1px;">DEFAULT SLATE TAPESTRY</span>`,
        title: b.label || "Profile Background",
        subtitle: "Profile & Leaderboard Backdrop",
        pills: ["Unlocked"],
        bodyHtml: `
          <div class="cx-insp-sec-label">Equipped Passive Bonus</div>
          <div class="cx-insp-effect-box"><b>Active Blessing:</b> ${escapeHtml((b.passive && b.passive.label) || "Standard astral backdrop.")}</div>
        `
      });
    }

    if (kind === "cosmetic_title") {
      if (!entry.owned) {
        return showInspectorDialog({
          kicker: "VOLUME VII • HONORIFIC TITLES",
          artHtml: `<span class="cxi-glyph-fb" style="opacity:0.4;">🔒</span>`,
          title: "??? — Locked Honorific Title",
          subtitle: "Callsign Epithet",
          pills: ["Locked"],
          bodyHtml: `<div class="cx-insp-locked-note">Earn achievements in the <b>🏆 Astral Trophy Hall</b> to unlock this honorific title and its permanent stat blessing.</div>`
        });
      }
      const st = entry.style || { bg: "linear-gradient(180deg,#3b2312,#1f1209)", border: "#d4a64a", text: "#fef3c7" };
      const plaqueHtml = `<div class="cx-title-plaque${st.plat ? " is-plat" : ""}" style="max-width:290px;padding:9px 14px;font-size:0.86rem;background:${st.bg};border-color:${st.border};color:${st.text};">&laquo;&nbsp;${escapeHtml(entry.title)}&nbsp;&raquo;</div>`;
      return showInspectorDialog({
        kicker: "VOLUME VII • HONORIFIC TITLE",
        artHtml: plaqueHtml,
        title: entry.title,
        subtitle: "Player Callsign Honorific",
        pills: ["Unlocked"],
        bodyHtml: `
          <div class="cx-insp-sec-label">Title Passive Blessing</div>
          <div class="cx-insp-effect-box">${escapeHtml((entry.passive && entry.passive.label) || "+1% All Stats")}</div>
        `
      });
    }

    if (kind === "cosmetic_font") {
      const f = entry.font || {};
      const achSys = window.AchievementSystem || {};
      if (!entry.owned) {
        return showInspectorDialog({
          kicker: "VOLUME VII • CALLSIGN FONTS",
          artHtml: `<span class="cxi-glyph-fb" style="opacity:0.45;">✒️</span>`,
          title: `??? — Locked Callsign Font (${f.source || "Challenge"})`,
          subtitle: "Stylized Nameplate & Leaderboard Typeface",
          pills: [f.source || "Locked"],
          bodyHtml: `<div class="cx-insp-locked-note"><b>How to Win:</b> ${escapeHtml(f.unlockDesc || "Complete special parlor or realm challenges to unlock this typeface.")}</div>`
        });
      }
      const sampleHtml = `<div style="padding:12px 16px;border-radius:10px;background:rgba(15,23,42,0.94);border:1.5px solid #d4a64a;"><span style="${typeof achSys.getCallsignInlineStyle === "function" ? achSys.getCallsignInlineStyle(f.id, entry.previewColor || "gold", 1.15) : ""}">${escapeHtml(entry.previewCallsign || "Astral Traveler")}</span></div>`;
      return showInspectorDialog({
        kicker: "VOLUME VII • CALLSIGN FONT",
        artHtml: sampleHtml,
        title: f.label || "Callsign Font",
        subtitle: `Source: ${f.source || "Aetherguard"}`,
        pills: ["Unlocked", "8 Ink Colors Supported"],
        bodyHtml: `
          <div class="cx-insp-sec-label">How It Was Earned</div>
          <div class="cx-insp-effect-box">${escapeHtml(f.unlockDesc || "")}</div>
        `
      });
    }

    if (kind === "cosmetic_badge") {
      if (!entry.owned) {
        return showInspectorDialog({
          kicker: "VOLUME VII • HERALDIC CREST BADGES",
          artHtml: `<span class="cxi-glyph-fb" style="opacity:0.4;">🔒</span>`,
          title: "??? — Locked Crest Badge",
          subtitle: "Heraldic Trophy Emblem",
          pills: ["Locked"],
          bodyHtml: `<div class="cx-insp-locked-note">Unlock this trophy crest in the <b>🏆 Astral Trophy Hall</b> to display it beside your callsign and claim its passive bonus.</div>`
        });
      }
      return showInspectorDialog({
        kicker: "VOLUME VII • HERALDIC CREST BADGE",
        artHtml: renderInspectorImgHtml(entry.cands, { alt: "Crest Badge", fallbackGlyph: "🏆" }),
        title: "Heraldic Trophy Crest",
        subtitle: "Nameplate & Leaderboard Emblem",
        pills: ["Unlocked"],
        bodyHtml: `
          <div class="cx-insp-sec-label">Crest Passive Blessing</div>
          <div class="cx-insp-effect-box">${escapeHtml((entry.passive && entry.passive.label) || "Enduring Trophy Blessing")}</div>
        `
      });
    }

    // 8. VOL VIII: REALM DENIZENS & EVENT DECK WAYFARERS
    if (kind === "denizen") {
      const d = entry.data || {};
      if (!d.isMet) {
        return showInspectorDialog({
          kicker: "VOLUME VIII • REALM DENIZENS",
          artHtml: renderInspectorImgHtml(d.cands, { alt: "???", style: "filter:brightness(0.06);", fallbackGlyph: d.glyph || "❔" }),
          title: "??? — Unmet Denizen",
          subtitle: d.role || "Rumored Figure",
          pills: ["Unmet"],
          bodyHtml: `<div class="cx-insp-locked-note">${escapeHtml(d.desc || "Cross paths with this figure during your travels to reveal their portrait and chronicle.")}</div>`
        });
      }
      return showInspectorDialog({
        kicker: "VOLUME VIII • REALM DENIZEN",
        artHtml: renderInspectorImgHtml(d.cands, { alt: d.name, style: "border-radius:10px;", fallbackGlyph: d.glyph || "🤝" }),
        title: d.name,
        subtitle: d.role || "Denizen of Aetherguard",
        pills: Array.isArray(d.pills) && d.pills.length ? d.pills : ["Recorded Ally / Encounter"],
        bodyHtml: d.history ? `
          <div class="cx-insp-sec-label">Chronicle &amp; Origins</div>
          <div class="cx-insp-effect-box">${escapeHtml(d.history)}</div>
          ${d.quirk ? `<div class="cx-insp-sec-label">Known Quirks &amp; Field Notes</div><div class="cx-insp-effect-box">${escapeHtml(d.quirk)}</div>` : ""}
          ${d.identityLocked && d.lockedFooterNote ? `<div class="cx-insp-locked-note" style="margin-top:2px;">🔒 <b>${escapeHtml(d.lockedFooterNote)}</b></div>` : ""}
        ` : `
          <div class="cx-insp-sec-label">Archivist's Dossier</div>
          <div class="cx-insp-effect-box">${escapeHtml(d.desc)}</div>
        `
      });
    }

    // 10. VOL X: ASTRAL GEMSTONES INSPECTOR
    if (kind === "gemstone") {
      const g = entry.row || {};
      if (!entry.owned) {
        return showInspectorDialog({
          kicker: "VOLUME X • ASTRAL GEMSTONES",
          artHtml: renderInspectorImgHtml(entry.cands, { alt: "???", trimMode: "weapon", style: "width:104px;height:104px;object-fit:contain;filter:brightness(0.06);", fallbackGlyph: "💎" }),
          title: `??? — Undiscovered ${g.tier_label || ""} ${g.gem_family || "Gem"}`,
          subtitle: `Tier ${g.tier_num || 1} Lapidary Entry`,
          pills: ["Undiscovered"],
          bodyHtml: `<div class="cx-insp-locked-note">Acquire this gemstone via <b>${escapeHtml(g.drop_sources || "Chests, Bosses, Barnaby's Emporium, or 3-to-1 Gemcutting")}</b> to record its facets and passive blessing!</div>`
        });
      }
      const sdNow = getSave();
      const bagCnt = window.GemSystem ? window.GemSystem.getBagGemQty(g.gem_id, sdNow) : 0;
      const totCnt = window.GemSystem ? window.GemSystem.getTotalOwnedGemCount(g.gem_id, sdNow) : bagCnt;
      return showInspectorDialog({
        kicker: `VOLUME X • ${String(g.gem_family || "ASTRAL").toUpperCase()} GEMSTONE`,
        artHtml: renderInspectorImgHtml(entry.cands, { alt: g.gem_name, trimMode: "weapon", style: "width:118px;height:118px;object-fit:contain;", fallbackGlyph: "💎" }),
        title: g.gem_name,
        subtitle: `${g.tier_label} (Tier ${g.tier_num}) • ${g.rarity || "Gemstone"}`,
        pills: [
          { text: g.rarity || "Rare", style: getRarityBadgeStyle(g.rarity || "Rare") },
          `In Bag: ${bagCnt}`,
          `Total Owned: ${totCnt}`
        ],
        bodyHtml: `
          <div class="cx-insp-sec-label">Socket Stat Blessing (Stackable)</div>
          <div class="cx-insp-effect-box"><b>${escapeHtml(g.stat_summary)}</b></div>
          <div class="cx-insp-sec-label">Acquisition &amp; 3-to-1 Lapidary Formula</div>
          <div class="cx-insp-effect-box">${escapeHtml(g.drop_sources || "")}${g.cut_from_id ? ` • Cut from <b>3× ${escapeHtml((window.GemSystem && window.GemSystem.findGem(g.cut_from_id) || {}).gem_name || g.cut_from_id)}</b> (◆ ${escapeHtml(g.cut_cost_rubies || 0)} Rubies).` : ""}</div>
          <div class="cx-insp-sec-label">Lapidary Chronicle</div>
          <div class="cx-insp-effect-box"><i>"${escapeHtml(g.lore_blurb || "")}"</i></div>
        `
      });
    }

    // 9. VOL IX: ASTRAL SUMMONS & SUMMONING STONES (+ 15s Cut-In Preview Button!)
    if (kind === "summon") {
      const s = entry.row || {};
      if (!entry.owned) {
        return showInspectorDialog({
          kicker: "VOLUME IX • ASTRAL SUMMONS",
          artHtml: renderInspectorImgHtml(entry.portCands, { alt: "???", style: "filter:brightness(0.06) drop-shadow(0 0 10px rgba(192,132,252,0.42));", fallbackGlyph: "🌟" }),
          title: "??? — Sealed Constellation Entity",
          subtitle: `${s.element || "Astral"} Alignment • Board ${s.board_gate || 1}+ (${s.constellation_nodes || 6} Stars)`,
          pills: ["Sealed in Orin's Starchart"],
          bodyHtml: `<div class="cx-insp-locked-note">Reach <b>Board ${escapeHtml(s.board_gate || 1)}</b> and trace this ${escapeHtml(s.element || "elemental")} constellation inside <b>Orin's Study → Starchart</b> to unseal its Summoning Stone, sprite, and 15-second Astral Call!</div>`
        });
      }
      const sdNow = getSave();
      const wearer = (window.SummonSystem && typeof window.SummonSystem.findStoneWearer === "function")
        ? window.SummonSystem.findStoneWearer(s.stone_id, sdNow)
        : null;
      const dualArtHtml = `
        <div style="display:flex;align-items:center;justify-content:center;gap:14px;width:100%;">
          ${renderInspectorImgHtml(entry.portCands, { alt: s.summon_name, style: "width:138px;height:138px;border-radius:10px;object-fit:contain;", fallbackGlyph: "🌟" })}
          <div style="display:flex;flex-direction:column;align-items:center;gap:4px;background:rgba(15,23,42,0.82);border:1px solid rgba(250,204,21,0.45);border-radius:10px;padding:7px;">
            ${renderInspectorImgHtml(entry.stoneCands, { alt: s.stone_name, style: "width:56px;height:56px;object-fit:contain;", fallbackGlyph: "🔮" })}
            <span style="font-family:system-ui,sans-serif;font-size:0.52rem;font-weight:900;color:#fde047;text-align:center;max-width:74px;line-height:1.15;">${escapeHtml(s.stone_name)}</span>
          </div>
        </div>
      `;
      showInspectorDialog({
        kicker: `VOLUME IX • ${String(s.element || "ASTRAL").toUpperCase()} SUMMON`,
        artHtml: dualArtHtml,
        title: s.summon_name,
        subtitle: s.epithet ? `${s.epithet} • Stone: ${s.stone_name}` : `Stone: ${s.stone_name} • ${s.form_gender || "Entity"}`,
        pills: [
          { text: "First Firmament", style: getRarityBadgeStyle("Mythic") },
          `Board ${s.board_gate || 1}`,
          `${s.mp_cost || 30} MP (1×/Battle)`,
          wearer && wearer.hero ? `On ${wearer.hero.name}` : "Unattuned"
        ],
        bodyHtml: `
          <button type="button" id="btn-cxi-preview-summon-cutin" style="width:100%;padding:9px 12px;border-radius:9px;border:1.5px solid #fde047;background:linear-gradient(180deg,#7e22ce,#4c1d95);color:#fef08a;font-family:'Cinzel',Georgia,serif;font-size:0.74rem;font-weight:900;letter-spacing:0.8px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.35);">▶ PREVIEW 15s ASTRAL CALL CUT-IN</button>
          <div class="cx-insp-sec-label">Socket Passive Blessing</div>
          <div class="cx-insp-effect-box"><b>${escapeHtml(s.passive_summary)}</b></div>
          <div class="cx-insp-sec-label">Astral Call — ${escapeHtml(s.call_name)} (${escapeHtml(s.power_mult)}× • ${escapeHtml(s.hit_count || 1)}-Hit)</div>
          <div class="cx-insp-effect-box">${escapeHtml(s.call_effect)}</div>
          ${s.voice_bark ? `<div class="cx-insp-sec-label">Invocation Bark</div><div class="cx-insp-effect-box"><i>${String(s.voice_bark).startsWith("[") ? escapeHtml(s.voice_bark) : `"${escapeHtml(s.voice_bark)}"`}</i></div>` : ""}
          ${s.mythos ? `
            <div class="cx-insp-sec-label">Mythos of the First Firmament</div>
            <div class="cx-insp-effect-box">${escapeHtml(s.mythos)}</div>
            <div class="cx-insp-sec-label">Why They Answer${s.motive_title ? ` — ${escapeHtml(s.motive_title)}` : ""}</div>
            <div class="cx-insp-effect-box">${escapeHtml(s.motive || "")}</div>
          ` : `
            <div class="cx-insp-sec-label">Star-Chart Chronicle</div>
            <div class="cx-insp-effect-box">${escapeHtml(s.lore_blurb || "")}</div>
          `}
        `
      });
      const prevCutBtn = document.getElementById("btn-cxi-preview-summon-cutin");
      if (prevCutBtn) {
        prevCutBtn.onclick = () => {
          if (window.SummonSystem && typeof window.SummonSystem.playSummonCutin === "function") {
            window.SummonSystem.playSummonCutin(s, { forcePlay: true, isPreview: true });
          }
        };
      }
      return;
    }
  }

  function close() {
    closeInspectModal();
    resetSmartImageQueue();
    const modal = document.getElementById("modal-codex");
    if (modal) modal.style.display = "none";
  }

  window.GameGuideModal = {
    open,
    openGuidebook,
    openEncyclopedia,
    close,
    goToPage,
    goToVolumePage,
    setShelf
  };
})();
