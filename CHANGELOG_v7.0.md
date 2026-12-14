# Elementals — Official v7.0 Release & Master Audit Changelog

**Release Date:** December 14, 2026  
**Version Transition:** `v6.8` → `v7.0` (`?v=7.0.0`)

---

## 1. Title Screen & Audio Polish (`index.html`, `style.css`, `main.js`)
- **Clean Title Composition:** Removed legacy logo subtitle text/selectors and sized custom art menu buttons (`assets/ui/btn_*.png`) to `max-width: 158px` / `height: 33px` with staggered `titleBtnFloat` animation.
- **Tactile Web Audio Tap SFX:** Added `window.playUiTap()` global button feedback that respects the player's `audioMuted` toggle (`🔊` / `🔇`).
- **Official v7.0 Branding:** Updated document title, Credits modal, save schema version (`"7.0"`), script/stylesheet cache-busters (`?v=7.0.0`), and repository documentation.

---

## 2. 100-Tile Board Engine, Retina HiDPI & Cut-In Routing (`board.js`, `boards_data.js`)
- **500-Tile Graph Verification:** Verified all 5 boards in `boards_data.js` contain 100 reachable tiles (`1 → 100`) with zero dead ends and exact GDD quotas (`33 Battle, 21 Chest, 19 Event, 13 Safe, 5 Rest, 5 Elite, 3 Shop at 25/50/75, 1 Boss at 100`).
- **3x Retina HiDPI Canvas (`syncCanvasHiDpi`):** Scaled `#stage` backing pixel buffer dynamically by `window.devicePixelRatio` (up to `3x` Retina) with high-quality smoothing, dark-cased crisp path lines, and enlarged tile medallions (`38px` base / `46px` active / `56px` boss / `64px` party token).
- **Touch Scouting & Split-Path Forks:** Added 1-finger drag scouting, 2-finger pinch-to-zoom (`1.0x` width-locked fit up to `4.5x`, default `3.5x`), pulsing blue canvas rings on split-path forks (tappable directly on the map or via buttons), and strict `SAFE`-tile resolution on fork junctions.
- **Exact VFX & Video Cut-In Routing:**
  - **Barnaby Fixed Shops (`Tiles 25/50/75`):** Dynamically plays per-board **`assets/vfx/tile_animation_shop_b1.mp4`–`b5.mp4`** with Barnaby's rotating realm-specific dialogue docked at the top of the screen so Barnaby and his cart remain unobstructed.
  - **Board `CHEST` Tiles:** Strictly plays **`assets/vfx/tile_animation_chest.mp4`** before opening Treasure Chest spoils.
  - **Realm Bosses (`Tile 100`):** Chains `tile_animation_boss.mp4` → `boss_b<1-5>_*_intro.mp4` → Boss Combat → `boss_b<1-5>_victory.mp4`, resets party Limit Gauges on board clear (`LBG_01`), and tracks campaign `clearCount`.

---

## 3. 60-Card Framed Event Deck, Interactive `1d20` Roll & Mysterious Peddler (`events.js`, `rest.js`, `main.js`)
- **All 60 Framed Event Cards:** Wired `#event-card-art-frame` to `assets/events/bless_01..20.png`, `haz_01..20.png`, and `wild_01..20.png` with category-themed glowing borders (Gold Blessing, Crimson Hazard, Violet Wild Magic) and embedded all 60 canonical cards so every card draws reliably.
- **Interactive Player-Tapped `1d20` Roll Stage:** All 31 `1d20` cards pause before resolving, displaying a hexagonal `d20` die, exact roll brackets, and a **`🎲 ROLL D20`** button that tumbles with audio ticks before revealing the outcome.
- **Event-Only Mimic Cut-Ins:** `WILD_13` (*Gilded Mimic*) plays **`assets/videos/mimic_pry.mp4`** on a `11–20` success (before opening the free Vault Chest) and **`assets/videos/mimic_fight.mp4`** on a `1–10` ambush (also used on `HAZ_10` *Mimic Chest* right before combat).
- **Event-Only Mysterious Peddler:** Removed random Peddler spawns from `rest.js` (Campfire Sanctuary is now strictly for resting) and moved the Mysterious Peddler exclusively into the Event Deck (`EVT_PEDDLER` + `WILD_04`), playing **`assets/videos/peddler_cutin.mp4`** before opening his two Rift Bargains.
- **Full Hazard/Wild Mechanical Parity (v7.0 Audit):** Completed status/item application for `HAZ_01` (next-battle Poison DoT), `HAZ_12` (2-encounter `[Void Hex]`), `HAZ_13` (random consumable loss), `HAZ_16` (Round 1 `[Blind]`), `WILD_09` (immediate bonus dice roll with `+2` tiles), and `Ward of Passage` (`itm_board_02`) hazard negation.

---

## 4. Economy, Shop, Persistent Armory Meta & Spoils (`loot.js`, `shop.js`, `main.js`)
- **Canonical Boss, Elite & Mimic Payouts (`loot.js`):** Aligned `grantCombatSpoils` with `loot_drops.csv` so Realm Bosses award their exact `200 / 400 / 650 / 950 / 1,500` Ruby & `120–500` XP payouts + guaranteed top-tier unowned armor, and `DROP_ELITE` / `DROP_MIMIC` scale XP and Rubies by `board_index`.
- **Full 32-Relic Emporium Catalog (`shop.js`):** Removed the 12-item slice cap on the Relics tab so all 32 Elemental Mastery Relics (`REL_01–REL_32`) are browseable, sorted with unowned relics first.
- **Cross-Run Persistent Armory & Milestones (`main.js`):** `NEW GAME` now preserves `armoryUnlocked`, `slotTemper`, unlocked gear arrays, and `clearCount` across runs, applies `TEMPER_01–05` primary/secondary/percent bonuses to all 9 armor slots, applies 2-Piece Armor Set stat bonuses, and activates `ARMORY_META_01–04` (`117 / 234 / 351 / 468` pieces) starting perks.

---

## 5. Combat Engine Baseline Ready for Next Overhaul (`combat.js`, `main.js`)
- **51-Enemy Canonical Roster & Dedicated Gilded Mimic:** Synchronized all 45 regular mobs (`ENEMY_B1_01`–`ENEMY_B5_09`) and 6 Bosses (`BOSS_B1_100`–`BOSS_B5_100_P2`) across display names, elements, `assets/enemies/*.png` sprites, and `enemy_abilities.csv` movesets, plus dedicated `MIMIC_CHEST` artwork and abilities.
- **Subfolder Hero Sprite Routing:** Wired `assets/heroes/<hero>/<hero>_t<00-13>_<stance>.png` inside the 2x2 party grid (ready for upcoming combat stance & UI overhaul).
- **All Battle Consumables Wired (v7.0 Audit):** Added missing combat handlers for `Titan's Draught` (`itm_buff_01`), `Aegis Tonic` (`itm_buff_02`), `Prismatic Shard` (`itm_tact_02`), and `Chronos Hourglass` (`itm_tact_04`), and corrected `Overdrive Core` (`itm_tact_01`) to `+50%` (`+150`) Limit Gauge.
