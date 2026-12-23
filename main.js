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
 version: "7.7.16",
 achievements: null,
 otherRealmUnlocks: {},
 otherRealmDefeated: {},
 eventsDiscovered: {},
 orinRiddlesSolved: {},
 owlWins: 0,
 owlBestStreak: 0,
 enemiesEncountered: {},
 runFlags: { bloodPactSigned: false, orinHintsShown: {} },
 boardIndex: 1,
 tileIndex: 1,
 level: 1,
 xp: 0,
 rubies: 150,
 audioMuted: false,
 musicMuted: false,
 sfxMuted: false,
 masterVolume: 100,
 musicVolume: 100,
 sfxVolume: 100,
 difficultyId: "diff_standard",
 combatSpeed: 1,
 cutinOncePerRun: true,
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
 statuses: []
 }
 ],
 inventory: {
 consumables: { itm_hp_01: 3, itm_mp_01: 2 },
 weapons: ["WPN_MAL_T00", "WPN_GEN_T00", "WPN_BEEFSTEW_T00", "WPN_LAMBCHOP_T00"],
 armor: [],
 relics: []
 },
 equippedRelics: [],
 armoryUnlocked: {
 WPN_MAL_T00: true,
 WPN_GEN_T00: true,
 WPN_BEEFSTEW_T00: true,
 WPN_LAMBCHOP_T00: true
 },
 slotTemper: {},
 bossesDefeated: {},
 lootedChests: {}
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

