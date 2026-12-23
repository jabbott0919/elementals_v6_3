// audio.js — Elementals v7.7.6 Dynamic BGM Manager (34 Tracks, Crossfade, Music Slider & Mute Sync)

const AudioEngine = (() => {
  const AUDIO_BASE = "assets/audio/";
  const FADE_MS = 650;

  // All 34 canonical soundtrack keys -> filenames in assets/audio/
  const TRACKS = {
    title: "bgm_title.mp3",

    // Board Overworld Exploration (Boards 1-5)
    board_b1: "bgm_board_b1.mp3",
    board_b2: "bgm_board_b2.mp3",
    board_b3: "bgm_board_b3.mp3",
    board_b4: "bgm_board_b4.mp3",
    board_b5: "bgm_board_b5.mp3",

    // Board Battles (Boards 1-5)
    battle_b1: "bgm_battle_b1.mp3",
    battle_b2: "bgm_battle_b2.mp3",
    battle_b3: "bgm_battle_b3.mp3",
    battle_b4: "bgm_battle_b4.mp3",
    battle_b5: "bgm_battle_b5.mp3",

    // Elite & Mimic
    battle_elite: "bgm_battle_elite.mp3",
    battle_mimic: "bgm_battle_mimic.mp3",

    // Realm Bosses (1-4 + Malakor P1/P2)
    boss_b1: "bgm_boss_b1.mp3",
    boss_b2: "bgm_boss_b2.mp3",
    boss_b3: "bgm_boss_b3.mp3",
    boss_b4: "bgm_boss_b4.mp3",
    boss_b5_p1: "bgm_boss_b5_p1.mp3",
    boss_b5_p2: "bgm_boss_b5_p2.mp3",

    // Other Realm Superbosses
    superboss_ignis: "bgm_superboss_ignis.mp3",
    superboss_avaros: "bgm_superboss_avaros.mp3",
    superboss_chronos: "bgm_superboss_chronos.mp3",
    superboss_zero: "bgm_superboss_zero.mp3",

    // Hubs, NPCs & Moments
    waygate_haven: "bgm_waygate_haven.mp3",
    other_realm: "bgm_other_realm.mp3",
    orin_study: "bgm_orin_study.mp3",
    shop_barnaby: "bgm_shop_barnaby.mp3",
    blacksmith: "bgm_blacksmith.mp3",
    rest: "bgm_rest.mp3",
    peddler: "bgm_peddler.mp3",
    owl_wager: "bgm_owl_wager.mp3",
    victory: "bgm_victory.mp3",
    defeat: "bgm_defeat.mp3",
    credits: "bgm_credits.mp3"
  };

  let activeAudio = null;
  let activeKey = null;
  let fadingOutAudio = null;
  let fadeRaf = null;
  let unlocked = false;

  function getSave() {
    return window.saveData || window.GameState || window.gameState || null;
  }

  function getTargetVolume() {
    const sd = getSave();
    if (sd && sd.audioMuted) return 0;
    if (typeof window.getMusicVolumeGain === "function") {
      return Math.max(0, Math.min(1, Number(window.getMusicVolumeGain())));
    }
    const raw = sd && typeof sd.musicVolume === "number" ? sd.musicVolume : 100;
    return Math.max(0, Math.min(1, raw / 100));
  }

  function resolveSrc(keyOrFile) {
    if (!keyOrFile) return null;
    if (keyOrFile.includes("/") || keyOrFile.endsWith(".mp3")) {
      return keyOrFile.includes("/") ? keyOrFile : `${AUDIO_BASE}${keyOrFile}`;
    }
    const fname = TRACKS[keyOrFile];
    if (!fname) return null;
    if (keyOrFile === "title") {
      return `assets/title/${fname}`;
    }
    return `${AUDIO_BASE}${fname}`;
  }

  function cancelFade() {
    if (fadeRaf) {
      cancelAnimationFrame(fadeRaf);
      fadeRaf = null;
    }
    if (fadingOutAudio) {
      try {
        fadingOutAudio.pause();
        fadingOutAudio.src = "";
      } catch (_) {}
      fadingOutAudio = null;
    }
  }

  function play(key, opts = {}) {
    const loop = opts.loop !== false;
    const src = resolveSrc(key);
    if (!src) return;

    // Already playing this exact track
    if (activeKey === key && activeAudio && !activeAudio.paused) {
      activeAudio.volume = getTargetVolume();
      return;
    }

    const oldAudio = activeAudio;
    activeKey = key;

    // Avoid overlapping with #title-bgm <audio> tag if switching away from title
    if (key !== "title") {
      const titleTag = document.getElementById("title-bgm");
      if (titleTag && !titleTag.paused) {
        try { titleTag.pause(); } catch (_) {}
      }
    }

    cancelFade();

    const next = new Audio(src);
    next.loop = loop;
    next.preload = "auto";
    const initVol = getTargetVolume();
    next.volume = oldAudio ? 0 : initVol;
    next.muted = (initVol <= 0);

    // If title fallback path fails in assets/title/, try assets/audio/bgm_title.mp3
    if (key === "title") {
      next.onerror = () => {
        next.onerror = null;
        next.src = `${AUDIO_BASE}${TRACKS.title}`;
        next.play().catch(() => {});
      };
    }

    activeAudio = next;
    const playPromise = next.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Browser autoplay blocked until first gesture; retry automatically on unlock
      });
    }

    if (oldAudio && !oldAudio.paused) {
      fadingOutAudio = oldAudio;
      const startVol = oldAudio.volume;
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / FADE_MS);
        const target = getTargetVolume();
        try {
          if (fadingOutAudio) fadingOutAudio.volume = Math.max(0, startVol * (1 - p));
          if (activeAudio === next) next.volume = Math.max(0, target * p);
        } catch (_) {}
        if (p < 1) {
          fadeRaf = requestAnimationFrame(step);
        } else {
          if (fadingOutAudio) {
            try { fadingOutAudio.pause(); fadingOutAudio.src = ""; } catch (_) {}
            fadingOutAudio = null;
          }
          fadeRaf = null;
        }
      };
      fadeRaf = requestAnimationFrame(step);
    }
  }

  function stop() {
    cancelFade();
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.src = ""; } catch (_) {}
      activeAudio = null;
    }
    activeKey = null;
  }

  function applyMediaVol(el, vol) {
    if (!el) return;
    try {
      el.volume = vol;
      el.muted = (vol <= 0);
    } catch (_) {}
  }

  function getTargetSfxVolume() {
    const sd = getSave();
    if (sd && sd.audioMuted) return 0;
    if (typeof window.getSfxVolumeGain === "function") {
      return Math.max(0, Math.min(1, Number(window.getSfxVolumeGain())));
    }
    const raw = sd && typeof sd.sfxVolume === "number" ? sd.sfxVolume : 100;
    return Math.max(0, Math.min(1, raw / 100));
  }

  function syncVolume() {
    const vol = getTargetVolume();
    const sfxVol = getTargetSfxVolume();
    applyMediaVol(activeAudio, vol);
    applyMediaVol(fadingOutAudio, vol);
    applyMediaVol(document.getElementById("title-bgm"), vol);
    // Cut-in videos (Limit Breaks, boss intros/defeats, superboss ults) follow SFX volume so baked-in sound stays unmuted when BGM is lowered
    applyMediaVol(document.getElementById("cutinVideo") || document.getElementById("cutin-video"), sfxVol);
    // Looping recovery video stays muted so BGM drives the audio
    applyMediaVol(document.getElementById("defeat-recovery-video"), 0);
  }

  function setDucked(ducked) {
    if (!activeAudio) return;
    try {
      const target = getTargetVolume();
      activeAudio.volume = ducked ? (target * 0.2) : target;
    } catch (_) {}
  }

  function playBoardBgm(boardIndex) {
    const b = Math.min(5, Math.max(1, Number(boardIndex || (getSave() && getSave().boardIndex) || 1)));
    play(`board_b${b}`);
  }

  function playCombatBgm({ type = "BATTLE", boardIndex = 1, superbossId = null, malakorPhase2 = false } = {}) {
    const t = String(type || "BATTLE").toUpperCase();
    const b = Math.min(5, Math.max(1, Number(boardIndex || 1)));

    if (t === "SUPERBOSS") {
      const sb = String(superbossId || "").toLowerCase();
      if (sb.includes("ignis")) return play("superboss_ignis");
      if (sb.includes("avaros")) return play("superboss_avaros");
      if (sb.includes("chronos")) return play("superboss_chronos");
      if (sb.includes("primordial") || sb.includes("zero")) return play("superboss_zero");
      return play("superboss_ignis");
    }
    if (t === "BOSS") {
      if (b === 5) return play(malakorPhase2 ? "boss_b5_p2" : "boss_b5_p1");
      return play(`boss_b${b}`);
    }
    if (t === "MIMIC") return play("battle_mimic");
    if (t === "ELITE" || t === "MINIBOSS") return play("battle_elite");
    return play(`battle_b${b}`);
  }

  // Unlock audio cleanly on first tap (required on iOS Safari)
  function unlockOnGesture() {
    if (unlocked) return;
    unlocked = true;
    if (activeAudio && activeAudio.paused && getTargetVolume() > 0) {
      activeAudio.volume = getTargetVolume();
      activeAudio.play().catch(() => {});
    }
  }
  window.addEventListener("pointerdown", unlockOnGesture, { once: true, passive: true });
  window.addEventListener("click", unlockOnGesture, { once: true, passive: true });

  // Hook Settings modal mute button & music slider automatically
  document.addEventListener("DOMContentLoaded", () => {
    const slider = document.getElementById("settings-music-slider");
    if (slider) {
      slider.addEventListener("input", syncVolume);
      slider.addEventListener("change", syncVolume);
    }
    const muteBtn = document.getElementById("btn-settings-mute");
    if (muteBtn) muteBtn.addEventListener("click", () => setTimeout(syncVolume, 20));
    const titleAudioBtn = document.getElementById("btn-title-audio");
    if (titleAudioBtn) titleAudioBtn.addEventListener("click", () => setTimeout(syncVolume, 20));

    // Credits modal BGM
    const creditsBtn = document.getElementById("btn-credits");
    const closeCreditsBtn = document.getElementById("btn-close-credits");
    if (creditsBtn) creditsBtn.addEventListener("click", () => play("credits"));
    if (closeCreditsBtn) closeCreditsBtn.addEventListener("click", () => play("title"));
  });

  return {
    TRACKS,
    play,
    stop,
    syncVolume,
    setDucked,
    playBoardBgm,
    playCombatBgm,
    getActiveKey: () => activeKey
  };
})();

window.AudioEngine = AudioEngine;
