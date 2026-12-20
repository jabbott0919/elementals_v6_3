# Elementals — Official v7.1.x Release & Master Changelog

**Current Published Version:** `v7.1.7` (`?v=7.1.7`)  
**Last Updated:** December 20, 2026

---

## v7.1.7 — "The Other Realm" Superboss Sanctuary, Orin Riddles & 4 Mythic Relics (`other_realm.js`, `combat.js`, `main.js`, `shop.js`, `ui_icons.js`, `index.html`, `style.css`)
**Published:** December 20, 2026 (`?v=7.1.7`)
- **The Other Realm Hub & HUD Button (`other_realm.js`, `index.html`, `style.css`):** Added the glowing `ui_other_realm.png` dimensional portal button on the right-side board rail from Run 1 onward, opening **The Other Realm** modal (backed by `assets/arenas/arena_other_realm.png` / `assets/ui/bg_other_realm.png`) with 4 Challenger Plaques displaying darkened silhouettes + Orin's cryptic riddles when sealed, full stats + Mythic Relic previews when unsealed, and rematch bounties once vanquished.
- **4 Hidden Seal Triggers & Dramatic Seal-Break Popup (`other_realm.js`, `main.js`, `combat.js`):** Wired Orin's passive realm whispers and all 4 hidden seal triggers (*Ignis-Prime* unscathed Hyper Limit clear on Boards 1–2, *Avaros* 3,000+ Rubies + Peddler Blood Pact on Board 3+, *Chronos-Null* 3+ simultaneous armed board modifiers on Board 4, and *Primordial Zero* 0-KO + 3-Detonation Realm Boss victory on Veteran/Ascendant), firing the **"AN ASTRAL SEAL SHATTERS..."** popup and persisting broken seals across `NEW GAME` runs.
- **4 Superboss Encounters & Safe-Retry Risk Rules (`combat.js`, `other_realm.js`):** Implemented `SUPERBOSS` combat encounters featuring Shifting Elemental Aegis every 2 rounds (75% active-element resistance), 50% HP Phase 2 Awakening (+35% Max HP Astral Barrier that takes 2.5x shatter damage from Primer Detonations), disabled fleeing, and pre-rift HP/MP/LB snapshot restoration on defeat so board tile progress stays safe while battle consumables used during failed attempts remain permanently spent.
- **4 Exclusive Mythic Trophy Relics (`rel_33`–`rel_36`):** Added *Halo of the Fallen Sun* (`rel_33`), *Crown of the Gilded Wyrm* (`rel_34`), *Singularity Chronometer* (`rel_35`), and *Heart of the Tenth Eclipse* (`rel_36`), guarded from normal shop/chest/Peddler pools and wired across combat, economy, and the Persistent Astral Armory.


## v7.1.6 — Wired All 62 Custom Transparent 2D Chibi Fantasy UI Icons Across HUD, Armory, Elements, Modals & Popups (`ui_icons.js`, `combat.js`, `bag.js`, `main.js`, `index.html`, `style.css`, `.github/workflows/unzip-equipment.yml`)
**Published:** December 20, 2026 (`?v=7.1.6`)
- **Universal 62-Icon HUD Engine (`ui_icons.js`, `index.html`, `style.css`):** Wired all 62 transparent PNG icons in `assets/ui/icons/` (`elem_*`, `slot_*`, `ui_*`) across static HUD buttons, camera/navigation controls, modal headers, Ruby currency badges, active board buff pills, floating combat popups, Battle Log entries, and dynamic toast notifications—including context-aware splits for multi-duty glyphs (`slot_chest` vs. `ui_party`, `slot_head` vs. `ui_trophy`, `elem_fire` vs. `ui_campfire`, and `elem_holy` vs. `slot_relic2`) while keeping `#modal-debug` dev tools untouched.
- **Direct Elemental, Armory & Bag Slot Rendering (`combat.js`, `bag.js`, `main.js`):** Upgraded `getElementIcon()`, the 12-slot Astral Armory rails, Bag category fallbacks, spell burst CSS (`elem_neutral.png`), and sprite fallback chains to render your transparent PNGs natively with automatic fallback safety.


## v7.1.5 — Transparent iOS Canvas Black-Keying, Foreground `z-index: 40` Layering & Upper-Mid Clearing Placement for Live Limit-Ready Overlays (`combat.js`, `style.css`, `index.html`, `main.js`)
**Published:** December 20, 2026 (`?v=7.1.5`)
- **True Alpha Transparency on iPhone Safari (`combat.js`, `index.html`, `style.css`):** Fixed the opaque black video rectangle caused by iOS Safari hardware-decoding H.264 `<video>` outside CSS `mix-blend-mode: screen`. Added `#combat-limit-ready-canvas` with real-time per-frame black-luma chroma keying (knocking `#000000` pixels to `alpha = 0` with a soft glow feather ramp) so only your glowing crests and `NORMAL! / SUPER!! / HYPER!!!` text appear over the forest/arena scenery.
- **Fixed Specificity Bug Forcing Overlay Behind Heroes & Down to the Floor (`style.css`):** Overrode `#ui-combat > :not(.modal-backdrop) { position: relative; z-index: 1; }` (which previously beat `.combat-limit-ready-layer`, pushing the overlay into the bottom flex flow at `z-index: 1` behind hero/enemy sprites at `z-index: 15–26`) with `#ui-combat > #combat-limit-ready-layer { position: absolute !important; top: 28%; height: 30%; z-index: 40 !important; }`—floating the crests cleanly in the open mid-sky below the side status bars and above all heroes and enemies.


## v7.1.4 — Wired `assets/limits/lb_<hero>_<normal|super|hyper>.mp4` Battlefield Limit-Ready Overlays & Live `+100 LB (Proc)` Debug Tester (`combat.js`, `main.js`, `index.html`, `style.css`, `.github/workflows/unzip-equipment.yml`)
**Published:** December 20, 2026 (`?v=7.1.4`)
- **Wired `assets/limits/` Overlay Paths (`combat.js`):** Updated `playNextLimitReadyOverlay()` to load your 12 live Limit-Ready videos directly from `assets/limits/lb_<hero>_normal.mp4` (Tier 1 / 100 LB), `assets/limits/lb_<hero>_super.mp4` (Tier 2 / 200 LB), and `assets/limits/lb_<hero>_hyper.mp4` (Tier 3 / 300 LB) first, keeping `assets/vfx/limit_ready_<hero>_t<1-3>.mp4` as fallbacks.
- **Live Overlay Debug Trigger (`combat.js`, `main.js`, `index.html`):** Upgraded `⚡ Limit 300` in `#modal-debug` so tapping it during battle fires the live `hyper` Limit-Ready overlay, and added **`⚡ +100 LB (Proc)`** so you can step `100 → 200 → 300` mid-battle to preview `normal`, `super`, and `hyper` overlays in sequence.


## v7.1.3 — Combat Balance Debug Inventory Suite (Unlock All / Category Unlocks / T00 Reset) & Strict Single-Switch Debug Deactivation (`main.js`, `index.html`, `style.css`, `enemy_editor.html`)
**Published:** December 19, 2026 (`?v=7.1.3`)
- **Combat Balance Inventory & Armory Debug Buttons (`index.html`, `main.js`):** Added an **Inventory & Armory (Balance Test)** section inside `#modal-debug` with one-tap **`🎒 Unlock ALL Items, Weapons, Gear & Relics`**, individual category buttons (**`🧪 All 20 Consumables`** to max stack, **`⚔️ All Weapons`**, **`🛡️ All 468 Gear`**, **`🔮 All 32 Relics`**—letting you test weapons/relics without triggering the 468-piece Armory Milestone stat bonus unless desired), and **`🧹 Reset Bag & Gear to T00 Starters`** to strip back to baseline loadouts cleanly at any time.
- **Complete Single-Line Release Toggle (`main.js`):** Verified and tightened `window.ENABLE_DEBUG_MENU` (`line 6` of `main.js`) so setting it to `false` hides and unbinds `#btn-debug-menu` (`🛠️` on Board), `#btn-combat-debug` (`🛠️` in Combat), `#modal-debug`, all `dbg-*` handlers, and the board-skip buttons `#btn-prev-board` (`◀B`) / `#btn-next-board` (`B▶`) with zero impact on core gameplay.


## v7.1.2 — Per-Hero 2-Slot Mastery Relic System (`hero.relics`, 8 Party Slots Total), Descriptive Relic Slug Filenames (`rel_01_<slug>.png`), Full 32-Relic Passive Hook Parity, Unified Rarity Borders & Universal GitHub Actions Zip Unpacker (`main.js`, `combat.js`, `bag.js`, `shop.js`, `style.css`, `index.html`, `.github/workflows/unzip-equipment.yml`)
**Published:** December 19, 2026 (`?v=7.1.2`)
- **Per-Hero 2-Slot Mastery Relics (`main.js`, `combat.js`, `bag.js`, `shop.js`):** Refactored `Relic 1` and `Relic 2` from the legacy shared 2-slot array (`saveData.equippedRelics`) to **2 personal relic slots per hero (`hero.relics = [slot1, slot2]`, up to 8 unique relics equipped simultaneously across Mal, Gen, Beefstew, and Lambchop)** with automatic legacy save migration, 1-copy uniqueness across the party, affinity-aware auto-equipping, a 4-Hero Relic Picker in the Bag, and an inline `UNEQUIP` button + `"🔮 On <Hero>"` badges in the Astral Armory.
- **Descriptive Relic & Consumable Slug Filenames (`main.js`):** Updated `window.getItemIconCandidates()` to check `assets/relics/rel_<01-32>_<slug>.png` (e.g., `rel_01_cinderfang_prism.png`) first with automatic fallback to `rel_01.png` (and matching optional slug fallback on `assets/consumables/`).
- **Complete 32-Relic Passive Hook Parity (`combat.js`):** Scoped personal offensive/defensive relic stats and triggers to each wearing hero while preserving party-wide debuff-vulnerability auras (`REL_06` *Glacial Apex Shard* `[Freeze]` magic vulnerability & `REL_30` *Singularity Core* `[VoidMark]` vulnerability), and wired all remaining CSV hooks (`REL_01` Burn chance, `REL_02` Irradiate +ATK%, `REL_03` -50% Burn DoT, `REL_10` Earth counter bonus, `REL_12` Taunt/Guard elemental mitigation, `REL_14` multi-hit follow-up bonus, `REL_16` Crit `[Haste]`, `REL_17` Shock chance, `REL_24` +10% support Limit charge, `REL_25` Dark DoT chance, `REL_27` DoT duration reduction, `REL_29` VoidMark chance, and `REL_31` Stun/Slow duration reduction).
- **Unified Bag & Armory Rarity Colors (`combat.js`, `style.css`):** Aligned Astral Armory rail & Collection Vault rarity borders with the Bag UI (`Uncommon` Emerald, `Rare` Sky Blue, `Epic` Amethyst, `Legendary` Gold).
- **Universal GitHub Actions Asset & Bundle Unzipper (`.github/workflows/unzip-equipment.yml`):** Expanded the automated GitHub Actions unzipper to extract `.zip` bundles dropped into **any** `assets/**` subfolder (images, `.mp3` SFX, `.mp4` videos/VFX, `.csv` data), smart-route combined `assets/*.zip` archives by subfolder or filename prefix, and unpack `updates/*.zip` code/asset bundles on mobile.


