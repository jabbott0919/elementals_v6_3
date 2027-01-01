// main.js — Elementals v7.2.0 Core State, 16-CSV Loader, Persistent Save/Armory System, Hero Stances, Achievements & BoardEngine Loop

const SAVE_KEY = "elementals_v6_save";

// Set to false before publishing to hide all debug buttons & menu in one go
window.ENABLE_DEBUG_MENU = true;

const GAME_STATE = {
 TITLE: "TITLE",
 BOARD: "BOARD",
 COMBAT: "COMBAT",
 SHOP: "SHOP",
 EVENT: "EVENT",
 REST: "REST",
 LOOT: "LOOT"
};

let currentState = GAME_STATE.TITLE;
window.GAME_STATE = GAME_STATE;
window.currentState = currentState;

const PORTRAIT_MAP = {
 mal: "assets/heroes/portraits/portrait_mal.png",
 gen: "assets/heroes/portraits/portrait_gen.png",
 beefstew: "assets/heroes/portraits/portrait_beefstew.png",
 lambchop: "assets/heroes/portraits/portrait_lambchop.png"
};

window.getHeroPortraitPath = function (heroId) {
 const key = String(heroId || "").toLowerCase().replace(/^hero_/, "");
 return PORTRAIT_MAP[key] || "assets/heroes/portraits/portrait_mal.png";
};

window.getHeroStanceSpritePath = function (hero, stance = "idle") {
 const key = String((hero && hero.id) || hero || "mal").toLowerCase().replace(/^hero_/, "");
 const equippedWpn = String((hero && hero.weaponId) || "").trim();
 const tierMatch = equippedWpn ? equippedWpn.match(/T(\d{1,2})/i) : null;
 const tierDigits = tierMatch ? String(tierMatch[1]).padStart(2, "0") : "00";
 const cleanStance = String(stance || "idle").toLowerCase();
 return `assets/heroes/${key}/${key}_t${tierDigits}_${cleanStance}.png`;
};

window.getHeroStanceFallbackPaths = function (hero, stance = "idle") {
 const key = String((hero && hero.id) || hero || "mal").toLowerCase().replace(/^hero_/, "");
 const equippedWpn = String((hero && hero.weaponId) || "").trim();
 const tierMatch = equippedWpn ? equippedWpn.match(/T(\d{1,2})/i) : null;
 const tierDigits = tierMatch ? String(tierMatch[1]).padStart(2, "0") : "00";
 const s = String(stance || "idle").toLowerCase();
 const list = [
 `assets/heroes/${key}/${key}_t${tierDigits}_${s}.png`,
 `assets/heroes/${key}/${key}_${tierDigits}_${s}.png`
 ];
 if (tierDigits === "14") {
 list.push(
 `assets/heroes/${key}/${key}_t13_${s}.png`,
 `assets/heroes/${key}/${key}_13_${s}.png`,
 `assets/heroes/${key}/${key}_t13_idle.png`
 );
 }
 if (tierDigits !== "00") {
 list.push(
 `assets/heroes/${key}/${key}_t00_${s}.png`,
 `assets/heroes/${key}/${key}_00_${s}.png`
 );
 }
 list.push(
 `assets/heroes/${key}/${key}_t${tierDigits}_idle.png`,
 `assets/heroes/${key}/${key}_${tierDigits}_idle.png`,
 `assets/heroes/${key}/${key}_t00_idle.png`,
 `assets/heroes/${key}/${key}_00_idle.png`,
 `assets/heroes/${key}/${key}_t01_${s}.png`,
 `assets/heroes/${key}/${key}_t01_idle.png`,
 window.getHeroPortraitPath(key)
 );
 return Array.from(new Set(list));
};

function createDefaultSave() {
 return {
 version: "7.8.5",
 achievements: null,
 otherRealmUnlocks: {},
 otherRealmDefeated: {},
 eventsDiscovered: {},
 orinRiddlesSolved: {},
 owlWins: 0,
 owlBestStreak: 0,
 owlTieWins: 0,
 owlHighStakeWins: 0,
 starchartRingsSolved: 0,
 enemiesEncountered: {},
 runFlags: { bloodPactSigned: false, orinHintsShown: {} },
 boardIndex: 1,
 tileIndex: 1,
 level: 1,
 xp: 0,
 xpCarry: 0,
 rubies: 150,
 audioMuted: false,
 musicMuted: false,
 sfxMuted: false,
 masterVolume: 100,
 musicVolume: 100,
 sfxVolume: 100,
 difficultyId: "diff_standard",
 combatSpeed: 1,
 cutinOncePerRun: false,
 seenCutins: {},
 shopDiscountPct: 0,
 shopPriceModPct: 0,
 pendingModifiers: {
 shieldPct: 0,
 shieldEncounters: 0,
 magicPowerPct: 0,
 magicEncounters: 0,
 fireHolyBonusPct: 0,
 fireHolyEncounters: 0,
 waterWindBonusPct: 0,
 waterWindEncounters: 0,
 freezeExtendRounds: 0,
 frontlineDefPct: 0,
 frontlineEncounters: 0,
 lambchopBonusPct: 0,
 lambchopCritDmgPct: 0,
 lambchopEncounters: 0,
 firstTurnBattles: 0,
 autoReviveNextBattle: false,
 forcedNat20NextAttack: false,
 synergyBonusPct: 0,
 synergyEncounters: 0,
 accEvaModPct: 0,
 accEvaEncounters: 0,
 spdMod: 0,
 spdEncounters: 0,
 halfNextMove: false,
 nextMoveBonus: 0,
 bonusMoveRollsRemaining: 0,
 bonusMoveRollMod: 0,
 startStatuses: [],
 startStatusEncounters: 0,
 mpCostModPct: 0,
 mpCostEncounters: 0,
 pdefModPct: 0,
 pdefEncounters: 0,
 healRecvModPct: 0,
 healRecvEncounters: 0,
 randomizeTurnOrderNext: false,
 atkIntModPct: 0,
 atkIntEncounters: 0,
 autoPrimeEnemiesNext: false,
 critDmgBonusPct: 0,
 critDmgEncounters: 0,
 dmgDealtModPct: 0,
 dmgTakenModPct: 0,
 recklessEncounters: 0,
 voidDarkRadBonusPct: 0,
 voidDarkRadEncounters: 0,
 forcedNextDiceRoll: 0,
 wardOfPassageActive: false,
 doubleRubyTilesRemaining: 0
 },
 clearCount: 0,
 party: [
 {
 id: "mal",
 hero_id: "HERO_MAL",
 name: "Mal",
 title: "Radiant Vanguard",
 primary_element: "Fire",
 secondary_element: "Holy",
 sub_element: "Radiation",
 elements: ["Fire", "Holy"],
 hp: 135,
 maxHp: 135,
 mp: 45,
 maxMp: 45,
 lb: 0,
 atk: 18,
 matk: 14,
 wis: 11,
 def: 14,
 mres: 11,
 spd: 12,
 eva: 6,
 acc: 2,
 portrait: PORTRAIT_MAP.mal,
 weaponId: "WPN_MAL_T00",
 armor: {},
 relics: [null, null],
 summonStoneId: null,
 gemSockets: [null, null, null, null, null],
 statuses: []
 },
 {
 id: "gen",
 hero_id: "HERO_GEN",
 name: "Gen",
 title: "Frostwind Ranger",
 primary_element: "Water",
 secondary_element: "Wind",
 sub_element: "Ice",
 elements: ["Water", "Wind"],
 hp: 110,
 maxHp: 110,
 mp: 55,
 maxMp: 55,
 lb: 0,
 atk: 17,
 matk: 16,
 wis: 12,
 def: 10,
 mres: 12,
 spd: 17,
 eva: 12,
 acc: 5,
 portrait: PORTRAIT_MAP.gen,
 weaponId: "WPN_GEN_T00",
 armor: {},
 relics: [null, null],
 summonStoneId: null,
 gemSockets: [null, null, null, null, null],
 statuses: []
 },
 {
 id: "beefstew",
 hero_id: "HERO_BEEFSTEW",
 name: "Beefstew",
 title: "Thunderstone Sentinel",
 primary_element: "Earth",
 secondary_element: "Lightning",
 sub_element: "None",
 elements: ["Earth", "Lightning"],
 hp: 165,
 maxHp: 165,
 mp: 40,
 maxMp: 40,
 lb: 0,
 atk: 16,
 matk: 11,
 wis: 13,
 def: 18,
 mres: 14,
 spd: 9,
 eva: 4,
 acc: 1,
 portrait: PORTRAIT_MAP.beefstew,
 weaponId: "WPN_BEEFSTEW_T00",
 armor: {},
 relics: [null, null],
 summonStoneId: null,
 gemSockets: [null, null, null, null, null],
 statuses: []
 },
 {
 id: "lambchop",
 hero_id: "HERO_LAMBCHOP",
 name: "Lambchop",
 title: "Voidweaver Cleric",
 primary_element: "Dark",
 secondary_element: "Void",
 sub_element: "None",
 elements: ["Dark", "Void"],
 hp: 115,
 maxHp: 115,
 mp: 70,
 maxMp: 70,
 lb: 0,
 atk: 12,
 matk: 17,
 wis: 19,
 def: 11,
 mres: 16,
 spd: 14,
 eva: 8,
 acc: 3,
 portrait: PORTRAIT_MAP.lambchop,
 weaponId: "WPN_LAMBCHOP_T00",
 armor: {},
 relics: [null, null],
 summonStoneId: null,
 gemSockets: [null, null, null, null, null],
 statuses: []
 }
 ],
 inventory: {
 consumables: { itm_hp_01: 3, itm_mp_01: 2 },
 cookedMeals: {},
 weapons: ["WPN_MAL_T00", "WPN_GEN_T00", "WPN_BEEFSTEW_T00", "WPN_LAMBCHOP_T00"],
 armor: [],
 relics: [],
 summons: []
 },
 summonsUnlocked: {},
 starchartMastery: {},
 starManuscripts: null,
 equippedRelics: [],
 armoryUnlocked: {
 WPN_MAL_T00: true,
 WPN_GEN_T00: true,
 WPN_BEEFSTEW_T00: true,
 WPN_LAMBCHOP_T00: true
 },
 slotTemper: {},
 bossesDefeated: {},
 lootedChests: {},
 unlockedRecipes: ["rec_hearthwood_stew"],
 ingredients: { ing_wild_herb: 2, ing_beast_meat: 2, ing_hearth_salt: 2 },
 superbossMaterials: {},
 neonProtocolForgedCount: 0,
 mimicFoodCount: 0,
 activeMealBuff: null
 };
}

let saveData = createDefaultSave();
window.saveData = saveData;
window.GameState = saveData;
window.gameState = saveData;

window.GameData = {
 ready: false,
 heroes: [],
 weapons: [],
 armor: [],
 relics: [],
 consumables: [],
 heroSpells: [],
 combatRules: [],
 statusEffects: [],
 primers: [],
 enemyScaling: [],
 arenas: [],
 enemies: [],
 enemyAbilities: [],
 lootDrops: [],
 economy: [],
 events: [],
 dialogue: [],
 summons: [],
 tables: {}
};

window.GameDB = {
 get tables() {
 return window.GameData.tables;
 }
};

// ==================== CSV PARSER & LOADER ====================
function parseCSV(text) {
 const rows = [];
 let row = [];
 let field = "";
 let inQuotes = false;

 for (let i = 0; i < text.length; i++) {
 const ch = text[i];
 const next = text[i + 1];
 if (inQuotes) {
 if (ch === '"' && next === '"') {
 field += '"';
 i++;
 } else if (ch === '"') {
 inQuotes = false;
 } else {
 field += ch;
 }
 } else {
 if (ch === '"') {
 inQuotes = true;
 } else if (ch === ",") {
 row.push(field.trim());
 field = "";
 } else if (ch === "\n" || ch === "\r") {
 if (ch === "\r" && next === "\n") i++;
 row.push(field.trim());
 if (row.some(c => c !== "")) rows.push(row);
 row = [];
 field = "";
 } else {
 field += ch;
 }
 }
 }
 if (field !== "" || row.length > 0) {
 row.push(field.trim());
 if (row.some(c => c !== "")) rows.push(row);
 }
 if (rows.length < 2) return [];
 const headers = rows[0].map(h => h.replace(/^\uFEFF/, "").trim());
 return rows.slice(1).map(r => {
 const obj = {};
 headers.forEach((h, idx) => { obj[h] = r[idx] !== undefined ? r[idx] : ""; });
 return obj;
 });
}

async function fetchCSV(candidates) {
 for (const path of candidates) {
 try {
 const res = await fetch(path);
 if (res.ok) {
 const txt = await res.text();
 if (txt && !txt.trim().startsWith("<!DOCTYPE")) {
 return parseCSV(txt);
 }
 }
 } catch (e) {}
 }
 return [];
}

// ==================== T00 STARTER WEAPON METADATA & PLAYTHROUGH WORLD-TIER GATING ====================
const STARTER_T00_WEAPONS = {
 WPN_MAL_T00: {
 item_id: "WPN_MAL_T00", hero: "Mal", hero_id: "HERO_MAL", tier: "T00", tier_num: 0, board: "B1", req_level: 1, rarity: "Common",
 weapon_name: "Practice Timber Shortsword", item_name: "Practice Timber Shortsword", weapon_type: "Greatsword",
 element: "Fire", elements: "Fire / Holy / Radiation", sprite_filename: "wpn_mal_t00.png", shop_cost_rubies: 0,
 atk_bonus: 2, int_bonus: 1, def_bonus: 0, hp_bonus: 0, spd_bonus: 0, acc_bonus: 0, passive_bonus: ""
 },
 WPN_GEN_T00: {
 item_id: "WPN_GEN_T00", hero: "Gen", hero_id: "HERO_GEN", tier: "T00", tier_num: 0, board: "B1", req_level: 1, rarity: "Common",
 weapon_name: "Forager's Bough Shortbow", item_name: "Forager's Bough Shortbow", weapon_type: "Bow",
 element: "Water", elements: "Ice / Water / Wind", sprite_filename: "wpn_gen_t00.png", shop_cost_rubies: 0,
 atk_bonus: 1, int_bonus: 2, def_bonus: 0, hp_bonus: 0, spd_bonus: 1, acc_bonus: 0, passive_bonus: ""
 },
 WPN_BEEFSTEW_T00: {
 item_id: "WPN_BEEFSTEW_T00", hero: "Beefstew", hero_id: "HERO_BEEFSTEW", tier: "T00", tier_num: 0, board: "B1", req_level: 1, rarity: "Common",
 weapon_name: "Oak-Band Timber Mallet", item_name: "Oak-Band Timber Mallet", weapon_type: "Warhammer",
 element: "Earth", elements: "Earth / Lightning", sprite_filename: "wpn_beefstew_t00.png", shop_cost_rubies: 0,
 atk_bonus: 2, int_bonus: 0, def_bonus: 1, hp_bonus: 8, spd_bonus: 0, acc_bonus: 0, passive_bonus: ""
 },
 WPN_LAMBCHOP_T00: {
 item_id: "WPN_LAMBCHOP_T00", hero: "Lambchop", hero_id: "HERO_LAMBCHOP", tier: "T00", tier_num: 0, board: "B1", req_level: 1, rarity: "Common",
 weapon_name: "Bound Driftwood Scythe", item_name: "Bound Driftwood Scythe", weapon_type: "Scythe",
 element: "Dark", elements: "Dark / Void", sprite_filename: "wpn_lambchop_t00.png", shop_cost_rubies: 0,
 atk_bonus: 1, int_bonus: 2, def_bonus: 0, hp_bonus: 0, spd_bonus: 0, acc_bonus: 0, passive_bonus: ""
 }
};

window.getStarterWeaponMeta = function (weaponId) {
 const key = String(weaponId || "").trim().toUpperCase();
 return STARTER_T00_WEAPONS[key] || null;
};


