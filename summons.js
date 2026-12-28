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
    "lore_blurb": "A colossal obsidian-and-magma forge mastiff dragging two heavy dark-iron anvils by blazing chains, breaking loose from a crimson rift in a tidal wave of molten slag."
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
    "lore_blurb": "A bioluminescent siren-empress of the midnight trench whose sonar chord crushes foes while bathing allies in starlit rain."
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
    "lore_blurb": "Divine northern druid-goddess clad in carved bone-and-metal plate and a stag-skull war helm, riding a towering glacier-crystal stag crowned with polar auroras."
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
    "lore_blurb": "Prehistoric canyon-shelled tortoise carrying ruined monolith pillars on its carapace; triples gravity when it lands."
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
    "lore_blurb": "A three-winged blade-dancer woven from thousands of swirling, gold-inked wind talismans and razor-sharp scrolls."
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
    "lore_blurb": "Storm-scarred sky-lancer in magnetic bronze coil-plate who leaps into the stratosphere and dives down on an orbital thunderbolt."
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
    "lore_blurb": "Blindfolded porcelain-and-stained-glass cathedral maiden suspended inside a golden sanctuary bell and three astrolabe halos."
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
    "lore_blurb": "Dread pirate captain commanding a massive astral galleon\u2014his absurdly huge braided beard packed with smoking green fuses, glowing vials, and mini-skulls\u2014firing atomic broadsides."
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
    "lore_blurb": "Gothic porcelain-masked shadow-puppeteer hovering beneath an eclipse moon, severing silver threads with giant shadow-shears."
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
    "lore_blurb": "A brooding cosmic sell-sword with spiky prism-rainbow hair who claims he isn't interested, yet drops from a supernova rift wielding a galaxy-core monolith greatsword."
  }
];

  // Unique star constellation node coordinates (normalized 0..1) for Orin's Starchart tracing mini-game
  const CONSTELLATION_PATTERNS = {
    SUM_01_VULCAN:       [[0.20,0.72],[0.34,0.52],[0.52,0.46],[0.72,0.34],[0.80,0.62],[0.38,0.78]],
    SUM_02_PELAGIA:      [[0.50,0.18],[0.30,0.36],[0.70,0.36],[0.24,0.64],[0.76,0.64],[0.50,0.82]],
    SUM_03_SKADI:        [[0.22,0.26],[0.38,0.18],[0.52,0.34],[0.76,0.24],[0.64,0.54],[0.42,0.72],[0.26,0.82]],
    SUM_04_TERRAMAW:     [[0.20,0.56],[0.34,0.32],[0.64,0.30],[0.82,0.54],[0.68,0.76],[0.32,0.76],[0.50,0.52]],
    SUM_05_ZEPHYRA:      [[0.50,0.48],[0.22,0.22],[0.48,0.16],[0.78,0.24],[0.84,0.56],[0.64,0.82],[0.34,0.80],[0.16,0.54]],
    SUM_06_KAELEN:       [[0.66,0.14],[0.44,0.30],[0.60,0.38],[0.36,0.56],[0.54,0.62],[0.26,0.86],[0.48,0.76],[0.74,0.48]],
    SUM_07_AURELIA:      [[0.50,0.14],[0.34,0.30],[0.66,0.30],[0.22,0.54],[0.50,0.50],[0.78,0.54],[0.30,0.78],[0.70,0.78],[0.50,0.86]],
    SUM_08_BIGBEARD:     [[0.18,0.62],[0.32,0.76],[0.68,0.76],[0.84,0.58],[0.52,0.56],[0.52,0.20],[0.72,0.34],[0.34,0.36],[0.50,0.86]],
    SUM_09_NOCTURNE:     [[0.34,0.18],[0.66,0.18],[0.20,0.38],[0.80,0.38],[0.42,0.46],[0.58,0.46],[0.28,0.70],[0.72,0.70],[0.44,0.84],[0.56,0.84]],
    SUM_10_NEBULA_WRATH: [[0.78,0.16],[0.66,0.28],[0.54,0.40],[0.42,0.52],[0.30,0.64],[0.18,0.78],[0.34,0.44],[0.48,0.58],[0.62,0.20],[0.84,0.28],[0.24,0.86]]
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

  function getCatalog() {
    const csvRows = window.GameData && window.GameData.tables && window.GameData.tables.summons;
    if (Array.isArray(csvRows) && csvRows.length >= 10) return csvRows;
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
      `assets/summons/portraits/${sumLow}.jpg`,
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

  // ==================== ORIN'S STARCHART CONSTELLATION MINI-GAME ("ASTRAL TELESCOPE", v7.8.3) ====================
  // Real 3-Stage Skill & Memory Puzzle Mini-Game:
  // 1. OBSERVE: Orin flashes the numbered elemental path across the sky, then the numbers fade into unlabeled stars + 3-5 flickering Decoy Drift-Stars!
  // 2. FOCUS & TRACE: Only the next true star pulses slightly brighter; tapping it triggers an expanding Brass Astrolabe Timing Ring!
  //    - Tap inside the gold Sweet-Spot band -> PERFECT ALIGNMENT (+1★ Focus)
  //    - Tap outside -> Good Alignment (still connects!)
  //    - Tap a wrong star or decoy -> Rift Static! Lose 1 Lens Stability Heart (3 Hearts per attempt; 0 Ruby penalty to retry!)
  // 3. REWARD & REPLAY: Unseals the Summoning Stone on completion (+150/300/500 Ruby Astronomer's Bounty for 1★/2★/3★ Master Chart), and lets you Replay any unsealed constellation to chase 3★ Mastery!

  let _activeStarchartIdx = 0;

  // Background ambient twinkle starfield (deterministic so renders stay smooth)
  const AMBIENT_STARS = Array.from({ length: 28 }, (_, i) => ({
    x: ((i * 37 + 13) % 92) + 4,
    y: ((i * 53 + 19) % 88) + 6,
    r: (i % 3 === 0) ? 2.2 : 1.3,
    op: (0.22 + (i % 5) * 0.12).toFixed(2)
  }));

  // Decoy star offsets per constellation (filtered dynamically so decoys never overlap real stars!)
  function buildDecoyCoords(realCoords, count = 4, seed = 1) {
    const candidates = [
      [0.15, 0.20], [0.85, 0.18], [0.16, 0.84], [0.84, 0.82],
      [0.50, 0.12], [0.50, 0.88], [0.14, 0.50], [0.86, 0.48],
      [0.36, 0.24], [0.66, 0.26], [0.34, 0.68], [0.68, 0.68],
      [0.52, 0.36], [0.46, 0.64], [0.26, 0.42], [0.74, 0.42]
    ];
    const out = [];
    for (let i = 0; i < candidates.length && out.length < count; i++) {
      const pt = candidates[(i + seed * 3) % candidates.length];
      const tooClose = realCoords.some(rc => Math.hypot(rc[0] - pt[0], rc[1] - pt[1]) < 0.135)
        || out.some(oc => Math.hypot(oc[0] - pt[0], oc[1] - pt[1]) < 0.14);
      if (!tooClose) out.push(pt);
    }
    return out;
  }

  function getMaxBoardReached(sd) {
    if (!sd) return 1;
    if (Number(sd.clearCount || 0) > 0) return 5;
    const achMax = sd.achievements && sd.achievements.stats && Number(sd.achievements.stats.maxBoardReached || 1);
    return Math.max(1, Number(sd.boardIndex || 1), Number(achMax || 1));
  }

  function ensureStarchartRecords(sd) {
    if (!sd) return {};
    if (!sd.starchartMastery || typeof sd.starchartMastery !== "object") sd.starchartMastery = {};
    return sd.starchartMastery;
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
      } else if (kind === "perfect") {
        const base = scale[stepIdx % scale.length];
        playTone(base, 0, 0.26, 0.15, "triangle");
        playTone(base * 1.5, 0.045, 0.24, 0.11, "sine");
      } else if (kind === "miss") {
        playTone(185, 0, 0.20, 0.14, "sawtooth");
        playTone(138, 0.07, 0.22, 0.12, "sawtooth");
      } else {
        playTone(scale[stepIdx % scale.length], 0, 0.22, 0.13, "sine");
      }
    } catch (_) {}
  }

  let _scGame = {
    phase: "IDLE", // "IDLE" | "PREVIEW" | "PLAY" | "RING" | "FAIL" | "WIN"
    previewHighlightIdx: -1,
    litCount: 0,
    perfectCount: 0,
    hearts: 3,
    maxHearts: 3,
    hintsLeft: 2,
    hintRevealUntil: 0,
    decoys: [],
    wrongFlashKey: "",
    ringRadiusPct: 10, // animates 18 -> 96 and bounces
    ringDir: 1,
    ringRaf: null,
    previewTimers: [],
    lastResultStars: 0,
    lastRubyAward: 0
  };

  function clearStarchartTimers() {
    if (_scGame.ringRaf) {
      cancelAnimationFrame(_scGame.ringRaf);
      _scGame.ringRaf = null;
    }
    (_scGame.previewTimers || []).forEach(t => clearTimeout(t));
    _scGame.previewTimers = [];
  }

  function openStarchartModal(startSummonId = null) {
    const sd = getSave();
    if (!sd) return;
    ensureStarchartRecords(sd);
    const catalog = getCatalog();
    if (startSummonId) {
      const foundIdx = catalog.findIndex(s => s.summon_id === startSummonId || s.stone_id === startSummonId);
      if (foundIdx >= 0) _activeStarchartIdx = foundIdx;
    } else {
      const maxB = getMaxBoardReached(sd);
      const nextReady = catalog.findIndex(s => !isSummonUnlocked(s.summon_id, sd) && Number(s.board_gate || 1) <= maxB);
      if (nextReady >= 0) _activeStarchartIdx = nextReady;
    }

    clearStarchartTimers();
    _scGame.phase = "IDLE";
    _scGame.litCount = 0;

    let modal = document.getElementById("modal-orin-starchart");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "modal-orin-starchart";
      modal.className = "modal-backdrop";
      modal.style.cssText = "display:none;z-index:132;background:rgba(3,6,16,0.92);align-items:center;justify-content:center;padding:10px;backdrop-filter:blur(5px);";
      modal.innerHTML = `
        <style id="orin-starchart-styles">
          @keyframes scNextPulse {
            0%, 100% { transform: translate(-50%,-50%) scale(1); box-shadow: 0 0 10px rgba(254,240,138,0.55); }
            50% { transform: translate(-50%,-50%) scale(1.18); box-shadow: 0 0 20px rgba(254,240,138,0.95); }
          }
          @keyframes scDecoyFlicker {
            0%, 100% { opacity: 0.72; }
            45% { opacity: 0.34; }
            70% { opacity: 0.85; }
          }
          .sc-node-btn { position:absolute; transform:translate(-50%,-50%); border-radius:50%; padding:0; display:flex; align-items:center; justify-content:center; font-weight:900; transition:transform 0.12s ease, background 0.15s ease; -webkit-tap-highlight-color:transparent; }
          .sc-node-btn.is-next-beacon { animation: scNextPulse 1.5s ease-in-out infinite; }
          .sc-node-btn.is-decoy { animation: scDecoyFlicker 2.3s ease-in-out infinite; }
        </style>
        <div class="modal-card" style="max-width:445px;width:100%;max-height:91dvh;display:flex;flex-direction:column;border-color:#a855f7;box-shadow:0 0 34px rgba(168,85,247,0.42);">
          <div class="modal-header" style="background:linear-gradient(90deg,#0f172a,#2e1065,#0f172a);">
            <span id="starchart-modal-title">✨ ORIN'S ASTRAL STARCHART</span>
            <button type="button" id="btn-close-starchart" class="modal-close-btn">✕</button>
          </div>
          <div class="modal-body" id="starchart-modal-body" style="overflow-y:auto;gap:8px;padding:10px 12px 14px;"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.querySelector("#btn-close-starchart").onclick = () => {
        clearStarchartTimers();
        modal.style.display = "none";
      };
      modal.addEventListener("click", (ev) => {
        if (ev.target === modal) {
          clearStarchartTimers();
          modal.style.display = "none";
        }
      });
    }

    const startAlignmentRun = () => {
      clearStarchartTimers();
      const row = catalog[_activeStarchartIdx] || catalog[0];
      const reqBoard = Number(row.board_gate || 1);
      const coords = CONSTELLATION_PATTERNS[row.summon_id] || CONSTELLATION_PATTERNS.SUM_01_VULCAN;
      const decoyCnt = Math.min(5, 2 + reqBoard); // 3 decoys on B1 up to 5 decoys on B3-B5
      _scGame.phase = "PREVIEW";
      _scGame.previewHighlightIdx = -1;
      _scGame.litCount = 0;
      _scGame.perfectCount = 0;
      _scGame.hearts = 3;
      _scGame.maxHearts = 3;
      _scGame.hintsLeft = 2;
      _scGame.hintRevealUntil = 0;
      _scGame.wrongFlashKey = "";
      _scGame.decoys = buildDecoyCoords(coords, decoyCnt, _activeStarchartIdx + 1);
      renderChart();

      // Step-by-step Constellation Flash Sequence before hiding the numbers!
      const stepMs = Math.max(250, 410 - reqBoard * 22);
      coords.forEach((_, idx) => {
        const t = setTimeout(() => {
          _scGame.previewHighlightIdx = idx;
          playStarChime(idx, "note");
          renderChart();
        }, 220 + idx * stepMs);
        _scGame.previewTimers.push(t);
      });
      const finishPreviewT = setTimeout(() => {
        _scGame.phase = "PLAY";
        _scGame.previewHighlightIdx = -1;
        renderChart();
      }, 220 + coords.length * stepMs + 580);
      _scGame.previewTimers.push(finishPreviewT);
    };

    const startAstrolabeRingLoop = (row) => {
      clearStarchartTimers();
      _scGame.phase = "RING";
      _scGame.ringRadiusPct = 16;
      _scGame.ringDir = 1;
      const reqBoard = Number(row.board_gate || 1);
      const speedPerSec = 88 + reqBoard * 13; // faster astrolabe pulse on higher boards!
      let lastTs = performance.now();
      renderChart();

      const stepRing = (now) => {
        if (_scGame.phase !== "RING") return;
        const dt = Math.min(0.06, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;
        _scGame.ringRadiusPct += _scGame.ringDir * speedPerSec * dt;
        if (_scGame.ringRadiusPct >= 96) {
          _scGame.ringRadiusPct = 96;
          _scGame.ringDir = -1;
        } else if (_scGame.ringRadiusPct <= 16) {
          _scGame.ringRadiusPct = 16;
          _scGame.ringDir = 1;
        }
        const liveRing = modal.querySelector("#sc-live-astrolabe-ring");
        const liveReadout = modal.querySelector("#sc-ring-zone-readout");
        const inSweet = _scGame.ringRadiusPct >= 62 && _scGame.ringRadiusPct <= 84;
        if (liveRing) {
          const px = Math.round((_scGame.ringRadiusPct / 100) * 108);
          liveRing.style.width = `${px}px`;
          liveRing.style.height = `${px}px`;
          liveRing.style.borderColor = inSweet ? "#4ade80" : "#fde047";
          liveRing.style.boxShadow = inSweet ? "0 0 18px #4ade80" : "0 0 10px rgba(253,224,71,0.6)";
        }
        if (liveReadout) {
          liveReadout.textContent = inSweet ? "✦ SWEET SPOT — LOCK NOW! ✦" : "Wait for Gold Ring...";
          liveReadout.style.color = inSweet ? "#4ade80" : "#fde047";
        }
        _scGame.ringRaf = requestAnimationFrame(stepRing);
      };
      _scGame.ringRaf = requestAnimationFrame(stepRing);
    };

    const lockAstrolabeRing = () => {
      if (_scGame.phase !== "RING") return;
      clearStarchartTimers();
      const row = catalog[_activeStarchartIdx] || catalog[0];
      const coords = CONSTELLATION_PATTERNS[row.summon_id] || CONSTELLATION_PATTERNS.SUM_01_VULCAN;
      const nodeTotal = coords.length;
      const inSweet = _scGame.ringRadiusPct >= 60 && _scGame.ringRadiusPct <= 86;

      if (inSweet) {
        _scGame.perfectCount++;
        playStarChime(_scGame.litCount, "perfect");
      } else {
        playStarChime(_scGame.litCount, "note");
      }

      _scGame.litCount++;
      if (_scGame.litCount >= nodeTotal) {
        // Compute 1★ - 3★ Mastery Rating!
        const perfRatio = _scGame.perfectCount / Math.max(1, nodeTotal);
        const starsEarned = (_scGame.hearts >= 3 && perfRatio >= 0.65) ? 3 : ((_scGame.hearts >= 2 && perfRatio >= 0.35) ? 2 : 1);
        const records = ensureStarchartRecords(sd);
        const prevBest = Number(records[row.summon_id] || 0);
        const wasUnlocked = isSummonUnlocked(row.summon_id, sd);

        // Award Ruby Astronomer's Bounty for new star milestones!
        const tierBounty = [0, 150, 300, 500];
        const rubyDiff = Math.max(0, (tierBounty[starsEarned] || 0) - (tierBounty[prevBest] || 0));
        if (rubyDiff > 0) {
          sd.rubies = Math.min(9999999, Number(sd.rubies || 0) + rubyDiff);
        }
        records[row.summon_id] = Math.max(prevBest, starsEarned);

        playStarChime(nodeTotal, "complete");
        unlockSummon(row.summon_id, sd);
        const eqRes = !wasUnlocked ? autoEquipStoneIfSlotOpen(row.stone_id, null, sd) : null;
        if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
        if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
        if (typeof window.updateBoardHud === "function") window.updateBoardHud();

        _scGame.lastResultStars = starsEarned;
        _scGame.lastRubyAward = rubyDiff;
        _scGame.phase = "WIN";

        const eqMsg = eqRes && eqRes.equipped ? ` • Equipped on ${eqRes.heroName}!` : "";
        const rbMsg = rubyDiff > 0 ? ` • +◆ ${rubyDiff} Rubies!` : "";
        if (typeof window.showToast === "function") {
          window.showToast(`🌟 ${"★".repeat(starsEarned)} ${row.summon_name} Aligned${rbMsg}${eqMsg}`);
        }
      } else {
        _scGame.phase = "PLAY";
      }
      renderChart();
    };

    const handleWrongStarTap = (flashKey, msg) => {
      playStarChime(0, "miss");
      _scGame.hearts = Math.max(0, _scGame.hearts - 1);
      _scGame.wrongFlashKey = flashKey;
      if (_scGame.hearts <= 0) {
        clearStarchartTimers();
        _scGame.phase = "FAIL";
        if (typeof window.showToast === "function") {
          window.showToast("🔭 Lens destabilized by Rift static! Tap Re-Focus to try again.");
        }
        renderChart();
        return;
      }
      if (typeof window.showToast === "function") window.showToast(msg);
      renderChart();
      const t = setTimeout(() => {
        _scGame.wrongFlashKey = "";
        if (_scGame.phase === "PLAY") renderChart();
      }, 460);
      _scGame.previewTimers.push(t);
    };

    const renderChart = () => {
      const row = catalog[_activeStarchartIdx] || catalog[0];
      const maxB = getMaxBoardReached(sd);
      const reqBoard = Number(row.board_gate || 1);
      const unlocked = isSummonUnlocked(row.summon_id, sd);
      const boardReached = maxB >= reqBoard;
      const totalUnlocked = catalog.filter(s => isSummonUnlocked(s.summon_id, sd)).length;
      const elemClr = ELEMENT_COLORS[row.element] || "#fde047";
      const coords = CONSTELLATION_PATTERNS[row.summon_id] || CONSTELLATION_PATTERNS.SUM_01_VULCAN;
      const nodeTotal = coords.length;
      const records = ensureStarchartRecords(sd);
      const bestStars = Number(records[row.summon_id] || (unlocked ? 1 : 0));

      const inActiveGame = _scGame.phase === "PREVIEW" || _scGame.phase === "PLAY" || _scGame.phase === "RING";
      const showCompletedView = (unlocked && _scGame.phase === "IDLE") || _scGame.phase === "WIN";
      const litCount = showCompletedView
        ? nodeTotal
        : (_scGame.phase === "PREVIEW" ? (_scGame.previewHighlightIdx + 1) : _scGame.litCount);
      const hintActive = Date.now() < _scGame.hintRevealUntil;

      const titleEl = modal.querySelector("#starchart-modal-title");
      if (titleEl) titleEl.textContent = `✨ ORIN'S STARCHART (${totalUnlocked}/${catalog.length} UNSEALED)`;

      const body = modal.querySelector("#starchart-modal-body");
      if (!body) return;

      // Ambient background starfield + constellation lines SVG
      const ambientSvg = AMBIENT_STARS.map(s =>
        `<circle cx="${s.x}%" cy="${s.y}%" r="${s.r}" fill="#e2e8f0" opacity="${s.op}" />`
      ).join("");

      const linesSvg = coords.map((pt, idx) => {
        if (idx === 0) return "";
        const prev = coords[idx - 1];
        const isSegLit = idx < litCount;
        const showGhost = _scGame.phase === "PREVIEW" || showCompletedView || hintActive;
        if (!isSegLit && !showGhost) return "";
        return `<line x1="${(prev[0]*100).toFixed(1)}%" y1="${(prev[1]*100).toFixed(1)}%" x2="${(pt[0]*100).toFixed(1)}%" y2="${(pt[1]*100).toFixed(1)}%" stroke="${isSegLit ? elemClr : "rgba(253,224,71,0.30)"}" stroke-width="${isSegLit ? "2.8" : "1.4"}" stroke-dasharray="${isSegLit ? "none" : "4 4"}" />`;
      }).join("");

      const stoneCands = getStoneIconCandidates(row);
      const portCands = getPortraitCandidates(row);
      const wearer = findStoneWearer(row.stone_id, sd);
      const heartsStr = "❤️".repeat(_scGame.hearts) + "🖤".repeat(Math.max(0, _scGame.maxHearts - _scGame.hearts));
      const masteryBadge = bestStars > 0 ? `${"★".repeat(bestStars)}${"☆".repeat(3 - bestStars)}` : "☆☆☆";

      // Active Astrolabe Timing Ring Overlay (shown when player taps the next star!)
      let ringOverlayHtml = "";
      if (_scGame.phase === "RING") {
        const targetPt = coords[_scGame.litCount] || [0.5, 0.5];
        const initPx = Math.round((_scGame.ringRadiusPct / 100) * 108);
        ringOverlayHtml = `
          <div id="sc-ring-tap-zone" style="position:absolute;inset:0;z-index:12;background:rgba(2,6,23,0.48);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:10px;">
            <div style="position:absolute;left:${(targetPt[0]*100).toFixed(1)}%;top:${(targetPt[1]*100).toFixed(1)}%;transform:translate(-50%,-50%);width:108px;height:108px;pointer-events:none;display:flex;align-items:center;justify-content:center;">
              <!-- Outer & Inner Gold Sweet-Spot Band (62%..84% of 108px = 67px..91px) -->
              <div style="position:absolute;width:90px;height:90px;border-radius:50%;border:2px dashed rgba(253,224,71,0.85);background:rgba(250,204,21,0.08);box-shadow:inset 0 0 12px rgba(253,224,71,0.28);"></div>
              <div style="position:absolute;width:66px;height:66px;border-radius:50%;border:1.5px dashed rgba(253,224,71,0.65);"></div>
              <!-- Expanding/Contracting Live Brass Ring -->
              <div id="sc-live-astrolabe-ring" style="position:absolute;width:${initPx}px;height:${initPx}px;border-radius:50%;border:3px solid #fde047;box-shadow:0 0 12px rgba(253,224,71,0.7);"></div>
              <!-- Center Star Core -->
              <div style="width:22px;height:22px;border-radius:50%;background:${elemClr};border:2px solid #fff;box-shadow:0 0 14px ${elemClr};display:flex;align-items:center;justify-content:center;font-size:0.62rem;font-weight:900;color:#090d16;">${_scGame.litCount + 1}</div>
            </div>
            <div style="background:rgba(9,13,22,0.92);border:1.5px solid #fde047;border-radius:999px;padding:5px 14px;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,0.85);">
              <div id="sc-ring-zone-readout" style="font-size:0.68rem;font-weight:900;color:#fde047;letter-spacing:0.5px;">TAP ANYWHERE IN SKY TO LOCK RING!</div>
            </div>
          </div>
        `;
      }

      // Status header bar above telescope sky
      let statusRightHtml = "";
      if (inActiveGame) {
        statusRightHtml = `<span>${heartsStr} • Focus: ${_scGame.perfectCount}/${nodeTotal}✦</span>`;
      } else if (unlocked) {
        statusRightHtml = `<span style="color:#fde047;">Mastery: ${masteryBadge}</span>`;
      } else {
        statusRightHtml = `<span>${boardReached ? `${nodeTotal} Stars + Decoys` : `🔒 Reach Board ${reqBoard}`}</span>`;
      }

      body.innerHTML = `
        <div style="display:flex;gap:4px;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch;">
          ${catalog.map((s, idx) => {
            const sUnl = isSummonUnlocked(s.summon_id, sd);
            const sStars = Number(records[s.summon_id] || (sUnl ? 1 : 0));
            const sReady = !sUnl && maxB >= Number(s.board_gate || 1);
            const isCur = idx === _activeStarchartIdx;
            const c = ELEMENT_COLORS[s.element] || "#fde047";
            const prefix = sUnl ? (sStars >= 3 ? "★★★" : "★") : (sReady ? "✦" : "🔒");
            return `<button type="button" class="hud-chip-btn" data-sc-pick="${idx}" style="flex-shrink:0;padding:4px 8px;font-size:0.61rem;border-color:${isCur ? "#fde047" : (sUnl ? "#4ade80" : (sReady ? c : "#334155"))};background:${isCur ? "rgba(120,53,15,0.78)" : "rgba(15,23,42,0.9)"};color:${sUnl ? "#bbf7d0" : (sReady ? "#fef08a" : "#94a3b8")};">${prefix} ${idx + 1}. ${s.element}</button>`;
          }).join("")}
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.69rem;font-weight:800;color:#cbd5e1;">
          <span style="color:${elemClr};">${row.element.toUpperCase()} • BOARD ${reqBoard}+</span>
          ${statusRightHtml}
        </div>

        <div id="starchart-sky-box" style="position:relative;width:100%;height:248px;border-radius:12px;overflow:hidden;border:1.5px solid ${showCompletedView ? "#fde047" : elemClr};background:radial-gradient(circle at 50% 45%,#1e1b4b 0%,#090d16 70%,#020617 100%);box-shadow:inset 0 0 32px rgba(0,0,0,0.9);">
          <!-- Brass Telescope Reticle Crosshairs -->
          <div style="position:absolute;inset:8px;border-radius:50%;border:1px dashed rgba(253,224,71,0.14);pointer-events:none;"></div>
          ${showCompletedView ? `<img src="${portCands[0] || ""}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0.34;pointer-events:none;filter:drop-shadow(0 0 16px ${elemClr});" onerror="this.style.display='none';" />` : ""}
          <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">${ambientSvg}${linesSvg}</svg>

          <!-- Real Constellation Stars -->
          ${coords.map((pt, idx) => {
            const isLit = idx < litCount;
            const isNext = (_scGame.phase === "PLAY") && idx === _scGame.litCount;
            const showNumber = showCompletedView || isLit || _scGame.phase === "PREVIEW" || hintActive || _scGame.phase === "IDLE";
            const isWrongFlash = _scGame.wrongFlashKey === `real_${idx}`;
            const size = isNext ? 30 : (isLit ? 26 : 23);
            const borderClr = isWrongFlash ? "#ef4444" : (isLit ? "#ffffff" : (isNext ? "#fef08a" : "rgba(148,163,184,0.55)"));
            const bgClr = isWrongFlash ? "rgba(239,68,68,0.8)" : (isLit ? elemClr : (isNext ? "rgba(250,204,21,0.26)" : "rgba(15,23,42,0.86)"));
            return `
              <button type="button" class="sc-node-btn ${isNext ? "is-next-beacon" : ""}" data-star-node="${idx}" style="left:${(pt[0]*100).toFixed(1)}%;top:${(pt[1]*100).toFixed(1)}%;width:${size}px;height:${size}px;border:2px solid ${borderClr};background:${bgClr};color:${isLit ? "#090d16" : "#f8fafc"};font-size:0.62rem;cursor:${_scGame.phase === "PLAY" ? "pointer" : "default"};box-shadow:${isLit ? `0 0 14px ${elemClr}` : "none"};z-index:4;">
                ${showNumber ? (idx + 1) : "✦"}
              </button>
            `;
          }).join("")}

          <!-- Flickering Decoy Drift-Stars (active during PLAY / PREVIEW!) -->
          ${inActiveGame ? _scGame.decoys.map((pt, dIdx) => {
            const isWrongFlash = _scGame.wrongFlashKey === `decoy_${dIdx}`;
            return `
              <button type="button" class="sc-node-btn is-decoy" data-decoy-node="${dIdx}" style="left:${(pt[0]*100).toFixed(1)}%;top:${(pt[1]*100).toFixed(1)}%;width:21px;height:21px;border:1.5px dashed ${isWrongFlash ? "#ef4444" : "rgba(248,113,113,0.52)"};background:${isWrongFlash ? "rgba(239,68,68,0.85)" : "rgba(30,27,75,0.78)"};color:#cbd5e1;font-size:0.56rem;cursor:${_scGame.phase === "PLAY" ? "pointer" : "default"};z-index:3;">
                ${hintActive ? "✕" : "✧"}
              </button>
            `;
          }).join("") : ""}

          ${_scGame.phase === "PREVIEW" ? `
            <div style="position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:8;background:rgba(9,13,22,0.9);border:1px solid #fde047;border-radius:999px;padding:4px 12px;font-size:0.64rem;font-weight:900;color:#fde047;white-space:nowrap;">
              🔭 MEMORIZE THE STAR ORDER (${Math.max(1, _scGame.previewHighlightIdx + 1)}/${nodeTotal})...
            </div>
          ` : ""}

          ${_scGame.phase === "FAIL" ? `
            <div style="position:absolute;inset:0;z-index:11;background:rgba(9,13,22,0.84);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:16px;text-align:center;">
              <div style="font-size:0.92rem;font-weight:900;color:#f87171;">🔭 TELESCOPE OUT OF FOCUS!</div>
              <div style="font-size:0.70rem;color:#cbd5e1;max-width:290px;">Rift static scrambled the lens. Avoid the flickering Decoy Stars and follow Orin's pulsing beacon!</div>
              <button type="button" id="btn-sc-start-game" class="title-btn gold" style="min-height:38px;padding:6px 18px;font-size:0.76rem;">🔄 RE-FOCUS TELESCOPE</button>
            </div>
          ` : ""}

          ${ringOverlayHtml}
        </div>

        <!-- Gameplay Control Strip (Start / Peek Hint / Mastery Results) -->
        ${(() => {
          if (_scGame.phase === "PLAY" || _scGame.phase === "RING") {
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:rgba(15,23,42,0.9);border:1px solid #475569;border-radius:9px;padding:6px 9px;">
                <span style="font-size:0.64rem;color:#e2e8f0;font-weight:700;">Aligned: <strong style="color:${elemClr};">${_scGame.litCount}/${nodeTotal}</strong> • Tap pulsing star &amp; lock gold ring!</span>
                <button type="button" id="btn-sc-hint" class="hud-chip-btn" style="white-space:nowrap;font-size:0.60rem;padding:4px 8px;" ${_scGame.hintsLeft <= 0 || _scGame.phase === "RING" ? "disabled" : ""}>🔭 PEEK (${_scGame.hintsLeft})</button>
              </div>
            `;
          }
          if (!unlocked && boardReached && _scGame.phase === "IDLE") {
            return `
              <button type="button" id="btn-sc-start-game" class="title-btn gold" style="min-height:42px;font-size:0.80rem;">
                🔭 ALIGN CONSTELLATION (MEMORY + TIMING RING)
              </button>
            `;
          }
          if (_scGame.phase === "WIN") {
            return `
              <div style="background:rgba(20,83,45,0.45);border:1.5px solid #4ade80;border-radius:10px;padding:7px 10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div style="font-size:0.68rem;color:#ecfdf5;font-weight:800;">
                  🌟 Alignment Complete: <span style="color:#fde047;">${"★".repeat(_scGame.lastResultStars)}${"☆".repeat(3 - _scGame.lastResultStars)}</span> (${_scGame.perfectCount}/${nodeTotal} Perfect)${_scGame.lastRubyAward > 0 ? ` • <span style="color:#fde047;">+◆ ${_scGame.lastRubyAward}</span>` : ""}
                </div>
                ${bestStars < 3 ? `<button type="button" id="btn-sc-start-game" class="hud-chip-btn" style="font-size:0.60rem;white-space:nowrap;">↻ TRY FOR 3★</button>` : ""}
              </div>
            `;
          }
          return "";
        })()}

        <div style="background:rgba(15,23,42,0.88);border:1px solid #334155;border-radius:10px;padding:9px 10px;display:flex;gap:10px;align-items:center;">
          <img src="${stoneCands[0] || ""}" alt="${row.stone_name}" style="width:52px;height:52px;border-radius:10px;object-fit:contain;background:#020617;border:1.5px solid ${unlocked ? "#fde047" : "#475569"};padding:3px;flex-shrink:0;${unlocked ? "" : "filter:brightness(0.12);"}" onerror="this.style.display='none';" />
          <div style="min-width:0;flex:1;">
            <div style="font-size:0.84rem;font-weight:900;color:#fde047;">${unlocked ? row.summon_name : (boardReached ? `Constellation of ${row.stone_name}` : "??? — Sealed Constellation")}</div>
            <div style="font-size:0.67rem;color:#7dd3fc;font-weight:800;margin-top:1px;">${unlocked ? `Stone: ${row.stone_name} • ${row.call_name} (${row.mp_cost} MP)` : (boardReached ? `Memorize ${nodeTotal} stars, avoid decoys & hit the gold ring! (Up to ◆ 500 Bonus)` : `Reach Board ${reqBoard} to align these stars in Orin's telescope.`)}</div>
            ${unlocked ? `<div style="font-size:0.64rem;color:#cbd5e1;margin-top:2px;">Passive: ${row.passive_summary}</div>` : ""}
          </div>
        </div>

        ${unlocked && !inActiveGame ? `
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" id="btn-sc-preview-cutin" class="hud-chip-btn" style="flex:1;border-color:#c084fc;color:#f3e8ff;padding:8px;font-size:0.66rem;">▶ CUT-IN</button>
            <button type="button" id="btn-sc-replay-challenge" class="hud-chip-btn" style="flex:1;border-color:#38bdf8;color:#e0f2fe;padding:8px;font-size:0.66rem;">🔭 ${bestStars < 3 ? `REPLAY (${bestStars}/3★)` : "REPLAY 3★"}</button>
            <button type="button" id="btn-sc-quick-equip" class="title-btn gold" style="flex:1.25;min-height:36px;padding:6px 10px;font-size:0.72rem;">
              ${wearer && wearer.hero ? `✓ ON ${wearer.hero.name.toUpperCase()}` : "⚡ EQUIP STONE"}
            </button>
          </div>
        ` : ""}
      `;

      body.querySelectorAll("[data-sc-pick]").forEach(b => {
        b.onclick = () => {
          clearStarchartTimers();
          _activeStarchartIdx = Number(b.dataset.scPick || 0);
          _scGame.phase = "IDLE";
          _scGame.litCount = 0;
          renderChart();
        };
      });

      const startBtn = body.querySelector("#btn-sc-start-game");
      if (startBtn) startBtn.onclick = () => startAlignmentRun();

      const replayBtn = body.querySelector("#btn-sc-replay-challenge");
      if (replayBtn) replayBtn.onclick = () => startAlignmentRun();

      const hintBtn = body.querySelector("#btn-sc-hint");
      if (hintBtn) {
        hintBtn.onclick = () => {
          if (_scGame.phase !== "PLAY" || _scGame.hintsLeft <= 0) return;
          _scGame.hintsLeft--;
          _scGame.hintRevealUntil = Date.now() + 1700;
          renderChart();
          const t = setTimeout(() => {
            if (_scGame.phase === "PLAY") renderChart();
          }, 1750);
          _scGame.previewTimers.push(t);
        };
      }

      const ringTapZone = body.querySelector("#sc-ring-tap-zone");
      if (ringTapZone) {
        ringTapZone.onpointerdown = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          lockAstrolabeRing();
        };
      }

      body.querySelectorAll("[data-star-node]").forEach(b => {
        b.onclick = () => {
          if (!boardReached) {
            if (typeof window.showToast === "function") window.showToast(`🔒 Reach Board ${reqBoard} first to align this constellation!`);
            return;
          }
          if (_scGame.phase === "IDLE" && !unlocked) {
            startAlignmentRun();
            return;
          }
          if (_scGame.phase !== "PLAY") return;
          const idx = Number(b.dataset.starNode);
          if (idx < _scGame.litCount) return; // already aligned
          if (idx === _scGame.litCount) {
            startAstrolabeRingLoop(row);
          } else {
            handleWrongStarTap(`real_${idx}`, `⚡ Out of sequence! Aim for Star #${_scGame.litCount + 1} (-1 ❤️)`);
          }
        };
      });

      body.querySelectorAll("[data-decoy-node]").forEach(b => {
        b.onclick = () => {
          if (_scGame.phase !== "PLAY") return;
          const dIdx = Number(b.dataset.decoyNode);
          handleWrongStarTap(`decoy_${dIdx}`, "☄️ Decoy Drift-Star! Rift static shook the lens (-1 ❤️)");
        };
      });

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
    // Auto-equip first 4 open heroes if they don't have a stone yet
    cat.forEach(row => autoEquipStoneIfSlotOpen(row.stone_id, null, sd));
    if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();
    return cat.length;
  }

  window.SummonSystem = {
    FALLBACK_SUMMONS,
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
    debugUnlockAllSummons
  };
})();