## v7.1.1 — 6-Tab Portrait Bag UI, 468 Equipment Sprites, `1.0s` Universal Cut-In Fade, Deliberate `3x` Slower Combat Pacing, Custom `.mp3` SFX Hooks, Color-Coded Floating Popups (`-HP! / +HP! / DoT / +LB!`), Exact Log Deltas & Battlefield `Limit x1! / x2!! / x3!!!` Overlay (`index.html`, `style.css`, `main.js`, `bag.js`, `board.js`, `combat.js`, `shop.js`, `loot.js`)
**Published:** December 19, 2026 (`?v=7.1.1`)
- **Universal `1.0s` Soft Cut-In Fade-Out (`main.js`, `board.js`, `combat.js`):** Added `window.attachUnifiedCutinFade()` (`CUTIN_FADE_SEC = 1.0`) across `#cutinOverlay`, `intro_cutscene.mp4`, all Tile/Boss/Dissolve/Shop/Blacksmith/Peddler/Mimic cut-ins, and `<hero>_lb_t1..t3.mp4` Limit Break cut-ins. Ramps both visual opacity and audio volume smoothly to zero over the final `1.0s` of playback—or immediately upon tapping to skip.
- **6-Tab Portrait Bag UI & Board Consumable Activations (`bag.js`, `index.html`, `style.css`, `main.js`):** Added a **`🎒 BAG`** button on `#ui-board` launching `#modal-bag` styled in dark-slate and antique-gold filigree with a pinned top **Item Details** inspector (`EQUIP`, `USE ITEM`, `Loaded 1d6` `[1–6]` die-face picker, `Ward of Passage`, `Zephyr Boots`, `Fortune's Magnet`, and 4-hero out-of-combat recovery strip), active Board HUD modifier pills (`#board-active-buffs`), search/sort controls, and a 5-column scrollable grid across **All, Weapons, Armor, Accessories, Consumables, and Relics** (completing Roadmap Step 7).
- **468-Piece Equipment Sprite Wiring + Custom Icon Fallbacks (`main.js`, `bag.js`, `combat.js`, `shop.js`, `loot.js`):** Wired `assets/equipment/<hero>/<hero>_t<01-13>_sprites/<hero>_t<01-13>_<slot>.png` across the Bag UI, 6+6 Astral Armory rails & Collection Vault, Barnaby's Emporium, and Loot Spoils, alongside pre-wired `assets/consumables/<item_id>.png` and `assets/relics/<relic_id>.png` lookups with automatic fallback badges.
- **Re-Anchored Deliberate `1x / 2x / 3x` Combat Speed & Custom `.mp3` SFX Loader (`combat.js`, `main.js`):** Slowed `1x` combat pacing by `3.0x` so animations and custom sound tails breathe cleanly (`2x` = brisk `1.8x`; `3x` = fast non-turbo `1.15x`), and added sample-first `assets/audio/sfx/*.mp3` playback (`sfx_atk_<hero>.mp3`, `sfx_elem_<element>.mp3`, `sfx_crit_normal.mp3`, `sfx_crit_super.mp3`) scaled to the Sound FX slider with Web Audio synth fallbacks.
- **Color-Coded Arena Popups, Exact Battle Log Deltas & `Limit x1! / x2!! / x3!!!` Overlay (`combat.js`, `style.css`, `index.html`):** Added crimson `-28 HP!` direct-damage popups, amber-orange `-14 HP!` DoT popups, emerald `+28 HP!` healing popups, and gold `+15 LB!` Limit gain popups; fixed Boss, enemy, AoE spell, and Limit Break Battle Log entries to always print signed `-X HP! (current/max HP)` deltas; and added the `mix-blend-mode: screen` `#combat-limit-ready-layer` (`assets/vfx/limit_ready_<hero>_t<1-3>.mp4` with stylized banner fallback) whenever a hero crosses `100`, `200`, or `300` LB.


## v7.0.100 — Balanced Barnaby's Emporium Stock: 2 Rare Weapons & Guaranteed Per-Hero Armor Coverage (`shop.js`, `index.html`, `main.js`, `style.css`, `enemy_editor.html`, `CHANGELOG_v7.0.md`)
**Published:** December 19, 2026 (`?v=7.0.100`)
- **2 Rare Rotating Weapons Per Shop Visit (`shop.js`):** Capped Barnaby's weapon rack to **2 rotating weapons** per visit drawn from **2 distinct heroes** (prioritizing unowned weapons in the unlocked `T01–T12` World Tier band) so weapon upgrades feel special while rotating cleanly across Tiles `25 / 50 / 75`.
- **Guaranteed Per-Hero Armor Coverage (`shop.js`):** Rebuilt Barnaby's 6-slot Armor curation so every shop stop stocks **at least 1 unowned armor piece for each of the 4 party heroes** (`Mal`, `Gen`, `Beefstew`, and `Lambchop`), then fills the remaining **2 slots** with random unowned wildcards from the active World Tier band—preventing any hero from getting shut out on a stop.
- **Version Bump (`index.html`, `main.js`, `style.css`, `enemy_editor.html`):** Incremented cache-busters, Credits version, and app version to `7.0.100` (`?v=7.0.100`).