// ==================== AUTOMATIC WHITE-BOX STRIPPER FOR WEAPON SPRITES ====================
const _cleanWeaponSpriteCache = {};
window._autoStripWhiteWeaponBg = function (imgEl) {
 if (!imgEl || imgEl.dataset.wpnCleaned === "1") return;
 const srcKey = imgEl.currentSrc || imgEl.src || "";
 if (!srcKey || srcKey.startsWith("data:")) { imgEl.dataset.wpnCleaned = "1"; return; }
 if (_cleanWeaponSpriteCache[srcKey]) {
  imgEl.dataset.wpnCleaned = "1";
  if (_cleanWeaponSpriteCache[srcKey] !== "KEEP" && imgEl.src !== _cleanWeaponSpriteCache[srcKey]) {
   imgEl.src = _cleanWeaponSpriteCache[srcKey];
  }
  return;
 }
 try {
  const w = imgEl.naturalWidth, h = imgEl.naturalHeight;
  if (!w || !h) return;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  ctx.drawImage(imgEl, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  const isNearWhite = (idx) => {
   const a = d[idx + 3];
   if (a <= 40) return true;
   const r = d[idx], g = d[idx + 1], b = d[idx + 2];
   if (r < 234 || g < 232 || b < 226) return false;
   return (Math.max(r, g, b) - Math.min(r, g, b)) <= 20;
  };
  const isOpaqueWhiteCorner = (idx) => {
   const a = d[idx + 3];
   if (a < 180) return false;
   const r = d[idx], g = d[idx + 1], b = d[idx + 2];
   return r >= 234 && g >= 232 && b >= 226 && (Math.max(r, g, b) - Math.min(r, g, b)) <= 20;
  };

  const corners = [
   0,
   (w - 1) * 4,
   (h - 1) * w * 4,
   ((h - 1) * w + (w - 1)) * 4,
   (Math.min(2, h - 1) * w + Math.min(2, w - 1)) * 4
  ];
  if (corners.filter(isOpaqueWhiteCorner).length < 2) {
   _cleanWeaponSpriteCache[srcKey] = "KEEP";
   imgEl.dataset.wpnCleaned = "1";
   return;
  }

  // BFS flood-fill from all 4 borders so silver/white highlights inside the blade stay intact
  const visited = new Uint8Array(w * h);
  const q = new Int32Array(w * h);
  let head = 0, tail = 0;
  const pushIfBg = (x, y) => {
   const p = y * w + x;
   if (visited[p]) return;
   if (isNearWhite(p * 4)) {
    visited[p] = 1;
    q[tail++] = p;
   }
  };
  for (let x = 0; x < w; x++) { pushIfBg(x, 0); pushIfBg(x, h - 1); }
  for (let y = 0; y < h; y++) { pushIfBg(0, y); pushIfBg(w - 1, y); }

  while (head < tail) {
   const p = q[head++];
   d[p * 4 + 3] = 0;
   const x = p % w, y = (p - x) / w;
   if (x > 0) pushIfBg(x - 1, y);
   if (x + 1 < w) pushIfBg(x + 1, y);
   if (y > 0) pushIfBg(x, y - 1);
   if (y + 1 < h) pushIfBg(x, y + 1);
  }

  // Feather 1px anti-aliased white halo touching stripped background pixels
  for (let p = 0; p < w * h; p++) {
   if (visited[p]) continue;
   const x = p % w, y = (p - x) / w;
   const touchesBg =
    (x > 0 && visited[p - 1]) ||
    (x + 1 < w && visited[p + 1]) ||
    (y > 0 && visited[p - w]) ||
    (y + 1 < h && visited[p + w]);
   if (!touchesBg) continue;
   const i = p * 4;
   if (d[i] >= 220 && d[i + 1] >= 218 && d[i + 2] >= 212 && (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) <= 24) {
    d[i + 3] = Math.min(d[i + 3], 75);
   }
  }

  ctx.putImageData(imgData, 0, 0);
  const url = c.toDataURL("image/png");
  _cleanWeaponSpriteCache[srcKey] = url;
  imgEl.dataset.wpnCleaned = "1";
  imgEl.src = url;
 } catch (_) {
  imgEl.dataset.wpnCleaned = "1";
 }
};

if (!window._weaponBgCaptureBound) {
 window._weaponBgCaptureBound = true;
 document.addEventListener("load", (ev) => {
  const t = ev && ev.target;
  if (t && t.tagName === "IMG") {
   const s = String(t.currentSrc || t.src || "");
   if (s.includes("/weapons/") || s.includes("/gems/")) {
    window._autoStripWhiteWeaponBg(t);
   }
  }
 }, true);
}

window.getWeaponSpriteCandidates = function (weaponId, rawRow = null) {
 const clean = String(weaponId || "").trim().toLowerCase();
 const list = [];
 if (rawRow && rawRow.sprite_asset) list.push(String(rawRow.sprite_asset));
 if (rawRow && rawRow.sprite_filename) {
 const sf = String(rawRow.sprite_filename).trim().toLowerCase();
 list.push(`assets/weapons/${sf}`);
 }
 if (clean) {
 list.push(`assets/weapons/${clean}.png`);
 list.push(`assets/weapons/${clean}.PNG`);
 list.push(`assets/armory/weapons/${clean}.png`);
 if (clean.endsWith("_t14")) {
 list.push(`assets/weapons/${clean.replace(/_t14$/, "_t13")}.png`);
 }
 }
 return Array.from(new Set(list));
};

window.getUnlockedBoardTierBand = function (boardIdx = 1, sdObj = null, opts = {}) {
 const sd = sdObj || saveData;
 const clears = Math.max(0, Number((sd && sd.clearCount) || 0));
 const b = Math.min(5, Math.max(1, Number(boardIdx || 1)));
 const isBoss = Boolean(opts.isBoss);
 const forShopWeapon = Boolean(opts.forShopWeapon);

 if (b <= 4) {
 const bandStart = (b - 1) * 3 + 1;
 const bandCap = b * 3;
 const clearBonus = clears >= 3 ? 2 : (clears >= 1 ? 1 : 0);
 let maxTier = Math.min(bandCap, bandStart + clearBonus);
 if (isBoss) maxTier = Math.min(bandCap, maxTier + 1);
 return [bandStart, maxTier];
 }
 if (forShopWeapon) return [11, 12];
 if (clears >= 1) return isBoss ? [12, 13] : [11, 13];
 return [11, 12];
};

window.getRelicLuxuryShopPrice = function (relicRow) {
 const rarity = String((relicRow && relicRow.rarity) || "Uncommon").toLowerCase();
 if (rarity.includes("legend")) return 5000;
 if (rarity.includes("epic")) return 3200;
 if (rarity.includes("rare")) return 2000;
 return 1200;
};

window.normalizeArmorSlotKey = function (rawSlot) {
 const s = String(rawSlot || "").trim().toLowerCase();
 if (s === "helmet" || s === "head") return "Head";
 if (s === "chest" || s === "body") return "Chest";
 if (s === "gloves" || s === "hands") return "Hands";
 if (s === "legs" || s === "greaves") return "Legs";
 if (s === "feet" || s === "boots") return "Feet";
 if (s === "cape" || s === "cloak") return "Cloak";
 if (s === "necklace" || s === "neck" || s === "amulet") return "Neck";
 if (s === "ring 1" || s === "ring1") return "Ring 1";
 if (s === "ring 2" || s === "ring2") return "Ring 2";
 return rawSlot || "Chest";
};

// ==================== UNIVERSAL 1.0s CUT-IN FADE, ASSET ICON RESOLVER & MP3 SFX LOADER ====================
window.CUTIN_FADE_SEC = 1.0;
window._allowIntroCutsceneSkip = false;

(function injectNoIngameCutsceneSkipStyle() {
 if (typeof document === "undefined" || document.getElementById("el-no-ingame-cutscene-skip")) return;
 const st = document.createElement("style");
 st.id = "el-no-ingame-cutscene-skip";
 st.textContent = `
  #btn-settings-cutin-once { display: none !important; }
  #cutinOverlay:not(.allow-intro-skip) .cutscene-skip-hint,
  #cutin-overlay:not(.allow-intro-skip) .cutscene-skip-hint,
  #cutinOverlay:not(.allow-intro-skip) #btn-skip-cutin,
  #cutin-overlay:not(.allow-intro-skip) #btn-skip-cutin,
  .summon-cutin-skip,
  #btn-skip-summon {
   display: none !important;
   pointer-events: none !important;
  }
 `;
 (document.head || document.documentElement).appendChild(st);
})();

window.bindCutinOverlaySkipGuard = function (overlayEl) {
 const el = overlayEl || document.getElementById("cutinOverlay") || document.getElementById("cutin-overlay");
 if (!el || el._noSkipGuardBound) return;
 el._noSkipGuardBound = true;
 el.addEventListener("click", (ev) => {
  if (window._allowIntroCutsceneSkip) return;
  const scrollBtn = ev.target && ev.target.closest("#btn-cutin-scroll-up, #btn-cutin-scroll-down");
  if (scrollBtn) return;
  ev.stopPropagation();
  ev.preventDefault();
 }, true);
};

window.attachUnifiedCutinFade = function ({ overlay, video, extraAudioGetter, onComplete, keepOverlayOpen = false, allowSkip = false }) {
 if (overlay) {
  window.bindCutinOverlaySkipGuard(overlay);
  if (allowSkip) {
   window._allowIntroCutsceneSkip = true;
   overlay.classList.add("allow-intro-skip");
  } else {
   window._allowIntroCutsceneSkip = false;
   overlay.classList.remove("allow-intro-skip");
   Promise.resolve().then(() => {
    if (!window._allowIntroCutsceneSkip) {
     overlay.onclick = null;
     const sb = document.getElementById("btn-skip-cutin");
     if (sb) sb.onclick = null;
    }
   });
  }
 }
 let fading = false;
 let completed = false;
 let rafId = null;

 const finalize = () => {
 if (completed) return;
 completed = true;
 if (rafId) cancelAnimationFrame(rafId);
 video.ontimeupdate = null;
 video.onended = null;
 video.onerror = null;
 overlay.onclick = null;
 video.style.transition = "";
 video.style.opacity = "1";
 if (typeof onComplete === "function") onComplete();
 };

 const triggerFadeOut = () => {
 if (fading || completed) return;
 fading = true;
 const fadeMs = Math.round((window.CUTIN_FADE_SEC || 1.0) * 1000);
 const startVol = Number(video.volume || 0);
 const extraAudio = typeof extraAudioGetter === "function" ? extraAudioGetter() : null;
 const extraStartVol = extraAudio ? Number(extraAudio.volume || 0) : 0;
 const tStart = performance.now();

 const dlg = document.getElementById("cutin-dialogue-card");
 const npc = document.getElementById("cutin-npc-stage");
 video.style.transition = `opacity ${window.CUTIN_FADE_SEC}s ease`;
 video.style.opacity = "0";
 if (dlg) { dlg.style.transition = `opacity ${window.CUTIN_FADE_SEC}s ease`; dlg.style.opacity = "0"; }
 if (npc) { npc.style.transition = `opacity ${window.CUTIN_FADE_SEC}s ease`; npc.style.opacity = "0"; }
 if (!keepOverlayOpen) {
 overlay.style.transition = `opacity ${window.CUTIN_FADE_SEC}s ease`;
 overlay.style.opacity = "0";
 }

 const stepAudio = (now) => {
 if (completed) return;
 const pct = Math.min(1, (now - tStart) / fadeMs);
 const rem = Math.max(0, 1 - pct);
 try { video.volume = startVol * rem; } catch (_) {}
 if (extraAudio) { try { extraAudio.volume = extraStartVol * rem; } catch (_) {} }
 if (pct < 1) rafId = requestAnimationFrame(stepAudio);
 else {
 if (dlg) { dlg.style.transition = ""; dlg.style.opacity = "1"; }
 if (npc) { npc.style.transition = ""; npc.style.opacity = "1"; }
 finalize();
 }
 };
 rafId = requestAnimationFrame(stepAudio);
 };

 video.ontimeupdate = () => {
 if (fading || completed) return;
 if (Number.isFinite(video.duration) && video.duration > 0.4) {
 const fadeWindow = Math.min(window.CUTIN_FADE_SEC, video.duration * 0.45);
 if (video.duration - video.currentTime <= fadeWindow) triggerFadeOut();
 }
 };

 return { triggerFadeOut, finalize, isFading: () => fading };
};

window.getEquipmentIconCandidates = function (eqRow) {
 if (!eqRow) return [];
 const rawHero = String(eqRow.hero || eqRow.hero_id || "").toLowerCase().replace(/^hero_/, "").trim();
 const heroMap = { mal: "mal", gen: "gen", bee: "beefstew", beefstew: "beefstew", lam: "lambchop", lambchop: "lambchop" };
 const heroKey = heroMap[rawHero] || rawHero || "mal";
 const capHero = heroKey.charAt(0).toUpperCase() + heroKey.slice(1);
 const idMatch = String(eqRow.item_id || eqRow.armor_id || "").match(/T(\d{1,2})/i);
 const tNum = Number(eqRow.tier_num || (idMatch ? idMatch[1] : 1));
 const tPad = `t${String(Math.max(1, Math.min(13, tNum))).padStart(2, "0")}`;
 const normSlot = window.normalizeArmorSlotKey(eqRow.slot);
 const slotAliases = {
  "Head": ["head", "helmet", "helm"],
  "Chest": ["chest", "armor", "body"],
  "Hands": ["gloves", "hands", "gauntlets"],
  "Legs": ["legs", "greaves"],
  "Feet": ["boots", "feet"],
  "Cloak": ["cloak", "cape"],
  "Neck": ["neck", "necklace", "pendant", "amulet"],
  "Ring 1": ["ring1", "ring_1"],
  "Ring 2": ["ring2", "ring_2"]
 };
 const suffixes = slotAliases[normSlot] || ["chest"];
 const out = [];
 suffixes.forEach(sfx => {
  const fn = `${heroKey}_${tPad}_${sfx}.png`;
  out.push(`assets/equipment/${heroKey}/${heroKey}_${tPad}_sprites/${fn}`);
  out.push(`assets/equipment/${capHero}/${heroKey}_${tPad}_sprites/${fn}`);
  out.push(`assets/equipment/${heroKey}_${tPad}_sprites/${fn}`);
  out.push(`assets/equipment/${fn}`);
 });
 return Array.from(new Set(out));
};

window.isAccessorySlot = function (rawSlot) {
 const norm = window.normalizeArmorSlotKey(rawSlot);
 return norm === "Cloak" || norm === "Neck" || norm === "Ring 1" || norm === "Ring 2";
};

window.slugifyAssetName = function (rawName) {
 return String(rawName || "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
};

window.getItemIconCandidates = function (itemRow, category = "") {
 if (!itemRow) return [];
 const id = String(itemRow.item_id || itemRow.weapon_id || itemRow.armor_id || itemRow.relic_id || itemRow.id || "").trim();
 const lowId = id.toLowerCase();
 const cat = String(category || "").toLowerCase();
 const slug = window.slugifyAssetName(itemRow.relic_name || itemRow.item_name || itemRow.weapon_name || itemRow.armor_name || itemRow.name || "");

 if (cat === "gem" || cat === "gems" || cat === "gemstone" || cat === "gemstones" || lowId.startsWith("gem_")) {
  return (window.GemSystem && typeof window.GemSystem.getGemIconCandidates === "function")
   ? window.GemSystem.getGemIconCandidates(itemRow.gem_id || id || itemRow)
   : [`assets/gems/${lowId}.png`];
 }
 if (cat === "summon" || cat === "summons" || lowId.startsWith("stn_") || lowId.startsWith("sum_")) {
  return (window.SummonSystem && typeof window.SummonSystem.getStoneIconCandidates === "function") ? window.SummonSystem.getStoneIconCandidates(itemRow.stone_id || itemRow.summon_id || id) : [`assets/summons/stones/${lowId}.png`];
 }
 if (cat === "weapon" || cat === "weapons" || lowId.startsWith("wpn_")) {
 return typeof window.getWeaponSpriteCandidates === "function" ? window.getWeaponSpriteCandidates(id, itemRow) : [`assets/weapons/${lowId}.png`];
 }
 if (cat === "armor" || cat === "accessories" || lowId.startsWith("eq_") || lowId.startsWith("arm_")) {
 return window.getEquipmentIconCandidates(itemRow);
 }
 if (cat === "relic" || cat === "relics" || lowId.startsWith("rel_")) {
 const extraRelicCands = [];
 const numMatch = lowId.match(/^rel_0*(\d+)$/);
 if (numMatch) {
  const unpadded = numMatch[1];
  const padded2 = unpadded.padStart(2, "0");
  if (slug) {
   extraRelicCands.push(
    `assets/relics/rel_${padded2}_${slug}.png`,
    `assets/relics/rel_${unpadded}_${slug}.png`,
    `assets/relics/relic_${padded2}_${slug}.png`,
    `assets/relics/relic_${unpadded}_${slug}.png`,
    `assets/relics/${padded2}_${slug}.png`
   );
  }
  extraRelicCands.push(
   `assets/relics/rel_${padded2}.png`,
   `assets/relics/rel_${unpadded}.png`,
   `assets/relics/relic_${padded2}.png`,
   `assets/relics/relic_${unpadded}.png`
  );
 }
 if (lowId === "rel_01" || slug.includes("cinderfang")) {
  extraRelicCands.push(
   "assets/relics/rel_01_cinderfang_prism.png",
   "assets/relics/rel_1_cinderfang_prism.png",
   "assets/relics/cinderfang_prism.png",
   "assets/relics/rel_cinderfang_prism.png",
   "assets/relics/cinderfang.png",
   "assets/relics/rel_01_cinderfang.png",
   "assets/ui/icons/rel_01_cinderfang_prism.png",
   "assets/ui/icons/cinderfang_prism.png",
   "assets/materials/rel_01_cinderfang_prism.png",
   "assets/relics/rel_04_solaris_reactor_core.png"
  );
 }
 if (lowId === "rel_orin_keystone" || lowId === "rel_38" || slug.includes("keystone")) {
  extraRelicCands.push(
   "assets/relics/rel_orin_keystone.png",
   "assets/relics/rel_orin_keystone_keystone_of_the_first_sovereign.png",
   "assets/relics/rel_38_keystone_of_the_first_sovereign.png",
   "assets/relics/rel_38.png",
   "assets/relics/keystone_of_the_first_sovereign.png",
   "assets/relics/orin_keystone.png",
   "assets/ui/icons/orin_keystone.png",
   "assets/ui/trophies/badge_tenth_prism.png",
   "assets/ui/trophies/badge_unbroken_halo.png"
  );
 }
 if (lowId === "rel_orin_tea" || lowId === "rel_39" || slug.includes("orins_tea") || slug.includes("cup_of_orin")) {
  return [
   "assets/relics/rel_orin_tea.png",
   "assets/relics/rel_orin_tea_cup_of_orins_tea.png",
   "assets/relics/cup_of_orins_tea.png",
   "assets/relics/orins_tea.png",
   "assets/consumables/orins_tea.png",
   "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'%3E%3Cdefs%3E%3CradialGradient id='g' cx='50%25' cy='45%25' r='50%25'%3E%3Cstop offset='0%25' stop-color='%23fde047' stop-opacity='0.45'/%3E%3Cstop offset='100%25' stop-color='%233b0764' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='48' cy='50' r='44' fill='url(%23g)'/%3E%3Cpath d='M36 28 C33 21 40 17 37 10' fill='none' stroke='%23fef08a' stroke-width='2.6' stroke-linecap='round' opacity='0.85'/%3E%3Cpath d='M48 26 C45 18 53 14 49 7' fill='none' stroke='%23a5f3fc' stroke-width='2.8' stroke-linecap='round' opacity='0.9'/%3E%3Cpath d='M60 28 C57 21 64 17 61 10' fill='none' stroke='%23f5d0fe' stroke-width='2.6' stroke-linecap='round' opacity='0.85'/%3E%3Cellipse cx='46' cy='76' rx='28' ry='6.5' fill='%231e1b4b' stroke='%23fbbf24' stroke-width='2.5'/%3E%3Cpath d='M66 44 C78 44 80 60 65 61' fill='none' stroke='%23fbbf24' stroke-width='4.5' stroke-linecap='round'/%3E%3Cpath d='M23 38 L69 38 C68 61 59 72 46 72 C33 72 24 61 23 38 Z' fill='%23312e81' stroke='%23fde047' stroke-width='2.8'/%3E%3Cellipse cx='46' cy='38' rx='23' ry='5.5' fill='%23f59e0b' stroke='%23fef08a' stroke-width='2'/%3E%3Ccircle cx='46' cy='54' r='5' fill='%23fde047'/%3E%3C/svg%3E"
  ];
 }
 if (lowId === "rel_37" || slug.includes("crown_of_the_purist")) {
  extraRelicCands.push(
   "assets/relics/rel_37_crown_of_the_purist.png",
   "assets/relics/rel_37.png",
   "assets/relics/crown_of_the_purist.png",
   "assets/ui/trophies/badge_astral_crown.png",
   "assets/ui/trophies/badge_eclipse_crown.png",
   "assets/relics/rel_36_heart_of_the_tenth_eclipse.png"
  );
 }
 return Array.from(new Set([
  ...(lowId === "rel_37" ? [] : [itemRow.icon_asset ? String(itemRow.icon_asset) : ""]),
  ...extraRelicCands,
  slug ? `assets/relics/${lowId}_${slug}.png` : "",
  slug ? `assets/relics/${slug}.png` : "",
  `assets/relics/${lowId}.png`,
  `assets/relics/${id}.png`,
  `assets/relics/${lowId}.jpg`,
  `assets/relics/${lowId}.webp`,
  itemRow.icon_asset ? String(itemRow.icon_asset) : ""
 ].filter(Boolean)));
 }
 return Array.from(new Set([
 `assets/consumables/${lowId}.png`,
 slug ? `assets/consumables/${lowId}_${slug}.png` : "",
 `assets/items/${lowId}.png`
 ].filter(Boolean)));
};

const _sfxProbeCache = {};
window._sfxBufferCache = {};
window._sfxAudioCtx = null;

function getSharedSfxAudioCtx() {
 if (typeof window.getSharedAudioCtx === "function") {
  const shared = window.getSharedAudioCtx();
  if (shared) return shared;
 }
 const Ctx = window.AudioContext || window.webkitAudioContext;
 if (!Ctx) return null;
 if (!window._sfxAudioCtx) window._sfxAudioCtx = new Ctx();
 if (window._sfxAudioCtx.state === "suspended" || window._sfxAudioCtx.state === "interrupted") {
  window._sfxAudioCtx.resume().catch(() => {});
 }
 return window._sfxAudioCtx;
}

const PRELOAD_SFX_KEYS = [
 "sfx_ui_tap",
 "sfx_anvil_strike",
 "sfx_dice_roll",
 "sfx_atk_accurate",
 "sfx_atk_beefstew",
 "sfx_atk_gen",
 "sfx_atk_lambchop",
 "sfx_atk_mal",
 "sfx_crit_normal",
 "sfx_crit_super",
 "sfx_hit_normal",
 "sfx_enemy_phys",
 "sfx_enemy_spell",
 "sfx_elem_dark",
 "sfx_elem_earth",
 "sfx_elem_fire",
 "sfx_elem_heal",
 "sfx_elem_holy",
 "sfx_elem_ice",
 "sfx_elem_lightning",
 "sfx_elem_radiation",
 "sfx_elem_void",
 "sfx_elem_water",
 "sfx_elem_wind"
];

window.preloadCustomSfx = function (keys = PRELOAD_SFX_KEYS) {
 const ctx = getSharedSfxAudioCtx();
 if (!ctx) return;
 keys.forEach(soundKey => {
  const path = `assets/audio/sfx/${soundKey}.mp3`;
  if (window._sfxBufferCache[soundKey] || _sfxProbeCache[path] === false || _sfxProbeCache[path] === "loading") return;
  _sfxProbeCache[path] = "loading";
  fetch(path)
   .then(res => {
    if (!res.ok) throw new Error("Missing SFX");
    return res.arrayBuffer();
   })
   .then(buf => ctx.decodeAudioData(buf))
   .then(decoded => {
    window._sfxBufferCache[soundKey] = decoded;
    _sfxProbeCache[path] = true;
   })
   .catch(() => {
    _sfxProbeCache[path] = false;
   });
 });
};

window.tryPlayCustomSfxMp3 = function (soundKey, fallbackFn) {
 const sfxGain = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
 if (!saveData || saveData.audioMuted || saveData.sfxMuted || sfxGain <= 0) return;
 const path = `assets/audio/sfx/${soundKey}.mp3`;
 const ctx = getSharedSfxAudioCtx();

 // 1. Instant Web Audio API buffer playback (zero lag)
 if (ctx && window._sfxBufferCache[soundKey]) {
  try {
   const src = ctx.createBufferSource();
   const gain = ctx.createGain();
   src.buffer = window._sfxBufferCache[soundKey];
   gain.gain.value = Math.max(0, Math.min(1, sfxGain));
   src.connect(gain);
   gain.connect(ctx.destination);
   src.start(0);
   return;
  } catch (_) {}
 }

 // 2. Known missing file -> immediate synth fallback
 if (_sfxProbeCache[path] === false) {
  if (typeof fallbackFn === "function") fallbackFn();
  return;
 }

 // 3. Trigger preload if not started yet and fall back once immediately
 if (_sfxProbeCache[path] !== "loading") {
  window.preloadCustomSfx([soundKey]);
 }
 if (typeof fallbackFn === "function") fallbackFn();
};

window.playDiceRollSfx = function () {
 if (saveData && (saveData.audioMuted || saveData.sfxMuted)) return;
 const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
 if (sfxMult <= 0) return;
 window.tryPlayCustomSfxMp3("sfx_dice_roll");
};

window.ensureHeroRelicsArray = function (hero) {
 if (!hero) return [null, null];
 if (!Array.isArray(hero.relics)) hero.relics = [null, null];
 else hero.relics = [hero.relics[0] || null, hero.relics[1] || null];
 return hero.relics;
};

window.findRelicWearer = function (relicId, sdObj = null) {
 const sd = sdObj || saveData;
 if (!sd || !relicId || !Array.isArray(sd.party)) return null;
 const targetUp = String(relicId).trim().toUpperCase();
 for (let i = 0; i < sd.party.length; i++) {
 const h = sd.party[i];
 const slots = window.ensureHeroRelicsArray(h);
 for (let s = 0; s < 2; s++) {
 if (slots[s] && String(slots[s]).trim().toUpperCase() === targetUp) return { hero: h, heroIdx: i, slotIdx: s };
 }
 }
 return null;
};

window.getAllPartyEquippedRelicIds = function (sdObj = null) {
 const sd = sdObj || saveData;
 if (!sd || !Array.isArray(sd.party)) return [];
 const out = [];
 sd.party.forEach(h => { window.ensureHeroRelicsArray(h).forEach(rid => { if (rid) out.push(rid); }); });
 return out;
};

window.autoEquipRelicIfSlotOpen = function (relicId, preferredHeroIdx = null) {
 if (!saveData || !relicId || !Array.isArray(saveData.party)) return false;
 if (window.findRelicWearer(relicId, saveData)) return false;
 const tables = (window.GameData && window.GameData.tables) || {};
 const relRow = (tables.relics || []).find(r => String(r.relic_id || r.item_id || "").toUpperCase() === String(relicId).trim().toUpperCase());
 const relElem = String((relRow && relRow.element) || "").toLowerCase();
 const candidateIndices = [];
 if (preferredHeroIdx !== null && saveData.party[preferredHeroIdx]) candidateIndices.push(Number(preferredHeroIdx));
 if (relElem) {
 saveData.party.forEach((h, idx) => {
 const elems = [h.primary_element, h.secondary_element, h.sub_element].map(e => String(e || "").toLowerCase());
 if (elems.includes(relElem) && !candidateIndices.includes(idx)) candidateIndices.push(idx);
 });
 }
 saveData.party.forEach((_, idx) => { if (!candidateIndices.includes(idx)) candidateIndices.push(idx); });
 for (const idx of candidateIndices) {
 const hero = saveData.party[idx];
 const slots = window.ensureHeroRelicsArray(hero);
 if (!slots[0]) { slots[0] = relicId; return { equipped: true, heroName: hero.name, heroIdx: idx, slotNum: 1 }; }
 if (!slots[1]) { slots[1] = relicId; return { equipped: true, heroName: hero.name, heroIdx: idx, slotNum: 2 }; }
 }
 return false;
};

window.equipUnlockedItem = function (itemId, targetHeroIdx = null, preferredSlot = null) {
 if (!saveData || !itemId) return false;
 const tables = (window.GameData && window.GameData.tables) || {};
 const cleanUpper = String(itemId).trim().toUpperCase();
 if (cleanUpper.startsWith("GEM_") && window.GemSystem && typeof window.GemSystem.socketGemOnHero === "function") {
  const hIdx = targetHeroIdx !== null ? Number(targetHeroIdx) : 0;
  let prefSock = null;
  if (typeof preferredSlot === "string" && /^Gem\s*(\d)$/i.test(preferredSlot)) {
   prefSock = Number(preferredSlot.match(/^Gem\s*(\d)$/i)[1]) - 1;
  }
  const gRes = window.GemSystem.socketGemOnHero(itemId, hIdx, prefSock, saveData);
  if (!gRes.ok) {
   if (typeof window.showToast === "function") window.showToast(`💎 ${gRes.reason}`);
   return false;
  }
  return { equipped: true, label: gRes.label };
 }

 const wpnRow = (tables.weapons || []).find(w => String(w.item_id || w.weapon_id || "").toUpperCase() === cleanUpper)
 || window.getStarterWeaponMeta(cleanUpper);
 if (wpnRow) {
 const ownerRaw = String(wpnRow.hero || wpnRow.hero_id || "").toLowerCase().replace(/^hero_/, "");
 const hero = (saveData.party || []).find(h => String(h.id || "").toLowerCase() === ownerRaw)
 || (targetHeroIdx !== null ? saveData.party[targetHeroIdx] : null);
 if (!hero) return false;
 const eqWpnId = wpnRow.item_id || wpnRow.weapon_id || itemId;
 hero.weaponId = eqWpnId;
 window.syncPartyMaxStats(false);
 writeLocalSave(saveData);
 // T13-S Neon Protocol first-equip bark
 const wUp = String(eqWpnId).toUpperCase();
 if (wUp.includes("T13S") || wUp.includes("T13_S") || wUp.includes("NEON")) {
   if (!saveData.runFlags) saveData.runFlags = { bloodPactSigned: false, orinHintsShown: {}, neonBarksSeen: {} };
   if (!saveData.runFlags.neonBarksSeen) saveData.runFlags.neonBarksSeen = {};
   const hKey = String(hero.id || "").toUpperCase();
   const barkMap = {
     GEN: ["BARK_GEN_NEON", "Whoa—it hums right along the bowstring. Let's see how fast this draws."],
     MAL: ["BARK_MAL_NEON", "Now that's a glow-up. Almost too bright to look at—I love it."],
     BEEFSTEW: ["BARK_BEF_NEON", "Heavy, loud, and glowing neon? Best shiny rock I ever found!"],
     LAMBCHOP: ["BARK_LAM_NEON", "A little flashy for stealth work... I'll make an exception."]
   };
   const barkEntry = barkMap[hKey];
   if (barkEntry && !saveData.runFlags.neonBarksSeen[hKey]) {
     saveData.runFlags.neonBarksSeen[hKey] = true;
     writeLocalSave(saveData);
     const line = typeof window.getDialogueLine === "function" ? window.getDialogueLine(barkEntry[0], barkEntry[1]) : barkEntry[1];
     if (typeof window.playVoiceLine === "function") window.playVoiceLine(barkEntry[0], { matchText: line, speakerHint: hero.id });
     if (typeof window.showToast === "function") setTimeout(() => window.showToast(`${hero.name}: "${line}"`), 350);
   }
 }
 return { equipped: true, label: `${hero.name} equipped ${wpnRow.weapon_name || wpnRow.item_name || itemId}!` };
 }

 const eqRow = (tables.armor || []).find(a => String(a.item_id || a.armor_id || "").toUpperCase() === cleanUpper);
 if (eqRow) {
 const ownerRaw = String(eqRow.hero || eqRow.hero_id || "").toLowerCase().replace(/^hero_/, "");
 const hero = (saveData.party || []).find(h => String(h.id || "").toLowerCase() === ownerRaw)
 || (targetHeroIdx !== null ? saveData.party[targetHeroIdx] : null);
 if (!hero) return false;
 if (!hero.armor || typeof hero.armor !== "object") hero.armor = {};
 const slotKey = preferredSlot && (preferredSlot === "Ring 1" || preferredSlot === "Ring 2") && String(eqRow.slot || "").toLowerCase().startsWith("ring")
 ? preferredSlot
 : window.normalizeArmorSlotKey(eqRow.slot);
 hero.armor[slotKey] = eqRow.item_id || eqRow.armor_id || itemId;
 window.syncPartyMaxStats(false);
 writeLocalSave(saveData);
 return { equipped: true, label: `${hero.name} equipped ${eqRow.item_name || eqRow.armor_name || itemId} (${slotKey})!` };
 }

 const relRow = (tables.relics || []).find(r => String(r.relic_id || r.item_id || "").toUpperCase() === cleanUpper);
 if (relRow) {
 const rid = relRow.relic_id || relRow.item_id || itemId;
 const relName = relRow.relic_name || relRow.item_name || rid;
 const currentWearer = window.findRelicWearer(rid, saveData);

 if (preferredSlot === "UNEQUIP" || (targetHeroIdx === null && currentWearer)) {
 if (currentWearer) {
 currentWearer.hero.relics[currentWearer.slotIdx] = null;
 window.syncPartyMaxStats(false);
 writeLocalSave(saveData);
 return { equipped: false, label: `Unequipped ${relName} from ${currentWearer.hero.name}.` };
 }
 return false;
 }

 if (targetHeroIdx === null) {
 const autoRes = window.autoEquipRelicIfSlotOpen(rid);
 if (autoRes) {
 window.syncPartyMaxStats(false);
 writeLocalSave(saveData);
 return { equipped: true, label: `${autoRes.heroName} equipped ${relName} (Relic ${autoRes.slotNum})!` };
 }
 const firstHero = (saveData.party || [])[0];
 if (!firstHero) return false;
 const slots = window.ensureHeroRelicsArray(firstHero);
 slots[0] = rid;
 window.syncPartyMaxStats(false);
 writeLocalSave(saveData);
 return { equipped: true, label: `${firstHero.name} equipped ${relName} (Relic 1)!` };
 }

 const hero = (saveData.party || [])[Number(targetHeroIdx)];
 if (!hero) return false;
 const slots = window.ensureHeroRelicsArray(hero);

 if (currentWearer && currentWearer.heroIdx === Number(targetHeroIdx)) {
 if (preferredSlot === "Relic 1" || preferredSlot === "Relic 2") {
 const wantIdx = preferredSlot === "Relic 2" ? 1 : 0;
 if (currentWearer.slotIdx === wantIdx) {
 slots[wantIdx] = null;
 window.syncPartyMaxStats(false);
 writeLocalSave(saveData);
 return { equipped: false, label: `Unequipped ${relName} from ${hero.name}.` };
 }
 const swapOther = slots[wantIdx];
 slots[wantIdx] = rid;
 slots[currentWearer.slotIdx] = swapOther || null;
 window.syncPartyMaxStats(false);
 writeLocalSave(saveData);
 return { equipped: true, label: `Moved ${relName} to ${hero.name}'s ${preferredSlot}!` };
 }
 slots[currentWearer.slotIdx] = null;
 window.syncPartyMaxStats(false);
 writeLocalSave(saveData);
 return { equipped: false, label: `Unequipped ${relName} from ${hero.name}.` };
 }

 let movedNote = "";
 if (currentWearer && currentWearer.heroIdx !== Number(targetHeroIdx)) {
 currentWearer.hero.relics[currentWearer.slotIdx] = null;
 movedNote = ` (moved from ${currentWearer.hero.name})`;
 }

 let slotIdx = preferredSlot === "Relic 2" ? 1 : (preferredSlot === "Relic 1" ? 0 : (!slots[0] ? 0 : (!slots[1] ? 1 : 0)));
 slots[slotIdx] = rid;
 window.syncPartyMaxStats(false);
 writeLocalSave(saveData);
 return { equipped: true, label: `${hero.name} equipped ${relName} in Relic ${slotIdx + 1}${movedNote}!` };
 }
 const sumRow = (window.SummonSystem && typeof window.SummonSystem.findSummon === "function")
  ? window.SummonSystem.findSummon(cleanUpper)
  : ((tables.summons || []).find(s => String(s.stone_id || "").toUpperCase() === cleanUpper || String(s.summon_id || "").toUpperCase() === cleanUpper) || null);
 if (sumRow) {
  const stnId = sumRow.stone_id || itemId;
  const stnName = `${sumRow.stone_name || stnId} (${sumRow.summon_name || "Summon"})`;
  const curWearer = (window.SummonSystem && typeof window.SummonSystem.findStoneWearer === "function")
   ? window.SummonSystem.findStoneWearer(stnId, saveData)
   : null;

  if (preferredSlot === "UNEQUIP" || (targetHeroIdx === null && curWearer)) {
   if (curWearer && curWearer.hero) {
    curWearer.hero.summonStoneId = null;
    window.syncPartyMaxStats(false);
    writeLocalSave(saveData);
    return { equipped: false, label: `Unequipped ${stnName} from ${curWearer.hero.name}.` };
   }
   return false;
  }

  if (targetHeroIdx === null) {
   const autoS = (window.SummonSystem && typeof window.SummonSystem.autoEquipStoneIfSlotOpen === "function")
    ? window.SummonSystem.autoEquipStoneIfSlotOpen(stnId, null, saveData)
    : false;
   if (autoS && autoS.equipped) {
    window.syncPartyMaxStats(false);
    writeLocalSave(saveData);
    return { equipped: true, label: `${autoS.heroName} attuned ${stnName}!` };
   }
   const firstH = (saveData.party || [])[0];
   if (!firstH) return false;
   firstH.summonStoneId = stnId;
   window.syncPartyMaxStats(false);
   writeLocalSave(saveData);
   return { equipped: true, label: `${firstH.name} attuned ${stnName}!` };
  }

  const hero = (saveData.party || [])[Number(targetHeroIdx)];
  if (!hero) return false;
  if (curWearer && curWearer.heroIdx === Number(targetHeroIdx)) {
   hero.summonStoneId = null;
   window.syncPartyMaxStats(false);
   writeLocalSave(saveData);
   return { equipped: false, label: `Unequipped ${stnName} from ${hero.name}.` };
  }
  let movedNote = "";
  if (curWearer && curWearer.hero && curWearer.heroIdx !== Number(targetHeroIdx)) {
   curWearer.hero.summonStoneId = null;
   movedNote = ` (moved from ${curWearer.hero.name})`;
  }
  hero.summonStoneId = stnId;
  window.syncPartyMaxStats(false);
  writeLocalSave(saveData);
  return { equipped: true, label: `${hero.name} attuned ${stnName}${movedNote}!` };
 }
 return false;
};

// ==================== ASTRAL BLACKSMITH & CANONICAL SLOT TEMPER ENGINE (+1 TO +5 SOVEREIGN, +6/+7 WITH MYTH #102) ====================
const CANONICAL_TEMPER_CURVE = {
 1: { rank: 1, cost: 50, flatPri: 4, flatSec: 2, pctSlot: 3, label: "+1 Star-Tempered" },
 2: { rank: 2, cost: 125, flatPri: 8, flatSec: 4, pctSlot: 6, label: "+2 Astral-Forged" },
 3: { rank: 3, cost: 250, flatPri: 12, flatSec: 6, pctSlot: 9, label: "+3 Rune-Etched" },
 4: { rank: 4, cost: 450, flatPri: 16, flatSec: 8, pctSlot: 12, label: "+4 Celestial" },
 5: { rank: 5, cost: 750, flatPri: 20, flatSec: 10, pctSlot: 15, label: "+5 Sovereign" },
 6: { rank: 6, cost: 1250, flatPri: 28, flatSec: 14, pctSlot: 20, label: "+6 Immortal" },
 7: { rank: 7, cost: 2000, flatPri: 36, flatSec: 18, pctSlot: 25, label: "+7 Primordial" }
};

const BLACKSMITH_SLOTS = [
 { key: "weapon", label: "Weapon", icon: "⚔️", defaultPri: "ATK", defaultSec: "INT" },
 { key: "Head", label: "Head", icon: "👑", defaultPri: "P_DEF", defaultSec: "M_DEF", legacyKey: "Helmet" },
 { key: "Chest", label: "Chest", icon: "🛡️", defaultPri: "P_DEF", defaultSec: "HP" },
 { key: "Hands", label: "Gloves", icon: "🧤", defaultPri: "STR", defaultSec: "ACC", legacyKey: "Gloves" },
 { key: "Legs", label: "Legs", icon: "🦵", defaultPri: "P_DEF", defaultSec: "SPD" },
 { key: "Feet", label: "Feet", icon: "🥾", defaultPri: "SPD", defaultSec: "EVA" },
 { key: "Cloak", label: "Cloak", icon: "🧥", defaultPri: "M_DEF", defaultSec: "EVA", legacyKey: "Cape" },
 { key: "Neck", label: "Neck", icon: "📿", defaultPri: "INT", defaultSec: "WIS", legacyKey: "Necklace" },
 { key: "Ring 1", label: "Ring 1", icon: "💍", defaultPri: "STR", defaultSec: "INT" },
 { key: "Ring 2", label: "Ring 2", icon: "💎", defaultPri: "WIS", defaultSec: "SPD" }
];

function getActiveForgeMaxRank(sdObj = null) {
 const sd = sdObj || saveData;
 return (window.AchievementSystem && typeof window.AchievementSystem.getMaxTemperCap === "function")
 ? window.AchievementSystem.getMaxTemperCap(sd)
 : 5;
}

window.getTemperStepMeta = function (targetRank) {
 const cap = getActiveForgeMaxRank();
 const r = Math.min(Math.max(5, cap), Math.max(1, Number(targetRank || 1)));
 const row = r <= 5 ? (window.GameData && window.GameData.economy || []).find(e => String(e.rule_id || "").toUpperCase() === `TEMPER_0${r}`) : null;
 const base = CANONICAL_TEMPER_CURVE[r] || CANONICAL_TEMPER_CURVE[1];
 const wyrmMult = (window.OtherRealm && window.OtherRealm.partyHasMythicRelic("rel_34")) ? 0.75 : 1.0;
 if (!row) return Object.assign({}, base, { cost: Math.max(1, Math.round(base.cost * wyrmMult)) });
 return {
 rank: r,
 cost: Math.max(1, Math.round(Number(row.ruby_cost ?? base.cost) * wyrmMult)),
 flatPri: Number(row.flat_primary_bonus ?? base.flatPri),
 flatSec: Number(row.flat_secondary_bonus ?? base.flatSec),
 pctSlot: Number(row.pct_slot_bonus ?? base.pctSlot),
 label: base.label
 };
};

window.getSlotTemperRank = function (heroIdOrObj, rawSlotName, sdObj = null) {
 const sd = sdObj || saveData;
 if (!sd || !sd.slotTemper || typeof sd.slotTemper !== "object") return 0;
 const cap = getActiveForgeMaxRank(sd);
 const rawHero = typeof heroIdOrObj === "object" && heroIdOrObj ? (heroIdOrObj.id || heroIdOrObj.hero_id || "mal") : String(heroIdOrObj || "mal");
 const shortId = String(rawHero).toLowerCase().replace(/^hero_/, "");
 const canonicalHero = `hero_${shortId}`;
 const isWpn = String(rawSlotName || "").toLowerCase() === "weapon";
 if (isWpn) {
 return Math.min(cap, Math.max(0, Number(sd.slotTemper[`${canonicalHero}_weapon`] || sd.slotTemper[`${canonicalHero}_Weapon`] || 0)));
 }
 const normSlot = window.normalizeArmorSlotKey(rawSlotName);
 const def = BLACKSMITH_SLOTS.find(s => s.key === normSlot);
 const direct = Number(sd.slotTemper[`${canonicalHero}_${normSlot}`] || 0);
 const legacy = def && def.legacyKey ? Number(sd.slotTemper[`${canonicalHero}_${def.legacyKey}`] || 0) : 0;
 return Math.min(cap, Math.max(0, Math.max(direct, legacy)));
};

window.playAnvilStrikeSfx = function () {
 if (saveData && (saveData.audioMuted || saveData.sfxMuted)) return;
 const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
 if (sfxMult <= 0) return;
 if (typeof window.tryPlayCustomSfxMp3 === "function" && !window.playAnvilStrikeSfx._inFallback) {
  window.tryPlayCustomSfxMp3("sfx_anvil_strike", () => {
   window.playAnvilStrikeSfx._inFallback = true;
   try { window.playAnvilStrikeSfx(); } finally { window.playAnvilStrikeSfx._inFallback = false; }
  });
  return;
 }
 try {
 const Ctx = window.AudioContext || window.webkitAudioContext;
 if (!Ctx) return;
 uiAudioCtx = getSharedSfxAudioCtx() || uiAudioCtx || new Ctx();
 if (uiAudioCtx.state === "suspended" || uiAudioCtx.state === "interrupted") uiAudioCtx.resume().catch(() => {});
 const now = uiAudioCtx.currentTime;
 [1320, 1980, 2640].forEach((freq, i) => {
 const osc = uiAudioCtx.createOscillator();
 const g = uiAudioCtx.createGain();
 osc.type = i === 0 ? "triangle" : "sine";
 osc.frequency.setValueAtTime(freq, now);
 osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + 0.36);
 g.gain.setValueAtTime((0.14 / (i + 1)) * sfxMult, now);
 g.gain.exponentialRampToValueAtTime(0.0008, now + 0.38);
 osc.connect(g); g.connect(uiAudioCtx.destination);
 osc.start(now); osc.stop(now + 0.4);
 });
 const sub = uiAudioCtx.createOscillator();
 const subG = uiAudioCtx.createGain();
 sub.type = "sine";
 sub.frequency.setValueAtTime(165, now);
 sub.frequency.exponentialRampToValueAtTime(42, now + 0.18);
 subG.gain.setValueAtTime(0.24 * sfxMult, now);
 subG.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
 sub.connect(subG); subG.connect(uiAudioCtx.destination);
 sub.start(now); sub.stop(now + 0.21);
 } catch (e) {}
};

window.openBlacksmithModal = function (opts = {}) {
 const modal = document.getElementById("modal-blacksmith");
 const listEl = document.getElementById("blacksmith-slots-list");
 const heroTabsEl = document.getElementById("blacksmith-hero-tabs");
 const rubyEl = document.getElementById("blacksmith-ruby-val");
 const quoteEl = document.getElementById("blacksmith-quote");
 const avatarEl = document.getElementById("blacksmith-avatar");
 const realmTagEl = document.getElementById("blacksmith-realm-tag");
 const leaveBtn = document.getElementById("btn-blacksmith-leave");
 const closeBtn = document.getElementById("btn-close-blacksmith");
 const onClose = typeof opts.onClose === "function" ? opts.onClose : null;

 if (!modal || !listEl || !saveData) { if (onClose) onClose(); return; }
 const bIdx = Math.min(5, Math.max(1, Number(opts.boardIndex || saveData.boardIndex || 1)));
 let selectedHeroIdx = 0;
 let forgeViewMode = opts.initialView === "gemcutting" ? "gemcutting" : "temper";

 const DYNAMIC_BS_TEMPER_BARKS = [
  "Star-iron drinks the Ruby fire—feel that slot hum with permanent weight!",
  "Another rank etched straight into your astral frame. Swap blades all you like; my temper stays.",
  "Clean strike! That ward will turn blows that would shatter mortal steel.",
  "Hear the anvil sing? That slot now carries the memory of starlight.",
  "Forged deep into the socket. Not even Void rust can eat through that rune.",
  "Good eye. Tempering the frame itself is how champions survive the upper realms."
 ];
 const DYNAMIC_BS_HERO_BARKS = {
  mal: "Solar steel runs hot in your grip, Vanguard—this temper lets your flame bite even deeper.",
  gen: "Light enough for the wind, sharp enough for permafrost. Draw your bow and feel the balance.",
  beefstew: "Hah! Built thick enough for a charging bull—go ahead and let them break their teeth on your shield.",
  lambchop: "Quiet iron for a quiet reaper. Even the dark respects a clean edge, little cleric."
 };
 const DYNAMIC_BS_GEMCUT_BARKS = [
  "Three fractured shards fused into one clean facet—socket it well!",
  "Crisp cut! Not a single grain of starlight wasted on the bench.",
  "Feel the resonance on that gem? It's ready for an awakened socket."
 ];
 window._bsTemperBarkIdx = Number(window._bsTemperBarkIdx || 0);

 if (quoteEl) {
 const bark = (typeof window.getNextBlacksmithBarkEntry === "function")
  ? (opts.keepCutinBark && window.lastBlacksmithBark && Number(window.lastBlacksmithBoardIdx) === bIdx
      ? window.lastBlacksmithBark
      : window.getNextBlacksmithBarkEntry(bIdx).text)
  : `"${typeof window.getDialogueLine === "function" ? window.getDialogueLine("DIA_020", "Lay your worn arms upon the anvil—let us temper your steel in true starlight.") : "Lay your worn arms upon the anvil—let us temper your steel in true starlight."}"`;
 window.lastBlacksmithBoardIdx = bIdx;
 quoteEl.textContent = bark;
 if (!opts.keepCutinBark && typeof window.playVoiceLine === "function") {
  const bId = window.lastBlacksmithBarkId ? `blacksmith_${window.lastBlacksmithBarkId}` : "dia_020";
  window.playVoiceLine([bId, "dia_020"], { allowUnlisted: true });
 }
 }
 if (realmTagEl) {
 const forgeProgressNotes = {
 1: "🔥 T13 Relics in Forge: Raw Star-Iron Billets (20%)",
 2: "🔥 T13 Relics in Forge: Blades & Frames Shaped (40%)",
 3: "🔥 T13 Relics in Forge: Gilded Filigree & Cores Set (60%)",
 4: "🔥 T13 Relics in Forge: Elemental Cores Awakening (80%)",
 5: "🌟 T13 Sovereign Relics Forged! (Unlocked in Board 5 Drops Next Run!)"
 };
 realmTagEl.textContent = forgeProgressNotes[bIdx] || forgeProgressNotes[1];
 }
 if (avatarEl && !avatarEl._fallbackBound) {
 avatarEl._fallbackBound = true;
 const fallbacks = ["assets/npc/astral_blacksmith.png", "assets/npc/npc_astral_blacksmith.png", "assets/npc/npc_blacksmith.png", "assets/npc/blacksmith.png", "assets/npc/npc_02_spectral_blacksmith.png", "assets/npcs/astral_blacksmith.png", "assets/npcs/npc_blacksmith.png", "assets/npcs/npc_02_spectral_blacksmith.png", "assets/npcs/blacksmith.png", "assets/ui/npc_02_spectral_blacksmith.png", "assets/ui/icons/ui_forge.png"];
 let fIdx = 0;
 const tryNextAvatar = () => {
 if (fIdx >= fallbacks.length) return;
 const candidate = fallbacks[fIdx++];
 const probe = new Image();
 probe.onload = () => { avatarEl.style.display = ""; avatarEl.src = candidate; };
 probe.onerror = tryNextAvatar;
 probe.src = candidate;
 };
 tryNextAvatar();
 }

 const renderForge = () => {
 if (rubyEl) rubyEl.textContent = String(saveData.rubies ?? 0);
 const party = saveData.party || [];
 const hero = party[selectedHeroIdx] || party[0];
 if (!hero) return;
 const maxCap = getActiveForgeMaxRank(saveData);
 const shortId = String(hero.id || "mal").toLowerCase().replace(/^hero_/, "");
 const canonicalHero = `hero_${shortId}`;
 const tables = (window.GameData && window.GameData.tables) || {};

 if (heroTabsEl) {
 heroTabsEl.innerHTML = party.map((h, i) => `<button type="button" class="sheet-hero-pill ${i === selectedHeroIdx ? "active" : ""}" data-bshero="${i}">${h.name}</button>`).join("");
 heroTabsEl.querySelectorAll("button[data-bshero]").forEach(btn => {
 btn.onclick = () => { selectedHeroIdx = Number(btn.dataset.bshero) || 0; renderForge(); };
 });
 }

 const NEON_EFFIGIES = [
  { id: "mat_sb_extra_large_match", name: "Extra-Large Match", boss: "Ignis-Prime", icon: "🔥", img: "assets/materials/mat_sb_extra_large_match.png" },
  { id: "mat_sb_shiny_rock", name: "Shiny Rock", boss: "Avaros", icon: "🌍", img: "assets/materials/mat_sb_shiny_rock.png" },
  { id: "mat_sb_fake_ice_cubes", name: "Fake Ice Cubes", boss: "Chronos-Null", icon: "❄️", img: "assets/materials/mat_sb_fake_ice_cubes.png" },
  { id: "mat_sb_sleeping_mask", name: "Sleeping Mask", boss: "Primordial Zero", icon: "🌑", img: "assets/materials/mat_sb_sleeping_mask.png" }
 ];
 const NEON_WEAPONS = [
  { id: "WPN_MAL_T13S", hero: "Mal", name: "Neon Protocol Greatsword", sub: "CRIT: MASTERED • 50% Phys Riposte (+10 LB, [Burn])" },
  { id: "WPN_GEN_T13S", hero: "Gen", name: "Neon Protocol Compound Bow", sub: "ACC: MASTERED • 60% AoE Ricochet (Never Misses)" },
  { id: "WPN_BEEFSTEW_T13S", hero: "Beefstew", name: "Neon Protocol Greathammer", sub: "TENACITY: MASTERED • 100% ST Hate & 50% Stun/Shred" },
  { id: "WPN_LAMBCHOP_T13S", hero: "Lambchop", name: "Neon Protocol Scythe", sub: "MP COST: MASTERED (0 MP) • 1x 100% Auto-Revive & Party Siphon" }
 ];
 if (!saveData.superbossMaterials || typeof saveData.superbossMaterials !== "object") saveData.superbossMaterials = {};
 const mats = saveData.superbossMaterials;
 const hasFullEffigySet = NEON_EFFIGIES.every(e => Number(mats[e.id] || 0) >= 1);
 const anyEffigyFound = NEON_EFFIGIES.some(e => Number(mats[e.id] || 0) >= 1);
 const forgedNeonList = NEON_WEAPONS.filter(w => Boolean(saveData.armoryUnlocked && (saveData.armoryUnlocked[w.id] || saveData.armoryUnlocked[w.id.toLowerCase()])));
 const unforgedNeonList = NEON_WEAPONS.filter(w => !Boolean(saveData.armoryUnlocked && (saveData.armoryUnlocked[w.id] || saveData.armoryUnlocked[w.id.toLowerCase()])));

 if (quoteEl && hasFullEffigySet && unforgedNeonList.length > 0) {
  const isFirstNeon = forgedNeonList.length === 0;
  const lineKey = isFirstNeon ? "BLK_NEON_01" : "BLK_NEON_02";
  const fbLine = isFirstNeon
   ? "Hold still. Don't move a muscle... do you have any idea what you're carrying in that pack? The four Prime Elemental Effigies. In my forge, those aren't scraps—they're the four seals of the Neon Protocol. Pick your vessel. Step back while the sparks fly."
   : "More Prime Elemental Effigies? Good. Step back—pick which Neon Protocol weapon you want me to light up.";
  const rawTxt = typeof window.getDialogueLine === "function" ? window.getDialogueLine(lineKey, fbLine) : fbLine;
  quoteEl.textContent = `"${String(rawTxt).replace(/^"|"$/g, "")}"`;
  if (typeof window.playVoiceLine === "function" && !modal._neonVoicePlayed) { modal._neonVoicePlayed = true; window.playVoiceLine(lineKey, { matchText: rawTxt, speakerHint: "blacksmith" }); }
 } else if (quoteEl && unforgedNeonList.length === 0 && forgedNeonList.length === 4 && Number(saveData.neonProtocolForgedCount || 0) >= 4) {
  const fbDone = "Four vessels, four seals, one arsenal humming with impossible light. Not even Malakor's citadel has seen iron like this. Go end him.";
  const rawDone = typeof window.getDialogueLine === "function" ? window.getDialogueLine("BLK_NEON_03", fbDone) : fbDone;
  quoteEl.textContent = `"${String(rawDone).replace(/^"|"$/g, "")}"`;
  if (typeof window.playVoiceLine === "function" && !modal._neonDoneVoicePlayed) { modal._neonDoneVoicePlayed = true; window.playVoiceLine("BLK_NEON_03", { matchText: rawDone, speakerHint: "blacksmith" }); }
 }

 let neonForgePanelHtml = "";
 if (anyEffigyFound || forgedNeonList.length > 0) {
  const effigyChips = NEON_EFFIGIES.map(e => {
   const q = Number(mats[e.id] || 0);
   return `<div style="padding:5px 6px;border-radius:8px;background:${q > 0 ? "rgba(8,47,73,0.75)" : "rgba(15,23,42,0.65)"};border:1px solid ${q > 0 ? "#38bdf8" : "#334155"};text-align:center;">
    <div style="font-size:0.68rem;font-weight:900;color:${q > 0 ? "#7dd3fc" : "#64748b"};">${e.icon} ${e.name}</div>
    <div style="font-size:0.6rem;color:${q > 0 ? "#fde047" : "#64748b"};font-weight:800;">Owned: ${q}</div>
   </div>`;
  }).join("");

  const weaponButtons = NEON_WEAPONS.map(w => {
   const isForged = Boolean(saveData.armoryUnlocked && (saveData.armoryUnlocked[w.id] || saveData.armoryUnlocked[w.id.toLowerCase()]));
   return `<div class="shop-item-row" style="margin-top:5px;border-color:${isForged ? "#4ade80" : (hasFullEffigySet ? "#e879f9" : "#334155")};background:rgba(15,23,42,0.92);">
    <img class="shop-wpn-thumb" src="assets/weapons/${w.id.toLowerCase()}.png" alt="${w.name}" onerror="this.style.display='none';" />
    <div style="min-width:0;flex:1;">
     <div class="shop-item-title" style="color:${isForged ? "#86efac" : "#f5d0fe"};">${w.name} (${w.hero})</div>
     <div class="shop-item-sub">${w.sub}</div>
    </div>
    <button type="button" class="hud-chip-btn bs-forge-neon-btn" data-neon-wpn="${w.id}" style="border-color:${isForged ? "#4ade80" : "#e879f9"};color:${isForged ? "#bbf7d0" : "#fdf4ff"};white-space:nowrap;" ${isForged || !hasFullEffigySet ? "disabled" : ""}>
     ${isForged ? "✓ FORGED" : (hasFullEffigySet ? "⚡ FORGE (4 EFFIGIES)" : "NEED 4 EFFIGIES")}
    </button>
   </div>`;
  }).join("");

  neonForgePanelHtml = `
   <div style="margin-bottom:10px;padding:10px;border-radius:11px;border:1.5px solid ${hasFullEffigySet && unforgedNeonList.length > 0 ? "#e879f9" : "#38bdf8"};background:linear-gradient(135deg,rgba(46,16,101,0.52),rgba(8,47,73,0.48));box-shadow:0 0 18px rgba(217,70,239,0.18);">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
     <span style="font-size:0.76rem;font-weight:900;color:#f5d0fe;letter-spacing:0.6px;">⚡ NEON PROTOCOL ANVIL (${forgedNeonList.length}/4 FORGED)</span>
     <span style="font-size:0.62rem;font-weight:800;color:#7dd3fc;">1 of Each Effigy → 1 Weapon</span>
    </div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px;margin-bottom:6px;">${effigyChips}</div>
    ${weaponButtons}
   </div>
  `;
 }

 const cpForge = (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function")
  ? (window.AchievementSystem.getEquippedCosmeticPassives(saveData).stats || {})
  : {};
 const bsDiscMult = Number(cpForge.blacksmithDiscountPct || 0) > 0
  ? Math.max(0.25, 1 - Number(cpForge.blacksmithDiscountPct) / 100)
  : 1.0;
 const getEffectiveTemperCost = (rawCost) => Math.max(1, Math.round(Number(rawCost || 0) * bsDiscMult));

 const sockInfo = (window.GemSystem && typeof window.GemSystem.getNextSocketMilestoneInfo === "function")
  ? window.GemSystem.getNextSocketMilestoneInfo(hero, saveData)
  : { totalTemper: 0, unlockedSockets: 0, maxSockets: 5, nextMilestone: 10, tempersNeeded: 10 };
 const modeSwitchHtml = `
  <div style="margin-bottom:10px;padding:8px 10px;border-radius:10px;border:1px solid #334155;background:rgba(15,23,42,0.9);">
   <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
    <span style="font-size:0.70rem;font-weight:900;color:#7dd3fc;">💎 ${hero.name}'s Gem Sockets: ${sockInfo.unlockedSockets}/5 Unlocked</span>
    <span style="font-size:0.64rem;font-weight:800;color:#fde047;">Total Tempers: ${sockInfo.totalTemper}/50${sockInfo.nextMilestone ? ` (Next Socket @ ${sockInfo.nextMilestone})` : " (ALL 5 UNLOCKED!)"}</span>
   </div>
   <div class="bs-mode-tabs">
    <button type="button" class="bs-mode-btn ${forgeViewMode === "temper" ? "active" : ""}" data-bsmode="temper">🔨 Slot Tempering</button>
    <button type="button" class="bs-mode-btn ${forgeViewMode === "gemcutting" ? "active" : ""}" data-bsmode="gemcutting">💎 3-to-1 Gemcutting</button>
   </div>
  </div>
 `;

 let gemcuttingBenchHtml = "";
 if (forgeViewMode === "gemcutting" && window.GemSystem) {
  const recipes = window.GemSystem.getCuttableRecipes(saveData);
  gemcuttingBenchHtml = `
   <div style="margin-bottom:8px;padding:8px 10px;border-radius:10px;border:1px solid rgba(56,189,248,0.45);background:rgba(8,47,73,0.28);font-size:0.68rem;color:#bae6fd;">
    Combine <strong>3 Fractured Gems → 1 Rough-Cut Gem</strong> (◆ 75) and <strong>3 Rough-Cut Gems → 1 Master-Cut Gem</strong> (◆ 225). Socketed gems can be unsocketed for free in Armory or Bag!
   </div>
  ` + recipes.map(r => {
   const icons = window.GemSystem.getGemIconCandidates(r.target);
   return `
    <div class="shop-item-row" style="border-color:${r.canCraftOne ? (Number(r.target.tier_num) === 3 ? "#facc15" : "#38bdf8") : "#334155"};">
     <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
      <img class="shop-wpn-thumb" src="${icons[0]}" data-fallbacks="${icons.slice(1).join("|")}" data-fidx="0" alt="${r.target.gem_name}" onerror="if(window.stepImgFallback){window.stepImgFallback(this);}else{this.style.display='none';}" />
      <div style="min-width:0;">
       <div class="shop-item-title" style="color:${Number(r.target.tier_num) === 3 ? "#fef08a" : "#e0f2fe"};">${r.target.gem_name} <span style="font-size:0.64rem;color:#94a3b8;">(In Bag: ${window.GemSystem.getBagGemQty(r.target.gem_id, saveData)})</span></div>
       <div class="shop-item-sub" style="color:#86efac;">${r.target.stat_summary}</div>
       <div class="shop-item-sub">Requires: <strong>3× ${r.source.gem_name}</strong> (Have: <strong style="color:${r.haveBag >= 3 ? "#fde047" : "#94a3b8"};">${r.haveBag}</strong>)</div>
      </div>
     </div>
     <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end;">
      <button type="button" class="hud-chip-btn bs-cut-gem-btn" data-cut-id="${r.target.gem_id}" data-cut-qty="1" ${!r.canCraftOne ? "disabled" : ""}>
       ✂️ CUT 1 (◆ ${r.unitCost})
      </button>
      ${r.craftableBatches >= 2 ? `<button type="button" class="hud-chip-btn bs-cut-gem-btn" data-cut-id="${r.target.gem_id}" data-cut-qty="${r.craftableBatches}" style="font-size:0.60rem;padding:2px 6px;border-color:#fde047;color:#fef08a;">✂️ CUT ALL ×${r.craftableBatches} (◆ ${r.unitCost * r.craftableBatches})</button>` : ""}
     </div>
    </div>
   `;
  }).join("");
 }

 const pipRange = Array.from({ length: maxCap }, (_, idx) => idx + 1);
 listEl.innerHTML = modeSwitchHtml + (forgeViewMode === "gemcutting" ? gemcuttingBenchHtml : (neonForgePanelHtml + BLACKSMITH_SLOTS.map((slotDef, sIdx) => {
 const curRank = window.getSlotTemperRank(hero, slotDef.key, saveData);
 const isMax = curRank >= maxCap;
 const nextMeta = !isMax ? window.getTemperStepMeta(curRank + 1) : window.getTemperStepMeta(maxCap);
 const effTemperCost = getEffectiveTemperCost(nextMeta.cost);
 const canAfford = !isMax && Number(saveData.rubies || 0) >= effTemperCost;

 let eqName = "Empty Slot (Bonus Still Active)";
 if (slotDef.key === "weapon") {
 const wid = hero.weaponId || `WPN_${shortId.toUpperCase()}_T00`;
 const wRow = (tables.weapons || []).find(w => String(w.item_id || w.weapon_id || "").toUpperCase() === String(wid).toUpperCase()) || window.getStarterWeaponMeta(wid);
 eqName = wRow ? (wRow.weapon_name || wRow.item_name || wid) : wid;
 } else {
 const aid = hero.armor && (hero.armor[slotDef.key] || (slotDef.legacyKey && hero.armor[slotDef.legacyKey]));
 if (aid) {
 const aRow = (tables.armor || []).find(a => (a.item_id || a.armor_id) === aid);
 eqName = aRow ? (aRow.item_name || aRow.armor_name || aid) : aid;
 }
 }

 const pipsHtml = pipRange.map(r => `<span class="bs-pip ${r <= curRank ? (curRank >= maxCap ? "max" : "lit") : ""}"></span>`).join("");
 const subText = isMax
 ? `🌟 +${maxCap} Max (+${nextMeta.flatPri} Pri / +${nextMeta.flatSec} Sec / +${nextMeta.pctSlot}% Slot)`
 : `Next +${curRank + 1}: +${nextMeta.flatPri} Pri / +${nextMeta.flatSec} Sec / +${nextMeta.pctSlot}% Slot`;

 return `
 <div class="shop-item-row bs-slot-row ${curRank >= 5 ? "bs-sovereign" : ""}">
 <div style="min-width:0;flex:1;">
 <div class="shop-item-title">${slotDef.icon} ${slotDef.label} ${curRank > 0 ? `<span class="stat-bonus-pos">+${curRank}</span>` : ""} <span class="bs-pips">${pipsHtml}</span></div>
 <div class="shop-item-sub" style="color:#e2e8f0;">${eqName}</div>
 <div class="shop-item-sub">${subText}</div>
 </div>
 <button type="button" class="hud-chip-btn bs-temper-btn" data-sidx="${sIdx}" ${isMax || !canAfford ? "disabled" : ""}>
 ${isMax ? `MAX +${maxCap}` : `🔨 ◆ ${effTemperCost}`}
 </button>
 </div>
 `;
 }).join("")));

 listEl.querySelectorAll(".bs-mode-btn").forEach(mBtn => {
  mBtn.onclick = () => {
   forgeViewMode = mBtn.dataset.bsmode === "gemcutting" ? "gemcutting" : "temper";
   renderForge();
  };
 });

 listEl.querySelectorAll(".bs-cut-gem-btn").forEach(cBtn => {
  cBtn.onclick = () => {
   if (!window.GemSystem) return;
   const gid = cBtn.dataset.cutId;
   const qty = Math.max(1, Number(cBtn.dataset.cutQty || 1));
   const res = window.GemSystem.cutGem(gid, qty, saveData);
   if (res.ok && quoteEl) {
    const gBark = DYNAMIC_BS_GEMCUT_BARKS[(window._bsTemperBarkIdx++) % DYNAMIC_BS_GEMCUT_BARKS.length];
    quoteEl.textContent = `"${gBark}"`;
   }
   window.showToast(res.ok ? res.label : res.reason);
   renderForge();
  };
 });

 listEl.querySelectorAll(".bs-temper-btn").forEach(btn => {
 btn.onclick = () => {
 const slotDef = BLACKSMITH_SLOTS[Number(btn.dataset.sidx)];
 if (!slotDef) return;
 const curRank = window.getSlotTemperRank(hero, slotDef.key, saveData);
 if (curRank >= maxCap) return;
 const nextMeta = window.getTemperStepMeta(curRank + 1);
 const effTemperCost = getEffectiveTemperCost(nextMeta.cost);
 if (Number(saveData.rubies || 0) < effTemperCost) { window.showToast("Not enough Rubies to temper!"); return; }
 saveData.rubies -= effTemperCost;
 if (!saveData.slotTemper || typeof saveData.slotTemper !== "object") saveData.slotTemper = {};
 const saveKey = slotDef.key === "weapon" ? `${canonicalHero}_weapon` : `${canonicalHero}_${slotDef.key}`;
 saveData.slotTemper[saveKey] = curRank + 1;
 if (slotDef.legacyKey && saveData.slotTemper[`${canonicalHero}_${slotDef.legacyKey}`]) delete saveData.slotTemper[`${canonicalHero}_${slotDef.legacyKey}`];
 window.playAnvilStrikeSfx();
 window.syncPartyMaxStats(false);
 const newTotalT = (window.GemSystem && typeof window.GemSystem.getHeroTotalTemperRanks === "function") ? window.GemSystem.getHeroTotalTemperRanks(hero, saveData) : 0;
 const unlockedSockMilestone = [10, 20, 30, 40, 50].includes(newTotalT);
 let dynLine = "";
 if (unlockedSockMilestone) {
  dynLine = `Ten strikes of the star-hammer! A new Astral Gem Socket has awakened on ${hero.name}'s frame (${newTotalT / 10}/5 unlocked)!`;
 } else if ((curRank + 1) >= maxCap) {
  dynLine = `Sovereign peak! ${hero.name}'s ${slotDef.label} slot now blazes at +${curRank + 1} maximum temper!`;
 } else if ((window._bsTemperBarkIdx % 3) === 1 && DYNAMIC_BS_HERO_BARKS[shortId]) {
  dynLine = DYNAMIC_BS_HERO_BARKS[shortId];
 } else {
  dynLine = DYNAMIC_BS_TEMPER_BARKS[window._bsTemperBarkIdx % DYNAMIC_BS_TEMPER_BARKS.length];
 }
 window._bsTemperBarkIdx++;
 if (quoteEl) quoteEl.textContent = `"${dynLine}"`;
 writeLocalSave(saveData);
 updateBoardHud();
 window.showToast(unlockedSockMilestone ? `💎 ${hero.name} reached ${newTotalT} Tempers — Astral Gem Socket ${newTotalT / 10}/5 UNLOCKED!` : `🔨 ${hero.name}'s ${slotDef.label} tempered to +${curRank + 1}!`);
 renderForge();
 };
 });

 listEl.querySelectorAll(".bs-forge-neon-btn").forEach(btn => {
 btn.onclick = () => {
  const wid = btn.dataset.neonWpn;
  if (!wid) return;
  const reqIds = ["mat_sb_extra_large_match", "mat_sb_shiny_rock", "mat_sb_fake_ice_cubes", "mat_sb_sleeping_mask"];
  if (!reqIds.every(id => Number((saveData.superbossMaterials && saveData.superbossMaterials[id]) || 0) >= 1)) {
   window.showToast("Requires 1 of each of the 4 Prime Elemental Effigies!");
   return;
  }
  reqIds.forEach(id => {
   saveData.superbossMaterials[id] = Math.max(0, Number(saveData.superbossMaterials[id] || 0) - 1);
   if (saveData.superbossMaterials[id] <= 0) delete saveData.superbossMaterials[id];
  });
  if (!saveData.armoryUnlocked) saveData.armoryUnlocked = {};
  saveData.armoryUnlocked[wid] = true;
  if (!saveData.inventory) saveData.inventory = { consumables: {}, weapons: [], armor: [], relics: [] };
  if (!Array.isArray(saveData.inventory.weapons)) saveData.inventory.weapons = [];
  if (!saveData.inventory.weapons.includes(wid)) saveData.inventory.weapons.push(wid);
  saveData.neonProtocolForgedCount = Number(saveData.neonProtocolForgedCount || 0) + 1;
  window.playAnvilStrikeSfx();
  const eqRes = typeof window.equipUnlockedItem === "function" ? window.equipUnlockedItem(wid) : null;
  writeLocalSave(saveData);
  updateBoardHud();
  window.showToast(eqRes && eqRes.label ? `⚡ Forged & ${eqRes.label}` : `⚡ Forged ${wid}!`);
  renderForge();
 };
 });
 };

 const finishForge = () => {
 modal.classList.add("hidden");
 modal.style.display = "none";
 writeLocalSave(saveData);
 updateBoardHud();
 modal._neonVoicePlayed = false; modal._neonDoneVoicePlayed = false;
 if (onClose) { onClose(); }
 else if (window.AudioEngine && typeof window.AudioEngine.playBoardBgm === "function" && currentState === GAME_STATE.BOARD) {
  window.AudioEngine.playBoardBgm((saveData && saveData.boardIndex) || bIdx || 1);
 }
 };

 if (leaveBtn) {
 leaveBtn.textContent = bIdx < 5 ? `DEPART FOR BOARD ${bIdx + 1} ▶` : "SEAL ASTRAL FORGE ▶";
 leaveBtn.onclick = finishForge;
 }
 if (closeBtn) closeBtn.onclick = finishForge;
 if (window.AudioEngine && typeof window.AudioEngine.play === "function") {
  window.AudioEngine.play("blacksmith");
 }
 renderForge();
 modal.classList.remove("hidden");
 modal.style.display = "flex";
};

// ==================== DIFFICULTY MODIFIERS & AUDIO/CUT-IN HELPERS ====================
const DEFAULT_DIFFICULTY_MODIFIERS = [
 {
 difficulty_id: "diff_story", difficulty_name: "Story (Easy)", hp_mp_mult: 1.05, str_int_mult: 1.15, def_wis_mult: 1.00, spd_eva_acc_bonus: 0, xp_mult: 1.00, ruby_mult: 1.00, min_clears: 0,
 extra_mechanics_and_ai_rules: "Enemies respect frontline Tenacity & Taunt without exploiting elemental weaknesses; party heals +25% HP/MP on Safe Tiles."
 },
 {
 difficulty_id: "diff_standard", difficulty_name: "Standard (Normal)", hp_mp_mult: 1.50, str_int_mult: 1.55, def_wis_mult: 1.20, spd_eva_acc_bonus: 1, xp_mult: 1.00, ruby_mult: 1.00, min_clears: 0,
 extra_mechanics_and_ai_rules: "Baseline GDD balance; enemies respect frontline Tenacity & unleash Boss Limit Breaks at 50% HP; designed to hit Level 25 by Board 5, Tile 75."
 },
 {
 difficulty_id: "diff_veteran", difficulty_name: "Veteran (Hard)", hp_mp_mult: 2.05, str_int_mult: 1.95, def_wis_mult: 1.40, spd_eva_acc_bonus: 3, xp_mult: 1.15, ruby_mult: 1.25, min_clears: 1,
 extra_mechanics_and_ai_rules: "Regular mobs gain +1 extra mob per encounter group; Tile 100 Bosses start with +15% Crit Chance; negative Event Cards deal +20% effect."
 },
 {
 difficulty_id: "diff_ascendant", difficulty_name: "Ascendant (Nightmare)", hp_mp_mult: 2.75, str_int_mult: 2.45, def_wis_mult: 1.65, spd_eva_acc_bonus: 5, xp_mult: 1.25, ruby_mult: 1.50, min_clears: 3,
 extra_mechanics_and_ai_rules: "All enemies gain Elemental Affinity Shield (15% resistance to non-weak elements); Bosses trigger their Phase 2 ultimate at 65% HP instead of 50%; unlocks exclusive cosmetics/titles."
 }
];

window.getDifficultyCatalog = function () {
 const csvRows = (window.GameData && window.GameData.difficultyModifiers) || [];
 if (!Array.isArray(csvRows) || csvRows.length === 0) return DEFAULT_DIFFICULTY_MODIFIERS;
 return DEFAULT_DIFFICULTY_MODIFIERS.map(def => {
 const match = csvRows.find(r => String(r.difficulty_id || "").toLowerCase() === def.difficulty_id);
 if (!match) return def;
 return {
 difficulty_id: def.difficulty_id,
 difficulty_name: match.difficulty_name || def.difficulty_name,
 hp_mp_mult: Math.max(def.hp_mp_mult, Number(match.hp_mp_mult ?? def.hp_mp_mult)),
 str_int_mult: Math.max(def.str_int_mult, Number(match.str_int_mult ?? def.str_int_mult)),
 def_wis_mult: Number(match.def_wis_mult ?? def.def_wis_mult),
 spd_eva_acc_bonus: Number(match.spd_eva_acc_bonus ?? def.spd_eva_acc_bonus),
 xp_mult: Number(match.xp_mult ?? def.xp_mult),
 ruby_mult: Number(match.ruby_mult ?? def.ruby_mult),
 min_clears: def.min_clears,
 extra_mechanics_and_ai_rules: match.extra_mechanics_and_ai_rules || def.extra_mechanics_and_ai_rules
 };
 });
};

window.isDifficultyUnlocked = function (diffId, sdObj) {
 const sd = sdObj || saveData;
 const clears = Number((sd && sd.clearCount) || 0);
 const id = String(diffId || "diff_standard").toLowerCase();
 if (id === "diff_veteran") return clears >= 1;
 if (id === "diff_ascendant") return clears >= 3;
 return true;
};

window.getActiveDifficulty = function (sdObj) {
 const sd = sdObj || saveData;
 const catalog = window.getDifficultyCatalog();
 const rawId = String((sd && sd.difficultyId) || "diff_standard").toLowerCase();
 const chosen = catalog.find(d => d.difficulty_id === rawId);
 if (chosen && window.isDifficultyUnlocked(chosen.difficulty_id, sd)) return chosen;
 return catalog.find(d => d.difficulty_id === "diff_standard") || DEFAULT_DIFFICULTY_MODIFIERS[1];
};

window.getMusicVolumeGain = function () {
 if (saveData && (saveData.audioMuted || saveData.musicMuted)) return 0;
 const v = Number((saveData && (saveData.musicVolume ?? saveData.masterVolume)) ?? 100);
 return Math.max(0, Math.min(1, v / 100));
};

window.getSfxVolumeGain = function () {
 if (saveData && (saveData.audioMuted || saveData.sfxMuted)) return 0;
 const v = Number((saveData && (saveData.sfxVolume ?? saveData.masterVolume)) ?? 100);
 return Math.max(0, Math.min(1, v / 100));
};

window.shouldSkipSeenCutin = function () {
 return false;
};

window.markCutinSeen = function (cutinToken) {
 if (!cutinToken || !saveData) return;
 if (!saveData.seenCutins || typeof saveData.seenCutins !== "object") saveData.seenCutins = {};
 if (!saveData.seenCutins[String(cutinToken)]) {
 saveData.seenCutins[String(cutinToken)] = true;
 writeLocalSave(saveData);
 }
};

async function loadAllGameData() {
 const [
 heroes, weapons, armor, relics, consumables,
 heroSpells, combatRules, statusEffects, primers, enemyScaling,
 arenas, enemies, enemyAbilities, lootDrops, economy, events, difficultyModifiers, dialogueRows,
 recipesRows, ingredientsRows, summonsRows, gemstonesRows
 ] = await Promise.all([
 fetchCSV(["assets/data/heroes.csv"]),
 fetchCSV(["assets/data/weapons.csv", "assets/data/elementals_weapons_v6.5.csv"]),
 fetchCSV(["assets/data/armor_v7_3_with_9pc.csv", "assets/data/armor.csv", "assets/data/elementals_equipment_v6.3.csv"]),
 fetchCSV(["assets/data/relics.csv", "assets/data/elementals_mastery_relics_v6.5.csv"]),
 fetchCSV(["assets/data/consumables.csv", "assets/data/elementals_consumables_v6.2.csv"]),
 fetchCSV(["assets/data/hero_spells.csv"]),
 fetchCSV(["assets/data/combat_and_limit_breaks.csv"]),
 fetchCSV(["assets/data/status_effects.csv"]),
 fetchCSV(["assets/data/primers_and_synergies.csv"]),
 fetchCSV(["assets/data/enemy_scaling.csv"]),
 fetchCSV(["assets/data/arenas.csv"]),
 fetchCSV(["assets/data/enemies.csv"]),
 fetchCSV(["assets/data/enemy_abilities.csv"]),
 fetchCSV(["assets/data/loot_drops.csv", "assets/data/elementals_loot_drops_v6.2.csv"]),
 fetchCSV(["assets/data/forge_and_economy.csv"]),
 fetchCSV(["assets/events/elementals_events_v6.2.csv", "assets/data/elementals_events_v6.2.csv", "assets/data/events.csv"]),
 fetchCSV(["assets/data/difficulty_modifiers.csv", "assets/data/elementals_difficulty_modifiers.csv"]),
 fetchCSV(["assets/data/elementals_master_dialogue_final.csv", "elementals_master_dialogue_final.csv", "assets/data/elementals_master_dialogue_v7.3.csv", "elementals_master_dialogue_v7.3.csv", "assets/data/dialogue.csv"]),
 fetchCSV(["assets/data/recipes.csv", "recipes.csv", "assets/data/recipes_v7_3.csv", "recipes_v7_3.csv"]),
 fetchCSV(["assets/data/ingredients.csv", "ingredients.csv", "assets/data/ingredients_v7_3.csv", "ingredients_v7_3.csv"]),
 fetchCSV(["assets/data/summons.csv", "summons.csv"]),
 fetchCSV(["assets/data/gemstones.csv", "gemstones.csv"])
 ]);
 const resolvedGemstones = (Array.isArray(gemstonesRows) && gemstonesRows.length > 0) ? gemstonesRows : ((window.GemSystem && window.GemSystem.FALLBACK_GEMSTONES) || []);
 const resolvedSummons = (Array.isArray(summonsRows) && summonsRows.length > 0) ? summonsRows : ((window.SummonSystem && window.SummonSystem.FALLBACK_SUMMONS) || []);

 const existingWpnIds = new Set((weapons || []).map(w => String(w.item_id || w.weapon_id || "").toUpperCase()));
 Object.values(STARTER_T00_WEAPONS).forEach(t00 => {
 if (!existingWpnIds.has(t00.item_id)) weapons.unshift(Object.assign({}, t00));
 });

 const tablesMap = {
 heroes, weapons, armor, relics, consumables,
 hero_spells: heroSpells,
 combat_and_limit_breaks: combatRules,
 status_effects: statusEffects,
 primers_and_synergies: primers,
 enemy_scaling: enemyScaling,
 arenas, enemies,
 enemy_abilities: enemyAbilities,
 loot_drops: lootDrops,
 forge_and_economy: economy,
 events,
 difficulty_modifiers: difficultyModifiers,
 dialogue: dialogueRows,
 recipes: recipesRows,
 ingredients: ingredientsRows,
 summons: resolvedSummons,
 gemstones: resolvedGemstones
 };

 Object.assign(window.GameData, {
 ready: true,
 heroes, weapons, armor, relics, consumables,
 heroSpells, combatRules, statusEffects, primers, enemyScaling,
 arenas, enemies, enemyAbilities, lootDrops, economy, events, difficultyModifiers, dialogue: dialogueRows, summons: resolvedSummons, gemstones: resolvedGemstones,
 tables: tablesMap
 });

 if (Array.isArray(relics) && !relics.some(r => String(r.relic_id || r.item_id || "").toUpperCase() === "REL_ORIN_KEYSTONE")) {
  relics.push({
   relic_id: "REL_ORIN_KEYSTONE",
   item_id: "REL_ORIN_KEYSTONE",
   relic_name: "Keystone of the First Sovereign",
   item_name: "Keystone of the First Sovereign",
   rarity: "Mythic Sovereign",
   is_mythic_superboss: "True",
   hidden_myth_reward: true,
   element: "All",
   primary_stat_key: "all_ele_res_pct",
   primary_stat_val: "0.15",
   passive_hook_key: "orin_set_keystone",
   passive_hook_val: "1",
   effect_description: "Orin's Sovereign Trophy: Adds +1 to the equipped piece count of EVERY Armor Set worn by the party (minimum 1 piece equipped; unlocks 8+1 Capstone hybrids & 9x 2pc Rainbow builds!) + 15% All Elemental RES."
  });
 }
 if (window.OtherRealm) {
 window.OtherRealm.injectMythicRelicsIntoCatalog();
 window.OtherRealm.guardLootSystemFromMythics();
 }
 if (window.AchievementSystem && typeof window.AchievementSystem.evaluateAll === "function") {
 window.AchievementSystem.evaluateAll({ silent: true });
 }
 syncPartyMaxStats(false);
}

window.getEconParam = function (ruleId, fallbackVal = 0) {
 if (String(ruleId || "").toUpperCase() === "TILE_STEP_XP") return 2;
 const row = (window.GameData.economy || []).find(r => (r.rule_id || r.param_id || "").toUpperCase() === String(ruleId).toUpperCase());
 if (!row) return fallbackVal;
 const raw = row.threshold_value || row.flat_primary_bonus || row.primary_bonus || row.pct_slot_bonus || row.pct_bonus || row.ruby_cost || row.formula_or_value || row.value;
 const num = parseFloat(raw);
 return isNaN(num) ? fallbackVal : num;
};

window.getDialogueLine = function (lineId, fallbackText = "") {
 const target = String(lineId || "").trim().toUpperCase();
 if (!target) return fallbackText;
 const rows = (window.GameData && (window.GameData.dialogue || (window.GameData.tables && window.GameData.tables.dialogue))) || [];
 const match = rows.find(r => String(r.line_id || r.cue_id || "").trim().toUpperCase() === target);
 if (match && match.dialogue_text) return String(match.dialogue_text).trim();
 return fallbackText;
};

// ==================== VOICE-LINE PLAYBACK & COMBAT-PAUSE HELPERS ====================
let _activeVoiceAudio = null;
let _activeVoiceSource = null;
let _activeVoicePromise = null;
let _activeVoiceDone = null;
let _activeVoiceTimer = null;
const _voiceBufferCache = {};

window.isVoicePlaying = function () {
 if (_activeVoiceSource) return true;
 return Boolean(_activeVoiceAudio && !_activeVoiceAudio.paused && !_activeVoiceAudio.ended);
};

window.stopVoiceLine = function () {
 if (_activeVoiceTimer) { clearTimeout(_activeVoiceTimer); _activeVoiceTimer = null; }
 if (_activeVoiceSource) {
  try { _activeVoiceSource.onended = null; _activeVoiceSource.stop(); _activeVoiceSource.disconnect(); } catch (_) {}
  _activeVoiceSource = null;
 }
 if (_activeVoiceAudio) {
  try { _activeVoiceAudio.pause(); _activeVoiceAudio.currentTime = 0; } catch (_) {}
  _activeVoiceAudio = null;
 }
 if (typeof _activeVoiceDone === "function") {
  const done = _activeVoiceDone;
  _activeVoiceDone = null;
  done();
 }
 _activeVoicePromise = null;
};

// Exact voice files present in assets/audio/voice/ (v7.7.26 — zero-404 fast path + ia_074.mp3 typo alias)
const KNOWN_VOICE_FILES = new Set([
 "barn_b1_1", "barn_b1_2", "barn_b1_3",
 "barn_b2_1", "barn_b2_2", "barn_b2_3",
 "barn_b3_1", "barn_b3_2", "barn_b3_3",
 "barn_b4_1", "barn_b4_2", "barn_b4_3",
 "barn_b5_1", "barn_b5_2", "barn_b5_3",
 "dia_020", "dia_021", "dia_022",
 "dia_060", "dia_061", "dia_062",
 "dia_066", "dia_067", "dia_068",
 "dia_072", "dia_073", "dia_074", "ia_074",
 "dia_078", "dia_079", "dia_080",
 "dia_084", "dia_085", "dia_086",
 "orin_haven_b1", "orin_haven_b2", "orin_haven_b3", "orin_haven_b4", "orin_haven_b5",
 "ped_b1", "ped_b2", "ped_b3", "ped_b4", "ped_b5",
 "sb01_intro", "sb01_p2", "sb01_defeat",
 "sb02_intro", "sb02_p2", "sb02_defeat",
 "sb03_intro", "sb03_p2", "sb03_defeat",
 "sb04_intro", "sb04_p2", "sb04_defeat"
]);

const VOICE_KEY_ALIASES = {
 dia_074: ["ia_074", "dia_074"],
 boss_b3_defeat: ["ia_074", "dia_074"],
 ped_b2: ["ped_b2", "ped_b1"],
 ped_b3: ["ped_b3", "ped_b1"],
 ped_b4: ["ped_b4", "ped_b1"],
 ped_b5: ["ped_b5", "ped_b1"]
};

window.resolveVoiceCandidatePaths = function (lineIdOrList, opts = {}) {
 const rawInputs = Array.isArray(lineIdOrList) ? lineIdOrList.slice() : [lineIdOrList];
 const keys = [];
 const pushKey = (v) => {
  if (!v) return;
  const clean = String(v).trim().replace(/\.mp3$/i, "").toLowerCase();
  if (!clean) return;
  if (VOICE_KEY_ALIASES[clean]) {
   VOICE_KEY_ALIASES[clean].forEach(ak => { if (!keys.includes(ak)) keys.push(ak); });
  } else if (!keys.includes(clean)) {
   keys.push(clean);
  }
 };

 const rows = (window.GameData && (window.GameData.dialogue || (window.GameData.tables && window.GameData.tables.dialogue))) || [];
 rawInputs.forEach(inp => {
  if (!inp) return;
  const targetUp = String(inp).trim().replace(/\.mp3$/i, "").toUpperCase();
  const byId = rows.find(r =>
   String(r.line_id || "").trim().toUpperCase() === targetUp ||
   String(r.cue_id || "").trim().toUpperCase() === targetUp
  );
  if (byId) {
   pushKey(byId.audio_file || byId.voice_file || byId.filename);
   pushKey(byId.line_id);
  }
  pushKey(inp);
 });

 if (opts && opts.matchText && rows.length > 0 && keys.length === 0) {
  const norm = (s) => String(s || "").replace(/^["'“”]+|["'“”]+$/g, "").replace(/[^a-z0-9]+/gi, " ").trim().toLowerCase();
  const needle = norm(opts.matchText);
  if (needle.length >= 12) {
   const prefix = needle.slice(0, 38);
   const byText = rows.find(r => {
    const dt = norm(r.dialogue_text || r.text || "");
    return dt && (dt === needle || dt.startsWith(prefix) || needle.startsWith(dt.slice(0, 38)));
   });
   if (byText) {
    pushKey(byText.audio_file || byText.voice_file || byText.filename);
    pushKey(byText.line_id);
   }
  }
 }

 // Only probe files that exist in KNOWN_VOICE_FILES (or explicit custom paths if opts.allowUnlisted is true)
 const validKeys = opts && opts.allowUnlisted
  ? keys
  : keys.filter(k => k.includes("/") || KNOWN_VOICE_FILES.has(k));

 const paths = [];
 validKeys.forEach(k => {
  if (k.includes("/")) {
   paths.push(k.endsWith(".mp3") ? k : `${k}.mp3`);
  } else {
   paths.push(`assets/audio/voice/${k}.mp3`);
  }
 });
 return Array.from(new Set(paths));
};

window.playVoiceLine = function (lineId, opts = {}) {
 const candidatePaths = window.resolveVoiceCandidatePaths(lineId, opts);
 if (!candidatePaths.length) return Promise.resolve(false);
 const sfxGain = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
 if ((saveData && (saveData.audioMuted || saveData.sfxMuted)) || sfxGain <= 0) {
  return Promise.resolve(false);
 }

 window.stopVoiceLine();
 const cacheKey = candidatePaths[0];
 const maxWaitMs = Math.max(1000, Number(opts.maxWaitMs || 15000));

 _activeVoicePromise = new Promise((resolve) => {
  let settled = false;
  const finish = (ok) => {
   if (settled) return;
   settled = true;
   if (_activeVoiceTimer) { clearTimeout(_activeVoiceTimer); _activeVoiceTimer = null; }
   if (_activeVoiceSource) {
    try { _activeVoiceSource.onended = null; _activeVoiceSource.disconnect(); } catch (_) {}
    _activeVoiceSource = null;
   }
   if (_activeVoiceAudio) {
    _activeVoiceAudio.onended = null;
    _activeVoiceAudio.onerror = null;
    _activeVoiceAudio = null;
   }
   _activeVoiceDone = null;
   _activeVoicePromise = null;
   if (window.AudioEngine && typeof window.AudioEngine.setDucked === "function") {
    window.AudioEngine.setDucked(false);
   }
   resolve(Boolean(ok));
  };

  _activeVoiceDone = () => finish(false);
  _activeVoiceTimer = setTimeout(() => finish(false), maxWaitMs);

  const playHtmlFallback = (pIdx = 0) => {
   if (settled || pIdx >= candidatePaths.length) { finish(false); return; }
   try {
    const audio = new Audio(candidatePaths[pIdx]);
    audio.preload = "auto";
    audio.volume = Math.max(0, Math.min(1, sfxGain));
    _activeVoiceAudio = audio;
    if (window.AudioEngine && typeof window.AudioEngine.setDucked === "function") {
     window.AudioEngine.setDucked(true);
    }
    audio.onended = () => finish(true);
    audio.onerror = () => playHtmlFallback(pIdx + 1);
    const p = audio.play();
    if (p && typeof p.catch === "function") {
     p.catch(() => playHtmlFallback(pIdx + 1));
    }
   } catch (_) {
    playHtmlFallback(pIdx + 1);
   }
  };

  const ctx = getSharedSfxAudioCtx();
  if (ctx) {
   const startDecoded = (decoded) => {
    if (settled || !decoded) return;
    const runSrc = () => {
     if (settled) return;
     try {
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = decoded;
      gain.gain.value = Math.max(0, Math.min(1, sfxGain));
      src.connect(gain);
      gain.connect(ctx.destination);
      _activeVoiceSource = src;
      if (window.AudioEngine && typeof window.AudioEngine.setDucked === "function") {
       window.AudioEngine.setDucked(true);
      }
      src.onended = () => finish(true);
      src.start(0);
     } catch (_) {
      playHtmlFallback(0);
     }
    };
    if (ctx.state === "suspended" || ctx.state === "interrupted") {
     ctx.resume().then(runSrc).catch(() => playHtmlFallback(0));
    } else {
     runSrc();
    }
   };

   const tryFetchCandidate = (idx) => {
    if (idx >= candidatePaths.length) return Promise.reject(new Error("No voice file matched"));
    return fetch(candidatePaths[idx]).then(res => {
     if (!res.ok) throw new Error("404");
     return res.arrayBuffer();
    }).catch(() => tryFetchCandidate(idx + 1));
   };

   if (_voiceBufferCache[cacheKey]) {
    startDecoded(_voiceBufferCache[cacheKey]);
   } else {
    tryFetchCandidate(0)
     .then((arr) => ctx.decodeAudioData(arr))
     .then((decoded) => {
      _voiceBufferCache[cacheKey] = decoded;
      startDecoded(decoded);
     })
     .catch(() => finish(false));
   }
  } else {
   playHtmlFallback(0);
  }
 });

 return _activeVoicePromise;
};

window.waitForVoiceLine = function (maxWaitMs = 15000) {
 if (!_activeVoicePromise) return Promise.resolve();
 return new Promise((resolve) => {
  let done = false;
  const finish = () => {
   if (done) return;
   done = true;
   clearTimeout(timer);
   resolve();
  };
  const timer = setTimeout(finish, Math.max(500, Number(maxWaitMs || 15000)));
  _activeVoicePromise.then(finish, finish);
 });
};



// ==================== SAVE / LOAD PERSISTENCE ====================
function normalizeSave(raw) {
 const base = createDefaultSave();
 if (!raw || typeof raw !== "object") return base;
 const merged = Object.assign(base, raw);

 if (!merged.pendingModifiers || typeof merged.pendingModifiers !== "object") {
 merged.pendingModifiers = Object.assign({}, base.pendingModifiers);
 } else {
 merged.pendingModifiers = Object.assign({}, base.pendingModifiers, merged.pendingModifiers);
 }

 if (!Array.isArray(merged.party) || merged.party.length !== 4) {
 merged.party = base.party;
 } else {
 merged.party.forEach((h, i) => {
 const defHero = base.party[i];
 h.id = h.id || defHero.id;
 h.hero_id = h.hero_id || defHero.hero_id;
 h.name = h.name || defHero.name;
 h.title = h.title || defHero.title;
 h.primary_element = defHero.primary_element;
 h.secondary_element = defHero.secondary_element;
 h.sub_element = defHero.sub_element;
 h.elements = defHero.elements;
 h.portrait = PORTRAIT_MAP[h.id.toLowerCase()] || defHero.portrait;
 if (!h.weaponId) h.weaponId = defHero.weaponId;
 if (!h.armor || typeof h.armor !== "object") h.armor = {};
 h.relics = Array.isArray(h.relics) ? [h.relics[0] || null, h.relics[1] || null] : [null, null];
 h.summonStoneId = h.summonStoneId ? String(h.summonStoneId).trim() : null;
 if (!Array.isArray(h.statuses)) h.statuses = [];
 });
 }

 if (Array.isArray(merged.equippedRelics) && merged.equippedRelics.some(Boolean)) {
 const anyHeroHasRelic = merged.party.some(h => Array.isArray(h.relics) && h.relics.some(Boolean));
 if (!anyHeroHasRelic) {
 const legacyQueue = merged.equippedRelics.filter(Boolean);
 let qIdx = 0;
 for (let hi = 0; hi < merged.party.length && qIdx < legacyQueue.length; hi++) {
 for (let si = 0; si < 2 && qIdx < legacyQueue.length; si++) {
 if (!merged.party[hi].relics[si]) merged.party[hi].relics[si] = legacyQueue[qIdx++];
 }
 }
 }
 merged.equippedRelics = [];
 }
 const seenSummonStones = new Set();
 merged.party.forEach(h => {
  if (h.summonStoneId) {
   const sUp = String(h.summonStoneId).trim().toUpperCase();
   if (seenSummonStones.has(sUp)) h.summonStoneId = null;
   else seenSummonStones.add(sUp);
  }
 });
 const seenEquippedRelics = new Set();
 merged.party.forEach(h => {
 h.relics = [h.relics[0] || null, h.relics[1] || null].map(rid => {
 if (!rid) return null;
 const up = String(rid).trim().toUpperCase();
 if (seenEquippedRelics.has(up)) return null;
 seenEquippedRelics.add(up);
 return rid;
 });
 });

 if (!merged.inventory || typeof merged.inventory !== "object") merged.inventory = base.inventory;
 if (!merged.inventory.consumables || Array.isArray(merged.inventory.consumables)) merged.inventory.consumables = Object.assign({}, base.inventory.consumables);
 if (!Array.isArray(merged.inventory.weapons)) merged.inventory.weapons = base.inventory.weapons.slice();
 if (!Array.isArray(merged.inventory.armor)) merged.inventory.armor = [];
 if (!Array.isArray(merged.inventory.relics)) merged.inventory.relics = [];
 if (!Array.isArray(merged.inventory.summons)) merged.inventory.summons = [];
 if (!merged.summonsUnlocked || typeof merged.summonsUnlocked !== "object") merged.summonsUnlocked = {};
 if (!merged.starchartMastery || typeof merged.starchartMastery !== "object") merged.starchartMastery = {};
 if (merged.starManuscripts && typeof merged.starManuscripts !== "object") merged.starManuscripts = null;
 if (!merged.inventory.cookedMeals || typeof merged.inventory.cookedMeals !== "object") merged.inventory.cookedMeals = {};

 if (Array.isArray(merged.armoryUnlocked)) {
 const map = Object.assign({}, base.armoryUnlocked);
 merged.armoryUnlocked.forEach(id => { if (id) map[id] = true; });
 merged.armoryUnlocked = map;
 } else if (!merged.armoryUnlocked || typeof merged.armoryUnlocked !== "object") {
 merged.armoryUnlocked = Object.assign({}, base.armoryUnlocked);
 }

 if (!merged.slotTemper || typeof merged.slotTemper !== "object") merged.slotTemper = {};
 if (!merged.bossesDefeated || typeof merged.bossesDefeated !== "object") merged.bossesDefeated = {};
 if (!merged.lootedChests || typeof merged.lootedChests !== "object") merged.lootedChests = {};
 if (!Array.isArray(merged.unlockedRecipes) || merged.unlockedRecipes.length === 0) merged.unlockedRecipes = ["rec_hearthwood_stew"];
 if (!merged.ingredients || typeof merged.ingredients !== "object") merged.ingredients = {};
 if (!merged.superbossMaterials || typeof merged.superbossMaterials !== "object") merged.superbossMaterials = {};
 merged.neonProtocolForgedCount = Math.max(0, Number(merged.neonProtocolForgedCount || 0));
 merged.mimicFoodCount = Math.max(0, Number(merged.mimicFoodCount || 0));
 if (!merged.seenCutins || typeof merged.seenCutins !== "object") merged.seenCutins = {};
 if (!merged.otherRealmUnlocks || typeof merged.otherRealmUnlocks !== "object") merged.otherRealmUnlocks = {};
 if (!merged.otherRealmDefeated || typeof merged.otherRealmDefeated !== "object") merged.otherRealmDefeated = {};
 if (!merged.eventsDiscovered || typeof merged.eventsDiscovered !== "object") merged.eventsDiscovered = {};
 if (!merged.orinRiddlesSolved || typeof merged.orinRiddlesSolved !== "object") merged.orinRiddlesSolved = {};
 merged.owlWins = Math.max(0, Number(merged.owlWins || 0));
 merged.owlBestStreak = Math.max(0, Number(merged.owlBestStreak || 0));
 merged.owlTieWins = Math.max(0, Number(merged.owlTieWins || 0));
 merged.owlHighStakeWins = Math.max(0, Number(merged.owlHighStakeWins || 0));
 merged.starchartRingsSolved = Math.max(0, Number(merged.starchartRingsSolved || 0));
 if (!merged.enemiesEncountered || typeof merged.enemiesEncountered !== "object") merged.enemiesEncountered = {};
 if (!merged.runFlags || typeof merged.runFlags !== "object") merged.runFlags = { bloodPactSigned: false, orinHintsShown: {} };
 if (!merged.runFlags.orinHintsShown || typeof merged.runFlags.orinHintsShown !== "object") merged.runFlags.orinHintsShown = {};
 merged.musicVolume = Math.max(0, Math.min(100, Number(merged.musicVolume ?? merged.masterVolume ?? 100)));
 merged.sfxVolume = Math.max(0, Math.min(100, Number(merged.sfxVolume ?? 100)));
 merged.combatSpeed = [1, 2, 3, 4].includes(Number(merged.combatSpeed)) ? Number(merged.combatSpeed) : 1;
 merged.cutinOncePerRun = false;
 if (!merged.difficultyId || !window.isDifficultyUnlocked(merged.difficultyId, merged)) merged.difficultyId = "diff_standard";

 merged.boardIndex = Number(merged.boardIndex) || 1;
 merged.tileIndex = Number(merged.tileIndex) || 1;
 merged.level = Math.min(25, Math.max(1, Number(merged.level) || 1));
 merged.xp = Math.min(4575, Math.max(0, Math.floor(Number(merged.xp) || 0)));
 merged.xpCarry = Math.max(0, Math.min(0.9999, Math.round((Number(merged.xpCarry) || 0) * 10000) / 10000));
 merged.rubies = Math.min(9999999, Math.max(0, Math.floor(Number(merged.rubies ?? 150))));
 return merged;
}

function bindSaveGlobals(obj) {
 saveData = obj;
 window.saveData = saveData;
 window.GameState = saveData;
 window.gameState = saveData;
}

function writeLocalSave(dataObj) {
 if (dataObj) bindSaveGlobals(normalizeSave(dataObj));
 try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); } catch (e) {}
 if (window.CloudSave && typeof window.CloudSave.scheduleSaveToCloud === "function") {
 window.CloudSave.scheduleSaveToCloud(saveData);
 }
 updateContinueButton();
}
window.writeLocalSave = writeLocalSave;
window.saveGame = () => writeLocalSave(saveData);

function readLocalSave() {
 try {
 const raw = localStorage.getItem(SAVE_KEY);
 if (!raw) return null;
 return normalizeSave(JSON.parse(raw));
 } catch (e) { return null; }
}

function updateContinueButton() {
 const btn = document.getElementById("btn-continue");
 if (!btn) return;
 btn.disabled = !readLocalSave();
}


// ==================== V7.3 CROSS-TIER 2 / 4 / 6 / 9 ARMOR SET BONUS ENGINE & ORIN'S KEYSTONE ====================
window.partyHasOrinKeystone = function (sdObj = null) {
 const sd = sdObj || saveData;
 if (!sd) return false;
 const eqList = typeof window.getAllPartyEquippedRelicIds === "function"
  ? window.getAllPartyEquippedRelicIds(sd)
  : [];
 const norm = eqList.map(r => String(r || "").trim().toUpperCase());
 if (norm.includes("REL_ORIN_KEYSTONE") || norm.includes("REL_38") || norm.includes("REL_ORIN_01")) return true;
 if (sd.equippedRelics && Array.isArray(sd.equippedRelics)) {
  if (sd.equippedRelics.some(r => ["REL_ORIN_KEYSTONE", "REL_38", "REL_ORIN_01"].includes(String(r || "").trim().toUpperCase()))) return true;
 }
 return Boolean(sd.armoryUnlocked && sd.armoryUnlocked.REL_ORIN_KEYSTONE_ACTIVE);
};

window.getCanonicalSetBonusTexts = function (heroShortId, tierNum, rowFallback = null) {
 const h = String(heroShortId || "").toLowerCase().replace(/^hero_/, "");
 const t = Math.max(1, Math.min(13, Number(tierNum || 1)));
 if (rowFallback && rowFallback.set_bonus_9pc) {
  return {
   b2: rowFallback.set_bonus_2pc || "",
   b4: rowFallback.set_bonus_4pc || "",
   b6: rowFallback.set_bonus_6pc || "",
   b9: rowFallback.set_bonus_9pc || ""
  };
 }
 const role = { 1: "Stat/Tempo", 2: "Trigger/Utility", 0: "Status/Synergy" }[t % 3];
 if (h === "gen" || h === "gen") {
  if (t <= 8) {
   if (role === "Stat/Tempo") return {
    b2: `+${5 + t}% INT & +${3 + Math.floor(t / 2)}% SPD`,
    b4: `+${8 + t * 2}% Water/Wind DMG & +${6 + t}% Crit Chance`,
    b6: `+${16 + t * 2}% Crit DMG; first skill each combat costs 0 MP`,
    b9: t <= 4 ? "Windwalker Opener: Turn 1 grants +25% SPD & +15% EVA for 2 rounds; basic attacks strike twice at 50% DMG" : `Cyclone Tempo: Start battle with +25% SPD; gain +${3 + Math.floor(t / 2)}% INT & SPD per turn (max 5 stacks)`
   };
   if (role === "Trigger/Utility") return {
    b2: `+${5 + t}% EVA & +${6 + t}% ACC`,
    b4: `Skills refund +${8 + t}% Max MP on Crit & +${10 + t}% Water/Wind DMG`,
    b6: `Crits apply [Freeze] (2 rounds) & grant +${10 + Math.floor(t / 2)} Limit Gauge`,
    b9: t <= 4 ? "Rime Volley: Crits have a 35% chance to inflict [Blind] (2 rounds) and refund 15% Max MP" : "Glacial Reset: Exploiting a Water/Wind weakness refunds 15% MP & +15 Limit Gauge"
   };
   return {
    b2: `+${10 + t * 2}% DMG vs Frozen/Blinded targets`,
    b4: `Attacks & skills have a ${15 + t * 2}% chance to inflict [Freeze] (1 round)`,
    b6: `Freezes last +1 round; Shatter hits deal +${18 + t * 2}% bonus Water/Wind DMG`,
    b9: t <= 4 ? "Mistshroud Shatter: Hitting a Frozen target deals +25% bonus Water DMG and grants +10% EVA (2 rounds)" : `Runed Gale Shatter: Hitting a Frozen target triggers a bonus strike for ${22 + t * 2}% Water/Wind DMG`
   };
  }
  if (t === 9) return {
   b2: "+14% EVA & +12% ACC",
   b4: "Crits inflict [Blind] (2 rounds) & +24% Water/Wind DMG",
   b6: "Party gains +12% EVA; dodging an attack restores 10% MP & +8 Limit Gauge",
   b9: "Sovereign Whiteout: Grant all allies +20% EVA; every enemy miss fires an automatic 35% Water/Wind ice-shard counter and builds +6 Limit Gauge"
  };
  if (t === 10) return {
   b2: "+15% INT & +10% SPD",
   b4: "+28% Water/Wind DMG; Water skills cleanse [Burn]/[Irradiate] on self and 1 ally",
   b6: "+34% Crit DMG; cleansing or applying [Freeze] grants +12 Limit Gauge",
   b9: "Astral Thermal-Zero: Water/Wind Crits extinguish enemy buffs, cleanse party [Burn] DoTs into Radiant Regen, and grant [Haste]"
  };
  if (t === 11) return {
   b2: "Start battle with +15% EVA & a 15% Max HP Frost Veil Shield",
   b4: "+28% Water/Wind DMG; [Freeze] or [Chill] reduces boss outgoing DMG by 12%",
   b6: "Crits refresh a 16% Max HP Frost Veil on Gen and the lowest-HP ally",
   b9: "Celestial Aurora Veil: While any ally is shielded, party takes -18% AoE/Ultimate DMG; once per battle, negate 50% of a lethal boss nuke and apply [Freeze]"
  };
  if (t === 12) return {
   b2: "+32% DMG vs Frozen/Debuffed targets",
   b4: "Water/Wind attacks ignore 20% M.DEF/P.DEF; Nat 18-20 rolls count as Super-Crits",
   b6: "+40% Crit DMG; Super-Crits feed +12 Limit Gauge to the entire party",
   b9: "Primordial Tempest Loop: Casting Gen's Limit Break grants an immediate free bonus turn, shreds enemy DEF/M.DEF, and refunds +25 Limit Gauge"
  };
  return {
   b2: "+18% INT & +12% SPD",
   b4: "+32% Water/Wind DMG & +25% potency to weapon's MASTERED ability",
   b6: "+45% Crit DMG; Crits apply [Freeze] & [Blind] (2 rounds) and grant [Haste]",
   b9: "Seraphic North-Wind Apex: Gain +6% INT/SPD/EVA/Crit DMG per turn (max 6 stacks); Frozen/Blinded foes take +35% DMG, shatter on Crit, and survive lethal once at 1 HP"
  };
 }
 if (h === "mal") {
  if (t <= 8) {
   if (role === "Stat/Tempo") return {
    b2: `+${5 + t}% STR & +${4 + Math.floor(t / 2)}% Crit Chance`,
    b4: `+${8 + t * 2}% Fire/Holy DMG & +${6 + t}% P.DEF`,
    b6: `+${16 + t * 2}% Crit DMG; ignore ${10 + t}% enemy P.DEF`,
    b9: t <= 4 ? "Sunlit Vanguard: Turn 1 attack is a guaranteed Crit dealing +25% Fire/Holy DMG" : `Brimstone Ramp: Gain +${3 + Math.floor(t / 2)}% STR & Crit DMG per turn (max 5 stacks); ignore 15% P.DEF`
   };
   if (role === "Trigger/Utility") return {
    b2: `Start battle with +${12 + t} Limit Gauge & +${5 + Math.floor(t / 2)}% P.DEF`,
    b4: `Taking a hit grants +${4 + Math.floor(t / 3)} Limit Gauge; +${10 + t}% Fire/Holy DMG`,
    b6: `Crits restore ${8 + t}% Max HP & apply [Irradiate] (3 rounds)`,
    b9: t <= 4 ? "Iron-Forged Grit: Below 50% HP, gain +20% STR & +15% Lifesteal on Fire/Holy skills" : "Halo Undying: Once per battle, survive lethal damage at 1 HP and heal 25% Max HP"
   };
   return {
    b2: `+${12 + t * 2}% Irradiate DoT Potency & +${8 + t}% DMG vs Irradiated`,
    b4: "Crits (and Nat 1/20) apply [Irradiate] (3 rounds); +10% Fire/Holy DMG",
    b6: `Solar Flare: Hitting an Irradiated target triggers an instant burn tick for ${15 + t * 2}% DMG`,
    b9: t <= 4 ? "Cinderplate Detonation: Crits against Irradiated foes trigger an extra 50% Solar burst" : `Sanctum Pyre: Irradiated targets have -15% P.DEF and take +${20 + t * 2}% Crit DMG`
   };
  }
  if (t === 9) return {
   b2: "Start battle with +20 Limit Gauge & +10% P.DEF",
   b4: "Each hit taken grants +5 Limit Gauge & +3% STR (stacks up to 8 times per round)",
   b6: "+32% Fire/Holy DMG; Holy attacks never miss regardless of enemy EVA or [Blind]",
   b9: "Sovereign Solar Retribution: Multi-hit barrages fuel Mal—each hit taken restores 4% Max HP, grants +7 Limit Gauge, and unleashes a 45% Holy Nova after 5+ hits"
  };
  if (t === 10) return {
   b2: "+16% STR & +25% Fire/Burn Resistance",
   b4: "+28% Holy/Fire DMG; incoming [Burn] ticks heal Mal for 20% instead of dealing DMG",
   b6: "+36% Crit DMG; Holy skills deal +30% bonus DMG against Fire-aligned or Burning bosses",
   b9: "Astral Corona Conversion: Reduce incoming Fire DMG to the party by 25%; absorb [Burn] on Mal into +8% STR stacks (max 5) and ignore Fire resistance"
  };
  if (t === 11) return {
   b2: "+18% Max HP & +12% P.DEF",
   b4: "+28% Fire/Holy DMG; gain a 20% Max HP Solar Ward whenever casting a Holy skill",
   b6: "Crits heal the party for 10% of DMG dealt; overhealing converts into up to 15% Max HP Shield",
   b9: "Celestial Phoenix Rebirth: Once per battle, when lethal damage hits, Mal revives at 50% Max HP, grants allies a 20% Max HP Phoenix Shield, and gains +50 Limit Gauge"
  };
  if (t === 12) return {
   b2: "+35% Irradiate Potency & ignore 15% enemy P.DEF",
   b4: "Attacks shred 10% enemy P.DEF (up to 30%) & strip 1 enemy buff on Crit",
   b6: "+42% Crit DMG; Crits against debuffed/shredded bosses grant +15 Limit Gauge",
   b9: "Primordial Core-Breaker: Ignore 35% enemy P.DEF; casting Mal's Limit Break detonates [Irradiate] for 250% ATK DMG and grants all other allies +25 Limit Gauge"
  };
  return {
   b2: "+18% STR & +12% Crit Chance",
   b4: "+32% Fire/Holy DMG & +25% potency to weapon's MASTERED ability",
   b6: "+48% Crit DMG; Crits apply [Irradiate] (3 rounds), ignore 20% DEF, & grant +15 Limit Gauge",
   b9: "Seraphic Eternal-Flame Apex: Gain +6% STR/P.DEF/Crit DMG per turn (max 6 stacks); survive lethal once at 1 HP with +100 Limit Gauge & guaranteed Super-Crit next turn"
  };
 }
 if (h === "beefstew" || h === "bee") {
  if (t <= 8) {
   if (role === "Stat/Tempo") return {
    b2: `+${7 + t}% Max HP & +${5 + Math.floor(t / 2)}% P.DEF`,
    b4: `+${8 + t * 2}% Earth/Lightning DMG & +${8 + t}% Shield Mitigation`,
    b6: `+${12 + t}% DMG Reduction while above 50% HP`,
    b9: t <= 4 ? "Stormplate Bulwark: Gain +15% P.DEF/M.DEF and taunt single-target hits on Rounds 1–2" : `Bastion Monolith: Gain +${4 + Math.floor(t / 3)}% P.DEF & Max HP Shield per turn (max 5 stacks)`
   };
   if (role === "Trigger/Utility") return {
    b2: `Start battle with a ${10 + t * 2}% Max HP Earth Shield`,
    b4: `Crits grant a ${8 + t}% Max HP Earth Shield & cleanse 1 debuff`,
    b6: `While shielded, take -${12 + t}% incoming DMG and gain +${6 + Math.floor(t / 2)} Limit Gauge when hit`,
    b9: t <= 4 ? "Bull-Hide Stand: First time Shield breaks each battle, instantly reform a 20% Max HP Shield" : "Arcane Bastion Guard: Once per battle, survive lethal damage at 1 HP with a 25% Max HP Earth Shield"
   };
   return {
    b2: `While shielded, deal +${10 + t}% Earth/Lightning DMG`,
    b4: `25% chance when hit to reflect ${12 + t * 2}% of damage taken as Lightning DMG`,
    b6: `Tectonic Thorns: Reflect ${18 + t * 2}% incoming DMG while shielded; +15% Shock chance`,
    b9: t <= 4 ? "Granite Counter: Whenever your Earth Shield absorbs a hit, counterattack for 30% Earth DMG" : `Fulgarite Discharge: Breaking or refreshing an Earth Shield zaps all foes for ${25 + t * 2}% Lightning DMG`
   };
  }
  if (t === 9) return {
   b2: "+18% Max HP & flat -10% multi-hit projectile DMG taken",
   b4: "Start battle with a 25% Max HP Earth Shield; each hit taken grants +4% P.DEF (max 8 stacks)",
   b6: "Lightning Rod: Intercept 35% of stray multi-hit barrages aimed at allies while shielded",
   b9: "Sovereign Titan Fortress: Reduce every hit of multi-hit attacks by 30%; every 3 hits absorbed triggers a party-wide 10% Max HP Earth Shield & +10 Limit Gauge"
  };
  if (t === 10) return {
   b2: "Start battle with a 24% Max HP Earth Shield & +25% DoT Mitigation",
   b4: "While shielded, Beefstew and allies resist new [Burn] & [Void Hex] stacks",
   b6: "+25% DMG Reduction; gaining an Earth Shield cleanses 2 DoTs from the party",
   b9: "Astral Obsidian Carapace: Convert 50% of prevented Fire/DoT damage into bonus Earth/Lightning ATK; party takes -25% DoT DMG and gains +20% M.DEF"
  };
  if (t === 11) return {
   b2: "Start battle with a 30% Max HP Earth Shield",
   b4: "+25% Shield Mitigation; Earth Shields created by Beefstew are 30% stronger",
   b6: "Over-shielding Beefstew spills 50% of excess Shield over to all party members",
   b9: "Celestial Colossus Aegis: Any single hit dealing >60% Max HP is reduced by 35% while shielded, and once per battle allies survive a lethal boss nuke at 1 HP"
  };
  if (t === 12) return {
   b2: "While shielded, deal +24% Earth/Lightning DMG & +15% Shield Bash Potency",
   b4: "Earth/Lightning attacks add 25% of Beefstew's P.DEF & Shield value as bonus DMG",
   b6: "Crits apply [Void Hex] (-25% DEF/M.RES, 2 rounds) and grant +12 Limit Gauge",
   b9: "Primordial Core-Stone Tremor: Casting Beefstew's Limit Break grants the party a 35% Max HP Earth Shield, stuns foes, and feeds +25 Limit Gauge to all allies"
  };
  return {
   b2: "+22% Max HP & +15% P.DEF",
   b4: "+30% Earth/Lightning DMG, +25% Shield Mitigation, & +25% MASTERED weapon potency",
   b6: "+32% DMG Reduction; Crits grant a 25% Max HP Earth Shield to self & 15% to allies, plus cleanse 1 debuff",
   b9: "Seraphic Earth-Fortress Apex: Gain +6% HP/P.DEF/M.DEF per turn (max 6 stacks); start battle with a 35% Party Earth Shield, reflect 35% DMG, and survive lethal once at 1 HP"
  };
 }
 // Lambchop
 if (t <= 8) {
  if (role === "Stat/Tempo") return {
   b2: `+${5 + t}% INT & +${5 + t}% WIS`,
   b4: `+${8 + t * 2}% Dark/Void DMG & +${8 + t}% Debuff/DoT Potency`,
   b6: `+${12 + t}% Magic Pen & +${6 + Math.floor(t / 2)}% Crit Chance`,
   b9: t <= 4 ? "Voidweave Surge: First Dark/Void spell costs 0 MP and applies +1 round debuff duration" : `Eclipse Momentum: Gain +${3 + Math.floor(t / 2)}% INT/WIS & Magic Pen per turn (max 5 stacks)`
  };
  if (role === "Trigger/Utility") return {
   b2: `Restore +${4 + Math.floor(t / 2)}% Max MP per turn & +${5 + t}% WIS`,
   b4: `Crits restore ${10 + t}% Max MP & +${6 + Math.floor(t / 2)} Limit Gauge`,
   b6: `Cleanse 1 party debuff every 2 turns & +${12 + t}% Debuff Resistance`,
   b9: t <= 4 ? "Woolen Hex-Ward: Start battle with Null Ward; casting spells heals lowest ally for 8% Max HP" : `Abyssal Echo: ${16 + t}% chance for non-ultimate Dark/Void skills to double-cast at 50% power`
  };
  return {
   b2: `+${12 + t * 2}% Debuff/DoT Potency; DoTs last +1 round`,
   b4: `Heal party for ${6 + t}% of Dark/Void DoT & direct damage dealt`,
   b6: `Abyssal Siphon: +16% Magic Pen; enemies with 2+ debuffs take +${14 + t}% DMG`,
   b9: t <= 4 ? "Shadowsilk Drain: Enemies with 2+ DoTs deal -12% DMG and restore 8% MP to Lambchop per tick" : "Nether Harvest: Dark/Void Crits instantly tick active DoTs on the target for 40% DMG"
  };
 }
 if (t === 9) return {
  b2: "+14% INT/WIS & enemies hit by Dark/Void skills lose -10 ACC (2 rounds)",
  b4: "+26% Dark/Void DMG; apply [Slow] & [Blind] on Crit",
  b6: "Each enemy projectile miss against the party triggers a 20% Void backlash on the attacker",
  b9: "Sovereign Umbral Horizon: Cursed enemies suffer -20% ACC/SPD; multi-hit attacks against the party heal all allies for 4% Max HP per debuff on the boss"
 };
 if (t === 10) return {
  b2: "Restore +10% Max MP per turn & +25% Status/Burn Resistance",
  b4: "Every skill cast cleanses 1 [Burn]/DoT from all allies and grants +26% Dark/Void DMG",
  b6: "+28% Magic Pen; each cleansed debuff heals the party for 8% Max HP & grants +6 Limit Gauge",
  b9: "Astral Starless Inversion: Invert cleansed party [Burn]/DoT effects onto the enemy as [Irradiate]/[Void Hex] (+35% potency) and grant Null Ward"
 };
 if (t === 11) return {
  b2: "+16% WIS & enemies take +4% DMG / deal -4% DMG per active debuff (max 3)",
  b4: "+28% Dark/Void DMG; heal the entire party for 12% of all Dark/Void damage dealt",
  b6: "+30% Magic Pen; bosses with 3+ debuffs deal -20% Ultimate/Nuke damage",
  b9: "Celestial Twilight Dampener: Cursed bosses with 3+ debuffs lose -25% outgoing Ultimate DMG; excess siphon healing converts into a 25% Max HP Void Barrier for the party"
 };
 if (t === 12) return {
  b2: "+36% Debuff/DoT Potency; DoTs last +1 round",
  b4: "+30% Dark/Void DMG; Void skills strip 1 boss buff and convert it into +10% INT",
  b6: "+35% Magic Pen; double-cast triggers (25% chance) generate +15 Limit Gauge for all allies",
  b9: "Primordial Void-Singularity: Ignore 45% M.DEF; casting Lambchop's Limit Break double-casts her next skill for 0 MP, extends boss debuffs by +2 rounds, and grants allies +25 Limit Gauge"
 };
 return {
  b2: "+18% INT & +18% WIS",
  b4: "+34% Dark/Void DMG, +25% Debuff/DoT Potency, & +25% MASTERED weapon potency",
  b6: "+38% Magic Pen; Crits restore 20% Max MP, heal party 10% HP, & grant +15 Limit Gauge",
  b9: "Seraphic Silent-Void Apex: Gain +6% INT/WIS/Dark DMG per turn (max 6 stacks); 30% skill double-cast, grant all allies +15% Magic Pen, and survive lethal once at 1 HP"
 };
};

window.getHeroActiveArmorSets = function (hero, sdObj = null) {
 const sd = sdObj || saveData;
 if (!hero || !hero.armor || typeof hero.armor !== "object") return [];
 const armorCatalog = (window.GameData && (window.GameData.armor || (window.GameData.tables && window.GameData.tables.armor))) || [];
 const hasKeystone = window.partyHasOrinKeystone(sd);
 const shortId = String(hero.id || "").toLowerCase().replace(/^hero_/, "");
 const byPrefix = {};

 Object.values(hero.armor).forEach(eqId => {
  if (!eqId) return;
  const cleanId = String(eqId).trim();
  const eq = armorCatalog.find(a => String(a.item_id || a.armor_id || "").trim().toUpperCase() === cleanId.toUpperCase());
  const idUp = (eq ? (eq.item_id || eq.armor_id) : cleanId).toUpperCase();
  const parts = idUp.split("_");
  const prefix = parts.length >= 3 ? `${parts[0]}_${parts[1]}_${parts[2]}` : (eq && eq.set_name ? eq.set_name : idUp);
  if (!byPrefix[prefix]) {
   const tierMatch = prefix.match(/T(\d{1,2})/i);
   const tierNum = Number((eq && eq.tier_num) || (tierMatch ? tierMatch[1] : 1));
   byPrefix[prefix] = {
    prefix,
    heroShortId: shortId,
    tier: tierNum,
    setName: (eq && eq.set_name) || `${hero.name || shortId} T${tierNum} Set`,
    rawCount: 0,
    sampleRow: eq || null
   };
  }
  byPrefix[prefix].rawCount++;
 });

 const result = [];
 Object.values(byPrefix).forEach(entry => {
  const effCount = (entry.rawCount >= 1 && hasKeystone) ? Math.min(9, entry.rawCount + 1) : entry.rawCount;
  const texts = window.getCanonicalSetBonusTexts(shortId, entry.tier, entry.sampleRow);
  const thresholds = [];
  if (effCount >= 2) thresholds.push({ pieces: 2, text: texts.b2 });
  if (effCount >= 4) thresholds.push({ pieces: 4, text: texts.b4 });
  if (effCount >= 6) thresholds.push({ pieces: 6, text: texts.b6 });
  if (effCount >= 9) thresholds.push({ pieces: 9, text: texts.b9 });
  result.push({
   prefix: entry.prefix,
   heroShortId: shortId,
   tier: entry.tier,
   setName: entry.setName,
   rawPieces: entry.rawCount,
   effectivePieces: effCount,
   keystoneBoosted: Boolean(entry.rawCount >= 1 && hasKeystone && effCount > entry.rawCount),
   allTexts: texts,
   bonuses: thresholds
  });
 });

 result.sort((a, b) => (b.effectivePieces - a.effectivePieces) || (b.tier - a.tier));
 return result;
};

// Aggregates all active 2/4/6/9 cross-tier passive stats & combat triggers for a hero
window.getHeroSetBonusProfile = function (hero, sdObj = null) {
 const p = {
  activeSets: [],
  maxEffectivePieces: 0,
  highestActiveTier: 0,
  // Out-of-combat / sheet stat % & flat modifiers
  hpPct: 0, mpPct: 0, atkPct: 0, matkPct: 0, wisPct: 0, defPct: 0, mresPct: 0, spdPct: 0,
  evaFlat: 0, accFlat: 0,
  // Combat offensive modifiers
  bonusCritChance: 0,
  critDmgBonus: 0,
  waterWindDmgPct: 0,
  fireHolyDmgPct: 0,
  earthLightningDmgPct: 0,
  darkVoidDmgPct: 0,
  shieldedElemDmgPct: 0,
  vsFrozenBlindDmgPct: 0,
  vsIrradiatedDmgPct: 0,
  vsDebuffedDmgPct: 0,
  physDefIgnorePct: 0,
  magicPenPct: 0,
  allDefIgnorePct: 0,
  dotPotencyPct: 0,
  dotExtraRounds: 0,
  masteredWeaponAmpPct: 0,
  nat18SuperCrit: false,
  holyNeverMiss: false,
  holyVsFireBossBonusPct: 0,
  addDefShieldToDmgPct: 0,
  // Start-of-battle & per-turn hooks
  startShieldPct: 0,
  startPartyShieldPct: 0,
  startLbFlat: 0,
  startNullWardTurns: 0,
  startTauntRounds: 0,
  freeFirstSkill: false,
  turn1GuaranteedCritBonusPct: 0,
  turn1Windwalker: false,
  mpRegenTurnPct: 0,
  cleansePartyEvery2Turns: false,
  rampPerTurn: null, // { stats: [...], pct, maxStacks }
  // On-hit / On-crit / On-cast / On-LB hooks
  onHitFreezeChance: 0,
  freezeExtraRounds: 0,
  shatterBonusDmgPct: 0,
  shatterBonusStrikePct: 0,
  onCritFreezeRounds: 0,
  onCritBlindChance: 0,
  onCritIrradiateRounds: 0,
  onCritVoidHexRounds: 0,
  onCritSlowBlind: false,
  onCritMpRefundPct: 0,
  onCritHealSelfPct: 0,
  onCritPartyHealPct: 0,
  onCritSelfShieldPct: 0,
  onCritAllyShieldPct: 0,
  onCritFrostVeilPct: 0,
  onCritLbFlat: 0,
  onSuperCritPartyLbFlat: 0,
  onCritCleanseSelf: false,
  onCritHaste: false,
  onCritExtinguishBurnToRegen: false,
  solarFlareTickPct: 0,
  netherHarvestTickPct: 0,
  doubleCastChance: 0,
  doubleCastPartyLb: 0,
  darkVoidPartyLeechPct: 0,
  waterSkillCleanseBurn: false,
  everySkillCleanseBurn: false,
  cleanseInvertToEnemy: false,
  cleansePartyHealPct: 0,
  holySkillSolarWardPct: 0,
  spellHealLowestAllyPct: 0,
  stripBuffOnVoidOrCrit: false,
  // Defensive / Multi-hit / Superboss survival hooks
  dmgRedAbove50Pct: 0,
  dmgRedWhileShieldedPct: 0,
  flatDmgRedPct: 0,
  shieldMitigationPct: 0,
  shieldStrengthBonusPct: 0,
  overShieldSpillParty: false,
  dotMitigationPct: 0,
  burnHealsMal: false,
  partyFireDmgRedPct: 0,
  thornsReflectPct: 0,
  shieldBreakReformPct: 0,
  shieldAbsorbCounterPct: 0,
  fulgariteZapPct: 0,
  hitTakenLbFlat: 0,
  hitTakenStrStackPct: 0,
  hitTakenDefStackPct: 0,
  multiHitRedPct: 0,
  soveSolarRetribution: false,
  soveTitanFortress: false,
  soveWhiteoutCounter: false,
  soveUmbralHorizon: false,
  partyEvaAuraFlat: 0,
  partyMagicPenAuraPct: 0,
  antiNukeColossusAegis: false,
  antiNukeAuroraVeil: false,
  antiNukeTwilightDampener: false,
  cheatDeathSave: null, // { hpPct, shieldPct, partyShieldPct, lbGain, label }
  lbBonusEffect: null // "GEN_T12" | "MAL_T12" | "BEE_T12" | "LAM_T12"
 };
 if (!hero) return p;
 const sets = window.getHeroActiveArmorSets(hero, sdObj);
 p.activeSets = sets.filter(s => s.effectivePieces >= 2);
 sets.forEach(s => {
  if (s.effectivePieces > p.maxEffectivePieces) p.maxEffectivePieces = s.effectivePieces;
  if (s.effectivePieces >= 2 && s.tier > p.highestActiveTier) p.highestActiveTier = s.tier;
 });

 sets.forEach(s => {
  const c = s.effectivePieces;
  if (c < 2) return;
  const h = s.heroShortId;
  const t = s.tier;
  const role = { 1: "Stat/Tempo", 2: "Trigger/Utility", 0: "Status/Synergy" }[t % 3];

  if (h === "gen") {
   if (t <= 8) {
    if (role === "Stat/Tempo") {
     if (c >= 2) { p.matkPct += (5 + t) / 100; p.spdPct += (3 + Math.floor(t / 2)) / 100; }
     if (c >= 4) { p.waterWindDmgPct += (8 + t * 2) / 100; p.bonusCritChance += (6 + t) / 100; }
     if (c >= 6) { p.critDmgBonus += (16 + t * 2) / 100; p.freeFirstSkill = true; }
     if (c >= 9) {
      if (t <= 4) p.turn1Windwalker = true;
      else { p.spdPct += 0.15; p.rampPerTurn = { pct: (3 + Math.floor(t / 2)) / 100, max: 5, kind: "GEN_TEMPO" }; }
     }
    } else if (role === "Trigger/Utility") {
     if (c >= 2) { p.evaFlat += (5 + t); p.accFlat += (6 + t); }
     if (c >= 4) { p.onCritMpRefundPct += (8 + t) / 100; p.waterWindDmgPct += (10 + t) / 100; }
     if (c >= 6) { p.onCritFreezeRounds = Math.max(p.onCritFreezeRounds, 2); p.onCritLbFlat += (10 + Math.floor(t / 2)); }
     if (c >= 9) {
      if (t <= 4) { p.onCritBlindChance = Math.max(p.onCritBlindChance, 0.35); p.onCritMpRefundPct += 0.15; }
      else { p.onCritMpRefundPct += 0.15; p.onCritLbFlat += 15; }
     }
    } else {
     if (c >= 2) { p.vsFrozenBlindDmgPct += (10 + t * 2) / 100; }
     if (c >= 4) { p.onHitFreezeChance = Math.max(p.onHitFreezeChance, (15 + t * 2) / 100); }
     if (c >= 6) { p.freezeExtraRounds += 1; p.shatterBonusDmgPct += (18 + t * 2) / 100; }
     if (c >= 9) {
      if (t <= 4) { p.shatterBonusDmgPct += 0.25; p.evaFlat += 10; }
      else { p.shatterBonusStrikePct = Math.max(p.shatterBonusStrikePct, (22 + t * 2) / 100); }
     }
    }
   } else if (t === 9) {
    if (c >= 2) { p.evaFlat += 14; p.accFlat += 12; }
    if (c >= 4) { p.onCritBlindChance = 1.0; p.waterWindDmgPct += 0.24; }
    if (c >= 6) { p.partyEvaAuraFlat += 12; }
    if (c >= 9) { p.partyEvaAuraFlat += 8; p.soveWhiteoutCounter = true; }
   } else if (t === 10) {
    if (c >= 2) { p.matkPct += 0.15; p.spdPct += 0.10; }
    if (c >= 4) { p.waterWindDmgPct += 0.28; p.waterSkillCleanseBurn = true; }
    if (c >= 6) { p.critDmgBonus += 0.34; p.onCritLbFlat += 12; }
    if (c >= 9) { p.onCritExtinguishBurnToRegen = true; p.onCritHaste = true; }
   } else if (t === 11) {
    if (c >= 2) { p.evaFlat += 15; p.startShieldPct += 0.15; }
    if (c >= 4) { p.waterWindDmgPct += 0.28; }
    if (c >= 6) { p.onCritFrostVeilPct = Math.max(p.onCritFrostVeilPct, 0.16); }
    if (c >= 9) { p.antiNukeAuroraVeil = true; }
   } else if (t === 12) {
    if (c >= 2) { p.vsFrozenBlindDmgPct += 0.32; p.vsDebuffedDmgPct += 0.20; }
    if (c >= 4) { p.allDefIgnorePct += 0.20; p.nat18SuperCrit = true; }
    if (c >= 6) { p.critDmgBonus += 0.40; p.onSuperCritPartyLbFlat += 12; }
    if (c >= 9) { p.lbBonusEffect = "GEN_T12"; }
   } else if (t === 13) {
    if (c >= 2) { p.matkPct += 0.18; p.spdPct += 0.12; }
    if (c >= 4) { p.waterWindDmgPct += 0.32; p.masteredWeaponAmpPct += 0.25; }
    if (c >= 6) { p.critDmgBonus += 0.45; p.onCritFreezeRounds = Math.max(p.onCritFreezeRounds, 2); p.onCritBlindChance = 1.0; p.onCritHaste = true; }
    if (c >= 9) {
     p.vsFrozenBlindDmgPct += 0.35;
     p.shatterBonusStrikePct = Math.max(p.shatterBonusStrikePct, 0.35);
     p.rampPerTurn = { pct: 0.06, max: 6, kind: "SERAPHIC_GEN" };
     p.cheatDeathSave = { hpPct: 0.01, shieldPct: 0.20, partyShieldPct: 0, lbGain: 25, label: "Seraphic North-Wind Apex" };
    }
   }
  } else if (h === "mal") {
   if (t <= 8) {
    if (role === "Stat/Tempo") {
     if (c >= 2) { p.atkPct += (5 + t) / 100; p.bonusCritChance += (4 + Math.floor(t / 2)) / 100; }
     if (c >= 4) { p.fireHolyDmgPct += (8 + t * 2) / 100; p.defPct += (6 + t) / 100; }
     if (c >= 6) { p.critDmgBonus += (16 + t * 2) / 100; p.physDefIgnorePct += (10 + t) / 100; }
     if (c >= 9) {
      if (t <= 4) p.turn1GuaranteedCritBonusPct = 0.25;
      else { p.physDefIgnorePct += 0.15; p.rampPerTurn = { pct: (3 + Math.floor(t / 2)) / 100, max: 5, kind: "MAL_RAMP" }; }
     }
    } else if (role === "Trigger/Utility") {
     if (c >= 2) { p.startLbFlat += (12 + t); p.defPct += (5 + Math.floor(t / 2)) / 100; }
     if (c >= 4) { p.hitTakenLbFlat += (4 + Math.floor(t / 3)); p.fireHolyDmgPct += (10 + t) / 100; }
     if (c >= 6) { p.onCritHealSelfPct += (8 + t) / 100; p.onCritIrradiateRounds = Math.max(p.onCritIrradiateRounds, 3); }
     if (c >= 9) {
      if (t <= 4) p.onCritHealSelfPct += 0.12;
      else p.cheatDeathSave = { hpPct: 0.25, shieldPct: 0, partyShieldPct: 0, lbGain: 15, label: "Halo Undying" };
     }
    } else {
     if (c >= 2) { p.dotPotencyPct += (12 + t * 2) / 100; p.vsIrradiatedDmgPct += (8 + t) / 100; }
     if (c >= 4) { p.onCritIrradiateRounds = Math.max(p.onCritIrradiateRounds, 3); p.fireHolyDmgPct += 0.10; }
     if (c >= 6) { p.solarFlareTickPct = Math.max(p.solarFlareTickPct, (15 + t * 2) / 100); }
     if (c >= 9) {
      if (t <= 4) p.solarFlareTickPct += 0.25;
      else { p.physDefIgnorePct += 0.15; p.critDmgBonus += (20 + t * 2) / 100; }
     }
    }
   } else if (t === 9) {
    if (c >= 2) { p.startLbFlat += 20; p.defPct += 0.10; }
    if (c >= 4) { p.hitTakenLbFlat += 5; p.hitTakenStrStackPct += 0.03; }
    if (c >= 6) { p.fireHolyDmgPct += 0.32; p.holyNeverMiss = true; }
    if (c >= 9) { p.soveSolarRetribution = true; }
   } else if (t === 10) {
    if (c >= 2) { p.atkPct += 0.16; p.dotMitigationPct += 0.25; }
    if (c >= 4) { p.fireHolyDmgPct += 0.28; p.burnHealsMal = true; }
    if (c >= 6) { p.critDmgBonus += 0.36; p.holyVsFireBossBonusPct += 0.30; }
    if (c >= 9) { p.partyFireDmgRedPct += 0.25; p.burnHealsMal = true; p.allDefIgnorePct += 0.20; }
   } else if (t === 11) {
    if (c >= 2) { p.hpPct += 0.18; p.defPct += 0.12; }
    if (c >= 4) { p.fireHolyDmgPct += 0.28; p.holySkillSolarWardPct += 0.20; }
    if (c >= 6) { p.onCritPartyHealPct += 0.10; }
    if (c >= 9) { p.cheatDeathSave = { hpPct: 0.50, shieldPct: 0.20, partyShieldPct: 0.20, lbGain: 50, label: "Celestial Phoenix Rebirth" }; }
   } else if (t === 12) {
    if (c >= 2) { p.dotPotencyPct += 0.35; p.physDefIgnorePct += 0.15; }
    if (c >= 4) { p.physDefIgnorePct += 0.15; p.stripBuffOnVoidOrCrit = true; }
    if (c >= 6) { p.critDmgBonus += 0.42; p.onCritLbFlat += 15; }
    if (c >= 9) { p.physDefIgnorePct += 0.20; p.lbBonusEffect = "MAL_T12"; }
   } else if (t === 13) {
    if (c >= 2) { p.atkPct += 0.18; p.bonusCritChance += 0.12; }
    if (c >= 4) { p.fireHolyDmgPct += 0.32; p.masteredWeaponAmpPct += 0.25; }
    if (c >= 6) { p.critDmgBonus += 0.48; p.onCritIrradiateRounds = Math.max(p.onCritIrradiateRounds, 3); p.physDefIgnorePct += 0.20; p.onCritLbFlat += 15; }
    if (c >= 9) {
     p.rampPerTurn = { pct: 0.06, max: 6, kind: "SERAPHIC_MAL" };
     p.cheatDeathSave = { hpPct: 0.01, shieldPct: 0.25, partyShieldPct: 0, lbGain: 100, forceNat20: true, label: "Seraphic Eternal-Flame Apex" };
    }
   }
  } else if (h === "beefstew" || h === "bee") {
   if (t <= 8) {
    if (role === "Stat/Tempo") {
     if (c >= 2) { p.hpPct += (7 + t) / 100; p.defPct += (5 + Math.floor(t / 2)) / 100; }
     if (c >= 4) { p.earthLightningDmgPct += (8 + t * 2) / 100; p.shieldMitigationPct += (8 + t) / 100; }
     if (c >= 6) { p.dmgRedAbove50Pct += (12 + t) / 100; }
     if (c >= 9) {
      if (t <= 4) { p.defPct += 0.15; p.mresPct += 0.15; p.startTauntRounds = 2; }
      else { p.rampPerTurn = { pct: (4 + Math.floor(t / 3)) / 100, max: 5, kind: "BEE_BASTION" }; }
     }
    } else if (role === "Trigger/Utility") {
     if (c >= 2) { p.startShieldPct += (10 + t * 2) / 100; }
     if (c >= 4) { p.onCritSelfShieldPct += (8 + t) / 100; p.onCritCleanseSelf = true; }
     if (c >= 6) { p.dmgRedWhileShieldedPct += (12 + t) / 100; p.hitTakenLbFlat += (6 + Math.floor(t / 2)); }
     if (c >= 9) {
      if (t <= 4) p.shieldBreakReformPct = Math.max(p.shieldBreakReformPct, 0.20);
      else p.cheatDeathSave = { hpPct: 0.01, shieldPct: 0.25, partyShieldPct: 0, lbGain: 15, label: "Arcane Bastion Guard" };
     }
    } else {
     if (c >= 2) { p.shieldedElemDmgPct += (10 + t) / 100; }
     if (c >= 4) { p.thornsReflectPct += (6 + t) / 100; }
     if (c >= 6) { p.thornsReflectPct += (12 + t) / 100; }
     if (c >= 9) {
      if (t <= 4) p.shieldAbsorbCounterPct = Math.max(p.shieldAbsorbCounterPct, 0.30);
      else p.fulgariteZapPct = Math.max(p.fulgariteZapPct, (25 + t * 2) / 100);
     }
    }
   } else if (t === 9) {
    if (c >= 2) { p.hpPct += 0.18; p.multiHitRedPct += 0.10; }
    if (c >= 4) { p.startShieldPct += 0.25; p.hitTakenDefStackPct += 0.04; }
    if (c >= 6) { p.multiHitRedPct += 0.15; }
    if (c >= 9) { p.multiHitRedPct += 0.15; p.soveTitanFortress = true; }
   } else if (t === 10) {
    if (c >= 2) { p.startShieldPct += 0.24; p.dotMitigationPct += 0.25; }
    if (c >= 4) { p.startNullWardTurns = Math.max(p.startNullWardTurns, 2); }
    if (c >= 6) { p.flatDmgRedPct += 0.25; p.onCritCleanseSelf = true; }
    if (c >= 9) { p.mresPct += 0.20; p.dotMitigationPct += 0.25; p.shieldedElemDmgPct += 0.20; }
   } else if (t === 11) {
    if (c >= 2) { p.startShieldPct += 0.30; }
    if (c >= 4) { p.shieldMitigationPct += 0.25; p.shieldStrengthBonusPct += 0.30; }
    if (c >= 6) { p.overShieldSpillParty = true; }
    if (c >= 9) { p.antiNukeColossusAegis = true; }
   } else if (t === 12) {
    if (c >= 2) { p.shieldedElemDmgPct += 0.24; }
    if (c >= 4) { p.addDefShieldToDmgPct += 0.25; }
    if (c >= 6) { p.onCritVoidHexRounds = Math.max(p.onCritVoidHexRounds, 2); p.onCritLbFlat += 12; }
    if (c >= 9) { p.lbBonusEffect = "BEE_T12"; }
   } else if (t === 13) {
    if (c >= 2) { p.hpPct += 0.22; p.defPct += 0.15; }
    if (c >= 4) { p.earthLightningDmgPct += 0.30; p.shieldMitigationPct += 0.25; p.masteredWeaponAmpPct += 0.25; }
    if (c >= 6) { p.flatDmgRedPct += 0.32; p.onCritSelfShieldPct += 0.25; p.onCritAllyShieldPct += 0.15; p.onCritCleanseSelf = true; }
    if (c >= 9) {
     p.startPartyShieldPct += 0.35;
     p.thornsReflectPct += 0.35;
     p.rampPerTurn = { pct: 0.06, max: 6, kind: "SERAPHIC_BEE" };
     p.cheatDeathSave = { hpPct: 0.01, shieldPct: 0.35, partyShieldPct: 0.15, lbGain: 25, label: "Seraphic Earth-Fortress Apex" };
    }
   }
  } else {
   // Lambchop
   if (t <= 8) {
    if (role === "Stat/Tempo") {
     if (c >= 2) { p.matkPct += (5 + t) / 100; p.wisPct += (5 + t) / 100; }
     if (c >= 4) { p.darkVoidDmgPct += (8 + t * 2) / 100; p.dotPotencyPct += (8 + t) / 100; }
     if (c >= 6) { p.magicPenPct += (12 + t) / 100; p.bonusCritChance += (6 + Math.floor(t / 2)) / 100; }
     if (c >= 9) {
      if (t <= 4) { p.freeFirstSkill = true; p.dotExtraRounds += 1; }
      else { p.rampPerTurn = { pct: (3 + Math.floor(t / 2)) / 100, max: 5, kind: "LAM_ECLIPSE" }; }
     }
    } else if (role === "Trigger/Utility") {
     if (c >= 2) { p.mpRegenTurnPct += (4 + Math.floor(t / 2)) / 100; p.wisPct += (5 + t) / 100; }
     if (c >= 4) { p.onCritMpRefundPct += (10 + t) / 100; p.onCritLbFlat += (6 + Math.floor(t / 2)); }
     if (c >= 6) { p.cleansePartyEvery2Turns = true; }
     if (c >= 9) {
      if (t <= 4) { p.startNullWardTurns = Math.max(p.startNullWardTurns, 2); p.spellHealLowestAllyPct += 0.08; }
      else { p.doubleCastChance = Math.max(p.doubleCastChance, (16 + t) / 100); }
     }
    } else {
     if (c >= 2) { p.dotPotencyPct += (12 + t * 2) / 100; p.dotExtraRounds += 1; }
     if (c >= 4) { p.darkVoidPartyLeechPct += (6 + t) / 100; }
     if (c >= 6) { p.magicPenPct += 0.16; p.vsDebuffedDmgPct += (14 + t) / 100; }
     if (c >= 9) {
      if (t <= 4) { p.mpRegenTurnPct += 0.08; p.antiNukeTwilightDampener = true; }
      else { p.netherHarvestTickPct = Math.max(p.netherHarvestTickPct, 0.40); }
     }
    }
   } else if (t === 9) {
    if (c >= 2) { p.matkPct += 0.14; p.wisPct += 0.14; }
    if (c >= 4) { p.darkVoidDmgPct += 0.26; p.onCritSlowBlind = true; }
    if (c >= 6) { p.soveUmbralHorizon = true; }
    if (c >= 9) { p.soveUmbralHorizon = true; }
   } else if (t === 10) {
    if (c >= 2) { p.mpRegenTurnPct += 0.10; p.dotMitigationPct += 0.25; }
    if (c >= 4) { p.everySkillCleanseBurn = true; p.darkVoidDmgPct += 0.26; }
    if (c >= 6) { p.magicPenPct += 0.28; p.cleansePartyHealPct += 0.08; }
    if (c >= 9) { p.cleanseInvertToEnemy = true; }
   } else if (t === 11) {
    if (c >= 2) { p.wisPct += 0.16; p.vsDebuffedDmgPct += 0.12; }
    if (c >= 4) { p.darkVoidDmgPct += 0.28; p.darkVoidPartyLeechPct += 0.12; }
    if (c >= 6) { p.magicPenPct += 0.30; p.antiNukeTwilightDampener = true; }
    if (c >= 9) { p.antiNukeTwilightDampener = true; }
   } else if (t === 12) {
    if (c >= 2) { p.dotPotencyPct += 0.36; p.dotExtraRounds += 1; }
    if (c >= 4) { p.darkVoidDmgPct += 0.30; p.stripBuffOnVoidOrCrit = true; }
    if (c >= 6) { p.magicPenPct += 0.35; p.doubleCastChance = Math.max(p.doubleCastChance, 0.25); p.doubleCastPartyLb = 15; }
    if (c >= 9) { p.magicPenPct += 0.10; p.lbBonusEffect = "LAM_T12"; }
   } else if (t === 13) {
    if (c >= 2) { p.matkPct += 0.18; p.wisPct += 0.18; }
    if (c >= 4) { p.darkVoidDmgPct += 0.34; p.dotPotencyPct += 0.25; p.masteredWeaponAmpPct += 0.25; }
    if (c >= 6) { p.magicPenPct += 0.38; p.onCritMpRefundPct += 0.20; p.onCritPartyHealPct += 0.10; p.onCritLbFlat += 15; }
    if (c >= 9) {
     p.doubleCastChance = Math.max(p.doubleCastChance, 0.30);
     p.partyMagicPenAuraPct += 0.15;
     p.rampPerTurn = { pct: 0.06, max: 6, kind: "SERAPHIC_LAM" };
     p.cheatDeathSave = { hpPct: 0.01, shieldPct: 0.20, partyShieldPct: 0, lbGain: 25, label: "Seraphic Silent-Void Apex" };
    }
   }
  }
 });

 return p;
};

// ==================== HERO STATS & PROGRESSION ====================
window.getHeroComputedStats = function (hero) {
 const lvl = Math.min(25, Math.max(1, Number(saveData.level || 1)));
 const shortId = String(hero.id || "").toLowerCase().replace(/^hero_/, "");
 const canonicalId = "hero_" + shortId;

 const row = (window.GameData.heroes || []).find(r => String(r.hero_id || "").toLowerCase() === canonicalId || String(r.hero_name || "").toLowerCase() === shortId);

 const baseHp = row ? Number(row.base_hp || 120) : (hero.maxHp || 120);
 const baseMp = row ? Number(row.base_mp || 55) : (hero.maxMp || 55);
 const baseAtk = row ? Number(row.base_atk || 16) : (hero.atk || 16);
 const baseInt = row ? Number(row.base_int || baseAtk) : (hero.matk || baseAtk);
 const baseWis = row ? Number(row.base_wis || 12) : (hero.wis || 12);
 const baseDef = row ? Number(row.base_def || 12) : (hero.def || 12);
 const baseMres = row ? Number(row.base_mres || 12) : (hero.mres || 12);
 const baseSpd = row ? Number(row.base_spd || 12) : (hero.spd || 12);
 const baseEva = row ? Number(row.base_eva_pct || 6) : (hero.eva || 6);
 const baseAcc = row ? Number(row.base_acc_bonus || 2) : (hero.acc || 2);

 const hpPerLv = row && row.hp_per_lv !== "" ? Number(row.hp_per_lv) : 22;
 const mpPerLv = row && row.mp_per_lv !== "" ? Number(row.mp_per_lv) : 8;
 const atkPerLv = row && row.atk_per_lv !== "" ? Number(row.atk_per_lv) : 3.6;
 const intPerLv = row && row.int_per_lv !== "" ? Number(row.int_per_lv) : 3.4;
 const wisPerLv = row && row.wis_per_lv !== "" ? Number(row.wis_per_lv) : 3.0;
 const defPerLv = row && row.def_per_lv !== "" ? Number(row.def_per_lv) : 2.8;
 const mresPerLv = row && row.mres_per_lv !== "" ? Number(row.mres_per_lv) : 2.8;
 const spdPerLv = row && row.spd_per_lv !== "" ? Number(row.spd_per_lv) : 1.5;

 const stats = {
 maxHp: Math.round(baseHp + (lvl - 1) * hpPerLv),
 maxMp: Math.round(baseMp + (lvl - 1) * mpPerLv),
 atk: Math.round(baseAtk + (lvl - 1) * atkPerLv),
 matk: Math.round(baseInt + (lvl - 1) * intPerLv),
 wis: Math.round(baseWis + (lvl - 1) * wisPerLv),
 def: Math.round(baseDef + (lvl - 1) * defPerLv),
 mres: Math.round(baseMres + (lvl - 1) * mresPerLv),
 spd: Math.round(baseSpd + (lvl - 1) * spdPerLv),
 eva: baseEva,
 acc: baseAcc,
 tenacity: ({ beefstew: 52, mal: 26, gen: 12, lambchop: 10 }[shortId] ?? 12)
 };

 if (hero.weaponId) {
 const wpn = (window.GameData.weapons || []).find(w => String(w.item_id || w.weapon_id || "").toUpperCase() === String(hero.weaponId).toUpperCase());
 if (wpn) {
 stats.atk += Number(wpn.atk_bonus || wpn.base_atk || 0);
 stats.matk += Number(wpn.int_bonus || wpn.atk_bonus || 0);
 stats.wis += Number(wpn.wis_bonus || 0);
 stats.def += Number(wpn.def_bonus || 0);
 stats.maxHp += Number(wpn.hp_bonus || 0);
 stats.spd += Number(wpn.spd_bonus || 0);
 const rawAccBonus = Number(wpn.acc_bonus);
 if (!Number.isNaN(rawAccBonus)) stats.acc += rawAccBonus;
 }
 if (String(hero.weaponId).toUpperCase() === "WPN_GEN_T14") {
 stats.eva += 25;
 }
 }

 const wpnRank = window.getSlotTemperRank(hero, "weapon", saveData);
 if (wpnRank > 0) {
 const tMeta = window.getTemperStepMeta(wpnRank);
 const pctBonus = Number(tMeta.pctSlot || wpnRank * 3) / 100;
 stats.atk = Math.round((stats.atk + tMeta.flatPri) * (1 + pctBonus));
 stats.matk = Math.round((stats.matk + tMeta.flatSec) * (1 + pctBonus));
 }

 const applyStat = (key, val) => {
 const k = String(key || "").toUpperCase();
 const v = Number(val || 0);
 if (k === "P_DEF" || k === "DEF") stats.def += v;
 else if (k === "M_DEF" || k === "MRES") stats.mres += v;
 else if (k === "STR" || k === "ATK") stats.atk += v;
 else if (k === "INT" || k === "MATK") stats.matk += v;
 else if (k === "WIS") stats.wis += v;
 else if (k === "SPD") stats.spd += v;
 else if (k === "EVA") stats.eva += v;
 else if (k === "ACC") stats.acc += v;
 else if (k === "HP") stats.maxHp += v;
 };

 const temperedSlotsHandled = new Set();
 if (hero.armor && typeof hero.armor === "object") {
 Object.entries(hero.armor).forEach(([slotName, eqId]) => {
 if (!eqId) return;
 const eq = (window.GameData.armor || []).find(a => (a.item_id || a.armor_id) === eqId);
 if (!eq) return;
 applyStat(eq.primary_stat, eq.primary_val);
 applyStat(eq.secondary_stat, eq.secondary_val);
 const normKey = window.normalizeArmorSlotKey(slotName);
 temperedSlotsHandled.add(normKey);
 const sRank = window.getSlotTemperRank(hero, normKey, saveData);
 if (sRank > 0) {
 const tMeta = window.getTemperStepMeta(sRank);
 const pctSlot = Number(tMeta.pctSlot || 0) / 100;
 applyStat(eq.primary_stat, Math.round(tMeta.flatPri + Number(eq.primary_val || 0) * pctSlot));
 applyStat(eq.secondary_stat, Math.round(tMeta.flatSec + Number(eq.secondary_val || 0) * pctSlot));
 }
 });
 }

 BLACKSMITH_SLOTS.forEach(sDef => {
 if (sDef.key === "weapon" || temperedSlotsHandled.has(sDef.key)) return;
 const sRank = window.getSlotTemperRank(hero, sDef.key, saveData);
 if (sRank > 0) {
 const tMeta = window.getTemperStepMeta(sRank);
 applyStat(sDef.defaultPri, tMeta.flatPri);
 applyStat(sDef.defaultSec, tMeta.flatSec);
 }
 });

 // Cross-Tier 2 / 4 / 6 / 9 Armor Set Stat Bonuses (+ Orin's Keystone +1 Set Piece Relic)
 const setProf = window.getHeroSetBonusProfile(hero, saveData);
 hero.activeSetPieces = setProf.maxEffectivePieces;
 if (setProf.hpPct > 0) stats.maxHp = Math.round(stats.maxHp * (1 + setProf.hpPct));
 if (setProf.mpPct > 0) stats.maxMp = Math.round(stats.maxMp * (1 + setProf.mpPct));
 if (setProf.atkPct > 0) stats.atk = Math.round(stats.atk * (1 + setProf.atkPct));
 if (setProf.matkPct > 0) stats.matk = Math.round(stats.matk * (1 + setProf.matkPct));
 if (setProf.wisPct > 0) stats.wis = Math.round(stats.wis * (1 + setProf.wisPct));
 if (setProf.defPct > 0) stats.def = Math.round(stats.def * (1 + setProf.defPct));
 if (setProf.mresPct > 0) stats.mres = Math.round(stats.mres * (1 + setProf.mresPct));
 if (setProf.spdPct > 0) stats.spd = Math.round(stats.spd * (1 + setProf.spdPct));
 if (setProf.evaFlat > 0) stats.eva = Math.round(stats.eva + setProf.evaFlat);
 if (setProf.accFlat > 0) stats.acc = Math.round(stats.acc + setProf.accFlat);
 // Party-wide EVA aura from Gen's T9 Sovereign Blizzard Set (6pc / 9pc)
 if (saveData && Array.isArray(saveData.party)) {
  saveData.party.forEach(ally => {
   if (ally && ally !== hero) {
    const allySets = window.getHeroActiveArmorSets(ally, saveData);
    allySets.forEach(as => {
     if (as.heroShortId === "gen" && as.tier === 9) {
      if (as.effectivePieces >= 9) stats.eva += 20;
      else if (as.effectivePieces >= 6) stats.eva += 12;
     }
    });
   }
  });
 }

 if (window.LootSystem && typeof window.LootSystem.getArmoryMilestoneBonuses === "function") {
 const meta = window.LootSystem.getArmoryMilestoneBonuses();
 if (meta.tierReached >= 4) {
 stats.maxHp = Math.round(stats.maxHp * 1.20); stats.maxMp = Math.round(stats.maxMp * 1.20);
 stats.atk = Math.round(stats.atk * 1.20); stats.matk = Math.round(stats.matk * 1.20);
 stats.wis = Math.round(stats.wis * 1.20); stats.def = Math.round(stats.def * 1.20);
 stats.mres = Math.round(stats.mres * 1.20); stats.spd = Math.round(stats.spd * 1.20);
 } else if (meta.tierReached >= 1) {
 stats.maxHp = Math.round(stats.maxHp * 1.05); stats.maxMp = Math.round(stats.maxMp * 1.05);
 }
 }

 if (window.OtherRealm && typeof window.OtherRealm.getGildedWyrmRubyBonusPct === "function") {
 const wyrmPct = window.OtherRealm.getGildedWyrmRubyBonusPct(hero, saveData);
 if (wyrmPct > 0) {
 stats.def = Math.round(stats.def * (1 + wyrmPct));
 stats.mres = Math.round(stats.mres * (1 + wyrmPct));
 }
 }

 // Secret Mythic Relic REL_37 (Crown of the Purist from Hidden Myth #103): +35% All-Stats
 const eqRelics = Array.isArray(hero.relics) ? hero.relics.map(r => String(r || "").toUpperCase()) : [];
 if (eqRelics.includes("REL_37")) {
 stats.maxHp = Math.round(stats.maxHp * 1.35);
 stats.maxMp = Math.round(stats.maxMp * 1.35);
 stats.atk = Math.round(stats.atk * 1.35);
 stats.matk = Math.round(stats.matk * 1.35);
 stats.wis = Math.round(stats.wis * 1.35);
 stats.def = Math.round(stats.def * 1.35);
 stats.mres = Math.round(stats.mres * 1.35);
 stats.spd = Math.round(stats.spd * 1.35);
 }
 // Pinnacle Trophy Relic REL_ORIN_TEA (Cup of Orin's Tea from defeating Archivist Orin): +25% All Core Stats
 if (eqRelics.includes("REL_ORIN_TEA")) {
 stats.maxHp = Math.round(stats.maxHp * 1.25);
 stats.maxMp = Math.round(stats.maxMp * 1.25);
 stats.atk = Math.round(stats.atk * 1.25);
 stats.matk = Math.round(stats.matk * 1.25);
 stats.wis = Math.round(stats.wis * 1.25);
 stats.def = Math.round(stats.def * 1.25);
 stats.mres = Math.round(stats.mres * 1.25);
 stats.spd = Math.round(stats.spd * 1.25);
 }

 // Equipped Badge & Title Cosmetic Passives (from AchievementSystem)
 if (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function") {
  const cp = window.AchievementSystem.getEquippedCosmeticPassives(saveData).stats || {};
  const allPct = Number(cp.allStatsPct || 0);
  if (allPct > 0 || cp.maxHpPct) stats.maxHp = Math.round(stats.maxHp * (1 + (allPct + Number(cp.maxHpPct || 0)) / 100));
  if (allPct > 0) stats.maxMp = Math.round(stats.maxMp * (1 + allPct / 100));
  if (allPct > 0 || cp.physAtkPct) stats.atk = Math.round(stats.atk * (1 + (allPct + Number(cp.physAtkPct || 0)) / 100));
  if (allPct > 0 || cp.magAtkPct) stats.matk = Math.round(stats.matk * (1 + (allPct + Number(cp.magAtkPct || 0)) / 100));
  if (allPct > 0) stats.wis = Math.round(stats.wis * (1 + allPct / 100));
  if (allPct > 0 || cp.defPct) stats.def = Math.round(stats.def * (1 + (allPct + Number(cp.defPct || 0)) / 100));
  if (allPct > 0 || cp.mdefPct) stats.mres = Math.round(stats.mres * (1 + (allPct + Number(cp.mdefPct || 0)) / 100));
  if (allPct > 0 || cp.spdPct) stats.spd = Math.round(stats.spd * (1 + (allPct + Number(cp.spdPct || 0)) / 100));
  if (cp.evaPct) stats.eva = Math.round(stats.eva + Number(cp.evaPct || 0));
 }

 // Active Hearth Kitchen Cooked Meal Buffs (saveData.activeMealBuff)
 const meal = (saveData && saveData.activeMealBuff && saveData.activeMealBuff.stats) || null;
 if (meal) {
  const mAll = Number(meal.all_stats_pct || 0);
  if (mAll > 0 || meal.max_hp_pct) stats.maxHp = Math.round(stats.maxHp * (1 + (mAll + Number(meal.max_hp_pct || 0)) / 100));
  if (mAll > 0 || meal.max_ap_pct) stats.maxMp = Math.round(stats.maxMp * (1 + (mAll + Number(meal.max_ap_pct || 0)) / 100));
  if (mAll > 0 || meal.phys_atk_pct) stats.atk = Math.round(stats.atk * (1 + (mAll + Number(meal.phys_atk_pct || 0)) / 100));
  if (mAll > 0 || meal.mag_atk_pct) stats.matk = Math.round(stats.matk * (1 + (mAll + Number(meal.mag_atk_pct || 0)) / 100));
  if (mAll > 0) stats.wis = Math.round(stats.wis * (1 + mAll / 100));
  if (mAll > 0 || meal.def_pct) stats.def = Math.round(stats.def * (1 + (mAll + Number(meal.def_pct || 0)) / 100));
  if (mAll > 0 || meal.mag_def_pct) stats.mres = Math.round(stats.mres * (1 + (mAll + Number(meal.mag_def_pct || 0)) / 100));
  if (mAll > 0 || meal.speed_pct) stats.spd = Math.round(stats.spd * (1 + (mAll + Number(meal.speed_pct || 0)) / 100));
  if (meal.eva_pct) stats.eva = Math.round(stats.eva + Number(meal.eva_pct || 0));
 }

 // Equipped Summon Stone Passive Stats (v7.8.0)
 const eqSummon = (window.SummonSystem && typeof window.SummonSystem.getHeroSummon === "function")
  ? window.SummonSystem.getHeroSummon(hero, saveData)
  : null;
 if (eqSummon) {
  const applySumStat = (kRaw, vRaw) => {
   const k = String(kRaw || "").trim().toUpperCase();
   const v = Number(vRaw || 0);
   if (!k || !v) return;
   if (k === "STR_PCT") stats.atk = Math.round(stats.atk * (1 + v));
   else if (k === "INT_PCT") stats.matk = Math.round(stats.matk * (1 + v));
   else if (k === "WIS_PCT") stats.wis = Math.round(stats.wis * (1 + v));
   else if (k === "STR_INT_PCT") {
    stats.atk = Math.round(stats.atk * (1 + v));
    stats.matk = Math.round(stats.matk * (1 + v));
   } else if (k === "HP_PCT") stats.maxHp = Math.round(stats.maxHp * (1 + v));
   else if (k === "P_DEF_PCT") stats.def = Math.round(stats.def * (1 + v));
   else if (k === "M_DEF_PCT") stats.mres = Math.round(stats.mres * (1 + v));
   else if (k === "SPD_PCT") stats.spd = Math.round(stats.spd * (1 + v));
  };
  applySumStat(eqSummon.passive_stat_1, eqSummon.passive_val_1);
  applySumStat(eqSummon.passive_stat_2, eqSummon.passive_val_2);
  const traitTxt = String(eqSummon.passive_trait || "");
  const evaMatch = traitTxt.match(/\+(\d+)%\s*EVA/i);
  if (evaMatch) stats.eva += Number(evaMatch[1]);
  const accMatch = traitTxt.match(/\+(\d+)\s*ACC/i);
  if (accMatch) stats.acc += Number(accMatch[1]);
  const tenMatch = traitTxt.match(/\+(\d+)\s*Tenacity/i);
  if (tenMatch) stats.tenacity += Number(tenMatch[1]);
 }

 // Socketed Astral Gemstone Stats (v7.8.5 — up to 5 sockets per hero at 10/20/30/40/50 Forge Tempers)
 if (window.GemSystem && typeof window.GemSystem.getHeroGemStatProfile === "function") {
  const gp = window.GemSystem.getHeroGemStatProfile(hero, saveData);
  if (gp.hp_pct > 0) stats.maxHp = Math.round(stats.maxHp * (1 + gp.hp_pct / 100));
  if (gp.mp_pct > 0) stats.maxMp = Math.round(stats.maxMp * (1 + gp.mp_pct / 100));
  if (gp.atk_pct > 0) stats.atk = Math.round(stats.atk * (1 + gp.atk_pct / 100));
  if (gp.int_pct > 0) stats.matk = Math.round(stats.matk * (1 + gp.int_pct / 100));
  if (gp.wis_pct > 0) stats.wis = Math.round(stats.wis * (1 + gp.wis_pct / 100));
  if (gp.def_pct > 0) stats.def = Math.round(stats.def * (1 + gp.def_pct / 100));
  if (gp.mdef_pct > 0) stats.mres = Math.round(stats.mres * (1 + gp.mdef_pct / 100));
  if (gp.spd_pct > 0) stats.spd = Math.round(stats.spd * (1 + gp.spd_pct / 100));
  if (gp.eva_flat > 0) stats.eva = Math.round(stats.eva + gp.eva_flat);
 }

 return stats;
};

window.syncPartyMaxStats = function (fullHeal = false) {
 if (!saveData || !Array.isArray(saveData.party)) return;
 saveData.party.forEach(h => {
 const st = window.getHeroComputedStats(h);
 h.maxHp = st.maxHp; h.maxMp = st.maxMp; h.atk = st.atk; h.matk = st.matk;
 h.wis = st.wis; h.def = st.def; h.mres = st.mres; h.spd = st.spd; h.eva = st.eva; h.acc = st.acc; h.tenacity = st.tenacity;
 if (fullHeal) { h.hp = h.maxHp; h.mp = h.maxMp; }
 else { h.hp = Math.min(h.maxHp, h.hp ?? h.maxHp); h.mp = Math.min(h.maxMp, h.mp ?? h.maxMp); }
 });
};

const MAX_LEVEL = 25;
const MAX_CUMULATIVE_XP = 4575;
function getCumulativeXpThresholdForNextLevel(lvl) {
 if (lvl >= MAX_LEVEL) return Infinity;
 let sum = 0;
 for (let k = 1; k <= lvl; k++) sum += 75 + (k - 1) * 10;
 return sum;
}

window.grantPartyXp = function (amount, opts = {}) {
 if (!saveData) return { xpGained: 0, leveledUp: false, newLevel: 1 };
 let rawGain = Math.max(0, Number(amount || 0));
 if (rawGain <= 0) return { xpGained: 0, leveledUp: false, newLevel: saveData.level || 1 };
 if (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function") {
  const cp = window.AchievementSystem.getEquippedCosmeticPassives(saveData).stats || {};
  const isBattleXp = Boolean(opts && opts.source === "battle");
  const totalExpBonusPct = Number(cp.expGainPct || 0) + (isBattleXp ? Number(cp.battleExpPct || 0) : 0);
  if (totalExpBonusPct > 0) rawGain *= (1 + totalExpBonusPct / 100);
 }
 const prevCarry = Math.max(0, Number(saveData.xpCarry) || 0);
 const pooled = rawGain + prevCarry + 1e-9;
 const gain = Math.max(0, Math.floor(pooled));
 saveData.xpCarry = Math.max(0, Math.round((pooled - gain) * 10000) / 10000);
 const isFastTileStep = Boolean(opts && opts.source === "tile" && opts.midStep);
 if (!gain) {
  if (isFastTileStep) syncHudExpBar(); else updateBoardHud();
  return { xpGained: 0, leveledUp: false, newLevel: saveData.level || 1 };
 }
 const prevLevel = Number(saveData.level || 1);
 saveData.xp = Math.min(MAX_CUMULATIVE_XP, Math.floor(Number(saveData.xp) || 0) + gain);
 if (saveData.xp >= MAX_CUMULATIVE_XP) saveData.xpCarry = 0;
 let leveled = false;
 while ((saveData.level || 1) < MAX_LEVEL) {
  const threshold = getCumulativeXpThresholdForNextLevel(saveData.level || 1);
  if (saveData.xp >= threshold) { saveData.level = (saveData.level || 1) + 1; leveled = true; }
  else break;
 }
 if (leveled) {
  window.syncPartyMaxStats(false);
  window.showToast(`🎉 Party reached Level ${saveData.level}! Max Stats increased!`);
 }
 if (isFastTileStep && !leveled) {
  syncHudExpBar();
 } else {
  updateBoardHud();
 }
 return { xpGained: gain, leveledUp: leveled, newLevel: saveData.level || prevLevel };
};
window.grantPartyXP = window.grantPartyXp;

window.startCombatEncounter = function (opts = {}) {
 const bId = Number(opts.boardId || opts.boardIndex || (saveData && saveData.boardIndex) || 1);
 const encType = String(opts.type || "BATTLE").toUpperCase();
 const forcedEnemyId = opts.enemyId || (Array.isArray(opts.enemyIds) && opts.enemyIds[0]) || null;
 setScreen(GAME_STATE.COMBAT);
 if (window.CombatEngine && typeof window.CombatEngine.start === "function") {
 window.CombatEngine.start({
 type: encType,
 superbossId: opts.superbossId || null,
 boardIndex: bId,
 tileId: Number(opts.tileId || (saveData && saveData.tileIndex) || 1),
 enemyId: forcedEnemyId,
 ambush: Boolean(opts.ambush),
 onVictory: opts.onVictory,
 onDefeat: opts.onDefeat
 });
 } else {
 window.showToast("⚠️ CombatEngine missing: check combat.js");
 setScreen(GAME_STATE.BOARD);
 }
};


const HAVEN_META = {
 1: { name: "BOARD 1: VERDANT WILDS", quote: "The first Waygate is open, Elementals. Step forward into the Verdant Wilds!" },
 2: { name: "BOARD 2: CRYSTALLINE CAVERNS", quote: "Two runes answer the call. The frost-lit path into the Crystalline Caverns awaits." },
 3: { name: "BOARD 3: ASHEN CALDERA", quote: "The top keystone burns bright. Brace yourselves—the Ashen Caldera won't forgive hesitation." },
 4: { name: "BOARD 4: CELESTIAL SKYLANDS", quote: "Four runes humming in harmony. Mind the storm-bridges up in the Celestial Skylands." },
 5: { name: "BOARD 5: THE VOID CITADEL", quote: "All five runes are ablaze. The Waygate is complete—Malakor waits beyond." }
};

window.showWaygateHaven = function (boardNum) {
 const bNum = Math.min(5, Math.max(1, Number(boardNum || (saveData && saveData.boardIndex) || 1)));
 if (saveData) {
  saveData.boardIndex = bNum;
  writeLocalSave(saveData);
 }
 const haven = document.getElementById("ui-haven");
 if (!haven) {
  setScreen(GAME_STATE.BOARD);
  if (typeof BoardEngine !== "undefined" && typeof BoardEngine.startBuildAnimation === "function") BoardEngine.startBuildAnimation();
  return;
 }
 const uiTitle = document.getElementById("ui-title");
 const uiBoard = document.getElementById("ui-board");
 const uiCombat = document.getElementById("ui-combat");
 const uiHaven = document.getElementById("ui-haven");
 if (uiHaven) uiHaven.style.display = "none";
 if (uiTitle) uiTitle.style.display = "none";
 if (uiBoard) uiBoard.style.display = "none";
 if (uiCombat) uiCombat.style.display = "none";

 const meta = HAVEN_META[bNum] || HAVEN_META[1];
 const badgeEl = document.getElementById("haven-realm-badge");
 const subEl = document.getElementById("haven-subtitle");
 const quoteEl = document.getElementById("haven-orin-quote");
 const enterBtn = document.getElementById("btn-haven-enter-board");
 const studyBtn = document.getElementById("btn-haven-orin-study");
 const bagBtn = document.getElementById("btn-haven-bag");
 const vidEl = document.getElementById("haven-bg-video");

 if (badgeEl) badgeEl.textContent = meta.name;
 if (subEl) subEl.textContent = `THE WAYGATE HAVEN • ${bNum}/5 RUNES LIT`;
 if (quoteEl) quoteEl.textContent = `"${meta.quote}"`;
 // Hide legacy bottom button completely so the party artwork at the bottom is 100% unobstructed
 if (enterBtn) {
  enterBtn.style.display = "none";
  if (enterBtn.parentElement && enterBtn.parentElement.children.length === 1) {
   enterBtn.parentElement.style.display = "none";
  }
 }

 // Inject interactive Waygate Portal Archway hotspot + blinking "ENTER BOARD" prompt centered inside the portal
 let portalBtn = document.getElementById("btn-haven-portal-hotspot");
 if (!portalBtn) {
  portalBtn = document.createElement("button");
  portalBtn.id = "btn-haven-portal-hotspot";
  portalBtn.type = "button";
  portalBtn.className = "haven-portal-hotspot";
  haven.appendChild(portalBtn);
 }
 portalBtn.setAttribute("aria-label", `Enter Board ${bNum}`);
 portalBtn.innerHTML = `<span class="haven-portal-blink-text">ENTER BOARD</span>`;

 const titleBgVid = document.getElementById("title-bg-video");
 if (titleBgVid && !titleBgVid.paused) { try { titleBgVid.pause(); } catch (_) {} }

 const stillPath = `assets/ui/waygate_b${bNum}.png`;
 haven.style.backgroundImage = `url('${stillPath}')`;
 haven.style.backgroundSize = "cover";
 haven.style.backgroundPosition = "center";
 if (vidEl) {
  vidEl.style.opacity = "0";
  vidEl.style.transition = "opacity 0.28s ease";
  vidEl.poster = stillPath;
  vidEl.muted = true;
  vidEl.defaultMuted = true;
  vidEl.playsInline = true;
  vidEl.loop = true;
  vidEl.setAttribute("muted", "");
  vidEl.setAttribute("playsinline", "");
  vidEl.setAttribute("webkit-playsinline", "");
  // Prevent iOS Safari EOF black-frame bug after loop 1 (e.g. waygate_b3_loop.mp4)
  vidEl.ontimeupdate = () => {
   if (vidEl.duration && Number.isFinite(vidEl.duration) && vidEl.duration > 0.5) {
    if (vidEl.duration - vidEl.currentTime <= 0.08) {
     try { vidEl.currentTime = 0.01; vidEl.play().catch(() => {}); } catch (_) {}
    }
   }
  };
  vidEl.onplaying = () => { vidEl.style.opacity = "1"; };
  vidEl.onended = () => {
   try { vidEl.currentTime = 0.01; vidEl.play().catch(() => { vidEl.style.opacity = "0"; }); }
   catch (_) { vidEl.style.opacity = "0"; }
  };
  vidEl.onerror = () => { vidEl.style.opacity = "0"; };
  vidEl.onstalled = () => { if (vidEl.paused) vidEl.play().catch(() => { vidEl.style.opacity = "0"; }); };
  vidEl.src = `assets/videos/waygate_b${bNum}_loop.mp4`;
  vidEl.load();
  vidEl.play().catch(() => { vidEl.style.opacity = "0"; });
 }

 haven.style.display = "flex";
 currentState = "HAVEN";
 window.currentState = currentState;
 if (window.AudioEngine) {
  if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts();
  if (typeof window.AudioEngine.play === "function") window.AudioEngine.play("waygate_haven");
 }
 if (typeof window.playVoiceLine === "function") {
  setTimeout(() => {
   if (currentState === "HAVEN") {
    window.playVoiceLine(`orin_haven_b${bNum}`);
   }
  }, 140);
 }

 const enterBoardThroughPortal = () => {
  if (vidEl) {
   try {
    vidEl.ontimeupdate = null; vidEl.onended = null; vidEl.onerror = null; vidEl.onstalled = null;
    vidEl.pause(); vidEl.removeAttribute("src"); vidEl.load();
   } catch (_) {}
  }
  haven.style.display = "none";
  setScreen(GAME_STATE.BOARD);
  if (window.AudioEngine) {
   if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts();
   if (typeof window.AudioEngine.playBoardBgm === "function") window.AudioEngine.playBoardBgm(bNum);
  }
  if (typeof BoardEngine !== "undefined" && typeof BoardEngine.startBuildAnimation === "function") {
   requestAnimationFrame(() => BoardEngine.startBuildAnimation());
  }
 };
 portalBtn.onclick = enterBoardThroughPortal;
 if (enterBtn) enterBtn.onclick = enterBoardThroughPortal;
 if (studyBtn) {
  studyBtn.onclick = () => {
   if (window.OtherRealm && typeof window.OtherRealm.openHubModal === "function") {
    window.OtherRealm.openHubModal();
    if (typeof window.OtherRealm.openOrinHutView === "function") {
     setTimeout(() => window.OtherRealm.openOrinHutView(), 80);
    }
   }
  };
 }
 if (bagBtn) {
  bagBtn.onclick = () => {
   if (window.BagModal && typeof window.BagModal.open === "function") window.BagModal.open("all");
  };
 }
};

const BOARD_NAMES = {
 1: "Board 1: Verdant Wilds",
 2: "Board 2: Crystalline Caverns",
 3: "Board 3: Ashen Caldera",
 4: "Board 4: Celestial Skylands",
 5: "Board 5: The Void Citadel"
};

function setScreen(nextScreen) {
 let normalized = String(nextScreen || GAME_STATE.TITLE).toUpperCase();
 if (normalized === "UI-TITLE") normalized = GAME_STATE.TITLE;
 if (normalized === "UI-BOARD") normalized = GAME_STATE.BOARD;
 if (normalized === "UI-COMBAT") normalized = GAME_STATE.COMBAT;
 currentState = normalized;
 window.currentState = currentState;
 const uiTitle = document.getElementById("ui-title");
 const uiBoard = document.getElementById("ui-board");
 const uiCombat = document.getElementById("ui-combat");
 const uiHaven = document.getElementById("ui-haven");
 const titleVid = document.getElementById("title-bg-video");
 const havenVid = document.getElementById("haven-bg-video");

 if (uiTitle) uiTitle.style.display = normalized === GAME_STATE.TITLE ? "flex" : "none";
 if (uiBoard) uiBoard.style.display = normalized === GAME_STATE.BOARD ? "flex" : "none";
 if (uiCombat) uiCombat.style.display = normalized === GAME_STATE.COMBAT ? "flex" : "none";
 if (uiHaven && normalized !== "HAVEN") {
  uiHaven.style.display = "none";
  if (havenVid && !havenVid.paused) { try { havenVid.pause(); } catch (_) {} }
 }
 if (normalized === GAME_STATE.TITLE) {
  if (titleVid && titleVid.paused) { titleVid.play().catch(() => {}); }
  const titleTag = document.getElementById("title-bgm");
  if (titleTag && !titleTag.paused) { try { titleTag.pause(); } catch (_) {} }
  if (window.AudioEngine) {
   if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts();
   if (typeof window.AudioEngine.play === "function") window.AudioEngine.play("title");
  }
 } else {
  if (titleVid && !titleVid.paused) { try { titleVid.pause(); } catch (_) {} }
  if (normalized === GAME_STATE.BOARD) {
   updateBoardHud();
   if (typeof BoardEngine !== "undefined" && typeof BoardEngine.syncFromSave === "function") BoardEngine.syncFromSave();
   if (window.AudioEngine) {
    if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts();
    if (typeof window.AudioEngine.playBoardBgm === "function") window.AudioEngine.playBoardBgm((saveData && saveData.boardIndex) || 1);
   }
  }
 }
}
window.setScreen = setScreen;

function renderBoardPartyStrip() {
 const strip = document.getElementById("board-party-strip");
 if (!strip || !saveData || !Array.isArray(saveData.party)) return;
 const existingChips = strip.querySelectorAll(".board-hero-chip");
 if (existingChips.length === saveData.party.length) {
  saveData.party.forEach((h, idx) => {
   const chip = existingChips[idx];
   if (!chip) return;
   const hpPct = `${Math.max(0, Math.min(100, Math.round(((h.hp || 0) / Math.max(1, h.maxHp || 1)) * 100)))}%`;
   const mpPct = `${Math.max(0, Math.min(100, Math.round(((h.mp || 0) / Math.max(1, h.maxMp || 1)) * 100)))}%`;
   chip.classList.toggle("ko", (h.hp || 0) <= 0);
   const hpFill = chip.querySelector(".mini-bar.hp > div");
   const mpFill = chip.querySelector(".mini-bar.mp > div");
   if (hpFill && hpFill.style.width !== hpPct) hpFill.style.width = hpPct;
   if (mpFill && mpFill.style.width !== mpPct) mpFill.style.width = mpPct;
  });
  return;
 }
 strip.innerHTML = saveData.party.map((h, idx) => {
 const hpPct = Math.max(0, Math.min(100, Math.round(((h.hp || 0) / Math.max(1, h.maxHp || 1)) * 100)));
 const mpPct = Math.max(0, Math.min(100, Math.round(((h.mp || 0) / Math.max(1, h.maxMp || 1)) * 100)));
 const portraitSrc = window.getHeroPortraitPath(h.id);
 return `
 <div class="board-hero-chip ${h.hp <= 0 ? "ko" : ""}" data-hero-idx="${idx}" role="button" tabindex="0" title="Inspect ${h.name}">
 <img class="board-hero-avatar" src="${portraitSrc}" alt="${h.name}" />
 <div class="board-hero-info">
 <div class="board-hero-name">${h.name}</div>
 <div class="mini-bar hp"><div style="width:${hpPct}%"></div></div>
 <div class="mini-bar mp"><div style="width:${mpPct}%"></div></div>
 </div>
 </div>
 `;
 }).join("");
 strip.querySelectorAll(".board-hero-chip").forEach(chip => {
  chip.onclick = () => {
   const idx = Number(chip.dataset.heroIdx || 0);
   if (typeof window.playUiTap === "function") window.playUiTap();
   if (window.CombatEngine && typeof window.CombatEngine.openCharacterSheet === "function") {
    window.CombatEngine.openCharacterSheet(idx);
   }
  };
 });
}


window.getActiveBuffDescriptors = function (sd = saveData) {
 if (!sd) return [];
 const list = [];
 const pm = sd.pendingModifiers || {};
 if (Number(pm.forcedNextDiceRoll || 0) >= 1) {
  list.push({
   id: "loaded_d6",
   shortText: `🎲 Loaded Die: Next roll = ${pm.forcedNextDiceRoll}`,
   title: "🎲 Loaded 1d6 Armed",
   detail: `Your next board movement roll is locked to a ${pm.forcedNextDiceRoll} (consumes on roll).`
  });
 }
 if (pm.wardOfPassageActive) {
  list.push({
   id: "ward_passage",
   shortText: "🛡️ Ward of Passage: Negates next Hazard",
   title: "🛡️ Ward of Passage Armed",
   detail: "Automatically shatters to completely negate the next Hazard Event card you draw."
  });
 }
 if (Number(pm.nextMoveBonus || 0) !== 0) {
  const b = Number(pm.nextMoveBonus);
  list.push({
   id: "zephyr_move",
   shortText: `🥾 Move Mod: ${b > 0 ? `+${b}` : b} Tiles next roll`,
   title: "🥾 Movement Modifier",
   detail: `Adds ${b > 0 ? `+${b}` : b} tiles to your very next 1d6 movement roll.`
  });
 }
 if (Number(pm.doubleRubyTilesRemaining || 0) > 0) {
  const r = Number(pm.doubleRubyTilesRemaining);
  list.push({
   id: "fortune_magnet",
   shortText: `🧲 2× Rubies (${r} tile${r === 1 ? "" : "s"} left)`,
   title: "🧲 Fortune's Magnet",
   detail: `Doubles Ruby payouts from battles and treasure chests for the next ${r} reward tile${r === 1 ? "" : "s"}.`
  });
 }
 if (sd.activeMealBuff && sd.activeMealBuff.name) {
  const mb = sd.activeMealBuff;
  const stars = "★".repeat(Math.max(1, Number(mb.stars || 1)));
  const fights = Math.max(1, Number(mb.fightsRemaining || 1));
  const cleanEffect = String(mb.label || "").replace(/\s*\(\d+\s*fights?\)/i, "").trim();
  const multPct = Math.round(Number(mb.multiplier || 1) * 100);
  list.push({
   id: "meal_buff",
   shortText: `🍲 ${mb.name} (${stars}): ${cleanEffect}`,
   title: `🍲 ${mb.name} (${stars})`,
   detail: `${cleanEffect} • Potency: ${multPct}% (${stars}) • Remaining: ${fights} fight${fights === 1 ? "" : "s"}.`
  });
 }
 return list;
};

window.showBuffDetailPopup = function (buffObj) {
 if (!buffObj) return;
 let pop = document.getElementById("active-buff-detail-popover");
 const host = document.getElementById("game-shell") || document.body;
 if (!pop) {
  pop = document.createElement("div");
  pop.id = "active-buff-detail-popover";
  pop.className = "buff-detail-popover hidden";
  host.appendChild(pop);
 }
 pop.innerHTML = `
  <div class="bdp-card">
   <div class="bdp-head">
    <span>${buffObj.title}</span>
    <button type="button" class="bdp-close" aria-label="Close">✕</button>
   </div>
   <div class="bdp-body">${buffObj.detail}</div>
  </div>
 `;
 pop.classList.remove("hidden");
 const closeFn = () => pop.classList.add("hidden");
 const closeBtn = pop.querySelector(".bdp-close");
 if (closeBtn) closeBtn.onclick = closeFn;
 pop.onclick = (ev) => { if (ev.target === pop) closeFn(); };
 clearTimeout(pop._autoHide);
 pop._autoHide = setTimeout(closeFn, 4800);
};

window.renderActiveBuffPillsInto = function (containerEl) {
 if (!containerEl) return;
 const list = window.getActiveBuffDescriptors(saveData);
 if (!list.length) {
  containerEl.innerHTML = "";
  containerEl.classList.add("empty");
  return;
 }
 containerEl.classList.remove("empty");
 containerEl.innerHTML = list.map((b, i) =>
  `<button type="button" class="board-buff-pill" data-buff-idx="${i}" title="Tap for details">${b.shortText}</button>`
 ).join("");
 containerEl.querySelectorAll(".board-buff-pill").forEach(btn => {
  btn.onclick = (ev) => {
   ev.stopPropagation();
   const picked = list[Number(btn.dataset.buffIdx || 0)];
   window.showBuffDetailPopup(picked);
  };
 });
};

window.autoTrimBannerImg = function (imgEl) {
 if (!imgEl || imgEl.dataset.trimmed === "1") return;
 try {
  const nw = imgEl.naturalWidth || 0;
  const nh = imgEl.naturalHeight || 0;
  if (nw < 16 || nh < 16) return;
  const c = document.createElement("canvas");
  c.width = nw;
  c.height = nh;
  const ctx = c.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(imgEl, 0, 0);
  const data = ctx.getImageData(0, 0, nw, nh).data;
  let minX = nw, minY = nh, maxX = -1, maxY = -1;
  for (let y = 0; y < nh; y++) {
   const rowOff = y * nw * 4;
   for (let x = 0; x < nw; x++) {
    if (data[rowOff + x * 4 + 3] > 20) {
     if (x < minX) minX = x;
     if (x > maxX) maxX = x;
     if (y < minY) minY = y;
     if (y > maxY) maxY = y;
    }
   }
  }
  if (maxX <= minX || maxY <= minY) return;
  const tw = maxX - minX + 1;
  const th = maxY - minY + 1;
  imgEl.dataset.trimmed = "1";
  if (tw < nw * 0.96 || th < nh * 0.96) {
   const out = document.createElement("canvas");
   out.width = tw;
   out.height = th;
   out.getContext("2d").drawImage(c, minX, minY, tw, th, 0, 0, tw, th);
   imgEl.src = out.toDataURL("image/png");
  }
  if (imgEl.parentElement) {
   imgEl.parentElement.classList.add("is-trimmed");
   imgEl.parentElement.style.aspectRatio = `${tw} / ${th}`;
  }
 } catch (_) {}
};

window.autoTrimDockButtonBg = function () {
 if (window._dockBgTrimmed) return;
 const img = new Image();
 img.onload = function () {
  try {
   const nw = img.naturalWidth || 0;
   const nh = img.naturalHeight || 0;
   if (nw < 16 || nh < 16) return;
   const c = document.createElement("canvas");
   c.width = nw;
   c.height = nh;
   const ctx = c.getContext("2d");
   if (!ctx) return;
   ctx.drawImage(img, 0, 0);
   const data = ctx.getImageData(0, 0, nw, nh).data;
   let minX = nw, minY = nh, maxX = -1, maxY = -1;
   for (let y = 0; y < nh; y++) {
    const rowOff = y * nw * 4;
    for (let x = 0; x < nw; x++) {
     if (data[rowOff + x * 4 + 3] > 20) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
     }
    }
   }
   if (maxX <= minX || maxY <= minY) return;
   const tw = maxX - minX + 1;
   const th = maxY - minY + 1;
   const out = document.createElement("canvas");
   out.width = tw;
   out.height = th;
   out.getContext("2d").drawImage(c, minX, minY, tw, th, 0, 0, tw, th);
   const trimmedUrl = out.toDataURL("image/png");
   document.documentElement.style.setProperty("--dock-side-bg", `url("${trimmedUrl}")`);
   document.documentElement.style.setProperty("--dock-side-bg-size", "100% 100%");
   window._dockBgTrimmed = true;
  } catch (_) {}
 };
 img.src = "assets/ui/btn_dock_side.png?v=7.7.32";
};
window.autoTrimDockButtonBg();

window.autoTrimDialogueScrollBg = function () {
 if (window._dialogueScrollTrimmed) return;
 const img = new Image();
 img.onload = function () {
  try {
   const nw = img.naturalWidth || 0;
   const nh = img.naturalHeight || 0;
   if (nw < 32 || nh < 32) return;
   const c = document.createElement("canvas");
   c.width = nw;
   c.height = nh;
   const ctx = c.getContext("2d");
   if (!ctx) return;
   ctx.drawImage(img, 0, 0);
   const data = ctx.getImageData(0, 0, nw, nh).data;
   let minX = nw, minY = nh, maxX = -1, maxY = -1;
   for (let y = 0; y < nh; y++) {
    const rowOff = y * nw * 4;
    for (let x = 0; x < nw; x++) {
     if (data[rowOff + x * 4 + 3] > 24) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
     }
    }
   }
   if (maxX <= minX || maxY <= minY) return;
   const tw = maxX - minX + 1;
   const th = maxY - minY + 1;
   const out = document.createElement("canvas");
   out.width = tw;
   out.height = th;
   out.getContext("2d").drawImage(c, minX, minY, tw, th, 0, 0, tw, th);
   const trimmedUrl = out.toDataURL("image/png");
   document.documentElement.style.setProperty("--dialogue-scroll-bg", `url("${trimmedUrl}")`);
   document.documentElement.style.setProperty("--dialogue-scroll-aspect", `${tw} / ${th}`);
   window._dialogueScrollTrimmed = true;
  } catch (_) {}
 };
 img.src = "assets/ui/dialogue_scroll_bg.png?v=7.8.6";
};
window.autoTrimDialogueScrollBg();