window.attachUnifiedCutinFade = function ({ overlay, video, extraAudioGetter, onComplete, keepOverlayOpen = false }) {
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
 const slotFileMap = { "Head": "head", "Chest": "chest", "Hands": "gloves", "Legs": "legs", "Feet": "boots", "Cloak": "cloak", "Neck": "neck", "Ring 1": "ring1", "Ring 2": "ring2" };
 const slotSuffix = slotFileMap[normSlot] || "chest";
 const fileName = `${heroKey}_${tPad}_${slotSuffix}.png`;
 return [
 `assets/equipment/${heroKey}/${heroKey}_${tPad}_sprites/${fileName}`,
 `assets/equipment/${capHero}/${heroKey}_${tPad}_sprites/${fileName}`,
 `assets/equipment/${heroKey}_${tPad}_sprites/${fileName}`,
 `assets/equipment/${fileName}`
 ];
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

 if (cat === "weapon" || cat === "weapons" || lowId.startsWith("wpn_")) {
 return typeof window.getWeaponSpriteCandidates === "function" ? window.getWeaponSpriteCandidates(id, itemRow) : [`assets/weapons/${lowId}.png`];
 }
 if (cat === "armor" || cat === "accessories" || lowId.startsWith("eq_") || lowId.startsWith("arm_")) {
 return window.getEquipmentIconCandidates(itemRow);
 }
 if (cat === "relic" || cat === "relics" || lowId.startsWith("rel_")) {
 return Array.from(new Set([
 itemRow.icon_asset ? String(itemRow.icon_asset) : "",
 slug ? `assets/relics/${lowId}_${slug}.png` : "",
 `assets/relics/${lowId}.png`,
 `assets/relics/${id}.png`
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
 const Ctx = window.AudioContext || window.webkitAudioContext;
 if (!Ctx) return null;
 if (!window._sfxAudioCtx) window._sfxAudioCtx = new Ctx();
 if (window._sfxAudioCtx.state === "suspended") {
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
 if (saveData && saveData.audioMuted) return;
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
 if (saveData && saveData.audioMuted) return;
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
 if (!uiAudioCtx) uiAudioCtx = new Ctx();
 if (uiAudioCtx.state === "suspended") uiAudioCtx.resume();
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

 if (quoteEl) {
 const bark = opts.keepCutinBark && window.lastBlacksmithBark
 ? window.lastBlacksmithBark
 : (typeof window.getNextBlacksmithBarkEntry === "function" ? window.getNextBlacksmithBarkEntry(bIdx).text : '"Lay your worn arms upon the rune-anvil—let us temper them in true starlight."');
 quoteEl.textContent = bark;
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
 const fallbacks = ["assets/npcs/npc_02_spectral_blacksmith.png", "assets/npcs/astral_blacksmith.png", "assets/npcs/blacksmith.png", "assets/ui/npc_02_spectral_blacksmith.png", "assets/events/bless_08.png", "assets/events/wild_08.png", "assets/ui/icons/ui_forge.png"];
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

 const pipRange = Array.from({ length: maxCap }, (_, idx) => idx + 1);
 listEl.innerHTML = BLACKSMITH_SLOTS.map((slotDef, sIdx) => {
 const curRank = window.getSlotTemperRank(hero, slotDef.key, saveData);
 const isMax = curRank >= maxCap;
 const nextMeta = !isMax ? window.getTemperStepMeta(curRank + 1) : window.getTemperStepMeta(maxCap);
 const canAfford = !isMax && Number(saveData.rubies || 0) >= nextMeta.cost;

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
 ${isMax ? `MAX +${maxCap}` : `🔨 ◆ ${nextMeta.cost}`}
 </button>
 </div>
 `;
 }).join("");

 listEl.querySelectorAll(".bs-temper-btn").forEach(btn => {
 btn.onclick = () => {
 const slotDef = BLACKSMITH_SLOTS[Number(btn.dataset.sidx)];
 if (!slotDef) return;
 const curRank = window.getSlotTemperRank(hero, slotDef.key, saveData);
 if (curRank >= maxCap) return;
 const nextMeta = window.getTemperStepMeta(curRank + 1);
 if (Number(saveData.rubies || 0) < nextMeta.cost) { window.showToast("Not enough Rubies to temper!"); return; }
 saveData.rubies -= nextMeta.cost;
 if (!saveData.slotTemper || typeof saveData.slotTemper !== "object") saveData.slotTemper = {};
 const saveKey = slotDef.key === "weapon" ? `${canonicalHero}_weapon` : `${canonicalHero}_${slotDef.key}`;
 saveData.slotTemper[saveKey] = curRank + 1;
 if (slotDef.legacyKey && saveData.slotTemper[`${canonicalHero}_${slotDef.legacyKey}`]) delete saveData.slotTemper[`${canonicalHero}_${slotDef.legacyKey}`];
 window.playAnvilStrikeSfx();
 window.syncPartyMaxStats(false);
 writeLocalSave(saveData);
 updateBoardHud();
 window.showToast(`🔨 ${hero.name}'s ${slotDef.label} tempered to +${curRank + 1}!`);
 renderForge();
 };
 });
 };

 const finishForge = () => {
 modal.classList.add("hidden");
 modal.style.display = "none";
 writeLocalSave(saveData);
 updateBoardHud();
 if (window.AudioEngine && typeof window.AudioEngine.playBoardBgm === "function" && currentState === GAME_STATE.BOARD) {
  window.AudioEngine.playBoardBgm((saveData && saveData.boardIndex) || bIdx || 1);
 }
 if (onClose) onClose();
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
 difficulty_id: "diff_story", difficulty_name: "Story (Easy)", hp_mp_mult: 1.00, str_int_mult: 1.00, def_wis_mult: 1.00, spd_eva_acc_bonus: 0, xp_mult: 1.00, ruby_mult: 1.00, min_clears: 0,
 extra_mechanics_and_ai_rules: "Enemies prioritize random targets instead of exploiting elemental weaknesses; party heals +25% HP/MP on Safe Tiles."
 },
 {
 difficulty_id: "diff_standard", difficulty_name: "Standard (Normal)", hp_mp_mult: 1.45, str_int_mult: 1.30, def_wis_mult: 1.20, spd_eva_acc_bonus: 1, xp_mult: 1.00, ruby_mult: 1.00, min_clears: 0,
 extra_mechanics_and_ai_rules: "Baseline GDD balance; enemies follow their standard AI targeting rules; designed to hit Level 25 by Board 5, Tile 75."
 },
 {
 difficulty_id: "diff_veteran", difficulty_name: "Veteran (Hard)", hp_mp_mult: 1.95, str_int_mult: 1.60, def_wis_mult: 1.40, spd_eva_acc_bonus: 3, xp_mult: 1.15, ruby_mult: 1.25, min_clears: 1,
 extra_mechanics_and_ai_rules: "Regular mobs gain +1 extra mob per encounter group; Tile 100 Bosses start with +15% Crit Chance; negative Event Cards deal +20% effect."
 },
 {
 difficulty_id: "diff_ascendant", difficulty_name: "Ascendant (Nightmare)", hp_mp_mult: 2.60, str_int_mult: 1.95, def_wis_mult: 1.65, spd_eva_acc_bonus: 5, xp_mult: 1.25, ruby_mult: 1.50, min_clears: 3,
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
 hp_mp_mult: Number(match.hp_mp_mult ?? def.hp_mp_mult),
 str_int_mult: Number(match.str_int_mult ?? def.str_int_mult),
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

window.shouldSkipSeenCutin = function (cutinToken) {
 if (!cutinToken || !saveData || !saveData.cutinOncePerRun) return false;
 const map = (saveData.seenCutins && typeof saveData.seenCutins === "object") ? saveData.seenCutins : {};
 return Boolean(map[String(cutinToken)]);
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
 arenas, enemies, enemyAbilities, lootDrops, economy, events, difficultyModifiers, dialogueRows
 ] = await Promise.all([
 fetchCSV(["assets/data/heroes.csv"]),
 fetchCSV(["assets/data/weapons.csv", "assets/data/elementals_weapons_v6.5.csv"]),
 fetchCSV(["assets/data/armor.csv", "assets/data/elementals_equipment_v6.3.csv"]),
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
 fetchCSV(["assets/data/elementals_master_dialogue_final.csv", "elementals_master_dialogue_final.csv", "assets/data/elementals_master_dialogue_v7.3.csv", "elementals_master_dialogue_v7.3.csv", "assets/data/dialogue.csv"])
 ]);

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
 dialogue: dialogueRows
 };

 Object.assign(window.GameData, {
 ready: true,
 heroes, weapons, armor, relics, consumables,
 heroSpells, combatRules, statusEffects, primers, enemyScaling,
 arenas, enemies, enemyAbilities, lootDrops, economy, events, difficultyModifiers, dialogue: dialogueRows,
 tables: tablesMap
 });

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

window.playVoiceLine = function (lineId, opts = {}) {
 const key = String(lineId || "").trim().toLowerCase().replace(/\.mp3$/i, "");
 if (!key) return Promise.resolve(false);
 const sfxGain = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
 if (saveData && (saveData.audioMuted || saveData.sfxMuted) || sfxGain <= 0) {
  return Promise.resolve(false);
 }

 window.stopVoiceLine();

 const path = `assets/audio/voice/${key}.mp3`;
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

  const playHtmlFallback = () => {
   if (settled) return;
   try {
    const audio = new Audio(path);
    audio.preload = "auto";
    audio.volume = Math.max(0, Math.min(1, sfxGain));
    _activeVoiceAudio = audio;
    if (window.AudioEngine && typeof window.AudioEngine.setDucked === "function") {
     window.AudioEngine.setDucked(true);
    }
    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);
    const p = audio.play();
    if (p && typeof p.catch === "function") {
     p.catch(() => finish(false));
    }
   } catch (_) {
    finish(false);
   }
  };

  const ctx = getSharedSfxAudioCtx();
  if (ctx) {
   const startDecoded = (decoded) => {
    if (settled || !decoded) return;
    if (ctx.state === "suspended") {
     ctx.resume().catch(() => {});
    }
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
     playHtmlFallback();
    }
   };

   if (_voiceBufferCache[key]) {
    startDecoded(_voiceBufferCache[key]);
   } else {
    fetch(path)
     .then((res) => {
      if (!res.ok) throw new Error("Missing voice");
      return res.arrayBuffer();
     })
     .then((arr) => ctx.decodeAudioData(arr))
     .then((decoded) => {
      _voiceBufferCache[key] = decoded;
      startDecoded(decoded);
     })
     .catch(() => playHtmlFallback());
   }
  } else {
   playHtmlFallback();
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
 if (!merged.seenCutins || typeof merged.seenCutins !== "object") merged.seenCutins = {};
 if (!merged.otherRealmUnlocks || typeof merged.otherRealmUnlocks !== "object") merged.otherRealmUnlocks = {};
 if (!merged.otherRealmDefeated || typeof merged.otherRealmDefeated !== "object") merged.otherRealmDefeated = {};
 if (!merged.eventsDiscovered || typeof merged.eventsDiscovered !== "object") merged.eventsDiscovered = {};
 if (!merged.orinRiddlesSolved || typeof merged.orinRiddlesSolved !== "object") merged.orinRiddlesSolved = {};
 merged.owlWins = Math.max(0, Number(merged.owlWins || 0));
 merged.owlBestStreak = Math.max(0, Number(merged.owlBestStreak || 0));
 if (!merged.enemiesEncountered || typeof merged.enemiesEncountered !== "object") merged.enemiesEncountered = {};
 if (!merged.runFlags || typeof merged.runFlags !== "object") merged.runFlags = { bloodPactSigned: false, orinHintsShown: {} };
 if (!merged.runFlags.orinHintsShown || typeof merged.runFlags.orinHintsShown !== "object") merged.runFlags.orinHintsShown = {};
 merged.musicVolume = Math.max(0, Math.min(100, Number(merged.musicVolume ?? merged.masterVolume ?? 100)));
 merged.sfxVolume = Math.max(0, Math.min(100, Number(merged.sfxVolume ?? 100)));
 merged.combatSpeed = [1, 2, 3, 4].includes(Number(merged.combatSpeed)) ? Number(merged.combatSpeed) : 1;
 merged.cutinOncePerRun = merged.cutinOncePerRun !== undefined ? Boolean(merged.cutinOncePerRun) : true;
 if (!merged.difficultyId || !window.isDifficultyUnlocked(merged.difficultyId, merged)) merged.difficultyId = "diff_standard";

 merged.boardIndex = Number(merged.boardIndex) || 1;
 merged.tileIndex = Number(merged.tileIndex) || 1;
 merged.level = Math.min(25, Math.max(1, Number(merged.level) || 1));
 merged.xp = Math.min(4575, Math.max(0, Number(merged.xp) || 0));
 merged.rubies = Math.max(0, Number(merged.rubies ?? 150));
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
 tenacity: ({ beefstew: 45, mal: 25, gen: 15, lambchop: 10 }[shortId] ?? 15)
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

 if (hero.armor && typeof hero.armor === "object") {
 const setCounts = {};
 Object.values(hero.armor).forEach(eqId => {
 if (!eqId) return;
 const eq = (window.GameData.armor || []).find(a => (a.item_id || a.armor_id) === eqId);
 if (eq && eq.set_name) setCounts[eq.set_name] = (setCounts[eq.set_name] || 0) + 1;
 });
 const maxSetPieces = Math.max(0, ...Object.values(setCounts));
 hero.activeSetPieces = maxSetPieces;
 // 2-Piece Set Bonus
 if (maxSetPieces >= 2) {
 if (shortId === "mal") { stats.atk = Math.round(stats.atk * 1.06); stats.def = Math.round(stats.def * 1.04); }
 else if (shortId === "gen") { stats.matk = Math.round(stats.matk * 1.06); stats.acc = Math.max(stats.acc + 1, Math.round(stats.acc * 1.04)); }
 else if (shortId === "beefstew") { stats.maxHp = Math.round(stats.maxHp * 1.08); stats.def = Math.round(stats.def * 1.06); }
 else if (shortId === "lambchop") { stats.matk = Math.round(stats.matk * 1.06); stats.wis = Math.round(stats.wis * 1.06); }
 }
 // 4-Piece Set Bonus
 if (maxSetPieces >= 4) {
 if (shortId === "mal") { stats.atk = Math.round(stats.atk * 1.10); stats.matk = Math.round(stats.matk * 1.08); }
 else if (shortId === "gen") { stats.spd = Math.round(stats.spd * 1.10); stats.eva = Math.round(stats.eva + 5); }
 else if (shortId === "beefstew") { stats.def = Math.round(stats.def * 1.12); stats.mres = Math.round(stats.mres * 1.10); }
 else if (shortId === "lambchop") { stats.maxMp = Math.round(stats.maxMp * 1.12); stats.wis = Math.round(stats.wis * 1.10); }
 }
 // 6-Piece Set Bonus
 if (maxSetPieces >= 6) {
 if (shortId === "mal") { stats.maxHp = Math.round(stats.maxHp * 1.12); stats.spd = Math.round(stats.spd * 1.08); }
 else if (shortId === "gen") { stats.atk = Math.round(stats.atk * 1.12); stats.matk = Math.round(stats.matk * 1.12); }
 else if (shortId === "beefstew") { stats.maxHp = Math.round(stats.maxHp * 1.15); stats.atk = Math.round(stats.atk * 1.10); }
 else if (shortId === "lambchop") { stats.matk = Math.round(stats.matk * 1.15); stats.mres = Math.round(stats.mres * 1.10); }
 }
 // 8-Piece Set Bonus (Full Regalia)
 if (maxSetPieces >= 8) {
 stats.maxHp = Math.round(stats.maxHp * 1.12);
 stats.maxMp = Math.round(stats.maxMp * 1.12);
 stats.atk = Math.round(stats.atk * 1.12);
 stats.matk = Math.round(stats.matk * 1.12);
 stats.wis = Math.round(stats.wis * 1.12);
 stats.def = Math.round(stats.def * 1.12);
 stats.mres = Math.round(stats.mres * 1.12);
 stats.spd = Math.round(stats.spd * 1.12);
 }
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

window.grantPartyXp = function (amount) {
 const gain = Math.max(0, Math.round(Number(amount || 0)));
 if (!gain || !saveData) return { xpGained: 0, leveledUp: false, newLevel: saveData.level || 1 };
 const prevLevel = Number(saveData.level || 1);
 saveData.xp = Math.min(MAX_CUMULATIVE_XP, (saveData.xp || 0) + gain);
 let leveled = false;
 while ((saveData.level || 1) < MAX_LEVEL) {
 const threshold = getCumulativeXpThresholdForNextLevel(saveData.level || 1);
 if (saveData.xp >= threshold) { saveData.level = (saveData.level || 1) + 1; leveled = true; }
 else break;
 }
 if (leveled) {
 window.syncPartyMaxStats(true);
 window.showToast(`🎉 Party reached Level ${saveData.level}! HP & MP restored!`);
 }
 updateBoardHud();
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
 if (enterBtn) enterBtn.textContent = `▶ ENTER BOARD ${bNum}`;

 const stillPath = `assets/ui/waygate_b${bNum}.png`;
 haven.style.backgroundImage = `url('${stillPath}')`;
 haven.style.backgroundSize = "cover";
 haven.style.backgroundPosition = "center";
 if (vidEl) {
  vidEl.poster = stillPath;
  vidEl.muted = true;
  vidEl.defaultMuted = true;
  vidEl.playsInline = true;
  vidEl.loop = true;
  vidEl.src = `assets/videos/waygate_b${bNum}_loop.mp4`;
  vidEl.load();
  vidEl.play().catch(() => {});
 }

 haven.style.display = "flex";
 currentState = "HAVEN";
 window.currentState = currentState;
 if (window.AudioEngine && typeof window.AudioEngine.play === "function") {
  window.AudioEngine.play("waygate_haven");
 }

 if (enterBtn) {
  enterBtn.onclick = () => {
   if (vidEl) { try { vidEl.pause(); } catch (_) {} }
   haven.style.display = "none";
   setScreen(GAME_STATE.BOARD);
   if (window.AudioEngine && typeof window.AudioEngine.playBoardBgm === "function") {
    window.AudioEngine.playBoardBgm(bNum);
   }
   if (typeof BoardEngine !== "undefined" && typeof BoardEngine.startBuildAnimation === "function") {
    requestAnimationFrame(() => BoardEngine.startBuildAnimation());
   }
  };
 }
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
 if (uiTitle) uiTitle.style.display = normalized === GAME_STATE.TITLE ? "flex" : "none";
 if (uiBoard) uiBoard.style.display = normalized === GAME_STATE.BOARD ? "flex" : "none";
 if (uiCombat) uiCombat.style.display = normalized === GAME_STATE.COMBAT ? "flex" : "none";
 if (normalized === GAME_STATE.TITLE) {
  const titleTag = document.getElementById("title-bgm");
  if (titleTag && !titleTag.paused) { try { titleTag.pause(); } catch (_) {} }
  if (window.AudioEngine && typeof window.AudioEngine.play === "function") {
   window.AudioEngine.play("title");
  }
 } else if (normalized === GAME_STATE.BOARD) {
  updateBoardHud();
  if (typeof BoardEngine !== "undefined" && typeof BoardEngine.syncFromSave === "function") BoardEngine.syncFromSave();
  if (window.AudioEngine && typeof window.AudioEngine.playBoardBgm === "function") {
   window.AudioEngine.playBoardBgm((saveData && saveData.boardIndex) || 1);
  }
 }
}
window.setScreen = setScreen;

function renderBoardPartyStrip() {
 const strip = document.getElementById("board-party-strip");
 if (!strip || !saveData || !Array.isArray(saveData.party)) return;
 strip.innerHTML = saveData.party.map(h => {
 const hpPct = Math.max(0, Math.min(100, Math.round(((h.hp || 0) / Math.max(1, h.maxHp || 1)) * 100)));
 const mpPct = Math.max(0, Math.min(100, Math.round(((h.mp || 0) / Math.max(1, h.maxMp || 1)) * 100)));
 const portraitSrc = window.getHeroPortraitPath(h.id);
 return `
 <div class="board-hero-chip ${h.hp <= 0 ? "ko" : ""}">
 <img class="board-hero-avatar" src="${portraitSrc}" alt="${h.name}" />
 <div class="board-hero-info">
 <div class="board-hero-name">${h.name}</div>
 <div class="mini-bar hp"><div style="width:${hpPct}%"></div></div>
 <div class="mini-bar mp"><div style="width:${mpPct}%"></div></div>
 </div>
 </div>
 `;
 }).join("");
}

function updateBoardHud() {
 if (!saveData) return;
 const bNum = Number(saveData.boardIndex || 1);
 const elBoard = document.getElementById("hud-board-name");
 const elTile = document.getElementById("hud-tile-num");
 const elRubies = document.getElementById("hud-rubies");
 const elLevel = document.getElementById("hud-level");
 if (elBoard) elBoard.textContent = BOARD_NAMES[bNum] || `Board ${bNum}`;
 if (elTile) elTile.textContent = String(saveData.tileIndex || 1);
 if (elRubies) elRubies.textContent = String(saveData.rubies ?? 0);
 if (elLevel) elLevel.textContent = String(saveData.level || 1);

 const buffStrip = document.getElementById("board-active-buffs");
 if (buffStrip && saveData && saveData.pendingModifiers) {
 const pm = saveData.pendingModifiers;
 const pills = [];
 if (Number(pm.forcedNextDiceRoll || 0) >= 1) pills.push(`<span class="board-buff-pill">🎲 Loaded: ${pm.forcedNextDiceRoll}</span>`);
 if (pm.wardOfPassageActive) pills.push(`<span class="board-buff-pill">🛡️ Ward Armed</span>`);
 if (Number(pm.nextMoveBonus || 0) !== 0) pills.push(`<span class="board-buff-pill">🥾 ${pm.nextMoveBonus > 0 ? `+${pm.nextMoveBonus}` : pm.nextMoveBonus} Move</span>`);
 if (Number(pm.doubleRubyTilesRemaining || 0) > 0) pills.push(`<span class="board-buff-pill">🧲 2x Rubies (${pm.doubleRubyTilesRemaining})</span>`);
 buffStrip.innerHTML = pills.join("");
 }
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
 const discountMult = opts.discountPct ? Math.max(0.25, 1 - Number(opts.discountPct) / 100) : 1.0;
 const vaultCost = Math.max(150, Math.round(550 * bIdx * discountMult));
 const claimPeddlerRelic = () => {
 if (!window.LootSystem) return "Relic";
 const rel = window.LootSystem.rollSmartRelicDrop(50, { maxBoardIndex: bIdx + 1 });
 if (rel.item) { window.autoEquipRelicIfSlotOpen(rel.item.id); return rel.item.name; }
 if (rel.bonusRubies > 0 && sd) { sd.rubies = (sd.rubies || 0) + rel.bonusRubies; return `+${rel.bonusRubies} Rubies (All Relics Owned)`; }
 return "Mastery Relic";
 };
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
 desc: "0 Rubies — drops living party to 1 HP & 0 MP, drains -100 Limit, and inflicts [Void Hex] (2 fights) for 1 unowned Mastery Relic.",
 price: 0,
 onAccept: () => {
 if (sd && Array.isArray(sd.party)) {
 sd.party.forEach(h => { if ((h.hp || 0) > 0) h.hp = 1; h.mp = 0; h.lb = Math.max(0, Number(h.lb || 0) - 100); });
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
  if (activeCtx.state === "suspended") activeCtx.resume().catch(() => {});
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
 if (currentState === GAME_STATE.BOARD) {
 const elTile = document.getElementById("hud-tile-num");
 const elRubies = document.getElementById("hud-rubies");
 const elLevel = document.getElementById("hud-level");
 if (elTile && saveData && elTile.textContent !== String(saveData.tileIndex || 1)) elTile.textContent = String(saveData.tileIndex || 1);
 if (elRubies && saveData && elRubies.textContent !== String(saveData.rubies ?? 0)) elRubies.textContent = String(saveData.rubies ?? 0);
 if (elLevel && saveData && elLevel.textContent !== String(saveData.level || 1)) elLevel.textContent = String(saveData.level || 1);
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
 fresh.slotTemper = Object.assign({}, prior.slotTemper || {});
 fresh.clearCount = Number(prior.clearCount || 0);
 fresh.otherRealmUnlocks = Object.assign({}, prior.otherRealmUnlocks || {});
 fresh.otherRealmDefeated = Object.assign({}, prior.otherRealmDefeated || {});
 fresh.eventsDiscovered = Object.assign({}, prior.eventsDiscovered || {});
 fresh.orinRiddlesSolved = Object.assign({}, prior.orinRiddlesSolved || {});
 fresh.owlWins = Number(prior.owlWins || 0);
 fresh.owlBestStreak = Number(prior.owlBestStreak || 0);
 fresh.enemiesEncountered = Object.assign({}, prior.enemiesEncountered || {});
 fresh.audioMuted = Boolean(prior.audioMuted);
 fresh.musicVolume = Number(prior.musicVolume ?? prior.masterVolume ?? 100);
 fresh.sfxVolume = Number(prior.sfxVolume ?? 100);
 fresh.combatSpeed = [1, 2, 3, 4].includes(Number(prior.combatSpeed)) ? Number(prior.combatSpeed) : 1;
 fresh.cutinOncePerRun = prior.cutinOncePerRun !== undefined ? Boolean(prior.cutinOncePerRun) : true;
 if (prior.difficultyId && window.isDifficultyUnlocked(prior.difficultyId, fresh)) fresh.difficultyId = prior.difficultyId;
 fresh.seenCutins = {};
 if (prior.inventory) {
 fresh.inventory.weapons = Array.from(new Set([...(fresh.inventory.weapons || []), ...(prior.inventory.weapons || [])]));
 fresh.inventory.armor = Array.from(new Set([...(prior.inventory.armor || [])]));
 fresh.inventory.relics = Array.from(new Set([...(prior.inventory.relics || [])]));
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
 let done = false;
 let startedPlaying = false;
 let fallbackTimer = setTimeout(() => { if (!startedPlaying) finishCutscene(); }, 7000);
 const finishCutscene = () => {
 if (done) return;
 done = true;
 clearTimeout(fallbackTimer);
 video.oncanplay = null; video.onplaying = null; video.onended = null; video.onerror = null;
 video.pause(); video.removeAttribute("src"); video.load();
 overlay.onclick = null;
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
 overlay.classList.remove("hidden");
 overlay.style.display = "flex";
 overlay.style.transition = "opacity 0.35s ease";
 requestAnimationFrame(() => { overlay.style.opacity = "1"; });
 const introFadeCtrl = typeof window.attachUnifiedCutinFade === "function" ? window.attachUnifiedCutinFade({ overlay, video, onComplete: finishCutscene }) : null;
 overlay.onclick = () => { clearTimeout(fallbackTimer); if (introFadeCtrl) introFadeCtrl.triggerFadeOut(); else finishCutscene(); };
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
 if (btnCutinOnce) {
 const on = Boolean(saveData.cutinOncePerRun);
 btnCutinOnce.textContent = on ? "✅ ONCE / RUN" : "🔁 ALWAYS PLAY";
 btnCutinOnce.style.borderColor = on ? "#4ade80" : "#64748b";
 btnCutinOnce.style.color = on ? "#bbf7d0" : "#e2e8f0";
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
 if (btnSettingsMuteMusic) btnSettingsMuteMusic.addEventListener("click", () => {
  saveData.musicMuted = !saveData.musicMuted;
  if (window.AudioEngine) window.AudioEngine.syncVolume();
  syncSettingsUi();
  writeLocalSave(saveData);
 });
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
 if (btnCutinOnce) btnCutinOnce.addEventListener("click", () => { saveData.cutinOncePerRun = !saveData.cutinOncePerRun; syncSettingsUi(); writeLocalSave(saveData); });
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

 const btnBoardTitle = document.getElementById("btn-board-title");
 if (btnBoardTitle) btnBoardTitle.addEventListener("click", () => { writeLocalSave(saveData); setScreen(GAME_STATE.TITLE); });

 const btnRoll = document.getElementById("btn-roll-dice");
 if (btnRoll) btnRoll.addEventListener("click", () => { if (typeof BoardEngine !== "undefined" && typeof BoardEngine.rollDice === "function") BoardEngine.rollDice(); });

 const btnPrevBoard = document.getElementById("btn-prev-board");
 const btnNextBoard = document.getElementById("btn-next-board");
 if (!window.ENABLE_DEBUG_MENU) {
 if (btnPrevBoard) btnPrevBoard.style.display = "none";
 if (btnNextBoard) btnNextBoard.style.display = "none";
 } else {
 if (btnPrevBoard) btnPrevBoard.addEventListener("click", () => { if (typeof BoardEngine !== "undefined") BoardEngine.switchBoard(-1); updateBoardHud(); });
 if (btnNextBoard) btnNextBoard.addEventListener("click", () => { if (typeof BoardEngine !== "undefined") BoardEngine.switchBoard(1); updateBoardHud(); });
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
 modalDebug.classList.remove("hidden"); modalDebug.style.display = "flex";
 };
 if (btnDebugMenu) {
 if (!window.ENABLE_DEBUG_MENU) btnDebugMenu.style.display = "none";
 else btnDebugMenu.addEventListener("click", window.openDebugMenu);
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
 let cCnt = 0, wCnt = 0, aCnt = 0, rCnt = 0;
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
 return { cCnt, wCnt, aCnt, rCnt };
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
 bindDbg("dbg-rubies", () => { saveData.rubies = Number(saveData.rubies || 0) + 1000; writeLocalSave(saveData); updateBoardHud(); window.showToast("◆ +1,000 Rubies added!"); });
 bindDbg("dbg-lv-up", () => {
 const nextLv = Math.min(25, Number(saveData.level || 1) + 1);
 saveData.level = nextLv; window.syncPartyMaxStats(true); writeLocalSave(saveData); updateBoardHud();
 if (window.CombatEngine && currentState === GAME_STATE.COMBAT) window.CombatEngine.renderCombatScene();
 window.showToast(`⬆️ Party set to Level ${nextLv}!`);
 });
 bindDbg("dbg-lv-down", () => {
 const nextLv = Math.max(1, Number(saveData.level || 1) - 1);
 saveData.level = nextLv; window.syncPartyMaxStats(true); writeLocalSave(saveData); updateBoardHud();
 if (window.CombatEngine && currentState === GAME_STATE.COMBAT) window.CombatEngine.renderCombatScene();
 window.showToast(`⬇️ Party set to Level ${nextLv}!`);
 });
 bindDbg("dbg-lv-max", () => {
 saveData.level = 25; saveData.xp = 4575; window.syncPartyMaxStats(true); writeLocalSave(saveData); updateBoardHud();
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
 const counts = debugGrantCategory({ consumables: true, weapons: true, armor: true, relics: true });
 if (counts) window.showToast(`🎒 Unlocked All: ${counts.cCnt} Items, ${counts.wCnt} Weapons, ${counts.aCnt} Gear & ${counts.rCnt} Relics!`);
 });
 bindDbg("dbg-all-consumables", () => { const counts = debugGrantCategory({ consumables: true }); if (counts) window.showToast(`🧪 Filled all ${counts.cCnt} Consumables to Max Stack!`); });
 bindDbg("dbg-all-weapons", () => { const counts = debugGrantCategory({ weapons: true }); if (counts) window.showToast(`⚔️ Unlocked all ${counts.wCnt} Hero Weapons!`); });
 bindDbg("dbg-all-armor", () => { const counts = debugGrantCategory({ armor: true }); if (counts) window.showToast(`🛡️ Unlocked all ${counts.aCnt} Armor & Accessories!`); });
 bindDbg("dbg-all-relics", () => { const counts = debugGrantCategory({ relics: true }); if (counts) window.showToast(`🔮 Unlocked all ${counts.rCnt} Mastery Relics!`); });
 bindDbg("dbg-reset-inventory", () => {
 const def = createDefaultSave();
 saveData.inventory = JSON.parse(JSON.stringify(def.inventory));
 saveData.armoryUnlocked = Object.assign({}, def.armoryUnlocked);
 saveData.equippedRelics = [];
 (saveData.party || []).forEach((h, idx) => { const defHero = def.party[idx] || def.party[0]; h.weaponId = defHero.weaponId; h.armor = {}; h.relics = [null, null]; });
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
  if (window.GameGuideModal && typeof window.GameGuideModal.open === "function") window.GameGuideModal.open(p);
 };
 const btnTitleGuide = document.getElementById("btn-title-guide");
 if (btnTitleGuide) btnTitleGuide.addEventListener("click", () => openGuide(0));
 const btnBoardGuide = document.getElementById("btn-board-guide");
 if (btnBoardGuide) btnBoardGuide.addEventListener("click", () => openGuide(0));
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

 const elVer = document.getElementById("credits-version");
 if (elVer) elVer.textContent = "v7.7.16";
 const elThanks = document.getElementById("credits-special-thanks");
 if (elThanks && !elThanks.textContent.trim()) {
 elThanks.textContent = "Mal, Gen, Beefstew, Lambchop & Every Astral Traveler";
 }
});