## v7.0.99 — Fixed Enemy Stat Editor & Astral Blacksmith Modal PNG Sprite Lookups (`enemy_editor.html`, `main.js`, `index.html`, `board.js`, `shop.js`, `style.css`, `CHANGELOG_v7.0.md`)
**Published:** December 19, 2026 (`?v=7.0.99`)
- **Fixed Enemy Stat Editor Sprite Resolution (`enemy_editor.html`):** Synced `enemy_editor.html` with `combat.js`'s `LEGACY_ENEMY_ID_MAP` and `CANONICAL_ENEMY_CATALOG` so legacy `enemies.csv` IDs (e.g., `mob_b1_bramble_imp`, `boss_b1_treant`) automatically resolve to your actual `assets/enemies/enemy_b<1-5>_0<1-9>.png` and `assets/enemies/boss_b<1-5>_100*.png` filenames and display their canonical in-game names alongside the CSV key.
- **Fixed Astral Blacksmith Avatar Broken Image (`index.html`, `main.js`, `board.js`, `style.css`):** Replaced the eager page-load `<img>` `src` (which failed with a 404 before `openBlacksmithModal` bound `onerror`, leaving Safari's blue `[?]` icon) with a clean Astral Anvil SVG emblem and active `new Image()` probing across `assets/npcs/npc_02_spectral_blacksmith.png`, `astral_blacksmith.png`, `blacksmith.png`, and `assets/events/bless_08.png` (*Master Blacksmith*).
- **Version Bump (`index.html`, `main.js`, `style.css`):** Incremented cache-busters, Credits version, and app version to `7.0.99` (`?v=7.0.99`).

## v7.0.98 — Fixed `board.js` Syntax Error & Safe-Tile Variable Bug Blocking Board Canvas (`board.js`, `index.html`, `main.js`, `style.css`, `CHANGELOG_v7.0.md`)
**Published:** December 19, 2026 (`?v=7.0.98`)
- **Fixed Unescaped Apostrophe in `BLACKSMITH_BARKS` (`board.js`):** Escaped `'wyrm\'s'` inside the single-quoted `b2_02` bark string in `board.js` that caused a `SyntaxError` on load and prevented `BoardEngine` from rendering the board canvas.
- **Fixed Safe-Tile Landing `ReferenceError` & Board Image Fallbacks (`board.js`):** Replaced the undefined `type === "SAFE"` check in `onLandedOnTile()` with `(tType === "SAFE" || tType === "NORMAL")` so landing on Safe/Normal tiles never aborts `finishTurn()` (keeping the Roll Dice button active), and added `.png` → `.jpg` → `.webp` fallback loading for `assets/boards/bg_board_01..05`.
- **Version Bump (`index.html`, `main.js`, `style.css`):** Incremented cache-busters, Credits version, and app version to `7.0.98` (`?v=7.0.98`).

## v7.0.97 — Post-Boss Realm Dissolve Transitions Into Astral Blacksmith (`board_dissolve_b1..b5.mp4`) (`board.js`, `main.js`, `index.html`, `style.css`, `CHANGELOG_v7.0.md`)
**Published:** December 19, 2026 (`?v=7.0.97`)
- **Post-Boss Realm Dissolve Chain (`board.js`):** Wired `BOARD_DISSOLVE` (`assets/videos/board_dissolve_b1.mp4`–`board_dissolve_b5.mp4`, with `assets/vfx/` fallback) directly between each Realm Boss's defeat cut-in (`BOSS_B1_VICTORY`–`BOSS_B5_VICTORY`) and the Astral Blacksmith's progressive forge cut-in (`blacksmith_b1.mp4`–`blacksmith_b5.mp4`) before opening `#modal-blacksmith`.
- **Seamless Dark-Void Crossfade Between Chained Cutscenes (`board.js`):** Added `keepOverlayOpen` transition handling in `playTileCutin()` so chained post-boss videos (`Boss Victory → Realm Dissolve → Astral Blacksmith`) crossfade cleanly over the `#050811` astral void backdrop without flashing the board canvas in between, while remaining tap-to-skip at each stage and respecting the Once-Per-Run Cut-Ins toggle (`TILE_BOARD_DISSOLVE_B1`–`B5`).
- **Debug Testing Hooks (`main.js`, `index.html`, `board.js`):** Exported `BoardEngine.handleBossRealmVictory()` and wired `#dbg-boss` (**👑 Jump to Boss**) to run the full Boss Intro → Combat → Boss Victory → Realm Dissolve → Astral Blacksmith → Next Board progression chain on win, plus added a **`🌌 Dissolve → Forge`** shortcut button in the Debug Menu to preview the current board's dissolve-to-blacksmith transition immediately.
- **Version Bump (`index.html`, `main.js`, `style.css`):** Incremented cache-busters, Credits version, and app version to `7.0.97` (`?v=7.0.97`).

## v7.0.96 — Post-Boss Astral Blacksmith (`blacksmith_b1..b5.mp4`, 10 Fantasy Barks, Voiceover Hook & `+1` to `+5` Slot Tempering Forge Modal) (`board.js`, `main.js`, `combat.js`, `events.js`, `index.html`, `style.css`, `CHANGELOG_v7.0.md`)
**Published:** December 18, 2026 (`?v=7.0.96`)
- **Mandatory Post-Boss Astral Blacksmith Loop (`board.js`, `main.js`, `index.html`, `style.css`):** Chained every Realm Boss victory (`BOSS_B1_VICTORY`–`BOSS_B5_VICTORY`) into the Astral Blacksmith's progressive board cut-in (`assets/videos/blacksmith_b1.mp4`–`b5.mp4` with NPC portrait stage fallback) followed by the interactive **Astral Blacksmith Forge Modal** (`#modal-blacksmith`) before advancing to the next board (or sealing final upgrades after defeating Malakor on Board 5).
- **10 Fantasy-Toned Blacksmith Barks & Custom Voiceover Support (`board.js`):** Added 2 rotating fantasy-toned barks per board (`b1_01/02` through `b5_01/02`) paired with automatic playback for optional custom voice clips (`assets/audio/blacksmith_b1_01.mp3`–`b5_02.mp3`) scaled to the Music & Cut-Ins volume slider.
- **4-Hero × 10-Slot Permanent Tempering UI & Anvil SFX (`main.js`, `combat.js`, `events.js`):** Wired canonical `forge_and_economy.csv` `TEMPER_01`–`05` costs (`50 / 125 / 250 / 450 / 750` Rubies) and bonuses (`+4/+2/+3%` up to `+20/+10/+15% Sovereign`) across `Weapon` and all `9` armor/accessory slots with 5-pip progress indicators, Web Audio metallic hammer-on-anvil SFX, active stat bonuses even on empty slots, normalized `WILD_08` slot keys, and a `🔨 Blacksmith` button in the Debug Menu.
- **Version Bump (`index.html`, `main.js`, `style.css`):** Incremented cache-busters, Credits version, and app version to `7.0.96` (`?v=7.0.96`).

## v7.0.95 — Tuned Rare Jackpot Relic Drop Rates Across Mimics, Elites & Bosses (`loot.js`, `index.html`, `main.js`, `style.css`, `CHANGELOG_v7.0.md`)
**Published:** December 18, 2026 (`?v=7.0.95`)
- **Jackpot Combat Relic Drop Curve (`loot.js`):** Set Mastery Relic combat/board drop chances to **`0%`** on regular Battles & Chests, **`2%`** on Elites, **`3%`** on Board 1–4 Bosses, **`5%`** on Mimic ambushes, and **`5%`** on Malakor (Board 5 Boss), auto-equipping into an open Relic slot or refunding `50%` of the luxury Ruby value if all eligible Relics are owned.
- **Version Bump (`index.html`, `main.js`, `style.css`):** Incremented cache-busters, Credits version, and app version to `7.0.95` (`?v=7.0.95`).

## v7.0.94 — Scarcity/Luxury Relic Economy, 2-Way Peddler Relic Bargains, Playthrough-Gated World Tiers, Curated Shop & `t00`–`t13` Weapon Sprites (`main.js`, `shop.js`, `loot.js`, `events.js`, `combat.js`, `style.css`, `index.html`, `CHANGELOG_v7.0.md`)
**Published:** December 18, 2026 (`?v=7.0.94`)
- **Two-Way Relic-Only Mysterious Peddler (`main.js`, `events.js`, `index.html`):** Upgraded the Mysterious Peddler so both Rift options award **1 unowned Elemental Mastery Relic**—players choose *how* to pay (**1. The Smuggler's Vault** for `550 × board_index` Rubies cleanly, or **2. The Blood Pact** for `0` Rubies at the cost of `1 HP / 0 MP`, `-100` Limit, and `[Void Hex]` for 2 fights), sealing the Rift once one bargain is taken.
- **Barnaby's 1 Featured Luxury Relic & Scarce Relic Pool (`shop.js`, `loot.js`):** Restricted Barnaby's Relics tab to **1 random unowned Mastery Relic per shop stop** at luxury prices (**`1,200` Uncommon / `2,000` Rare / `3,200` Epic / `5,000` Legendary Rubies**) and removed free random Relic drops from normal battles, chests, mimics, and bosses—making a double-Relic board possible only if you hit the Peddler *and* bring a huge Ruby war chest to Barnaby.
- **Activated All 32 OP Mastery Relic Hooks in Combat (`combat.js`):** Wired offensive `+12%–22%` elemental damage stats and combat passives across `REL_01`–`REL_32` (including `Phoenix Ember Heart` cheat-death + Burn, `Arc-Storm Conduit` Nat 20 chain-lightning AoE, `Seraphic Dawn Chalice` 50% overheal-to-shield, `Eclipse Reaver Orb` Dark lifesteal, `Umbral Shroud Cowl` emergency shield, `Grounded Copper Torc` Paralyze skip immunity, and `Terraguard Bulwark` / `Sanctified Vow Bead` start-of-battle shields & regen).
- **Playthrough-Gated World Tiers & `T13` Run 2+ Board 5 Drop Pool (`main.js`, `shop.js`, `loot.js`, `events.js`):** Locked each board's higher equipment tiers behind campaign clears (`0` clears = base tier per board with `T13` locked in the Blacksmith's forge; `1+` clears = mid tiers + **`T13` Sovereign Weapons & Divine Armor** enter the **Board 5 drop pool**; `3+` clears = full tiers across all boards) and curated Barnaby's shop to 2–3 rotating unowned weapons + 6 unowned armor pieces per visit.
- **`t00`–`t13` Weapon Sprite Integration & 1-Tap Equip (`main.js`, `combat.js`, `loot.js`, `shop.js`, `style.css`):** Added full `T00` starter weapon metadata (*Practice Timber Shortsword*, *Forager's Bough Shortbow*, *Oak-Band Timber Mallet*, *Bound Driftwood Scythe*), wired `assets/weapons/wpn_<hero>_t00..t13.png` into the Armory's **Current Weapon** banner, left-rail **Weapon** slot, **Collection Vault** cards, and **Shop** list, and added 1-tap equipping on both Loot Spoils popups and unlocked Collection Vault cards.
- **Version Bump (`index.html`, `main.js`, `style.css`):** Incremented cache-busters, Credits version, and app version to `7.0.94` (`?v=7.0.94`).

## v7.0.93 — Fixed `assets/armory/` Silhouette Path & Cache-Busted Uniform Elemental Title Buttons (`combat.js`, `style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 18, 2026 (`?v=7.0.93`)
- **Fixed Armory Silhouette Folder Path (`combat.js`):** Updated the Astral Armory background lookup to prioritize `assets/armory/<hero>_armory_bg.png` (matching the repository folder layout) with a multi-path fallback chain (`assets/heroes/armory/`, `.PNG`, `.jpg`) before falling back to the character sheet.
- **Uniform Elemental Title Buttons & Cache-Busters (`style.css`):** Added `?v=7.0.93` query cache-busters to all five `assets/ui/btn_*.png` URLs so mobile browsers immediately load the newly uploaded button art, and locked `.title-menu-stack .title-btn` to a uniform `158px × 44px` footprint matching the cropped button aspect ratio.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters, Credits version, and app version to `7.0.93` (`?v=7.0.93`).

## v7.0.92 — Expanded Game Settings (`MENU`): Music/SFX Sliders, 4-Tier Gated Difficulty, `1x/2x/3x` Speed & Once-Per-Run Cut-Ins (`index.html`, `style.css`, `main.js`, `board.js`, `combat.js`, `loot.js`, `events.js`, `assets/data/difficulty_modifiers.csv`, `CHANGELOG_v7.0.md`)
**Published:** December 18, 2026 (`?v=7.0.92`)
- **Separate Music & Sound FX Sliders (`index.html`, `main.js`, `board.js`, `combat.js`, `events.js`):** Split audio controls into independent **Music & Cut-Ins** (`0–100%`) and **Sound FX** (`0–100%`) sliders alongside the Master Mute toggle, scaling Web Audio UI taps, 3D dice shakes/bounces, `d20` roll ticks, and combat attack/spell SFX independently from BGM and `.mp4` videos.
- **4-Tier Gated Difficulty System (`assets/data/difficulty_modifiers.csv`, `main.js`, `combat.js`, `board.js`, `loot.js`, `events.js`):** Integrated **Story (Easy)**, **Standard (Normal)**, **Veteran (Hard)** (unlocks at `1` campaign clear), and **Ascendant (Nightmare)** (unlocks at `3` campaign clears) with full stat/XP/Ruby multipliers and special rules (Story `+25%` Safe Tile healing; Veteran `+1` mob per group, `+15%` Boss Crit, & `+20%` negative Hazard severity; Ascendant `15%` Elemental Affinity Shield & Boss Phase 2 at `65%` HP). Added a `🏆 +1 Clear` button to the Debug Menu for instant testing.
- **`1x / 2x / 3x` Combat Speed (`index.html`, `main.js`, `combat.js`):** Upgraded both the `MENU` default speed selector and the in-battle speed button to cycle `1x → 2x → 3x` and persist across battles.
- **Once-Per-Playthrough Cut-In Toggle (`main.js`, `board.js`, `combat.js`):** Added a **Once-Per-Run Cut-Ins** toggle (`saveData.cutinOncePerRun`, enabled by default) that plays each tile, boss, Mimic, Peddler, shop, and hero/tier Limit Break cut-in once per playthrough and auto-skips repeats, resetting `seenCutins` cleanly whenever a New Game or New Game+ loop begins.
- **Board Settings Shortcut & Version Bump (`index.html`, `main.js`):** Added a `⚙️` Settings button to the Board HUD side controls and incremented all cache-busters, Credits version, and app version to `7.0.92` (`?v=7.0.92`).

## v7.0.91 — Fixed Debug Force Event Button & Added Standalone Enemy Stat Editor (`main.js`, `enemy_editor.html`, `index.html`, `CHANGELOG_v7.0.md`)
**Published:** December 18, 2026 (`?v=7.0.91`)
- **Fixed Debug `Draw Event` Button (`main.js`):** Fixed `#dbg-event` calling the non-existent `EventSystem.triggerRandomEvent()` method so it now calls `EventSystem.trigger({ boardIndex })` directly.
- **Standalone Enemy Stat Editor (`enemy_editor.html`):** Added an off-game HTML tool (`enemy_editor.html`) that auto-loads `assets/data/enemies.csv` (with local file-upload fallback), filters by Board 1–5 or Bosses, previews live Lv.1–25 scaled combat stats, provides `-10% / +10% / +25%` quick-scale buttons, and exports a ready-to-upload `enemies.csv`.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters, Credits version, and app version to `7.0.91` (`?v=7.0.91`).

## v7.0.90 — Updated Credits Modal (`index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 18, 2026 (`?v=7.0.90`)
- **Credits Modal (`index.html`):** Updated the Credits text to **A Bad Habbott Production**, **Creator: Jerry Abbott**, **Version: v7.0.90**, and a blank **Special Thanks:** line ready for playtester names.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.90` (`?v=7.0.90`).

## v7.0.89 — Moved `SAVE / LOAD` Button Below `NEW GAME` on Title Screen (`index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 18, 2026 (`?v=7.0.89`)
- **Title Screen Button Order (`index.html`):** Swapped `#btn-save-load` below `#btn-new-game` so the primary play actions sit together at the top (`CONTINUE` → `NEW GAME` → `SAVE / LOAD` → `MENU` → `CREDITS`).
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.89` (`?v=7.0.89`).

## v7.0.88 — Custom Art `SAVE / LOAD` Title Button Between `CONTINUE` and `NEW GAME` (`index.html`, `style.css`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 18, 2026 (`?v=7.0.88`)
- **Custom Art `SAVE / LOAD` Button (`index.html`, `style.css`):** Wired `#btn-save-load` directly to `assets/ui/btn_save_load.png` (matching `btn_continue.png`, `btn_new_game.png`, `btn_menu.png`, and `btn_credits.png`) and positioned it between **`CONTINUE`** and **`NEW GAME`** with staggered `titleBtnFloat` animation.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.88` (`?v=7.0.88`).

## v7.0.87 — Dedicated Settings Menu, Fantasy Save/Load Button, Button Text Fix & Armory Silhouette Filename Fix (`index.html`, `main.js`, `style.css`, `combat.js`, `CHANGELOG_v7.0.md`)
**Published:** December 18, 2026 (`?v=7.0.87`)
- **Dedicated `MENU` / Settings Modal (`index.html`, `main.js`):** Separated `MENU` into its own **Game Settings** modal with an Audio Mute toggle, Master Volume slider (`0–100%`), and Cloud Auto-Sync status.
- **Fantasy `SAVE / LOAD` Title Button (`index.html`, `style.css`, `main.js`):** Added a styled gold-bordered **`SAVE / LOAD`** button above `CONTINUE` on the Title Screen that opens the `SAVE / LOAD DATA` modal (Supabase Cloud Account + Base64 export/import).
- **Fixed `SIGN UP` Button Text Overflow (`index.html`):** Renamed the clipped two-line `CREATE ACCOUNT` button to `SIGN UP` with clean padding and `min-height: 38px`.
- **Armory Silhouette Filename Fix (`combat.js`):** Updated `armoryBgSrc` from `_armor_bg.png` to `_armory_bg.png` (`mal_armory_bg.png`, etc.).
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.87` (`?v=7.0.87`).

## v7.0.86 — Astral Armory 6+6 Watercolor Layout, Weapon Banner & Collection Vault (`combat.js`, `style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 18, 2026 (`?v=7.0.86`)
- **6+6 Astral Armory Layout (`combat.js`, `style.css`):** Replaced the body-diagram Armory tab with a full-bleed watercolor silhouette stage (`assets/heroes/armory/<hero>_armor_bg.png`), a featured **Current Weapon** banner at the top, and two symmetric 6-slot rails (`Weapon, Head, Chest, Gloves, Legs, Feet` on the left; `Cloak, Neck, Ring 1, Ring 2, Relic 1, Relic 2` on the right).
- **Party-Wide Relic Slots (`combat.js`):** Wired `Relic 1` and `Relic 2` directly to `saveData.equippedRelics[0]` and `[1]` with tap-to-inspect stats.
- **Persistent Astral Armory Collection Vault (`combat.js`, `style.css`):** Added a `VIEW COLLECTION ↓` button and scrollable vault grid showing unlocked weapons, armor, and relics colored by rarity while unearned items appear grayed out with `🔒 ???`.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.86` (`?v=7.0.86`).

## v7.0.85 — 4-Tab Watercolor Character Sheet (`Profile`, `Armory`, `Abilities`, `Synergies`) (`combat.js`, `style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 18, 2026 (`?v=7.0.85`)
- **4-Tab Character Sheet (`combat.js`, `style.css`):** Split the Character Sheet into four dedicated tabs (`📜 Profile`, `🛡️ Armory`, `✨ Abilities`, `⚡ Synergies`) beneath a sticky hero switcher bar.
- **Full-Bleed Watercolor Profile & Custom Blurbs (`combat.js`):** Wired `assets/heroes/character_sheets/<hero>_character_sheet.png` into the vertical-scrolling **Profile** tab with your custom hero blurbs for Mal, Gen, Beefstew, and Lambchop, followed by vitals/Limit gauges and current stat values.
- **Dedicated `Abilities` & `Synergies` Tabs (`combat.js`):** Moved equipped weapon + both basic attacks, the full spellbook, and Limit Break tiers into **Abilities**, and moved elemental affinity + Primer/Detonator combos into **Synergies**.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.85` (`?v=7.0.85`).

## v7.0.84 — Supabase Cloud Accounts & Automatic Save Sync (`cloud_save.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.84`)
- **Cloud Accounts & Auto-Sync (`cloud_save.js`, `index.html`):** Added Supabase email/password authentication (`LOG IN`, `CREATE ACCOUNT`, `SIGN OUT`, and manual `☁️ SYNC NOW`) inside the Title Screen's Save/Load modal, powered by the Supabase JS SDK via CDN.
- **Automatic Save Hook (`main.js`):** Hooked `writeLocalSave()` to automatically debounce-sync `saveData` to the player's cloud `saves` row whenever signed in, while keeping `localStorage` and Base64 export/import intact as offline backups.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.84` (`?v=7.0.84`).

## v7.0.83 — Prioritized `assets/enemies/enemy_mimic.png` for Mimic Sprite (`combat.js`, `main.js`, `index.html`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.83`)
- **Mimic Sprite Priority (`combat.js`):** Moved `assets/enemies/enemy_mimic.png` to the top of `buildEnemySpriteCandidates()` for `MIMIC` / `MIMIC_CHEST` encounters so your dedicated enemy sprite loads first before any NPC or event fallbacks.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.83` (`?v=7.0.83`).

## v7.0.82 — Restored Full 21-Arena Mapped `arena_placements.js` + Strict 1:1 Mapper Parity & Auto-Backup (`arena_placements.js`, `combat.js`, `arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.82`)
- **Restored Complete 21-Arena Placements (`arena_placements.js`, `combat.js`):** Restored your full mapped `arena_placements.js` (including all 21 arenas, `arena_b3_boss`, `arena_b5_boss_p2`, dedicated `elite` coordinates/scales, and all `1`/`2`/`3`-mob & hero placements) and synced `EMBEDDED_ARENA_PLACEMENTS` in `combat.js` so stale Dec 15 coordinates can never return.
- **Removed Mob Override Heuristics & Aligned Exact `68/96` Base Sizing (`combat.js`):** Removed the `isOneUntouchedOrBossCarryover` and `isTwoUntouchedDefault` overrides so `1`, `2`, `3`, `elite`, and `boss` encounters strictly use their mapped slots, and matched `1:1` vs. `9:16` hero sizing directly to `arena_mapper.html`'s `68px` (`1:1`) / `96px` (`9:16`) base pixel formula.
- **Auto-Load, Browser Backup & Direct `.js` Download in Mapper (`arena_mapper.html`):** Updated `arena_mapper.html` to pre-load `arena_placements.js` automatically on startup, back up saved arenas to `localStorage`, and provide a one-tap `💾 .js` file download button.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.82` (`?v=7.0.82`).

## v7.0.81 — Unclamped Per-Arena Placement Coordinates (`combat.js`, `main.js`, `index.html`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.81`)
- **Pure `arena_placements.js` Coordinates (`combat.js`):** Removed the `0.94` `y`-clamp and extra bottom offset on `beefstew` so all four heroes follow your `arena_placements.js` `x`, `y`, and `scale` values directly—preserving arenas where Beefstew and Mal are swapped or positioned anywhere on the stage.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.81` (`?v=7.0.81`).

## v7.0.80 — Full Numeric Combat Logging & Beefstew Foot-Line Clearance (`combat.js`, `main.js`, `index.html`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.80`)
- **Detailed Numeric Battle Log (`combat.js`):** Expanded combat log entries for both enemies and heroes to record exact damage dealt, shield absorption, self-heals (`+HP`), buffs/statuses applied, MP/LB changes, and `KO` callouts when a hero or foe drops to 0 HP.
- **Beefstew Action-Button Clearance & Single Load Binding (`combat.js`):** Adjusted `normalizeHeroSpriteBox()` and Beefstew's lower `y` clamp (`0.94`) so Beefstew stays clear of the `⚡ ACTION` button without re-attaching duplicate `load` listeners.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.80` (`?v=7.0.80`).

## v7.0.79 — Automatic 1:1 vs 9:16 Hero Sprite Proportion & Foot-Line Normalization + Resilient t00 Stance Fallbacks (`combat.js`, `main.js`, `index.html`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.79`)
- **1:1 vs 9:16 Hero Sprite Normalization (`combat.js`):** Added `normalizeHeroSpriteBox()` on `.combat-hero-sprite` load so tightly-cropped `1:1` sprites (such as Mal and Beefstew's `t00` weapons) automatically scale (`0.63x`) and lift their foot line (`+21%` bottom offset) to match the `9:16` `t01` mapper proportions without overlapping the `ACTION` button, while keeping `9:16` sprites and Gen's `1:1` base (`68px`) exact.
- **Resilient Full-Body Sprite Fallbacks (`main.js`):** Updated `getHeroStanceFallbackPaths()` to check `<hero>_t<tier>_<stance>.png`, `<hero>_<tier>_<stance>.png`, `t00`, and `t01` full-body sprites before ever falling back to square hero portraits.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.79` (`?v=7.0.79`).

## v7.0.78 — Consolidated Debug Menu Modal & Single Release Toggle (`index.html`, `main.js`, `combat.js`, `style.css`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.78`)
- **Consolidated Debug Menu (`index.html`, `main.js`, `combat.js`, `style.css`):** Replaced the board's Force Battle (`⚔️`) and Boss (`👑`) buttons and combat's `⚡LB` button with a single `🛠️` Debug button that opens a clean `#modal-debug` menu containing Force Battle, Force Elite, Jump to Boss, Force Mimic, Draw Event, Limit 300, Full HP/MP, +1,000 Rubies, +1 Level, Max Lv.25, Foes 1 HP, and Instant Win.
- **One-Line Release Toggle (`main.js`):** Added `window.ENABLE_DEBUG_MENU = true;` at the top of `main.js` so setting it to `false` hides all debug buttons cleanly when publishing.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.78` (`?v=7.0.78`).

## v7.0.77 — Opaque Boss Arena Background Fallback & Debug Buttons (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.77`)
- **Opaque Arena Background Fallback (`combat.js`):** Added an explicit `#090d16` background color and image fallback chain (`arena_b<board>_boss.png` → `arena_b<board>_01.png` → radial gradient) so `#stage` (the board map) never bleeds through behind a boss or combat fight when an arena image is missing or loading.
- **Jump-to-Boss Debug Button (`index.html`, `main.js`):** Added a `👑` button in `.board-side-controls` to jump immediately to Tile 100 and start the current board's Boss encounter.
- **Instant Limit 300 Debug Button (`combat.js`):** Added an `⚡LB` button in the combat top bar to fill all living heroes' Limit Gauges to `300` instantly for testing Limit Break animations.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.77` (`?v=7.0.77`).