window.autoTrimCombatActionBg = function () {
 if (window._combatActionBgTrimmed) return;
 const img = new Image();
 img.onload = function () {
  try {
   const nw = img.naturalWidth || 0;
   const nh = img.naturalHeight || 0;
   if (nw < 24 || nh < 24) return;
   const c = document.createElement("canvas");
   c.width = nw;
   c.height = nh;
   const ctx = c.getContext("2d");
   if (!ctx) return;
   ctx.drawImage(img, 0, 0);
   const data = ctx.getImageData(0, 0, nw, nh).data;
   let minX = nw, minY = nh, maxX = -1, maxY = -1;
   for (let y = 0; y < nh; y++) {
    const rowOff = y * nw * 4;
    for (let x = 0; x < nw; x++) {
     if (data[rowOff + x * 4 + 3] > 20) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
     }
    }
   }
   if (maxX <= minX || maxY <= minY) return;
   const tw = maxX - minX + 1;
   const th = maxY - minY + 1;
   const out = document.createElement("canvas");
   out.width = tw;
   out.height = th;
   out.getContext("2d").drawImage(c, minX, minY, tw, th, 0, 0, tw, th);
   const trimmedUrl = out.toDataURL("image/png");
   document.documentElement.style.setProperty("--combat-action-bg", `url("${trimmedUrl}")`);
   document.documentElement.style.setProperty("--combat-action-aspect", `${tw} / ${th}`);
   window._combatActionBgTrimmed = true;
  } catch (_) {}
 };
 img.src = "assets/ui/btn_combat_action.png?v=7.8.8";
};
window.autoTrimCombatActionBg();

