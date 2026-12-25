// audio.js — Elementals v7.7.25 Unified iOS-Resilient Dynamic BGM Manager
// Uses ONE shared Web Audio API context (window.getSharedAudioCtx) across BGM + SFX so iOS Safari never hits its 4-context limit,
// handles both "suspended" and iOS "interrupted" states after <video> cut-ins, and prevents dual-source mid-note cutouts.

(function () {
  let sharedCtx = null;
  window.getSharedAudioCtx = function () {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedCtx) {
      try { sharedCtx = new Ctx(); } catch (_) { return null; }
    }
    if (sharedCtx && (sharedCtx.state === "suspended" || sharedCtx.state === "interrupted")) {
      sharedCtx.resume().catch(() => {});
    }
    window._sfxAudioCtx = sharedCtx;
    return sharedCtx;
  };
})();

const AudioEngine = (() => {
  const AUDIO_BASE = "assets/audio/";
  const FADE_MS = 450;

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
  let activeAudio = null;
  let activeMediaNode = null;
  let activeKey = null;
  let activeLoop = true;
  let isDucked = false;
  let playSeq = 0;

  const bufferCache = {};
  const fetchInFlight = {};

  function getSave() {
    return window.saveData || window.GameState || window.gameState || null;
  }

  function ensureAudioCtx() {
    const ctx = typeof window.getSharedAudioCtx === "function" ? window.getSharedAudioCtx() : null;
    if (!ctx) return null;
    if (audioCtx !== ctx || !musicGainNode) {
      audioCtx = ctx;
      musicGainNode = audioCtx.createGain();
      musicGainNode.gain.value = getTargetVolume();
      musicGainNode.connect(audioCtx.destination);
      if (!audioCtx._stateChangeBound) {
        audioCtx._stateChangeBound = true;
        audioCtx.onstatechange = () => {
          if (audioCtx.state === "running") {
            syncVolume();
          }
        };
      }
    }
    if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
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

  function resolveCandidates(keyOrFile) {
    if (!keyOrFile) return [];
    if (keyOrFile.includes("/") || keyOrFile.endsWith(".mp3")) {
      return [keyOrFile.includes("/") ? keyOrFile : `${AUDIO_BASE}${keyOrFile}`];
    }
    const fname = TRACKS[keyOrFile];
    if (!fname) return [];
    if (keyOrFile === "title") {
      return [`${AUDIO_BASE}${fname}`, `assets/title/${fname}`];
    }
    if (keyOrFile === "orin_study") {
      return [
        `${AUDIO_BASE}bgm_orin_study.mp3`,
        `${AUDIO_BASE}bgm_orins_study.mp3`,
        `${AUDIO_BASE}bgm_orin_hut.mp3`,
        `${AUDIO_BASE}bgm_other_realm.mp3`
      ];
    }
    if (keyOrFile === "waygate_haven") {
      return [
        `${AUDIO_BASE}bgm_waygate_haven.mp3`,
        `${AUDIO_BASE}bgm_waygate.mp3`,
        `${AUDIO_BASE}bgm_haven.mp3`,
        `${AUDIO_BASE}bgm_board_b1.mp3`
      ];
    }
    if (keyOrFile === "victory") {
      return [
        `${AUDIO_BASE}bgm_victory.mp3`,
        `${AUDIO_BASE}sfx/sfx_victory.mp3`,
        `${AUDIO_BASE}bgm_title.mp3`
      ];
    }
    return [`${AUDIO_BASE}${fname}`];
  }

  function applyGainSmooth(targetVol, durationSec = 0.08) {
    if (!audioCtx || !musicGainNode) return;
    const now = audioCtx.currentTime;
    const clamped = Math.max(0, Math.min(1, targetVol));
    try {
      musicGainNode.gain.cancelScheduledValues(now);
      musicGainNode.gain.setValueAtTime(musicGainNode.gain.value, now);
      musicGainNode.gain.linearRampToValueAtTime(clamped, now + durationSec);
    } catch (_) {
      musicGainNode.gain.value = clamped;
    }
  }

  function stopCurrentSources() {
    if (activeSource) {
      try {
        activeSource.onended = null;
        activeSource.stop();
        activeSource.disconnect();
      } catch (_) {}
      activeSource = null;
    }
    if (activeMediaNode) {
      try {
        activeMediaNode.disconnect();
      } catch (_) {}
      activeMediaNode = null;
    }
    if (activeAudio) {
      try {
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.pause();
        activeAudio.removeAttribute("src");
        activeAudio.load();
      } catch (_) {}
      activeAudio = null;
    }
  }

  function loadBuffer(key) {
    if (bufferCache[key]) return Promise.resolve(bufferCache[key]);
    if (fetchInFlight[key]) return fetchInFlight[key];
    const ctx = ensureAudioCtx();
    const candidates = resolveCandidates(key);
    if (!ctx || candidates.length === 0) return Promise.resolve(null);

    const tryCandidate = (idx) => {
      if (idx >= candidates.length) return Promise.reject(new Error("Missing track"));
      return fetch(candidates[idx]).then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      }).catch(() => tryCandidate(idx + 1));
    };

    fetchInFlight[key] = tryCandidate(0)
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

  function startHtmlAudioFallback(key, loop, mySeq) {
    if (mySeq !== playSeq) return;
    const candidates = resolveCandidates(key);
    if (!candidates.length) return;
    stopCurrentSources();

    const ctx = ensureAudioCtx();
    let cIdx = 0;

    const tryPlayEl = () => {
      if (mySeq !== playSeq || cIdx >= candidates.length) return;
      const url = candidates[cIdx++];
      const el = new Audio(url);
      el.preload = "auto";
      el.loop = loop;
      const vol = isDucked ? getTargetVolume() * 0.2 : getTargetVolume();

      // Route HTML5 <audio> through Web Audio GainNode ONLY when context is running
      if (ctx && ctx.state === "running" && musicGainNode && typeof ctx.createMediaElementSource === "function") {
        try {
          const mediaNode = ctx.createMediaElementSource(el);
          mediaNode.connect(musicGainNode);
          activeMediaNode = mediaNode;
          el.volume = 1;
          el.muted = (vol <= 0);
          applyGainSmooth(vol, 0.04);
        } catch (_) {
          el.volume = Math.max(0, Math.min(1, vol));
          el.muted = (vol <= 0);
        }
      } else {
        el.volume = Math.max(0, Math.min(1, vol));
        el.muted = (vol <= 0);
      }

      el.onerror = () => {
        if (activeAudio === el) {
          if (activeMediaNode) {
            try { activeMediaNode.disconnect(); } catch (_) {}
            activeMediaNode = null;
          }
          activeAudio = null;
        }
        tryPlayEl();
      };
      activeAudio = el;
      activeKey = key;
      const p = el.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {});
      }
    };
    tryPlayEl();
  }

  function startBufferPlayback(key, buffer, loop, mySeq) {
    if (mySeq !== playSeq) return;
    const ctx = ensureAudioCtx();
    if (!ctx || !musicGainNode || !buffer) return;

    const launchNode = () => {
      if (mySeq !== playSeq) return;
      stopCurrentSources();
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = loop;
      src.connect(musicGainNode);
      src.onended = () => {
        if (activeSource === src) {
          activeSource = null;
        }
      };

      const target = isDucked ? getTargetVolume() * 0.2 : getTargetVolume();
      musicGainNode.gain.cancelScheduledValues(ctx.currentTime);
      musicGainNode.gain.setValueAtTime(0.0001, ctx.currentTime);
      src.start(0);
      musicGainNode.gain.linearRampToValueAtTime(target, ctx.currentTime + FADE_MS / 1000);

      activeSource = src;
      activeKey = key;
    };

    if (ctx.state === "suspended" || ctx.state === "interrupted") {
      ctx.resume().then(launchNode).catch(() => startHtmlAudioFallback(key, loop, mySeq));
      return;
    }
    launchNode();
  }

  function isCurrentlyPlaying() {
    if (activeSource && audioCtx && audioCtx.state === "running") return true;
    if (activeAudio && !activeAudio.paused && !activeAudio.ended) return true;
    return false;
  }

  function play(key, opts = {}) {
    const loop = opts.loop !== false;
    const candidates = resolveCandidates(key);
    if (!candidates.length) return;

    const ctx = ensureAudioCtx();
    if (ctx && (ctx.state === "suspended" || ctx.state === "interrupted")) {
      ctx.resume().catch(() => {});
    }

    if (activeKey === key && isCurrentlyPlaying()) {
      syncVolume();
      return;
    }

    const mySeq = ++playSeq;
    activeKey = key;
    activeLoop = loop;

    const titleTag = document.getElementById("title-bgm");
    if (titleTag && !titleTag.paused) {
      try { titleTag.pause(); } catch (_) {}
    }

    // Single-path playback: never start HTML5 <audio> and then kill it mid-play with BufferSource!
    if (ctx && bufferCache[key]) {
      startBufferPlayback(key, bufferCache[key], loop, mySeq);
      return;
    }

    if (ctx) {
      loadBuffer(key).then((buf) => {
        if (mySeq !== playSeq) return;
        if (buf) {
          startBufferPlayback(key, buf, loop, mySeq);
        } else {
          // e.g. file:// local open where fetch() is blocked -> use HTML5 <audio>
          startHtmlAudioFallback(key, loop, mySeq);
        }
      });
    } else {
      startHtmlAudioFallback(key, loop, mySeq);
    }
  }

  function stop() {
    playSeq++;
    stopCurrentSources();
    activeKey = null;
  }

  function applyMediaVol(el, vol, isGainRouted = false) {
    if (!el) return;
    try {
      el.volume = isGainRouted ? 1 : Math.max(0, Math.min(1, vol));
      el.muted = (vol <= 0);
    } catch (_) {}
  }

  function resumeAllContexts() {
    const ctx = ensureAudioCtx();
    const retryIfSilent = () => {
      if (activeKey && !isCurrentlyPlaying() && getTargetVolume() > 0) {
        const keyToResume = activeKey;
        const loopToResume = activeLoop;
        activeKey = null;
        play(keyToResume, { loop: loopToResume });
      }
      if (activeAudio && activeAudio.paused && activeKey && getTargetVolume() > 0) {
        activeAudio.play().catch(() => {});
      }
    };
    if (ctx && (ctx.state === "suspended" || ctx.state === "interrupted")) {
      ctx.resume().then(retryIfSilent).catch(retryIfSilent);
    } else {
      retryIfSilent();
    }
    if (typeof window.preloadCustomSfx === "function") {
      window.preloadCustomSfx();
    }
  }

  function syncVolume() {
    const vol = getTargetVolume();
    const sfxVol = getTargetSfxVolume();
    const effective = isDucked ? vol * 0.2 : vol;

    if (audioCtx && musicGainNode) {
      applyGainSmooth(effective, 0.05);
    }
    applyMediaVol(activeAudio, effective, Boolean(activeMediaNode));
    applyMediaVol(document.getElementById("title-bgm"), 0);
    // Cut-in videos strictly follow SFX volume / sfxMuted (decoupled from Music Mute!)
    applyMediaVol(document.getElementById("cutinVideo") || document.getElementById("cutin-video"), sfxVol);
    applyMediaVol(document.getElementById("defeat-recovery-video"), 0);

    if (vol > 0 && activeKey && !isCurrentlyPlaying()) {
      const k = activeKey;
      const lp = activeLoop;
      activeKey = null;
      play(k, { loop: lp });
    }
  }

  function setDucked(ducked) {
    isDucked = Boolean(ducked);
    syncVolume();
  }

  function preloadBoardAndBattle(boardIndex) {
    const b = Math.min(5, Math.max(1, Number(boardIndex || 1)));
    loadBuffer(`board_b${b}`);
    loadBuffer(`battle_b${b}`);
    loadBuffer("waygate_haven");
    loadBuffer("victory");
    if (b === 5) {
      loadBuffer("boss_b5_p1");
      loadBuffer("boss_b5_p2");
    } else {
      loadBuffer(`boss_b${b}`);
    }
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

  window.addEventListener("pointerdown", resumeAllContexts, { passive: true });
  window.addEventListener("touchend", resumeAllContexts, { passive: true });
  window.addEventListener("click", resumeAllContexts, { passive: true });
  window.addEventListener("focus", resumeAllContexts);
  window.addEventListener("pageshow", resumeAllContexts);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) resumeAllContexts();
  });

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
    resumeAllContexts,
    playBoardBgm,
    playCombatBgm,
    preloadBoardAndBattle,
    getActiveKey: () => activeKey
  };
})();

window.AudioEngine = AudioEngine;