## v7.0.76 — Direct Support for `<hero>_lb_t<tier>.mp4` Limit Break Filenames (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.76`)
- **Limit Break Filename Priority (`combat.js`):** Added `assets/videos/<hero>_lb_t<tier>.mp4` (such as `mal_lb_t1.mp4`, `mal_lb_t2.mp4`, `mal_lb_t3.mp4`) and `<hero>_lb_t0<tier>.mp4` at the front of `playLimitBreakCutin()`'s video lookup list.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.76` (`?v=7.0.76`).

## v7.0.75 — t00 Starting Weapons, Equipped-Only Weapon Sprite Tier & Expanded Limit Break Cut-In Paths (`main.js`, `combat.js`, `index.html`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.75`)
- **t00 Starting Weapons & Equipped-Only Weapon Tier (`main.js`):** Set all four heroes to start a new game with `t00` weapons (`WPN_MAL_T00`, `WPN_GEN_T00`, `WPN_BEEFSTEW_T00`, `WPN_LAMBCHOP_T00`) and restricted weapon tier sprite changes strictly to `hero.weaponId` (equipped weapons only, never unequipped bag items).
- **Expanded Limit Break Video Paths (`combat.js`):** Added additional `assets/videos/lb_<hero>...mp4` filename candidates in `playLimitBreakCutin()` for tier-specific and hero-wide Limit Break cut-in videos.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.75` (`?v=7.0.75`).

## v7.0.74 — Cast Stance Fix, Hero/Enemy Flashes, Attack/Spell VFX, Hero SFX & Limit Break Cut-Ins (`combat.js`, `style.css`, `main.js`, `index.html`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.74`)
- **Cast Stance & Fallback Chain (`combat.js`, `main.js`):** Normalized `cast` stance sprites (`<hero>_t<tier>_cast.png`, `t01_cast.png`, `t00_cast.png`) and triggered an immediate re-render when casting spells so `cast` sprites display cleanly before returning to `idle`.
- **Hero/Enemy Flashes & Attack/Spell VFX (`combat.js`, `style.css`):** Added acting hero flashes, hit flashes on damaged enemies, and target VFX overlays (`slash`, `slice`, `whoosh`, `thud`, and spell bursts).
- **Per-Hero Attack & Spell SFX (`combat.js`):** Added Web Audio sound effects respecting `saveData.audioMuted`—slashing for Mal, slicing for Lambchop, whooshing for Gen, a loud thud for Beefstew, plus spell and hit-confirm cues.
- **Limit Break Cut-In Hookup (`combat.js`):** Wired `heroLimitBreak()` through `playLimitBreakCutin()` (checking `assets/videos/lb_<hero>_t0<tier>.mp4` / `lb_<hero>.mp4` with styled card/skip fallback) before applying Limit Break damage, effects, and turn advancement.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.74` (`?v=7.0.74`).

## v7.0.73 — Independent Elite & 1/2/3-Mob Sizing and Coordinates (`arena_mapper.html`, `combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.73`)
- **Decoupled Elite Slot & Scale (`arena_mapper.html`, `combat.js`):** Added a dedicated `elite: { x, y, scale }` entry and pill in `arena_mapper.html` and read `customPlace.elite` in `combat.js` so sizing or positioning the Elite mob never changes `1 Mob`, `2 Mobs`, or `3 Mobs`.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.73` (`?v=7.0.73`).

## v7.0.72 — Exact 1:1 Visual & Pixel Parity Between Arena Mapper and Live Combat (`combat.js`, `style.css`, `arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.72`)
- **Identical Hero & Enemy Base Pixel Formulas (`combat.js`):** Matched `CombatEngine` directly to `arena_mapper.html`'s exact `BASE_HERO_PX` (`lambchop: 96`, `mal: 96`, `gen: 68`, `beefstew: 96`) and count-aware `BASE_ENEMY_PX` (`1: 80`, `2: 60`, `3: 54`, `elite: 78`, `boss: 106` with `height: px; width: auto`), fixing Gen rendering 56% larger (`106px` vs `68px`) and 2–3 mob groups rendering 2x larger (`120px` vs `60px`/`54px`).
- **Removed `y <= 0.85` Vertical Clamp (`combat.js`):** Restored `arena_mapper.html`'s full coordinate range (`x: 0..1`, `y: -0.04..1.12`) with Y-depth z-sorting (`z-index: 15..26`) instead of clamping `y` at `0.85`, stopping bottom-row heroes (`Gen` at `0.879`, `Beefstew` at `0.967`) from being shoved upward into `Lambchop` and `Mal`.
- **Smart 3-Mob Fallback for Unmapped 1- & 2-Mob Defaults + Fresh Placement Fetch (`combat.js`):** When an arena's `3 Mobs` layout is custom-mapped while `2 Mobs` or `1 Mob` still holds untouched mapper defaults, `CombatEngine` now uses your mapped 3-mob slots (`[0, 2]` for 2 mobs, `[0]` for 1 mob) and fetches `arena_placements.js` fresh on session start.
- **Matched 9:16 Aspect & Background Fill (`style.css`, `arena_mapper.html`):** Matched `#ui-combat` (`background-size: 100% 100%`) to `#arena-frame` (`object-fit: fill`), removed the `min-height: 760px` distortion in `arena_mapper.html`, and added a faint `⚡ ACTION ZONE` guide at the bottom of the mapper canvas.

## v7.0.71 — Full-Frame Coordinate Parity With Arena Mapper to Prevent Sprite Smushing (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 17, 2026 (`?v=7.0.71`)
- **Full-Frame Coordinate Mapping (`combat.js`):** Anchored custom-placed hero and enemy slots to `#ui-combat` (matching `#arena-frame`'s full portrait coordinate space in `arena_mapper.html`) instead of the shorter `#combat-battlefield-stage` box, preventing vertical compression/smushing between heroes and mobs.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.71` (`?v=7.0.71`).

## v7.0.70 — Unmuted Cut-In Video Playback With Autoplay Fallback (`board.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.70`)
- **Unmuted Cut-In Audio (`board.js`):** Updated `playTileCutin()` so cut-in `.mp4` videos play unmuted whenever `saveData.audioMuted` is false, with an automatic fallback to `muted = true` if a browser blocks unmuted autoplay.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.70` (`?v=7.0.70`).

## v7.0.69 — Force Lowercase Arena IDs in Arena Mapper (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.69`)
- **Lowercase Normalization (`arena_mapper.html`):** Forced `#arena-id-input`, the `IDs…` preset picker, boss ID suggestions, and saved/exported `window.ARENA_PLACEMENTS` keys to always default to lowercase (with `autocapitalize="none"` and live lowercase conversion on input) to match the repository's lowercase naming convention.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.69` (`?v=7.0.69`).