window.syncCutinScrollArrows = function () {
 const barkEl = document.getElementById("cutin-bark-text");
 const btnsEl = document.querySelector("#cutin-dialogue-card .cutin-scroll-btns");
 if (!barkEl || !btnsEl) return;
 barkEl.scrollTop = 0;
 const checkOverflow = () => {
  const needsScroll = (barkEl.scrollHeight - barkEl.clientHeight) > 4;
  btnsEl.style.display = needsScroll ? "flex" : "none";
 };
 checkOverflow();
 requestAnimationFrame(checkOverflow);
 setTimeout(checkOverflow, 60);
};

const MAX_RUBIES = 9999999;
window.formatHudRubies = function (val) {
 const clamped = Math.min(MAX_RUBIES, Math.max(0, Math.floor(Number(val) || 0)));
 const padded = String(clamped).padStart(7, "0");
 return `${padded.slice(0, 1)},${padded.slice(1, 4)},${padded.slice(4)}`;
};

window.getPartyExpBarState = function (sd = saveData) {
 const lvl = Math.min(MAX_LEVEL, Math.max(1, Number((sd && sd.level) || 1)));
 if (lvl >= MAX_LEVEL) {
  return { level: MAX_LEVEL, pct: 100, label: `Lvl. ${MAX_LEVEL}/${MAX_LEVEL}` };
 }
 const prevFloor = lvl <= 1 ? 0 : getCumulativeXpThresholdForNextLevel(lvl - 1);
 const nextCeil = getCumulativeXpThresholdForNextLevel(lvl);
 const span = Math.max(1, nextCeil - prevFloor);
 const curXp = Math.max(prevFloor, (Number((sd && sd.xp) || 0)) + (Number((sd && sd.xpCarry) || 0)));
 const pct = Math.max(0, Math.min(100, Math.round(((curXp - prevFloor) / span) * 100)));
 return { level: lvl, pct, label: `Lvl. ${lvl}/${MAX_LEVEL}` };
};

