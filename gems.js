// gems.js — Elementals v7.8.5 Astral Gemstones & 3-to-1 Gemcutting Engine
// 10 Gem Families x 3 Cuts (Fractured T1 -> Rough-Cut T2 -> Master-Cut T3 = 30 Gems)
// Per-Hero 5 Astral Gem Sockets unlocked at 10 / 20 / 30 / 40 / 50 Cumulative Forge Temper Ranks!
(function () {
  const SOCKET_TEMPER_MILESTONES = [10, 20, 30, 40, 50];

  const FAMILY_PALETTES = {
    Ruby:      { c1: "#fecdd3", c2: "#ef4444", c3: "#7f1d1d", glow: "rgba(239,68,68,0.55)", glyph: "♦️" },
    Sapphire:  { c1: "#bae6fd", c2: "#2563eb", c3: "#1e3a8a", glow: "rgba(59,130,246,0.55)", glyph: "🔷" },
    Emerald:   { c1: "#bbf7d0", c2: "#10b981", c3: "#064e3b", glow: "rgba(16,185,129,0.55)", glyph: "💚" },
    Diamond:   { c1: "#ffffff", c2: "#e2e8f0", c3: "#64748b", glow: "rgba(226,232,240,0.65)", glyph: "💎" },
    Amethyst:  { c1: "#f3e8ff", c2: "#a855f7", c3: "#4c1d95", glow: "rgba(168,85,247,0.55)", glyph: "🔮" },
    Topaz:     { c1: "#fef08a", c2: "#f59e0b", c3: "#78350f", glow: "rgba(245,158,11,0.55)", glyph: "🔶" },
    Onyx:      { c1: "#cbd5e1", c2: "#334155", c3: "#020617", glow: "rgba(148,163,184,0.45)", glyph: "🖤" },
    Opal:      { c1: "#fdf4ff", c2: "#38bdf8", c3: "#701a75", glow: "rgba(56,189,248,0.55)", glyph: "🫧" },
    Garnet:    { c1: "#fda4af", c2: "#be123c", c3: "#4c0519", glow: "rgba(244,63,94,0.55)", glyph: "🩸" },
    Moonstone: { c1: "#f8fafc", c2: "#93c5fd", c3: "#1e293b", glow: "rgba(147,197,253,0.60)", glyph: "🌙" }
  };

  const FALLBACK_GEMSTONES = [
    // 1. RUBY — Physical ATK % + Physical Armor Pen %
    { gem_id: "gem_ruby_t1", gem_name: "Fractured Ruby", gem_family: "Ruby", tier_num: 1, tier_label: "Fractured", rarity: "Uncommon", stat_1_key: "atk_pct", stat_1_val: 8, stat_2_key: "phys_pen_pct", stat_2_val: 4, stat_summary: "+8% Physical ATK / +4% Armor Pen", shop_cost_rubies: 180, cut_from_id: "", cut_qty: 0, cut_cost_rubies: 0, board_min: 1, drop_sources: "Chests, Mimics, Elites, Barnaby's Emporium", icon_slug: "gem_ruby_t1", lore_blurb: "A jagged crimson shard warm with raw volcanic fury." },
    { gem_id: "gem_ruby_t2", gem_name: "Rough-Cut Ruby", gem_family: "Ruby", tier_num: 2, tier_label: "Rough-Cut", rarity: "Rare", stat_1_key: "atk_pct", stat_1_val: 16, stat_2_key: "phys_pen_pct", stat_2_val: 8, stat_summary: "+16% Physical ATK / +8% Armor Pen", shop_cost_rubies: 600, cut_from_id: "gem_ruby_t1", cut_qty: 3, cut_cost_rubies: 75, board_min: 3, drop_sources: "Board 3+ Bosses, Mimics, Barnaby's Emporium, 3-to-1 Gemcutting", icon_slug: "gem_ruby_t2", lore_blurb: "Faceted on an astral wheel to focus keen martial force." },
    { gem_id: "gem_ruby_t3", gem_name: "Master-Cut Ruby", gem_family: "Ruby", tier_num: 3, tier_label: "Master-Cut", rarity: "Legendary", stat_1_key: "atk_pct", stat_1_val: 28, stat_2_key: "phys_pen_pct", stat_2_val: 14, stat_summary: "+28% Physical ATK / +14% Armor Pen", shop_cost_rubies: 1650, cut_from_id: "gem_ruby_t2", cut_qty: 3, cut_cost_rubies: 225, board_min: 5, drop_sources: "3-to-1 Gemcutting, Board 5 Bosses & Superbosses", icon_slug: "gem_ruby_t3", lore_blurb: "A sovereign heart-stone burning with armour-splitting radiance." },

    // 2. SAPPHIRE — Magic INT % + Magic Pen %
    { gem_id: "gem_sapphire_t1", gem_name: "Fractured Sapphire", gem_family: "Sapphire", tier_num: 1, tier_label: "Fractured", rarity: "Uncommon", stat_1_key: "int_pct", stat_1_val: 8, stat_2_key: "mag_pen_pct", stat_2_val: 4, stat_summary: "+8% Magic INT / +4% Magic Pen", shop_cost_rubies: 180, cut_from_id: "", cut_qty: 0, cut_cost_rubies: 0, board_min: 1, drop_sources: "Chests, Mimics, Elites, Barnaby's Emporium", icon_slug: "gem_sapphire_t1", lore_blurb: "A frost-blue splinter humming with tidal spellcraft." },
    { gem_id: "gem_sapphire_t2", gem_name: "Rough-Cut Sapphire", gem_family: "Sapphire", tier_num: 2, tier_label: "Rough-Cut", rarity: "Rare", stat_1_key: "int_pct", stat_1_val: 16, stat_2_key: "mag_pen_pct", stat_2_val: 8, stat_summary: "+16% Magic INT / +8% Magic Pen", shop_cost_rubies: 600, cut_from_id: "gem_sapphire_t1", cut_qty: 3, cut_cost_rubies: 75, board_min: 3, drop_sources: "Board 3+ Bosses, Mimics, Barnaby's Emporium, 3-to-1 Gemcutting", icon_slug: "gem_sapphire_t2", lore_blurb: "Polished facets channel arcane currents straight through wards." },
    { gem_id: "gem_sapphire_t3", gem_name: "Master-Cut Sapphire", gem_family: "Sapphire", tier_num: 3, tier_label: "Master-Cut", rarity: "Legendary", stat_1_key: "int_pct", stat_1_val: 28, stat_2_key: "mag_pen_pct", stat_2_val: 14, stat_summary: "+28% Magic INT / +14% Magic Pen", shop_cost_rubies: 1650, cut_from_id: "gem_sapphire_t2", cut_qty: 3, cut_cost_rubies: 225, board_min: 5, drop_sources: "3-to-1 Gemcutting, Board 5 Bosses & Superbosses", icon_slug: "gem_sapphire_t3", lore_blurb: "An abyssal star-sapphire that pierces even sovereign barriers." },

    // 3. EMERALD — Speed % + Evasion
    { gem_id: "gem_emerald_t1", gem_name: "Fractured Emerald", gem_family: "Emerald", tier_num: 1, tier_label: "Fractured", rarity: "Uncommon", stat_1_key: "spd_pct", stat_1_val: 8, stat_2_key: "eva_flat", stat_2_val: 4, stat_summary: "+8% Speed / +4% Evasion", shop_cost_rubies: 180, cut_from_id: "", cut_qty: 0, cut_cost_rubies: 0, board_min: 1, drop_sources: "Chests, Mimics, Elites, Barnaby's Emporium", icon_slug: "gem_emerald_t1", lore_blurb: "A verdant chip alive with sylvan tailwinds." },
    { gem_id: "gem_emerald_t2", gem_name: "Rough-Cut Emerald", gem_family: "Emerald", tier_num: 2, tier_label: "Rough-Cut", rarity: "Rare", stat_1_key: "spd_pct", stat_1_val: 16, stat_2_key: "eva_flat", stat_2_val: 8, stat_summary: "+16% Speed / +8% Evasion", shop_cost_rubies: 600, cut_from_id: "gem_emerald_t1", cut_qty: 3, cut_cost_rubies: 75, board_min: 3, drop_sources: "Board 3+ Bosses, Mimics, Barnaby's Emporium, 3-to-1 Gemcutting", icon_slug: "gem_emerald_t2", lore_blurb: "Cut to catch the gale, quickening every stride and dodge." },
    { gem_id: "gem_emerald_t3", gem_name: "Master-Cut Emerald", gem_family: "Emerald", tier_num: 3, tier_label: "Master-Cut", rarity: "Legendary", stat_1_key: "spd_pct", stat_1_val: 28, stat_2_key: "eva_flat", stat_2_val: 14, stat_summary: "+28% Speed / +14% Evasion", shop_cost_rubies: 1650, cut_from_id: "gem_emerald_t2", cut_qty: 3, cut_cost_rubies: 225, board_min: 5, drop_sources: "3-to-1 Gemcutting, Board 5 Bosses & Superbosses", icon_slug: "gem_emerald_t3", lore_blurb: "Flawless tempest glass that turns its bearer into a blur." },

    // 4. DIAMOND — P.DEF % + M.DEF %
    { gem_id: "gem_diamond_t1", gem_name: "Fractured Diamond", gem_family: "Diamond", tier_num: 1, tier_label: "Fractured", rarity: "Uncommon", stat_1_key: "def_pct", stat_1_val: 8, stat_2_key: "mdef_pct", stat_2_val: 8, stat_summary: "+8% P.DEF / +8% M.DEF", shop_cost_rubies: 200, cut_from_id: "", cut_qty: 0, cut_cost_rubies: 0, board_min: 1, drop_sources: "Chests, Mimics, Elites, Barnaby's Emporium", icon_slug: "gem_diamond_t1", lore_blurb: "Unforgiving star-crystal that dulls blade and spell alike." },
    { gem_id: "gem_diamond_t2", gem_name: "Rough-Cut Diamond", gem_family: "Diamond", tier_num: 2, tier_label: "Rough-Cut", rarity: "Rare", stat_1_key: "def_pct", stat_1_val: 16, stat_2_key: "mdef_pct", stat_2_val: 16, stat_summary: "+16% P.DEF / +16% M.DEF", shop_cost_rubies: 650, cut_from_id: "gem_diamond_t1", cut_qty: 3, cut_cost_rubies: 75, board_min: 3, drop_sources: "Board 3+ Bosses, Mimics, Barnaby's Emporium, 3-to-1 Gemcutting", icon_slug: "gem_diamond_t2", lore_blurb: "Symmetrical prism walls disperse kinetic and arcane shock." },
    { gem_id: "gem_diamond_t3", gem_name: "Master-Cut Diamond", gem_family: "Diamond", tier_num: 3, tier_label: "Master-Cut", rarity: "Legendary", stat_1_key: "def_pct", stat_1_val: 28, stat_2_key: "mdef_pct", stat_2_val: 28, stat_summary: "+28% P.DEF / +28% M.DEF", shop_cost_rubies: 1800, cut_from_id: "gem_diamond_t2", cut_qty: 3, cut_cost_rubies: 225, board_min: 5, drop_sources: "3-to-1 Gemcutting, Board 5 Bosses & Superbosses", icon_slug: "gem_diamond_t3", lore_blurb: "An indestructible brilliance forged under celestial pressure." },

    // 5. AMETHYST — Max HP % + Wisdom %
    { gem_id: "gem_amethyst_t1", gem_name: "Fractured Amethyst", gem_family: "Amethyst", tier_num: 1, tier_label: "Fractured", rarity: "Uncommon", stat_1_key: "hp_pct", stat_1_val: 8, stat_2_key: "wis_pct", stat_2_val: 8, stat_summary: "+8% Max HP / +8% Wisdom", shop_cost_rubies: 180, cut_from_id: "", cut_qty: 0, cut_cost_rubies: 0, board_min: 1, drop_sources: "Chests, Mimics, Elites, Barnaby's Emporium", icon_slug: "gem_amethyst_t1", lore_blurb: "A twilight shard pulsing with restorative resonance." },
    { gem_id: "gem_amethyst_t2", gem_name: "Rough-Cut Amethyst", gem_family: "Amethyst", tier_num: 2, tier_label: "Rough-Cut", rarity: "Rare", stat_1_key: "hp_pct", stat_1_val: 16, stat_2_key: "wis_pct", stat_2_val: 16, stat_summary: "+16% Max HP / +16% Wisdom", shop_cost_rubies: 600, cut_from_id: "gem_amethyst_t1", cut_qty: 3, cut_cost_rubies: 75, board_min: 3, drop_sources: "Board 3+ Bosses, Mimics, Barnaby's Emporium, 3-to-1 Gemcutting", icon_slug: "gem_amethyst_t2", lore_blurb: "Deep royal facets fortify lifeblood and spiritual mend." },
    { gem_id: "gem_amethyst_t3", gem_name: "Master-Cut Amethyst", gem_family: "Amethyst", tier_num: 3, tier_label: "Master-Cut", rarity: "Legendary", stat_1_key: "hp_pct", stat_1_val: 28, stat_2_key: "wis_pct", stat_2_val: 28, stat_summary: "+28% Max HP / +28% Wisdom", shop_cost_rubies: 1650, cut_from_id: "gem_amethyst_t2", cut_qty: 3, cut_cost_rubies: 225, board_min: 5, drop_sources: "3-to-1 Gemcutting, Board 5 Bosses & Superbosses", icon_slug: "gem_amethyst_t3", lore_blurb: "A regal violet core overflowing with undying vitality." },

    // 6. TOPAZ — Crit Chance % + Crit DMG %
    { gem_id: "gem_topaz_t1", gem_name: "Fractured Topaz", gem_family: "Topaz", tier_num: 1, tier_label: "Fractured", rarity: "Uncommon", stat_1_key: "crit_chance_pct", stat_1_val: 4, stat_2_key: "crit_dmg_pct", stat_2_val: 12, stat_summary: "+4% Crit Chance / +12% Crit DMG", shop_cost_rubies: 200, cut_from_id: "", cut_qty: 0, cut_cost_rubies: 0, board_min: 1, drop_sources: "Chests, Mimics, Elites, Barnaby's Emporium", icon_slug: "gem_topaz_t1", lore_blurb: "A sun-gold spark that arcs toward weak seams in armor." },
    { gem_id: "gem_topaz_t2", gem_name: "Rough-Cut Topaz", gem_family: "Topaz", tier_num: 2, tier_label: "Rough-Cut", rarity: "Rare", stat_1_key: "crit_chance_pct", stat_1_val: 8, stat_2_key: "crit_dmg_pct", stat_2_val: 24, stat_summary: "+8% Crit Chance / +24% Crit DMG", shop_cost_rubies: 650, cut_from_id: "gem_topaz_t1", cut_qty: 3, cut_cost_rubies: 75, board_min: 3, drop_sources: "Board 3+ Bosses, Mimics, Barnaby's Emporium, 3-to-1 Gemcutting", icon_slug: "gem_topaz_t2", lore_blurb: "Precision lightning angles amplify every decisive strike." },
    { gem_id: "gem_topaz_t3", gem_name: "Master-Cut Topaz", gem_family: "Topaz", tier_num: 3, tier_label: "Master-Cut", rarity: "Legendary", stat_1_key: "crit_chance_pct", stat_1_val: 14, stat_2_key: "crit_dmg_pct", stat_2_val: 42, stat_summary: "+14% Crit Chance / +42% Crit DMG", shop_cost_rubies: 1800, cut_from_id: "gem_topaz_t2", cut_qty: 3, cut_cost_rubies: 225, board_min: 5, drop_sources: "3-to-1 Gemcutting, Board 5 Bosses & Superbosses", icon_slug: "gem_topaz_t3", lore_blurb: "Captured thunderbolt amber—every critical blow lands like judgment." },

    // 7. ONYX — HP Lifesteal % + MP Siphon %
    { gem_id: "gem_onyx_t1", gem_name: "Fractured Onyx", gem_family: "Onyx", tier_num: 1, tier_label: "Fractured", rarity: "Uncommon", stat_1_key: "hp_lifesteal_pct", stat_1_val: 4, stat_2_key: "mp_lifesteal_pct", stat_2_val: 2, stat_summary: "+4% HP Lifesteal / +2% MP Siphon", shop_cost_rubies: 200, cut_from_id: "", cut_qty: 0, cut_cost_rubies: 0, board_min: 2, drop_sources: "Chests, Mimics, Elites, Barnaby's Emporium", icon_slug: "gem_onyx_t1", lore_blurb: "A shadow-veined sliver hungry for enemy essence." },
    { gem_id: "gem_onyx_t2", gem_name: "Rough-Cut Onyx", gem_family: "Onyx", tier_num: 2, tier_label: "Rough-Cut", rarity: "Rare", stat_1_key: "hp_lifesteal_pct", stat_1_val: 8, stat_2_key: "mp_lifesteal_pct", stat_2_val: 4, stat_summary: "+8% HP Lifesteal / +4% MP Siphon", shop_cost_rubies: 650, cut_from_id: "gem_onyx_t1", cut_qty: 3, cut_cost_rubies: 75, board_min: 3, drop_sources: "Board 3+ Bosses, Mimics, Barnaby's Emporium, 3-to-1 Gemcutting", icon_slug: "gem_onyx_t2", lore_blurb: "Mirror-black planes drink vitality and spirit on every hit." },
    { gem_id: "gem_onyx_t3", gem_name: "Master-Cut Onyx", gem_family: "Onyx", tier_num: 3, tier_label: "Master-Cut", rarity: "Legendary", stat_1_key: "hp_lifesteal_pct", stat_1_val: 14, stat_2_key: "mp_lifesteal_pct", stat_2_val: 7, stat_summary: "+14% HP Lifesteal / +7% MP Siphon", shop_cost_rubies: 1800, cut_from_id: "gem_onyx_t2", cut_qty: 3, cut_cost_rubies: 225, board_min: 5, drop_sources: "3-to-1 Gemcutting, Board 5 Bosses & Superbosses", icon_slug: "gem_onyx_t3", lore_blurb: "An eclipse jewel that turns offence into endless sustain." },

    // 8. OPAL — Max MP % + MP Cost Reduction %
    { gem_id: "gem_opal_t1", gem_name: "Fractured Opal", gem_family: "Opal", tier_num: 1, tier_label: "Fractured", rarity: "Uncommon", stat_1_key: "mp_pct", stat_1_val: 8, stat_2_key: "mp_cost_red_pct", stat_2_val: 5, stat_summary: "+8% Max MP / -5% MP Cost", shop_cost_rubies: 180, cut_from_id: "", cut_qty: 0, cut_cost_rubies: 0, board_min: 1, drop_sources: "Chests, Mimics, Elites, Barnaby's Emporium", icon_slug: "gem_opal_t1", lore_blurb: "Iridescent mist-stone swirling with effortless ether." },
    { gem_id: "gem_opal_t2", gem_name: "Rough-Cut Opal", gem_family: "Opal", tier_num: 2, tier_label: "Rough-Cut", rarity: "Rare", stat_1_key: "mp_pct", stat_1_val: 16, stat_2_key: "mp_cost_red_pct", stat_2_val: 10, stat_summary: "+16% Max MP / -10% MP Cost", shop_cost_rubies: 600, cut_from_id: "gem_opal_t1", cut_qty: 3, cut_cost_rubies: 75, board_min: 3, drop_sources: "Board 3+ Bosses, Mimics, Barnaby's Emporium, 3-to-1 Gemcutting", icon_slug: "gem_opal_t2", lore_blurb: "Prismatic fire recycles spent mana back to the caster." },
    { gem_id: "gem_opal_t3", gem_name: "Master-Cut Opal", gem_family: "Opal", tier_num: 3, tier_label: "Master-Cut", rarity: "Legendary", stat_1_key: "mp_pct", stat_1_val: 28, stat_2_key: "mp_cost_red_pct", stat_2_val: 18, stat_summary: "+28% Max MP / -18% MP Cost", shop_cost_rubies: 1650, cut_from_id: "gem_opal_t2", cut_qty: 3, cut_cost_rubies: 225, board_min: 5, drop_sources: "3-to-1 Gemcutting, Board 5 Bosses & Superbosses", icon_slug: "gem_opal_t3", lore_blurb: "A living aurora sphere granting near-boundless spellweaving." },

    // 9. GARNET — All Elemental DMG % + All Elemental RES %
    { gem_id: "gem_garnet_t1", gem_name: "Fractured Garnet", gem_family: "Garnet", tier_num: 1, tier_label: "Fractured", rarity: "Uncommon", stat_1_key: "all_ele_dmg_pct", stat_1_val: 5, stat_2_key: "all_ele_res_pct", stat_2_val: 4, stat_summary: "+5% All Elemental DMG / +4% All RES", shop_cost_rubies: 200, cut_from_id: "", cut_qty: 0, cut_cost_rubies: 0, board_min: 2, drop_sources: "Chests, Mimics, Elites, Barnaby's Emporium", icon_slug: "gem_garnet_t1", lore_blurb: "A wine-dark crystal resonating across all ten elements." },
    { gem_id: "gem_garnet_t2", gem_name: "Rough-Cut Garnet", gem_family: "Garnet", tier_num: 2, tier_label: "Rough-Cut", rarity: "Rare", stat_1_key: "all_ele_dmg_pct", stat_1_val: 10, stat_2_key: "all_ele_res_pct", stat_2_val: 8, stat_summary: "+10% All Elemental DMG / +8% All RES", shop_cost_rubies: 650, cut_from_id: "gem_garnet_t1", cut_qty: 3, cut_cost_rubies: 75, board_min: 3, drop_sources: "Board 3+ Bosses, Mimics, Barnaby's Emporium, 3-to-1 Gemcutting", icon_slug: "gem_garnet_t2", lore_blurb: "Ten-point crown cut harmonizing elemental fury and warding." },
    { gem_id: "gem_garnet_t3", gem_name: "Master-Cut Garnet", gem_family: "Garnet", tier_num: 3, tier_label: "Master-Cut", rarity: "Legendary", stat_1_key: "all_ele_dmg_pct", stat_1_val: 18, stat_2_key: "all_ele_res_pct", stat_2_val: 14, stat_summary: "+18% All Elemental DMG / +14% All RES", shop_cost_rubies: 1800, cut_from_id: "gem_garnet_t2", cut_qty: 3, cut_cost_rubies: 225, board_min: 5, drop_sources: "3-to-1 Gemcutting, Board 5 Bosses & Superbosses", icon_slug: "gem_garnet_t3", lore_blurb: "Sovereign prism of the Ten Realms, amplifying every affinity." },

    // 10. MOONSTONE — Limit Break Gain % + Starting Limit Gauge
    { gem_id: "gem_moonstone_t1", gem_name: "Fractured Moonstone", gem_family: "Moonstone", tier_num: 1, tier_label: "Fractured", rarity: "Uncommon", stat_1_key: "lb_charge_pct", stat_1_val: 10, stat_2_key: "start_lb_flat", stat_2_val: 15, stat_summary: "+10% Limit Gain / +15 Start LB", shop_cost_rubies: 200, cut_from_id: "", cut_qty: 0, cut_cost_rubies: 0, board_min: 2, drop_sources: "Chests, Mimics, Elites, Barnaby's Emporium", icon_slug: "gem_moonstone_t1", lore_blurb: "Pale lunar glass that hums as battle momentum rises." },
    { gem_id: "gem_moonstone_t2", gem_name: "Rough-Cut Moonstone", gem_family: "Moonstone", tier_num: 2, tier_label: "Rough-Cut", rarity: "Rare", stat_1_key: "lb_charge_pct", stat_1_val: 20, stat_2_key: "start_lb_flat", stat_2_val: 30, stat_summary: "+20% Limit Gain / +30 Start LB", shop_cost_rubies: 650, cut_from_id: "gem_moonstone_t1", cut_qty: 3, cut_cost_rubies: 75, board_min: 3, drop_sources: "Board 3+ Bosses, Mimics, Barnaby's Emporium, 3-to-1 Gemcutting", icon_slug: "gem_moonstone_t2", lore_blurb: "Silvered cabochon drawing astral gauge energy from starlight." },
    { gem_id: "gem_moonstone_t3", gem_name: "Master-Cut Moonstone", gem_family: "Moonstone", tier_num: 3, tier_label: "Master-Cut", rarity: "Legendary", stat_1_key: "lb_charge_pct", stat_1_val: 35, stat_2_key: "start_lb_flat", stat_2_val: 50, stat_summary: "+35% Limit Gain / +50 Start LB", shop_cost_rubies: 1800, cut_from_id: "gem_moonstone_t2", cut_qty: 3, cut_cost_rubies: 225, board_min: 5, drop_sources: "3-to-1 Gemcutting, Board 5 Bosses & Superbosses", icon_slug: "gem_moonstone_t3", lore_blurb: "A radiant full-moon core primed to unleash Hyper Limits at will." }
  ];

  const _svgCache = {};

  function getSave() {
    return window.saveData || window.GameState;
  }

  function getCatalog() {
    const csvRows = window.GameData && window.GameData.tables && window.GameData.tables.gemstones;
    if (Array.isArray(csvRows) && csvRows.length >= 10) return csvRows;
    return FALLBACK_GEMSTONES;
  }

  function findGem(gemId) {
    if (!gemId) return null;
    const clean = String(gemId).trim().toLowerCase();
    return getCatalog().find(g => String(g.gem_id || "").trim().toLowerCase() === clean) || null;
  }

  function getGemSvgDataUri(gemOrId) {
    const g = typeof gemOrId === "object" && gemOrId ? gemOrId : findGem(gemOrId);
    if (!g) return "";
    const gid = String(g.gem_id || "gem_ruby_t1").toLowerCase();
    if (_svgCache[gid]) return _svgCache[gid];
    const fam = g.gem_family || "Ruby";
    const pal = FAMILY_PALETTES[fam] || FAMILY_PALETTES.Ruby;
    const tier = Number(g.tier_num || 1);

    let shapeSvg = "";
    if (tier === 1) {
      // Fractured raw shard
      shapeSvg = `
        <polygon points="48,10 74,28 66,76 34,84 20,44" fill="url(#g_${gid})" stroke="${pal.c1}" stroke-width="2.5"/>
        <polyline points="48,10 44,48 66,76" fill="none" stroke="${pal.c1}" stroke-opacity="0.55" stroke-width="1.8"/>
        <polyline points="20,44 44,48 74,28" fill="none" stroke="${pal.c1}" stroke-opacity="0.45" stroke-width="1.5"/>
      `;
    } else if (tier === 2) {
      // Rough-Cut hexagonal jewel
      shapeSvg = `
        <polygon points="48,8 78,26 78,68 48,88 18,68 18,26" fill="url(#g_${gid})" stroke="${pal.c1}" stroke-width="2.8"/>
        <polygon points="48,22 66,34 66,60 48,74 30,60 30,34" fill="${pal.c2}" fill-opacity="0.45" stroke="${pal.c1}" stroke-opacity="0.7" stroke-width="1.6"/>
        <line x1="48" y1="8" x2="48" y2="22" stroke="${pal.c1}" stroke-width="1.5"/>
        <line x1="78" y1="26" x2="66" y2="34" stroke="${pal.c1}" stroke-width="1.5"/>
        <line x1="78" y1="68" x2="66" y2="60" stroke="${pal.c1}" stroke-width="1.5"/>
        <line x1="48" y1="88" x2="48" y2="74" stroke="${pal.c1}" stroke-width="1.5"/>
        <line x1="18" y1="68" x2="30" y2="60" stroke="${pal.c1}" stroke-width="1.5"/>
        <line x1="18" y1="26" x2="30" y2="34" stroke="${pal.c1}" stroke-width="1.5"/>
      `;
    } else {
      // Master-Cut sovereign brilliant star-cut with gold bezel halo
      shapeSvg = `
        <circle cx="48" cy="48" r="41" fill="none" stroke="#fde047" stroke-opacity="0.65" stroke-width="2.2" stroke-dasharray="5,3"/>
        <polygon points="48,6 76,18 88,48 76,78 48,90 20,78 8,48 20,18" fill="url(#g_${gid})" stroke="#fef08a" stroke-width="3"/>
        <polygon points="48,20 68,28 74,48 68,68 48,76 28,68 22,48 28,28" fill="${pal.c1}" fill-opacity="0.28" stroke="#ffffff" stroke-opacity="0.85" stroke-width="1.8"/>
        <polygon points="48,28 54,42 68,48 54,54 48,68 42,54 28,48 42,42" fill="#ffffff" fill-opacity="0.55"/>
      `;
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
      <defs>
        <radialGradient id="bg_${gid}" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="${pal.c2}" stop-opacity="0.42"/>
          <stop offset="100%" stop-color="#090d16" stop-opacity="0.95"/>
        </radialGradient>
        <linearGradient id="g_${gid}" x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stop-color="${pal.c1}"/>
          <stop offset="48%" stop-color="${pal.c2}"/>
          <stop offset="100%" stop-color="${pal.c3}"/>
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="90" height="90" rx="16" fill="url(#bg_${gid})" stroke="${tier === 3 ? "#facc15" : (tier === 2 ? "#38bdf8" : "#64748b")}" stroke-width="2"/>
      ${shapeSvg}
    </svg>`;
    const uri = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
    _svgCache[gid] = uri;
    return uri;
  }

  function getGemIconCandidates(gemOrId) {
    const g = typeof gemOrId === "object" && gemOrId ? gemOrId : findGem(gemOrId);
    if (!g) return [];
    const slug = String(g.icon_slug || g.gem_id || "").trim().toLowerCase();
    const famLow = String(g.gem_family || "").trim().toLowerCase();
    const tierNum = Number(g.tier_num || 1);
    const shortSlug = famLow ? `${famLow}_t${tierNum}` : "";
    const svgUri = getGemSvgDataUri(g);

    const bases = [
      `assets/gems/${slug}`,
      `assets/ui/gems/${slug}`,
      `assets/items/gems/${slug}`,
      `assets/items/${slug}`,
      shortSlug ? `assets/gems/${shortSlug}` : "",
      shortSlug ? `assets/ui/gems/${shortSlug}` : ""
    ].filter(Boolean);

    const out = [];
    bases.forEach(b => {
      out.push(`${b}.png`, `${b}.PNG`, `${b}.webp`, `${b}.jpg`, `${b}.jpeg`);
    });
    if (famLow) out.push(`assets/gems/gem_${famLow}.png`);
    out.push(svgUri);
    return Array.from(new Set(out.filter(Boolean)));
  }

  function getFamilyGlyph(gemOrId) {
    const g = typeof gemOrId === "object" && gemOrId ? gemOrId : findGem(gemOrId);
    const pal = g ? FAMILY_PALETTES[g.gem_family] : null;
    return (pal && pal.glyph) || "💎";
  }

  function ensureSaveGemState(sd = getSave()) {
    if (!sd) return { gemsBag: {}, gemsDiscovered: {} };
    if (!sd.inventory || typeof sd.inventory !== "object") {
      sd.inventory = { consumables: {}, weapons: [], armor: [], relics: [], gems: {} };
    }
    if (!sd.inventory.gems || typeof sd.inventory.gems !== "object" || Array.isArray(sd.inventory.gems)) {
      sd.inventory.gems = {};
    }
    if (!sd.gemsDiscovered || typeof sd.gemsDiscovered !== "object") {
      sd.gemsDiscovered = {};
    }
    if (Array.isArray(sd.party)) {
      sd.party.forEach(h => ensureHeroGemSockets(h));
    }
    // Ensure any owned or socketed gem is marked discovered
    Object.keys(sd.inventory.gems).forEach(gid => {
      if (Number(sd.inventory.gems[gid] || 0) > 0) sd.gemsDiscovered[gid.toLowerCase()] = true;
    });
    if (Array.isArray(sd.party)) {
      sd.party.forEach(h => {
        (h.gemSockets || []).forEach(gid => {
          if (gid) sd.gemsDiscovered[String(gid).toLowerCase()] = true;
        });
      });
    }
    return { gemsBag: sd.inventory.gems, gemsDiscovered: sd.gemsDiscovered };
  }

  function ensureHeroGemSockets(hero) {
    if (!hero) return [null, null, null, null, null];
    if (!Array.isArray(hero.gemSockets)) {
      hero.gemSockets = [null, null, null, null, null];
    } else {
      hero.gemSockets = [
        hero.gemSockets[0] || null,
        hero.gemSockets[1] || null,
        hero.gemSockets[2] || null,
        hero.gemSockets[3] || null,
        hero.gemSockets[4] || null
      ];
    }
    return hero.gemSockets;
  }

  // Cumulative Forge Temper across a hero's 10 equipment slots (Weapon + 9 Armor/Accessory slots)
  const ALL_HERO_TEMPER_SLOTS = ["weapon", "Head", "Chest", "Hands", "Legs", "Feet", "Cloak", "Neck", "Ring 1", "Ring 2"];

  function getHeroTotalTemperRanks(heroOrId, sd = getSave()) {
    if (!sd) return 0;
    let total = 0;
    if (typeof window.getSlotTemperRank === "function") {
      ALL_HERO_TEMPER_SLOTS.forEach(slotKey => {
        total += Math.max(0, Number(window.getSlotTemperRank(heroOrId, slotKey, sd) || 0));
      });
      return total;
    }
    if (!sd.slotTemper || typeof sd.slotTemper !== "object") return 0;
    const rawId = typeof heroOrId === "object" && heroOrId ? (heroOrId.id || heroOrId.hero_id || "mal") : String(heroOrId || "mal");
    const shortId = String(rawId).toLowerCase().replace(/^hero_/, "");
    const prefix = `hero_${shortId}_`;
    Object.entries(sd.slotTemper).forEach(([k, v]) => {
      if (String(k).toLowerCase().startsWith(prefix)) total += Math.max(0, Number(v || 0));
    });
    return total;
  }

  function getHeroUnlockedSocketCount(heroOrId, sd = getSave()) {
    const totalTemper = getHeroTotalTemperRanks(heroOrId, sd);
    let count = 0;
    SOCKET_TEMPER_MILESTONES.forEach(req => {
      if (totalTemper >= req) count++;
    });
    return count; // 0..5 sockets
  }

  function getNextSocketMilestoneInfo(heroOrId, sd = getSave()) {
    const totalTemper = getHeroTotalTemperRanks(heroOrId, sd);
    const unlocked = getHeroUnlockedSocketCount(heroOrId, sd);
    const nextReq = SOCKET_TEMPER_MILESTONES.find(req => totalTemper < req) || null;
    return {
      totalTemper,
      unlockedSockets: unlocked,
      maxSockets: 5,
      nextMilestone: nextReq,
      tempersNeeded: nextReq ? Math.max(0, nextReq - totalTemper) : 0
    };
  }

  function getBagGemQty(gemId, sd = getSave()) {
    if (!sd || !gemId) return 0;
    const { gemsBag } = ensureSaveGemState(sd);
    const key = String(gemId).trim().toLowerCase();
    return Math.max(0, Number(gemsBag[key] || gemsBag[gemId] || 0));
  }

  function getTotalOwnedGemCount(gemId, sd = getSave()) {
    if (!sd || !gemId) return 0;
    const clean = String(gemId).trim().toLowerCase();
    let total = getBagGemQty(clean, sd);
    (sd.party || []).forEach(h => {
      ensureHeroGemSockets(h).forEach(sId => {
        if (sId && String(sId).trim().toLowerCase() === clean) total++;
      });
    });
    return total;
  }

  function isGemDiscovered(gemId, sd = getSave()) {
    if (!sd || !gemId) return false;
    ensureSaveGemState(sd);
    const clean = String(gemId).trim().toLowerCase();
    if (sd.gemsDiscovered && sd.gemsDiscovered[clean]) return true;
    return getTotalOwnedGemCount(clean, sd) > 0;
  }

  function grantGem(gemId, qty = 1, sd = getSave()) {
    const g = findGem(gemId);
    if (!g || !sd) return null;
    const add = Math.max(1, Math.floor(Number(qty || 1)));
    const { gemsBag, gemsDiscovered } = ensureSaveGemState(sd);
    const key = String(g.gem_id).toLowerCase();
    gemsBag[key] = Math.max(0, Number(gemsBag[key] || 0)) + add;
    gemsDiscovered[key] = true;
    if (window.AchievementSystem && typeof window.AchievementSystem.evaluateAll === "function") {
      window.AchievementSystem.evaluateAll({ silent: false });
    }
    return { gem: g, qtyAdded: add, newQty: gemsBag[key] };
  }

  function socketGemOnHero(gemId, heroIdx, preferredSocketIdx = null, sd = getSave()) {
    if (!sd || !Array.isArray(sd.party)) return { ok: false, reason: "No active party." };
    const hero = sd.party[heroIdx];
    if (!hero) return { ok: false, reason: "Invalid hero." };
    const g = findGem(gemId);
    if (!g) return { ok: false, reason: "Unknown gemstone." };
    const key = String(g.gem_id).toLowerCase();
    if (getBagGemQty(key, sd) <= 0) {
      return { ok: false, reason: `No ${g.gem_name} available in Bag!` };
    }
    const unlockedSockets = getHeroUnlockedSocketCount(hero, sd);
    if (unlockedSockets <= 0) {
      const mInfo = getNextSocketMilestoneInfo(hero, sd);
      return { ok: false, reason: `${hero.name} needs 10 Forge Temper ranks to unlock Gem Socket 1 (${mInfo.totalTemper}/10)!` };
    }

    const sockets = ensureHeroGemSockets(hero);
    let targetSlot = -1;
    if (preferredSocketIdx !== null && preferredSocketIdx >= 0 && preferredSocketIdx < unlockedSockets) {
      targetSlot = Number(preferredSocketIdx);
    } else {
      for (let i = 0; i < unlockedSockets; i++) {
        if (!sockets[i]) { targetSlot = i; break; }
      }
      if (targetSlot === -1) targetSlot = 0; // Replace slot 1 if all unlocked sockets are filled
    }

    const { gemsBag, gemsDiscovered } = ensureSaveGemState(sd);
    const prevGemId = sockets[targetSlot];
    if (prevGemId) {
      const prevKey = String(prevGemId).toLowerCase();
      gemsBag[prevKey] = Math.max(0, Number(gemsBag[prevKey] || 0)) + 1;
    }

    gemsBag[key] = Math.max(0, Number(gemsBag[key] || 0) - 1);
    if (gemsBag[key] <= 0) delete gemsBag[key];
    sockets[targetSlot] = key;
    gemsDiscovered[key] = true;

    if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();
    if (window.AchievementSystem && typeof window.AchievementSystem.evaluateAll === "function") {
      window.AchievementSystem.evaluateAll({ silent: false });
    }

    const prevGem = prevGemId ? findGem(prevGemId) : null;
    return {
      ok: true,
      hero,
      socketIdx: targetSlot,
      gem: g,
      replacedGem: prevGem,
      label: `${hero.name} socketed ${g.gem_name} in Socket ${targetSlot + 1}${prevGem ? ` (returned ${prevGem.gem_name} to Bag)` : ""}!`
    };
  }

  function unsocketGemFromHero(heroIdx, socketIdx, sd = getSave()) {
    if (!sd || !Array.isArray(sd.party)) return { ok: false, reason: "No active party." };
    const hero = sd.party[heroIdx];
    if (!hero) return { ok: false, reason: "Invalid hero." };
    const sockets = ensureHeroGemSockets(hero);
    const curId = sockets[socketIdx];
    if (!curId) return { ok: false, reason: "Socket is already empty." };
    const g = findGem(curId);
    const { gemsBag } = ensureSaveGemState(sd);
    const key = String(curId).toLowerCase();
    gemsBag[key] = Math.max(0, Number(gemsBag[key] || 0)) + 1;
    sockets[socketIdx] = null;

    if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();

    return {
      ok: true,
      hero,
      socketIdx,
      gem: g,
      label: `Unsocketed ${g ? g.gem_name : curId} from ${hero.name} (returned to Bag).`
    };
  }

  function getEffectiveCutCost(targetGem, sd = getSave()) {
    const raw = Math.max(0, Number((targetGem && targetGem.cut_cost_rubies) || 0));
    if (raw <= 0) return 0;
    let mult = 1.0;
    if (window.OtherRealm && typeof window.OtherRealm.partyHasMythicRelic === "function" && window.OtherRealm.partyHasMythicRelic("rel_34", sd)) {
      mult *= 0.75;
    }
    if (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function") {
      const cp = window.AchievementSystem.getEquippedCosmeticPassives(sd).stats || {};
      if (Number(cp.blacksmithDiscountPct || 0) > 0) {
        mult *= Math.max(0.25, 1 - Number(cp.blacksmithDiscountPct) / 100);
      }
    }
    return Math.max(1, Math.round(raw * mult));
  }

  // 3-to-1 Gemcutting: 3 Fractured -> 1 Rough-Cut, 3 Rough-Cut -> 1 Master-Cut
  function cutGem(targetGemId, batches = 1, sd = getSave()) {
    if (!sd) return { ok: false, reason: "No active save." };
    const target = findGem(targetGemId);
    if (!target || !target.cut_from_id || Number(target.cut_qty || 0) <= 0) {
      return { ok: false, reason: "This gemstone cannot be cut further." };
    }
    const source = findGem(target.cut_from_id);
    if (!source) return { ok: false, reason: "Missing source gemstone definition." };

    const count = Math.max(1, Math.floor(Number(batches || 1)));
    const reqQty = Number(target.cut_qty || 3) * count;
    const haveQty = getBagGemQty(source.gem_id, sd);
    if (haveQty < reqQty) {
      return { ok: false, reason: `Need ${reqQty}× ${source.gem_name} in Bag (have ${haveQty}; unsocket equipped gems if needed).` };
    }
    const unitCost = getEffectiveCutCost(target, sd);
    const totalCost = unitCost * count;
    if (Number(sd.rubies || 0) < totalCost) {
      return { ok: false, reason: `Need ◆ ${totalCost} Rubies to cut ${count}× ${target.gem_name}!` };
    }

    const { gemsBag, gemsDiscovered } = ensureSaveGemState(sd);
    const srcKey = String(source.gem_id).toLowerCase();
    const dstKey = String(target.gem_id).toLowerCase();

    sd.rubies = Math.max(0, Number(sd.rubies || 0) - totalCost);
    gemsBag[srcKey] = Math.max(0, Number(gemsBag[srcKey] || 0) - reqQty);
    if (gemsBag[srcKey] <= 0) delete gemsBag[srcKey];
    gemsBag[dstKey] = Math.max(0, Number(gemsBag[dstKey] || 0)) + count;
    gemsDiscovered[dstKey] = true;
    sd.gemsCutCount = Math.max(0, Number(sd.gemsCutCount || 0)) + count;
    if (Number(target.tier_num) >= 3) {
      sd.masterGemsCutCount = Math.max(0, Number(sd.masterGemsCutCount || 0)) + count;
    }

    if (typeof window.playAnvilStrikeSfx === "function") window.playAnvilStrikeSfx();
    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();
    if (window.AchievementSystem && typeof window.AchievementSystem.evaluateAll === "function") {
      window.AchievementSystem.evaluateAll({ silent: false });
    }

    return {
      ok: true,
      source,
      target,
      craftedQty: count,
      spentQty: reqQty,
      rubyCost: totalCost,
      label: `💎 Cut ${reqQty}× ${source.gem_name} → ${count}× ${target.gem_name}${totalCost > 0 ? ` (◆ ${totalCost})` : ""}!`
    };
  }

  function getCuttableRecipes(sd = getSave()) {
    return getCatalog()
      .filter(g => Boolean(g.cut_from_id) && Number(g.cut_qty || 0) > 0)
      .map(target => {
        const source = findGem(target.cut_from_id);
        const reqQty = Number(target.cut_qty || 3);
        const haveBag = source ? getBagGemQty(source.gem_id, sd) : 0;
        const unitCost = getEffectiveCutCost(target, sd);
        const maxByGems = Math.floor(haveBag / reqQty);
        const maxByRubies = unitCost > 0 ? Math.floor(Number((sd && sd.rubies) || 0) / unitCost) : maxByGems;
        const craftableBatches = Math.max(0, Math.min(maxByGems, maxByRubies));
        return {
          target,
          source,
          reqQty,
          haveBag,
          unitCost,
          maxByGems,
          craftableBatches,
          canCraftOne: craftableBatches >= 1
        };
      });
  }

  // Aggregate all active socketed gemstone modifiers for a hero (stacking allowed, gated by unlocked socket count!)
  function getHeroGemStatProfile(hero, sd = getSave()) {
    const prof = {
      atk_pct: 0,
      phys_pen_pct: 0,
      int_pct: 0,
      mag_pen_pct: 0,
      spd_pct: 0,
      eva_flat: 0,
      def_pct: 0,
      mdef_pct: 0,
      hp_pct: 0,
      wis_pct: 0,
      crit_chance_pct: 0,
      crit_dmg_pct: 0,
      hp_lifesteal_pct: 0,
      mp_lifesteal_pct: 0,
      mp_pct: 0,
      mp_cost_red_pct: 0,
      all_ele_dmg_pct: 0,
      all_ele_res_pct: 0,
      lb_charge_pct: 0,
      start_lb_flat: 0,
      activeGems: [],
      unlockedSockets: 0
    };
    if (!hero) return prof;
    const unlocked = getHeroUnlockedSocketCount(hero, sd);
    prof.unlockedSockets = unlocked;
    const sockets = ensureHeroGemSockets(hero);
    for (let i = 0; i < unlocked; i++) {
      const gid = sockets[i];
      if (!gid) continue;
      const g = findGem(gid);
      if (!g) continue;
      prof.activeGems.push(g);
      const k1 = String(g.stat_1_key || "").trim().toLowerCase();
      const v1 = Number(g.stat_1_val || 0);
      const k2 = String(g.stat_2_key || "").trim().toLowerCase();
      const v2 = Number(g.stat_2_val || 0);
      if (k1 && Object.prototype.hasOwnProperty.call(prof, k1)) prof[k1] += v1;
      if (k2 && Object.prototype.hasOwnProperty.call(prof, k2)) prof[k2] += v2;
    }
    return prof;
  }

  // Smart board-scaled gemstone drop roller for Chests, Mimics, Elites, Bosses & Superbosses
  function rollEncounterGemDrop(boardIndex = 1, encType = "BATTLE", sd = getSave()) {
    if (!sd) return null;
    const bIdx = Math.min(5, Math.max(1, Number(boardIndex || 1)));
    const typeUp = String(encType || "BATTLE").toUpperCase();

    let dropChance = 0;
    if (typeUp === "SUPERBOSS") dropChance = 1.0;
    else if (typeUp === "BOSS") dropChance = 1.0;
    else if (typeUp === "MIMIC") dropChance = 0.85;
    else if (typeUp === "ELITE") dropChance = 0.45;
    else if (typeUp === "CHEST") dropChance = 0.40;
    else dropChance = 0.14;

    if (Math.random() > dropChance) return null;

    let targetTier = 1;
    if (typeUp === "SUPERBOSS") {
      targetTier = Math.random() < 0.55 ? 3 : 2;
    } else if (typeUp === "BOSS") {
      if (bIdx >= 5) targetTier = Math.random() < 0.35 ? 3 : 2;
      else if (bIdx >= 3) targetTier = Math.random() < 0.65 ? 2 : 1;
      else targetTier = 1;
    } else if (typeUp === "MIMIC") {
      if (bIdx >= 4) targetTier = Math.random() < 0.50 ? 2 : 1;
      else if (bIdx >= 3) targetTier = Math.random() < 0.30 ? 2 : 1;
      else targetTier = 1;
    } else if (typeUp === "ELITE" || typeUp === "CHEST") {
      if (bIdx >= 4 && Math.random() < 0.22) targetTier = 2;
      else targetTier = 1;
    }

    const catalog = getCatalog();
    let pool = catalog.filter(g => Number(g.tier_num) === targetTier && Number(g.board_min || 1) <= bIdx);
    if (!pool.length) pool = catalog.filter(g => Number(g.tier_num) === targetTier);
    if (!pool.length) pool = catalog.filter(g => Number(g.tier_num) === 1);
    if (!pool.length) return null;

    const picked = pool[Math.floor(Math.random() * pool.length)];
    const qty = (typeUp === "SUPERBOSS" && targetTier === 2) ? 2 : 1;
    grantGem(picked.gem_id, qty, sd);
    return {
      id: picked.gem_id,
      name: picked.gem_name,
      category: "gem",
      rarity: `${picked.tier_label} Gemstone (${picked.stat_summary})`,
      qty
    };
  }

  function debugGrantAllGems(qtyEach = 5, sd = getSave()) {
    if (!sd) return 0;
    const cat = getCatalog();
    cat.forEach(g => grantGem(g.gem_id, qtyEach, sd));
    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();
    return cat.length;
  }

  function debugTemperPartyToMaxSockets(sd = getSave()) {
    if (!sd || !Array.isArray(sd.party)) return 0;
    if (!sd.slotTemper || typeof sd.slotTemper !== "object") sd.slotTemper = {};
    const cap = (window.AchievementSystem && typeof window.AchievementSystem.getMaxTemperCap === "function")
      ? Math.max(5, Number(window.AchievementSystem.getMaxTemperCap(sd) || 5))
      : 5;
    sd.party.forEach(h => {
      const shortId = String(h.id || "mal").toLowerCase().replace(/^hero_/, "");
      ALL_HERO_TEMPER_SLOTS.forEach(slotKey => {
        const sk = slotKey === "weapon" ? `hero_${shortId}_weapon` : `hero_${shortId}_${slotKey}`;
        sd.slotTemper[sk] = cap;
      });
    });
    if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();
    return cap * 10;
  }

  window.GemSystem = {
    SOCKET_TEMPER_MILESTONES,
    FALLBACK_GEMSTONES,
    FAMILY_PALETTES,
    getCatalog,
    findGem,
    getGemSvgDataUri,
    getGemIconCandidates,
    getFamilyGlyph,
    ensureSaveGemState,
    ensureHeroGemSockets,
    getHeroTotalTemperRanks,
    getHeroUnlockedSocketCount,
    getNextSocketMilestoneInfo,
    getBagGemQty,
    getTotalOwnedGemCount,
    isGemDiscovered,
    grantGem,
    socketGemOnHero,
    unsocketGemFromHero,
    getEffectiveCutCost,
    cutGem,
    getCuttableRecipes,
    getHeroGemStatProfile,
    rollEncounterGemDrop,
    debugGrantAllGems,
    debugTemperPartyToMaxSockets
  };
})();
