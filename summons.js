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

  // ==================== ORIN'S STARCHART CONSTELLATION MINI-GAME ====================
  let _activeStarchartIdx = 0;
  let _tappedNodeCount = 0;

  function getMaxBoardReached(sd) {
    if (!sd) return 1;
    if (Number(sd.clearCount || 0) > 0) return 5;
    const achMax = sd.achievements && sd.achievements.stats && Number(sd.achievements.stats.maxBoardReached || 1);
    return Math.max(1, Number(sd.boardIndex || 1), Number(achMax || 1));
  }

  function playStarChime(stepIdx, isComplete = false) {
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
      const playTone = (freq, delay, dur, gainVal) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = isComplete ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + delay);
        g.gain.setValueAtTime(0.001, now + delay);
        g.gain.linearRampToValueAtTime(gainVal * sfxMult, now + delay + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0008, now + delay + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      };
      if (isComplete) {
        [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((f, i) => playTone(f, i * 0.065, 0.55, 0.16));
      } else {
        playTone(scale[stepIdx % scale.length], 0, 0.24, 0.14);
      }
    } catch (_) {}
  }

  function openStarchartModal(startSummonId = null) {
    const sd = getSave();
    if (!sd) return;
    const catalog = getCatalog();
    if (startSummonId) {
      const foundIdx = catalog.findIndex(s => s.summon_id === startSummonId || s.stone_id === startSummonId);
      if (foundIdx >= 0) _activeStarchartIdx = foundIdx;
    } else {
      const maxB = getMaxBoardReached(sd);
      const nextReady = catalog.findIndex(s => !isSummonUnlocked(s.summon_id, sd) && Number(s.board_gate || 1) <= maxB);
      if (nextReady >= 0) _activeStarchartIdx = nextReady;
    }
    _tappedNodeCount = 0;

    let modal = document.getElementById("modal-orin-starchart");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "modal-orin-starchart";
      modal.className = "modal-backdrop";
      modal.style.cssText = "display:none;z-index:132;background:rgba(3,6,16,0.90);align-items:center;justify-content:center;padding:10px;backdrop-filter:blur(5px);";
      modal.innerHTML = `
        <div class="modal-card" style="max-width:440px;width:100%;max-height:90dvh;display:flex;flex-direction:column;border-color:#a855f7;box-shadow:0 0 32px rgba(168,85,247,0.38);">
          <div class="modal-header" style="background:linear-gradient(90deg,#0f172a,#2e1065,#0f172a);">
            <span id="starchart-modal-title">✨ ORIN'S ASTRAL STARCHART</span>
            <button type="button" id="btn-close-starchart" class="modal-close-btn">✕</button>
          </div>
          <div class="modal-body" id="starchart-modal-body" style="overflow-y:auto;gap:8px;padding:10px 12px 14px;"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.querySelector("#btn-close-starchart").onclick = () => { modal.style.display = "none"; };
      modal.addEventListener("click", (ev) => { if (ev.target === modal) modal.style.display = "none"; });
    }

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
      const litCount = unlocked ? nodeTotal : _tappedNodeCount;

      const titleEl = modal.querySelector("#starchart-modal-title");
      if (titleEl) titleEl.textContent = `✨ ORIN'S STARCHART (${totalUnlocked}/${catalog.length} UNSEALED)`;

      const body = modal.querySelector("#starchart-modal-body");
      if (!body) return;

      // Build SVG constellation lines
      const linesSvg = coords.map((pt, idx) => {
        if (idx === 0) return "";
        const prev = coords[idx - 1];
        const isLit = idx < litCount;
        return `<line x1="${(prev[0]*100).toFixed(1)}%" y1="${(prev[1]*100).toFixed(1)}%" x2="${(pt[0]*100).toFixed(1)}%" y2="${(pt[1]*100).toFixed(1)}%" stroke="${isLit ? elemClr : "rgba(148,163,184,0.24)"}" stroke-width="${isLit ? "2.8" : "1.4"}" stroke-dasharray="${isLit ? "none" : "4 4"}" />`;
      }).join("");

      const stoneCands = getStoneIconCandidates(row);
      const portCands = getPortraitCandidates(row);
      const wearer = findStoneWearer(row.stone_id, sd);

      body.innerHTML = `
        <div style="display:flex;gap:4px;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch;">
          ${catalog.map((s, idx) => {
            const sUnl = isSummonUnlocked(s.summon_id, sd);
            const sReady = !sUnl && maxB >= Number(s.board_gate || 1);
            const isCur = idx === _activeStarchartIdx;
            const c = ELEMENT_COLORS[s.element] || "#fde047";
            return `<button type="button" class="hud-chip-btn" data-sc-pick="${idx}" style="flex-shrink:0;padding:4px 8px;font-size:0.62rem;border-color:${isCur ? "#fde047" : (sUnl ? "#4ade80" : (sReady ? c : "#334155"))};background:${isCur ? "rgba(120,53,15,0.75)" : "rgba(15,23,42,0.9)"};color:${sUnl ? "#bbf7d0" : (sReady ? "#fef08a" : "#94a3b8")};">${sUnl ? "★" : (sReady ? "✦" : "🔒")} ${idx + 1}. ${s.element}</button>`;
          }).join("")}
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.70rem;font-weight:800;color:#cbd5e1;">
          <span style="color:${elemClr};">${row.element.toUpperCase()} CONSTELLATION • BOARD ${reqBoard}+</span>
          <span>${unlocked ? "✅ UNSEALED" : (boardReached ? `Trace Stars: ${litCount}/${nodeTotal}` : `🔒 Reach Board ${reqBoard}`)}</span>
        </div>

        <div id="starchart-sky-box" style="position:relative;width:100%;height:236px;border-radius:12px;overflow:hidden;border:1.5px solid ${unlocked ? "#fde047" : elemClr};background:radial-gradient(circle at 50% 45%,#1e1b4b 0%,#090d16 70%,#020617 100%);box-shadow:inset 0 0 28px rgba(0,0,0,0.85);">
          ${unlocked ? `<img src="${portCands[0] || ""}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0.32;pointer-events:none;filter:drop-shadow(0 0 16px ${elemClr});" onerror="this.style.display='none';" />` : ""}
          <svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">${linesSvg}</svg>
          ${coords.map((pt, idx) => {
            const isLit = idx < litCount;
            const isNext = !unlocked && boardReached && idx === litCount;
            const size = isNext ? 34 : (isLit ? 26 : 22);
            return `
              <button type="button" data-star-node="${idx}" style="position:absolute;left:${(pt[0]*100).toFixed(1)}%;top:${(pt[1]*100).toFixed(1)}%;transform:translate(-50%,-50%);width:${size}px;height:${size}px;border-radius:50%;border:2px solid ${isLit ? "#fff" : (isNext ? "#fde047" : "rgba(148,163,184,0.45)")};background:${isLit ? elemClr : (isNext ? "rgba(250,204,21,0.28)" : "rgba(15,23,42,0.82)")};color:${isLit ? "#090d16" : "#f8fafc"};font-size:0.64rem;font-weight:900;cursor:${isNext ? "pointer" : "default"};box-shadow:${isLit ? `0 0 14px ${elemClr}` : (isNext ? "0 0 16px #fde047" : "none")};display:flex;align-items:center;justify-content:center;padding:0;transition:transform 0.14s ease;">
                ${idx + 1}
              </button>
            `;
          }).join("")}
        </div>

        <div style="background:rgba(15,23,42,0.88);border:1px solid #334155;border-radius:10px;padding:9px 10px;display:flex;gap:10px;align-items:center;">
          <img src="${stoneCands[0] || ""}" alt="${row.stone_name}" style="width:52px;height:52px;border-radius:10px;object-fit:contain;background:#020617;border:1.5px solid ${unlocked ? "#fde047" : "#475569"};padding:3px;flex-shrink:0;${unlocked ? "" : "filter:brightness(0.12);"}" onerror="this.style.display='none';" />
          <div style="min-width:0;flex:1;">
            <div style="font-size:0.84rem;font-weight:900;color:#fde047;">${unlocked ? row.summon_name : (boardReached ? `Constellation of ${row.stone_name}` : "??? — Sealed Constellation")}</div>
            <div style="font-size:0.68rem;color:#7dd3fc;font-weight:800;margin-top:1px;">${unlocked ? `Stone: ${row.stone_name} • ${row.call_name} (${row.mp_cost} MP)` : (boardReached ? "Tap the glowing numbered stars in order (1 → " + nodeTotal + ") to unseal!" : `Reach Board ${reqBoard} to align these stars in Orin's telescope.`)}</div>
            ${unlocked ? `<div style="font-size:0.65rem;color:#cbd5e1;margin-top:2px;">Passive: ${row.passive_summary}</div>` : ""}
          </div>
        </div>

        ${unlocked ? `
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" id="btn-sc-preview-cutin" class="hud-chip-btn" style="flex:1;border-color:#c084fc;color:#f3e8ff;padding:8px;">▶ PREVIEW CUT-IN</button>
            <button type="button" id="btn-sc-quick-equip" class="title-btn gold" style="flex:1.3;min-height:36px;padding:6px 10px;font-size:0.74rem;">
              ${wearer && wearer.hero ? `✓ ON ${wearer.hero.name.toUpperCase()}` : "⚡ EQUIP STONE"}
            </button>
          </div>
        ` : ""}
      `;

      body.querySelectorAll("[data-sc-pick]").forEach(b => {
        b.onclick = () => {
          _activeStarchartIdx = Number(b.dataset.scPick || 0);
          _tappedNodeCount = 0;
          renderChart();
        };
      });

      body.querySelectorAll("[data-star-node]").forEach(b => {
        b.onclick = () => {
          if (unlocked) return;
          if (!boardReached) {
            if (typeof window.showToast === "function") window.showToast(`🔒 Reach Board ${reqBoard} first to align this constellation!`);
            return;
          }
          const idx = Number(b.dataset.starNode);
          if (idx === _tappedNodeCount) {
            _tappedNodeCount++;
            if (_tappedNodeCount >= nodeTotal) {
              playStarChime(idx, true);
              unlockSummon(row.summon_id, sd);
              const eqRes = autoEquipStoneIfSlotOpen(row.stone_id, null, sd);
              if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
              if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
              if (typeof window.updateBoardHud === "function") window.updateBoardHud();
              const eqMsg = eqRes && eqRes.equipped ? ` (Auto-equipped on ${eqRes.heroName}!)` : " (Ready in Armory & Bag!)";
              if (typeof window.showToast === "function") {
                window.showToast(`🌟 Unsealed ${row.summon_name} — ${row.stone_name}${eqMsg}`);
              }
            } else {
              playStarChime(idx, false);
            }
            renderChart();
          } else if (idx > _tappedNodeCount) {
            _tappedNodeCount = 0;
            if (typeof window.showToast === "function") window.showToast(`✨ Trace the stars in order (tap Star #1)!`);
            renderChart();
          }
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