function syncHudExpBar() {
 if (!saveData) return;
 const st = window.getPartyExpBarState(saveData);
 const fillEl = document.getElementById("hud-exp-fill");
 const lblEl = document.getElementById("hud-exp-level");
 const wStr = `${st.pct}%`;
 if (fillEl && fillEl.style.width !== wStr) fillEl.style.width = wStr;
 if (lblEl && lblEl.textContent !== st.label) lblEl.textContent = st.label;
}

function updateBoardHud() {
 if (!saveData) return;
 saveData.rubies = Math.min(MAX_RUBIES, Math.max(0, Math.floor(Number(saveData.rubies ?? 0))));
 const bNum = Number(saveData.boardIndex || 1);
 const elBoard = document.getElementById("hud-board-name");
 const elTile = document.getElementById("hud-tile-num");
 const elRubies = document.getElementById("hud-rubies");
 const elLevel = document.getElementById("hud-level");
 if (elBoard) elBoard.textContent = BOARD_NAMES[bNum] || `Board ${bNum}`;
 if (elTile) elTile.textContent = String(saveData.tileIndex || 1);
 if (elRubies) elRubies.textContent = window.formatHudRubies(saveData.rubies);
 if (elLevel) elLevel.textContent = String(saveData.level || 1);
 syncHudExpBar();

 window.renderActiveBuffPillsInto(document.getElementById("board-active-buffs"));
 window.renderActiveBuffPillsInto(document.getElementById("combat-active-buffs"));
 renderBoardPartyStrip();
 if (window.OtherRealm && typeof window.OtherRealm.evaluateBoardTriggers === "function") window.OtherRealm.evaluateBoardTriggers();
}
window.updateBoardHud = updateBoardHud;