## v7.0.68 — Floating Action & Sub-Menu Window Without Shifting Battle Arena (`combat.js`, `style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.68`)
- **Detached Floating Action Window (`combat.js`, `style.css`):** Moved the expanded action list and sub-menus (`1. Attack`, `2. Spells`, `3. Limit`, `4. Defend`, `5. Items`, `6. Flee`, and ally target picker) into a separate floating window (`#combat-action-window`) above the bottom dock so opening or switching sub-menus never shrinks `#combat-battlefield-stage` or pushes hero/enemy sprites upward.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.68` (`?v=7.0.68`).

## v7.0.67 — Fixed customPlace Scope Crash, Doubled All 4 Hero Sizes & Restored ACTION Menu Tree (`combat.js`, `style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.67`)
- **Fixed `customPlace` Block-Scope Crash (`combat.js`):** Hoisted `const customPlace = getCustomArenaPlacement();` to the top of `renderCombatScene()` and cleared stale promoted stage slots on re-render, eliminating the `ReferenceError` that aborted hero scaling, turn banner updates, and the `⚡ ACTION` command dock.
- **Doubled All 4 Hero Sizes (`combat.js`, `style.css`):** Removed the duplicate `load`-event Gen shrinker and calibrated doubled hero heights (`lambchop: ~110px`, `gen: ~106px` 1:1, `mal: ~146px`, `beefstew: ~179px` at Board 1 scales, plus matching CSS fallbacks) while keeping the `v7.0.64+` enemy sizes unchanged.
- **Restored `⚡ ACTION` & Sub-Menus (`combat.js`, `style.css`):** Wired `.enemy-slot` and `.hero-slot` tap handlers before stage promotion and elevated `#combat-commands` (`z-index: 25`) so `⚡ ACTION` renders reliably at the bottom and expands cleanly into `1. Attack` (Regular / Accuracy), `2. Spells`, `3. Limit`, `4. Defend`, `5. Items`, and `6. Flee`.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.67` (`?v=7.0.67`).

## v7.0.66 — Larger Hero Clearing Scale & Guaranteed ACTION Button Visibility (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.66`)
- **Larger Hero Clearing Scale (`combat.js`):** Increased hero base heights (`lambchop: 112px`, `gen: 120px`, `mal: 136px`, `beefstew: 162px`) with `0.78x` square-sprite compensation so all four heroes scale up clearly alongside the larger mobs.
- **Always-Visible ACTION Button (`combat.js`):** Ensured `#btn-combat-action-direct` (`⚡ ACTION`) appears whenever `#ui-combat` is shown and no sub-menu is open so you can tap it to open combat actions right away.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.66` (`?v=7.0.66`).

## v7.0.65 — Direct Combat ACTION Button Hookup & Version Bump (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.65`)
- **Direct ACTION Button (`combat.js`):** Created and wired `#btn-combat-action-direct` (`⚡ ACTION`) directly inside `ensureCombatUtilityUi()` so it appears reliably at the bottom of `#ui-combat` during active battles and opens the action menu when tapped.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.65` (`?v=7.0.65`).

## v7.0.64 — Larger Hero & Enemy Clearing Scale + Guaranteed Direct ACTION Button (`combat.js`, `style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.64`)
- **Larger Hero & Enemy Clearing Scale (`combat.js`):** Increased hero base heights (`lambchop: 88px`, `gen: 92px`, `mal: 108px`, `beefstew: 132px`) and enemy heights (`120px` base / `168px` max for mobs & elites, `156px` base / `215px` max for bosses) while keeping the 1:1 vs. 9:16 aspect compensation so sprites fill the open clearing properly.
- **Guaranteed Direct ACTION Button (`combat.js`, `style.css`):** Added a guaranteed bottom-centered `⚡ ACTION` button (`#btn-combat-action-direct`) during active battles when at the root menu so you can always open combat actions and test fights.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.64` (`?v=7.0.64`).

## v7.0.63 — Aspect-Ratio Aware Scaling for 1:1 vs 9:16 Hero Sprites (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.63`)
- **1:1 vs 9:16 Aspect Normalization (`combat.js`):** Added automatic aspect-ratio compensation (`0.62x` for 1:1 square sprites like Gen vs. tall 9:16 weapon sprites) so you don't have to re-crop or re-export your 9:16 weapon sprites.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.63` (`?v=7.0.63`).

## v7.0.62 — Always-Present Combat ACTION Button During Active Encounters (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.62`)
- **Always-Present ACTION Button (`combat.js`):** Ensured `#btn-combat-action` (`⚡ ACTION`) renders reliably during active encounters whenever a hero is alive so combat actions can always be opened and tested.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.62` (`?v=7.0.62`).

## v7.0.61 — Guaranteed Combat ACTION Button & Version Bump (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.61`)
- **Guaranteed ACTION Button (`combat.js`):** Normalized default `menuMode` to `"ROOT"` so `#btn-combat-action` (`⚡ ACTION`) always renders whenever `HERO_INPUT` is active.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.61` (`?v=7.0.61`).

## v7.0.60 — Stylized 2-Tab Hero Character Sheet & 9-Slot Armor Body Diagram (`combat.js`, `style.css`, `main.js`, `index.html`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.60`)
- **2-Tab Stylized Character Sheet (`combat.js`, `style.css`):** Added hero switcher pills (`Mal`, `Gen`, `Beefstew`, `Lambchop`), elemental crest themes, HP/MP/3-tier Limit gauges, character lore blurbs, Base + green/red Bonus stat breakdowns across all 8 core attributes, elemental strengths/resistances & Primer/Detonator combos, active status tags, equipped weapon + Regular/Accuracy attack cards, full spellbook (lighting unlocked spells and greying out locked spells), and Limit Break tier cards.
- **9-Slot Armor & Body Diagram Sub-Tab (`combat.js`, `style.css`):** Added an **Armor & Body** sub-tab with a central hero body silhouette framed by all 9 equipment slots (`Head`, `Cloak`, `Neck`, `Hands`, `Chest`, `Ring 1`, `Legs`, `Feet`, `Ring 2`), active 2-piece set bonus display, and tap-to-inspect slot stats.
- **Board Party Button Hook (`main.js`):** Wired `#btn-open-armory` to open the Character Sheet when `ArmoryModal` isn't present.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.60` (`?v=7.0.60`).

## v7.0.59 — Visual-Size Normalization Based on Box Audit & Removed Diagnostic Boxes (`combat.js`, `style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.59`)
- **Visual-Size Normalization (`combat.js`):** Adjusted `refBaseMap` (`lambchop: 34px`, `gen: 28px`, `mal: 52px`, `beefstew: 76px`) and `refMaxMap` (`gen: 54px` max) after box inspection showed Gen's art fills her frame edge-to-edge while other heroes have more margin.
- **Removed Diagnostic Outlines (`style.css`):** Removed the temporary v7.0.58 diagnostic bounding boxes.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.59` (`?v=7.0.59`).

## v7.0.58 — Diagnostic Hero Bounding Boxes for Sprite Comparison (`style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.58`)
- **Diagnostic Hero Boxes (`style.css`):** Added dashed slot outlines and color-coded sprite outlines (`lambchop` cyan, `mal` amber, `gen` pink, `beefstew` green) around each hero's `.hero-slot` and `.combat-hero-sprite` element to inspect whether Gen's sprite art is larger inside its frame.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.58` (`?v=7.0.58`).

## v7.0.57 — Build Bump & Changelog Sync (`index.html`, `main.js`, `CHANGELOG_v7.0.md`, `combat.js`)
**Published:** December 16, 2026 (`?v=7.0.57`)
- **Version & Cache-Buster Bump (`index.html`, `main.js`, `CHANGELOG_v7.0.md`):** Incremented build version to `7.0.57` (`?v=7.0.57`) with hero height calibration (`lambchop: 40px`, `gen: 46px`, `mal: 60px`, `beefstew: 86px`) in `combat.js`.

## v7.0.56 — Calibrated Hero Heights in CombatEngine (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.56`)
- **Calibrated Hero Heights (`combat.js`):** Set `refBaseMap` to `lambchop: 40px`, `gen: 46px`, `mal: 60px`, and `beefstew: 86px` with per-hero `scale` up to `2.50x`.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.56` (`?v=7.0.56`).

## v7.0.55 — Fine-Tuned Hero Height Proportions in CombatEngine (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.55`)
- **Refined Hero Heights (`combat.js`):** Adjusted `refBaseMap` to `lambchop: 38px`, `gen: 44px`, `mal: 58px`, and `beefstew: 84px` with per-hero `scale` up to `2.50x`.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.55` (`?v=7.0.55`).

## v7.0.54 — Clean Arena Banner & Refined Gen Base Height (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.54`)
- **Refined Gen Base Height (`combat.js`):** Adjusted Gen's base height from `52px` to `48px` (`refBaseMap = { lambchop: 40, gen: 48, mal: 64, beefstew: 96 }`) and removed the temporary `[v7.0.53]` banner tag.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.54` (`?v=7.0.54`).

## v7.0.53 — On-Screen Build Tag & Distinct Hero Scale Hierarchy (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.53`)
- **Visible Build Tag (`combat.js`):** Added `[v7.0.53]` to the combat arena banner so you can immediately verify on-screen that the latest `combat.js` build is active.
- **Distinct Hero Scale Hierarchy (`combat.js`):** Set base heights (`lambchop: 40px`, `gen: 52px`, `mal: 64px`, `beefstew: 96px`) with per-hero `scale` up to `2.50x` and caps (`84px` max for Gen) so hero proportions are clearly distinct and balanced.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.53` (`?v=7.0.53`).

## v7.0.52 — Visual Comparison Calibration Against Still Mockup (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.52`)
- **Mockup-Matched Hero Heights (`combat.js`):** Calibrated base hero heights and caps (`lambchop: 44px` / max `96px`, `gen: 62px` / max `92px`, `mal: 66px` / max `104px`, `beefstew: 84px` / max `116px`) against the still mockup so Gen stays compact and proportional to Lambchop, Mal, and Beefstew.
- **Mockup-Matched Enemy & Boss Heights (`combat.js`):** Set enemy/boss sizing (`82` mob, `88` elite, `108` boss; `112px` mob/elite cap, `144px` boss cap) to match the clearing scale in the mockup.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.52` (`?v=7.0.52`).

## v7.0.51 — Balanced Hero Height Calibration & Cap Tuning (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.51`)
- **Balanced Hero Heights (`combat.js`):** Adjusted hero base heights (`lambchop: 46px`, `gen: 58px`, `mal: 62px`, `beefstew: 82px`) and per-hero height caps (`104px..124px`) with `scale` up to `2.50x` so Gen stays compact at `1.0` while scaled heroes remain well-proportioned.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.51` (`?v=7.0.51`).

## v7.0.50 — Reference-Calibrated Hero & Enemy Proportions Matching IMG_4170.jpg (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.50`)
- **Reference-Calibrated Hero Proportions (`combat.js`):** Tuned base hero heights (`lambchop: 50px`, `gen: 68px`, `mal: 72px`, `beefstew: 96px`) with per-hero `scale` up to `2.50x` and per-hero height caps so hero proportions match the `IMG_4170.jpg` reference without Gen appearing oversized.
- **Calibrated Enemy & Boss Proportions (`combat.js`):** Tuned enemy and boss heights (`156px` max boss cap, `118px` max mob/elite cap) for balanced clearing presence.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.50` (`?v=7.0.50`).

## v7.0.49 — Aspect-Preserving Height-Driven Hero Scaling Matching Arena Mapper (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.49`)
- **Aspect-Preserving Hero Scaling (`combat.js`):** Switched custom hero sprite sizing to `height: ${px}px !important` and `width: auto !important` (`max-height: 132px`, `max-width: 145px`) to match `arena_mapper.html`'s height-driven aspect ratio so heroes scale naturally without square-box distortion.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.49` (`?v=7.0.49`).

## v7.0.48 — Enforced Mapper-Scaled Hero & Enemy Dimensions in CombatEngine (`combat.js`, `arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.48`)
- **Enforced Mapper Dimensions (`combat.js`):** Applied `!important` width and height from `arena_mapper.html` proportions and per-slot `scale` on `.combat-hero-sprite` and `.enemy-sprite` so stylesheet defaults never override custom hero or enemy sizes.
- **Clearer Save Feedback (`arena_mapper.html`):** Confirmed coordinate + scale saving in the mapper status readout when **Save Arena** is clicked.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.48` (`?v=7.0.48`).

## v7.0.47 — Consistent Full-Size Mobs Across 1, 2, or 3 Enemies (`combat.js`, `style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.47`)
- **Unshrunk Mob Sizing (`combat.js`, `style.css`):** Kept regular mob base sizing at the large `80px` (`mapperEnemyBase = 80`) across 1, 2, and 3 enemy encounters instead of shrinking 2- or 3-enemy groups down.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.47` (`?v=7.0.47`).

