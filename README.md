# Elementals v7.0.13

**Elementals: Astral Board & Elemental RPG — Official v7.0.3 Build**

Zero-build HTML5 Canvas + Vanilla JavaScript portrait RPG (`540x960` mobile-first layout, 3x Retina HiDPI board rendering) powered by a 16-table external CSV balance engine.

## Core Modules (v7.0)
- `index.html` — Portrait SPA shell (`#ui-title`, `#ui-board`, `#ui-combat`, `#cutinOverlay`, and modals) with `?v=7.0.13` cache busting and transparent `#tabletop-dice-layer`.
- `style.css` — Mobile-first portrait styling, floating custom title buttons, framed 60-card Event Deck UI, 10-facet liquid-core Dragon-Eye `1d20` stage, hollow pewter Dragon-Cage `1d6` & two-layer ground shadow, top-docked cut-in dialogue banner, open-arena #ui-combat with overhead status bars, Primer pulse, Bestiary & Character Sheet modals, staggered left-side 2x2 heroes & right-side enemy formations, and streamlined Action menu.
- `main.js` — 16-CSV runtime loader, Level 1–25 stat & XP progression (`4,575` cumulative XP cap), Persistent Astral Armory & Slot Temper save persistence across runs, Web Audio UI tap SFX, and Mysterious Peddler modal bridge.
- `boards_data.js` — Five 100-tile normalized coordinate & split-path realm graphs (`500` mapped tiles total; exact GDD quotas per board).
- `board.js` — 3x Retina HiDPI 2D canvas renderer, 8 carved stone tile medallions (`tile_<type>.png`), 1-finger drag scouting & 2-finger pinch-to-zoom (`1.0x–4.5x`, default `3.5x`), pulsing blue split-path fork rings, per-board Barnaby Shop MP4s (`tile_animation_shop_b1..b5.mp4`), and Boss cutscene chaining.
- `events.js` — Full 60-card Event Deck (`BLESS_01–20`, `HAZ_01–20`, `WILD_01–20`) + `EVT_PEDDLER`, category-glowing framed card artwork (`assets/events/*.png`), interactive player-tapped `1d20` roll stage, and Event-only Mimic cut-ins (`mimic_pry.mp4` / `mimic_fight.mp4`).
- `shop.js` — Barnaby's 4-Tab Fixed Emporium (Weapons, Armor, all 32 Mastery Relics, 20 Consumables) filtered to each board's tier band.
- `rest.js` — Campfire Rest Sanctuary (`+50%` free HP/MP + KO revive & cleanse, or Deep Slumber `100%` restore).
- `loot.js` — Canonical `loot_drops.csv` spoils engine, Smart-Loot duplicate Ruby conversion (`+50%`), and 468-piece Persistent Armory Milestone tracking (`117 / 234 / 351 / 468`).
- `combat.js` — `1d20` Dual-Crit (`Nat 1 = 1.5x`, `Nat 20 = 2.0x`) turn-based combat engine, synchronized 51-enemy canonical roster & dedicated Gilded Mimic moveset, 14 status effects, 10 Primer/Detonator synergies, 12 Limit Breaks, and `WIPE_01–03` recovery rules.
- `tile_mapper.html` — Standalone 100-tile visual coordinate & split-path mapper tool with 9:32 top/bottom map stitcher.

See [`CHANGELOG_v7.0.md`](CHANGELOG_v7.0.md) for the complete v6.8 → v7.0 audit and release notes.