window.showToast = function (msg) {
 const container = document.getElementById("toast-container");
 if (!container) return;
 const pill = document.createElement("div");
 pill.className = "toast-pill";
 pill.textContent = msg;
 container.appendChild(pill);
 setTimeout(() => { pill.classList.add("fade-out"); setTimeout(() => pill.remove(), 350); }, 2400);
};

window.buildPeddlerDeals = function (boardIndex, opts = {}) {
 const sd = saveData;
 const bIdx = Math.max(1, Number(boardIndex || (sd && sd.boardIndex) || 1));
 const cpPed = (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function")
  ? (window.AchievementSystem.getEquippedCosmeticPassives(sd).stats || {})
  : {};
 const baseDiscMult = opts.discountPct ? Math.max(0.25, 1 - Number(opts.discountPct) / 100) : 1.0;
 const bgPedDiscMult = Number(cpPed.peddlerDiscountPct || 0) > 0 ? Math.max(0.25, 1 - Number(cpPed.peddlerDiscountPct) / 100) : 1.0;
 const vaultCost = Math.max(120, Math.round(550 * bIdx * baseDiscMult * bgPedDiscMult));
 const safeHpPct = Math.min(90, Math.max(0, Number(cpPed.peddlerSafeHpPct || 0)));
 const claimPeddlerRelic = () => {
 if (!window.LootSystem) return "Relic";
 const rel = window.LootSystem.rollSmartRelicDrop(50, { maxBoardIndex: bIdx + 1 });
 if (rel.item) { window.autoEquipRelicIfSlotOpen(rel.item.id); return rel.item.name; }
 if (rel.bonusRubies > 0 && sd) { sd.rubies = (sd.rubies || 0) + rel.bonusRubies; return `+${rel.bonusRubies} Rubies (All Relics Owned)`; }
 return "Mastery Relic";
 };
 const hpTollLabel = safeHpPct > 0 ? `${safeHpPct}% Max HP` : "1 HP";
 return [
 {
 id: "PEDDLER_VAULT", exclusiveRelicChoice: true,
 name: "1. The Smuggler's Vault (Ruby Toll)",
 desc: `Pay ◆ ${vaultCost} Rubies to claim 1 unowned Elemental Mastery Relic cleanly (no curse).`,
 price: vaultCost, onAccept: () => claimPeddlerRelic()
 },
 {
 id: "PEDDLER_SHADOW", exclusiveRelicChoice: true,
 name: "2. The Blood Pact (Flesh Toll)",
 desc: `0 Rubies — drops living party to ${hpTollLabel} & 0 MP, drains -100 Limit, and inflicts [Void Hex] (2 fights) for 1 unowned Mastery Relic.`,
 price: 0,
 onAccept: () => {
 if (sd && Array.isArray(sd.party)) {
 sd.party.forEach(h => {
  if ((h.hp || 0) > 0) {
   const floorHp = safeHpPct > 0 ? Math.max(1, Math.round(Number(h.maxHp || 100) * (safeHpPct / 100))) : 1;
   h.hp = Math.min(h.hp, floorHp);
  }
  h.mp = 0;
  h.lb = Math.max(0, Number(h.lb || 0) - 100);
 });
 }
 if (sd) {
 if (!sd.runFlags || typeof sd.runFlags !== "object") sd.runFlags = { bloodPactSigned: false, orinHintsShown: {} };
 sd.runFlags.bloodPactSigned = true;
 }
 if (sd && sd.pendingModifiers) {
 sd.pendingModifiers.startStatuses = [{ id: "sts_void_hex", name: "Void Hex", turns: 2 }];
 sd.pendingModifiers.startStatusEncounters = Math.max(2, Number(sd.pendingModifiers.startStatusEncounters || 0));
 }
 return claimPeddlerRelic();
 }
 }
 ];
};

window.openPeddlerModal = function (deals, onComplete) {
 if (!Array.isArray(deals) || deals.length === 0) deals = window.buildPeddlerDeals(saveData && saveData.boardIndex);
 const modal = document.getElementById("modal-peddler");
 const list = document.getElementById("peddler-deals-list");
 const rubyVal = document.getElementById("peddler-ruby-val");
 const leaveBtn = document.getElementById("btn-peddler-leave");
 if (!modal || !list) { if (typeof onComplete === "function") onComplete(); return; }

 const refreshDeals = () => {
 if (rubyVal) rubyVal.textContent = String(saveData.rubies || 0);
 list.innerHTML = (deals || []).map((d, idx) => `
 <div class="shop-item-row">
 <div><div class="shop-item-title">${d.name}</div><div class="shop-item-sub">${d.desc || "Rare Astral Bargain"}</div></div>
 <button type="button" class="hud-chip-btn peddler-buy-btn" data-idx="${idx}" ${d.sold || (saveData.rubies || 0) < d.price ? "disabled" : ""}>
 ${d.sealedByChoice ? "SEALED" : (d.sold ? "CLAIMED" : (d.price === 0 ? "BLOOD PACT" : `◆ ${d.price}`))}
 </button>
 </div>
 `).join("");

 list.querySelectorAll(".peddler-buy-btn").forEach(btn => {
 btn.addEventListener("click", () => {
 const deal = deals[Number(btn.dataset.idx)];
 if (!deal || deal.sold || (saveData.rubies || 0) < deal.price) return;
 saveData.rubies -= deal.price;
 deal.sold = true;
 if (deal.exclusiveRelicChoice) {
 (deals || []).forEach(other => { if (other !== deal && other.exclusiveRelicChoice) { other.sold = true; other.sealedByChoice = true; } });
 }
 let rewardLabel = deal.name;
 if (typeof deal.onAccept === "function") {
 const out = deal.onAccept();
 if (typeof out === "string" && out) rewardLabel = out;
 } else if (deal.id && saveData.inventory && Array.isArray(saveData.inventory.relics)) {
 saveData.inventory.relics.push(deal.id);
 saveData.armoryUnlocked[deal.id] = true;
 }
 if (window.AchievementSystem && typeof window.AchievementSystem.recordPeddlerDeal === "function") window.AchievementSystem.recordPeddlerDeal();
 writeLocalSave(saveData);
 updateBoardHud();
 window.showToast(`🔮 Relic Claimed: ${rewardLabel}!`);
 refreshDeals();
 });
 });
 };

 refreshDeals();
 const showModalNow = () => {
 if (window.AudioEngine && typeof window.AudioEngine.play === "function") {
  window.AudioEngine.play("peddler");
 }
 modal.classList.remove("hidden"); modal.style.display = "flex";
 };
 if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") {
 BoardEngine.playTileCutin("PEDDLER", showModalNow, { boardIndex: Number(saveData.boardIndex || 1) });
 } else showModalNow();
 if (leaveBtn) {
 leaveBtn.onclick = () => {
 modal.classList.add("hidden"); modal.style.display = "none";
 if (window.AudioEngine && typeof window.AudioEngine.playBoardBgm === "function") {
  window.AudioEngine.playBoardBgm((saveData && saveData.boardIndex) || 1);
 }
 if (typeof onComplete === "function") onComplete();
 };
 }
};