## v7.0.46 — Mapper-Matched Enemy & Boss Scaling up to 2.50x in CombatEngine (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.46`)
- **Mapper-Matched Enemy & Boss Sizing (`combat.js`):** Calibrated custom enemy and boss sprite sizing from `arena_mapper.html` proportions (`106` boss, `78` elite, `80/60/54` for `1/2/3` mobs) with scale support up to `2.50x` and bounded sprite caps (`168px` max for bosses, `126px` max for mobs/elites) so maxed boss placements stand out prominently without overflowing the arena.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.46` (`?v=7.0.46`).

## v7.0.45 — Mapper-Matched Hero Sizing & Version-Aware Continue State Reset (`combat.js`, `main.js`, `index.html`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.45`)
- **Mapper-Matched Hero Sizing (`combat.js`):** Calibrated custom hero sprite sizing from `arena_mapper.html` base proportions (`gen: 68`, `lambchop/mal/beefstew: 96`) with per-hero `scale` up to `2.50x` and a `112px` sprite cap so enlarged heroes scale proportionally larger than Gen.
- **Version-Aware Save Reset (`main.js`):** Clears stale saves from a previous `?v=` version tag on load so `CONTINUE` starts disabled until a new game is started on that version.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.45` (`?v=7.0.45`).

## v7.0.44 — Restored 2.50x Hero Scale Cap in CombatEngine (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.44`)
- **2.50x Hero Scale Cap (`combat.js`):** Restored custom hero placement scaling cap to `2.50x` while keeping sprite sizing bounded to prevent oversized layout overflow.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.44` (`?v=7.0.44`).

## v7.0.43 — Audited Archive Containment, Scale Caps & Action Dock Isolation (`combat.js`, `style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.43`)
- **Stage Containment (`combat.js`, `style.css`):** Scoped custom-placed hero and enemy slots to `#combat-battlefield-stage` (`overflow: hidden; min-height: 0`) rather than appending directly to `#ui-combat`, keeping `#combat-commands` isolated and visible at the bottom.
- **Safe Scale Caps (`combat.js`):** Capped custom enemy scale at `1.35x` and hero scale at `1.85x` on bounded sprite elements so no foe or hero sprite renders oversized.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.43` (`?v=7.0.43`).

## v7.0.42 — Bounded Sprite Sizing & Embedded Placement Fallback in CombatEngine (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.42`)
- **Bounded Sprite Sizing (`combat.js`):** Applied explicit pixel sizing with a safe cap directly to `.enemy-sprite` and `.combat-hero-sprite` and positioned custom-placed slots inside `#ui-combat` so enemy sprites never blow up oversized.
- **Embedded Placement Fallback (`combat.js`):** Embedded fallback placement coordinates inside `combat.js` when `window.ARENA_PLACEMENTS` isn't yet available while preferring `window.ARENA_PLACEMENTS` whenever loaded.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.42` (`?v=7.0.42`).

## v7.0.41 — Full-Stage Coordinate Space for Arena Placements & Forced Action Dock Visibility (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 16, 2026 (`?v=7.0.41`)
- **Full-Stage Coordinate Mapping (`combat.js`):** Anchored custom-placed hero and enemy slots to `#combat-battlefield-stage` instead of the half-width sub-grid so `x` and `y` (`0..1`) match `#arena-frame` in `arena_mapper.html` 1-to-1.
- **Forced Action Dock Visibility (`combat.js`):** Explicitly cleared any hidden/visibility override on `#combat-commands` when rendering a hero's action menu.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.41` (`?v=7.0.41`).

## v7.0.40 — Fallback Arena Placements Loader & globalThis Lookup in CombatEngine (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.40`)
- **Resilient Placement Loading (`combat.js`):** Checked `globalThis.ARENA_PLACEMENTS` alongside `window.ARENA_PLACEMENTS` and added an automatic `arena_placements.js` fetch fallback if `window.ARENA_PLACEMENTS` wasn't already available when a battle started, re-rendering the scene immediately once loaded.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.40` (`?v=7.0.40`).

## v7.0.39 — Ensured Combat ACTION Button Always Renders on Hero Turn (`combat.js`, `style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.39`)
- **Combat ACTION Button Visibility (`combat.js`, `style.css`):** Guaranteed `#combat-commands` renders `#btn-combat-action` (`⚡ ACTION`) whenever `HERO_INPUT` is active in `ROOT` menu mode and kept `#combat-commands` anchored at the bottom of the combat flex layout (`flex-shrink: 0; z-index: 15`).
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.39` (`?v=7.0.39`).

## v7.0.38 — Case-Insensitive & Board Fallback Matching in getCustomArenaPlacement (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.38`)
- **Resilient Placement Key Lookup (`combat.js`):** Updated `getCustomArenaPlacement()` to match keys case-insensitively and fall back cleanly to `arena_b<board>_boss` / `arena_b<board>_01` if `arenas.csv` uses a different casing or ID format than `arena_placements.js`.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.38` (`?v=7.0.38`).

## v7.0.37 — Loaded arena_placements.js in index.html Before combat.js (`index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.37`)
- **Loaded Arena Placements Script (`index.html`):** Added `<script src="arena_placements.js?v=7.0.37"></script>` immediately above `combat.js` so `window.ARENA_PLACEMENTS` is loaded before combat renders.
- **Version Bump (`main.js`):** Incremented app version to `7.0.37` (`?v=7.0.37`).

## v7.0.36 — Quick-Jump Scroll, Saved Key Removal & Arena ID Preset Picker (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.36`)
- **Quick Scroll & Key Management (`arena_mapper.html`):** Added **↑ Top**, **↓ Floor**, and **Del Key** controls so you can jump to the top bar or lower platform quickly and delete a saved arena entry without hand-editing braces.
- **Arena ID Picker (`arena_mapper.html`):** Added a quick-pick selector populated from `assets/data/arenas.csv` (and optional background auto-fill when blank) to prevent `arena_id` typos.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.36` (`?v=7.0.36`).

## v7.0.35 — Scrollable Full-Height Arena Canvas in Mapper (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.35`)
- **Scrollable Full-Height Arena Canvas (`arena_mapper.html`):** Made `.stage-wrap` vertically scrollable (`overflow-y: auto; -webkit-overflow-scrolling: touch`) with `.arena-canvas-frame` sizing to the full arena image height (`aspect-ratio` synced to the loaded image's natural dimensions) so you can scroll all the way down to lower arena platforms and drag/place sprites anywhere on the background.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.35` (`?v=7.0.35`).

## v7.0.34 — Forced Hero Sprite Refresh & Fallback Chain in Arena Mapper (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.34`)
- **Forced Hero Sprite Refresh (`arena_mapper.html`):** Rebuilt each hero slot's `<img>` element cleanly with `t01_idle` → `t00_idle` → portrait fallbacks so Lambchop, Mal, Gen, and Beefstew always render as heroes and never stay stuck on an enemy sprite from earlier builds.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.34` (`?v=7.0.34`).

## v7.0.33 — Fixed Hero Sprite Source & Direct Marker Selection in Arena Mapper (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.33`)
- **Restored Hero Sprite Images (`arena_mapper.html`):** Fixed a bug in `renderMarkers` where boss/enemy sprite source swapping was mistakenly applied to hero markers too, keeping each hero's own sprite (`lambchop`, `mal`, `gen`, `beefstew`) intact while swapping enemy/boss sprites only on enemy markers.
- **Direct Marker Selection (`arena_mapper.html`):** Updated marker `pointerdown` selection to highlight the tapped marker and sync the size slider/pills directly without DOM rebuild hiccups.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.33` (`?v=7.0.33`).

## v7.0.32 — Per-Board Boss Sprite Selector in Arena Mapper (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.32`)
- **Per-Board Boss Selector (`arena_mapper.html`):** Added a **BOSS** dropdown bar when **Boss** mode is active so you can swap between all 6 bosses across Boards 1–5 (`boss_b1_100` through `boss_b5_100_p2`) to size and position each boss against its arena background.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.32` (`?v=7.0.32`).

## v7.0.31 — Extended Vertical Drag Range for Bottom-Padded Hero Sprites (`arena_mapper.html`, `combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.31`)
- **Extended Vertical Drag Range (`arena_mapper.html`):** Raised the vertical drag limit from `0.995` to `1.12` (and horizontal `0.0` to `1.0`) so Lambchop, Mal, and Beefstew can be dragged all the way down until their visible feet stand right above the bottom arena line even when their PNG files include transparent bottom margin.
- **Matching Combat Placement Bounds (`combat.js`):** Expanded custom placement coordinate bounds (`x` up to `1.02`, `y` up to `1.14`) so coordinates placed near or past the bottom edge render consistently in battle.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.31` (`?v=7.0.31`).

## v7.0.30 — 3-Enemy Fallback Layout & 2.5x Hero Scale Cap in Combat (`combat.js`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.30`)
- **3-Enemy Placement Fallback (`combat.js`):** When an arena defines `"3"` enemy coordinates but omits `"1"` or `"2"`, `CombatEngine` now falls back to `"3"` (picking the middle slot for 1 foe and the first two slots for 2 foes) while also supporting dedicated boss overrides if defined.
- **2.5x Hero Scale Support (`combat.js`):** Raised the hero scale clamp cap from `2.0` to `2.5` so `2.50x` hero sizing from `arena_mapper.html` renders at full scale in battle.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.30` (`?v=7.0.30`).

## v7.0.29 — In-Place Marker Selection Without Snap on Tap (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.29`)
- **Fixed Tap Snap in Arena Mapper (`arena_mapper.html`):** Updated marker selection and drag handling to update `.selected` classes and styles in place instead of wiping and rebuilding `markersLayer.innerHTML` during `pointerdown`, and added a 3px drag threshold so tapping an entity never shifts or snaps it upward.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.29` (`?v=7.0.29`).

## v7.0.28 — Explicit Save Arena Button & Draft-Only Typing in Arena Mapper (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.28`)
- **Explicit Save Arena Commit (`arena_mapper.html`):** Added a **Save Arena** button so dragging sprites, changing sizes, or typing an arena ID stays in a draft preview until you explicitly save it into `window.ARENA_PLACEMENTS`, stopping partial keystrokes (like `arena_b1_0`) from polluting the exported JS.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.28` (`?v=7.0.28`).

## v7.0.27 — Gen-Matched Starting Hero Sizes, Snug Sprite Fit & Lower Drag Limit in Arena Mapper (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.27`)
- **Gen-Matched Starting Hero Sizes (`arena_mapper.html`):** Calibrated `BASE_HERO_PX` (`lambchop: 96`, `mal: 96`, `beefstew: 96`, `gen: 68`) so all four heroes visually match Gen's starting size at `1.00x`.
- **Snug Sprite Fit & Glow Selection (`arena_mapper.html`):** Switched sprite sizing to `height:${px}px;width:auto` and used a contour drop-shadow selection highlight instead of a wide square outline so empty margin around sprites is minimized.
- **Lower Arena Drag Limit (`arena_mapper.html`):** Raised the vertical drag ceiling from `0.95` to `0.995` so heroes can be positioned standing right above the bottom edge of the arena frame.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.27` (`?v=7.0.27`).

## v7.0.26 — Editable Larger JS Export Box in Arena Mapper (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.26`)
- **Editable & Larger JS Box (`arena_mapper.html`):** Made `#out-js` directly editable in place with live placement sync and expanded its height (`58px` → `118px`) so multi-arena JS snippets are easier to inspect, clean up, and copy.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.26` (`?v=7.0.26`).

## v7.0.25 — Scrollable Full-Height Inspect Modals & Hero Sprite Tap Fix (`combat.js`, `style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.25`)
- **Overlay Inspect Modals Without Shifting Arena Entities (`combat.js`, `style.css`):** Mounted `#combat-inspect-modal` (Character Sheet & Bestiary) and `#combat-log-modal` on `#game-shell` outside `#ui-combat`'s flex flow and excluded `.modal-backdrop` from `#ui-combat > *`, so opening inspect sheets never pushes arena sprites upward.
- **Expanded Scrollable Sheet Container (`style.css`):** Sized `.combat-inspect-card` to `84dvh` (`94%` width, max `480px`) with a scrollable `#combat-inspect-body` so stats, matchups, abilities, and future beast lore never clip off the bottom of the screen.
- **Hero Arena Sprite Tap Fix (`combat.js`, `style.css`):** Elevated `#combat-party` and `.hero-slot.open-unit` stacking/pointer priority and added delegated click handling so tapping any hero sprite on the arena opens their Character Sheet just like tapping their side portrait.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.25` (`?v=7.0.25`).

## v7.0.24 — Equal Starting Hero Sizes & Higher Max Scale in Arena Mapper (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.24`)
- **Equal Starting Hero Sizes (`arena_mapper.html`):** Set `BASE_HERO_PX` for `lambchop`, `mal`, `gen`, and `beefstew` to `68px` so all four heroes start at the same base size before individual scaling.
- **Expanded Size Range (`arena_mapper.html`):** Raised the size slider and scale clamp cap from `1.80x` to `2.50x` so `lambchop` (and any other hero) can be enlarged further when needed.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.24` (`?v=7.0.24`).

## v7.0.23 — Verified Label-Free Arena Mapper Sprites (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.23`)
- **Label-Free Canvas Sprites (`arena_mapper.html`):** Confirmed all `.coord-tag` text labels and coordinate pills under hero and enemy markers remain removed on the arena canvas.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.23` (`?v=7.0.23`).

## v7.0.22 — Removed Sprite Labels & Coordinates in Arena Mapper (`arena_mapper.html`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.22`)
- **Clean Sprite Markers (`arena_mapper.html`):** Removed the label and coordinate pills beneath each hero and enemy sprite on the arena canvas while keeping the live status readout and exported JS output below.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.22` (`?v=7.0.22`).

## v7.0.21 — Centered Title Menu Stack Above Heroes (`style.css`, `index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.21`)
- **Centered Title Buttons (`style.css`):** Moved `.title-menu-stack` up into the open mid-screen landscape (`margin: auto 0 24dvh`) so the menu buttons sit cleanly in the open scenery without covering the heroes below.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.21` (`?v=7.0.21`).

