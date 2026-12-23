// audio.js — Elementals v7.7.17 Dynamic BGM Manager (Web Audio GainNode Fade for iOS Safari, Separate Music/SFX Mute & Preload Cache)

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

  let audioCtx = null;
  let musicGainNode = null;
  let activeSource = null;
  let activeAudio = null; // Fallback HTMLAudioElement if Web Audio decode isn't ready yet
  let activeKey = null;
  let isDucked = false;
  let playSeq = 0; // Cancels stale async fetches when transitions happen fast
  let unlocked = false;

  const bufferCache = {};
  const fetchInFlight = {};

  function getSave() {
    return window.saveData || window.GameState || window.gameState || null;
  }

  function ensureAudioCtx() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
      musicGainNode = audioCtx.createGain();
      musicGainNode.gain.value = getTargetVolume();
      musicGainNode.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function getTargetVolume() {
    const sd = getSave();
    if (sd && (sd.audioMuted || sd.musicMuted)) return 0;
    if (typeof window.getMusicVolumeGain === "function") {
      return Math.max(0, Math.min(1, Number(window.getMusicVolumeGain())));
    }
    const raw = sd && typeof sd.musicVolume === "number" ? sd.musicVolume : 100;
    return Math.max(0, Math.min(1, raw / 100));
  }

  function getTargetSfxVolume() {
    const sd = getSave();
    if (sd && (sd.audioMuted || sd.sfxMuted)) return 0;
    if (typeof window.getSfxVolumeGain === "function") {
      return Math.max(0, Math.min(1, Number(window.getSfxVolumeGain())));
    }
    const raw = sd && typeof sd.sfxVolume === "number" ? sd.sfxVolume : 100;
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

  function applyGainSmooth(targetVol, durationSec = 0.08) {
    if (!audioCtx || !musicGainNode) return;
    const now = audioCtx.currentTime;
    try {
      musicGainNode.gain.cancelScheduledValues(now);
      musicGainNode.gain.setValueAtTime(musicGainNode.gain.value, now);
      musicGainNode.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, targetVol)), now + durationSec);
    } catch (_) {
      musicGainNode.gain.value = targetVol;
    }
  }

  function stopCurrentSources() {
    if (activeSource) {
      try {
        activeSource.stop();
        activeSource.disconnect();
      } catch (_) {}
      activeSource = null;
    }
    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.src = "";
      } catch (_) {}
      activeAudio = null;
    }
  }

  function loadBuffer(key) {
    if (bufferCache[key]) return Promise.resolve(bufferCache[key]);
    if (fetchInFlight[key]) return fetchInFlight[key];
    const ctx = ensureAudioCtx();
    const src = resolveSrc(key);
    if (!ctx || !src) return Promise.resolve(null);

    const tryFetch = (url) =>
      fetch(url).then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      });

    fetchInFlight[key] = tryFetch(src)
      .catch(() => {
        if (key === "title") return tryFetch(`${AUDIO_BASE}${TRACKS.title}`);
        throw new Error("Missing track");
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        bufferCache[key] = decoded;
        delete fetchInFlight[key];
        return decoded;
      })
      .catch(() => {
        delete fetchInFlight[key];
        return null;
      });

    return fetchInFlight[key];
  }

  function startBufferPlayback(key, buffer, loop, mySeq) {
    if (mySeq !== playSeq) return;
    const ctx = ensureAudioCtx();
    if (!ctx || !musicGainNode || !buffer) return;

    stopCurrentSources();

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = loop;
    src.connect(musicGainNode);

    const target = isDucked ? getTargetVolume() * 0.2 : getTargetVolume();
    musicGainNode.gain.cancelScheduledValues(ctx.currentTime);
    musicGainNode.gain.setValueAtTime(0, ctx.currentTime);
    src.start(0);
    musicGainNode.gain.linearRampToValueAtTime(target, ctx.currentTime + FADE_MS / 1000);

    activeSource = src;
    activeKey = key;
  }

  function play(key, opts = {}) {
    const loop = opts.loop !== false;
    const src = resolveSrc(key);
    if (!src) return;

    // Already playing this exact track
    if (activeKey === key && (activeSource || (activeAudio && !activeAudio.paused))) {
      syncVolume();
      return;
    }

    const mySeq = ++playSeq;
    activeKey = key;

    // Stop legacy #title-bgm <audio> tag
    if (key !== "title") {
      const titleTag = document.getElementById("title-bgm");
      if (titleTag && !titleTag.paused) {
        try { titleTag.pause(); } catch (_) {}
      }
    }

    const ctx = ensureAudioCtx();
    if (ctx && bufferCache[key]) {
      startBufferPlayback(key, bufferCache[key], loop, mySeq);
      return;
    }

    // Fetch & decode into Web Audio buffer so iOS Safari sliders actually fade
    if (ctx) {
      loadBuffer(key).then((buf) => {
        if (mySeq !== playSeq) return;
        if (buf) {
          startBufferPlayback(key, buf, loop, mySeq);
        }
      });
    }
  }

  function stop() {
    playSeq++;
    stopCurrentSources();
    activeKey = null;
  }

  function applyMediaVol(el, vol) {
    if (!el) return;
    try {
      el.volume = vol;
      el.muted = (vol <= 0);
    } catch (_) {}
  }

  function syncVolume() {
    const vol = getTargetVolume();
    const sfxVol = getTargetSfxVolume();
    const effective = isDucked ? vol * 0.2 : vol;

    if (audioCtx && musicGainNode) {
      applyGainSmooth(effective, 0.05);
    }
    applyMediaVol(activeAudio, effective);
    applyMediaVol(document.getElementById("title-bgm"), effective);
    applyMediaVol(document.getElementById("cutinVideo") || document.getElementById("cutin-video"), sfxVol);
    applyMediaVol(document.getElementById("defeat-recovery-video"), 0);
  }

  function setDucked(ducked) {
    isDucked = Boolean(ducked);
    syncVolume();
  }

  function preloadBoardAndBattle(boardIndex) {
    const b = Math.min(5, Math.max(1, Number(boardIndex || 1)));
    loadBuffer(`board_b${b}`);
    loadBuffer(`battle_b${b}`);
    loadBuffer(`boss_b${b}`);
    loadBuffer("battle_elite");
    loadBuffer("battle_mimic");
  }

  function playBoardBgm(boardIndex) {
    const b = Math.min(5, Math.max(1, Number(boardIndex || (getSave() && getSave().boardIndex) || 1)));
    preloadBoardAndBattle(b);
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

  // Unlock AudioContext on first user gesture (required on iOS Safari)
  function unlockOnGesture() {
    if (unlocked) return;
    unlocked = true;
    const ctx = ensureAudioCtx();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    if (activeKey && !activeSource && !activeAudio) {
      play(activeKey);
    }
  }
  window.addEventListener("pointerdown", unlockOnGesture, { once: true, passive: true });
  window.addEventListener("click", unlockOnGesture, { once: true, passive: true });

  document.addEventListener("DOMContentLoaded", () => {
    const musicSlider = document.getElementById("settings-music-slider");
    if (musicSlider) {
      musicSlider.addEventListener("input", syncVolume);
      musicSlider.addEventListener("change", syncVolume);
    }
    const sfxSlider = document.getElementById("settings-sfx-slider");
    if (sfxSlider) {
      sfxSlider.addEventListener("input", syncVolume);
      sfxSlider.addEventListener("change", syncVolume);
    }
    const muteBtn = document.getElementById("btn-settings-mute");
    if (muteBtn) muteBtn.addEventListener("click", () => setTimeout(syncVolume, 20));
    const muteMusicBtn = document.getElementById("btn-settings-mute-music");
    if (muteMusicBtn) muteMusicBtn.addEventListener("click", () => setTimeout(syncVolume, 20));
    const muteSfxBtn = document.getElementById("btn-settings-mute-sfx");
    if (muteSfxBtn) muteSfxBtn.addEventListener("click", () => setTimeout(syncVolume, 20));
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
    preloadBoardAndBattle,
    getActiveKey: () => activeKey
  };
})();

window.AudioEngine = AudioEngine;