let uiAudioCtx = null;
window.playUiTap = function () {
 if (saveData && (saveData.audioMuted || saveData.sfxMuted)) return;
 const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
 if (sfxMult <= 0) return;
 try {
  const ctx = (typeof getSharedSfxAudioCtx === "function" ? getSharedSfxAudioCtx() : null) || uiAudioCtx;
  if (!ctx) {
   const Ctx = window.AudioContext || window.webkitAudioContext;
   if (!Ctx) return;
   uiAudioCtx = new Ctx();
  }
  const activeCtx = (typeof getSharedSfxAudioCtx === "function" ? getSharedSfxAudioCtx() : null) || uiAudioCtx;
  if (activeCtx.state === "suspended" || activeCtx.state === "interrupted") activeCtx.resume().catch(() => {});
  const now = activeCtx.currentTime;
  const osc = activeCtx.createOscillator();
  const gain = activeCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(920, now);
  osc.frequency.exponentialRampToValueAtTime(360, now + 0.032);
  gain.gain.setValueAtTime(0.16 * sfxMult, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
  osc.connect(gain);
  gain.connect(activeCtx.destination);
  osc.start(now);
  osc.stop(now + 0.04);
 } catch (e) {}
};

document.addEventListener("pointerdown", (ev) => {
 const btn = ev.target && ev.target.closest("button");
 if (btn && !btn.disabled) window.playUiTap();
}, { passive: true });

function toggleAudio() {
 saveData.audioMuted = !saveData.audioMuted;
 const bgm = document.getElementById("title-bgm");
 const vid = document.getElementById("title-bg-video");
 const btn = document.getElementById("btn-title-audio");
 if (bgm && !bgm.paused) { try { bgm.pause(); } catch (_) {} }
 if (window.AudioEngine) {
  if (!saveData.audioMuted && currentState === GAME_STATE.TITLE && !window.AudioEngine.getActiveKey()) {
   window.AudioEngine.play("title");
  }
  window.AudioEngine.syncVolume();
 }
 if (vid) vid.muted = true;
 if (btn) {
  btn.textContent = saveData.audioMuted ? "🔇" : "🔊";
  btn.classList.toggle("muted", saveData.audioMuted);
 }
 if (typeof window.syncSettingsUi === "function") window.syncSettingsUi();
 writeLocalSave(saveData);
}

let loopStarted = false;
function startRenderLoop() {
 if (loopStarted) return;
 loopStarted = true;
 const canvas = document.getElementById("stage");
 const ctx = canvas ? canvas.getContext("2d") : null;
 function frame(now) {
 if (canvas && ctx && typeof BoardEngine !== "undefined") {
 BoardEngine.update(now);
 BoardEngine.render(ctx, canvas);
 }
 if (currentState === GAME_STATE.BOARD && saveData) {
 if (saveData.rubies > MAX_RUBIES) saveData.rubies = MAX_RUBIES;
 const elTile = document.getElementById("hud-tile-num");
 const elRubies = document.getElementById("hud-rubies");
 const elLevel = document.getElementById("hud-level");
 const fmtRubies = window.formatHudRubies(saveData.rubies);
 if (elTile && elTile.textContent !== String(saveData.tileIndex || 1)) elTile.textContent = String(saveData.tileIndex || 1);
 if (elRubies && elRubies.textContent !== fmtRubies) elRubies.textContent = fmtRubies;
 if (elLevel && elLevel.textContent !== String(saveData.level || 1)) elLevel.textContent = String(saveData.level || 1);
 syncHudExpBar();
 }
 requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}

document.addEventListener("DOMContentLoaded", async () => {
 await loadAllGameData();
 updateContinueButton();
 if (typeof BoardEngine !== "undefined" && typeof BoardEngine.initAssets === "function") {
 BoardEngine.initAssets();
 BoardEngine.syncFromSave();
 }
 startRenderLoop();

 const vid = document.getElementById("title-bg-video");
 const bgm = document.getElementById("title-bgm");
 if (vid) vid.play().catch(() => {});
 if (bgm) { try { bgm.pause(); } catch (_) {} }
 if (window.AudioEngine && currentState === GAME_STATE.TITLE) {
  window.AudioEngine.play("title");
 }
 if (typeof window.preloadCustomSfx === "function") window.preloadCustomSfx();
 const unlockMedia = () => {
  if (typeof window.preloadCustomSfx === "function") window.preloadCustomSfx();
  if (vid && vid.paused) vid.play().catch(() => {});
  if (bgm && !bgm.paused) { try { bgm.pause(); } catch (_) {} }
  if (window.AudioEngine && !saveData.audioMuted && currentState === GAME_STATE.TITLE) {
   window.AudioEngine.play("title");
  }
  document.removeEventListener("pointerdown", unlockMedia);
 };
 document.addEventListener("pointerdown", unlockMedia);

 const btnAudio = document.getElementById("btn-title-audio");
 if (btnAudio) {
 btnAudio.textContent = saveData.audioMuted ? "🔇" : "🔊";
 btnAudio.classList.toggle("muted", Boolean(saveData.audioMuted));
 btnAudio.addEventListener("click", toggleAudio);
 }

 const btnNewGame = document.getElementById("btn-new-game");
 if (btnNewGame) {
 btnNewGame.addEventListener("click", () => {
 const prior = readLocalSave();
 const fresh = createDefaultSave();
 if (prior) {
 fresh.achievements = prior.achievements ? JSON.parse(JSON.stringify(prior.achievements)) : null;
 fresh.armoryUnlocked = Object.assign({}, fresh.armoryUnlocked, prior.armoryUnlocked || {});
 fresh.summonsUnlocked = Object.assign({}, prior.summonsUnlocked || {});
 fresh.starchartMastery = Object.assign({}, prior.starchartMastery || {});
 fresh.starManuscripts = prior.starManuscripts ? JSON.parse(JSON.stringify(prior.starManuscripts)) : null;
 fresh.slotTemper = Object.assign({}, prior.slotTemper || {});
 fresh.clearCount = Number(prior.clearCount || 0);
 fresh.otherRealmUnlocks = Object.assign({}, prior.otherRealmUnlocks || {});
 fresh.otherRealmDefeated = Object.assign({}, prior.otherRealmDefeated || {});
 fresh.superbossMaterials = Object.assign({}, prior.superbossMaterials || {});
 fresh.neonProtocolForgedCount = Number(prior.neonProtocolForgedCount || 0);
 fresh.unlockedRecipes = Array.isArray(prior.unlockedRecipes) && prior.unlockedRecipes.length ? prior.unlockedRecipes.slice() : fresh.unlockedRecipes;
 fresh.cookedDishes = Object.assign({}, prior.cookedDishes || {});
 fresh.eventsDiscovered = Object.assign({}, prior.eventsDiscovered || {});
 fresh.orinRiddlesSolved = Object.assign({}, prior.orinRiddlesSolved || {});
 fresh.owlWins = Number(prior.owlWins || 0);
 fresh.owlBestStreak = Number(prior.owlBestStreak || 0);
 fresh.owlTieWins = Number(prior.owlTieWins || 0);
 fresh.owlHighStakeWins = Number(prior.owlHighStakeWins || 0);
 fresh.starchartRingsSolved = Number(prior.starchartRingsSolved || 0);
 fresh.enemiesEncountered = Object.assign({}, prior.enemiesEncountered || {});
 fresh.audioMuted = Boolean(prior.audioMuted);
 fresh.musicVolume = Number(prior.musicVolume ?? prior.masterVolume ?? 100);
 fresh.sfxVolume = Number(prior.sfxVolume ?? 100);
 fresh.combatSpeed = [1, 2, 3, 4].includes(Number(prior.combatSpeed)) ? Number(prior.combatSpeed) : 1;
 fresh.cutinOncePerRun = false;
 if (prior.difficultyId && window.isDifficultyUnlocked(prior.difficultyId, fresh)) fresh.difficultyId = prior.difficultyId;
 fresh.seenCutins = {};
 if (prior.inventory) {
 fresh.inventory.weapons = Array.from(new Set([...(fresh.inventory.weapons || []), ...(prior.inventory.weapons || [])]));
 fresh.inventory.armor = Array.from(new Set([...(prior.inventory.armor || [])]));
 fresh.inventory.relics = Array.from(new Set([...(prior.inventory.relics || [])]));
 fresh.inventory.summons = Array.from(new Set([...(prior.inventory.summons || [])]));
 }
 }
 bindSaveGlobals(fresh);
 if (window.AchievementSystem && typeof window.AchievementSystem.recordNewCampaignStart === "function") {
 window.AchievementSystem.recordNewCampaignStart(Number(fresh.clearCount || 0) > 0);
 }

 if (window.LootSystem && typeof window.LootSystem.getArmoryMilestoneBonuses === "function") {
 const meta = window.LootSystem.getArmoryMilestoneBonuses();
 if (meta.tierReached >= 1) saveData.rubies += 100;
 if (meta.tierReached >= 2) {
 saveData.inventory.consumables.itm_board_01 = (saveData.inventory.consumables.itm_board_01 || 0) + 1;
 saveData.inventory.consumables.itm_tact_01 = (saveData.inventory.consumables.itm_tact_01 || 0) + 1;
 }
 if (meta.tierReached >= 3) saveData.party.forEach(h => { h.lb = 75; });
 if (meta.tierReached >= 4) {
 ["hero_mal_weapon", "hero_gen_weapon", "hero_beefstew_weapon", "hero_lambchop_weapon"].forEach(k => {
 saveData.slotTemper[k] = Math.max(1, Number(saveData.slotTemper[k] || 0));
 });
 }
 }

 window.syncPartyMaxStats(true);
 writeLocalSave(saveData);
 if (bgm) { try { bgm.pause(); } catch (_) {} }
 if (window.AudioEngine && typeof window.AudioEngine.stop === "function") window.AudioEngine.stop();

 const enterBoardNow = () => {
  // Show the Haven screen underneath with its still fallback image right away
  // so the title screen can never flash through during video loads.
  const havenEl = document.getElementById("ui-haven");
  const uiTitleEl = document.getElementById("ui-title");
  if (uiTitleEl) uiTitleEl.style.display = "none";
  if (havenEl) {
   havenEl.style.backgroundImage = "url('assets/ui/waygate_b1.png')";
   havenEl.style.backgroundSize = "cover";
   havenEl.style.backgroundPosition = "center";
   havenEl.style.display = "flex";
  }
  const playWaygateIntro = () => {
   if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") {
    BoardEngine.playTileCutin("WAYGATE_INTRO", () => window.showWaygateHaven(1), { boardIndex: 1 });
   } else {
    window.showWaygateHaven(1);
   }
  };
  playWaygateIntro();
 };
 const overlay = document.getElementById("cutinOverlay") || document.getElementById("cutin-overlay");
 const video = document.getElementById("cutinVideo") || document.getElementById("cutin-video");
 const npcStage = document.getElementById("cutin-npc-stage");
 const dlgCard = document.getElementById("cutin-dialogue-card");

 if (overlay && video) {
 const introSkipBtn = document.getElementById("btn-skip-cutin");
 let done = false;
 let startedPlaying = false;
 let fallbackTimer = setTimeout(() => { if (!startedPlaying) finishCutscene(); }, 7000);
 const finishCutscene = () => {
 if (done) return;
 done = true;
 clearTimeout(fallbackTimer);
 window._allowIntroCutsceneSkip = false;
 overlay.classList.remove("allow-intro-skip");
 video.oncanplay = null; video.onplaying = null; video.onended = null; video.onerror = null;
 video.pause(); video.removeAttribute("src"); video.load();
 overlay.onclick = null;
 if (introSkipBtn) introSkipBtn.onclick = null;
 overlay.style.opacity = "0";
 setTimeout(() => {
 overlay.style.display = "none"; overlay.classList.add("hidden");
 if (npcStage) npcStage.classList.add("hidden");
 if (dlgCard) dlgCard.classList.add("hidden");
 enterBoardNow();
 }, 220);
 };
 if (npcStage) npcStage.classList.add("hidden");
 if (dlgCard) dlgCard.classList.add("hidden");
 window._allowIntroCutsceneSkip = true;
 overlay.classList.add("allow-intro-skip");
 overlay.classList.remove("hidden");
 overlay.style.display = "flex";
 overlay.style.transition = "opacity 0.35s ease";
 requestAnimationFrame(() => { overlay.style.opacity = "1"; });
 const introFadeCtrl = typeof window.attachUnifiedCutinFade === "function" ? window.attachUnifiedCutinFade({ overlay, video, onComplete: finishCutscene, allowSkip: true }) : null;
 const skipIntroNow = () => { clearTimeout(fallbackTimer); if (introFadeCtrl) introFadeCtrl.triggerFadeOut(); else finishCutscene(); };
 overlay.onclick = skipIntroNow;
 if (introSkipBtn) introSkipBtn.onclick = skipIntroNow;
 window.markCutinSeen("INTRO_CUTSCENE");
 video.preload = "auto";
 const mGain = window.getMusicVolumeGain();
 video.volume = mGain;
 video.muted = Boolean(saveData.audioMuted || mGain <= 0);
 video.oncanplay = () => {
 startedPlaying = true; clearTimeout(fallbackTimer);
 const pr = video.play();
 if (pr && typeof pr.catch === "function") pr.catch(() => { video.muted = true; video.play().catch(finishCutscene); });
 };
 video.onplaying = () => { startedPlaying = true; clearTimeout(fallbackTimer); };
 video.onended = () => { if (introFadeCtrl && !introFadeCtrl.isFading()) introFadeCtrl.triggerFadeOut(); else if (!introFadeCtrl) finishCutscene(); };
 video.onerror = () => { if (!startedPlaying) { clearTimeout(fallbackTimer); finishCutscene(); } };
 video.src = "assets/videos/intro_cutscene.mp4";
 video.load();
 const p = video.play();
 if (p && typeof p.catch === "function") p.catch(() => { video.muted = true; video.play().catch(() => {}); });
 } else enterBoardNow();
 });
 }

 const btnContinue = document.getElementById("btn-continue");
 if (btnContinue) {
 btnContinue.addEventListener("click", () => {
 const loaded = readLocalSave();
 if (!loaded) return;
 bindSaveGlobals(loaded);
 if (window.AchievementSystem && typeof window.AchievementSystem.evaluateAll === "function") {
 window.AchievementSystem.evaluateAll({ silent: true });
 }
 window.syncPartyMaxStats(false);
 if (bgm) bgm.pause();
 setScreen(GAME_STATE.BOARD);
 if (window.AudioEngine && typeof window.AudioEngine.playBoardBgm === "function") {
  window.AudioEngine.playBoardBgm((loaded && loaded.boardIndex) || 1);
 }
 });
 }

 const modalMenu = document.getElementById("modal-menu");
 const btnMenu = document.getElementById("btn-menu");
 const btnCloseMenu = document.getElementById("btn-close-menu");
 const btnExport = document.getElementById("btn-export-save");
 const btnImport = document.getElementById("btn-import-save");
 const saveBox = document.getElementById("save-code-box");
 const saveStatus = document.getElementById("save-status");
 const btnSaveLoad = document.getElementById("btn-save-load");
 if (btnSaveLoad && modalMenu) {
 btnSaveLoad.addEventListener("click", () => {
 modalMenu.classList.remove("hidden"); modalMenu.style.display = "flex";
 if (saveBox) saveBox.value = btoa(unescape(encodeURIComponent(JSON.stringify(saveData))));
 if (saveStatus) saveStatus.textContent = "";
 });
 }

 const modalSettings = document.getElementById("modal-settings");
 const btnBoardSettings = document.getElementById("btn-board-settings");
 const btnCloseSettings = document.getElementById("btn-close-settings");
 const btnSettingsMute = document.getElementById("btn-settings-mute");
 const btnSettingsMuteMusic = document.getElementById("btn-settings-mute-music");
 const btnBoardMusicMute = document.getElementById("btn-board-music-mute");
 const btnSettingsMuteSfx = document.getElementById("btn-settings-mute-sfx");
 const musicSlider = document.getElementById("settings-music-slider");
 const musicVal = document.getElementById("settings-music-val");
 const sfxSlider = document.getElementById("settings-sfx-slider");
 const sfxVal = document.getElementById("settings-sfx-val");
 const clearsBadge = document.getElementById("settings-clears-badge");
 const diffGrid = document.getElementById("settings-diff-grid");
 const diffSummary = document.getElementById("settings-diff-summary");
 const speedPills = document.getElementById("settings-speed-pills");
 const btnCutinOnce = document.getElementById("btn-settings-cutin-once");

 const syncSettingsUi = () => {
 const mVol = Math.max(0, Math.min(100, Number(saveData.musicVolume ?? saveData.masterVolume ?? 100)));
 const sVol = Math.max(0, Math.min(100, Number(saveData.sfxVolume ?? 100)));
 if (musicSlider) musicSlider.value = String(mVol);
 if (musicVal) musicVal.textContent = `${mVol}%`;
 if (sfxSlider) sfxSlider.value = String(sVol);
 if (sfxVal) sfxVal.textContent = `${sVol}%`;
 if (btnSettingsMute) btnSettingsMute.textContent = saveData.audioMuted ? "🔇 MUTED" : "🔊 ON";
 if (btnSettingsMuteMusic) {
  const mOff = Boolean(saveData.audioMuted || saveData.musicMuted);
  btnSettingsMuteMusic.textContent = mOff ? "🔇" : "🔊";
  btnSettingsMuteMusic.style.opacity = mOff ? "0.55" : "1";
 }
 if (btnBoardMusicMute) {
  const mOff = Boolean(saveData.audioMuted || saveData.musicMuted);
  const nextGlyph = mOff ? "🔇" : "🔊";
  if (btnBoardMusicMute.dataset.glyph !== nextGlyph) {
   btnBoardMusicMute.dataset.glyph = nextGlyph;
   btnBoardMusicMute.textContent = nextGlyph;
  }
  btnBoardMusicMute.classList.toggle("muted", mOff);
 }
 if (btnSettingsMuteSfx) {
  const sOff = Boolean(saveData.audioMuted || saveData.sfxMuted);
  btnSettingsMuteSfx.textContent = sOff ? "🔇" : "🔊";
  btnSettingsMuteSfx.style.opacity = sOff ? "0.55" : "1";
 }
 const bgmEl = document.getElementById("title-bgm");
 if (bgmEl) { bgmEl.volume = mVol / 100; bgmEl.muted = Boolean(saveData.audioMuted || mVol <= 0); }
 const clears = Number(saveData.clearCount || 0);
 if (clearsBadge) clearsBadge.textContent = `Clears: ${clears}`;
 const activeDiff = window.getActiveDifficulty(saveData);
 saveData.difficultyId = activeDiff.difficulty_id;
 if (diffGrid) {
 const labelMap = {
 diff_story: "Story (Easy)",
 diff_standard: "Standard",
 diff_veteran: clears >= 1 ? "Veteran (Hard)" : "🔒 Veteran (1 Clear)",
 diff_ascendant: clears >= 3 ? "Ascendant" : `🔒 Ascendant (${clears}/3)`
 };
 diffGrid.querySelectorAll("button[data-diff]").forEach(btn => {
 const dId = btn.dataset.diff;
 const unlocked = window.isDifficultyUnlocked(dId, saveData);
 btn.textContent = labelMap[dId] || dId;
 btn.disabled = !unlocked;
 btn.classList.toggle("locked", !unlocked);
 btn.classList.toggle("active", dId === activeDiff.difficulty_id);
 });
 }
 if (diffSummary && activeDiff) {
 diffSummary.innerHTML = `<strong>${activeDiff.difficulty_name}</strong> — Enemy HP ${Math.round(activeDiff.hp_mp_mult * 100)}% • ATK/INT ${Math.round(activeDiff.str_int_mult * 100)}% • XP ${Math.round(activeDiff.xp_mult * 100)}% • Rubies ${Math.round(activeDiff.ruby_mult * 100)}%<br><span style="color:#94a3b8;">${activeDiff.extra_mechanics_and_ai_rules}</span>`;
 }
 const allow4x = Boolean(window.AchievementSystem && typeof window.AchievementSystem.isTurbo4xUnlocked === "function" && window.AchievementSystem.isTurbo4xUnlocked(saveData));
 const spd4Btn = document.getElementById("settings-spd-4x");
 if (spd4Btn) {
 spd4Btn.classList.toggle("hidden", !allow4x);
 spd4Btn.style.display = allow4x ? "" : "none";
 }
 const spd = (allow4x ? [1, 2, 3, 4] : [1, 2, 3]).includes(Number(saveData.combatSpeed)) ? Number(saveData.combatSpeed) : 1;
 if (speedPills) {
 speedPills.querySelectorAll("button[data-spd]").forEach(btn => { btn.classList.toggle("active", Number(btn.dataset.spd) === spd); });
 }
 saveData.cutinOncePerRun = false;
 if (btnCutinOnce) {
 const cutinRow = btnCutinOnce.closest(".settings-row-inline");
 if (cutinRow) {
  cutinRow.style.display = "none";
  const prevRow = cutinRow.previousElementSibling;
  if (prevRow && prevRow.classList.contains("settings-row-inline")) {
   prevRow.style.marginBottom = "0";
  }
 } else {
  btnCutinOnce.style.display = "none";
 }
 }
 };
 window.syncSettingsUi = syncSettingsUi;
 syncSettingsUi();

 const openSettingsModal = () => { if (!modalSettings) return; syncSettingsUi(); modalSettings.classList.remove("hidden"); modalSettings.style.display = "flex"; };
 if (btnMenu) btnMenu.addEventListener("click", openSettingsModal);
 if (btnBoardSettings) btnBoardSettings.addEventListener("click", openSettingsModal);
 if (btnCloseSettings && modalSettings) btnCloseSettings.addEventListener("click", () => { modalSettings.classList.add("hidden"); modalSettings.style.display = "none"; });
 if (modalSettings) modalSettings.addEventListener("click", (ev) => { if (ev.target === modalSettings) { modalSettings.classList.add("hidden"); modalSettings.style.display = "none"; } });
 if (btnSettingsMute) btnSettingsMute.addEventListener("click", () => { toggleAudio(); syncSettingsUi(); });
 const toggleMusicMuteOnly = () => {
  if (saveData.audioMuted) {
   saveData.audioMuted = false;
   saveData.musicMuted = false;
   const btnTitleAudio = document.getElementById("btn-title-audio");
   if (btnTitleAudio) {
    btnTitleAudio.textContent = "🔊";
    btnTitleAudio.classList.remove("muted");
   }
  } else {
   saveData.musicMuted = !saveData.musicMuted;
  }
  if (window.AudioEngine) window.AudioEngine.syncVolume();
  syncSettingsUi();
  writeLocalSave(saveData);
 };
 if (btnSettingsMuteMusic) btnSettingsMuteMusic.addEventListener("click", toggleMusicMuteOnly);
 if (btnBoardMusicMute) btnBoardMusicMute.addEventListener("click", toggleMusicMuteOnly);
 if (btnSettingsMuteSfx) btnSettingsMuteSfx.addEventListener("click", () => {
  saveData.sfxMuted = !saveData.sfxMuted;
  if (window.AudioEngine) window.AudioEngine.syncVolume();
  syncSettingsUi();
  writeLocalSave(saveData);
 });
 if (musicSlider) musicSlider.addEventListener("input", () => {
  saveData.musicVolume = Number(musicSlider.value);
  saveData.masterVolume = saveData.musicVolume;
  if (saveData.musicVolume > 0 && saveData.musicMuted) saveData.musicMuted = false;
  if (window.AudioEngine) window.AudioEngine.syncVolume();
  syncSettingsUi();
  writeLocalSave(saveData);
 });
 if (sfxSlider) sfxSlider.addEventListener("input", () => {
  saveData.sfxVolume = Number(sfxSlider.value);
  if (saveData.sfxVolume > 0 && saveData.sfxMuted) saveData.sfxMuted = false;
  if (window.AudioEngine) window.AudioEngine.syncVolume();
  syncSettingsUi();
  writeLocalSave(saveData);
 });
 if (diffGrid) {
 diffGrid.querySelectorAll("button[data-diff]").forEach(btn => {
 btn.addEventListener("click", () => {
 const dId = btn.dataset.diff;
 if (!window.isDifficultyUnlocked(dId, saveData)) return;
 saveData.difficultyId = dId; syncSettingsUi(); writeLocalSave(saveData);
 window.showToast(`⚙️ Difficulty set to ${window.getActiveDifficulty(saveData).difficulty_name}`);
 });
 });
 }
 if (speedPills) {
 speedPills.querySelectorAll("button[data-spd]").forEach(btn => {
 btn.addEventListener("click", () => { saveData.combatSpeed = Number(btn.dataset.spd) || 1; syncSettingsUi(); writeLocalSave(saveData); });
 });
 }
 window.bindCutinOverlaySkipGuard();
 if (btnCloseMenu && modalMenu) btnCloseMenu.addEventListener("click", () => { modalMenu.classList.add("hidden"); modalMenu.style.display = "none"; });
 if (btnExport && saveBox) btnExport.addEventListener("click", () => { saveBox.value = btoa(unescape(encodeURIComponent(JSON.stringify(saveData)))); if (saveStatus) saveStatus.textContent = "✅ Save code exported!"; });
 if (btnImport && saveBox) {
 btnImport.addEventListener("click", () => {
 try {
 const decoded = JSON.parse(decodeURIComponent(escape(atob(saveBox.value.trim()))));
 writeLocalSave(decoded);
 window.syncPartyMaxStats(false);
 if (saveStatus) saveStatus.textContent = "✅ Save code imported! Tap CONTINUE.";
 } catch (e) { if (saveStatus) saveStatus.textContent = "❌ Invalid save code."; }
 });
 }

 const modalCredits = document.getElementById("modal-credits");
 let _malTitleTaps = 0;
 let _malTitleTimer = null;
 const malTitleSpot = document.getElementById("btn-easter-mal-title");
 if (malTitleSpot) {
  malTitleSpot.addEventListener("pointerdown", (ev) => {
   ev.preventDefault();
   _malTitleTaps++;
   clearTimeout(_malTitleTimer);
   _malTitleTimer = setTimeout(() => { _malTitleTaps = 0; }, 3500);
   if (_malTitleTaps >= 5) {
    _malTitleTaps = 0;
    window.showToast('🔥 Mal: "Honestly? I could have coded a better game than this."');
   }
  });
 }

 let _creditsVerTaps = 0;
 const creditsVerEl = document.getElementById("credits-version");
 if (creditsVerEl) {
  creditsVerEl.style.cursor = "pointer";
  creditsVerEl.addEventListener("click", () => {
   _creditsVerTaps++;
   if (_creditsVerTaps >= 7) {
    _creditsVerTaps = 0;
    const th = document.getElementById("credits-special-thanks");
    if (th) th.textContent = 'Orin whispers: "Special thanks to the creator for keeping Beefstew out of the star charts and somehow balancing all four of these idiots."';
    window.showToast("✨ Secret Credits note unlocked!");
   }
  });
 }

 const btnCredits = document.getElementById("btn-credits");
 const btnCloseCredits = document.getElementById("btn-close-credits");
 if (btnCredits && modalCredits) btnCredits.addEventListener("click", () => { modalCredits.classList.remove("hidden"); modalCredits.style.display = "flex"; });
 if (btnCloseCredits && modalCredits) btnCloseCredits.addEventListener("click", () => { modalCredits.classList.add("hidden"); modalCredits.style.display = "none"; });

 const btnMainMenu = document.getElementById("btn-main-menu") || document.getElementById("btn-board-title");
 if (btnMainMenu) btnMainMenu.addEventListener("click", () => { writeLocalSave(saveData); setScreen(GAME_STATE.TITLE); });

 const btnRoll = document.getElementById("btn-roll-dice");
 if (btnRoll) btnRoll.addEventListener("click", () => { if (typeof BoardEngine !== "undefined" && typeof BoardEngine.rollDice === "function") BoardEngine.rollDice(); });

 const btnPrevBoard = document.getElementById("btn-prev-board");
 const btnNextBoard = document.getElementById("btn-next-board");
 const dbgBoardSelect = document.getElementById("dbg-board-select");
 const syncDbgBoardSelect = () => {
  if (dbgBoardSelect && saveData) dbgBoardSelect.value = String(saveData.boardIndex || 1);
 };
 if (window.ENABLE_DEBUG_MENU) {
  if (btnPrevBoard) btnPrevBoard.addEventListener("click", () => {
   if (typeof BoardEngine !== "undefined") BoardEngine.switchBoard(-1);
   updateBoardHud();
   syncDbgBoardSelect();
   if (typeof window.showToast === "function" && saveData) {
    const b = Number(saveData.boardIndex || 1);
    window.showToast(`🗺️ Switched to ${BOARD_NAMES[b] || ("Board " + b)}`);
   }
  });
  if (btnNextBoard) btnNextBoard.addEventListener("click", () => {
   if (typeof BoardEngine !== "undefined") BoardEngine.switchBoard(1);
   updateBoardHud();
   syncDbgBoardSelect();
   if (typeof window.showToast === "function" && saveData) {
    const b = Number(saveData.boardIndex || 1);
    window.showToast(`🗺️ Switched to ${BOARD_NAMES[b] || ("Board " + b)}`);
   }
  });
  if (dbgBoardSelect) dbgBoardSelect.addEventListener("change", () => {
   const targetB = Number(dbgBoardSelect.value || 1);
   if (typeof BoardEngine !== "undefined" && typeof BoardEngine.setBoard === "function") {
    BoardEngine.setBoard(targetB);
   }
   updateBoardHud();
   syncDbgBoardSelect();
   if (typeof window.showToast === "function" && saveData) {
    const b = Number(saveData.boardIndex || 1);
    window.showToast(`🗺️ Switched to ${BOARD_NAMES[b] || ("Board " + b)}`);
   }
  });
 }

 const btnOpenShop = document.getElementById("btn-open-shop");
 if (btnOpenShop) {
 btnOpenShop.addEventListener("click", () => {
 const bNum = Number(saveData.boardIndex || 1);
 const launchShop = () => { if (window.ShopModal && typeof window.ShopModal.open === "function") window.ShopModal.open({ boardIndex: bNum, keepCutinBark: true }); };
 if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") BoardEngine.playTileCutin("SHOP", launchShop, { boardIndex: bNum });
 else launchShop();
 });
 }

 const btnOpenArmory = document.getElementById("btn-open-armory");
 if (btnOpenArmory) {
 btnOpenArmory.addEventListener("click", () => {
 if (window.ArmoryModal && typeof window.ArmoryModal.open === "function") window.ArmoryModal.open();
 else if (window.CombatEngine && typeof window.CombatEngine.openCharacterSheet === "function") window.CombatEngine.openCharacterSheet(0);
 else window.showToast("🛡️ Astral Armory — Coming next!");
 });
 }

 const btnOpenBag = document.getElementById("btn-open-bag");
 if (btnOpenBag) btnOpenBag.addEventListener("click", () => { if (window.BagModal && typeof window.BagModal.open === "function") window.BagModal.open("all"); });
 const btnOpenCook = document.getElementById("btn-open-cook");
 if (btnOpenCook) btnOpenCook.addEventListener("click", () => { if (window.CookingSystem && typeof window.CookingSystem.open === "function") window.CookingSystem.open(); });

 // === DEBUG MENU ===
 const btnDebugMenu = document.getElementById("btn-debug-menu");
 const modalDebug = document.getElementById("modal-debug");
 const btnCloseDebug = document.getElementById("btn-close-debug");
 const closeDebugMenu = () => { if (!modalDebug) return; modalDebug.classList.add("hidden"); modalDebug.style.display = "none"; };
 window.openDebugMenu = () => {
 if (!window.ENABLE_DEBUG_MENU || !modalDebug) return;
 const inCombat = currentState === GAME_STATE.COMBAT;
 const btn1Hp = document.getElementById("dbg-1hp");
 const btnWin = document.getElementById("dbg-win");
 const btnP2Ult = document.getElementById("dbg-sb-p2-ult");
 const btnSkipDef = document.getElementById("dbg-sb-defeat");
 const btnPartyWipe = document.getElementById("dbg-party-wipe");
 if (btn1Hp) btn1Hp.disabled = !inCombat;
 if (btnWin) btnWin.disabled = !inCombat;
 if (btnP2Ult) btnP2Ult.disabled = !inCombat;
 if (btnSkipDef) btnSkipDef.disabled = !inCombat;
 if (btnPartyWipe) btnPartyWipe.disabled = !inCombat;
 syncDbgBoardSelect();
 modalDebug.classList.remove("hidden"); modalDebug.style.display = "flex";
 };
 if (btnDebugMenu) {
 if (!window.ENABLE_DEBUG_MENU) {
  btnDebugMenu.style.display = "none";
  if (btnDebugMenu.parentElement) btnDebugMenu.parentElement.classList.add("no-debug");
 } else btnDebugMenu.addEventListener("click", window.openDebugMenu);
 }
 if (!window.ENABLE_DEBUG_MENU && modalDebug) { modalDebug.classList.add("hidden"); modalDebug.style.display = "none"; }
 if (btnCloseDebug) btnCloseDebug.addEventListener("click", closeDebugMenu);
 if (modalDebug) modalDebug.addEventListener("click", (ev) => { if (ev.target === modalDebug) closeDebugMenu(); });

 const bindDbg = (id, fn) => {
 if (!window.ENABLE_DEBUG_MENU) return;
 const el = document.getElementById(id);
 if (el) el.addEventListener("click", () => { if (!window.ENABLE_DEBUG_MENU) return; closeDebugMenu(); fn(); });
 };

 const FALLBACK_CONSUMABLE_IDS = [
 "itm_hp_01", "itm_hp_02", "itm_hp_03", "itm_mp_01", "itm_mp_02",
 "itm_hybrid_01", "itm_revive_01", "itm_revive_02", "itm_cure_01", "itm_cure_02",
 "itm_buff_01", "itm_buff_02", "itm_tact_01", "itm_tact_02", "itm_tact_03", "itm_tact_04",
 "itm_board_01", "itm_board_02", "itm_board_03", "itm_board_04"
 ];

 const debugGrantCategory = (opts = {}) => {
 if (!saveData) return;
 if (!saveData.inventory || typeof saveData.inventory !== "object") saveData.inventory = { consumables: {}, weapons: [], armor: [], relics: [] };
 if (!saveData.inventory.consumables || Array.isArray(saveData.inventory.consumables)) saveData.inventory.consumables = {};
 if (!Array.isArray(saveData.inventory.weapons)) saveData.inventory.weapons = [];
 if (!Array.isArray(saveData.inventory.armor)) saveData.inventory.armor = [];
 if (!Array.isArray(saveData.inventory.relics)) saveData.inventory.relics = [];
 if (!saveData.armoryUnlocked || typeof saveData.armoryUnlocked !== "object") saveData.armoryUnlocked = {};
 const tables = (window.GameData && window.GameData.tables) || {};
 let cCnt = 0, wCnt = 0, aCnt = 0, rCnt = 0, sCnt = 0;
 if (!Array.isArray(saveData.inventory.summons)) saveData.inventory.summons = [];
 if (!saveData.summonsUnlocked || typeof saveData.summonsUnlocked !== "object") saveData.summonsUnlocked = {};
 if (opts.consumables) {
 const cRows = Array.isArray(tables.consumables) && tables.consumables.length > 0 ? tables.consumables : FALLBACK_CONSUMABLE_IDS.map(cid => ({ item_id: cid, max_stack: 10 }));
 cRows.forEach(c => { const cid = String(c.item_id || c.consumable_id || c.id || "").trim(); if (!cid) return; saveData.inventory.consumables[cid] = Math.max(1, Number(c.max_stack || 10)); cCnt++; });
 }
 if (opts.weapons) {
 const wSet = new Set(saveData.inventory.weapons);
 (tables.weapons || []).forEach(w => { const wid = String(w.item_id || w.weapon_id || "").trim(); if (!wid) return; wSet.add(wid); saveData.armoryUnlocked[wid] = true; wCnt++; });
 Object.keys(STARTER_T00_WEAPONS).forEach(wid => { wSet.add(wid); saveData.armoryUnlocked[wid] = true; });
 saveData.inventory.weapons = Array.from(wSet);
 }
 if (opts.armor) {
 const aSet = new Set(saveData.inventory.armor);
 (tables.armor || []).forEach(a => { const aid = String(a.item_id || a.armor_id || "").trim(); if (!aid) return; aSet.add(aid); saveData.armoryUnlocked[aid] = true; aCnt++; });
 saveData.inventory.armor = Array.from(aSet);
 }
 if (opts.relics) {
 const rSet = new Set(saveData.inventory.relics);
 const rRows = Array.isArray(tables.relics) && tables.relics.length > 0 ? tables.relics : Array.from({ length: 32 }, (_, idx) => ({ relic_id: `REL_${String(idx + 1).padStart(2, "0")}` }));
 rRows.forEach(r => { const rid = String(r.relic_id || r.item_id || "").trim(); if (!rid) return; rSet.add(rid); saveData.armoryUnlocked[rid] = true; rCnt++; });
 saveData.inventory.relics = Array.from(rSet);
 }
 window.syncPartyMaxStats(false);
 writeLocalSave(saveData);
 updateBoardHud();
 if (window.BagModal && typeof window.BagModal.render === "function") window.BagModal.render();
 if (window.CombatEngine && currentState === GAME_STATE.COMBAT) window.CombatEngine.renderCombatScene();
 if (opts.summons) {
  const sRows = (window.SummonSystem && typeof window.SummonSystem.getCatalog === "function") ? window.SummonSystem.getCatalog() : (tables.summons || []);
  const sSet = new Set(saveData.inventory.summons);
  sRows.forEach(s => {
   const stnId = String(s.stone_id || "").trim();
   const sumId = String(s.summon_id || "").trim();
   if (stnId) { sSet.add(stnId); saveData.armoryUnlocked[stnId] = true; saveData.summonsUnlocked[stnId] = true; }
   if (sumId) { saveData.armoryUnlocked[sumId] = true; saveData.summonsUnlocked[sumId] = true; }
   sCnt++;
  });
  saveData.inventory.summons = Array.from(sSet);
 }
 return { cCnt, wCnt, aCnt, rCnt, sCnt };
 };

 bindDbg("dbg-battle", () => { if (typeof window.startCombatEncounter === "function") window.startCombatEncounter({ type: "BATTLE", boardId: Number(saveData.boardIndex || 1), tileId: Number(saveData.tileIndex || 1) }); });
 bindDbg("dbg-elite", () => { if (typeof window.startCombatEncounter === "function") window.startCombatEncounter({ type: "ELITE", boardId: Number(saveData.boardIndex || 1), tileId: Number(saveData.tileIndex || 1) }); });
 bindDbg("dbg-boss", () => {
 const bNum = Number(saveData.boardIndex || 1);
 saveData.tileIndex = 100; writeLocalSave(saveData);
 if (typeof BoardEngine !== "undefined" && typeof BoardEngine.syncFromSave === "function") BoardEngine.syncFromSave();
 updateBoardHud();
 const startBoss = () => {
 if (typeof window.startCombatEncounter === "function") {
 window.startCombatEncounter({ type: "BOSS", boardId: bNum, tileId: 100, onVictory: () => { if (typeof BoardEngine !== "undefined" && typeof BoardEngine.handleBossRealmVictory === "function") BoardEngine.handleBossRealmVictory(bNum); } });
 }
 };
 if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") {
 BoardEngine.playTileCutin("BOSS", () => { BoardEngine.playTileCutin(`BOSS_B${bNum}`, startBoss, { boardIndex: bNum }); }, { boardIndex: bNum, keepOverlayOpen: true });
 } else startBoss();
 });
 bindDbg("dbg-mimic", () => { if (typeof window.startCombatEncounter === "function") window.startCombatEncounter({ type: "MIMIC", boardId: Number(saveData.boardIndex || 1), tileId: Number(saveData.tileIndex || 1), ambush: true }); });
 bindDbg("dbg-shop", () => {
  if (currentState === GAME_STATE.COMBAT) setScreen(GAME_STATE.BOARD);
  const bNum = Number(saveData.boardIndex || 1);
  const launchShop = () => { if (window.ShopModal && typeof window.ShopModal.open === "function") window.ShopModal.open({ boardIndex: bNum, keepCutinBark: true }); };
  if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") BoardEngine.playTileCutin("SHOP", launchShop, { boardIndex: bNum });
  else launchShop();
 });
 bindDbg("dbg-event", () => { if (currentState === GAME_STATE.COMBAT) setScreen(GAME_STATE.BOARD); if (window.EventSystem && typeof window.EventSystem.trigger === "function") window.EventSystem.trigger({ boardIndex: Number(saveData.boardIndex || 1) }); });
 bindDbg("dbg-blacksmith", () => {
 if (currentState === GAME_STATE.COMBAT) setScreen(GAME_STATE.BOARD);
 const bNum = Number(saveData.boardIndex || 1);
 const openForge = () => { if (typeof window.openBlacksmithModal === "function") window.openBlacksmithModal({ boardIndex: bNum, keepCutinBark: true }); };
 if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") BoardEngine.playTileCutin("BLACKSMITH", openForge, { boardIndex: bNum });
 else openForge();
 });
 bindDbg("dbg-dissolve", () => {
 if (currentState === GAME_STATE.COMBAT) setScreen(GAME_STATE.BOARD);
 const bNum = Number(saveData.boardIndex || 1);
 const openForge = () => { if (typeof window.openBlacksmithModal === "function") window.openBlacksmithModal({ boardIndex: bNum, keepCutinBark: true }); };
 if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") {
 BoardEngine.playTileCutin("BOARD_DISSOLVE", () => { BoardEngine.playTileCutin("BLACKSMITH", openForge, { boardIndex: bNum }); }, { boardIndex: bNum, keepOverlayOpen: true });
 } else openForge();
 });
 bindDbg("dbg-lb-step", () => {
 if (window.CombatEngine && typeof window.CombatEngine.debugChargePartyLimit === "function") window.CombatEngine.debugChargePartyLimit(100, true);
 else if (saveData && Array.isArray(saveData.party)) saveData.party.forEach(h => { if ((h.hp || 0) > 0) h.lb = Math.min(300, ((h.lb || 0) >= 300 ? 0 : (h.lb || 0)) + 100); });
 writeLocalSave(saveData); window.showToast("⚡ +100 Limit Gauge (Normal → Super → Hyper)!");
 });
 bindDbg("dbg-lb-300", () => {
 if (window.CombatEngine && typeof window.CombatEngine.debugChargePartyLimit === "function") window.CombatEngine.debugChargePartyLimit(300, false);
 else if (saveData && Array.isArray(saveData.party)) saveData.party.forEach(h => { if ((h.hp || 0) > 0) h.lb = 300; });
 writeLocalSave(saveData); window.showToast("⚡ All living heroes charged to 300 Limit!");
 });
 bindDbg("dbg-full-heal", () => {
 if (saveData && Array.isArray(saveData.party)) saveData.party.forEach(h => { h.hp = Number(h.maxHp || 100); h.mp = Number(h.maxMp || 50); h.statuses = []; h.stance = "idle"; });
 writeLocalSave(saveData); updateBoardHud();
 if (window.CombatEngine && currentState === GAME_STATE.COMBAT) window.CombatEngine.renderCombatScene();
 window.showToast("💚 Party fully restored!");
 });
 bindDbg("dbg-rubies", () => { saveData.rubies = Math.min(MAX_RUBIES, Number(saveData.rubies || 0) + 1000); writeLocalSave(saveData); updateBoardHud(); window.showToast("◆ +1,000 Rubies added!"); });
 bindDbg("dbg-lv-up", () => {
 const nextLv = Math.min(25, Number(saveData.level || 1) + 1);
 saveData.level = nextLv;
 saveData.xp = nextLv <= 1 ? 0 : (nextLv >= 25 ? MAX_CUMULATIVE_XP : getCumulativeXpThresholdForNextLevel(nextLv - 1)); saveData.xpCarry = 0;
 window.syncPartyMaxStats(true); writeLocalSave(saveData); updateBoardHud();
 if (window.CombatEngine && currentState === GAME_STATE.COMBAT) window.CombatEngine.renderCombatScene();
 window.showToast(`⬆️ Party set to Level ${nextLv}!`);
 });
 bindDbg("dbg-lv-down", () => {
 const nextLv = Math.max(1, Number(saveData.level || 1) - 1);
 saveData.level = nextLv;
 saveData.xp = nextLv <= 1 ? 0 : getCumulativeXpThresholdForNextLevel(nextLv - 1); saveData.xpCarry = 0;
 window.syncPartyMaxStats(true); writeLocalSave(saveData); updateBoardHud();
 if (window.CombatEngine && currentState === GAME_STATE.COMBAT) window.CombatEngine.renderCombatScene();
 window.showToast(`⬇️ Party set to Level ${nextLv}!`);
 });
 bindDbg("dbg-lv-max", () => {
 saveData.level = 25; saveData.xp = 4575; saveData.xpCarry = 0; window.syncPartyMaxStats(true); writeLocalSave(saveData); updateBoardHud();
 if (window.CombatEngine && currentState === GAME_STATE.COMBAT) window.CombatEngine.renderCombatScene();
 window.showToast("🌟 Party set to Max Level 25!");
 });
 bindDbg("dbg-add-clear", () => {
 saveData.clearCount = Number(saveData.clearCount || 0) + 1; writeLocalSave(saveData);
 if (typeof window.syncSettingsUi === "function") window.syncSettingsUi();
 const c = saveData.clearCount;
 window.showToast(`🏆 Campaign Clears: ${c}${c === 1 ? " (Veteran Unlocked!)" : (c === 3 ? " (Ascendant Unlocked!)" : "")}`);
 });
 bindDbg("dbg-1hp", () => { if (window.CombatEngine && typeof window.CombatEngine.debugSetEnemiesOneHp === "function" && window.CombatEngine.debugSetEnemiesOneHp()) window.showToast("💀 All active enemies dropped to 1 HP!"); });
 bindDbg("dbg-unlock-everything", () => {
 if (!saveData.superbossMaterials || typeof saveData.superbossMaterials !== "object") saveData.superbossMaterials = {};
 ["mat_sb_extra_large_match", "mat_sb_shiny_rock", "mat_sb_fake_ice_cubes", "mat_sb_sleeping_mask"].forEach(mid => {
  saveData.superbossMaterials[mid] = Math.max(4, Number(saveData.superbossMaterials[mid] || 0));
 });
 if (window.SummonSystem && typeof window.SummonSystem.debugGrantAllManuscriptPieces === "function") window.SummonSystem.debugGrantAllManuscriptPieces();
 if (window.GemSystem && typeof window.GemSystem.debugGrantAllGems === "function") window.GemSystem.debugGrantAllGems(5, saveData);
 const counts = debugGrantCategory({ consumables: true, weapons: true, armor: true, relics: true, summons: true });
 if (counts) window.showToast(`🎒 Unlocked All + Effigies (${counts.wCnt} Wpn, ${counts.aCnt} Gear, ${counts.rCnt} Relics, ${counts.sCnt} Summons)!`);
 });
 bindDbg("dbg-all-consumables", () => { const counts = debugGrantCategory({ consumables: true }); if (counts) window.showToast(`🧪 Filled all ${counts.cCnt} Consumables to Max Stack!`); });
 bindDbg("dbg-all-weapons", () => { const counts = debugGrantCategory({ weapons: true }); if (counts) window.showToast(`⚔️ Unlocked all ${counts.wCnt} Hero Weapons!`); });
 bindDbg("dbg-all-armor", () => { const counts = debugGrantCategory({ armor: true }); if (counts) window.showToast(`🛡️ Unlocked all ${counts.aCnt} Armor & Accessories!`); });
 bindDbg("dbg-all-relics", () => { const counts = debugGrantCategory({ relics: true }); if (counts) window.showToast(`🔮 Unlocked all ${counts.rCnt} Mastery Relics!`); });
 bindDbg("dbg-all-summons", () => { const cnt = (window.SummonSystem && typeof window.SummonSystem.debugUnlockAllSummons === "function") ? window.SummonSystem.debugUnlockAllSummons() : (debugGrantCategory({ summons: true }).sCnt || 10); if (window.BagModal && typeof window.BagModal.render === "function") window.BagModal.render(); window.showToast(`🌟 Unsealed all ${cnt} Astral Summon Stones!`); });
 bindDbg("dbg-all-recipes", () => {
 const recs = (window.CookingSystem && typeof window.CookingSystem.getRecipes === "function") ? window.CookingSystem.getRecipes() : ((window.GameData.tables && window.GameData.tables.recipes) || []);
 const ings = (window.CookingSystem && typeof window.CookingSystem.getIngredients === "function") ? window.CookingSystem.getIngredients() : ((window.GameData.tables && window.GameData.tables.ingredients) || []);
 saveData.unlockedRecipes = Array.from(new Set(recs.map(r => r.recipe_id).filter(Boolean)));
 if (!saveData.ingredients || typeof saveData.ingredients !== "object") saveData.ingredients = {};
 ings.forEach(i => {
  if (i.ingredient_id) saveData.ingredients[i.ingredient_id] = Math.max(10, Number(saveData.ingredients[i.ingredient_id] || 0));
 });
 window.syncPartyMaxStats(false);
 writeLocalSave(saveData);
 updateBoardHud();
 window.showToast(`🍳 Unlocked all ${saveData.unlockedRecipes.length} Recipes & +10 of all ${ings.length} Ingredients!`);
 });
 bindDbg("dbg-reset-inventory", () => {
 const def = createDefaultSave();
 saveData.inventory = JSON.parse(JSON.stringify(def.inventory));
 saveData.armoryUnlocked = Object.assign({}, def.armoryUnlocked);
 saveData.summonsUnlocked = {};
 saveData.starManuscripts = null;
 saveData.gemsDiscovered = {};
 if (saveData.inventory) saveData.inventory.gems = {};
 saveData.equippedRelics = [];
 (saveData.party || []).forEach((h, idx) => { const defHero = def.party[idx] || def.party[0]; h.weaponId = defHero.weaponId; h.armor = {}; h.relics = [null, null]; h.summonStoneId = null; h.gemSockets = [null, null, null, null, null]; });
 window.syncPartyMaxStats(true); writeLocalSave(saveData); updateBoardHud();
 if (window.BagModal && typeof window.BagModal.render === "function") window.BagModal.render();
 if (window.CombatEngine && currentState === GAME_STATE.COMBAT) window.CombatEngine.renderCombatScene();
 window.showToast("🧹 Reset Bag, Armory & Equipped Gear to T00 Starters!");
 });
 bindDbg("dbg-unseal-other-realm", () => {
 if (window.OtherRealm && typeof window.OtherRealm.debugUnsealAll === "function") {
 window.OtherRealm.debugUnsealAll();
 window.showToast("🌌 All 4 Other Realm Superboss Seals shattered!");
 window.OtherRealm.openHubModal();
 }
 });
 if (window.ENABLE_DEBUG_MENU && modalDebug && !document.getElementById("dbg-fight-orin")) {
  const unsealBtn = document.getElementById("dbg-unseal-other-realm");
  if (unsealBtn && unsealBtn.parentElement) {
   const orinDbgBtn = document.createElement("button");
   orinDbgBtn.id = "dbg-fight-orin";
   orinDbgBtn.type = "button";
   orinDbgBtn.className = "debug-action-btn gold";
   orinDbgBtn.style.gridColumn = "1 / -1";
   orinDbgBtn.innerHTML = "☕ Fight Archivist Orin (Sovereign I Trial)";
   unsealBtn.parentElement.insertBefore(orinDbgBtn, unsealBtn.nextSibling);
  }
 }
 bindDbg("dbg-fight-orin", () => {
  if (window.OtherRealm && typeof window.OtherRealm.challengeOrinBoss === "function") {
   window.OtherRealm.challengeOrinBoss({ forceDebug: true });
  } else if (typeof window.startCombatEncounter === "function") {
   window.startCombatEncounter({ type: "SUPERBOSS", superbossId: "sb_00_orin", boardId: 5, tileId: 1 });
  }
 });
 bindDbg("dbg-win", () => {
 if (window.CombatEngine && typeof window.CombatEngine.debugInstantWin === "function" && window.CombatEngine.debugInstantWin()) {
 window.showToast("🏆 Instant Victory triggered!");
 }
 });
 bindDbg("dbg-sb-p2-ult", () => {
 if (window.CombatEngine && typeof window.CombatEngine.debugTriggerPhase2Ultimate === "function" && window.CombatEngine.debugTriggerPhase2Ultimate()) {
 window.showToast("⚡ Superboss Phase 2 Ultimate triggered!");
 } else {
 window.showToast("⚠️ Start a Superboss battle first!");
 }
 });
 bindDbg("dbg-sb-defeat", () => {
 if (window.CombatEngine && typeof window.CombatEngine.debugSkipToDefeat === "function" && window.CombatEngine.debugSkipToDefeat()) {
 window.showToast("🎬 Triggered Boss Victory / Defeat cutscene!");
 } else {
 window.showToast("⚠️ Start a battle first!");
 }
 });
 bindDbg("dbg-party-wipe", () => {
 if (window.CombatEngine && typeof window.CombatEngine.debugForcePartyWipe === "function" && window.CombatEngine.debugForcePartyWipe()) {
 window.showToast("💀 Forced Party Wipe — Defeat Recovery Scene!");
 } else {
 window.showToast("⚠️ Start a battle first!");
 }
 });
 bindDbg("dbg-reset-account", () => {
 const ok = window.confirm(
 "Reset your entire account to 0?\n\n" +
 "This wipes board/tile progress, Rubies, Levels, Inventory, Armory, Slot Tempers, Achievements, and all 4 Other Realm Superboss seals/crowns so you can test from scratch."
 );
 if (!ok) return;
 const fresh = createDefaultSave();
 fresh.otherRealmUnlocks = {};
 fresh.otherRealmDefeated = {};
 fresh.runFlags = { bloodPactSigned: false, orinHintsShown: {} };
 fresh.bossesDefeated = {};
 fresh.lootedChests = {};
 fresh.seenCutins = {};
 fresh.clearCount = 0;
 fresh.achievements = null;
 bindSaveGlobals(fresh);
 try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
 writeLocalSave(saveData);
 window.syncPartyMaxStats(true);
 if (typeof BoardEngine !== "undefined" && typeof BoardEngine.syncFromSave === "function") BoardEngine.syncFromSave();
 if (typeof window.syncSettingsUi === "function") window.syncSettingsUi();
 updateBoardHud();
 if (window.BagModal && typeof window.BagModal.render === "function") window.BagModal.render();
 if (window.OtherRealm && typeof window.OtherRealm.openHubModal === "function") {
 const orModal = document.getElementById("modal-other-realm");
 if (orModal && orModal.style.display !== "none" && !orModal.classList.contains("hidden")) {
 window.OtherRealm.openHubModal();
 }
 }
 window.showToast("🗑️ Account reset to 0! All 4 Superboss seals re-locked.");
 });


 const openGuide = (p = 0) => {
  if (window.GameGuideModal && typeof window.GameGuideModal.openGuidebook === "function") {
   window.GameGuideModal.openGuidebook(p);
  } else if (window.GameGuideModal && typeof window.GameGuideModal.open === "function") {
   window.GameGuideModal.open(p);
  }
 };
 const openEncyclopedia = (shelf = "bestiary") => {
  if (window.GameGuideModal && typeof window.GameGuideModal.openEncyclopedia === "function") {
   window.GameGuideModal.openEncyclopedia(shelf);
  } else if (window.GameGuideModal && typeof window.GameGuideModal.open === "function") {
   window.GameGuideModal.open(shelf);
  }
 };
 const btnTitleGuide = document.getElementById("btn-title-guide");
 if (btnTitleGuide) btnTitleGuide.addEventListener("click", () => openGuide(0));
 const btnBoardCloud = document.getElementById("btn-board-cloud");
 if (btnBoardCloud) {
  btnBoardCloud.addEventListener("click", () => openGuide(0));
 }
 const btnSettingsOpenSave = document.getElementById("btn-settings-open-save");
 if (btnSettingsOpenSave && modalMenu) {
  btnSettingsOpenSave.addEventListener("click", () => {
   if (modalSettings) {
    modalSettings.classList.add("hidden");
    modalSettings.style.display = "none";
   }
   writeLocalSave(saveData);
   modalMenu.classList.remove("hidden");
   modalMenu.style.display = "flex";
   if (saveBox) saveBox.value = btoa(unescape(encodeURIComponent(JSON.stringify(saveData))));
   if (saveStatus) saveStatus.textContent = "";
  });
 }
 const btnBoardGuide = document.getElementById("btn-board-guide");
 if (btnBoardGuide) btnBoardGuide.addEventListener("click", () => openEncyclopedia("bestiary"));
 const btnHavenGuide = document.getElementById("btn-haven-guide");
 if (btnHavenGuide) btnHavenGuide.addEventListener("click", () => openGuide(0));

 const cutinUp = document.getElementById("btn-cutin-scroll-up");
 const cutinDn = document.getElementById("btn-cutin-scroll-down");
 const cutinTxt = document.getElementById("cutin-bark-text");
 if (cutinUp && cutinTxt) {
  cutinUp.addEventListener("click", (ev) => { ev.stopPropagation(); cutinTxt.scrollBy({ top: -48, behavior: "smooth" }); });
 }
 if (cutinDn && cutinTxt) {
  cutinDn.addEventListener("click", (ev) => { ev.stopPropagation(); cutinTxt.scrollBy({ top: 48, behavior: "smooth" }); });
 }
 if (cutinTxt && typeof MutationObserver !== "undefined" && typeof window.syncCutinScrollArrows === "function") {
  const barkObs = new MutationObserver(() => window.syncCutinScrollArrows());
  barkObs.observe(cutinTxt, { childList: true, characterData: true, subtree: true });
 }

 const elVer = document.getElementById("credits-version");
 if (elVer) elVer.textContent = "v7.7.26";
 const elThanks = document.getElementById("credits-special-thanks");
 if (elThanks && !elThanks.textContent.trim()) {
 elThanks.textContent = "Mal, Gen, Beefstew, Lambchop & Every Astral Traveler";
 }
});