## v7.0.20 — Resilient Intro Cutscene Buffering & Playback Guard (`main.js`, `index.html`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.20`)
- **Resilient Intro Playback (`main.js`):** Added `canplay`/`playing` playback hooks and a 7-second load timeout so a 65 MB intro cutscene has time to buffer on mobile before falling back to Board 1, preventing premature black flashes.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.20` (`?v=7.0.20`).

## v7.0.19 — New Game Intro Cutscene Playback (`index.html`, `main.js`, `CHANGELOG_v7.0.md`)
**Published:** December 15, 2026 (`?v=7.0.19`)
- **New Game Intro Cutscene (`main.js`):** Wired tapping **NEW GAME** to play `assets/videos/intro_cutscene.mp4` in the cutscene overlay (with tap-to-skip and fallback to Board 1) before transitioning to the board.
- **Version Bump (`index.html`, `main.js`):** Incremented cache-busters and app version to `7.0.19` (`?v=7.0.19`).

## v7.0.18 — Removed Overhead Status Bars from Arena Mapper Sprites (`arena_mapper.html`, `index.html`, `main.js`, `combat.js`)
**Published:** December 15, 2026 (`?v=7.0.18`)
- **Clean Sprites in Arena Mapper (`arena_mapper.html`):** Removed the mini overhead HP/MP/Limit status bars from hero and enemy markers since status bars now live in the top side columns during combat.

## v7.0.17 — Snug Encasing Blocks Around Side Status Bars (`style.css`, `index.html`, `main.js`, `combat.js`, `arena_mapper.html`)
**Published:** December 15, 2026 (`?v=7.0.17`)
- **Trimmed Status Row Blocks (`style.css`):** Changed `.hero-side-row` and `.enemy-side-row` to `width: fit-content` (`align-items: flex-start` on `.combat-hero-bars-col`) so each encasing block hugs only its portrait and status bars without stretching across the column.

## v7.0.16 — 50% Shorter Status Bars & +25% Side Portraits (`style.css`, `index.html`, `main.js`, `combat.js`, `arena_mapper.html`)
**Published:** December 15, 2026 (`?v=7.0.16`)
- **Shorter Side Status Bars (`style.css`):** Halved the width (`50%`, up to `72px`) of hero HP/MP/Limit bars and enemy HP bars in the side status strip so they stay compact and clean.
- **25% Larger Side Portraits (`style.css`):** Enlarged hero and enemy side-column portraits by `25%` (`24px` → `30px`) for clearer visual identification in battle.

## v7.0.15 — Side-Column Portrait Bars & 1px Sprite Outline in Arena Mapper (`combat.js`, `style.css`, `index.html`, `arena_mapper.html`, `main.js`)
**Published:** December 15, 2026 (`?v=7.0.15`)
- **Side-Column Portrait Status Strip (`combat.js`, `style.css`, `index.html`):** Kept sprites in the battle area completely free of overhead status bars, placing hero portraits with HP/MP/3-segment Limit bars in a left column and enemy portrait crops with HP/element/primer/status bars to their left in a right column below the top status bar and above the battle arena.
- **1px Sprite-Hugging Outline (`arena_mapper.html`):** Removed outer box framing around sprites so selection outlines hug the sprite image closely with minimal edge gap.

## v7.0.14 — Side-Column Portrait Status Bars & 1px-Snug Sprite Boxes (`combat.js`, `style.css`, `index.html`, `arena_mapper.html`, `main.js`)
**Published:** December 15, 2026 (`?v=7.0.14`)
- **Side-Column Portrait Status Bars (`index.html`, `style.css`, `combat.js`):** Removed status bars from above sprites and added `#combat-side-status-strip` beneath the top status/turn bars and above the battle area—placing hero portraits on the left with HP/MP/3-segment Limit bars beside them, and enemy portrait crops on the right with HP/element/primer/status indicators to their left.
- **~1px Sprite Box Fit (`arena_mapper.html`, `style.css`):** Tightened `.sprite-box` padding and selection outline spacing so boxes hug sprites closely with minimal empty margin.

## v7.0.13 — Tighter Sprite Boxes & Thicker Overhead Status Bars (`arena_mapper.html`, `style.css`, `combat.js`, `index.html`, `main.js`)
**Published:** December 15, 2026 (`?v=7.0.13`)
- **Snugger Sprite Boxes (`arena_mapper.html`, `style.css`):** Tightened sprite box padding/selection outlines and compact base sprite footprints so heroes and mobs can be positioned closer together with less empty bounding space around them.
- **Thicker Overhead Status Bars (`arena_mapper.html`, `style.css`):** Increased HP, MP, and 3-segment Limit bar thickness and bar width overhead so status changes stand out clearly at a glance.

## v7.0.12 — Smooth Dragging & Visible Hero/Mob Size Controls in Arena Mapper (`arena_mapper.html`, `combat.js`, `index.html`, `main.js`)
**Published:** December 15, 2026 (`?v=7.0.12`)
- **Smooth Finger/Pointer Drag Without DOM Thrashing (`arena_mapper.html`):** Removed the upward `0.18` clamp that jerked sprites upward and updated `left`/`top`/coordinate labels directly during `pointermove` instead of rebuilding all markers mid-drag.
- **Clear Hero & Mob Size Controls (`arena_mapper.html`, `combat.js`):** Added an explicit `SIZE` panel with selector pills for each hero (`Lambchop`, `Mal`, `Gen`, `Beefstew`) and active mob (`Foe 1`–`Foe 3`), paired with `－ Size` / `＋ Size` buttons, a `0.50x–1.80x` slider, `1x` reset, and per-mob `scale` support in `combat.js`.

## v7.0.11 — Per-Arena Hero Size Controls in Arena Mapper (`arena_mapper.html`, `combat.js`, `index.html`, `main.js`)
**Published:** December 15, 2026 (`?v=7.0.11`)
- **Per-Hero Size Multiplier in `arena_mapper.html`:** Added hero selector pills (`Lambchop`, `Mal`, `Gen`, `Beefstew`), a `0.50x–1.80x` slider, `－` / `＋` step buttons, and a `1x` reset button saved per hero per arena (`scale` inside `window.ARENA_PLACEMENTS`) so you can size each hero individually to avoid overlap.
- **Arena Hero Scale Support in `combat.js`:** Applied per-hero `scale` values from `window.ARENA_PLACEMENTS` when rendering custom arena placements in combat while keeping the live game HUD free of mapper controls.

## v7.0.10 — Standalone Arena Sprite Mapper & Optional Arena Placement Support (`arena_mapper.html`, `combat.js`, `index.html`, `main.js`)
**Published:** December 15, 2026 (`?v=7.0.10`)
- **Standalone Off-Game Arena Sprite Mapper (`arena_mapper.html`):** Created a standalone visual coordinate tool for dragging hero and 1/2/3 enemy slots over arena backgrounds with live Mob/Elite/Boss scaling previews and normalized `0–1` JS placement export—kept separate from the game HUD and script bundle.
- **Optional `window.ARENA_PLACEMENTS` Hook (`combat.js`):** Added support for custom normalized arena coordinates when `window.ARENA_PLACEMENTS` is loaded, while keeping zero mapper UI or editor code inside the game.

## v7.0.9 — Mockup-Matched Hero Stagger & Battlefield Proportions (`combat.js`, `style.css`, `index.html`, `main.js`)
**Published:** December 14, 2026 (`?v=7.0.9`)
- **Mockup-Matched Left-Side 2x2 Stagger:** Ordered and positioned the 4 heroes to match the lower-arena stagger (`Lambchop` top-back at `56px`, `Mal` top-front at `76px`, `Gen` bottom-back at `76px`, and `Beefstew` bottom-front at `92px`) with generous spacing and ground clearance above the `⚡ ACTION` button.
- **Balanced Right-Side Enemy Proportions:** Tuned base/1-enemy (`104px`), 2-enemy (`78px`), 3-enemy (`70px`), +30% red-glowing Elite (`101px`), and Boss (`138px`) proportions across the lower-arena stage.

## v7.0.8 — Relative Hero Sprite Sizing (`combat.js`, `style.css`, `index.html`, `main.js`)
**Published:** December 14, 2026 (`?v=7.0.8`)
- **Hero Size Hierarchy:** Sized **Beefstew** largest (`80px`), **Lambchop** smallest (`54px`), and **Mal** and **Gen** equally (`66px`) on the combat battlefield with matching overhead bar widths.

## v7.0.7 — Boss Size Scaling & Elite +30% Scale with Red Glow (`combat.js`, `style.css`, `index.html`, `main.js`)
**Published:** December 14, 2026 (`?v=7.0.7`)
- **Enlarged Boss Sprites (`is-boss` / `enc-boss`):** Scaled Boss sprites up to `126px` with a wider `136px` slot and `86px` overhead HP bar so realm bosses stand out as noticeably larger centerpiece threats on the right side of the arena.
- **30% Enlarged Elites + Battlefield Red Glow (`is-elite` / `enc-elite`):** Scaled Elite sprites up by `30%` from the `72px` base size (`94px`) and added an animated crimson-red glow (`eliteRedGlow`) on the battlefield.

## v7.0.6 — Lower-Arena Sprite Orientation & Minimal Icon/Bar Overhead HUD (`combat.js`, `style.css`, `index.html`, `main.js`)
**Published:** December 14, 2026 (`?v=7.0.6`)
- **Lower-Arena Placement for Tall Scenery:** Anchored `.combat-battlefield-stage` toward the lower half of `#ui-combat` so the tall upper arena background stays open while 2x2 heroes on the left and 1/2/3 enemies on the right stand cleanly in the lower half.
- **Number-Free Compact Overhead Bars & Element Icons:** Removed hero/enemy names, levels, HP/MP numbers, and spelled-out element text from overhead HUDs—leaving short, slim HP/MP/3-tier Limit bars and element icons (`🔥💧❄️🌍💨⚡✨☢️🌑🌀`) above sprites, with full stats, MP, matchups, synergies, and movesets accessible by tapping any sprite.

## v7.0.5 — Left/Right Battlefield Formation Layout (`combat.js`, `style.css`, `index.html`, `main.js`)
**Published:** December 14, 2026 (`?v=7.0.5`)
- **Staggered 2x2 Hero Formation on Left (`#combat-party`):** Placed the 4 heroes in an open 2x2 formation on the left half of the battlefield with generous spacing so overhead bars and sprites never overlap—**Gen** and **Lambchop** in the back row on the left, and **Mal** and **Beefstew** stepped forward in the front row.
- **Dynamic 1 / 2 / 3 Enemy Formation on Right (`#combat-enemies`):** Kept left-facing enemy sprites on the right half of the arena with count-aware placement: **1 enemy/Boss** centered on the right, **2 enemies** side-by-side, and **3 enemies** in a **1-front / 2-back** formation.

