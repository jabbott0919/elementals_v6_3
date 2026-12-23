# Changelog — Elementals

All notable changes to Elementals are documented in this file.

## [v7.7.16] — 2026-12-23
### Added
- **BGM Auto-Ducking During Cut-Ins (`audio.js`, `combat.js`):** Added `AudioEngine.setDucked(true/false)` to smoothly drop active BGM to 20% while Limit Break and Superboss cut-in videos play, then restore full volume cleanly in `cleanup()`.

### Changed
- **Cut-In Video Audio Split (`audio.js`, `combat.js`):** Routed `playSuperbossCutin()`, `playLimitBreakCutin()`, and `#cutinVideo` in `AudioEngine.syncVolume()` to follow the **SFX** volume setting (`window.getSfxVolumeGain()`) instead of the Music slider. Baked-in sound effects for boss intros, Phase 2 ultimates, boss defeats, and Limit Breaks now stay unmuted even when BGM is lowered or muted.
- **Muted Ambient Loops (`audio.js`):** Ensured `#defeat-recovery-video` remains permanently muted so `AudioEngine` drives background music without overlapping audio.

---

## [v7.7.15] — 2026-12-23
### Fixed
- **iOS Safari Mute & Volume Sync (`audio.js`):** Because iOS Safari treats `audio.volume` as read-only, `AudioEngine.syncVolume()` now explicitly sets `.muted = (vol <= 0)` on every media element (`activeAudio`, `fadingOutAudio`, `#title-bgm`, `#cutinVideo`, and `#defeat-recovery-video`) and listens to both `input` and `change` events on `#settings-music-slider`.
- **Astral Blacksmith Dialogue Positioning (`index.html`):** Anchored `#cutin-dialogue-card` to the bottom of the screen (`bottom: calc(44px + env(safe-area-inset-bottom))`) above the `"Tap anywhere to skip"` hint so it sits in the open stone-floor space instead of covering the archway.
- **Combat Callout Pill Layout Shift (`index.html`, `combat.js`):** Moved `#combat-callout-pill` directly below `#combat-side-status-strip` (both in markup and dynamic fallback creation) so battle action callouts no longer push the party roster down.

---

## [v7.7.14] — 2026-12-23
### Added
- **Custom MP3 SFX Hooks (`combat.js`):** Wired `tryPlayCustomSfxMp3()` hooks (with clean fallbacks) for:
  - `assets/audio/sfx/sfx_atk_accurate.mp3` — Accurate Attack (falls back to the hero's normal attack SFX).
  - `assets/audio/sfx/sfx_elem_heal.mp3` — Healing spells on allies (falls back to Web Audio synth).
  - `assets/audio/sfx/sfx_enemy_phys.mp3` — Generic physical enemy hits (falls back to `playHitConfirmSfx()`).
  - `assets/audio/sfx/sfx_enemy_spell.mp3` — Generic magical enemy hits (falls back to `playHitConfirmSfx()`).

---

## [v7.7.13] — 2026-12-23
### Added
- **Enemy Hit VFX (`combat.js`):** Wired generic elemental-tinted visual effects into `executeEnemyTurn()` whenever an enemy damages a hero:
  - **Physical hits (`!isMagical`):** Plays the generic `slash` VFX tinted to the ability/enemy element.
  - **Magical hits (`isMagical`):** Plays the generic `spell` VFX tinted to the ability/enemy element.

---

## [v7.7.12] — 2026-12-23
### Added
- **Pure-Code Elemental & Attack VFX Engine (`combat.js`):** Added CSS-keyframed DOM/SVG particle effects via `spawnTargetVfx()` with zero extra PNG/MP4 assets:
  - **Hero Regular Attacks:** Mal (`slash`), Lambchop (`slice`), Gen (`whoosh`), Beefstew (`thud` with shockwave, rock debris, and target shake).
  - **Accurate Attacks (`accurate`):** Lock-on precision crosshair reticle with cyan slash and pinpoint sparks.
  - **All 10 Elemental Spells + Heals:** Water (droplet splash + ripple), Fire (rising ember column + flash), Ice (radiating frost shards), Wind (sweeping air streaks), Earth (stone debris + shockwave), Lightning (jagged SVG bolt), Holy (golden light pillar), Radiation (double neon-green shockwave rings), Dark/Void (singularity burst), and Heal (emerald sparkles on allies).

### Fixed
- **Elemental VFX Routing (`combat.js`):** Updated `applyDamageToEnemy()` to pass the spell's actual element (`atkElem`) instead of generic fallbacks.

---

## [v7.7.11] — 2026-12-22
### Fixed
- **Superboss Sprite Fallback (`combat.js`):** Removed the Mimic image fallback so superbosses (such as `boss_sb_01_ignis_prime.png`) no longer swap to a giant Mimic sprite if an image load hiccups.