## v7.0.4 — Open-Arena Combat UI, Streamlined Action Menu, Primer Pulse & Inspect Modals (`combat.js`, `style.css`, `index.html`, `main.js`)
**Published:** December 14, 2026 (`?v=7.0.4`)
- **Streamlined Root `⚡ ACTION` Menu Tree (`combat.js`, `style.css`):** Replaced crowded multi-button combat controls with a single `⚡ ACTION` button at rest that expands into numbered choices (`1. Attack` → Regular/Accuracy sub-menu; `2. Spells` → MP cost, element/synergy tag & descriptions; `3. Limit` → available vs. locked 100/200/300 Limit tiers; `4. Defend` → 50% incoming damage reduction + `+10 LB` & `+4 MP`; `5. Items` → battle consumables + hero target picker; `6. Flee` → retreat except on Bosses) and auto-collapses on every action.
- **Overhead Status Bars & 3-Segment Limit Gauge (`combat.js`, `style.css`):** Removed heavy enclosing cards around heroes and enemies so the arena stays open; placed HP (with shield overlay), MP, and a 3-tier Limit bar (tiers 2 & 3 greyed out until unlocked/charged) above each hero's head, and HP + element + status indicators above each enemy.
- **Primer Detonation Pulse & Tap-to-Inspect Modals:** Added `.primed` elemental glow pulses on primed enemies, top turn-order queue + arena aura + `1x/2x` speed toggle + `📜 LOG` drawer + auto-fading action callout pill, and tap-to-open **Character Sheet** (with elemental synergies) and **Bestiary** (including enemy MP & weaknesses) modals when browsing outside target/item menus.

## v7.0.3 — Liquid-Core Dragon-Eye 10-Facet Event `1d20` (`index.html`, `style.css`, `events.js`)
**Published:** December 14, 2026 (`?v=7.0.3`)
- **10-Facet Clear Resin Icosahedron SVG (`#event-d20-die`):** Replaced the flat hexagonal `d20` badge in the Event Card modal with a `64x64` 10-triangle faceted clear-resin icosahedron (`d20-eye-svg`) featuring glass bevel highlights and angled metallic peripheral facet numbers (`14, 2, 8, 18, 4, 12, 16, 10, 6`) framing the front equilateral triangle.
- **Category-Matched Liquid-Core Dragon Eyes:** Suspended a reptilian dragon eyeball with radial iris striations, stardust glitter flecks, wet catchlights, and a vertical slit pupil inside the die core that shifts color automatically by card type:
  - **Blessing Cards (`.eye-teal`):** Sapphire-turquoise & emerald-gold dragon iris with gold-foil numbers.
  - **Hazard Cards (`.eye-crimson`):** Volcanic magma orange-crimson dragon iris.
  - **Wild Magic Cards (`.eye-violet`):** Cosmic amethyst-magenta dragon iris with orchid-foil numbers.
- **Non-Destructive Roll Tick Updates (`events.js`):** Added `ensureD20EyeSvg()` and `setD20FaceText()` so rolling ticks update `#event-d20-num` cleanly without overwriting the SVG artwork while preserving `d20Tumble` and `roll-win` / `roll-jackpot` / `roll-fail` rim glows.

---

## v7.0.2 — Hollow Pewter & Verdigris Dragon-Cage `1d6` + Two-Layer Ground Shadow (`index.html`, `style.css`, `board.js`)
**Published:** December 14, 2026 (`?v=7.0.2`)
- **Hollow Dragon-Scale 3D Cage Die (`68x68x68`):** Replaced the solid ivory cube faces with 6 open-window SVG cage frames (`buildCageFaceSvg`) featuring beveled brushed-pewter corner caps, turquoise-patina dragon-scale edge bars, `backface-visibility: visible` see-through depth over the live board, and sculpted 3D cutout numerals (`1–6`).
- **3D Inner Dragon Figurine (`buildInnerDragonSvg`):** Suspended 3 intersecting 3D planes (`plane-a`, `plane-b`, `plane-c`) inside the center of the cube so a coiled, spread-wing pewter-and-turquoise dragon remains visible inside the cage from every tumble angle.
- **Matching Pewter/Teal Shaker Cup & Cast-Metal Audio:** Re-skinned `.tabletop-cup-body` in darkened pewter with glowing teal rune bands and upgraded `playTabletopDiceSfx()` with dual-oscillator metallic cup clanks and silver overtone bounce clinks.
- **Two-Layer Directional Ground Shadow (`#tabletop-die-shadow`):** Added a soft outer `.die-shadow-ambient` cast shadow plus a yaw-tracking `.die-shadow-core` contact shadow directly underneath the die that widens and offsets down-right while airborne and locks dark and crisp on tabletop impact.

---

## v7.0.1 — Live Over-the-Board Tabletop Dice Cup & 3D Rolling Physics (`index.html`, `style.css`, `board.js`)
**Published:** December 14, 2026 (`?v=7.0.1`)
- **Zero-Dimming Tabletop Dice Layer (`#tabletop-dice-layer`):** Added a transparent `perspective: 900px` overlay inside `#ui-board` so the map, medallions, and party token stay 100% visible during movement rolls (no full-screen video cut-ins).
- **Cup-Shake, Pour & 3-Bounce Roll Trajectory (`playTabletopDiceAnimation`):** Implemented a 0.52s rhythmic cup shake with Web Audio rattle SFX, a `108°` cup tip-and-pour, 3 decaying physical bounces across the terrain, exact Euler face-up targeting (`DIE_FACE_ROTATIONS`), tap-to-skip support, and a floating roll/modifier callout pill (`#tabletop-roll-badge`, e.g., `🎲 4 +2 → Move 6!`).

---

## v7.0.0 — Official v7.0 Baseline Release & Master Audit (`?v=7.0.0`)
**Published:** December 14, 2026 (`v6.8` → `v7.0.0`)

### 1. Title Screen & Audio Polish (`index.html`, `style.css`, `main.js`)
- **Clean Title Composition:** Removed legacy logo subtitle text/selectors and sized custom art menu buttons (`assets/ui/btn_*.png`) to `max-width: 158px` / `height: 33px` with staggered `titleBtnFloat` animation.
- **Tactile Web Audio Tap SFX:** Added `window.playUiTap()` global button feedback that respects the player's `audioMuted` toggle (`🔊` / `🔇`).
- **Official v7.0 Branding:** Updated document title, Credits modal, save schema version (`"7.0"`), script/stylesheet cache-busters (`?v=7.0.0`), and repository documentation.

---

### 2. 100-Tile Board Engine, Retina HiDPI & Cut-In Routing (`board.js`, `boards_data.js`)
- **500-Tile Graph Verification:** Verified all 5 boards in `boards_data.js` contain 100 reachable tiles (`1 → 100`) with zero dead ends and exact GDD quotas (`33 Battle, 21 Chest, 19 Event, 13 Safe, 5 Rest, 5 Elite, 3 Shop at 25/50/75, 1 Boss at 100`).
- **3x Retina HiDPI Canvas (`syncCanvasHiDpi`):** Scaled `#stage` backing pixel buffer dynamically by `window.devicePixelRatio` (up to `3x` Retina) with high-quality smoothing, dark-cased crisp path lines, and enlarged tile medallions (`38px` base / `46px` active / `56px` boss / `64px` party token).
- **Touch Scouting & Split-Path Forks:** Added 1-finger drag scouting, 2-finger pinch-to-zoom (`1.0x` width-locked fit up to `4.5x`, default `3.5x`), pulsing blue canvas rings on split-path forks (tappable directly on the map or via buttons), and strict `SAFE`-tile resolution on fork junctions.
- **Exact VFX & Video Cut-In Routing:**
  - **Barnaby Fixed Shops (`Tiles 25/50/75`):** Dynamically plays per-board **`assets/vfx/tile_animation_shop_b1.mp4`–`b5.mp4`** with Barnaby's rotating realm-specific dialogue docked at the top of the screen so Barnaby and his cart remain unobstructed.
  - **Board `CHEST` Tiles:** Strictly plays **`assets/vfx/tile_animation_chest.mp4`** before opening Treasure Chest spoils.
  - **Realm Bosses (`Tile 100`):** Chains `tile_animation_boss.mp4` → `boss_b<1-5>_*_intro.mp4` → Boss Combat → `boss_b<1-5>_victory.mp4`, resets party Limit Gauges on board clear (`LBG_01`), and tracks campaign `clearCount`.

---

### 3. 60-Card Framed Event Deck, Interactive `1d20` Roll & Mysterious Peddler (`events.js`, `rest.js`, `main.js`)
- **All 60 Framed Event Cards:** Wired `#event-card-art-frame` to `assets/events/bless_01..20.png`, `haz_01..20.png`, and `wild_01..20.png` with category-themed glowing borders (Gold Blessing, Crimson Hazard, Violet Wild Magic) and embedded all 60 canonical cards so every card draws reliably.
- **Interactive Player-Tapped `1d20` Roll Stage:** All 31 `1d20` cards pause before resolving, displaying a hexagonal `d20` die, exact roll brackets, and a **`🎲 ROLL D20`** button that tumbles with audio ticks before revealing the outcome.
- **Event-Only Mimic Cut-Ins:** `WILD_13` (*Gilded Mimic*) plays **`assets/videos/mimic_pry.mp4`** on a `11–20` success (before opening the free Vault Chest) and **`assets/videos/mimic_fight.mp4`** on a `1–10` ambush (also used on `HAZ_10` *Mimic Chest* right before combat).
- **Event-Only Mysterious Peddler:** Removed random Peddler spawns from `rest.js` (Campfire Sanctuary is now strictly for resting) and moved the Mysterious Peddler exclusively into the Event Deck (`EVT_PEDDLER` + `WILD_04`), playing **`assets/videos/peddler_cutin.mp4`** before opening his two Rift Bargains.
- **Full Hazard/Wild Mechanical Parity (v7.0 Audit):** Completed status/item application for `HAZ_01` (next-battle Poison DoT), `HAZ_12` (2-encounter `[Void Hex]`), `HAZ_13` (random consumable loss), `HAZ_16` (Round 1 `[Blind]`), `WILD_09` (immediate bonus dice roll with `+2` tiles), and `Ward of Passage` (`itm_board_02`) hazard negation.

---

### 4. Economy, Shop, Persistent Armory Meta & Spoils (`loot.js`, `shop.js`, `main.js`)
- **Canonical Boss, Elite & Mimic Payouts (`loot.js`):** Aligned `grantCombatSpoils` with `loot_drops.csv` so Realm Bosses award their exact `200 / 400 / 650 / 950 / 1,500` Ruby & `120–500` XP payouts + guaranteed top-tier unowned armor, and `DROP_ELITE` / `DROP_MIMIC` scale XP and Rubies by `board_index`.
- **Full 32-Relic Emporium Catalog (`shop.js`):** Removed the 12-item slice cap on the Relics tab so all 32 Elemental Mastery Relics (`REL_01–REL_32`) are browseable, sorted with unowned relics first.
- **Cross-Run Persistent Armory & Milestones (`main.js`):** `NEW GAME` now preserves `armoryUnlocked`, `slotTemper`, unlocked gear arrays, and `clearCount` across runs, applies `TEMPER_01–05` primary/secondary/percent bonuses to all 9 armor slots, applies 2-Piece Armor Set stat bonuses, and activates `ARMORY_META_01–04` (`117 / 234 / 351 / 468` pieces) starting perks.

---

### 5. Combat Engine Baseline Ready for Next Overhaul (`combat.js`, `main.js`)
- **51-Enemy Canonical Roster & Dedicated Gilded Mimic:** Synchronized all 45 regular mobs (`ENEMY_B1_01`–`ENEMY_B5_09`) and 6 Bosses (`BOSS_B1_100`–`BOSS_B5_100_P2`) across display names, elements, `assets/enemies/*.png` sprites, and `enemy_abilities.csv` movesets, plus dedicated `MIMIC_CHEST` artwork and abilities.
- **Subfolder Hero Sprite Routing:** Wired `assets/heroes/<hero>/<hero>_t<00-13>_<stance>.png` inside the 2x2 party grid (ready for upcoming combat stance & UI overhaul).
- **All Battle Consumables Wired (v7.0 Audit):** Added missing combat handlers for `Titan's Draught` (`itm_buff_01`), `Aegis Tonic` (`itm_buff_02`), `Prismatic Shard` (`itm_tact_02`), and `Chronos Hourglass` (`itm_tact_04`), and corrected `Overdrive Core` (`itm_tact_01`) to `+50%` (`+150`) Limit Gauge.
