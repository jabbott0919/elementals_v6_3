// combat.js — Elementals v7.0.18 Open-Arena Turn-Based Combat Engine (540x960 Portrait, Action Menu Tree, Overhead Bars, Primer Pulse, Bestiary & Character Sheet Modals)

const CombatEngine = (() => {
  
  const SUPERBOSS_DIALOGUE_FALLBACKS = {
    sb_01_ignis_prime: {
      INTRO: "You dragged a blinding spark from the lower realms and dared wake the sun. Kneel before the pyre that purified empires—or be reduced to ash.",
      P2: "Enough. I have held back the corona for too long. Look upon the fallen sun—unveiled, and burning.",
      DEFEAT: "The flame... grows cold. Carry this halo well, mortals... it was never meant for trembling hands."
    },
    sb_02_avaros: {
      INTRO: "Rubies and spilled blood... a familiar fragrance. You come seeking my crown? Then bleed upon the gold, and prove you deserve to keep it.",
      P2: "Thieves! Vermin! This hoard is woven into my very scales. Now watch as the mountain melts around you!",
      DEFEAT: "My scales... dim... take the crown, then... see how heavy gold becomes when the dark closes in..."
    },
    sb_03_chronos_null: {
      INTRO: "Three threads of borrowed fate, knotted at the fourth crossroads. You think yourself clever for bending the die? Let us see how well you move when time itself stops.",
      P2: "No. The second must not advance. I sealed the fracture when the keystone fell—and I will lock you inside it forever.",
      DEFEAT: "The pendulum... swings again. The gears yield... to the next... second..."
    },
    sb_00_orin: {
      INTRO: "Set down your packs and show me everything you've learned—meals, gemstones, constellations, and every ounce of your bond. Before I ever poured tea in that study, I turned all ten spokes of the First Wheel.",
      P2: "Magnificent! You haven't cracked under a single spoke yet. Then hold your wards fast, Elementals—let us see how you weather the entire Wheel turning at once!",
      DEFEAT: "Hah… breathtaking. Not even the old Pantheon stood through all ten elements without flinching. Come back inside before the kettle goes cold—the teacup is yours."
    },
    sb_04_primordial_zero: {
      INTRO: "I am the silence left where the keystone used to speak. Eight elements kneel in the void—and you stand before the wound that will swallow them all.",
      P2: "Your resolve does not crack... fascinating. Then endure the weight of an eclipse that has no dawn!",
      DEFEAT: "The wound... closes. For now... the eight remain bound... but the dark remembers your names..."
    }
  };
    const SB_VIDEO_PREFIX = {
    sb_00_orin: "sb_00",
    sb_01_ignis_prime: "sb_01",
    sb_02_avaros: "sb_02",
    sb_03_chronos_null: "sb_03",
    sb_04_primordial_zero: "sb_04"
  };

  function playSuperbossCutin(sbId, kind, fallbackLabel, onDone) {
    const key = String(sbId || "").toLowerCase();
    const prefix = SB_VIDEO_PREFIX[key];
    if (!prefix) { if (typeof onDone === "function") onDone(); return; }
    const vidSrc = `assets/videos/${prefix}_${kind}.mp4`;
    const overlay = document.getElementById("cutinOverlay") || document.getElementById("cutin-overlay");
    const video = document.getElementById("cutinVideo") || document.getElementById("cutin-video");
    const label = document.getElementById("cutin-label");
    const npcStage = document.getElementById("cutin-npc-stage");
    const dlgCard = document.getElementById("cutin-dialogue-card");
    if (!overlay || !video) { if (typeof onDone === "function") onDone(); return; }

    let finished = false;
    const cleanup = () => {
      if (finished) return;
      finished = true;
      video.onended = null;
      video.onerror = null;
      video.pause();
      video.removeAttribute("src");
      video.load();
      overlay.onclick = null;
      if (window.AudioEngine) {
        if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts();
        if (typeof window.AudioEngine.setDucked === "function") window.AudioEngine.setDucked(false);
      }
      overlay.style.opacity = "0";
      setTimeout(() => {
        overlay.classList.add("hidden");
        overlay.style.display = "none";
        if (npcStage) { npcStage.classList.add("hidden"); npcStage.style.display = "none"; }
        if (dlgCard) { dlgCard.classList.add("hidden"); dlgCard.style.display = "none"; }
        if (typeof onDone === "function") onDone();
      }, 150);
    };

    if (npcStage) { npcStage.classList.add("hidden"); npcStage.style.display = "none"; }
    if (dlgCard) { dlgCard.classList.add("hidden"); dlgCard.style.display = "none"; }
    if (label) label.textContent = fallbackLabel || "";

    const sd = getSave();
    const sfxGain = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    const shouldMute = Boolean((sd && sd.audioMuted) || sfxGain <= 0);
    if (window.AudioEngine && typeof window.AudioEngine.setDucked === "function") {
      window.AudioEngine.setDucked(true);
    }
    video.style.display = "block";
    video.style.opacity = "1";
    video.volume = sfxGain;
    video.muted = shouldMute;
    video.defaultMuted = shouldMute;
    video.playsInline = true;
    video.src = vidSrc;
    video.load();

    overlay.classList.remove("hidden");
    overlay.style.display = "flex";
    overlay.style.transition = "opacity 0.3s ease";
    overlay.style.opacity = "1";

    const fadeCtrl = typeof window.attachUnifiedCutinFade === "function"
      ? window.attachUnifiedCutinFade({ overlay, video, onComplete: cleanup })
      : null;

    video.onended = () => {
      if (fadeCtrl && !fadeCtrl.isFading()) fadeCtrl.triggerFadeOut();
      else if (!fadeCtrl) cleanup();
    };
    video.onerror = () => {
      if (key === "sb_00_orin" && npcStage && dlgCard && !finished) {
        video.pause();
        video.style.display = "none";
        npcStage.classList.remove("hidden");
        npcStage.style.display = "flex";
        const img = npcStage.querySelector("img");
        if (img) {
          const orinPortraits = ["assets/enemies/boss_sb_00_orin.png", "assets/npc/npc_orin.png", "assets/npc/orin.png", "assets/npcs/npc_orin.png", "assets/other_realm/orin.png"];
          let pIdx = 1;
          img.onerror = () => { if (pIdx < orinPortraits.length) img.src = orinPortraits[pIdx++]; };
          img.src = orinPortraits[0];
        }
        const phaseMap = { intro: "INTRO", ult: "P2", defeat: "DEFEAT" };
        const phaseKey = phaseMap[String(kind || "").toLowerCase()] || "INTRO";
        const lineTxt = getSuperbossLine(key, phaseKey) || fallbackLabel || "";
        const spkEl = document.getElementById("cutin-speaker-badge");
        const brkEl = document.getElementById("cutin-bark-text");
        dlgCard.classList.remove("hidden", "dock-bottom");
        dlgCard.style.display = "flex";
        if (spkEl) spkEl.textContent = (fallbackLabel || "ARCHIVIST ORIN — FIRST SOVEREIGN").toUpperCase();
        if (brkEl) brkEl.textContent = `"${lineTxt}"`;
        if (typeof window.syncCutinScrollArrows === "function") window.syncCutinScrollArrows();
        setTimeout(cleanup, 2600);
        return;
      }
      cleanup();
    };
    overlay.onclick = null;

    const p = video.play();
    if (p && typeof p.catch === "function") {
      p.catch((err) => {
        if (finished) return;
        if (err && err.name === "AbortError") return;
        if (!shouldMute) {
          video.muted = true;
          video.play().catch(cleanup);
        } else {
          cleanup();
        }
      });
    }
  }

  const SB_LINE_PREFIX = {
    sb_00_orin: "SB00",
    sb_01_ignis_prime: "SB01",
    sb_02_avaros: "SB02",
    sb_03_chronos_null: "SB03",
    sb_04_primordial_zero: "SB04"
  };
  const REALM_BOSS_VOICE_IDS = {
    1: {
      INTRO: "dia_060", P2: "dia_061", DEFEAT: "dia_062", csvIntro: "DIA_060", csvP2: "DIA_061", csvDefeat: "DIA_062",
      fbIntro: "Who dares tread upon my ancient roots? The Verdant Wilds shall claim your bones!",
      fbP2: "My bark cracks... yet the forest's wrath only grows!",
      fbDefeat: "The canopy... parts... pass onward, seedlings of flame..."
    },
    2: {
      INTRO: "dia_066", P2: "dia_067", DEFEAT: "dia_068", csvIntro: "DIA_066", csvP2: "DIA_067", csvDefeat: "DIA_068",
      fbIntro: "Intruders in the Crystalline Caverns! Your blood will freeze before you take another step!",
      fbP2: "You dare shatter my scales?! Feel the glacial tempest!",
      fbDefeat: "My frost... melts... the deep caverns are yours..."
    },
    3: {
      INTRO: "dia_072", P2: "dia_073", DEFEAT: ["ia_074", "dia_074"], csvIntro: "DIA_072", csvP2: "DIA_073", csvDefeat: "DIA_074",
      fbIntro: "THOSE WHO ENTER THE ASHEN CALDERA SHALL BE REDUCED TO CINDERS!",
      fbP2: "MY CORE OVERLOADS! BURN IN ETERNAL MAGMA!",
      fbDefeat: "THE FLAMES... COOL... THE CITADEL AWAITS ABOVE..."
    },
    4: {
      INTRO: "dia_078", P2: "dia_079", DEFEAT: "dia_080", csvIntro: "DIA_078", csvP2: "DIA_079", csvDefeat: "DIA_080",
      fbIntro: "None cross the Celestial Skylands without my leave! Perish in the hurricane!",
      fbP2: "The tempest answers my call! Taste sovereign lightning!",
      fbDefeat: "My wings... falter... the Void Citadel lies open before you..."
    },
    5: {
      INTRO: "dia_084", P2: "dia_085", DEFEAT: "dia_086", csvIntro: "DIA_084", csvP2: "DIA_085", csvDefeat: "DIA_086",
      fbIntro: "So, the little sparks reach my throne. Kneel before the Void, and know oblivion!",
      fbP2: "Enough! I cast aside this mortal shell—behold the true abyss of The Void Citadel!",
      fbDefeat: "Impossible... the light... burns even in the void..."
    }
  };

  function resolveRealmBossVoiceSpec(bossUnit, fallbackBoardIdx = 1) {
    const cKey = String((bossUnit && (bossUnit.canonical_key || bossUnit.enemy_id || bossUnit.entity_id)) || "").toUpperCase();
    const m = cKey.match(/BOSS_B([1-5])/);
    const b = m ? Number(m[1]) : Math.min(5, Math.max(1, Number(fallbackBoardIdx || 1)));
    const spec = REALM_BOSS_VOICE_IDS[b] || REALM_BOSS_VOICE_IDS[1];
    const getCleanBark = (csvKey, fbTxt) => {
      const raw = typeof window.getDialogueLine === "function" ? window.getDialogueLine(csvKey, fbTxt) : fbTxt;
      // Guard Board 4 Gryphon against any swapped Caldera/Magma CSV line
      if (b === 4 && /CALDERA|MAGMA|CINDERS/i.test(String(raw || ""))) return fbTxt;
      return raw || fbTxt;
    };
    return {
      boardNum: b,
      voiceIntro: spec.INTRO,
      voiceP2: spec.P2,
      voiceDefeat: spec.DEFEAT,
      textIntro: getCleanBark(spec.csvIntro, spec.fbIntro),
      textP2: getCleanBark(spec.csvP2, spec.fbP2),
      textDefeat: getCleanBark(spec.csvDefeat, spec.fbDefeat)
    };
  }

  function getSuperbossLine(sbId, phase) {
    const key = String(sbId || "").toLowerCase();
    const prefix = SB_LINE_PREFIX[key];
    const fb = (SUPERBOSS_DIALOGUE_FALLBACKS[key] && SUPERBOSS_DIALOGUE_FALLBACKS[key][phase]) || "";
    if (!prefix) return fb;
    if (typeof window.getDialogueLine === "function") {
      return window.getDialogueLine(`${prefix}_${phase}`, fb);
    }
    return fb;
  }

  const ELEMENT_MATRIX = {
    Fire:      { Wind: 1.5, Dark: 1.5, Water: 0.5, Earth: 0.5 },
    Water:     { Fire: 1.5, Earth: 1.5, Wind: 0.5, Lightning: 0.5 },
    Earth:     { Fire: 1.5, Lightning: 1.5, Water: 0.5, Void: 0.5 },
    Wind:      { Water: 1.5, Void: 1.5, Fire: 0.5, Lightning: 0.5 },
    Lightning: { Water: 1.5, Wind: 1.5, Earth: 0.5, Dark: 0.5 },
    Holy:      { Dark: 1.5, Void: 1.5 },
    Dark:      { Holy: 1.5, Lightning: 1.5, Fire: 0.5 },
    Void:      { Earth: 1.5, Holy: 1.5, Wind: 0.5 },
    // Ascendant elements: 3 strengths (1.5x), 0 weaknesses (1.0x vs rest)
    Ice:       { Fire: 1.5, Earth: 1.5, Wind: 1.5 },
    Radiation: { Holy: 1.5, Dark: 1.5, Void: 1.5 }
  };

  const MAX_ELEMENTAL_RES = 0.70;

  let state = {
    active: false,
    type: "BATTLE",
    boardIndex: 1,
    tileId: 1,
    round: 1,
    speedMult: 1,
    arena: null,
    turnQueue: [],
    turnIndex: 0,
    enemies: [],
    selectedTargetIdx: 0,
    selectedAllyIdx: 0,
    phase: "IDLE", // "IDLE" | "HERO_INPUT" | "ENEMY_TURN" | "VICTORY" | "DEFEAT"
    menuMode: "ROOT", // "ROOT" | "ACTION" | "ATTACK" | "SPELLS" | "LIMIT" | "ITEMS" | "ALLY_TARGET"
    pendingAllyAction: null, // { kind: "SPELL" | "ITEM", payload: ... }
    pendingEnemyAction: null,
    battleLogHistory: [],
    actionCalloutTimer: null,
    onVictory: null,
    onDefeat: null,
    malakorPhase2Triggered: false
  };

  function getCosmeticPassives() {
    if (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function") {
      return window.AchievementSystem.getEquippedCosmeticPassives(getSave()).stats || {};
    }
    return {};
  }

  function getMealStats() {
    const sd = getSave();
    return (sd && sd.activeMealBuff && sd.activeMealBuff.stats && typeof sd.activeMealBuff.stats === "object")
      ? sd.activeMealBuff.stats
      : {};
  }

  function getPartyShieldBonusMult() {
    const cp = getCosmeticPassives();
    const meal = getMealStats();
    return 1 + (Number(cp.shieldPct || 0) + Number(meal.shield_pct || 0)) / 100;
  }

  function getTables() {
    return (window.GameData && window.GameData.tables) || {};
  }

  function getSave() {
    return window.saveData || window.GameState;
  }

  function waitForActiveVoice(cb) {
    if (typeof window.waitForVoiceLine === "function") {
      window.waitForVoiceLine().then(() => {
        if (typeof cb === "function") cb();
      }).catch(() => {
        if (typeof cb === "function") cb();
      });
    } else if (typeof cb === "function") {
      cb();
    }
  }


  function roll1d20() {
    return Math.floor(Math.random() * 20) + 1;
  }

  function delayMs(ms) {
    const paceMap = { 1: 3.0, 2: 1.8, 3: 1.15, 4: 0.68 };
    const mult = paceMap[state.speedMult] || 3.0;
    return Math.max(180, Math.round(Number(ms || 0) * mult));
  }

  function getActionMenuHost() {
    const shell = document.getElementById("game-shell") || document.getElementById("ui-combat") || document.body;
    let win = document.getElementById("combat-action-window");
    if (!win && shell) {
      win = document.createElement("div");
      win.id = "combat-action-window";
      win.className = "combat-action-floating-window hidden";
      shell.appendChild(win);
    }
    return win;
  }

  function hideActionMenuHost() {
    const win = document.getElementById("combat-action-window");
    if (win) {
      win.innerHTML = "";
      win.classList.add("hidden");
    }
  }

  function closeAllMenus() {
    state.menuMode = "ROOT";
    state.pendingAllyAction = null;
    state.pendingEnemyAction = null;
    hideActionMenuHost();
  }

  function showActionCallout(text) {
    const el = document.getElementById("combat-callout-pill");
    if (!el || !text) return;
    if (state.actionCalloutTimer) {
      clearTimeout(state.actionCalloutTimer);
      state.actionCalloutTimer = null;
    }
    el.textContent = text;
    el.classList.remove("hidden", "fade-out");
    el.style.display = "block";
    state.actionCalloutTimer = setTimeout(() => {
      el.classList.add("fade-out");
      setTimeout(() => {
        if (!el.classList.contains("fade-out")) return;
        el.classList.add("hidden");
        el.style.display = "none";
      }, 280);
    }, delayMs(1450));
  }

  let combatAudioCtx = null;
  function getCombatAudioCtx() {
    const sd = getSave();
    if (sd && (sd.audioMuted || sd.sfxMuted)) return null;
    try {
      if (typeof window.getSharedAudioCtx === "function") {
        const shared = window.getSharedAudioCtx();
        if (shared) {
          combatAudioCtx = shared;
          return combatAudioCtx;
        }
      }
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!combatAudioCtx) combatAudioCtx = new Ctx();
      if (combatAudioCtx.state === "suspended" || combatAudioCtx.state === "interrupted") combatAudioCtx.resume().catch(() => {});
      return combatAudioCtx;
    } catch (_) {
      return null;
    }
  }

  function playNoiseBurst(ctx, durationSec, filterType, startFreq, endFreq, gainPeak, delaySec = 0) {
    const sampleRate = ctx.sampleRate || 44100;
    const len = Math.max(1, Math.floor(sampleRate * durationSec));
    const buf = ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    const t0 = ctx.currentTime + delaySec;
    filter.frequency.setValueAtTime(startFreq, t0);
    if (endFreq && endFreq !== startFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + durationSec);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t0);
    const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    if (sfxMult <= 0) return;
    gain.gain.linearRampToValueAtTime(Math.max(0.001, gainPeak * sfxMult), t0 + Math.min(0.025, durationSec * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + durationSec);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0);
    src.stop(t0 + durationSec + 0.01);
  }

  function playHeroAttackSfx(heroId) {
    const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    if (sfxMult <= 0) return;
    const hidKey = String(heroId || "mal").toLowerCase().replace(/^hero_/, "");
    if (typeof window.tryPlayCustomSfxMp3 === "function" && !playHeroAttackSfx._inFallback) {
      window.tryPlayCustomSfxMp3(`sfx_atk_${hidKey}`, () => {
        playHeroAttackSfx._inFallback = true;
        try { playHeroAttackSfx(heroId); } finally { playHeroAttackSfx._inFallback = false; }
      });
      return;
    }
    const ctx = getCombatAudioCtx();
    if (!ctx) return;
    const hid = String(heroId || "").toLowerCase();
    const t0 = ctx.currentTime;

    if (hid === "mal") {
      // Slashing: sharp blade air-cut + metallic ring
      playNoiseBurst(ctx, 0.16, "bandpass", 2400, 780, 0.24, 0);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(920, t0);
      osc.frequency.exponentialRampToValueAtTime(240, t0 + 0.15);
      g.gain.setValueAtTime(0.11 * sfxMult, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.17);
    } else if (hid === "lambchop") {
      // Slicing: twin quick high-edge slices + shadowy shimmer
      playNoiseBurst(ctx, 0.11, "highpass", 2800, 1200, 0.20, 0);
      playNoiseBurst(ctx, 0.12, "bandpass", 3400, 1100, 0.18, 0.06);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1180, t0 + 0.03);
      osc.frequency.exponentialRampToValueAtTime(360, t0 + 0.17);
      g.gain.setValueAtTime(0.09 * sfxMult, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0 + 0.03);
      osc.stop(t0 + 0.19);
    } else if (hid === "gen") {
      // Whooshing: sweeping gale/arrow wind rush
      playNoiseBurst(ctx, 0.24, "bandpass", 420, 1650, 0.22, 0);
      playNoiseBurst(ctx, 0.14, "bandpass", 1500, 520, 0.14, 0.08);
    } else if (hid === "beefstew") {
      // Loud thud: deep sub-bass slam + heavy low-mid punch
      playNoiseBurst(ctx, 0.16, "lowpass", 480, 90, 0.28, 0);
      const sub = ctx.createOscillator();
      const g = ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(150, t0);
      sub.frequency.exponentialRampToValueAtTime(34, t0 + 0.28);
      g.gain.setValueAtTime(0.34 * sfxMult, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.30);
      sub.connect(g);
      g.connect(ctx.destination);
      sub.start(t0);
      sub.stop(t0 + 0.31);
    } else {
      playNoiseBurst(ctx, 0.15, "bandpass", 1800, 600, 0.20, 0);
    }
  }

  function playSpellCastSfx(element = "Fire") {
    const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    if (sfxMult <= 0) return;
    const elKey = String(element || "Fire").toLowerCase();
    if (typeof window.tryPlayCustomSfxMp3 === "function" && !playSpellCastSfx._inFallback) {
      window.tryPlayCustomSfxMp3(`sfx_elem_${elKey}`, () => {
        playSpellCastSfx._inFallback = true;
        try { playSpellCastSfx(element); } finally { playSpellCastSfx._inFallback = false; }
      });
      return;
    }
    const ctx = getCombatAudioCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const el = String(element || "Fire").toLowerCase();

    playNoiseBurst(ctx, 0.22, "bandpass", 700, 2200, 0.16, 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    if (el === "fire" || el === "radiation") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(260, t0);
      osc.frequency.exponentialRampToValueAtTime(620, t0 + 0.22);
    } else if (el === "water" || el === "ice") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, t0);
      osc.frequency.exponentialRampToValueAtTime(1040, t0 + 0.22);
    } else if (el === "lightning" || el === "wind") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(880, t0);
      osc.frequency.exponentialRampToValueAtTime(1480, t0 + 0.18);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(390, t0);
      osc.frequency.exponentialRampToValueAtTime(780, t0 + 0.24);
    }
    g.gain.setValueAtTime(0.11 * sfxMult, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.25);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.26);
  }

  function playHitConfirmSfx(isCrit = false, isSuperCrit = false) {
    const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    if (sfxMult <= 0) return;
    const hitKey = isSuperCrit ? "sfx_crit_super" : (isCrit ? "sfx_crit_normal" : "sfx_hit_normal");
    if (typeof window.tryPlayCustomSfxMp3 === "function" && !playHitConfirmSfx._inFallback) {
      window.tryPlayCustomSfxMp3(hitKey, () => {
        playHitConfirmSfx._inFallback = true;
        try { playHitConfirmSfx(isCrit, isSuperCrit); } finally { playHitConfirmSfx._inFallback = false; }
      });
      return;
    }
    const ctx = getCombatAudioCtx();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = isCrit ? "square" : "triangle";
    osc.frequency.setValueAtTime(isCrit ? 520 : 280, t0);
    osc.frequency.exponentialRampToValueAtTime(95, t0 + 0.11);
    g.gain.setValueAtTime((isCrit ? 0.12 : 0.08) * sfxMult, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.13);
  }

  function triggerHeroFlash(hero) {
    if (!hero) return;
    const slot = document.querySelector(`.hero-slot[data-hero-id="${hero.id}"]`);
    if (!slot) return;
    slot.classList.remove("hero-flash");
    void slot.offsetWidth;
    slot.classList.add("hero-flash");
    setTimeout(() => slot.classList.remove("hero-flash"), delayMs(360));
  }

  function triggerEnemyHitFlash(enemy) {
    if (!enemy) return;
    const slot = document.querySelector(`.enemy-slot[data-uid="${enemy.uid}"]`);
    if (!slot) return;
    slot.classList.remove("enemy-hit-flash");
    void slot.offsetWidth;
    slot.classList.add("enemy-hit-flash");
    setTimeout(() => slot.classList.remove("enemy-hit-flash"), delayMs(360));
  }

  function ensureCodeVfxStyles() {
    if (document.getElementById("el-code-vfx-styles")) return;
    const st = document.createElement("style");
    st.id = "el-code-vfx-styles";
    st.textContent = `
      .el-vfx-layer {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 110px;
        height: 110px;
        transform: translate(-50%, -50%);
        pointer-events: none;
        z-index: 60;
        overflow: visible;
      }
      .el-vfx-particle {
        position: absolute;
        left: 50%;
        top: 50%;
        border-radius: 50%;
        pointer-events: none;
        will-change: transform, opacity;
        animation: elVfxBurst var(--dur, 520ms) cubic-bezier(0.16, 0.84, 0.32, 1) forwards;
      }
      @keyframes elVfxBurst {
        0% { transform: translate(-50%, -50%) translate(0px, 0px) scale(0.45) rotate(0deg); opacity: 1; }
        70% { opacity: 0.95; }
        100% { transform: translate(-50%, -50%) translate(var(--dx, 0px), var(--dy, 0px)) scale(var(--sc, 1.1)) rotate(var(--rot, 0deg)); opacity: 0; }
      }
      .el-vfx-ring {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 3px solid var(--clr, #38bdf8);
        transform: translate(-50%, -50%) scale(0.3);
        box-shadow: 0 0 12px var(--clr, #38bdf8);
        animation: elVfxRing var(--dur, 480ms) ease-out forwards;
      }
      @keyframes elVfxRing {
        0% { transform: translate(-50%, -50%) scale(0.25); opacity: 1; }
        100% { transform: translate(-50%, -50%) scale(3.2); opacity: 0; }
      }
      .el-vfx-slash {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 92px;
        height: 6px;
        border-radius: 999px;
        background: linear-gradient(90deg, transparent, #fff, var(--clr, #f8fafc), transparent);
        box-shadow: 0 0 14px var(--clr, #fde047);
        transform: translate(-50%, -50%) rotate(var(--ang, -38deg)) scaleX(0.15);
        animation: elVfxSlash 320ms cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
      }
      @keyframes elVfxSlash {
        0% { transform: translate(-50%, -50%) rotate(var(--ang, -38deg)) scaleX(0.15) scaleY(0.6); opacity: 0.2; }
        45% { transform: translate(-50%, -50%) rotate(var(--ang, -38deg)) scaleX(1.18) scaleY(1.35); opacity: 1; }
        100% { transform: translate(-50%, -50%) rotate(var(--ang, -38deg)) scaleX(1.35) scaleY(0.1); opacity: 0; }
      }
      .el-vfx-bolt {
        position: absolute;
        left: 50%;
        top: -90px;
        width: 34px;
        height: 155px;
        transform: translateX(-50%);
        animation: elVfxBolt 320ms ease-out forwards;
      }
      @keyframes elVfxBolt {
        0% { opacity: 0; transform: translateX(-50%) scaleY(0.7); }
        25% { opacity: 1; transform: translateX(-50%) scaleY(1.05); }
        60% { opacity: 0.85; }
        100% { opacity: 0; transform: translateX(-50%) scaleY(1.1); }
      }
      .el-vfx-pillar {
        position: absolute;
        left: 50%;
        bottom: 10%;
        width: 44px;
        height: 170px;
        transform: translateX(-50%);
        background: linear-gradient(180deg, transparent, var(--clr, #fde047) 40%, #ffffff 80%, transparent);
        filter: blur(1px);
        animation: elVfxPillar 520ms ease-out forwards;
      }
      @keyframes elVfxPillar {
        0% { opacity: 0; transform: translateX(-50%) scaleX(0.35); }
        30% { opacity: 0.95; transform: translateX(-50%) scaleX(1.15); }
        100% { opacity: 0; transform: translateX(-50%) scaleX(1.6); }
      }
      .el-vfx-reticle {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 58px;
        height: 58px;
        border: 2px solid #7dd3fc;
        border-radius: 50%;
        transform: translate(-50%, -50%) scale(1.7);
        box-shadow: 0 0 12px #38bdf8, inset 0 0 10px rgba(125,211,252,0.5);
        animation: elVfxReticle 380ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .el-vfx-reticle::before, .el-vfx-reticle::after {
        content: "";
        position: absolute;
        background: #e0f2fe;
      }
      .el-vfx-reticle::before { left: 50%; top: -8px; bottom: -8px; width: 2px; transform: translateX(-50%); }
      .el-vfx-reticle::after  { top: 50%; left: -8px; right: -8px; height: 2px; transform: translateY(-50%); }
      @keyframes elVfxReticle {
        0% { transform: translate(-50%, -50%) scale(1.8) rotate(45deg); opacity: 0.25; }
        55% { transform: translate(-50%, -50%) scale(0.85) rotate(0deg); opacity: 1; }
        100% { transform: translate(-50%, -50%) scale(0.55) rotate(0deg); opacity: 0; }
      }
      .el-vfx-shake {
        animation: elVfxShake 260ms ease-in-out !important;
      }
      @keyframes elVfxShake {
        0%, 100% { margin-left: 0; margin-top: 0; }
        25% { margin-left: -6px; margin-top: 2px; }
        50% { margin-left: 6px; margin-top: -3px; }
        75% { margin-left: -3px; margin-top: 2px; }
      }
      #combat-limit-ready-layer { display: none !important; }
      .el-lb-screen-flash {
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 75;
        opacity: 0;
        animation: elLbScreenFlash var(--lb-dur, 440ms) cubic-bezier(0.16, 0.84, 0.32, 1) forwards;
      }
      .el-lb-screen-flash.tier-1 {
        background: radial-gradient(circle at 50% 50%, rgba(253, 224, 71, 0.10) 30%, rgba(245, 158, 11, 0.42) 100%);
        box-shadow: inset 0 0 44px rgba(250, 204, 21, 0.65);
      }
      .el-lb-screen-flash.tier-2 {
        background: radial-gradient(circle at 50% 50%, rgba(125, 211, 252, 0.14) 28%, rgba(56, 189, 248, 0.46) 78%, rgba(250, 204, 21, 0.52) 100%);
        box-shadow: inset 0 0 56px rgba(56, 189, 248, 0.72), inset 0 0 22px rgba(250, 204, 21, 0.65);
      }
      .el-lb-screen-flash.tier-3 {
        background: radial-gradient(circle at 50% 50%, rgba(245, 208, 254, 0.18) 24%, rgba(217, 70, 239, 0.48) 76%, rgba(250, 204, 21, 0.60) 100%);
        box-shadow: inset 0 0 68px rgba(232, 121, 249, 0.82), inset 0 0 28px rgba(253, 224, 71, 0.75);
      }
      @keyframes elLbScreenFlash {
        0% { opacity: 0.05; }
        22% { opacity: 1; }
        100% { opacity: 0; }
      }
      .el-lb-bar-pulse {
        animation: elLbBarPulse 620ms ease-out;
      }
      @keyframes elLbBarPulse {
        0% { filter: brightness(1); transform: scale(1); }
        35% { filter: brightness(1.65) drop-shadow(0 0 12px #fde047); transform: scale(1.05); }
        100% { filter: brightness(1); transform: scale(1); }
      }
      .el-lb-screen-flash { z-index: 95 !important; }
      .hero-lb-ready-pill {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 1px 5px;
        border-radius: 999px;
        font-size: 0.56rem;
        font-weight: 900;
        letter-spacing: 0.4px;
        color: #090d16;
        background: linear-gradient(180deg, #fef08a, #f59e0b);
        border: 1px solid #ffffff;
        box-shadow: 0 0 8px rgba(250, 204, 21, 0.85);
        animation: elLbReadyPulse 1.15s ease-in-out infinite;
        white-space: nowrap;
      }
      .hero-lb-ready-pill.t2 { background: linear-gradient(180deg, #bae6fd, #38bdf8); color: #082f49; box-shadow: 0 0 9px rgba(56, 189, 248, 0.9); }
      .hero-lb-ready-pill.t3 { background: linear-gradient(180deg, #f5d0fe, #e879f9); color: #3b0764; box-shadow: 0 0 11px rgba(232, 121, 249, 0.95); }
      @keyframes elLbReadyPulse {
        0%, 100% { transform: scale(1); filter: brightness(1); }
        50% { transform: scale(1.08); filter: brightness(1.18); }
      }
      .enemy-target-gold-arrow {
        position: absolute;
        left: 50%;
        top: -26px;
        transform: translateX(-50%);
        pointer-events: none;
        z-index: 55;
        filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.92)) drop-shadow(0 0 10px rgba(250, 204, 21, 0.9));
        animation: elGoldTargetBob 0.82s ease-in-out infinite;
      }
      @keyframes elGoldTargetBob {
        0%, 100% { transform: translate(-50%, 0px) scale(1); }
        50% { transform: translate(-50%, -8px) scale(1.08); }
      }
      .status-split-strip {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 3px;
        margin-top: 2px;
      }
      .status-group-cluster {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 2px;
      }
      .status-group-divider {
        width: 1px;
        height: 13px;
        background: rgba(148, 163, 184, 0.45);
        margin: 0 2px;
      }
      .st-icon-chip {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 1px 4px;
        border-radius: 6px;
        font-size: 0.60rem;
        font-weight: 800;
        line-height: 1.1;
        cursor: pointer;
        pointer-events: auto;
        user-select: none;
        transition: transform 0.1s ease;
      }
      .st-icon-chip:active { transform: scale(0.92); }
      .st-icon-chip.is-buff {
        background: rgba(6, 78, 59, 0.88);
        border: 1px solid #34d399;
        color: #d1fae5;
        box-shadow: 0 0 5px rgba(52, 211, 153, 0.35);
      }
      .st-icon-chip.is-debuff {
        background: rgba(127, 29, 29, 0.90);
        border: 1px solid #f87171;
        color: #fee2e2;
        box-shadow: 0 0 5px rgba(248, 113, 113, 0.38);
      }
      .st-icon-chip .st-t {
        font-size: 0.52rem;
        opacity: 0.92;
      }
      .el-status-popover {
        position: fixed;
        inset: 0;
        z-index: 165;
        background: rgba(2, 6, 23, 0.62);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .el-status-popover.hidden { display: none !important; }
      .el-status-pop-card {
        width: 100%;
        max-width: 340px;
        border-radius: 12px;
        background: linear-gradient(180deg, #0f172a, #090d16);
        border: 1.5px solid #38bdf8;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.88);
        padding: 11px 13px;
        color: #f8fafc;
      }
      .el-status-pop-card.is-buff { border-color: #34d399; }
      .el-status-pop-card.is-debuff { border-color: #f87171; }
      .loot-battle-log-wrap {
        margin-top: 8px;
        margin-bottom: 8px;
        border-radius: 10px;
        border: 1px solid #334155;
        background: rgba(2, 6, 23, 0.82);
        overflow: hidden;
      }
      .loot-battle-log-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 9px;
        background: rgba(30, 41, 59, 0.85);
        border-bottom: 1px solid #334155;
        font-size: 0.68rem;
        font-weight: 900;
        color: #fde047;
        letter-spacing: 0.4px;
      }
      .loot-battle-log-list {
        max-height: 138px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 6px 9px;
        display: flex;
        flex-direction: column;
        gap: 3px;
        font-size: 0.66rem;
        line-height: 1.32;
        color: #cbd5e1;
        text-align: left;
      }
    `;
    document.head.appendChild(st);
  }

  const VFX_ELEMENT_COLORS = {
    fire:      ["#ffedd5", "#fb923c", "#ef4444"],
    water:     ["#e0f2fe", "#38bdf8", "#0284c7"],
    ice:       ["#f0f9ff", "#67e8f9", "#38bdf8"],
    wind:      ["#ecfdf5", "#6ee7b7", "#cbd5e1"],
    earth:     ["#fde68a", "#a16207", "#78350f"],
    lightning: ["#fefce8", "#fde047", "#38bdf8"],
    holy:      ["#ffffff", "#fef08a", "#fbbf24"],
    radiation: ["#ecfccb", "#a3e635", "#22c55e"],
    dark:      ["#f3e8ff", "#7e22ce", "#0f172a"],
    void:      ["#e9d5ff", "#a855f7", "#3b0764"],
    heal:      ["#d1fae5", "#34d399", "#10b981"]
  };

  function spawnTargetVfx(targetEl, vfxType = "slash", element = "Fire") {
    if (!targetEl) return;
    ensureCodeVfxStyles();
    const safeType = String(vfxType || "slash").toLowerCase();
    const elKey = String(element || "Fire").toLowerCase();
    const palette = VFX_ELEMENT_COLORS[elKey] || VFX_ELEMENT_COLORS.fire;
    const primaryClr = palette[1];

    const layer = document.createElement("div");
    layer.className = "el-vfx-layer";
    targetEl.appendChild(layer);

    const addParticle = (dx, dy, size, color, dur = 500, sc = 1.0, rot = 0, radius = "50%") => {
      const p = document.createElement("span");
      p.className = "el-vfx-particle";
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.background = color;
      p.style.borderRadius = radius;
      p.style.boxShadow = `0 0 8px ${color}`;
      p.style.setProperty("--dx", `${Math.round(dx)}px`);
      p.style.setProperty("--dy", `${Math.round(dy)}px`);
      p.style.setProperty("--dur", `${dur}ms`);
      p.style.setProperty("--sc", String(sc));
      p.style.setProperty("--rot", `${rot}deg`);
      layer.appendChild(p);
    };

    const addRing = (color, dur = 460) => {
      const r = document.createElement("div");
      r.className = "el-vfx-ring";
      r.style.setProperty("--clr", color);
      r.style.setProperty("--dur", `${dur}ms`);
      layer.appendChild(r);
    };

    const addSlash = (angleDeg, color) => {
      const s = document.createElement("div");
      s.className = "el-vfx-slash";
      s.style.setProperty("--ang", `${angleDeg}deg`);
      s.style.setProperty("--clr", color);
      layer.appendChild(s);
    };

    if (safeType === "accurate") {
      // Crisp lock-on precision reticle + pinpoint spark
      const ret = document.createElement("div");
      ret.className = "el-vfx-reticle";
      layer.appendChild(ret);
      addSlash(-22, "#7dd3fc");
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6;
        addParticle(Math.cos(a) * 34, Math.sin(a) * 34, 5, i % 2 ? "#e0f2fe" : primaryClr, 380, 0.8);
      }
    } else if (safeType === "slash") {
      // Mal's blade slash
      addSlash(-36, primaryClr);
      addSlash(-28, "#ffffff");
      for (let i = 0; i < 7; i++) {
        addParticle((Math.random() - 0.5) * 70, (Math.random() - 0.5) * 55, 5 + Math.random() * 4, palette[i % 3], 420);
      }
    } else if (safeType === "slice") {
      // Lambchop's twin crescent scythe slices
      addSlash(-42, primaryClr);
      setTimeout(() => addSlash(34, "#e9d5ff"), 70);
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        addParticle(Math.cos(a) * 42, Math.sin(a) * 32, 5, palette[i % 3], 460);
      }
    } else if (safeType === "whoosh") {
      // Gen's sweeping arrow/gale streaks
      addSlash(-10, "#e0f2fe");
      addSlash(4, "#6ee7b7");
      for (let i = 0; i < 9; i++) {
        addParticle(25 + Math.random() * 42, (Math.random() - 0.5) * 34, 4 + Math.random() * 4, palette[i % 3], 380, 0.9);
      }
    } else if (safeType === "thud") {
      // Beefstew's heavy hammer ground-slam + shockwave + rock debris + shake
      addRing(primaryClr, 440);
      targetEl.classList.remove("el-vfx-shake");
      void targetEl.offsetWidth;
      targetEl.classList.add("el-vfx-shake");
      setTimeout(() => targetEl.classList.remove("el-vfx-shake"), 280);
      for (let i = 0; i < 10; i++) {
        const dx = (Math.random() - 0.5) * 84;
        const dy = -12 - Math.random() * 44;
        addParticle(dx, dy, 6 + Math.random() * 6, palette[i % 3], 520, 1.1, Math.random() * 140, "3px");
      }
    } else {
      // Elemental spell & Limit Break VFX
      if (elKey === "water") {
        addRing("#38bdf8", 480);
        for (let i = 0; i < 12; i++) {
          const a = -Math.PI + (Math.PI * i) / 11;
          addParticle(Math.cos(a) * (34 + Math.random() * 28), Math.sin(a) * (32 + Math.random() * 24) - 8, 6 + Math.random() * 5, palette[i % 3], 560, 1.15);
        }
      } else if (elKey === "fire") {
        addRing("#fb923c", 420);
        for (let i = 0; i < 14; i++) {
          addParticle((Math.random() - 0.5) * 58, -28 - Math.random() * 58, 7 + Math.random() * 6, palette[i % 3], 580, 1.25);
        }
      } else if (elKey === "ice") {
        addRing("#67e8f9", 460);
        for (let i = 0; i < 10; i++) {
          const a = (Math.PI * 2 * i) / 10;
          addParticle(Math.cos(a) * 48, Math.sin(a) * 48, 8, palette[i % 3], 500, 1.1, Math.round((a * 180) / Math.PI), "2px");
        }
      } else if (elKey === "wind") {
        addSlash(-12, "#6ee7b7");
        addSlash(14, "#e0f2fe");
        for (let i = 0; i < 10; i++) {
          const a = (Math.PI * 2 * i) / 10;
          addParticle(Math.cos(a) * 56, Math.sin(a) * 26, 5, palette[i % 3], 480, 1.2);
        }
      } else if (elKey === "earth") {
        addRing("#a16207", 460);
        for (let i = 0; i < 12; i++) {
          addParticle((Math.random() - 0.5) * 76, -16 - Math.random() * 50, 7 + Math.random() * 6, palette[i % 3], 560, 1.15, Math.random() * 180, "3px");
        }
      } else if (elKey === "lightning") {
        const bolt = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        bolt.setAttribute("viewBox", "0 0 40 160");
        bolt.setAttribute("class", "el-vfx-bolt");
        bolt.innerHTML = `<polyline points="24,0 10,58 26,58 12,118 28,118 16,160" fill="none" stroke="#fef08a" stroke-width="5" stroke-linejoin="round" style="filter:drop-shadow(0 0 8px #fde047) drop-shadow(0 0 14px #38bdf8);"/><polyline points="24,0 10,58 26,58 12,118 28,118 16,160" fill="none" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>`;
        layer.appendChild(bolt);
        addRing("#fde047", 360);
      } else if (elKey === "holy") {
        const pil = document.createElement("div");
        pil.className = "el-vfx-pillar";
        pil.style.setProperty("--clr", "#fde047");
        layer.appendChild(pil);
        for (let i = 0; i < 10; i++) {
          addParticle((Math.random() - 0.5) * 54, -20 - Math.random() * 55, 5 + Math.random() * 4, palette[i % 3], 560, 1.1);
        }
      } else if (elKey === "radiation") {
        addRing("#a3e635", 520);
        setTimeout(() => addRing("#22c55e", 460), 90);
        for (let i = 0; i < 12; i++) {
          const a = (Math.PI * 2 * i) / 12;
          addParticle(Math.cos(a) * 46, Math.sin(a) * 46, 6, palette[i % 3], 540, 1.1);
        }
      } else if (elKey === "dark" || elKey === "void") {
        addRing(primaryClr, 500);
        for (let i = 0; i < 12; i++) {
          const a = (Math.PI * 2 * i) / 12;
          addParticle(Math.cos(a) * 52, Math.sin(a) * 52, 7 + Math.random() * 4, palette[i % 3], 540, 1.2);
        }
      } else {
        addRing(primaryClr, 460);
        for (let i = 0; i < 10; i++) {
          const a = (Math.PI * 2 * i) / 10;
          addParticle(Math.cos(a) * 44, Math.sin(a) * 44, 6, palette[i % 3], 500, 1.1);
        }
      }
    }

    setTimeout(() => layer.remove(), 700);
  }

  function playLimitBreakCutin(hero, tier, lbName, onDone) {
    const shortMap = { mal: "mal", gen: "gen", beefstew: "beefstew", lambchop: "lambchop" };
    const hid = shortMap[String((hero && hero.id) || "").toLowerCase().replace(/^hero_/, "")] || "mal";
    const safeTier = Math.min(3, Math.max(1, Number(tier || 1)));
    const overlay = document.getElementById("cutinOverlay") || document.getElementById("cutin-overlay");
    const video = document.getElementById("cutinVideo") || document.getElementById("cutin-video");
    const label = document.getElementById("cutin-label");
    const npcStage = document.getElementById("cutin-npc-stage");
    const dlgCard = document.getElementById("cutin-dialogue-card");
    const speakerEl = document.getElementById("cutin-speaker-badge");
    const barkEl = document.getElementById("cutin-bark-text");

    if (!overlay || !video) {
      if (typeof onDone === "function") onDone();
      return;
    }

    // Limit Break animations always play on every cast (never gated by once-per-run cut-in skipping).
    const candidates = [
      `assets/limits/${hid}_lb_t${safeTier}.mp4`,
      `assets/limits/${hid}_lb_t${safeTier}.MP4`,
      `assets/limits/${hid}_lb_t0${safeTier}.mp4`,
      `assets/limits/lb_${hid}_t${safeTier}.mp4`,
      `assets/limits/lb_${hid}_t0${safeTier}.mp4`,
      `assets/videos/${hid}_lb_t${safeTier}.mp4`,
      `assets/videos/${hid}_lb_t0${safeTier}.mp4`,
      `assets/videos/lb_${hid}_t0${safeTier}.mp4`,
      `assets/videos/lb_${hid}_t${safeTier}.mp4`,
      `assets/videos/lb_${hid}_0${safeTier}.mp4`,
      `assets/videos/lb_${hid}_${safeTier}.mp4`,
      `assets/videos/lb_${hid}_tier${safeTier}.mp4`,
      `assets/videos/lb_${hid}.mp4`,
      `assets/videos/limit_${hid}_t0${safeTier}.mp4`,
      `assets/videos/limit_${hid}.mp4`
    ];

    let finished = false;
    let srcIdx = 0;
    let bannerTimer = null;
    let usingFallbackCard = false;
    const prevOverlayBg = overlay.style.backgroundColor || "";

    if (npcStage) {
      npcStage.classList.add("hidden");
      npcStage.style.display = "none";
    }
    if (dlgCard) {
      dlgCard.classList.add("hidden");
      dlgCard.style.display = "none";
    }
    if (label) {
      label.textContent = lbName ? `${hero.name.toUpperCase()} — ${lbName}` : "";
    }

    const triggerArenaWhiteFlashOut = () => {
      if (usingFallbackCard) return;
      const flashHost = document.getElementById("ui-combat") || document.getElementById("game-shell") || document.body;
      if (!flashHost) return;
      const whiteout = document.createElement("div");
      whiteout.style.cssText = "position:absolute;inset:0;background:#ffffff;z-index:120;pointer-events:none;opacity:0.92;transition:opacity 0.42s ease-out;";
      flashHost.appendChild(whiteout);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          whiteout.style.opacity = "0";
        });
      });
      setTimeout(() => whiteout.remove(), 460);
    };

    const cleanup = () => {
      if (finished) return;
      finished = true;
      if (bannerTimer) clearTimeout(bannerTimer);
      video.onended = null;
      video.onerror = null;
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.style.opacity = "1";
      overlay.onclick = null;
      if (window.AudioEngine) {
        if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts();
        if (typeof window.AudioEngine.setDucked === "function") window.AudioEngine.setDucked(false);
      }
      triggerArenaWhiteFlashOut();
      overlay.style.transition = "opacity 0.22s ease-out";
      overlay.style.opacity = "0";
      setTimeout(() => {
        overlay.classList.add("hidden");
        overlay.style.display = "none";
        overlay.style.backgroundColor = prevOverlayBg;
        if (npcStage) {
          npcStage.classList.add("hidden");
          npcStage.style.display = "none";
        }
        if (dlgCard) {
          dlgCard.classList.add("hidden");
          dlgCard.style.display = "none";
        }
        if (typeof onDone === "function") onDone();
      }, 220);
    };

    const showLimitCardFallback = () => {
      if (finished) return;
      usingFallbackCard = true;
      video.pause();
      video.style.display = "none";
      if (npcStage) {
        npcStage.classList.remove("hidden");
        npcStage.style.display = "flex";
        const img = npcStage.querySelector("img");
        if (img) {
          const paths = typeof window.getHeroStanceFallbackPaths === "function"
            ? window.getHeroStanceFallbackPaths(hero, "attack")
            : [window.getHeroPortraitPath(hero.id)];
          img.src = paths[0];
        }
      }
      if (dlgCard) {
        dlgCard.classList.remove("hidden");
        dlgCard.style.display = "block";
        if (speakerEl) speakerEl.textContent = `${hero.name.toUpperCase()} — LIMIT TIER ${safeTier}`;
        if (barkEl) barkEl.textContent = `⚡ ${lbName}!`;
      }
      bannerTimer = setTimeout(cleanup, delayMs(1150));
    };

    const tryNextVideo = () => {
      if (finished) return;
      if (srcIdx >= candidates.length) {
        showLimitCardFallback();
        return;
      }
      const nextSrc = candidates[srcIdx++];
      const sd = getSave();
      const sfxGain = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
      const shouldMute = Boolean((sd && (sd.audioMuted || sd.sfxMuted)) || sfxGain <= 0);
      if (window.AudioEngine && typeof window.AudioEngine.setDucked === "function") {
        window.AudioEngine.setDucked(true);
      }
      video.style.display = "block";
      video.style.opacity = "1";
      video.volume = Math.max(0, Math.min(1, sfxGain));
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
          if (!shouldMute && err && err.name === "NotAllowedError") {
            video.muted = true;
            video.play().catch(() => tryNextVideo());
            return;
          }
          tryNextVideo();
        });
      }
    };

    overlay.classList.remove("hidden");
    overlay.style.display = "flex";
    overlay.style.transition = "opacity 0.25s ease";
    overlay.style.opacity = "1";
    overlay.onclick = null;
    video.onended = () => {
      // Hold the final bright-white video frame instead of fading the video to a black backdrop before transitioning to the arena hit.
      overlay.style.backgroundColor = "#ffffff";
      cleanup();
    };
    video.onerror = tryNextVideo;
    tryNextVideo();
  }

  function setHeroStance(hero, stance, revertMs = 0) {
    if (!hero) return;
    hero.stance = String(stance || "idle").toLowerCase();
    if (revertMs > 0) {
      setTimeout(() => {
        if ((hero.hp || 0) <= 0) {
          hero.stance = "ko";
        } else if (state.phase === "VICTORY") {
          hero.stance = "victory";
        } else if (hero.stance === String(stance).toLowerCase()) {
          hero.stance = "idle";
        }
        if (state.active) renderCombatScene();
      }, delayMs(revertMs));
    }
  }

  function getElementMultiplier(atkElem, defElem) {
    if (!atkElem || !defElem || atkElem === "Physical" || atkElem === "Neutral") return 1.0;
    const row = ELEMENT_MATRIX[atkElem];
    if (row && row[defElem]) return row[defElem];
    return 1.0;
  }

  function getElementMatchups(primaryElem, secondaryElem) {
    const elems = [primaryElem, secondaryElem].filter(e => e && e !== "None" && e !== "Neutral" && e !== "Physical");
    const strongAgainst = new Set();
    const weakAgainst = new Set();
    const allTargets = Object.keys(ELEMENT_MATRIX);

    elems.forEach(ae => {
      const row = ELEMENT_MATRIX[ae] || {};
      Object.entries(row).forEach(([de, mult]) => {
        if (mult > 1) strongAgainst.add(de);
      });
    });

    allTargets.forEach(te => {
      const maxIncoming = Math.max(1.0, ...elems.map(ae => getElementMultiplier(ae, te)));
      if (maxIncoming > 1.0) weakAgainst.add(te);
    });

    return {
      strongAgainst: Array.from(strongAgainst),
      weakAgainst: Array.from(weakAgainst)
    };
  }

  function pickArenaForBoard(boardIndex, tileId, isBoss) {
    const arenas = getTables().arenas || [];
    if (arenas.length === 0) return null;
    if (isBoss) {
      const bossArena = arenas.find(a => Number(a.board_index) === Number(boardIndex) && String(a.is_boss_arena).toLowerCase() === "true");
      if (bossArena) return bossArena;
    }
    const matching = arenas.find(a =>
      Number(a.board_index) === Number(boardIndex) &&
      Number(tileId) >= Number(a.tile_min || 1) &&
      Number(tileId) <= Number(a.tile_max || 100)
    );
    return matching || arenas.find(a => Number(a.board_index) === Number(boardIndex)) || arenas[0];
  }

  function getArenaFieldMultiplier(arena, element) {
    if (!arena || !element) return 1.0;
    const el = String(element).toLowerCase();
    const boosted = [arena.boosted_element_1, arena.boosted_element_2]
      .filter(Boolean).map(e => String(e).toLowerCase());
    const weakened = [arena.weakened_element_1, arena.weakened_element_2]
      .filter(Boolean).map(e => String(e).toLowerCase());
    if (boosted.includes(el)) {
      return Number(arena.boost_mult ?? (String(arena.is_boss_arena).toLowerCase() === "true" ? 1.15 : 1.10));
    }
    if (weakened.includes(el)) {
      return Number(arena.weaken_mult ?? (String(arena.is_boss_arena).toLowerCase() === "true" ? 0.85 : 0.90));
    }
    return 1.0;
  }

  
  // ==================== PER-HERO RELIC ENGINE (2 SLOTS PER HERO / ALL 32 OP MASTERY RELICS — v7.1.2) ====================
  function getHeroEquippedRelicRows(hero) {
    if (!hero) return [];
    const catalog = getTables().relics || [];
    const ids = Array.isArray(hero.relics) ? hero.relics.filter(Boolean) : [];
    return ids
      .map(rid => catalog.find(r => String(r.relic_id || r.item_id || "").toUpperCase() === String(rid).trim().toUpperCase()))
      .filter(Boolean);
  }

  function getHeroRelicHookSum(hero, hookKey) {
    if (!hero || !hookKey) return 0;
    const rows = getHeroEquippedRelicRows(hero);
    const targetKey = String(hookKey).toLowerCase();
    let total = 0;
    rows.forEach(r => {
      if (String(r.passive_hook_key || "").toLowerCase() === targetKey) {
        total += Number(r.passive_hook_val || 0);
      }
      if (String(r.primary_stat_key || "").toLowerCase() === targetKey) {
        total += Number(r.primary_stat_val || 0);
      }
    });
    return total;
  }

  // Used for party-wide debuff-vulnerability relics (REL_06 Glacial Apex Shard & REL_30 Singularity Core)
  function getLivingPartyRelicHookMax(hookKey) {
    const sd = getSave();
    if (!sd || !Array.isArray(sd.party)) return 0;
    let best = 0;
    sd.party.forEach(h => {
      if ((h.hp || 0) > 0) {
        best = Math.max(best, getHeroRelicHookSum(h, hookKey));
      }
    });
    return best;
  }

  function getHeroRelicElementDamageBonus(hero, atkElem) {
    if (!hero || !atkElem) return 0;
    const el = String(atkElem).toLowerCase();
    let bonus = 0;
    getHeroEquippedRelicRows(hero).forEach(r => {
      const k = String(r.primary_stat_key || "").toLowerCase();
      const v = Number(r.primary_stat_val || 0);
      if (k === `${el}_dmg_pct`) bonus += v;
      else if (k === "fire_radiation_dmg_pct" && (el === "fire" || el === "radiation")) bonus += v;
      else if (k === "water_ice_dmg_pct" && (el === "water" || el === "ice")) bonus += v;
      else if (k === "fire_holy_mythic_pct" && (el === "fire" || el === "holy")) bonus += v;
    });
    return bonus + getHeroSummonElemDamageBonus(hero, atkElem);
  }
  function getHeroGemProfile(hero) {
    if (!hero || !window.GemSystem || typeof window.GemSystem.getHeroGemStatProfile !== "function") {
      return { atk_pct: 0, phys_pen_pct: 0, int_pct: 0, mag_pen_pct: 0, spd_pct: 0, eva_flat: 0, def_pct: 0, mdef_pct: 0, hp_pct: 0, wis_pct: 0, crit_chance_pct: 0, crit_dmg_pct: 0, hp_lifesteal_pct: 0, mp_lifesteal_pct: 0, mp_pct: 0, mp_cost_red_pct: 0, all_ele_dmg_pct: 0, all_ele_res_pct: 0, lb_charge_pct: 0, start_lb_flat: 0 };
    }
    return window.GemSystem.getHeroGemStatProfile(hero, getSave());
  }

  function getHeroEquippedSummonRow(hero) {
    if (!hero || !hero.summonStoneId) return null;
    if (window.SummonSystem && typeof window.SummonSystem.getHeroSummon === "function") {
      return window.SummonSystem.getHeroSummon(hero, getSave());
    }
    return null;
  }

  function getHeroSummonElemDamageBonus(hero, atkElem) {
    const s = getHeroEquippedSummonRow(hero);
    if (!s || !atkElem) return 0;
    const targetKey = `${String(atkElem).trim().toUpperCase()}_DMG_PCT`;
    let b = 0;
    if (String(s.passive_stat_1 || "").trim().toUpperCase() === targetKey) b += Number(s.passive_val_1 || 0);
    if (String(s.passive_stat_2 || "").trim().toUpperCase() === targetKey) b += Number(s.passive_val_2 || 0);
    return b;
  }

  function getHeroSummonTraitFlags(hero) {
    const s = getHeroEquippedSummonRow(hero);
    const out = {
      burnImmune: false,
      mpRegenPct: 0,
      critChanceBonus: 0,
      critDmgBonus: 0,
      healingRecvPct: 0,
      dotPotencyPct: 0,
      defIgnorePct: 0,
      lifestealPct: 0
    };
    if (!s) return out;
    const k1 = String(s.passive_stat_1 || "").trim().toUpperCase();
    const v1 = Number(s.passive_val_1 || 0);
    const k2 = String(s.passive_stat_2 || "").trim().toUpperCase();
    const v2 = Number(s.passive_val_2 || 0);
    if (k1 === "CRIT_PCT") out.critChanceBonus += v1;
    if (k2 === "CRIT_PCT") out.critChanceBonus += v2;
    if (k1 === "DOT_POTENCY_PCT") out.dotPotencyPct += v1;
    if (k2 === "DOT_POTENCY_PCT") out.dotPotencyPct += v2;
    const tr = String(s.passive_trait || "");
    if (/Immune to \[Burn\]/i.test(tr)) out.burnImmune = true;
    const mpM = tr.match(/\+(\d+)%\s*Max MP Regen/i);
    if (mpM) out.mpRegenPct += Number(mpM[1]) / 100;
    const healM = tr.match(/\+(\d+)%\s*Healing Received/i);
    if (healM) out.healingRecvPct += Number(healM[1]) / 100;
    const ignM = tr.match(/Ignore\s+(\d+)%\s*Enemy/i);
    if (ignM) out.defIgnorePct += Number(ignM[1]) / 100;
    const lsM = tr.match(/\+(\d+)%\s*Lifesteal/i);
    if (lsM) out.lifestealPct += Number(lsM[1]) / 100;
    const cdM = tr.match(/\+(\d+)%\s*Crit DMG/i);
    if (cdM) out.critDmgBonus += Number(cdM[1]) / 100;
    return out;
  }


  function getUnitElementalResistance(unit, element) {
    if (!unit || !element) return 0;
    const el = String(element).toLowerCase();
    const sd = getSave();
    let res = 0;

    if (unit.side === "HERO") {
      getHeroEquippedRelicRows(unit).forEach(rel => {
        const key = String(rel.primary_stat_key || "").toLowerCase();
        const val = Number(rel.primary_stat_val || 0);
        if (key === `${el}_res_pct` || key === "all_ele_res_pct") {
          res += val;
        }
        if (String(rel.passive_hook_key || "").toLowerCase() === "all_ele_res_pct") {
          res += Number(rel.passive_hook_val || 0);
        }
      });
      // REL_12 Bedrock Bastion Seal: -15% incoming elemental DMG while [Taunt] / [Stone Guard] is active
      if (hasStatus(unit, "sts_taunt") || hasStatus(unit, "sts_stone_guard")) {
        res += getHeroRelicHookSum(unit, "taunt_dmg_reduction_pct");
      }
      const cpRes = getCosmeticPassives();
      const mealRes = getMealStats();
      if (cpRes.allEleResPct) res += Number(cpRes.allEleResPct) / 100;
      const gemRes = getHeroGemProfile(unit);
      if (gemRes.all_ele_res_pct) res += Number(gemRes.all_ele_res_pct) / 100;
      if (mealRes.all_resist_pct) res += Number(mealRes.all_resist_pct) / 100;
      if (el === "void" && cpRes.voidResPct) res += Number(cpRes.voidResPct) / 100;
      if (el === "fire" && cpRes.fireResPct) res += Number(cpRes.fireResPct) / 100;
    }

    if (unit.side === "ENEMY") {
      if (unit.isSuperboss && String(unit.element || "").toLowerCase() === el) {
        res += 0.75; // Shifting Elemental Aegis heavily resists its active primary element
      } else if (unit.omniElementalSovereign && String(unit.secondaryElement || "").toLowerCase() === el) {
        res += 0.50; // Orin's Twin-Spoke Aegis also resists his active secondary element
      }
      const diff = typeof window.getActiveDifficulty === "function" ? window.getActiveDifficulty(sd) : null;
      if (diff && diff.difficulty_id === "diff_ascendant") {
        const mult = getElementMultiplier(element, unit.element);
        if (mult <= 1.0) res += 0.15;
      }
    }

    return Math.min(MAX_ELEMENTAL_RES, Math.max(0, res));
  }

  function hasStatus(unit, statusId) {
    return Boolean(unit && Array.isArray(unit.statuses) && unit.statuses.some(s => s.id === statusId));
  }

  const BASE_TENACITY_BY_HERO = { beefstew: 52, mal: 26, gen: 12, lambchop: 10 };

  function getHeroWeaponUpper(hero) {
    return String((hero && hero.weaponId) || "").trim().toUpperCase();
  }

  function hasNeonWeapon(hero, expectedId) {
    return getHeroWeaponUpper(hero) === String(expectedId || "").toUpperCase();
  }

  function getHeroSetProfile(hero) {
    if (!hero) return { activeSets: [], maxEffectivePieces: 0, highestActiveTier: 0 };
    if (typeof window.getHeroSetBonusProfile === "function") {
      return window.getHeroSetBonusProfile(hero, getSave());
    }
    return { activeSets: [], maxEffectivePieces: 0, highestActiveTier: 0 };
  }

  function getLivingPartySetMax(propKey) {
    const sd = getSave();
    if (!sd || !Array.isArray(sd.party)) return 0;
    let best = 0;
    sd.party.forEach(h => {
      if ((h.hp || 0) > 0) {
        const p = getHeroSetProfile(h);
        const val = Number(p[propKey] || 0);
        if (val > best) best = val;
      }
    });
    return best;
  }

  function anyLivingAllyHasSetFlag(flagKey) {
    const sd = getSave();
    if (!sd || !Array.isArray(sd.party)) return null;
    return sd.party.find(h => (h.hp || 0) > 0 && Boolean(getHeroSetProfile(h)[flagKey])) || null;
  }

  function getHeroArmorSetCombatState(hero) {
    const prof = getHeroSetProfile(hero);
    const shortId = hero ? String(hero.id || "").toLowerCase().replace(/^hero_/, "") : "";
    if (hero) hero.activeSetPieces = prof.maxEffectivePieces || 0;
    return {
      pieces: prof.maxEffectivePieces || 0,
      highestSetTier: prof.highestActiveTier || 0,
      shortId,
      prof
    };
  }

  function getHeroWeaponCritMods(hero) {
    const out = { critDmgBonus: 0, superCritDmgBonus: 0 };
    if (!hero || !hero.weaponId) return out;
    const wid = getHeroWeaponUpper(hero);
    const wpn = (getTables().weapons || []).find(w => String(w.item_id || w.weapon_id || "").toUpperCase() === wid);
    const text = String((wpn && wpn.passive_bonus) || "");
    if (text.includes("+5% Crit DMG") || /_T09$/i.test(wid)) out.critDmgBonus += 0.05;
    if (text.includes("+15% Super-Crit DMG") || /_T13$/i.test(wid)) out.superCritDmgBonus += 0.15;
    return out;
  }

  function triggerArmorSetOnCritHooks(hero, enemy, d20, dealtDmg = 0) {
    if (!hero) return;
    const p = getHeroSetProfile(hero);
    const sd = getSave();
    const party = (sd && sd.party) || [];
    const isSuperCrit = d20 === 20 || (p.nat18SuperCrit && d20 >= 18);

    if (enemy && enemy.hp > 0) {
      if (p.onCritFreezeRounds > 0) {
        const fDur = p.onCritFreezeRounds + (p.freezeExtraRounds || 0);
        applyStatus(enemy, "sts_freeze", fDur, hero.atk, hero);
        logCombat(`❄️ ${hero.name}'s Set Bonus freezes ${enemy.name} (${fDur}t)!`);
      }
      if (p.onCritBlindChance > 0 && Math.random() < p.onCritBlindChance) {
        applyStatus(enemy, "sts_blind", 2, hero.atk, hero);
      }
      if (p.onCritIrradiateRounds > 0) {
        const iDur = p.onCritIrradiateRounds + (p.dotExtraRounds || 0);
        applyStatus(enemy, "sts_irradiate", iDur, hero.atk, hero);
        logCombat(`☢️ ${hero.name}'s Set Bonus inflicts [Irradiate] on ${enemy.name} (${iDur}t)!`);
      }
      if (p.onCritVoidHexRounds > 0) {
        applyStatus(enemy, "sts_void_hex", p.onCritVoidHexRounds + (p.dotExtraRounds || 0), hero.atk, hero);
      }
      if (p.onCritSlowBlind) {
        applyStatus(enemy, "sts_slow", 2, hero.atk, hero);
        applyStatus(enemy, "sts_blind", 2, hero.atk, hero);
      }
      if ((p.stripBuffOnVoidOrCrit || p.onCritExtinguishBurnToRegen) && Array.isArray(enemy.statuses)) {
        const bIdx = enemy.statuses.findIndex(s => POSITIVE_STATUS_IDS.includes(s.id));
        if (bIdx >= 0) {
          const removed = enemy.statuses.splice(bIdx, 1)[0];
          logCombat(`🔥 ${hero.name}'s Set Bonus strips [${removed.name}] from ${enemy.name}!`);
        }
      }
      if (p.netherHarvestTickPct > 0 && Array.isArray(enemy.statuses)) {
        const dotCount = enemy.statuses.filter(s => ["sts_burn", "sts_irradiate", "sts_poison", "sts_bleed", "sts_void_hex"].includes(s.id)).length;
        if (dotCount > 0) {
          const harvestDmg = Math.max(1, Math.round((hero.matk || 20) * p.netherHarvestTickPct * dotCount));
          enemy.hp = Math.max(0, enemy.hp - absorbWithShield(enemy, harvestDmg, false));
          spawnPopup(document.querySelector(`.enemy-slot[data-uid="${enemy.uid}"]`), `-${harvestDmg} HARVEST!`, COMBAT_POPUP_COLORS.dot, 1);
          logCombat(`🌑 Nether Harvest detonates ${dotCount} DoT(s) on ${enemy.name} for -${harvestDmg} HP!`);
        }
      }
    }

    if ((hero.hp || 0) > 0) {
      if (p.onCritMpRefundPct > 0) {
        const mpGain = Math.max(1, Math.round((hero.maxMp || 60) * p.onCritMpRefundPct));
        hero.mp = Math.min(hero.maxMp, (hero.mp || 0) + mpGain);
      }
      if (p.onCritHealSelfPct > 0) {
        const hGain = Math.max(1, Math.round((hero.maxHp || 120) * p.onCritHealSelfPct));
        hero.hp = Math.min(hero.maxHp, hero.hp + hGain);
      }
      if (p.onCritPartyHealPct > 0) {
        const baseAmt = dealtDmg > 0 ? Math.round(dealtDmg * p.onCritPartyHealPct) : Math.round((hero.maxHp || 120) * p.onCritPartyHealPct);
        party.forEach(ally => {
          if ((ally.hp || 0) > 0) {
            const excess = Math.max(0, (ally.hp + baseAmt) - ally.maxHp);
            ally.hp = Math.min(ally.maxHp, ally.hp + Math.max(1, baseAmt));
            if (excess > 0) {
              const cap = Math.round(ally.maxHp * 0.15);
              ally.shieldHp = Math.max(ally.shieldHp || 0, Math.min((ally.shieldHp || 0) + excess, cap));
            }
          }
        });
      }
      if (p.onCritSelfShieldPct > 0) {
        const shMult = 1 + (p.shieldStrengthBonusPct || 0);
        const shGain = Math.max(1, Math.round((hero.maxHp || 150) * p.onCritSelfShieldPct * shMult));
        hero.shieldHp = (hero.shieldHp || 0) + shGain;
        logCombat(`🛡️ ${hero.name}'s Set Bonus grants +${shGain} Earth Shield!`);
        if (p.overShieldSpillParty) {
          const spill = Math.max(1, Math.round(shGain * 0.50));
          party.forEach(a => { if (a !== hero && (a.hp || 0) > 0) a.shieldHp = (a.shieldHp || 0) + spill; });
        }
        if (p.fulgariteZapPct > 0) {
          const zapDmg = Math.max(1, Math.round((hero.atk || 20) * p.fulgariteZapPct));
          state.enemies.forEach(foe => {
            if (foe.hp > 0) foe.hp = Math.max(0, foe.hp - absorbWithShield(foe, zapDmg, false));
          });
          logCombat(`⚡ Fulgarite Discharge zaps all foes for -${zapDmg} Lightning DMG!`);
        }
      }
      if (p.onCritAllyShieldPct > 0) {
        party.forEach(a => {
          if (a !== hero && (a.hp || 0) > 0) {
            a.shieldHp = (a.shieldHp || 0) + Math.max(1, Math.round((a.maxHp || 120) * p.onCritAllyShieldPct));
          }
        });
      }
      if (p.onCritFrostVeilPct > 0) {
        hero.shieldHp = Math.max(hero.shieldHp || 0, Math.round((hero.maxHp || 110) * p.onCritFrostVeilPct));
        const lowAlly = party[findLowestHpAliveAllyIndex()];
        if (lowAlly && (lowAlly.hp || 0) > 0) {
          lowAlly.shieldHp = Math.max(lowAlly.shieldHp || 0, Math.round((lowAlly.maxHp || 110) * p.onCritFrostVeilPct));
        }
      }
      if (p.onCritCleanseSelf && Array.isArray(hero.statuses)) {
        const negIdx = hero.statuses.findIndex(st => !POSITIVE_STATUS_IDS.includes(st.id));
        if (negIdx >= 0) hero.statuses.splice(negIdx, 1);
      }
      if (p.onCritExtinguishBurnToRegen) {
        party.forEach(ally => {
          if ((ally.hp || 0) > 0 && Array.isArray(ally.statuses)) {
            const hadBurn = ally.statuses.some(st => st.id === "sts_burn" || st.id === "sts_irradiate");
            ally.statuses = ally.statuses.filter(st => st.id !== "sts_burn" && st.id !== "sts_irradiate");
            if (hadBurn) applyStatus(ally, "sts_radiant_regen", 2, hero.atk, hero);
          }
        });
      }
      if (p.onCritHaste) {
        applyStatus(hero, "sts_haste", 2, hero.atk, hero);
      }
      if (p.onCritLbFlat > 0) {
        addLimitGauge(hero, p.onCritLbFlat);
      }
      if (isSuperCrit && p.onSuperCritPartyLbFlat > 0) {
        party.forEach(a => { if ((a.hp || 0) > 0) addLimitGauge(a, p.onSuperCritPartyLbFlat); });
      }
    }
  }

  function getHeroTenacity(hero) {
    if (!hero) return 10;
    if (hasNeonWeapon(hero, "WPN_BEEFSTEW_T13S")) return 999999;
    if (hasStatus(hero, "sts_taunt")) return 999999;
    const p = getHeroSetProfile(hero);
    if (p.startTauntRounds > 0 && state.round <= p.startTauntRounds) return 999999;
    const shortId = String(hero.id || "").toLowerCase().replace(/^hero_/, "");
    const baseTen = Math.max(1, Number(hero.tenacity || BASE_TENACITY_BY_HERO[shortId] || 12));
    const bonusThreat = (Number(hero._threatTurns || 0) > 0) ? Number(hero._bonusThreat || 0) : 0;
    const guardBonus = hasStatus(hero, "sts_stone_guard") ? 18 : 0;
    return baseTen + bonusThreat + guardBonus;
  }

  function pickEnemySingleTarget(aliveHeroes) {
    if (!Array.isArray(aliveHeroes) || aliveHeroes.length === 0) return null;
    if (aliveHeroes.length === 1) return aliveHeroes[0];

    // 100% Hard Taunt Lock: Neon Protocol Greathammer, active [Taunt], or Round 1-2 Bulwark Set
    const hardTaunters = aliveHeroes.filter(h =>
      hasNeonWeapon(h, "WPN_BEEFSTEW_T13S") ||
      hasStatus(h, "sts_taunt") ||
      (getHeroSetProfile(h).startTauntRounds > 0 && state.round <= getHeroSetProfile(h).startTauntRounds)
    );
    if (hardTaunters.length > 0) {
      return hardTaunters[Math.floor(Math.random() * hardTaunters.length)];
    }

    // Non-linear Tenacity threat curve across all difficulties so frontline tanks hold aggro reliably
    const weights = aliveHeroes.map(h => Math.pow(Math.max(1, getHeroTenacity(h)), 1.45));
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < aliveHeroes.length; i++) {
      r -= weights[i];
      if (r <= 0) return aliveHeroes[i];
    }
    return aliveHeroes[0];
  }


  const STATUS_ICON_CATALOG = {
    sts_stone_guard:   { icon: "🛡️", name: "Stone Guard", isBuff: true,  desc: "Absorbs incoming damage with an Earth barrier and boosts P.DEF by +20%.", cleanse: "Breaks when Shield HP hits 0 or duration expires." },
    sts_null_ward:     { icon: "💠", name: "Null Ward", isBuff: true,    desc: "Boosts M.RES by +25% and completely blocks the next negative debuff applied.", cleanse: "Consumed upon blocking 1 debuff or on expiration." },
    sts_empower:       { icon: "⚔️", name: "Empower", isBuff: true,      desc: "Increases ATK and INT by +20% and Skill Power by +10%.", cleanse: "Expires when turn counter reaches 0." },
    sts_radiant_regen: { icon: "💚", name: "Radiant Regen", isBuff: true, desc: "Restores 10% Max HP and 5% Max MP at the start of each turn.", cleanse: "Expires when turn counter reaches 0." },
    sts_haste:         { icon: "👟", name: "Haste", isBuff: true,        desc: "Increases effective Speed (SPD) by +25%, advancing turn order.", cleanse: "Expires when turn counter reaches 0." },
    sts_taunt:         { icon: "📣", name: "Taunt", isBuff: true,        desc: "Locks 100% of single-target enemy attacks onto this frontline guardian and triggers Taunt damage-reduction passives.", cleanse: "Expires when turn counter reaches 0." },
    sts_burn:          { icon: "🔥", name: "Burn", isBuff: false,        desc: "Deals Fire damage-over-time (8% caster ATK) at the end of the unit's turn.", cleanse: "Purifying Herb, Seraphic Incense, or Water cleanse." },
    sts_irradiate:     { icon: "☢️", name: "Irradiate", isBuff: false,   desc: "Deals Radiation DoT at turn end and reduces M.RES by 10% against magical hits.", cleanse: "Purifying Herb, Seraphic Incense, or World-Breaker Cataclysm." },
    sts_poison:        { icon: "☠️", name: "Poison", isBuff: false,      desc: "Inflicts toxic damage-over-time at the end of each turn.", cleanse: "Purifying Herb or Seraphic Incense." },
    sts_bleed:         { icon: "🩸", name: "Bleed", isBuff: false,       desc: "Inflicts physical bleeding damage-over-time at the end of each turn.", cleanse: "Purifying Herb or Seraphic Incense." },
    sts_chill:         { icon: "💧", name: "Chill", isBuff: false,       desc: "Reduces SPD by 20% and Evasion (EVA) by 10%.", cleanse: "Purifying Herb or Seraphic Incense." },
    sts_freeze:        { icon: "❄️", name: "Freeze", isBuff: false,      desc: "Target takes +10% bonus Magic Damage (plus Shatter synergies) from spells.", cleanse: "Purifying Herb or Seraphic Incense." },
    sts_slow:          { icon: "⏳", name: "Slow", isBuff: false,        desc: "Reduces SPD by 30%, delaying turn priority.", cleanse: "Purifying Herb or Seraphic Incense." },
    sts_paralyze:      { icon: "⚡", name: "Paralyze", isBuff: false,    desc: "35% chance to lose turn action and reduces EVA by 15%.", cleanse: "Purifying Herb or Seraphic Incense." },
    sts_stun:          { icon: "💫", name: "Stun", isBuff: false,        desc: "Target loses their next turn completely and cannot dodge (EVA = 0%).", cleanse: "Seraphic Incense or World-Breaker Cataclysm." },
    sts_blind:         { icon: "👁️", name: "Blind", isBuff: false,       desc: "Reduces Accuracy (ACC) by 25% (-5 flat) on physical and magical strikes.", cleanse: "Purifying Herb or Seraphic Incense." },
    sts_silence:       { icon: "🔇", name: "Silence", isBuff: false,     desc: "Prevents casting MP Spells and Summons (Attacks, Items, and Limits still work).", cleanse: "Purifying Herb or Seraphic Incense." },
    sts_void_hex:      { icon: "🌀", name: "Void Hex", isBuff: false,    desc: "Shreds P.DEF and M.RES by 25% and drains 5% Max MP at turn end.", cleanse: "Purifying Herb or Seraphic Incense." }
  };

  function getStatusDisplayMeta(stObj) {
    const sid = String((stObj && stObj.id) || stObj || "").trim();
    const cat = STATUS_ICON_CATALOG[sid];
    const csvRow = (getTables().status_effects || []).find(r => String(r.status_id || "").trim() === sid);
    const isBuff = cat ? cat.isBuff : POSITIVE_STATUS_IDS.includes(sid);
    return {
      id: sid,
      icon: (cat && cat.icon) || (isBuff ? "✨" : "💢"),
      name: (stObj && stObj.name) || (csvRow && csvRow.status_name) || (cat && cat.name) || sid.replace(/^sts_/, ""),
      isBuff,
      turns: Number((stObj && stObj.turns) || (csvRow && csvRow.duration_turns) || 1),
      desc: (csvRow && csvRow.mechanical_effect) || (cat && cat.desc) || "Active combat status effect.",
      cleanse: (csvRow && csvRow.cleansed_by) || (cat && cat.cleanse) || (isBuff ? "Expires after duration." : "Purifying Herb / Seraphic Incense.")
    };
  }

  function openStatusDetailPopover(sid, turns, ownerName = "") {
    ensureCodeVfxStyles();
    const meta = getStatusDisplayMeta({ id: sid, turns });
    const host = document.getElementById("game-shell") || document.body;
    let pop = document.getElementById("el-status-detail-popover");
    if (!pop) {
      pop = document.createElement("div");
      pop.id = "el-status-detail-popover";
      pop.className = "el-status-popover hidden";
      host.appendChild(pop);
    }
    const kindBadge = meta.isBuff
      ? `<span style="padding:2px 6px;border-radius:999px;background:#064e3b;border:1px solid #34d399;color:#a7f3d0;font-size:0.60rem;font-weight:900;">BUFF</span>`
      : `<span style="padding:2px 6px;border-radius:999px;background:#7f1d1d;border:1px solid #f87171;color:#fecaca;font-size:0.60rem;font-weight:900;">DEBUFF</span>`;
    pop.innerHTML = `
      <div class="el-status-pop-card ${meta.isBuff ? "is-buff" : "is-debuff"}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <div style="display:flex;align-items:center;gap:6px;font-weight:900;font-size:0.84rem;">
            <span style="font-size:1.05rem;">${meta.icon}</span>
            <span>${meta.name}</span>
            ${kindBadge}
          </div>
          <button type="button" class="modal-close-btn" id="btn-close-status-pop" style="width:24px;height:24px;font-size:0.72rem;">✕</button>
        </div>
        <div style="font-size:0.68rem;color:#fde047;font-weight:800;margin-bottom:5px;">
          ${ownerName ? `${ownerName} • ` : ""}Remaining: ${meta.turns} Turn${meta.turns === 1 ? "" : "s"}
        </div>
        <div style="font-size:0.74rem;line-height:1.38;color:#e2e8f0;margin-bottom:6px;">${meta.desc}</div>
        <div style="font-size:0.65rem;color:#94a3b8;border-top:1px solid rgba(148,163,184,0.2);padding-top:5px;">
          <strong>Removal:</strong> ${meta.cleanse}
        </div>
      </div>
    `;
    pop.classList.remove("hidden");
    const closeFn = () => pop.classList.add("hidden");
    const cBtn = pop.querySelector("#btn-close-status-pop");
    if (cBtn) cBtn.onclick = (e) => { e.stopPropagation(); closeFn(); };
    pop.onclick = (e) => { if (e.target === pop) closeFn(); };
  }

  function renderSeparatedStatusChipsHtml(unit, showLabelPrefix = false) {
    const list = (unit && Array.isArray(unit.statuses)) ? unit.statuses : [];
    if (!list.length) return "";
    const buffs = [];
    const debuffs = [];
    list.forEach(st => {
      const m = getStatusDisplayMeta(st);
      if (m.isBuff) buffs.push(m);
      else debuffs.push(m);
    });
    const uNameAttr = String((unit && unit.name) || "").replace(/"/g, "&quot;");
    const renderChip = (m) => `
      <span class="st-icon-chip ${m.isBuff ? "is-buff" : "is-debuff"}" data-stid="${m.id}" data-stturns="${m.turns}" data-stowner="${uNameAttr}" title="${m.name} (${m.turns}t)">
        <span>${m.icon}</span>${showLabelPrefix ? `<span>${m.name}</span>` : ""}<span class="st-t">${m.turns}</span>
      </span>
    `;
    if (showLabelPrefix) {
      const bRow = buffs.length ? `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:4px;"><strong style="font-size:0.66rem;color:#6ee7b7;">Buffs:</strong> ${buffs.map(renderChip).join("")}</div>` : "";
      const dRow = debuffs.length ? `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:4px;"><strong style="font-size:0.66rem;color:#fca5a5;">Debuffs:</strong> ${debuffs.map(renderChip).join("")}</div>` : "";
      return bRow + dRow;
    }
    const bCluster = buffs.length ? `<span class="status-group-cluster buffs">${buffs.map(renderChip).join("")}</span>` : "";
    const dCluster = debuffs.length ? `<span class="status-group-cluster debuffs">${debuffs.map(renderChip).join("")}</span>` : "";
    const divider = (buffs.length && debuffs.length) ? `<span class="status-group-divider"></span>` : "";
    return `<div class="status-split-strip">${bCluster}${divider}${dCluster}</div>`;
  }

  function bindStatusChipPopovers(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll(".st-icon-chip[data-stid]").forEach(chip => {
      chip.onclick = (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        openStatusDetailPopover(chip.dataset.stid, Number(chip.dataset.stturns || 1), chip.dataset.stowner || "");
      };
    });
  }

  function logCombat(msg) {
    if (Array.isArray(state.battleLogHistory)) {
      state.battleLogHistory.push(String(msg || ""));
    }
    const logBox = document.getElementById("combat-log") || document.getElementById("combat-log-text");
    if (!logBox) return;
    const line = document.createElement("div");
    line.className = "combat-log-line";
    line.textContent = msg;
    logBox.appendChild(line);
    while (logBox.children.length > 140) {
      logBox.removeChild(logBox.firstChild);
    }
    logBox.scrollTop = logBox.scrollHeight;
  }

  const COMBAT_POPUP_COLORS = {
    dmg:  "#ff4d5a", // Crimson Direct Hit: -28 HP!
    dot:  "#ff9f1c", // Amber-Orange DoT Tick: -14 HP!
    heal: "#39e58c", // Emerald Healing: +28 HP!
    lb:   "#ffd166", // Astral Gold Limit Gain: +15 LB!
    miss: "#cbd5e1"
  };

  function spawnPopup(targetEl, text, color = "#ffd166", offsetSlot = 0) {
    if (!targetEl || !text) return;
    const activeCount = targetEl.querySelectorAll(".combat-dmg-popup").length + offsetSlot;
    const pop = document.createElement("div");
    pop.className = "combat-dmg-popup";
    pop.style.top = `${Math.max(-22, 4 - activeCount * 20)}px`;
    pop.style.color = color;
    pop.textContent = text;
    targetEl.appendChild(pop);
    setTimeout(() => pop.remove(), Math.min(1850, Math.max(1150, delayMs(460))));
  }

  function triggerLimitReadyBattlefieldOverlay(hero, tier) {
    ensureCodeVfxStyles();
    const legacyLayer = document.getElementById("combat-limit-ready-layer");
    if (legacyLayer) {
      legacyLayer.classList.add("hidden");
      legacyLayer.style.display = "none";
    }
    const uiCombat = document.getElementById("ui-combat");
    if (!uiCombat) return;

    const safeTier = Math.min(3, Math.max(1, Number(tier || 1)));
    const dur = safeTier === 3 ? 500 : (safeTier === 2 ? 460 : 420);

    // 1. Crisp non-blocking screen-edge flash (no video or banner pop-up)
    const flash = document.createElement("div");
    flash.className = `el-lb-screen-flash tier-${safeTier}`;
    flash.style.setProperty("--lb-dur", `${dur}ms`);
    uiCombat.appendChild(flash);
    setTimeout(() => flash.remove(), dur + 40);

    // 2. Pulse the hero's Limit gauge row & expanding aura ring on their arena sprite
    const sd = getSave();
    const hIdx = sd && Array.isArray(sd.party) ? sd.party.indexOf(hero) : -1;
    if (hIdx >= 0) {
      const barRow = document.querySelector(`.hero-side-row[data-hidx="${hIdx}"]`);
      if (barRow) {
        barRow.classList.remove("el-lb-bar-pulse");
        void barRow.offsetWidth;
        barRow.classList.add("el-lb-bar-pulse");
        setTimeout(() => barRow.classList.remove("el-lb-bar-pulse"), 540);
      }
    }
    const heroSlot = hero ? document.querySelector(`.hero-slot[data-hero-id="${hero.id}"]`) : null;
    if (heroSlot) {
      const ringClr = safeTier === 3 ? "#e879f9" : (safeTier === 2 ? "#38bdf8" : "#fde047");
      const ringWrap = document.createElement("div");
      ringWrap.className = "el-vfx-layer";
      const ring = document.createElement("div");
      ring.className = "el-vfx-ring";
      ring.style.setProperty("--clr", ringClr);
      ring.style.setProperty("--dur", `${dur}ms`);
      ringWrap.appendChild(ring);
      heroSlot.appendChild(ringWrap);
      setTimeout(() => ringWrap.remove(), dur + 40);
    }
  }

  function computeEnemyLevel(boardIndex, tileId, isBoss) {
    const sd = getSave();
    const partyLv = Number((sd && sd.level) || 1);
    const b = Number(boardIndex || 1);
    const t = Number(tileId || 1);
    const brackets = {
      1: { min: 1, max: 6, boss: 6, offset: 0 },
      2: { min: 6, max: 11, boss: 11, offset: 0 },
      3: { min: 11, max: 16, boss: 16, offset: 0 },
      4: { min: 16, max: 21, boss: 21, offset: 0 },
      5: { min: 21, max: 25, boss: 25, offset: 0 }
    };
    const cfg = brackets[b] || brackets[1];
    if (isBoss) return cfg.boss;
    const rawLv = partyLv + cfg.offset + Math.floor(t / 34);
    return Math.min(cfg.max, Math.max(cfg.min, rawLv));
  }

  const CANONICAL_ENEMY_CATALOG = {
    ENEMY_B1_01: { name: "Sylvan Imp", element: "Wind", secondary: "Earth" },
    ENEMY_B1_02: { name: "Mossback Boar", element: "Earth", secondary: "None" },
    ENEMY_B1_03: { name: "Dewdrop Slime", element: "Water", secondary: "Ice" },
    ENEMY_B1_04: { name: "Canopy Stalker", element: "Wind", secondary: "Dark" },
    ENEMY_B1_05: { name: "Thornvine Creeper", element: "Earth", secondary: "Wind" },
    ENEMY_B1_06: { name: "Grove Wisps", element: "Holy", secondary: "Wind" },
    ENEMY_B1_07: { name: "Bramble Golem", element: "Earth", secondary: "None" },
    ENEMY_B1_08: { name: "Sunpetal Dryad", element: "Holy", secondary: "Earth" },
    ENEMY_B1_09: { name: "Emerald Stag", element: "Earth", secondary: "Holy" },
    BOSS_B1_100: { name: "Elder Thornbark", element: "Earth", secondary: "Wind" },

    ENEMY_B2_01: { name: "Quartz Skitterer", element: "Earth", secondary: "None" },
    ENEMY_B2_02: { name: "Frostbite Bat", element: "Ice", secondary: "Wind" },
    ENEMY_B2_03: { name: "Prism Jelly", element: "Water", secondary: "Holy" },
    ENEMY_B2_04: { name: "Cavern Lurker", element: "Dark", secondary: "Earth" },
    ENEMY_B2_05: { name: "Glacial Elemental", element: "Ice", secondary: "Water" },
    ENEMY_B2_06: { name: "Geode Basilisk", element: "Earth", secondary: "Void" },
    ENEMY_B2_07: { name: "Subzero Banshee", element: "Ice", secondary: "Dark" },
    ENEMY_B2_08: { name: "Diamond Golem", element: "Earth", secondary: "Holy" },
    ENEMY_B2_09: { name: "Astral Moth", element: "Holy", secondary: "Void" },
    BOSS_B2_100: { name: "Frostscale Wyrm", element: "Ice", secondary: "Water" },

    ENEMY_B3_01: { name: "Cinder Hound", element: "Fire", secondary: "None" },
    ENEMY_B3_02: { name: "Magma Slug", element: "Fire", secondary: "Earth" },
    ENEMY_B3_03: { name: "Pyre Imp", element: "Fire", secondary: "Dark" },
    ENEMY_B3_04: { name: "Obsidian Ravager", element: "Earth", secondary: "Fire" },
    ENEMY_B3_05: { name: "Sulfur Wraith", element: "Fire", secondary: "Void" },
    ENEMY_B3_06: { name: "Brimstone Drake", element: "Fire", secondary: "Wind" },
    ENEMY_B3_07: { name: "Charred Colossus", element: "Earth", secondary: "Fire" },
    ENEMY_B3_08: { name: "Ignis Phoenix", element: "Fire", secondary: "Holy" },
    ENEMY_B3_09: { name: "Isotope Fiend", element: "Radiation", secondary: "Fire" },
    BOSS_B3_100: { name: "Magma Core Colossus", element: "Fire", secondary: "Earth" },

    ENEMY_B4_01: { name: "Cloud Striker", element: "Wind", secondary: "Lightning" },
    ENEMY_B4_02: { name: "Volt Harpy", element: "Lightning", secondary: "Wind" },
    ENEMY_B4_03: { name: "Aether Elemental", element: "Holy", secondary: "Wind" },
    ENEMY_B4_04: { name: "Zephyr Knight", element: "Wind", secondary: "Holy" },
    ENEMY_B4_05: { name: "Storm Weaver", element: "Lightning", secondary: "Water" },
    ENEMY_B4_06: { name: "Thunder Roc", element: "Lightning", secondary: "Wind" },
    ENEMY_B4_07: { name: "Valkyrie Sentinel", element: "Holy", secondary: "Lightning" },
    ENEMY_B4_08: { name: "Stratos Leviathan", element: "Water", secondary: "Wind" },
    ENEMY_B4_09: { name: "Radiant Seraph", element: "Holy", secondary: "None" },
    BOSS_B4_100: { name: "Storm Sovereign Gryphon", element: "Lightning", secondary: "Wind" },

    ENEMY_B5_01: { name: "Rift Stalker", element: "Void", secondary: "Dark" },
    ENEMY_B5_02: { name: "Null Shade", element: "Dark", secondary: "Void" },
    ENEMY_B5_03: { name: "Abyssal Hound", element: "Void", secondary: "Dark" },
    ENEMY_B5_04: { name: "Chrono Wraith", element: "Void", secondary: "Radiation" },
    ENEMY_B5_05: { name: "Dread Knight", element: "Dark", secondary: "Void" },
    ENEMY_B5_06: { name: "Singularity Eye", element: "Void", secondary: "Radiation" },
    ENEMY_B5_07: { name: "Oblivion Weaver", element: "Dark", secondary: "Void" },
    ENEMY_B5_08: { name: "Chaos Behemoth", element: "Void", secondary: "Radiation" },
    ENEMY_B5_09: { name: "Eclipse Archon", element: "Dark", secondary: "Holy" },
    BOSS_B5_100_P1: { name: "Malakor, Sovereign of Void (Phase 1)", element: "Void", secondary: "Dark" },
    BOSS_B5_100_P2: { name: "Malakor, Ascendant Singularity (Phase 2)", element: "Void", secondary: "Radiation" },

    MIMIC_CHEST: { name: "The Gilded Mimic", element: "Dark", secondary: "Void" }
  };

  const ENEMY_BESTIARY_LORE = {
    ENEMY_B1_01: "A mischievous breeze-sprite with a habit of untying bootlaces and stealing shiny coins. Harmless alone, infuriating in a trio.",
    ENEMY_B1_02: "Its hide is so thickly woven with living loam and lichen that it mostly looks like an angry shrub with tusks. Do not offer it snacks.",
    ENEMY_B1_03: "Crystallized morning mist held together by stubbornness. Tastes faintly of peppermint and glacial regret.",
    ENEMY_B1_04: "Hunts from the highest boughs without rustling a single leaf. If the birds suddenly go quiet, look up.",
    ENEMY_B1_05: "A tangled snare of briars that remembers every traveler who ever complained about the path.",
    ENEMY_B1_06: "Stray sparks of sanctuary light lingering in the deep woods. Usually polite, right until you step on their moss.",
    ENEMY_B1_07: "Timber, river stone, and sheer stubbornness bound into a walking barricade. Moves like a landslide and hits like one, too.",
    ENEMY_B1_08: "A radiant caretaker of the sunlit glades. She offers warm light to the worthy—and blinding thorns to everyone else.",
    ENEMY_B1_09: "Said to be the first creature to bless the Verdant Wilds when the Keystone turned. Its antlers hum softly in the presence of magic.",
    BOSS_B1_100: "Centuries of root and storm bound into a single sovereign guardian. When Malakor tore the Keystone free, the great oak woke screaming—and hasn't slept since.",

    ENEMY_B2_01: "Sounds like a bag of dropped marbles skittering across a stone floor. Somehow, it still manages to ambush people.",
    ENEMY_B2_02: "Flutters on wings of razor-thin rime. Its screech is mostly just cold air whistling through an attitude problem.",
    ENEMY_B2_03: "Drifts through subterranean pools scattering rainbow refractions. Pretty to look at; deeply unpleasant to bump into in the dark.",
    ENEMY_B2_04: "An opportunist of the deep fissures that prefers shadows, damp rocks, and knees it can nip from behind.",
    ENEMY_B2_05: "Living permafrost carved from a forgotten winter. It doesn't hate you—it just thinks everything is better frozen solid.",
    ENEMY_B2_06: "A rough crust of stone hiding a core of humming amethyst and void-rot. Crack the shell and the cave echoes for hours.",
    ENEMY_B2_07: "Her wail turns breath to frost needles mid-air. Archivist Orin claims she used to be a soprano until the caverns froze over.",
    ENEMY_B2_08: "Virtually indestructible, deeply vain, and surprisingly loud when it trips over a loose pebble.",
    ENEMY_B2_09: "Drawn to lanterns, spells, and glowing Limit Gauges. Its wing-dust glitters like powdered starlight.",
    BOSS_B2_100: "Monarch of the crystal deep. Every scale reflects a different shard of the cavern's memory, and its breath can freeze a spell mid-cast.",

    ENEMY_B3_01: "A loyal little furnace with too many teeth and a wagging tail that keeps setting the grass on fire.",
    ENEMY_B3_02: "Leaves a glowing trail of molten slag wherever it oozes. Slow enough to outrun, hot enough that you really shouldn't try to jump over it.",
    ENEMY_B3_03: "All smoke, cackling, and bad ideas. If you smell sulfur and hear giggling, check your pack for matches.",
    ENEMY_B3_04: "Forged from cooled volcanic glass. Its edges stay razor-sharp even when it's slamming face-first into a shield.",
    ENEMY_B3_05: "Drifts up from the caldera vents smelling faintly of burnt toast and impending doom.",
    ENEMY_B3_06: "Too small to be a dragon, too proud to admit it. Roars at boulders just to hear the echo.",
    ENEMY_B3_07: "A walking slag-heap animated by caldera tremors. Beefstew considers it a rival in the \"loudest footsteps\" category.",
    ENEMY_B3_08: "A fierce ember-bird reborn from the caldera's hearth. Radiates a heat so pure it burns away shadow itself.",
    ENEMY_B3_09: "A jagged anomaly born where Fallout slipped loose from the broken Keystone. It hums with a faint, sickly glow that makes compasses spin.",
    BOSS_B3_100: "The molten heart of the Ashen Caldera given legs and a grudge. Beneath its cracked crust burns a furnace hot enough to melt sovereign steel.",

    ENEMY_B4_01: "Dives straight out of low-hanging mist at ridiculous speeds. Mostly leaves travelers with messy hair and bruised pride.",
    ENEMY_B4_02: "Static electricity wrapped in feathers. Never pet one unless you want your hair standing straight up until Board 5.",
    ENEMY_B4_03: "Pure high-altitude daylight swirling into a silhouette. Polite, serene, and blindingly bright at 6 AM.",
    ENEMY_B4_04: "An honored sentinel of the sky-bridges. Fights with crisp form, steady wings, and an impeccable posture.",
    ENEMY_B4_05: "Stitches thunderheads together like lace, calling down rain and lightning in neat, terrifying patterns.",
    ENEMY_B4_06: "Its wingspan casts a shadow wide enough to darken an entire floating island. When it flaps, the clouds apologize.",
    ENEMY_B4_07: "Guarding the upper spires against anything that climbs too high without earning its wings.",
    ENEMY_B4_08: "Swims effortlessly through thin air and storm-water alike. Proof that you don't need an ocean to be a sea monster.",
    ENEMY_B4_09: "A messenger of unbroken light. Its gaze weighs intent before its blade ever leaves its sheath.",
    BOSS_B4_100: "Ruler of the Celestial Skylands. With a single beat of its gilded wings, it commands the gale and brings the sky crashing down.",

    ENEMY_B5_01: "Steps cleanly between seconds, appearing wherever you least want it to stand.",
    ENEMY_B5_02: "A silhouette left behind where a shadow used to be. Unnervingly quiet, even for a ghost.",
    ENEMY_B5_03: "Tracks the scent of spent mana across the citadel walls. Still occasionally distracted by Beefstew.",
    ENEMY_B5_04: "Flickers slightly out of sync with the room. Sometimes it hits you before it finishes winding up.",
    ENEMY_B5_05: "Heavy void-forged plate wrapped around an oath that outlived the kingdom it swore to protect.",
    ENEMY_B5_06: "Just floats there, staring directly into your soul and your inventory.",
    ENEMY_B5_07: "Unthreads stray magic like a loose sweater string. Keep your MP reserves tucked in.",
    ENEMY_B5_08: "A towering fracture of fallout and void-stone that shouldn't physically fit through the hallway—and yet somehow does.",
    ENEMY_B5_09: "Wears the dying halo of a swallowed star, balancing equal measures of shadow and broken light.",
    BOSS_B5_100_P1: "Once the quiet steward of the Void Citadel, keeper of the silence between the eight elements—until the noise of the outer realms broke him.",
    BOSS_B5_100_P2: "The final fracture unmasked. With the Keystone torn loose and the elements bleeding together, Malakor stands at the edge of the silence he swore to impose on all creation.",

    BOSS_SB_00_ORIN: "Keeper of the First Haven and First Sovereign of the Elemental Wheel. Cycles across all ten elements—Frost and Fallout included—yielding to zero weaknesses while wielding mastery over every spoke.",
    MIMIC_CHEST: "Gold on the trim, ruby eyes beneath the lid, and zero patience for small talk. Known quote: \"FOOD!\""
  };
  window.ENEMY_BESTIARY_LORE = ENEMY_BESTIARY_LORE;

  const MIMIC_ABILITIES = [
    {
      ability_id: "eab_mimic_a",
      entity_id: "MIMIC_CHEST",
      enemy_name: "The Gilded Mimic",
      slot_type: "Primary",
      ai_weight: 45,
      cooldown: 0,
      ability_name: "Gilded Jaw Crunch",
      element: "Dark",
      target_type: "Single_Hero",
      hit_count: 1,
      scaling_stat: "STR",
      skill_mult: 1.45,
      accuracy_bonus: 12,
      stripPositiveBuff: true,
      status_id: "sts_bleed",
      status_chance: 0.55,
      status_duration: 2,
      bonus_effect: "Strips 1 buff"
    },
    {
      ability_id: "eab_mimic_b",
      entity_id: "MIMIC_CHEST",
      enemy_name: "The Gilded Mimic",
      slot_type: "Secondary",
      ai_weight: 35,
      cooldown: 2,
      ability_name: "Gilded Soul-Siphon",
      element: "Dark",
      target_type: "Single_Hero",
      hit_count: 1,
      scaling_stat: "STR",
      skill_mult: 1.38,
      accuracy_bonus: 14,
      lifestealPct: 0.65,
      siphonShieldPct: 0.75,
      siphonMinShieldMaxHpPct: 0.14,
      status_id: "sts_void_hex",
      status_chance: 0.65,
      status_duration: 2,
      bonus_effect: "Steals HP & forges Gilded Shield"
    },
    {
      ability_id: "eab_mimic_c",
      entity_id: "MIMIC_CHEST",
      enemy_name: "The Gilded Mimic",
      slot_type: "Secondary",
      ai_weight: 25,
      cooldown: 2,
      ability_name: "Cursed Ruby Shrapnel",
      element: "Void",
      target_type: "All_Heroes",
      hit_count: 1,
      scaling_stat: "INT",
      skill_mult: 1.08,
      accuracy_bonus: 10,
      status_id: "sts_blind",
      status_chance: 0.50,
      status_duration: 2,
      secondary_status_id: "sts_void_hex",
      secondary_status_dur: 2,
      bonus_effect: "Inflicts Blind & Void Hex"
    }
  ];

  const LEGACY_ENEMY_ID_MAP = {
    mob_b1_bramble_imp: "ENEMY_B1_01",
    mob_b1_moss_slime: "ENEMY_B1_03",
    mob_b1_thorn_wolf: "ENEMY_B1_04",
    mob_b1_vine_crawler: "ENEMY_B1_05",
    mob_b1_fern_wisp: "ENEMY_B1_06",
    mob_b1_spore_shroom: "ENEMY_B1_07",
    mob_b1_brook_sprite: "ENEMY_B1_08",
    mob_b1_bark_beetle: "ENEMY_B1_09",
    mob_b1_bog_toad: "ENEMY_B1_02",
    mob_b2_quartz_crawler: "ENEMY_B2_01",
    mob_b2_prism_bat: "ENEMY_B2_02",
    mob_b2_lumina_slime: "ENEMY_B2_03",
    mob_b2_shard_hound: "ENEMY_B2_04",
    mob_b2_deep_gnome: "ENEMY_B2_05",
    mob_b2_opal_serpent: "ENEMY_B2_06",
    mob_b2_echo_wraith: "ENEMY_B2_07",
    mob_b2_geode_golem: "ENEMY_B2_08",
    mob_b2_spark_mite: "ENEMY_B2_09",
    mob_b3_magma_hound: "ENEMY_B3_01",
    mob_b3_sulfur_ooze: "ENEMY_B3_02",
    mob_b3_ember_imp: "ENEMY_B3_03",
    mob_b3_slag_golem: "ENEMY_B3_04",
    mob_b3_cinder_wraith: "ENEMY_B3_05",
    mob_b3_basalt_wyvern: "ENEMY_B3_06",
    mob_b3_forge_knight: "ENEMY_B3_07",
    mob_b3_smoke_stalker: "ENEMY_B3_08",
    mob_b3_lava_beetle: "ENEMY_B3_09",
    mob_b4_gale_griffin: "ENEMY_B4_01",
    mob_b4_volt_harpy: "ENEMY_B4_02",
    mob_b4_cloud_elemental: "ENEMY_B4_03",
    mob_b4_storm_sentinel: "ENEMY_B4_04",
    mob_b4_sun_acolyte: "ENEMY_B4_05",
    mob_b4_arc_hawk: "ENEMY_B4_06",
    mob_b4_marble_lion: "ENEMY_B4_07",
    mob_b4_halo_serpent: "ENEMY_B4_08",
    mob_b4_star_wisp: "ENEMY_B4_09",
    mob_b5_void_stalker: "ENEMY_B5_01",
    mob_b5_shadow_reaper: "ENEMY_B5_02",
    mob_b5_dread_hound: "ENEMY_B5_03",
    mob_b5_astral_horror: "ENEMY_B5_04",
    mob_b5_abyssal_knight: "ENEMY_B5_05",
    mob_b5_star_eater: "ENEMY_B5_06",
    mob_b5_null_mage: "ENEMY_B5_07",
    mob_b5_chaos_armor: "ENEMY_B5_08",
    mob_b5_dusk_seraph: "ENEMY_B5_09"
  };

  function resolveCanonicalEnemyKey(rawEnemy, boardNum, isBoss, fallbackSlotIdx = 0, encType = "BATTLE") {
    if (encType === "MIMIC") return "MIMIC_CHEST";
    const eid = String((rawEnemy && (rawEnemy.entity_id || rawEnemy.enemy_id)) || "").trim();
    const upperEid = eid.toUpperCase();

    if (isBoss) {
      if (boardNum === 5) {
        return eid.toLowerCase().includes("_p2") ? "BOSS_B5_100_P2" : "BOSS_B5_100_P1";
      }
      return `BOSS_B${boardNum}_100`;
    }

    if (CANONICAL_ENEMY_CATALOG[upperEid]) return upperEid;
    const enmMatch = upperEid.match(/^ENM_B(\d)_0(\d)$/);
    if (enmMatch) return `ENEMY_B${enmMatch[1]}_0${enmMatch[2]}`;

    if (LEGACY_ENEMY_ID_MAP[eid.toLowerCase()]) {
      return LEGACY_ENEMY_ID_MAP[eid.toLowerCase()];
    }

    const rawNameLower = String((rawEnemy && rawEnemy.enemy_name) || "").trim().toLowerCase();
    const byName = Object.entries(CANONICAL_ENEMY_CATALOG).find(
      ([k, meta]) => k.startsWith(`ENEMY_B${boardNum}_`) && meta.name.toLowerCase() === rawNameLower
    );
    if (byName) return byName[0];

    const boardMobs = (getTables().enemies || []).filter(
      e => Number(e.board_index) === Number(boardNum) && String(e.is_boss || "").toLowerCase() !== "true"
    );
    const catIdx = boardMobs.findIndex(e => String(e.entity_id || "").trim() === eid);
    const num = ((catIdx >= 0 ? catIdx : fallbackSlotIdx) % 9) + 1;
    return `ENEMY_B${boardNum}_${String(num).padStart(2, "0")}`;
  }

  function buildEnemySpriteCandidates(canonicalKey, rawEnemy, encType) {
    if (encType === "MIMIC" || canonicalKey === "MIMIC_CHEST") {
      return [
        "assets/enemies/enemy_mimic.png",
        "assets/npcs/npc_18_gilded_mimic.png",
        "assets/enemies/npc_18_gilded_mimic.png",
        "assets/enemies/mimic.png",
        "assets/events/haz_10.png",
        "assets/events/wild_13.png",
        "assets/tiles/tile_chest.png"
      ];
    }
    const lowerKey = String(canonicalKey).toLowerCase();
    const rawId = String((rawEnemy && (rawEnemy.entity_id || rawEnemy.enemy_id)) || "").trim();
    const list = [];
    if (rawEnemy && rawEnemy.sprite_asset) {
      list.push(String(rawEnemy.sprite_asset).replace(/^\//, ""));
    }
    list.push(`assets/enemies/${lowerKey}.png`);
    if (rawId && rawId.toLowerCase() !== lowerKey) {
      list.push(`assets/enemies/${rawId}.png`);
    }
    return list;
  }

  function getAbilitiesForEnemy(rawEnemy, canonicalKey, encType = "BATTLE") {
    if (encType === "MIMIC" || canonicalKey === "MIMIC_CHEST") {
      return MIMIC_ABILITIES;
    }
    const allAbilities = getTables().enemy_abilities || [];
    if (allAbilities.length === 0) return [];

    let matches = allAbilities.filter(a => String(a.entity_id || a.enemy_id || "").trim().toUpperCase() === String(canonicalKey).toUpperCase());
    if (matches.length > 0) return matches;

    const eid = String((rawEnemy && (rawEnemy.entity_id || rawEnemy.enemy_id)) || "").trim();
    matches = allAbilities.filter(a => String(a.entity_id || a.enemy_id || "").trim() === eid);
    if (matches.length > 0) return matches;

    const ename = String((rawEnemy && rawEnemy.enemy_name) || "").trim().toLowerCase();
    return allAbilities.filter(a => String(a.enemy_name || "").trim().toLowerCase() === ename);
  }

  function buildEncounterEnemies(opts) {
    const tables = getTables();
    const allEnemies = tables.enemies || [];
    const boardNum = Number(opts.boardIndex || 1);
    const tileId = Number(opts.tileId || 1);
    const encType = String(opts.type || "BATTLE").toUpperCase();
    if (encType === "SUPERBOSS" && window.OtherRealm && typeof window.OtherRealm.getSuperbossDef === "function") {
      const sb = window.OtherRealm.getSuperbossDef(opts.superbossId);
      if (sb) {
        const diff = typeof window.getActiveDifficulty === "function" ? window.getActiveDifficulty(getSave()) : { hp_mp_mult: 1, str_int_mult: 1, def_wis_mult: 1, spd_eva_acc_bonus: 0 };
        const dHp = Math.max(1, Number(diff.hp_mp_mult || 1));
        const dAtk = Math.max(1, Number(diff.str_int_mult || 1));
        const dDef = Math.max(1, Number(diff.def_wis_mult || 1));
        const dFlat = Math.max(0, Number(diff.spd_eva_acc_bonus || 0));
        const maxHp = Math.round(sb.stats.hp * 1.35 * dHp);
        const maxMp = Math.round(sb.stats.mp * dHp);
        return [{
          uid: `enm_sb_${Date.now()}`,
          side: "ENEMY",
          entity_id: sb.entity_id,
          canonical_key: sb.entity_id.toUpperCase(),
          enemy_id: sb.entity_id.toUpperCase(),
          superboss_id: sb.id,
          name: sb.name,
          level: sb.level,
          isBoss: true,
          isSuperboss: true,
          omniElementalSovereign: Boolean(sb.omniElementalSovereign),
          shiftEveryRound: Boolean(sb.shiftEveryRound),
          aegisCycle: sb.aegisCycle,
          aegisIdx: 0,
          element: sb.element,
          secondaryElement: sb.secondaryElement,
          hp: maxHp,
          maxHp,
          mp: maxMp,
          maxMp,
          atk: Math.round(sb.stats.atk * 1.25 * dAtk),
          matk: Math.round(sb.stats.matk * 1.25 * dAtk),
          def: Math.round(sb.stats.def * dDef),
          mres: Math.round(sb.stats.mres * dDef),
          spd: sb.stats.spd + dFlat,
          eva: sb.stats.eva + dFlat,
          acc: sb.stats.acc + dFlat,
          bonusCritChance: 0.18,
          shieldHp: 0,
          defending: false,
          xp_reward: sb.xpReward,
          gold_reward: sb.rematchRubies,
          isElite: false,
          loot_table_id: "DROP_SUPERBOSS",
          sprite: sb.sprite,
          spriteCandidates: Array.from(new Set([...(Array.isArray(sb.spriteFallbacks) ? sb.spriteFallbacks : []), sb.sprite, `assets/enemies/${sb.entity_id}.PNG`, `assets/enemies/${sb.id}.png`, sb.bossIcon, `assets/ui/ui_icon_${sb.id}.png`, `assets/enemies/boss_b${sb.realmBoard}_100.png`].filter(Boolean))),
          abilities: sb.abilities,
          cooldowns: {},
          primer: null,
          statuses: []
        }];
      }
    }
    const isBoss = encType === "BOSS";
    const isElite = encType === "ELITE" || encType === "MIMIC";

    let chosen = [];
    if (opts.enemyId) {
      const exact = allEnemies.find(e => (e.entity_id || e.enemy_id) === opts.enemyId);
      if (exact) chosen = [exact];
    }

    if (chosen.length === 0) {
      const boardPool = allEnemies.filter(e => {
        const b = Number(e.board_index || 1);
        const rowBoss = String(e.is_boss || "").toLowerCase() === "true";
        if (isBoss) return b === boardNum && rowBoss && !String(e.entity_id || "").includes("_p2");
        return b === boardNum && !rowBoss;
      });

      const pool = boardPool.length > 0 ? boardPool : allEnemies;
      if (isBoss || isElite) {
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) chosen = [pick];
      } else {
        const diffCfg = typeof window.getActiveDifficulty === "function" ? window.getActiveDifficulty(getSave()) : null;
        const extraMob = (diffCfg && diffCfg.difficulty_id === "diff_veteran") ? 1 : 0;
        const rollCount = Math.min(3, Math.floor(Math.random() * 3) + 1 + extraMob);
        for (let i = 0; i < rollCount; i++) {
          const pick = pool[Math.floor(Math.random() * pool.length)];
          if (pick) chosen.push(pick);
        }
      }
    }

    if (chosen.length === 0) {
      chosen = [{
        entity_id: isBoss ? `boss_b${boardNum}_100` : `enemy_b${boardNum}_01`,
        enemy_name: isBoss ? `Board ${boardNum} Guardian` : "Astral Wraith",
        element_primary: "Void",
        hp_base: isBoss ? 180 : 42,
        str: 12, int: 12, p_def: 7, m_def: 7, spd: 10, eva: 6, acc: 8,
        xp_reward: isBoss ? 120 : 20, ruby_drop: isBoss ? 200 : 20
      }];
    }

    const isMimic = encType === "MIMIC";
    const isTrueElite = encType === "ELITE";
    const baseEnemyLv = computeEnemyLevel(boardNum, tileId, isBoss);
    const bossCapLv = boardNum < 5 ? (boardNum * 5 + 1) : 25;
    const enemyLv = (isElite && baseEnemyLv > 1) ? Math.min(bossCapLv, baseEnemyLv + 1) : baseEnemyLv;
    const lvDelta = Math.max(0, enemyLv - 1);
    const boardAtkAmp = 1 + (Math.max(1, boardNum) - 1) * 0.14;
    const boardHpAmp = isBoss ? (1 + (Math.max(1, boardNum) - 1) * 0.12) : 1.0;
    const hpMult = (1.12 + 0.15 * lvDelta + 0.0085 * lvDelta * lvDelta) * boardHpAmp;
    const atkMult = (1.48 + 0.185 * lvDelta + 0.0078 * lvDelta * lvDelta) * boardAtkAmp;
    const defMult = 1 + 0.105 * lvDelta;
    const bossHpTier = boardNum === 5 ? 2.45 : 2.15;
    const bossAtkTier = boardNum === 5 ? 1.52 : 1.42;
    const typeBoost = isBoss ? bossHpTier : (isMimic ? 1.95 : (isTrueElite ? 2.65 : 1.0));
    const rankAtkBoost = isBoss ? bossAtkTier : (isMimic ? 1.45 : (isTrueElite ? 1.45 : 1.12));
    const rankDefBoost = isBoss ? 1.22 : (isMimic ? 1.35 : (isTrueElite ? 1.30 : 1.0));

    return chosen.map((raw, idx) => {
      const rawHp = isMimic ? (82 + boardNum * 12) : Number(raw.hp_base || raw.base_hp || 40);
      const rawMp = isMimic ? (50 + boardNum * 10) : Number(raw.mp_base || raw.base_mp || 30);
      const rawStr = isMimic ? (10.5 + boardNum * 1.0) : Number(raw.str || raw.base_atk || 10);
      const rawInt = isMimic ? (10.5 + boardNum * 1.0) : Number(raw.int || raw.base_atk || rawStr);
      const rawPdef = isMimic ? (8 + boardNum * 1.5) : Number(raw.p_def || raw.base_def || 6);
      const rawMdef = isMimic ? (8 + boardNum * 1.5) : Number(raw.m_def || raw.base_mres || rawPdef);
      const rawSpd = isMimic ? (13 + boardNum) : Number(raw.spd || raw.base_spd || 9);

      const diff = typeof window.getActiveDifficulty === "function" ? window.getActiveDifficulty(getSave()) : {
        difficulty_id: "diff_standard", hp_mp_mult: 1, str_int_mult: 1, def_wis_mult: 1, spd_eva_acc_bonus: 0, xp_mult: 1, ruby_mult: 1
      };
      const dHpMp = Number(diff.hp_mp_mult || 1);
      const dStrInt = Number(diff.str_int_mult || 1);
      const dDefWis = Number(diff.def_wis_mult || 1);
      const dFlatBonus = Number(diff.spd_eva_acc_bonus || 0);
      const isHardPlus = diff.difficulty_id === "diff_veteran" || diff.difficulty_id === "diff_ascendant";

      const clears = Math.max(0, Number((getSave() && getSave().clearCount) || 0));
      const ngStatMult = 1 + 0.15 * clears;
      const ngRubyMult = 1 + 0.10 * clears;

      const maxHp = Math.max(24, Math.round(rawHp * hpMult * typeBoost * dHpMp * ngStatMult));
      const maxMp = Math.max(10, Math.round((rawMp + lvDelta * 4) * dHpMp));
      const atk = Math.max(8, Math.round(rawStr * atkMult * rankAtkBoost * dStrInt * ngStatMult));
      const matk = Math.max(8, Math.round(rawInt * atkMult * rankAtkBoost * dStrInt * ngStatMult));
      const def = Math.max(2, Math.round(rawPdef * defMult * rankDefBoost * dDefWis * ngStatMult));
      const mres = Math.max(2, Math.round(rawMdef * defMult * rankDefBoost * dDefWis * ngStatMult));
      const spd = Math.max(4, Math.round(rawSpd + lvDelta * 1.5 + dFlatBonus + (isTrueElite ? 4 : 0)));
      const eva = Math.min(35, Math.max(0, (isMimic ? 10 : Number(raw.eva || 6)) + dFlatBonus));

      const canonicalKey = resolveCanonicalEnemyKey(raw, boardNum, isBoss, idx, encType);
      const abilities = getAbilitiesForEnemy(raw, canonicalKey, encType);
      const catalogMeta = CANONICAL_ENEMY_CATALOG[canonicalKey] || null;
      const abilityEnemyName = abilities.length > 0 && abilities[0].enemy_name ? abilities[0].enemy_name : null;

      const rawBaseName = (catalogMeta && catalogMeta.name) || abilityEnemyName || raw.enemy_name || "Foe";
      const baseName = isMimic
        ? "The Gilded Mimic"
        : (isTrueElite && !/^elite\s/i.test(rawBaseName) ? `Elite ${rawBaseName}` : rawBaseName);
      const primaryElem = isMimic
        ? "Dark"
        : ((catalogMeta && catalogMeta.element) || raw.element_primary || raw.primary_element || "Neutral");
      const secondaryElem = isMimic
        ? "Void"
        : ((catalogMeta && catalogMeta.secondary) || raw.element_secondary || raw.secondary_element || "None");

      const spriteCandidates = buildEnemySpriteCandidates(canonicalKey, raw, encType);
      const rewardXpMult = isMimic ? 2.8 : (isTrueElite ? 2.4 : 1.0);
      const rewardRubyMult = isMimic ? 3.0 : (isTrueElite ? 2.5 : 1.0);
      const critBonus = isMimic
        ? (isHardPlus ? 0.26 : 0.20)
        : (isTrueElite ? (isHardPlus ? 0.22 : 0.15) : ((isBoss && isHardPlus) ? 0.15 : 0));

      return {
        uid: `enm_${idx}_${Date.now()}`,
        side: "ENEMY",
        entity_id: canonicalKey.toLowerCase(),
        canonical_key: canonicalKey,
        enemy_id: canonicalKey,
        name: chosen.length > 1 ? `${baseName} ${String.fromCharCode(65 + idx)}` : baseName,
        level: enemyLv,
        isBoss,
        isMimic,
        isElite,
        extraActionsPerRound: isElite ? 1 : 0,
        element: primaryElem,
        secondaryElement: secondaryElem,
        hp: maxHp,
        maxHp,
        mp: maxMp,
        maxMp,
        atk,
        matk,
        def,
        mres,
        spd,
        eva,
        acc: (isMimic ? 12 : Number(raw.acc || 8) + (isTrueElite ? 6 : 0)) + dFlatBonus,
        bonusCritChance: critBonus,
        shieldHp: isTrueElite ? Math.round(maxHp * 0.18) : 0,
        defending: false,
        xp_reward: Math.max(1, Math.round(Number(raw.xp_reward || raw.base_xp || 20) * rewardXpMult * Number(diff.xp_mult || 1))),
        gold_reward: Math.max(1, Math.round(Number(raw.ruby_drop || raw.base_rubies || 15) * rewardRubyMult * Number(diff.ruby_mult || 1) * ngRubyMult)),
        loot_table_id: isBoss ? `DROP_B${boardNum}_BOSS` : (isMimic ? "DROP_MIMIC" : (isTrueElite ? "DROP_ELITE" : `DROP_B${boardNum}_MOB`)),
        sprite: spriteCandidates[0],
        spriteCandidates,
        abilities,
        cooldowns: {},
        primer: null,
        statuses: []
      };
    });
  }

  function findLowestHpAliveAllyIndex() {
    const sd = getSave();
    const party = (sd && sd.party) || [];
    let bestIdx = 0;
    let bestRatio = 2;
    party.forEach((h, idx) => {
      if ((h.hp || 0) > 0) {
        const r = h.hp / Math.max(1, h.maxHp || 1);
        if (r < bestRatio) {
          bestRatio = r;
          bestIdx = idx;
        }
      }
    });
    return bestIdx;
  }

  function ensureCombatUtilityUi() {
    const uiCombat = document.getElementById("ui-combat");
    if (!uiCombat) return;

    // Ensure action callout pill exists right beneath top HUD
    if (!document.getElementById("combat-callout-pill")) {
      const statusStrip = document.getElementById("combat-side-status-strip");
      const pill = document.createElement("div");
      pill.id = "combat-callout-pill";
      pill.className = "combat-callout-pill hidden";
      if (statusStrip && statusStrip.parentNode) {
        statusStrip.insertAdjacentElement("afterend", pill);
      } else {
        uiCombat.appendChild(pill);
      }
    }

    const modalHost = document.getElementById("game-shell") || document.body;

    // Ensure Log Drawer Modal exists on top-level shell (outside #ui-combat flex flow)
    if (!document.getElementById("combat-log-modal")) {
      const logBox = document.getElementById("combat-log");
      if (logBox) logBox.classList.add("hidden");
      const modal = document.createElement("div");
      modal.id = "combat-log-modal";
      modal.className = "modal-backdrop hidden";
      modal.style.display = "none";
      modal.innerHTML = `
        <div class="modal-card combat-inspect-card">
          <div class="modal-header">
            <span>📜 BATTLE LOG</span>
            <button id="btn-close-combat-log" type="button" class="modal-close-btn">✕</button>
          </div>
          <div class="modal-body">
            <div id="combat-log-drawer-list" class="combat-log-drawer-list"></div>
          </div>
        </div>
      `;
      modalHost.appendChild(modal);
      const closeLogModal = () => {
        modal.classList.add("hidden");
        modal.style.display = "none";
      };
      document.getElementById("btn-close-combat-log").onclick = closeLogModal;
      modal.addEventListener("click", (ev) => {
        if (ev.target === modal) closeLogModal();
      });
    }

    // Ensure Inspect Modal (Bestiary + Hero Character Sheet) exists on top-level shell
    if (!document.getElementById("combat-inspect-modal")) {
      const modal = document.createElement("div");
      modal.id = "combat-inspect-modal";
      modal.className = "modal-backdrop hidden";
      modal.style.display = "none";
      modal.innerHTML = `
        <div class="modal-card combat-inspect-card">
          <div class="modal-header">
            <span id="combat-inspect-title">INSPECT</span>
            <button id="btn-close-combat-inspect" type="button" class="modal-close-btn">✕</button>
          </div>
          <div id="combat-inspect-body" class="modal-body"></div>
        </div>
      `;
      modalHost.appendChild(modal);
      const closeInspectModal = () => {
        modal.classList.add("hidden");
        modal.style.display = "none";
      };
      document.getElementById("btn-close-combat-inspect").onclick = closeInspectModal;
      modal.addEventListener("click", (ev) => {
        if (ev.target === modal) closeInspectModal();
      });
    }
  }

  function syncLogDrawer() {
    const src = document.getElementById("combat-log");
    const dst = document.getElementById("combat-log-drawer-list");
    if (!src || !dst) return;
    dst.innerHTML = src.innerHTML || `<div class="combat-log-line">No combat actions yet.</div>`;
    dst.scrollTop = dst.scrollHeight;
  }

  function openBattleLogModal() {
    ensureCombatUtilityUi();
    syncLogDrawer();
    const modal = document.getElementById("combat-log-modal");
    if (modal) {
      modal.classList.remove("hidden");
      modal.style.display = "flex";
    }
  }

  function getSynergiesForHero(hero) {
    const heroElems = new Set(
      [hero.primary_element, hero.secondary_element, hero.sub_element]
        .filter(Boolean)
        .map(e => String(e).toLowerCase())
    );
    const primers = getTables().primers_and_synergies || [];
    return primers.filter(p => {
      const e1 = String(p.primer_element || "").toLowerCase();
      const e2 = String(p.detonator_element || "").toLowerCase();
      return heroElems.has(e1) || heroElems.has(e2);
    });
  }

  const HERO_SHEET_LORE = {
    mal: {
      themeClass: "crest-fire-holy",
      sheetImg: "assets/heroes/character_sheets/mal_character_sheet.png",
      blurb: "A quick-witted spark with a mind always three steps ahead of the battlefield. Mal’s true strength isn’t just the solar steel in his hand—it’s his ingenuity, cleverness, and uncanny knack for spotting a way through any puzzle. Where others see a dead end, he sees a brilliant shortcut waiting to be lit up."
    },
    gen: {
      themeClass: "crest-water-wind",
      sheetImg: "assets/heroes/character_sheets/gen_character_sheet.png",
      blurb: "Swift as the gale and gentle as falling snow, Gen carries a kindness that steadies everyone around her. Beneath her crisp aim and crystalline wings lies a soul of rare beauty—compassionate, bright, and fiercely loyal to the people she loves. Her strength comes from the warmth of her heart."
    },
    beefstew: {
      themeClass: "crest-earth-light",
      sheetImg: "assets/heroes/character_sheets/beefstew_character_sheet.png",
      blurb: "An immovable fortress of basalt, bronze, and crackling thunder—who mostly just wants to find the nicest patch of grass in the realm and chew on it in peace. Beefstew takes his sacred duty as frontline shield very seriously, right up until he spots a particularly lush meadow. Do not disturb him while he is grazing."
    },
    lambchop: {
      themeClass: "crest-dark-void",
      sheetImg: "assets/heroes/character_sheets/lambchop_character_sheet.png",
      blurb: "Soft-spoken, petite, and hopelessly fascinated by the macabre. Lambchop collects grave-dust, writes poetry about the void, and greets every battle with a serene smile and an unsettlingly enthusiastic speech about the inevitable march of doom. Somehow, she’s also the party’s healer—she just prefers to keep everyone alive on her own terms."
    }
  };

  function getHeroStatBreakdown(hero) {
    const sd = getSave();
    const lvl = Math.min(25, Math.max(1, Number((sd && sd.level) || 1)));
    const shortId = String(hero.id || "").toLowerCase().replace(/^hero_/, "");
    const canonicalId = "hero_" + shortId;
    const row = (getTables().heroes || []).find(
      r => String(r.hero_id || "").toLowerCase() === canonicalId || String(r.hero_name || "").toLowerCase() === shortId
    );

    const baseHp = row ? Number(row.base_hp || 120) : Number(hero.maxHp || 120);
    const baseMp = row ? Number(row.base_mp || 55) : Number(hero.maxMp || 55);
    const baseAtk = row ? Number(row.base_atk || 16) : Number(hero.atk || 16);
    const baseInt = row ? Number(row.base_int || baseAtk) : Number(hero.matk || baseAtk);
    const baseWis = row ? Number(row.base_wis || 12) : Number(hero.wis || 12);
    const baseDef = row ? Number(row.base_def || 12) : Number(hero.def || 12);
    const baseMres = row ? Number(row.base_mres || 12) : Number(hero.mres || 12);
    const baseSpd = row ? Number(row.base_spd || 12) : Number(hero.spd || 12);
    const baseEva = row ? Number(row.base_eva_pct || 6) : Number(hero.eva || 6);
    const baseAcc = row ? Number(row.base_acc_bonus || 2) : Number(hero.acc || 2);

    const hpPerLv = row && row.hp_per_lv !== "" ? Number(row.hp_per_lv) : 22;
    const mpPerLv = row && row.mp_per_lv !== "" ? Number(row.mp_per_lv) : 8;
    const atkPerLv = row && row.atk_per_lv !== "" ? Number(row.atk_per_lv) : 3.6;
    const intPerLv = row && row.int_per_lv !== "" ? Number(row.int_per_lv) : 3.4;
    const wisPerLv = row && row.wis_per_lv !== "" ? Number(row.wis_per_lv) : 3.0;
    const defPerLv = row && row.def_per_lv !== "" ? Number(row.def_per_lv) : 2.8;
    const mresPerLv = row && row.mres_per_lv !== "" ? Number(row.mres_per_lv) : 2.8;
    const spdPerLv = row && row.spd_per_lv !== "" ? Number(row.spd_per_lv) : 1.5;

    const baseTen = BASE_TENACITY_BY_HERO[shortId] || 12;
    const baseStats = {
      atk: Math.round(baseAtk + (lvl - 1) * atkPerLv),
      matk: Math.round(baseInt + (lvl - 1) * intPerLv),
      wis: Math.round(baseWis + (lvl - 1) * wisPerLv),
      def: Math.round(baseDef + (lvl - 1) * defPerLv),
      mres: Math.round(baseMres + (lvl - 1) * mresPerLv),
      spd: Math.round(baseSpd + (lvl - 1) * spdPerLv),
      acc: Math.round(baseAcc),
      eva: Math.round(baseEva),
      tenacity: baseTen
    };

    const totalStats = typeof window.getHeroComputedStats === "function"
      ? window.getHeroComputedStats(hero)
      : {
          maxHp: Math.round(baseHp + (lvl - 1) * hpPerLv),
          maxMp: Math.round(baseMp + (lvl - 1) * mpPerLv),
          atk: hero.atk || baseStats.atk,
          matk: hero.matk || baseStats.matk,
          wis: hero.wis || baseStats.wis,
          def: hero.def || baseStats.def,
          mres: hero.mres || baseStats.mres,
          spd: hero.spd || baseStats.spd,
          acc: hero.acc || baseStats.acc,
          eva: hero.eva || baseStats.eva,
          tenacity: hero.tenacity || baseTen
        };

    const liveTen = state.active
      ? (getHeroTenacity(hero) >= 999999 ? 999 : getHeroTenacity(hero))
      : (totalStats.tenacity || baseTen);

    const items = [
      { key: "atk", label: "ATK", base: baseStats.atk, total: totalStats.atk, suffix: "" },
      { key: "matk", label: "INT", base: baseStats.matk, total: totalStats.matk, suffix: "" },
      { key: "wis", label: "WIS", base: baseStats.wis, total: totalStats.wis, suffix: "" },
      { key: "def", label: "P.DEF", base: baseStats.def, total: totalStats.def, suffix: "" },
      { key: "mres", label: "M.RES", base: baseStats.mres, total: totalStats.mres, suffix: "" },
      { key: "spd", label: "SPD", base: baseStats.spd, total: totalStats.spd, suffix: "" },
      { key: "acc", label: "ACC", base: baseStats.acc, total: totalStats.acc, suffix: "" },
      { key: "eva", label: "EVA", base: baseStats.eva, total: totalStats.eva, suffix: "%" },
      { key: "tenacity", label: "TENACITY", base: baseStats.tenacity, total: liveTen, suffix: "" }
    ];

    return {
      items,
      hpBase: Math.round(baseHp + (lvl - 1) * hpPerLv),
      hpTotal: totalStats.maxHp,
      mpBase: Math.round(baseMp + (lvl - 1) * mpPerLv),
      mpTotal: totalStats.maxMp
    };
  }

  let sheetActiveTab = "profile";
  let sheetSelectedSlot = "Chest";

  function openHeroCharacterSheet(heroIdx) {
    if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("INSPECT_CODEX");
    const sd = getSave();
    const party = (sd && sd.party) || [];
    const safeIdx = Math.max(0, Math.min(party.length - 1, Number(heroIdx || 0)));
    const hero = party[safeIdx];
    if (!hero) return;
    ensureCombatUtilityUi();

    const modal = document.getElementById("combat-inspect-modal");
    const titleEl = document.getElementById("combat-inspect-title");
    const bodyEl = document.getElementById("combat-inspect-body");
    if (!modal || !bodyEl) return;

    const shortId = String(hero.id || "").toLowerCase().replace(/^hero_/, "");
    const loreMeta = HERO_SHEET_LORE[shortId] || {
      themeClass: "crest-fire-holy",
      sheetImg: `assets/heroes/character_sheets/${shortId}_character_sheet.png`,
      blurb: "An elemental champion bound to the Astral Board."
    };

    const stance = (hero.hp || 0) <= 0 ? "ko" : (hero.stance || "idle");
    const spriteSrc = typeof window.getHeroStanceSpritePath === "function"
      ? window.getHeroStanceSpritePath(hero, stance)
      : window.getHeroPortraitPath(hero.id);

    const lvl = Number((sd && sd.level) || 1);
    const xpVal = Number((sd && sd.xp) || 0);
    const hpCur = Number(hero.hp ?? hero.maxHp ?? 100);
    const hpMax = Math.max(1, Number(hero.maxHp || 100));
    const mpCur = Number(hero.mp ?? hero.maxMp ?? 40);
    const mpMax = Math.max(1, Number(hero.maxMp || 40));
    const lbVal = Math.max(0, Math.min(300, Number(hero.lb || 0)));

    const hpPct = Math.max(0, Math.min(100, Math.round((hpCur / hpMax) * 100)));
    const mpPct = Math.max(0, Math.min(100, Math.round((mpCur / mpMax) * 100)));
    const shPct = Math.max(0, Math.min(100, Math.round(((hero.shieldHp || 0) / hpMax) * 100)));
    const t1Pct = Math.max(0, Math.min(100, (lbVal / 100) * 100));
    const t2Pct = Math.max(0, Math.min(100, ((lbVal - 100) / 100) * 100));
    const t3Pct = Math.max(0, Math.min(100, ((lbVal - 200) / 100) * 100));

    const switcherHtml = party.map((ally, i) => `
      <button type="button" class="sheet-hero-pill ${i === safeIdx ? "active" : ""}" data-sidx="${i}">${ally.name}</button>
    `).join("");

    const tabBarHtml = `
      <div class="sheet-subtabs sheet-4tabs">
        <button type="button" class="sheet-subtab-btn ${sheetActiveTab === "profile" ? "active" : ""}" data-stab="profile">📜 Profile</button>
        <button type="button" class="sheet-subtab-btn ${sheetActiveTab === "armory" ? "active" : ""}" data-stab="armory">🛡️ Armory</button>
        <button type="button" class="sheet-subtab-btn ${sheetActiveTab === "abilities" ? "active" : ""}" data-stab="abilities">✨ Abilities</button>
        <button type="button" class="sheet-subtab-btn ${sheetActiveTab === "synergies" ? "active" : ""}" data-stab="synergies">⚡ Synergies</button>
      </div>
    `;

    let tabContentHtml = "";

    if (sheetActiveTab === "profile") {
      // Tab 1: Vertical scrolling watercolor showcase -> Name/Title/Elements/Blurb -> Gauges & Stats
      const breakdown = getHeroStatBreakdown(hero);
      const statsGridHtml = breakdown.items.map(st => {
        const diff = Number(st.total || 0) - Number(st.base || 0);
        const bonusBadge = diff > 0
          ? `<span class="stat-bonus-pos">+${diff}${st.suffix}</span>`
          : (diff < 0
            ? `<span class="stat-bonus-neg">${diff}${st.suffix}</span>`
            : `<span class="stat-bonus-zero">+0${st.suffix}</span>`);
        return `
          <div class="sheet-stat-card">
            <div class="ssc-top">
              <span class="ssc-label">${st.label}</span>
              <span class="ssc-total">${st.total}${st.suffix}</span>
            </div>
            <div class="ssc-sub">Base ${st.base}${st.suffix} ${bonusBadge}</div>
          </div>
        `;
      }).join("");

      const statusesHtml = (hero.statuses && hero.statuses.length > 0)
        ? renderSeparatedStatusChipsHtml(hero, true)
        : `<span class="inspect-muted">None active</span>`;

      tabContentHtml = `
        <div class="sheet-profile-scroll">
          <div class="sheet-watercolor-wrap ${loreMeta.themeClass}">
            <img class="sheet-watercolor-img" src="${loreMeta.sheetImg}" alt="${hero.name}" onerror="this.onerror=null;this.src='${window.getHeroPortraitPath(hero.id)}';" />
            <div class="sheet-scroll-hint">Scroll for Lore &amp; Stats ↓</div>
          </div>

          <div class="sheet-dossier-block ${loreMeta.themeClass}">
            <div class="sheet-name-row">
              <span class="sheet-hero-name">${hero.name}</span>
              <span class="sheet-lv-pill">Lv.${lvl} • ${xpVal} XP</span>
            </div>
            <div class="sheet-hero-title">${hero.title || "Elemental Hero"}</div>
            <div class="inspect-tags-row" style="margin-top:6px;">
              <span class="inspect-badge gold">${getElementIcon(hero.primary_element)} ${hero.primary_element}</span>
              <span class="inspect-badge">${getElementIcon(hero.secondary_element)} ${hero.secondary_element}</span>
              ${hero.sub_element && hero.sub_element !== "None" ? `<span class="inspect-badge cyan">${getElementIcon(hero.sub_element)} ${hero.sub_element}</span>` : ""}
            </div>
            <p class="sheet-dossier-blurb">"${loreMeta.blurb}"</p>
          </div>

          <div class="inspect-section">
            <div class="inspect-section-title">Vitals &amp; Limit Gauge</div>
            <div class="sheet-gauges-stack">
              <div class="sheet-gauge-row">
                <span class="sg-label">HP</span>
                <div class="side-bar-track hp sheet-bar">
                  <div class="side-bar-fill hp" style="width:${hpPct}%"></div>
                  ${shPct > 0 ? `<div class="side-bar-shield" style="width:${shPct}%"></div>` : ""}
                </div>
                <span class="sg-val">${hpCur}/${hpMax}${hero.shieldHp ? ` (+${hero.shieldHp})` : ""}</span>
              </div>
              <div class="sheet-gauge-row">
                <span class="sg-label">MP</span>
                <div class="side-bar-track mp sheet-bar">
                  <div class="side-bar-fill mp" style="width:${mpPct}%"></div>
                </div>
                <span class="sg-val">${mpCur}/${mpMax}</span>
              </div>
              <div class="sheet-gauge-row">
                <span class="sg-label">LB</span>
                <div class="side-lb-segs sheet-bar">
                  <div class="lb-seg ${lbVal >= 100 ? "ready" : ""}"><div style="width:${t1Pct}%"></div></div>
                  <div class="lb-seg locked-tier ${lbVal >= 200 ? "ready" : ""}"><div style="width:${t2Pct}%"></div></div>
                  <div class="lb-seg locked-tier ${lbVal >= 300 ? "ready" : ""}"><div style="width:${t3Pct}%"></div></div>
                </div>
                <span class="sg-val">${lbVal}/300</span>
              </div>
            </div>
            <div class="inspect-kv-line" style="margin-top:8px;">Active Statuses: ${statusesHtml}</div>
          </div>

          <div class="inspect-section">
            <div class="inspect-section-title">Current Stat Values (Base + Gear/Buff Bonus)</div>
            <div class="sheet-stats-4grid">${statsGridHtml}</div>
          </div>
        </div>
      `;
    } else if (sheetActiveTab === "armory") {
      // Tab 2: Astral Armory — Watercolor Silhouette + Featured Weapon Banner + 6+6 Slot Rails + Collection Vault
      const ic = (slug, fb) => (typeof window.uiIcon === "function" ? window.uiIcon(slug, fb, "slot-ic") : fb);
      const leftSlots = [
        { slot: "Weapon", label: "Weapon", icon: ic("slot_weapon", "⚔️"), isWeapon: true },
        { slot: "Head",   label: "Head",   icon: ic("slot_head", "👑") },
        { slot: "Chest",  label: "Chest",  icon: ic("slot_chest", "🛡️") },
        { slot: "Hands",  label: "Gloves", icon: ic("slot_gloves", "🧤") },
        { slot: "Legs",   label: "Legs",   icon: ic("slot_legs", "🦵") },
        { slot: "Feet",   label: "Feet",   icon: ic("slot_boots", "🥾") }
      ];
      const rightSlots = [
        { slot: "Cloak",   label: "Cloak",   icon: ic("slot_cloak", "🧥") },
        { slot: "Neck",    label: "Neck",    icon: ic("slot_neck", "📿") },
        { slot: "Ring 1",  label: "Ring 1",  icon: ic("slot_ring1", "💍") },
        { slot: "Ring 2",  label: "Ring 2",  icon: ic("slot_ring2", "💎") },
        { slot: "Relic 1", label: "Relic 1", icon: ic("slot_relic1", "🔮"), relicIdx: 0 },
        { slot: "Relic 2", label: "Relic 2", icon: ic("slot_relic2", "✨"), relicIdx: 1 }
      ];

      const armorCatalog = getTables().armor || [];
      const weaponCatalog = getTables().weapons || [];
      const relicCatalog = getTables().relics || [];
      const equippedMap = (hero.armor && typeof hero.armor === "object") ? hero.armor : {};
      const heroRelicSlots = typeof window.ensureHeroRelicsArray === "function"
        ? window.ensureHeroRelicsArray(hero)
        : (Array.isArray(hero.relics) ? [hero.relics[0] || null, hero.relics[1] || null] : [null, null]);
      const unlockedMap = (sd && sd.armoryUnlocked && typeof sd.armoryUnlocked === "object") ? sd.armoryUnlocked : {};

      const heroSetEntries = typeof window.getHeroActiveArmorSets === "function"
        ? window.getHeroActiveArmorSets(hero, sd)
        : [];
      const activeSets = heroSetEntries.filter(s => s.effectivePieces >= 2);
      const hasOrinKeystone = typeof window.partyHasOrinKeystone === "function" && window.partyHasOrinKeystone(sd);

      // Featured equipped weapon (supports T00 starter weapons + T01..T13 catalog weapons)
      const wpnId = hero.weaponId || `WPN_${shortId.toUpperCase()}_T00`;
      const wpnObj = (wpnId ? weaponCatalog.find(w => String(w.item_id || w.weapon_id || "").toUpperCase() === String(wpnId).toUpperCase()) : null)
        || (typeof window.getStarterWeaponMeta === "function" ? window.getStarterWeaponMeta(wpnId) : null);
      const wpnTemper = typeof window.getSlotTemperRank === "function" ? window.getSlotTemperRank(hero, "weapon", sd) : Number((sd && sd.slotTemper && sd.slotTemper[`hero_${shortId}_weapon`]) || 0);
      const wpnName = wpnObj ? (wpnObj.weapon_name || wpnObj.item_name || wpnId) : (wpnId || "Standard Elemental Armament");
      const wpnTierTag = wpnObj ? String(wpnObj.tier || `T${String(wpnObj.tier_num ?? 0).padStart(2, "0")}`).replace(/^TT/i, "T") : "T00";
      const wpnSub = wpnObj
        ? `${wpnObj.elements || wpnObj.element || hero.primary_element} • Tier ${wpnTierTag}${Number(wpnObj.atk_bonus || 0) ? ` • +${wpnObj.atk_bonus} ATK` : ""}${Number(wpnObj.int_bonus || 0) ? ` • +${wpnObj.int_bonus} INT` : ""}${wpnObj.passive_bonus ? ` • ${wpnObj.passive_bonus}` : ""}`
        : `${hero.primary_element} • Equipped Weapon`;
      const wpnSpriteCandidates = typeof window.getWeaponSpriteCandidates === "function"
        ? window.getWeaponSpriteCandidates(wpnId, wpnObj)
        : [`assets/weapons/${String(wpnId).toLowerCase()}.png`];

      const eqSumRow = getHeroEquippedSummonRow(hero);
      const sumStoneCands = (eqSumRow && window.SummonSystem && typeof window.SummonSystem.getStoneIconCandidates === "function")
        ? window.SummonSystem.getStoneIconCandidates(eqSumRow)
        : ["assets/ui/icons/slot_relic1.png"];
      const sumCatalog = (window.SummonSystem && typeof window.SummonSystem.getCatalog === "function")
        ? window.SummonSystem.getCatalog()
        : (getTables().summons || []);

      const armoryBgCandidates = [
        `assets/armory/${shortId}_armory_bg.png`,
        `assets/heroes/armory/${shortId}_armory_bg.png`,
        `assets/armory/${shortId}_armory_bg.PNG`,
        `assets/armory/${shortId}_armory_bg.jpg`,
        loreMeta.sheetImg || window.getHeroPortraitPath(hero.id)
      ];

      const getRarityClass = (r) => {
        const low = String(r || "").toLowerCase();
        if (low.includes("divine") || low.includes("sovereign") || low.includes("mythic") || low.includes("legend")) return "rarity-legendary";
        if (low.includes("epic")) return "rarity-epic";
        if (low.includes("rare")) return "rarity-rare";
        if (low.includes("uncommon")) return "rarity-uncommon";
        return "rarity-common";
      };

      const renderRailSlot = (def) => {
        const isSel = sheetSelectedSlot === def.slot ? "selected" : "";
        if (def.isWeapon) {
          return `
            <button type="button" class="astral-slot-btn ${wpnId ? "equipped" : "empty"} ${wpnObj ? getRarityClass(wpnObj.rarity) : ""} ${isSel}" data-bslot="Weapon">
              <img class="asb-wpn-img" src="${wpnSpriteCandidates[0]}" alt="${wpnName}" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline';" />
              <span class="asb-icon" style="display:none;">${def.icon}</span>
              <span class="asb-label">${def.label}</span>
              ${wpnTemper > 0 ? `<span class="bsn-temper">+${wpnTemper}</span>` : ""}
            </button>
          `;
        }
        if (typeof def.relicIdx === "number") {
          const rid = heroRelicSlots[def.relicIdx];
          const rObj = rid ? relicCatalog.find(r => String(r.relic_id || r.item_id || "").toUpperCase() === String(rid).toUpperCase()) : null;
          const rIcons = (rObj && typeof window.getItemIconCandidates === "function") ? window.getItemIconCandidates(rObj, "relics") : [];
          return `
            <button type="button" class="astral-slot-btn ${rid ? "equipped" : "empty"} ${rObj ? getRarityClass(rObj.rarity) : ""} ${isSel}" data-bslot="${def.slot}">
              ${rIcons.length ? `<img class="asb-wpn-img" src="${rIcons[0]}" data-fallbacks="${rIcons.slice(1).join("|")}" data-fidx="0" alt="${def.label}" onerror="if(window.stepImgFallback){window.stepImgFallback(this);}else{this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline';}" /><span class="asb-icon" style="display:none;">${def.icon}</span>` : `<span class="asb-icon">${def.icon}</span>`}
              <span class="asb-label">${def.label}</span>
            </button>
          `;
        }
        const eqId = equippedMap[def.slot];
        const eqObj = eqId ? armorCatalog.find(a => (a.item_id || a.armor_id) === eqId) : null;
        const eqIcons = (eqObj && typeof window.getEquipmentIconCandidates === "function") ? window.getEquipmentIconCandidates(eqObj) : [];
        const tRank = typeof window.getSlotTemperRank === "function" ? window.getSlotTemperRank(hero, def.slot, sd) : Number((sd && sd.slotTemper && sd.slotTemper[`hero_${shortId}_${def.slot}`]) || 0);
        return `
          <button type="button" class="astral-slot-btn ${eqId ? "equipped" : "empty"} ${eqObj ? getRarityClass(eqObj.rarity) : ""} ${isSel}" data-bslot="${def.slot}">
            ${eqIcons.length ? `<img class="asb-wpn-img" src="${eqIcons[0]}" data-fallbacks="${eqIcons.slice(1).join("|")}" data-fidx="0" alt="${def.label}" onerror="if(window.stepImgFallback){window.stepImgFallback(this);}else{this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline';}" /><span class="asb-icon" style="display:none;">${def.icon}</span>` : `<span class="asb-icon">${def.icon}</span>`}
            <span class="asb-label">${def.label}</span>
            ${tRank > 0 ? `<span class="bsn-temper">+${tRank}</span>` : ""}
          </button>
        `;
      };

      // Build inspector card for currently selected slot
      let detailHtml = "";
      const heroGemMile = (window.GemSystem && typeof window.GemSystem.getNextSocketMilestoneInfo === "function")
        ? window.GemSystem.getNextSocketMilestoneInfo(hero, sd)
        : { totalTemper: 0, unlockedSockets: 0, maxSockets: 5, nextMilestone: 10 };
      const heroGemSockets = (window.GemSystem && typeof window.GemSystem.ensureHeroGemSockets === "function")
        ? window.GemSystem.ensureHeroGemSockets(hero)
        : [null, null, null, null, null];

      if (/^Gem\s*[1-5]$/.test(String(sheetSelectedSlot || "")) && window.GemSystem) {
        const gSlotIdx = Number(String(sheetSelectedSlot).replace(/\D+/g, "")) - 1;
        const reqT = (gSlotIdx + 1) * 10;
        const isSockUnlocked = heroGemMile.unlockedSockets > gSlotIdx;
        const curGemId = isSockUnlocked ? heroGemSockets[gSlotIdx] : null;
        const curGemObj = curGemId ? window.GemSystem.findGem(curGemId) : null;
        const availBagGems = window.GemSystem.getCatalog().filter(g => window.GemSystem.getBagGemQty(g.gem_id, sd) > 0);
        const quickPickHtml = isSockUnlocked
          ? (availBagGems.length > 0
              ? `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:5px;">
                  ${availBagGems.map(bg => `<button type="button" class="hud-chip-btn btn-armory-socket-gem" data-sgid="${bg.gem_id}" data-sgsidx="${gSlotIdx}" style="padding:3px 7px;font-size:0.60rem;border-color:${Number(bg.tier_num) === 3 ? "#facc15" : "#38bdf8"};">${window.GemSystem.getFamilyGlyph(bg)} ${bg.gem_name} (×${window.GemSystem.getBagGemQty(bg.gem_id, sd)})</button>`).join("")}
                </div>`
              : `<div class="ssi-meta" style="margin-top:4px;color:#94a3b8;">No spare Gemstones in Bag — find Gems in Chests, Mimics, Bosses, or Barnaby's Gems Tab!</div>`)
          : "";
        detailHtml = !isSockUnlocked
          ? `<div class="sheet-slot-inspector">
              <div class="ssi-title">🔒 Gem Socket ${gSlotIdx + 1}/5 — Locked (${heroGemMile.totalTemper}/${reqT} Forge Tempers)</div>
              <div class="ssi-meta">Temper ${hero.name}'s weapon &amp; armor slots at the Astral Blacksmith to reach <strong>${reqT} cumulative Temper ranks</strong> and permanently awaken Socket ${gSlotIdx + 1}.</div>
            </div>`
          : (curGemObj
              ? `<div class="sheet-slot-inspector">
                  <div class="ssi-title" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <span>💎 ${curGemObj.gem_name} <span class="inspect-badge gold">${curGemObj.tier_label}</span></span>
                    <button type="button" class="hud-chip-btn btn-armory-unsocket-gem" data-ugsidx="${gSlotIdx}" style="padding:3px 8px;font-size:0.62rem;">UNSOCKET (FREE)</button>
                  </div>
                  <div class="ssi-meta">Socket ${gSlotIdx + 1}/5 • Bonus: <strong style="color:#86efac;">${curGemObj.stat_summary}</strong></div>
                  ${quickPickHtml}
                </div>`
              : `<div class="sheet-slot-inspector">
                  <div class="ssi-title">💎 ${hero.name} — Gem Socket ${gSlotIdx + 1}/5 Empty</div>
                  <div class="ssi-meta">Tap any Gemstone from your Bag below (stacking multiple of the same Gem is allowed!):</div>
                  ${quickPickHtml}
                </div>`);
      } else if (sheetSelectedSlot === "Summon") {
        detailHtml = eqSumRow
          ? `
            <div class="sheet-slot-inspector">
              <div class="ssi-title" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <span>🌟 ${eqSumRow.stone_name} — ${eqSumRow.summon_name} <span class="inspect-badge gold">${eqSumRow.element}</span></span>
                <div style="display:flex;gap:4px;">
                  <button type="button" class="hud-chip-btn btn-armory-preview-summon" data-psid="${eqSumRow.summon_id}" style="padding:3px 7px;font-size:0.60rem;border-color:#c084fc;color:#f3e8ff;">▶ CUT-IN</button>
                  <button type="button" class="hud-chip-btn btn-armory-unequip-summon" data-usid="${eqSumRow.stone_id}" style="padding:3px 8px;font-size:0.62rem;">UNEQUIP</button>
                </div>
              </div>
              <div class="ssi-meta">Passive: <strong>${eqSumRow.passive_summary}</strong></div>
              <div class="ssi-meta">Astral Call (1×/Battle • ${eqSumRow.mp_cost} MP): <strong>${eqSumRow.call_name}</strong> — ${eqSumRow.call_effect}</div>
            </div>
          `
          : `
            <div class="sheet-slot-inspector">
              <div class="ssi-title">${hero.name} — Summon Stone Socket Empty</div>
              <div class="ssi-meta">Tap any unsealed Summoning Stone in the Collection Vault below (or open Bag → Summons / Orin's Starchart) to attune 1 unique Astral Summon to ${hero.name}.</div>
            </div>
          `;
      } else if (sheetSelectedSlot === "Weapon") {
        detailHtml = `
          <div class="sheet-slot-inspector">
            <div class="ssi-title">⚔️ ${wpnName} ${wpnTemper > 0 ? `<span class="stat-bonus-pos">(Temper +${wpnTemper})</span>` : ""}</div>
            <div class="ssi-meta">Slot: <strong>Weapon</strong> • ${wpnSub}</div>
          </div>
        `;
      } else if (sheetSelectedSlot === "Relic 1" || sheetSelectedSlot === "Relic 2") {
        const rIdx = sheetSelectedSlot === "Relic 1" ? 0 : 1;
        const rid = heroRelicSlots[rIdx];
        const rObj = rid ? relicCatalog.find(r => String(r.relic_id || r.item_id || "").toUpperCase() === String(rid).toUpperCase()) : null;
        detailHtml = rObj
          ? `
            <div class="sheet-slot-inspector">
              <div class="ssi-title" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <span>🔮 ${rObj.relic_name || rObj.item_name || rid} <span class="inspect-badge gold">${rObj.rarity || "Relic"}</span></span>
                <button type="button" class="hud-chip-btn btn-armory-unequip-relic" data-urid="${rid}" data-uslot="${sheetSelectedSlot}" style="padding:3px 8px;font-size:0.62rem;">UNEQUIP</button>
              </div>
              <div class="ssi-meta">Wearer: <strong>${hero.name} (${sheetSelectedSlot})</strong> • ${rObj.effect_description || "Elemental Mastery Relic"}</div>
            </div>
          `
          : `
            <div class="sheet-slot-inspector">
              <div class="ssi-title">${hero.name} — ${sheetSelectedSlot} Empty</div>
              <div class="ssi-meta">Tap any unlocked Mastery Relic in the Collection Vault below (or open your Bag) to equip up to 2 Relics on ${hero.name}.</div>
            </div>
          `;
      } else {
        const selId = equippedMap[sheetSelectedSlot];
        const selEq = selId ? armorCatalog.find(a => (a.item_id || a.armor_id) === selId) : null;
        const selTemper = typeof window.getSlotTemperRank === "function" ? window.getSlotTemperRank(hero, sheetSelectedSlot, sd) : Number((sd && sd.slotTemper && sd.slotTemper[`hero_${shortId}_${sheetSelectedSlot}`]) || 0);
        detailHtml = selEq
          ? `
            <div class="sheet-slot-inspector">
              <div class="ssi-title">${selEq.item_name || selEq.armor_name || selId} ${selTemper > 0 ? `<span class="stat-bonus-pos">(Temper +${selTemper})</span>` : ""}</div>
              <div class="ssi-meta">Slot: <strong>${sheetSelectedSlot}</strong> • Tier: <strong>T${selEq.tier_num || selEq.tier || "—"}</strong> • Rarity: <strong>${selEq.rarity || "Standard"}</strong>${selEq.set_name ? ` • Set: <strong>${selEq.set_name}</strong>` : ""}</div>
              <div class="ssi-stats">
                ${selEq.primary_stat ? `<span>Primary: <strong>${selEq.primary_stat}</strong> <em class="stat-bonus-pos">+${selEq.primary_val}</em></span>` : ""}
                ${selEq.secondary_stat ? `<span>Secondary: <strong>${selEq.secondary_stat}</strong> <em class="stat-bonus-pos">+${selEq.secondary_val}</em></span>` : ""}
              </div>
              ${(() => {
                const matchSet = heroSetEntries.find(s => s.setName === selEq.set_name || Number(s.tier) === Number(selEq.tier_num || selEq.tier || 1));
                const texts = matchSet ? matchSet.allTexts : (typeof window.getCanonicalSetBonusTexts === "function" ? window.getCanonicalSetBonusTexts(shortId, selEq.tier_num || selEq.tier || 1, selEq) : null);
                const eff = matchSet ? matchSet.effectivePieces : 0;
                if (!texts) return "";
                const rowFmt = (req, txt) => `<div style="font-size:0.66rem;line-height:1.3;color:${eff >= req ? "#4ade80" : "#94a3b8"};">${eff >= req ? "✅" : "▫️"} <strong>(${req}pc)</strong> ${txt}</div>`;
                return `<div style="margin-top:6px;padding-top:5px;border-top:1px solid rgba(148,163,184,0.2);display:flex;flex-direction:column;gap:2px;">${rowFmt(2, texts.b2)}${rowFmt(4, texts.b4)}${rowFmt(6, texts.b6)}${rowFmt(9, texts.b9)}</div>`;
              })()}
            </div>
          `
          : `
            <div class="sheet-slot-inspector">
              <div class="ssi-title">${sheetSelectedSlot} Slot — Empty</div>
              <div class="ssi-meta">No armor piece equipped in <strong>${sheetSelectedSlot}</strong>${selTemper > 0 ? ` • Slot Temper: <strong class="stat-bonus-pos">+${selTemper}</strong>` : ""}.</div>
            </div>
          `;
      }

      // Build Persistent Astral Armory Collection Vault (all 14 Hero Weapons T00-T13, Hero Armor Sets, & all 32 Mastery Relics)
      const clearsNow = Math.max(0, Number((sd && sd.clearCount) || 0));
      const heroWeapons = weaponCatalog
        .filter(w => {
          const owner = String(w.hero || w.hero_id || "").toLowerCase().replace(/^hero_/, "");
          return owner === shortId || owner.includes(shortId);
        })
        .sort((a, b) => Number(a.tier_num ?? 0) - Number(b.tier_num ?? 0));

      const heroArmorPool = armorCatalog.filter(a => {
        const owner = String(a.hero || a.hero_id || a.allowed_hero || "").toLowerCase().replace(/^hero_/, "");
        if (shortId === "beefstew" && owner === "bee") return true;
        if (shortId === "lambchop" && owner === "lam") return true;
        return !owner || owner.includes(shortId) || owner === "all";
      });

      const equippedArmorIds = new Set(Object.values(equippedMap).filter(Boolean));
      const equippedRelicIds = new Set(heroRelicSlots.filter(Boolean).map(x => String(x).toUpperCase()));

      const collectionItems = [
        ...sumCatalog.map(s => {
          const stnId = s.stone_id;
          const sOwned = (window.SummonSystem && typeof window.SummonSystem.isSummonUnlocked === "function")
            ? window.SummonSystem.isSummonUnlocked(stnId, sd)
            : Boolean(unlockedMap[stnId]);
          if (sOwned) unlockedMap[stnId] = true;
          const sWearer = (window.SummonSystem && typeof window.SummonSystem.findStoneWearer === "function")
            ? window.SummonSystem.findStoneWearer(stnId, sd)
            : null;
          const onThisHero = Boolean(eqSumRow && String(eqSumRow.stone_id).toUpperCase() === String(stnId).toUpperCase());
          const sIcons = (window.SummonSystem && typeof window.SummonSystem.getStoneIconCandidates === "function")
            ? window.SummonSystem.getStoneIconCandidates(s)
            : [`assets/summons/stones/${String(stnId).toLowerCase()}.png`];
          return {
            id: stnId,
            name: `${s.stone_name} (${s.summon_name})`,
            tag: (!onThisHero && sWearer && sWearer.hero) ? `🌟 On ${sWearer.hero.name}` : `Summon • ${s.element} (B${s.board_gate})`,
            rarity: "Mythic",
            icon: "🌟",
            imgSrc: sIcons[0] || "",
            imgFallbacks: sIcons.slice(1).join("|"),
            isEquipped: onThisHero
          };
        }),
        ...heroWeapons.map(w => {
          const wid = w.item_id || w.weapon_id;
          const tNum = Number(w.tier_num ?? 0);
          const tLabel = String(w.tier || `T${String(tNum).padStart(2, "0")}`).replace(/^TT/i, "T");
          return {
            id: wid,
            name: w.weapon_name || w.item_name || wid,
            tag: tNum === 13 && clearsNow < 1 ? "🔥 Forging (1 Clear)" : `WPN ${tLabel}`,
            rarity: w.rarity,
            icon: "⚔️",
            imgSrc: `assets/weapons/${String(wid).toLowerCase()}.png`,
            isEquipped: String(wpnId).toUpperCase() === String(wid).toUpperCase()
          };
        }),
        ...relicCatalog.map(r => {
          const rid = r.relic_id || r.item_id;
          const rIcons = typeof window.getItemIconCandidates === "function" ? window.getItemIconCandidates(r, "relics") : [];
          const wearer = typeof window.findRelicWearer === "function" ? window.findRelicWearer(rid, sd) : null;
          const onThisHero = equippedRelicIds.has(String(rid || "").toUpperCase());
          const otherWearerTag = (!onThisHero && wearer && wearer.hero) ? `🔮 On ${wearer.hero.name}` : `Relic • ${r.rarity || "Astral"}`;
          return {
            id: rid,
            name: r.relic_name || r.item_name || rid,
            tag: otherWearerTag,
            rarity: r.rarity,
            icon: "🔮",
            imgSrc: rIcons[0] || "",
            imgFallbacks: rIcons.slice(1).join("|"),
            isEquipped: onThisHero
          };
        }),
        ...heroArmorPool.map(a => {
          const aid = a.item_id || a.armor_id;
          const aIcons = typeof window.getEquipmentIconCandidates === "function" ? window.getEquipmentIconCandidates(a) : [];
          return {
            id: aid,
            name: a.item_name || a.armor_name || aid,
            tag: `T${a.tier_num || a.tier || 1} ${a.slot || "Armor"}`,
            rarity: a.rarity,
            icon: "🛡️",
            imgSrc: aIcons[0] || "",
            imgFallbacks: aIcons.slice(1).join("|"),
            isEquipped: equippedArmorIds.has(aid)
          };
        })
      ];

      const unlockedCount = collectionItems.filter(it => Boolean(unlockedMap[it.id])).length;
      const collectionGridHtml = collectionItems.length > 0
        ? collectionItems.map(it => {
            const isOwned = Boolean(unlockedMap[it.id]);
            const visualHtml = isOwned && it.imgSrc
              ? `<img class="vic-thumb" src="${it.imgSrc}" data-fallbacks="${it.imgFallbacks || ""}" data-fidx="0" alt="${it.name}" onerror="if(window.stepImgFallback){window.stepImgFallback(this);}else{this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';}" /><div class="vic-icon" style="display:none;">${it.icon}</div>`
              : `<div class="vic-icon">${isOwned ? it.icon : "🔒"}</div>`;
            return `
              <div class="vault-item-card ${isOwned ? `unlocked ${getRarityClass(it.rarity)}` : "locked"} ${it.isEquipped ? "is-equipped" : ""}" data-vid="${it.id}" data-vowned="${isOwned ? "1" : "0"}">
                ${visualHtml}
                <div class="vic-name">${isOwned ? it.name : "???"}</div>
                <div class="vic-tag">${it.isEquipped ? "✅ EQUIPPED" : it.tag}</div>
              </div>
            `;
          }).join("")
        : `<div class="inspect-muted">No armory catalog entries loaded yet.</div>`;

      tabContentHtml = `
        <div class="astral-armory-wrap">
          <div class="astral-armory-stage">
            <img class="astral-armory-bg" src="${armoryBgCandidates[0]}" alt="${hero.name} Astral Armory" />
            <div class="astral-armory-scrim"></div>

            <div class="astral-weapon-banner">
              <div class="awb-thumb-wrap">
                <img class="awb-wpn-img" src="${wpnSpriteCandidates[0]}" alt="${wpnName}" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';" />
                <div class="awb-icon" style="display:none;">⚔️</div>
              </div>
              <div class="awb-meta">
                <div class="awb-kicker">CURRENT WEAPON</div>
                <div class="awb-title">${wpnName}${wpnTemper > 0 ? ` <span class="stat-bonus-pos">+${wpnTemper}</span>` : ""}</div>
                <div class="awb-sub">${wpnSub}</div>
              </div>
            </div>

            <button type="button" class="astral-weapon-banner astral-summon-socket-banner ${sheetSelectedSlot === "Summon" ? "selected" : ""}" data-bslot="Summon" style="margin-top:6px;width:100%;text-align:left;cursor:pointer;border-color:${eqSumRow ? "#e879f9" : "rgba(148,163,184,0.45)"};background:linear-gradient(90deg,rgba(46,16,101,0.82),rgba(15,23,42,0.86));">
              <div class="awb-thumb-wrap" style="border-color:${eqSumRow ? "#f5d0fe" : "#475569"};">
                ${eqSumRow
                  ? `<img class="awb-wpn-img" src="${sumStoneCands[0]}" data-fallbacks="${sumStoneCands.slice(1).join("|")}" data-fidx="0" alt="${eqSumRow.stone_name}" onerror="if(window.stepImgFallback){window.stepImgFallback(this);}else{this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';}" /><div class="awb-icon" style="display:none;">🌟</div>`
                  : `<div class="awb-icon" style="opacity:0.55;">🌟</div>`}
              </div>
              <div class="awb-meta" style="flex:1;">
                <div class="awb-kicker" style="color:#f5d0fe;">ASTRAL SUMMON STONE SOCKET (1 UNIQUE PER HERO)</div>
                <div class="awb-title">${eqSumRow ? `${eqSumRow.stone_name} • ${eqSumRow.summon_name}` : "Empty Summon Socket — Tap to Inspect"}</div>
                <div class="awb-sub">${eqSumRow ? `${eqSumRow.element} • ${eqSumRow.passive_summary} • Call: ${eqSumRow.call_name} (${eqSumRow.mp_cost} MP)` : "Unseal Summoning Stones via Orin's Starchart or equip from Vault below"}</div>
              </div>
            </button>

            ${window.GemSystem ? `
              <div class="armory-gem-sockets-bar">
                <div class="ags-header">
                  <span class="ags-kicker">💎 ASTRAL GEM SOCKETS (${heroGemMile.unlockedSockets}/5 UNLOCKED)</span>
                  <span class="ags-temper-pill">🔨 ${heroGemMile.totalTemper}/50 Tempers</span>
                </div>
                <div class="ags-row">
                  ${[0, 1, 2, 3, 4].map(sIdx => {
                    const reqT = (sIdx + 1) * 10;
                    const unl = heroGemMile.unlockedSockets > sIdx;
                    const gid = unl ? heroGemSockets[sIdx] : null;
                    const gObj = gid ? window.GemSystem.findGem(gid) : null;
                    const gCands = gObj ? window.GemSystem.getGemIconCandidates(gObj) : [];
                    const slotName = `Gem ${sIdx + 1}`;
                    return `<button type="button" class="ags-slot-btn ${unl ? (gObj ? `filled tier-${gObj.tier_num}` : "open") : "locked"} ${sheetSelectedSlot === slotName ? "selected" : ""}" data-bslot="${slotName}">
                      ${!unl
                        ? `<span style="font-size:0.86rem;">🔒</span><span class="ags-slot-lbl">${reqT}T</span>`
                        : (gObj
                            ? `<img class="ags-slot-img" src="${gCands[0]}" data-fallbacks="${gCands.slice(1).join("|")}" data-fidx="0" alt="${gObj.gem_name}" onerror="if(window.stepImgFallback){window.stepImgFallback(this);}else{this.style.display='none';}" /><span class="ags-slot-lbl">${gObj.gem_family} T${gObj.tier_num}</span>`
                            : `<span style="font-size:0.86rem;opacity:0.5;">◇</span><span class="ags-slot-lbl">Socket ${sIdx + 1}</span>`)}
                    </button>`;
                  }).join("")}
                </div>
              </div>
            ` : ""}

            <div class="astral-6x6-grid">
              <div class="astral-rail left">
                ${leftSlots.map(renderRailSlot).join("")}
              </div>
              <div class="astral-center-spacer"></div>
              <div class="astral-rail right">
                ${rightSlots.map(renderRailSlot).join("")}
              </div>
            </div>

            <button type="button" id="btn-scroll-collection" class="astral-collection-cta">
              VIEW COLLECTION ↓ (${unlockedCount}/${collectionItems.length})
            </button>
          </div>

          <div class="sheet-set-banner">
            ${activeSets.length > 0
              ? `✨ Active Set Bonuses${hasOrinKeystone ? ` <span class="inspect-badge gold">🔑 Orin's Keystone (+1 Set Pc)</span>` : ""}:<div style="margin-top:4px;display:flex;flex-direction:column;gap:3px;">${activeSets.map(s => {
                  const tierLabel = s.effectivePieces >= 9 ? "9pc CAPSTONE" : (s.effectivePieces >= 6 ? "6pc" : (s.effectivePieces >= 4 ? "4pc" : "2pc"));
                  const pcNote = s.keystoneBoosted ? `${s.rawPieces}+1=${s.effectivePieces}/9` : `${s.effectivePieces}/9`;
                  const descList = s.bonuses.map(b => `[${b.pieces}pc] ${b.text}`).join(" • ");
                  return `<div style="font-size:0.68rem;line-height:1.3;"><strong>${s.setName} (${pcNote} • ${tierLabel})</strong>: <span style="color:#cbd5e1;">${descList}</span></div>`;
                }).join("")}</div>`
              : `🛡️ Equip <strong>2 / 4 / 6 / 9</strong> pieces across any Armor Sets to mix &amp; match Set Bonuses!`}
          </div>

          ${detailHtml}

          <div id="astral-collection-vault" class="inspect-section astral-vault-section">
            <div class="inspect-section-title">Persistent Astral Armory (${unlockedCount}/${collectionItems.length} Unlocked)</div>
            <div class="astral-vault-grid">${collectionGridHtml}</div>
          </div>
        </div>
      `;
    } else if (sheetActiveTab === "abilities") {
      // Tab 3: Equipped Weapon + Both Basic Attacks + Full Spellbook + Limit Break Tiers
      const wpnId = hero.weaponId || `WPN_${shortId.toUpperCase()}_T00`;
      const wpnObj = (wpnId ? (getTables().weapons || []).find(w => String(w.item_id || w.weapon_id || "").toUpperCase() === String(wpnId).toUpperCase()) : null)
        || (typeof window.getStarterWeaponMeta === "function" ? window.getStarterWeaponMeta(wpnId) : null);
      const wpnTemper = typeof window.getSlotTemperRank === "function" ? window.getSlotTemperRank(hero, "weapon", sd) : Number((sd && sd.slotTemper && sd.slotTemper[`hero_${shortId}_weapon`]) || 0);
      const wpnName = wpnObj ? (wpnObj.weapon_name || wpnObj.item_name || wpnId) : (wpnId || "Standard Elemental Armament");

      const canonicalId = `hero_${shortId}`;
      const allHeroRows = (getTables().hero_spells || []).filter(s => String(s.hero_id || "").toLowerCase() === canonicalId);
      const regRow = allHeroRows.find(s => s.action_type === "Basic_Attack");
      const accRow = allHeroRows.find(s => s.action_type === "Accurate_Attack");
      const allSpells = allHeroRows.filter(s => String(s.action_type || "") === "Spell");

      const spellbookHtml = allSpells.length > 0
        ? allSpells.map(sp => {
            const reqLv = Number(sp.unlock_level || 1);
            const unlocked = lvl >= reqLv;
            const normSp = normalizeSpell(sp, hero);
            const roleTag = sp.synergy_role && sp.synergy_role !== "None" ? ` • ${sp.synergy_role}` : "";
            return `
              <div class="sheet-spell-row ${unlocked ? "unlocked" : "locked"}">
                <div class="ssr-head">
                  <span class="ssr-name">${unlocked ? getElementIcon(sp.element) : "🔒"} ${sp.ability_name}</span>
                  <span class="ssr-meta">${unlocked ? `${normSp.mpCost} MP • ${sp.element}${roleTag}` : `Unlocks Lv.${reqLv}`}</span>
                </div>
                <div class="ssr-desc">${[sp.effect_summary || sp.description, sp.bonus_effect && sp.bonus_effect !== "None" ? sp.bonus_effect : ""].filter(Boolean).join(" — ") || `${sp.element} ${sp.target_type || "Single_Enemy"} (${sp.skill_mult || 1}x ${sp.scaling_stat || "INT"}).`}</div>
              </div>
            `;
          }).join("")
        : `<div class="inspect-muted">No spells listed for this hero.</div>`;

      const lbOptions = getHeroLimitOptions(hero);
      const lbListHtml = lbOptions.map(o => `
        <div class="sheet-lb-row ${o.unlocked ? "ready" : ""}">
          <div class="slr-head">
            <span>⚡ ${o.name}</span>
            <span>${o.unlocked ? "AVAILABLE" : `${o.reqGauge} LB`}</span>
          </div>
          <div class="slr-desc">${o.desc}</div>
        </div>
      `).join("");

      tabContentHtml = `
        <div class="inspect-section">
          <div class="inspect-section-title">Equipped Weapon &amp; Basic Attacks</div>
          <div class="sheet-weapon-banner">
            <div>
              <div class="swb-name">⚔️ ${wpnName} ${wpnTemper > 0 ? `<span class="stat-bonus-pos">+${wpnTemper} Temper</span>` : ""}</div>
              <div class="swb-sub">${wpnObj ? `${wpnObj.element || hero.primary_element} • Tier T${wpnObj.tier || "00"}${wpnObj.atk_bonus ? ` • +${wpnObj.atk_bonus} ATK` : ""}${wpnObj.int_bonus ? ` • +${wpnObj.int_bonus} INT` : ""}` : `${hero.primary_element} • ${hero.secondary_element}`}</div>
            </div>
          </div>
          <div class="sheet-atk-pair">
            <div class="sheet-atk-box">
              <div class="sab-title">${(regRow && regRow.ability_name) || "Regular Attack"}</div>
              <div class="sab-sub">${(regRow && (regRow.effect_summary || regRow.bonus_effect || regRow.description)) || `100% ${hero.primary_element} ATK • +15 LB`}</div>
            </div>
            <div class="sheet-atk-box">
              <div class="sab-title">${(accRow && accRow.ability_name) || "Accuracy Attack"}</div>
              <div class="sab-sub">${(accRow && (accRow.effect_summary || accRow.bonus_effect || accRow.description)) || `50% ${hero.primary_element} ATK • +50 ACC`}</div>
            </div>
          </div>
        </div>

        <div class="inspect-section">
          <div class="inspect-section-title">Spellbook (All Spells)</div>
          <div class="sheet-spell-list">${spellbookHtml}</div>
        </div>

        <div class="inspect-section">
          <div class="inspect-section-title">Limit Break Tiers (100 / 200 / 300)</div>
          <div class="sheet-lb-list">${lbListHtml}</div>
        </div>
      `;
    } else if (sheetActiveTab === "synergies") {
      // Tab 4: Elemental Affinity & Primer/Detonator Synergies
      const matchups = getElementMatchups(hero.primary_element, hero.secondary_element);
      const synergies = getSynergiesForHero(hero);

      const synHtml = synergies.length > 0
        ? synergies.map(s => `
            <div class="inspect-syn-row">
              <div class="inspect-syn-name">⚡ ${s.combo_name} (${getElementIcon(s.primer_element)} ${s.primer_element} + ${getElementIcon(s.detonator_element)} ${s.detonator_element})</div>
              <div class="inspect-syn-sub">${s.bonus_damage_mult}x DMG${Number(s.aoe_splash_pct || 0) > 0 ? ` • ${s.aoe_splash_pct}% AoE Splash` : " • Single Target"}${s.bonus_status_id && s.bonus_status_id !== "none" ? ` • +${s.bonus_status_id.replace(/^sts_/, "")}` : ""}${s.description ? ` — ${s.description}` : ""}</div>
            </div>
          `).join("")
        : `<div class="inspect-muted">Primers &amp; Detonators trigger 1.30x–1.50x elemental combos.</div>`;

      tabContentHtml = `
        <div class="inspect-section">
          <div class="inspect-section-title">Elemental Affinity</div>
          <div class="inspect-tags-row" style="margin-bottom:8px;">
            <span class="inspect-badge gold">${getElementIcon(hero.primary_element)} ${hero.primary_element}</span>
            <span class="inspect-badge">${getElementIcon(hero.secondary_element)} ${hero.secondary_element}</span>
            ${hero.sub_element && hero.sub_element !== "None" ? `<span class="inspect-badge cyan">${getElementIcon(hero.sub_element)} ${hero.sub_element}</span>` : ""}
          </div>
          <div class="inspect-kv-line">1.5x Strong vs: <strong>${matchups.strongAgainst.map(e => `${getElementIcon(e)} ${e}`).join(", ") || "—"}</strong></div>
          <div class="inspect-kv-line">0.5x Resistant vs: <strong>${matchups.weakAgainst.map(e => `${getElementIcon(e)} ${e}`).join(", ") || "—"}</strong></div>
        </div>

        <div class="inspect-section">
          <div class="inspect-section-title">Primer &amp; Detonator Combos</div>
          <div class="sheet-syn-stack">${synHtml}</div>
        </div>
      `;
    }

    if (titleEl) titleEl.textContent = `🛡️ ${hero.name.toUpperCase()} — CHARACTER SHEET`;
    bodyEl.innerHTML = `
      <div class="sheet-sticky-head">
        <div class="sheet-hero-switcher">${switcherHtml}</div>
        ${tabBarHtml}
      </div>
      ${tabContentHtml}
    `;

    const profileArtImg = bodyEl.querySelector(".sheet-watercolor-img");
    if (profileArtImg && shortId === "beefstew") {
      let _beefTaps = 0;
      profileArtImg.style.cursor = "pointer";
      profileArtImg.addEventListener("click", () => {
        _beefTaps++;
        if (_beefTaps >= 5) {
          _beefTaps = 0;
          hero.hp = Math.min(hero.maxHp || 100, (hero.hp || 0) + 1);
          if (typeof window.showToast === "function") {
            window.showToast('🌿 Beefstew: "*munch munch* ...Do you have any clover?" (+1 HP)');
          }
          if (typeof window.updateBoardHud === "function") window.updateBoardHud();
        }
      });
    }

    bodyEl.querySelectorAll(".sheet-hero-pill").forEach(btn => {
      btn.onclick = () => {
        state.selectedAllyIdx = Number(btn.dataset.sidx);
        openHeroCharacterSheet(Number(btn.dataset.sidx));
      };
    });

    bodyEl.querySelectorAll(".sheet-subtab-btn").forEach(btn => {
      btn.onclick = () => {
        const chosen = btn.dataset.stab;
        sheetActiveTab = ["profile", "armory", "abilities", "synergies"].includes(chosen) ? chosen : "profile";
        openHeroCharacterSheet(safeIdx);
      };
    });

    bodyEl.querySelectorAll(".body-slot-node, .astral-slot-btn, .astral-summon-socket-banner").forEach(btn => {
      btn.onclick = () => {
        sheetSelectedSlot = btn.dataset.bslot || "Chest";
        openHeroCharacterSheet(safeIdx);
      };
    });

    const armoryBgImg = bodyEl.querySelector(".astral-armory-bg");
    if (armoryBgImg) {
      const bgList = [
        `assets/armory/${shortId}_armory_bg.png`,
        `assets/heroes/armory/${shortId}_armory_bg.png`,
        `assets/armory/${shortId}_armory_bg.PNG`,
        `assets/armory/${shortId}_armory_bg.jpg`,
        loreMeta.sheetImg || window.getHeroPortraitPath(hero.id)
      ];
      attachSpriteFallbackChain(armoryBgImg, bgList, "🛡️");
    }

    bodyEl.querySelectorAll(".btn-armory-socket-gem").forEach(gbtn => {
      gbtn.onclick = (ev) => {
        ev.stopPropagation();
        if (!window.GemSystem) return;
        const sgid = gbtn.dataset.sgid;
        const sIdx = Number(gbtn.dataset.sgsidx || 0);
        const res = window.GemSystem.socketGemOnHero(sgid, safeIdx, sIdx, sd);
        if (typeof window.showToast === "function") window.showToast(res.ok ? `💎 ${res.label}` : res.reason);
        if (state.active) renderCombatScene();
        openHeroCharacterSheet(safeIdx);
      };
    });
    bodyEl.querySelectorAll(".btn-armory-unsocket-gem").forEach(ugbtn => {
      ugbtn.onclick = (ev) => {
        ev.stopPropagation();
        if (!window.GemSystem) return;
        const sIdx = Number(ugbtn.dataset.ugsidx || 0);
        const res = window.GemSystem.unsocketGemFromHero(safeIdx, sIdx, sd);
        if (typeof window.showToast === "function") window.showToast(res.ok ? `💎 ${res.label}` : res.reason);
        if (state.active) renderCombatScene();
        openHeroCharacterSheet(safeIdx);
      };
    });
    bodyEl.querySelectorAll(".btn-armory-unequip-summon").forEach(sbtn => {
      sbtn.onclick = (ev) => {
        ev.stopPropagation();
        const usid = sbtn.dataset.usid;
        if (!usid || typeof window.equipUnlockedItem !== "function") return;
        const res = window.equipUnlockedItem(usid, safeIdx, "UNEQUIP");
        if (res && res.label && typeof window.showToast === "function") window.showToast(`🌟 ${res.label}`);
        if (typeof window.updateBoardHud === "function") window.updateBoardHud();
        if (state.active) renderCombatScene();
        openHeroCharacterSheet(safeIdx);
      };
    });
    bodyEl.querySelectorAll(".btn-armory-preview-summon").forEach(pbtn => {
      pbtn.onclick = (ev) => {
        ev.stopPropagation();
        const psid = pbtn.dataset.psid;
        if (psid && window.SummonSystem && typeof window.SummonSystem.playSummonCutin === "function") {
          window.SummonSystem.playSummonCutin(psid, { forcePlay: true, isPreview: true });
        }
      };
    });
    bodyEl.querySelectorAll(".btn-armory-unequip-relic").forEach(ubtn => {
      ubtn.onclick = () => {
        const urid = ubtn.dataset.urid;
        const uslot = ubtn.dataset.uslot;
        if (!urid || typeof window.equipUnlockedItem !== "function") return;
        const res = window.equipUnlockedItem(urid, safeIdx, uslot);
        if (res && res.label && typeof window.showToast === "function") window.showToast(`⚡ ${res.label}`);
        if (typeof window.updateBoardHud === "function") window.updateBoardHud();
        if (state.active) renderCombatScene();
        openHeroCharacterSheet(safeIdx);
      };
    });

    bodyEl.querySelectorAll(".vault-item-card.unlocked").forEach(card => {
      card.onclick = () => {
        const vid = card.dataset.vid;
        if (!vid || typeof window.equipUnlockedItem !== "function") return;
        const pref = (sheetSelectedSlot === "Relic 1" || sheetSelectedSlot === "Relic 2" || sheetSelectedSlot === "Ring 1" || sheetSelectedSlot === "Ring 2")
          ? sheetSelectedSlot
          : null;
        const res = window.equipUnlockedItem(vid, safeIdx, pref);
        if (res && res.label) {
          if (typeof window.showToast === "function") window.showToast(`⚡ ${res.label}`);
          if (typeof window.updateBoardHud === "function") window.updateBoardHud();
          if (state.active) renderCombatScene();
          openHeroCharacterSheet(safeIdx);
        }
      };
    });

    const scrollColBtn = bodyEl.querySelector("#btn-scroll-collection");
    if (scrollColBtn) {
      scrollColBtn.onclick = () => {
        const vault = bodyEl.querySelector("#astral-collection-vault");
        if (vault) vault.scrollIntoView({ behavior: "smooth", block: "start" });
      };
    }

    bindStatusChipPopovers(bodyEl);
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  function openEnemyBestiaryModal(enemyIdx) {
    if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("INSPECT_CODEX");
    const enm = state.enemies[enemyIdx];
    if (!enm) return;
    ensureCombatUtilityUi();

    const modal = document.getElementById("combat-inspect-modal");
    const titleEl = document.getElementById("combat-inspect-title");
    const bodyEl = document.getElementById("combat-inspect-body");
    if (!modal || !bodyEl) return;

    const matchups = getElementMatchups(enm.element, enm.secondaryElement);
    const moves = (enm.abilities && enm.abilities.length > 0)
      ? enm.abilities.map(a => `
          <div class="inspect-syn-row">
            <div class="inspect-syn-name">⚔️ ${a.ability_name || "Ability"} (${a.element || enm.element})</div>
            <div class="inspect-syn-sub">${a.target_type || "Single_Hero"} • ${Number(a.skill_mult || 1).toFixed(2)}x ${a.scaling_stat || "ATK"}${a.status_id && a.status_id !== "none" ? ` • ${a.status_id.replace(/^sts_/, "")} (${Math.round(Number(a.status_chance || 0.5) * 100)}%)` : ""}</div>
          </div>
        `).join("")
      : `<div class="inspect-muted">Standard physical & elemental strikes.</div>`;

    const statusesHtml = (enm.statuses && enm.statuses.length > 0)
      ? renderSeparatedStatusChipsHtml(enm, true)
      : `<span class="inspect-muted">None</span>`;
    const isMalakorUnit = /^BOSS_B5_100/i.test(String(enm.canonical_key || enm.enemy_id || ""));
    const immunitiesNote = isMalakorUnit
      ? `<div class="inspect-kv-line">Immunities: <strong style="color:#fca5a5;">ALL Negative Status Effects &amp; Stuns</strong></div>`
      : (enm.isMimic
          ? `<div class="inspect-kv-line">Trait &amp; Immunities: <strong style="color:#fde047;">25% Phys Reduction • 70% Magic Res • 75% Status Res • Immune: Radiation, Blind, Slow, Freeze/Chill</strong></div>`
          : ((enm.isBoss || enm.isSuperboss)
              ? `<div class="inspect-kv-line">Immunities: <strong style="color:#fde047;">Stun &amp; Paralyze Immune</strong></div>`
              : ""));

    if (titleEl) titleEl.textContent = `📖 BESTIARY — ${enm.name.toUpperCase()}`;
    bodyEl.innerHTML = `
      <div class="inspect-top-profile">
        <img class="inspect-sprite-lg" src="${enm.sprite}" alt="${enm.name}" />
        <div class="inspect-profile-meta">
          <div class="inspect-hero-title">${enm.name} • Lv.${enm.level}</div>
          <div class="inspect-hero-sub">${enm.isSuperboss ? "Other Realm Sovereign" : (enm.isBoss ? "Realm Boss" : (state.type === "ELITE" ? "Elite Miniboss" : (state.type === "MIMIC" ? "Disguised Mimic" : "Realm Foe")))}</div>
          <div class="inspect-tags-row">
            <span class="inspect-badge gold">${enm.element}</span>
            ${enm.secondaryElement && enm.secondaryElement !== "None" ? `<span class="inspect-badge">${enm.secondaryElement}</span>` : ""}
            ${enm.primer ? `<span class="inspect-badge cyan">⚡ Primed: ${enm.primer}</span>` : ""}
          </div>
        </div>
      </div>

      ${(() => {
        const lKey = String(enm.canonical_key || enm.enemy_id || "").toUpperCase();
        const lore = ENEMY_BESTIARY_LORE[lKey] || "";
        return lore ? `<div style="margin:6px 0 8px;padding:7px 9px;border-radius:8px;background:rgba(15,23,42,0.65);border-left:3px solid #f59e0b;font-size:0.74rem;line-height:1.35;color:#e2e8f0;font-style:italic;">"${lore}"</div>` : "";
      })()}
      <div class="inspect-stats-grid">
        <div class="inspect-stat-cell"><span>HP</span><strong>${enm.hp}/${enm.maxHp}</strong></div>
        <div class="inspect-stat-cell"><span>MP</span><strong>${enm.mp}/${enm.maxMp}</strong></div>
        <div class="inspect-stat-cell"><span>ATK / INT</span><strong>${enm.atk} / ${enm.matk}</strong></div>
        <div class="inspect-stat-cell"><span>DEF / M.RES</span><strong>${enm.def} / ${enm.mres}</strong></div>
        <div class="inspect-stat-cell"><span>SPD</span><strong>${enm.spd}</strong></div>
        <div class="inspect-stat-cell"><span>ACC / EVA</span><strong>${enm.acc} / ${enm.eva}%</strong></div>
      </div>

      <div class="inspect-section">
        <div class="inspect-section-title">Weaknesses &amp; Active Effects</div>
        <div class="inspect-kv-line">1.5x Weak vs: <strong>${enm.omniElementalSovereign ? "NONE (0 Weaknesses Across All 10 Elements)" : (matchups.weakAgainst.join(", ") || "Check Element Matrix")}</strong></div>
        <div class="inspect-kv-line">${enm.omniElementalSovereign ? "Omni-Mastery &amp; Active Aegis" : "0.5x Resistant vs"}: <strong>${enm.omniElementalSovereign ? `1.5× Offensive Strength in All 10 Elements • Resists Active ${enm.element} (75%) &amp; ${enm.secondaryElement} (50%)` : (matchups.strongAgainst.join(", ") || "None")}</strong></div>
        ${immunitiesNote}
        <div class="inspect-kv-line">Statuses: ${statusesHtml}</div>
      </div>

      <div class="inspect-section">
        <div class="inspect-section-title">Known Abilities</div>
        ${moves}
      </div>
    `;

    bindStatusChipPopovers(bodyEl);
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  function start(opts = {}) {
    const sd = getSave();
    if (!sd) return;

    ensureCombatUtilityUi();

    state.active = true;
    state.type = String(opts.type || "BATTLE").toUpperCase();
    state.boardIndex = Number(opts.boardIndex || sd.boardIndex || 1);
    state.tileId = Number(opts.tileId || sd.tileIndex || 1);
    state.round = 1;
    const allow4x = Boolean(window.AchievementSystem && typeof window.AchievementSystem.isTurbo4xUnlocked === "function" && window.AchievementSystem.isTurbo4xUnlocked(sd));
    state.speedMult = (allow4x ? [1, 2, 3, 4] : [1, 2, 3]).includes(Number(sd.combatSpeed)) ? Number(sd.combatSpeed) : 1;
    state.onVictory = typeof opts.onVictory === "function" ? opts.onVictory : null;
    state.onDefeat = typeof opts.onDefeat === "function" ? opts.onDefeat : null;
    state.superbossId = opts.superbossId || null;
    state.malakorPhase2Triggered = false;
    state.usedHyperLimitThisBattle = false;
    state.hyperLimitHeroesThisBattle = new Set();
    state.anyHeroKodThisBattle = false;
    state.primerDetonationsThisBattle = 0;
    state.tenthEclipseReviveUsed = false;
    state._genBattleTaps = 0;
    closeAllMenus();

    const isSuperboss = state.type === "SUPERBOSS";
    const isBoss = state.type === "BOSS" || isSuperboss;
    const rawSbSlug = isSuperboss && state.superbossId
      ? String(state.superbossId).trim().toLowerCase().replace(/^(arena_|boss_)/, "")
      : "";
    const sbArenaId = rawSbSlug ? `arena_${rawSbSlug}` : "arena_other_realm";
    state.arena = isSuperboss
      ? {
          arena_id: sbArenaId,
          realm_name: "The Other Realm",
          boosted_element_1: "Void",
          boosted_element_2: "Holy",
          boost_mult: 1.15,
          is_boss_arena: "True",
          bg_asset: `assets/arenas/${sbArenaId}.png`
        }
      : pickArenaForBoard(state.boardIndex, state.tileId, isBoss);

    const uiCombat = document.getElementById("ui-combat");
    if (uiCombat) {
      uiCombat.style.backgroundColor = "#090d16";
      const bgCandidates = [];
      if (isSuperboss) {
        if (sbArenaId && sbArenaId !== "arena_other_realm") {
          bgCandidates.push(`assets/arenas/${sbArenaId}.png`);
          bgCandidates.push(`assets/arenas/${sbArenaId}.jpg`);
          bgCandidates.push(`assets/arenas/${sbArenaId}.jpeg`);
          bgCandidates.push(`assets/arenas/${sbArenaId}.webp`);
          if (rawSbSlug) {
            bgCandidates.push(`assets/arenas/${rawSbSlug}.png`);
            bgCandidates.push(`assets/arenas/${rawSbSlug}.jpg`);
            bgCandidates.push(`assets/arenas/${rawSbSlug}.webp`);
          }
        }
        if (rawSbSlug === "sb_00_orin") {
          bgCandidates.push("assets/ui/backgrounds/bg_orins_study.png");
          bgCandidates.push("assets/ui/backgrounds/bg_orin_study.png");
          bgCandidates.push("assets/other_realm/orins_study.png");
          bgCandidates.push("assets/ui/backgrounds/bg_star_chart.png");
        }
        bgCandidates.push("assets/arenas/arena_other_realm.png");
        bgCandidates.push("assets/arenas/arena_other_realm.jpg");
        bgCandidates.push("assets/ui/bg_other_realm.png");
        bgCandidates.push("assets/ui/bg_other_realm.jpg");
        bgCandidates.push("assets/arenas/arena_b5_boss.png");
      }
      if (state.arena && state.arena.bg_asset) {
        bgCandidates.push(String(state.arena.bg_asset).trim());
        bgCandidates.push(String(state.arena.bg_asset).trim().toLowerCase());
      }
      if (isBoss) {
        bgCandidates.push(`assets/arenas/arena_b${state.boardIndex}_boss.png`);
        bgCandidates.push(`assets/arenas/arena_b${state.boardIndex}_01.png`);
      } else {
        bgCandidates.push(`assets/arenas/arena_b${state.boardIndex}_01.png`);
      }
      const uniqueBgs = Array.from(new Set(bgCandidates.filter(Boolean)));
      const applyArenaBgWithFallback = (idx = 0) => {
        if (idx >= uniqueBgs.length) {
          uiCombat.style.backgroundImage = "radial-gradient(circle at 50% 25%, #1e293b 0%, #090d16 90%)";
          return;
        }
        const url = uniqueBgs[idx];
        const probe = new Image();
        probe.onload = () => {
          uiCombat.style.backgroundImage = `url('${url}'), radial-gradient(circle at 50% 25%, #1e293b 0%, #090d16 90%)`;
        };
        probe.onerror = () => applyArenaBgWithFallback(idx + 1);
        probe.src = url;
      };
      applyArenaBgWithFallback(0);
    }

    const arenaBanner = document.getElementById("combat-arena-name");
    if (arenaBanner) {
      const aName = state.arena ? `${state.arena.realm_name} (${state.arena.boosted_element_1}/${state.arena.boosted_element_2} +)` : `Board ${state.boardIndex}`;
      arenaBanner.textContent = `${state.type} • ${aName}`;
    }

    state.enemies = buildEncounterEnemies(opts);
    if (sd) {
      if (!sd.enemiesEncountered || typeof sd.enemiesEncountered !== "object") sd.enemiesEncountered = {};
      state.enemies.forEach(e => {
        const key = String(e.canonical_key || e.enemy_id || e.entity_id || "").toUpperCase();
        if (key) sd.enemiesEncountered[key] = true;
      });
    }
    state.selectedTargetIdx = 0;
    state.selectedAllyIdx = findLowestHpAliveAllyIndex();

    const mods = sd.pendingModifiers || {};
    const shieldPct = mods.shieldEncounters > 0 ? Number(mods.shieldPct || 0) : 0;
    const hasStartStatuses = mods.startStatusEncounters > 0 && Array.isArray(mods.startStatuses) && mods.startStatuses.length > 0;

    state._colossusNukeSaveUsed = false;
    state._auroraNukeHalfUsed = false;
    state._mealAutoReviveUsed = false;
    const partyStartShieldBonusPct = (sd.party || []).reduce((acc, member) => {
      if ((member.hp || 0) <= 0) return acc;
      const mp = getHeroSetProfile(member);
      return acc + Number(mp.startPartyShieldPct || 0);
    }, 0);

    (sd.party || []).forEach(h => {
      h.side = "HERO";
      h.statuses = [];
      h.defending = false;
      h.stance = (h.hp || 0) <= 0 ? "ko" : "idle";
      h._cheatDeathUsed = false;
      h._setCheatDeathUsed = false;
      h._setShieldReformUsed = false;
      h._freeFirstSkillUsed = false;
      h._freeDoubleCastNext = false;
      h._setRampStacks = 0;
      h._hitTakenStacksRound = 0;
      h._titanHitsAbsorbed = 0;
      h._neonAutoResUsed = false;
      h._umbralShieldUsed = false;
      h._chronoBonusTurnUsedThisRound = false;
      h._summonUsedThisBattle = false;
      h._bonusThreat = 0;
      h._threatTurns = 0;
      const setP = getHeroSetProfile(h);
      const overclockLb = (window.AchievementSystem && typeof window.AchievementSystem.getStartingLbBonus === "function") ? Number(window.AchievementSystem.getStartingLbBonus(sd) || 0) : 0;
      if ((h.hp || 0) > 0 && overclockLb > 0) {
        h.lb = Math.min(300, Math.max(Number(h.lb || 0), overclockLb));
      }
      const gemStartLb = Number(getHeroGemProfile(h).start_lb_flat || 0);
      if ((h.hp || 0) > 0 && (setP.startLbFlat > 0 || gemStartLb > 0)) {
        h.lb = Math.min(300, Number(h.lb || 0) + Math.round(Number(setP.startLbFlat || 0) + gemStartLb));
      }
      if ((h.hp || 0) > 0 && getHeroRelicHookSum(h, "orin_teacup_sovereign") > 0) {
        h.lb = Math.min(300, Number(h.lb || 0) + 50);
      }
      if ((h.hp || 0) > 0 && getHeroRelicHookSum(h, "mythic_chronometer") > 0) {
        h.lb = Math.min(300, Math.max(Number(h.lb || 0), 200 + overclockLb));
      }
      const t14BeefShield = String(h.weaponId || "").toUpperCase() === "WPN_BEEFSTEW_T14" ? 0.50 : 0;
      const relicShieldPct = getHeroRelicHookSum(h, "start_shield_hp_pct") + t14BeefShield;
      const setSelfShieldPct = Number(setP.startShieldPct || 0) * (1 + Number(setP.shieldStrengthBonusPct || 0));
      const totalStartShieldPct = shieldPct + relicShieldPct + setSelfShieldPct + partyStartShieldBonusPct;
      h.shieldHp = (h.hp || 0) > 0 && totalStartShieldPct > 0 ? Math.round((h.maxHp || 100) * totalStartShieldPct * getPartyShieldBonusMult()) : 0;
      if ((h.hp || 0) > 0 && setP.startNullWardTurns > 0) {
        h.statuses.push({ id: "sts_null_ward", name: "Null Ward", turns: setP.startNullWardTurns, casterAtk: h.atk || 18 });
      }
      if ((h.hp || 0) > 0 && setP.turn1Windwalker) {
        h.statuses.push({ id: "sts_haste", name: "Haste", turns: 2, casterAtk: h.atk || 18 });
      }
      const relicRegenTurns = Math.round(getHeroRelicHookSum(h, "start_regen_rounds"));
      if ((h.hp || 0) > 0 && relicRegenTurns > 0) {
        h.statuses.push({ id: "sts_radiant_regen", name: "Radiant Regen", turns: relicRegenTurns, casterAtk: h.atk || 18 });
      }
      if ((h.hp || 0) > 0 && hasStartStatuses) {
        mods.startStatuses.forEach(st => {
          h.statuses.push({ id: st.id, name: st.name || st.id, turns: Number(st.turns || 1), casterAtk: 16 });
        });
      }
    });
    if (mods.startStatusEncounters > 0) {
      mods.startStatusEncounters--;
      if (mods.startStatusEncounters <= 0) mods.startStatuses = [];
    }

    if (mods.autoPrimeEnemiesNext) {
      const elems = ["Fire", "Water", "Earth", "Wind", "Lightning", "Holy", "Dark", "Void"];
      state.enemies.forEach(e => { e.primer = elems[Math.floor(Math.random() * elems.length)]; });
      mods.autoPrimeEnemiesNext = false;
    }

    state.battleLogHistory = [];
    const oldLootSummary = document.getElementById("loot-battle-summary-panel");
    if (oldLootSummary) oldLootSummary.remove();
    const logBox = document.getElementById("combat-log");
    if (logBox) logBox.innerHTML = "";

    const isAmbushStart = Boolean(opts.ambush || state.type === "MIMIC");
    buildTurnQueue(isAmbushStart);
    renderCombatScene();
    const startMsg = `Round ${state.round} begins!${isAmbushStart ? " (AMBUSH!)" : ""}`;
    logCombat(startMsg);
    if (window.AudioEngine && typeof window.AudioEngine.playCombatBgm === "function") {
      window.AudioEngine.playCombatBgm({ type: state.type, boardIndex: state.boardIndex, superbossId: state.superbossId, malakorPhase2: false });
    }
    if (isSuperboss && state.superbossId) {
      const sbIntro = getSuperbossLine(state.superbossId, "INTRO");
      const sbName = (state.enemies[0] && state.enemies[0].name) || "Sovereign";
      if (sbIntro) { logCombat(`🗣️ ${sbName}: "${sbIntro}"`); showActionCallout(`"${sbIntro}"`); }
      else showActionCallout(startMsg);
      if (typeof window.playVoiceLine === "function") {
        const introPrefix = SB_LINE_PREFIX[String(state.superbossId || "").toLowerCase()];
        if (introPrefix) window.playVoiceLine(`${introPrefix}_INTRO`, { matchText: sbIntro });
      }
      playSuperbossCutin(state.superbossId, "intro", sbName, () => {
        if (state.active) waitForActiveVoice(() => { if (state.active) advanceTurn(); });
      });
      return;
    } else if (state.type === "BOSS") {
      const bossUnit = state.enemies[0];
      const bSpec = resolveRealmBossVoiceSpec(bossUnit, state.boardIndex);
      if (bSpec.textIntro && bossUnit) {
        logCombat(`🗣️ ${bossUnit.name}: "${bSpec.textIntro}"`);
        showActionCallout(`"${bSpec.textIntro}"`);
      } else {
        showActionCallout(startMsg);
      }
      if (bSpec.voiceIntro && typeof window.playVoiceLine === "function") {
        if (window.AudioEngine && typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts();
        window.playVoiceLine(bSpec.voiceIntro);
      }
    } else if (state.type === "MIMIC") {
      logCombat(`🗣️ The Gilded Mimic: "FOOD!"`);
      showActionCallout(`🗣️ The Gilded Mimic: "FOOD!"`);
    } else {
      showActionCallout(startMsg);
    }
    waitForActiveVoice(() => { if (state.active) advanceTurn(); });

    if (!window._freshArenaPlacementsLoaded && typeof fetch === "function") {
      window._freshArenaPlacementsLoaded = true;
      fetch(`arena_placements.js?t=${Date.now()}`)
        .then(r => (r.ok ? r.text() : ""))
        .then(code => {
          if (!code) return;
          try {
            (0, eval)(code);
            if (window.ARENA_PLACEMENTS && state.active) {
              renderCombatScene();
            }
          } catch (_) {}
        })
        .catch(() => {});
    }
  }

  function decrementPendingEncounterModifiers() {
    const sd = getSave();
    const mods = sd && sd.pendingModifiers;
    if (!mods) return;
    const keys = [
      "shieldEncounters", "magicEncounters", "fireHolyEncounters",
      "waterWindEncounters", "frontlineEncounters", "lambchopEncounters",
      "synergyEncounters", "accEvaEncounters", "spdEncounters",
      "mpCostEncounters", "pdefEncounters", "healRecvEncounters",
      "atkIntEncounters", "critDmgEncounters", "recklessEncounters",
      "voidDarkRadEncounters"
    ];
    keys.forEach(k => {
      if (Number(mods[k] || 0) > 0) mods[k]--;
    });
    mods.autoReviveNextBattle = false;
  }

  function getEffectiveSpeed(unit, isHero, mods) {
    let spd = Number(unit.spd || 10);
    if (isHero && mods && mods.spdEncounters > 0) {
      spd += Number(mods.spdMod || 0);
    }
    if (isHero) {
      const spdBonusPct = getHeroRelicHookSum(unit, "spd_pct");
      if (spdBonusPct > 0) spd *= (1 + spdBonusPct);
    }
    if (hasStatus(unit, "sts_haste")) spd *= 1.25;
    if (hasStatus(unit, "sts_slow")) spd *= 0.70;
    if (hasStatus(unit, "sts_chill")) spd *= 0.80;
    return Math.max(1, Math.round(spd));
  }

  function buildTurnQueue(enemyAmbushFirst = false) {
    const sd = getSave();
    const queue = [];
    const mods = (sd && sd.pendingModifiers) || {};
    const scramble = Boolean(mods.randomizeTurnOrderNext);
    if (mods.randomizeTurnOrderNext) mods.randomizeTurnOrderNext = false;

    const heroFirst = mods.firstTurnBattles > 0 && !enemyAmbushFirst && !scramble;
    if (mods.firstTurnBattles > 0) mods.firstTurnBattles--;

    (sd.party || []).forEach((h, idx) => {
      if ((h.hp || 0) > 0) {
        const tie = scramble ? Math.floor(Math.random() * 50) : (Math.floor(Math.random() * 6) + 1);
        const init = (heroFirst ? 500 : 0) + getEffectiveSpeed(h, true, mods) + tie;
        queue.push({ side: "HERO", index: idx, spd: init, id: h.id, name: h.name });
      }
    });
    state.enemies.forEach((e, idx) => {
      if (e.hp > 0) {
        const effSpd = getEffectiveSpeed(e, false, mods);
        const tie = scramble ? Math.floor(Math.random() * 50) : (Math.floor(Math.random() * 6) + 1);
        const init = (enemyAmbushFirst ? 500 : 0) + effSpd + tie;
        queue.push({ side: "ENEMY", index: idx, spd: init, id: e.uid, name: e.name, isBonusTurn: false });
        if (Number(e.extraActionsPerRound || 0) >= 1) {
          const followRatio = e.isMimic ? 0.65 : 0.62;
          const followSpd = Math.max(1, Math.round(effSpd * followRatio)) + Math.floor(Math.random() * 4);
          queue.push({ side: "ENEMY", index: idx, spd: followSpd, id: e.uid, name: e.name, isBonusTurn: true });
        }
      }
    });
    queue.sort((a, b) => b.spd - a.spd);
    state.turnQueue = queue;
    state.turnIndex = 0;
  }

  function getActiveActor() {
    if (!state.turnQueue.length) return null;
    return state.turnQueue[state.turnIndex] || null;
  }

  function getUnitArenaSlotEl(unit) {
    if (!unit) return null;
    return unit.side === "HERO"
      ? document.querySelector(`.hero-slot[data-hero-id="${unit.id}"]`)
      : document.querySelector(`.enemy-slot[data-uid="${unit.uid}"]`);
  }

  function processStartOfTurnEffects(unit) {
    if (!unit || unit.hp <= 0) return;
    unit.defending = false;
    if (unit.side === "HERO") {
      unit._hitTakenStacksRound = 0;
      if (Number(unit._threatTurns || 0) > 0) {
        unit._threatTurns--;
        if (unit._threatTurns <= 0) unit._bonusThreat = 0;
      }
      const setP = getHeroSetProfile(unit);
      const cpRegen = getCosmeticPassives();
      const mealRegen = getMealStats();
      const totalRegenPct = Number(cpRegen.regenPct || 0) + Number(mealRegen.regen_pct || 0) + (state.round === 1 && unit.hp >= unit.maxHp ? Number(cpRegen.regenFullStartPct || 0) : 0);
      if (totalRegenPct > 0 && unit.hp < unit.maxHp) {
        const rGain = Math.max(1, Math.round((unit.maxHp || 100) * (totalRegenPct / 100)));
        unit.hp = Math.min(unit.maxHp, unit.hp + rGain);
      }
      const sumTrStart = getHeroSummonTraitFlags(unit);
      const totalMpRegenPct = Number(setP.mpRegenTurnPct || 0) + Number(sumTrStart.mpRegenPct || 0);
      if (totalMpRegenPct > 0 && typeof unit.maxMp === "number") {
        const mpGain = Math.max(1, Math.round((unit.maxMp || 50) * totalMpRegenPct));
        unit.mp = Math.min(unit.maxMp, (unit.mp || 0) + mpGain);
      }
      if (setP.cleansePartyEvery2Turns && state.round % 2 === 0) {
        const sd = getSave();
        ((sd && sd.party) || []).forEach(ally => {
          if ((ally.hp || 0) > 0 && Array.isArray(ally.statuses)) {
            const idx = ally.statuses.findIndex(st => !POSITIVE_STATUS_IDS.includes(st.id));
            if (idx >= 0) ally.statuses.splice(idx, 1);
          }
        });
      }
      if (setP.rampPerTurn && Number(unit._setRampStacks || 0) < Number(setP.rampPerTurn.max || 5)) {
        unit._setRampStacks = Number(unit._setRampStacks || 0) + 1;
        if (setP.rampPerTurn.kind === "BEE_BASTION" || setP.rampPerTurn.kind === "SERAPHIC_BEE") {
          const shAdd = Math.max(1, Math.round((unit.maxHp || 150) * setP.rampPerTurn.pct));
          unit.shieldHp = (unit.shieldHp || 0) + shAdd;
        }
        logCombat(`⚡ ${unit.name}'s Set Ramp builds to Stack ${unit._setRampStacks}/${setP.rampPerTurn.max}!`);
      }
    }
    if (!Array.isArray(unit.statuses)) return;
    if (hasStatus(unit, "sts_radiant_regen")) {
      const beforeHp = Number(unit.hp || 0);
      const hpGain = Math.max(1, Math.round((unit.maxHp || 100) * 0.10));
      unit.hp = Math.min(unit.maxHp, beforeHp + hpGain);
      const actualHeal = Math.max(0, unit.hp - beforeHp);
      if (typeof unit.maxMp === "number") {
        const mpGain = Math.max(1, Math.round((unit.maxMp || 40) * 0.05));
        unit.mp = Math.min(unit.maxMp, (unit.mp || 0) + mpGain);
      }
      const shownHeal = actualHeal > 0 ? actualHeal : hpGain;
      spawnPopup(getUnitArenaSlotEl(unit), `+${shownHeal} HP!`, COMBAT_POPUP_COLORS.heal);
      logCombat(`✨ ${unit.name} regenerates +${shownHeal} HP! (${unit.hp}/${unit.maxHp} HP) from Radiant Regen.`);
    }
  }

  function processEndOfTurnDoTs(unit) {
    if (!unit || unit.hp <= 0 || !Array.isArray(unit.statuses)) return;
    for (let i = unit.statuses.length - 1; i >= 0; i--) {
      const st = unit.statuses[i];
      if (st.id === "sts_burn" || st.id === "sts_irradiate" || st.id === "sts_poison" || st.id === "sts_bleed") {
        const irrBonus = st.id === "sts_irradiate" ? Number(st.extraAtkPct || 0) : 0;
        let dot = Math.max(1, Math.round((st.casterAtk || 18) * (0.08 + irrBonus)));
        if (unit.side === "HERO") {
          const uProf = getHeroSetProfile(unit);
          if (st.id === "sts_burn" && uProf.burnHealsMal) {
            const healAmt = Math.max(1, Math.round(dot * 0.50));
            unit.hp = Math.min(unit.maxHp, (unit.hp || 0) + healAmt);
            unit._setRampStacks = Math.min(5, Number(unit._setRampStacks || 0) + 1);
            spawnPopup(getUnitArenaSlotEl(unit), `+${healAmt} CORONA!`, COMBAT_POPUP_COLORS.heal);
            logCombat(`☀️ Astral Corona absorbs [Burn] on ${unit.name} for +${healAmt} HP & +STR stack!`);
            st.turns--;
            if (st.turns <= 0) unit.statuses.splice(i, 1);
            continue;
          }
          const partyDotMit = getLivingPartySetMax("dotMitigationPct");
          const selfDotMit = Math.min(0.85, (st.id === "sts_burn" ? getHeroRelicHookSum(unit, "burn_dot_reduction") : 0) + Math.max(uProf.dotMitigationPct || 0, partyDotMit));
          if (selfDotMit > 0) dot = Math.max(1, Math.round(dot * (1 - selfDotMit)));
        }
        if (unit.isBoss) {
          dot = Math.min(dot, Math.max(1, Math.round(unit.maxHp * 0.05)));
        }
        const beforeHp = Number(unit.hp || 0);
        unit.hp = Math.max(0, beforeHp - dot);
        const lost = Math.max(0, beforeHp - unit.hp);
        if (unit.side === "HERO" && unit.hp <= 0) unit.stance = "ko";
        spawnPopup(getUnitArenaSlotEl(unit), `-${lost || dot} HP!`, COMBAT_POPUP_COLORS.dot);
        logCombat(`🔥 ${unit.name} suffers [${st.name}] DoT for -${lost || dot} HP! (${unit.hp}/${unit.maxHp} HP)`);
        if (unit.side === "ENEMY" && lost > 0) {
          const leechMax = getLivingPartySetMax("darkVoidPartyLeechPct");
          if (leechMax > 0) {
            const lHeal = Math.max(1, Math.round(lost * leechMax));
            ((getSave() && getSave().party) || []).forEach(ally => {
              if ((ally.hp || 0) > 0) ally.hp = Math.min(ally.maxHp, ally.hp + lHeal);
            });
          }
        }
      } else if (st.id === "sts_void_hex" && typeof unit.maxMp === "number") {
        const drain = Math.max(1, Math.round(unit.maxMp * 0.05));
        unit.mp = Math.max(0, (unit.mp || 0) - drain);
      }
      st.turns--;
      if (st.turns <= 0) {
        if (st.id === "sts_stone_guard") unit.shieldHp = 0;
        unit.statuses.splice(i, 1);
      }
    }
  }

  function applyStatus(unit, statusId, duration = 2, casterAtk = 18, sourceHero = null) {
    if (!unit || !statusId || statusId === "none") return;
    if (!Array.isArray(unit.statuses)) unit.statuses = [];
    const meta = (getTables().status_effects || []).find(s => s.status_id === statusId);
    const isNegative = statusId === "sts_taunt" ? false : (meta ? String(meta.category || "").toLowerCase().includes("negative") : !POSITIVE_STATUS_IDS.includes(statusId));

    if (isNegative) {
      if (unit.side !== "HERO") {
        const cKeyUp = String(unit.canonical_key || unit.enemy_id || unit.entity_id || "").toUpperCase();
        const isMalakorBoss = cKeyUp.startsWith("BOSS_B5_100") || cKeyUp.includes("MALAKOR");
        const statusLabel = meta ? meta.status_name : statusId.replace(/^sts_/, "");
        if (isMalakorBoss) {
          spawnPopup(getUnitArenaSlotEl(unit), `IMMUNE!`, COMBAT_POPUP_COLORS.miss, 1);
          logCombat(`🌀 ${unit.name} is immune to all status effects ([${statusLabel}] negated)!`);
          return;
        }
        if ((unit.isBoss || unit.isSuperboss) && (statusId === "sts_stun" || statusId === "sts_paralyze")) {
          spawnPopup(getUnitArenaSlotEl(unit), `IMMUNE!`, COMBAT_POPUP_COLORS.miss, 1);
          logCombat(`🛡️ ${unit.name} is immune to [${statusLabel}]!`);
          return;
        }
        if (unit.isMimic) {
          if (["sts_blind", "sts_slow", "sts_freeze", "sts_chill", "sts_irradiate"].includes(statusId)) {
            spawnPopup(getUnitArenaSlotEl(unit), `IMMUNE!`, COMBAT_POPUP_COLORS.miss, 1);
            logCombat(`🎁 ${unit.name} is immune to [${statusLabel}]!`);
            return;
          }
          if (Math.random() < 0.75) {
            spawnPopup(getUnitArenaSlotEl(unit), `RESISTED!`, COMBAT_POPUP_COLORS.miss, 1);
            logCombat(`🎁 ${unit.name}'s cursed gilding resisted [${statusLabel}]!`);
            return;
          }
        }
      }
      const wardIdx = unit.statuses.findIndex(s => s.id === "sts_null_ward");
      if (wardIdx >= 0) {
        unit.statuses.splice(wardIdx, 1);
        logCombat(`🛡️ ${unit.name}'s Null Ward blocked ${meta ? meta.status_name : statusId}!`);
        return;
      }
      if (unit.side === "HERO") {
        if (statusId === "sts_burn" && getHeroSummonTraitFlags(unit).burnImmune) {
          logCombat(`🔥 ${unit.name}'s Cinderheart Core nullified [Burn]!`);
          return;
        }
        if (getHeroRelicHookSum(unit, "mythic_tenth_eclipse") > 0) {
          logCombat(`🔮 ${unit.name}'s Heart of the Tenth Eclipse nullified [${meta ? meta.status_name : statusId}]!`);
          return;
        }
        const mealSt = getMealStats();
        if (Number(mealSt.status_resist_poison_bleed || 0) > 0 && (statusId === "sts_poison" || statusId === "sts_bleed")) {
          logCombat(`🍲 ${unit.name}'s Mossback Broth warded off [${meta ? meta.status_name : statusId}]!`);
          return;
        }
        const cpSt = getCosmeticPassives();
        if (Number(cpSt.statusResPct || 0) > 0 && Math.random() * 100 < Number(cpSt.statusResPct)) {
          logCombat(`🛡️ ${unit.name} resisted [${meta ? meta.status_name : statusId}]!`);
          return;
        }
        if (["sts_poison", "sts_bleed", "sts_burn"].includes(statusId)) {
          const red = Math.round(getHeroRelicHookSum(unit, "bleed_poison_duration_red"));
          if (red > 0) duration = Math.max(0, duration - red);
        }
        if (["sts_stun", "sts_slow", "sts_chill"].includes(statusId)) {
          const red = Math.round(getHeroRelicHookSum(unit, "stun_slow_duration_red"));
          if (red > 0) duration = Math.max(0, duration - red);
        }
        if (duration <= 0) {
          logCombat(`🔮 ${unit.name}'s Mastery Relic negated [${meta ? meta.status_name : statusId}]!`);
          return;
        }
      }
    }

    // Stun Diminishing Returns (enemies): 1st & 2nd land; 3rd/4th/5th nullified with Immunity +3/+2/+1; resets after 5th.
    if (statusId === "sts_stun" && unit.side !== "HERO") {
      const drCount = Number(unit._stunDrCount || 0);
      if (drCount < 2) {
        unit._stunDrCount = drCount + 1;
      } else {
        const immLabel = drCount === 2 ? "Immunity +3" : (drCount === 3 ? "Immunity +2" : "Immunity +1");
        if (drCount === 2 && window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("STUN_DR");
        unit._stunDrCount = drCount >= 4 ? 0 : drCount + 1;
        spawnPopup(getUnitArenaSlotEl(unit), immLabel, COMBAT_POPUP_COLORS.miss, 1);
        logCombat(`🛡️ ${unit.name} resists Stun (${immLabel})!`);
        return;
      }
    }

    const sd = getSave();
    if (statusId === "sts_freeze" && sd && sd.pendingModifiers && sd.pendingModifiers.waterWindEncounters > 0) {
      duration += Number(sd.pendingModifiers.freezeExtendRounds || 0);
    }
    if (statusId === "sts_stone_guard") {
      const shMult = unit.side === "HERO" ? getPartyShieldBonusMult() : 1.0;
      unit.shieldHp = Math.max(unit.shieldHp || 0, Math.round((unit.maxHp || 100) * 0.25 * shMult));
    }

    let extraAtkPct = (statusId === "sts_irradiate")
      ? (sourceHero ? getHeroRelicHookSum(sourceHero, "irradiate_atk_bonus") : getLivingPartyRelicHookMax("irradiate_atk_bonus"))
      : 0;
    if (sourceHero) {
      const srcProf = getHeroSetProfile(sourceHero);
      if (statusId === "sts_freeze" && srcProf.freezeExtraRounds > 0) {
        duration += srcProf.freezeExtraRounds;
      }
      if (["sts_burn", "sts_irradiate", "sts_poison", "sts_bleed", "sts_void_hex"].includes(statusId)) {
        if (srcProf.dotExtraRounds > 0) duration += srcProf.dotExtraRounds;
        const totDotPot = Number(srcProf.dotPotencyPct || 0) + Number(getHeroSummonTraitFlags(sourceHero).dotPotencyPct || 0);
        if (totDotPot > 0) casterAtk = Math.round(casterAtk * (1 + totDotPot));
      }
    }

    const name = meta ? meta.status_name : statusId.replace(/^sts_/, "");
    const existing = unit.statuses.find(s => s.id === statusId);
    if (existing) {
      existing.turns = Math.max(existing.turns, duration);
      if (extraAtkPct > 0) existing.extraAtkPct = Math.max(existing.extraAtkPct || 0, extraAtkPct);
    } else {
      unit.statuses.push({ id: statusId, name, turns: duration, casterAtk, extraAtkPct });
    }
  }

  function advanceTurn() {
    if (!state.active) return;

    if (state.enemies.every(e => e.hp <= 0)) {
      handleVictory();
      return;
    }
    const sd = getSave();
    if ((sd.party || []).every(h => (h.hp || 0) <= 0)) {
      handleDefeat();
      return;
    }

    while (state.turnIndex < state.turnQueue.length) {
      const actor = state.turnQueue[state.turnIndex];
      if (actor.side === "HERO") {
        const hero = sd.party[actor.index];
        if (hero && hero.hp > 0) {
          hero.stance = "idle";
          processStartOfTurnEffects(hero);
          if (hasStatus(hero, "sts_stun")) {
            const msg = `${hero.name} is Stunned and loses their turn!`;
            logCombat(msg);
            showActionCallout(msg);
            processEndOfTurnDoTs(hero);
            state.turnIndex++;
            continue;
          }
          if (hasStatus(hero, "sts_paralyze") && getHeroRelicHookSum(hero, "shock_skip_immunity") <= 0 && Math.random() < 0.35) {
            const msg = `⚡ ${hero.name} is Paralyzed and cannot move!`;
            logCombat(msg);
            showActionCallout(msg);
            processEndOfTurnDoTs(hero);
            state.turnIndex++;
            continue;
          }
          state.phase = "HERO_INPUT";
          closeAllMenus();
          renderCombatScene();
          waitForActiveVoice(() => {
            if (state.active && state.phase === "HERO_INPUT") showHeroActionMenu(hero);
          });
          return;
        }
      } else {
        const enemy = state.enemies[actor.index];
        if (enemy && enemy.hp > 0) {
          processStartOfTurnEffects(enemy);
          if (hasStatus(enemy, "sts_stun") && !enemy.isBoss && !enemy.isSuperboss) {
            const msg = `${enemy.name} is Stunned and loses its turn!`;
            logCombat(msg);
            showActionCallout(msg);
            if (!actor.isBonusTurn) processEndOfTurnDoTs(enemy);
            state.turnIndex++;
            continue;
          }
          if (hasStatus(enemy, "sts_paralyze") && !enemy.isBoss && !enemy.isSuperboss && Math.random() < 0.35) {
            const msg = `⚡ ${enemy.name} is Paralyzed and skips its action!`;
            logCombat(msg);
            showActionCallout(msg);
            if (!actor.isBonusTurn) processEndOfTurnDoTs(enemy);
            state.turnIndex++;
            continue;
          }
          state.phase = "ENEMY_TURN";
          closeAllMenus();
          renderCombatScene();
          setTimeout(() => waitForActiveVoice(() => {
            if (state.active && state.phase === "ENEMY_TURN") executeEnemyTurn(enemy);
          }), delayMs(650));
          return;
        }
      }
      state.turnIndex++;
    }

    state.round++;
    (sd.party || []).forEach(h => { h._chronoBonusTurnUsedThisRound = false; });
    state.enemies.forEach(enm => {
      if (enm.hp > 0 && enm.isSuperboss && Array.isArray(enm.aegisCycle) && enm.aegisCycle.length > 1 && (enm.shiftEveryRound || state.round % 2 === 1)) {
        enm.aegisIdx = ((enm.aegisIdx || 0) + 1) % enm.aegisCycle.length;
        const pair = enm.aegisCycle[enm.aegisIdx];
        enm.element = pair[0];
        enm.secondaryElement = pair[1] || "None";
        const shiftMsg = `🌀 ${enm.name} shifts Elemental Aegis to ${enm.element} / ${enm.secondaryElement}!`;
        logCombat(shiftMsg);
      }
    });
    buildTurnQueue(false);
    const rMsg = `Round ${state.round}`;
    logCombat(rMsg);
    showActionCallout(rMsg);
    advanceTurn();
  }

  function nextActor(actingUnit) {
    const curQueueEntry = state.turnQueue[state.turnIndex];
    if (actingUnit) {
      if (actingUnit.side === "HERO") actingUnit._wasHitSinceLastTurn = false;
      if (!(curQueueEntry && curQueueEntry.isBonusTurn)) {
        processEndOfTurnDoTs(actingUnit);
      }
    }
    state.turnIndex++;
    advanceTurn();
  }

  function ensureValidTarget() {
    if (state.enemies[state.selectedTargetIdx] && state.enemies[state.selectedTargetIdx].hp > 0) {
      return state.enemies[state.selectedTargetIdx];
    }
    const aliveIdx = state.enemies.findIndex(e => e.hp > 0);
    state.selectedTargetIdx = aliveIdx >= 0 ? aliveIdx : 0;
    return state.enemies[state.selectedTargetIdx] || null;
  }

  function ensureValidAllyTarget(allowKo = false) {
    const sd = getSave();
    const party = (sd && sd.party) || [];
    const cur = party[state.selectedAllyIdx];
    if (cur && (allowKo || (cur.hp || 0) > 0)) return cur;
    const idx = findLowestHpAliveAllyIndex();
    state.selectedAllyIdx = idx;
    return party[idx] || party[0];
  }

  function calculateDamage({
    mult = 1.0,
    atkStat,
    defStat,
    atkElem,
    defElem,
    attackerUnit = null,
    targetUnit,
    isMagical = false,
    isSkill = false,
    synergyRole = "None",
    accBonus = 0,
    attackerAcc = 2
  }) {
    const sd = getSave();
    const mods = (sd && sd.pendingModifiers) || {};
    const attackerIsHero = attackerUnit && attackerUnit.side === "HERO";
    const targetIsHero = targetUnit && targetUnit.side === "HERO";

    let d20 = roll1d20();
    if (mods.forcedNat20NextAttack && attackerIsHero && !targetIsHero) {
      d20 = 20;
      mods.forcedNat20NextAttack = false;
    }
    const atkProf = attackerIsHero ? getHeroSetProfile(attackerUnit) : null;
    const defProf = targetIsHero ? getHeroSetProfile(targetUnit) : null;
    const holyNeverMiss = Boolean(atkProf && atkProf.holyNeverMiss && String(atkElem || "").toLowerCase() === "holy");
    const genNeverMiss = (attackerIsHero && hasNeonWeapon(attackerUnit, "WPN_GEN_T13S")) || holyNeverMiss;
    const turn1AutoCrit = Boolean(atkProf && atkProf.turn1GuaranteedCritBonusPct > 0 && state.round === 1);
    const malMasterCrit = (attackerIsHero && hasNeonWeapon(attackerUnit, "WPN_MAL_T13S")) || turn1AutoCrit;
    const isSuperCritRoll = d20 === 20 || Boolean(atkProf && atkProf.nat18SuperCrit && d20 >= 18);

    let critMult = 1.0;
    let heroRolledSetCrit = false;
    let label = "";

    if (isSuperCritRoll && attackerIsHero) {
      critMult = 2.0;
      label = d20 === 20 ? "NAT 20 SUPER CRIT!" : `NAT ${d20} SUPER CRIT!`;
      if (d20 === 20 && window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("NAT20");
    } else if (d20 === 20) {
      critMult = 2.0;
      label = "NAT 20 SUPER CRIT!";
    } else if (d20 === 1 || malMasterCrit) {
      critMult = 1.5;
      label = malMasterCrit ? (turn1AutoCrit ? "SUNLIT CRIT!" : "CRIT: MASTERED!") : "NAT 1 CRIT!";
      if (attackerIsHero && d20 === 1 && window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("NAT1");
    } else {
      let targetEva = hasStatus(targetUnit, "sts_stun") ? 0 : Number((targetUnit && targetUnit.eva) || 6);
      if (hasStatus(targetUnit, "sts_chill")) targetEva = Math.max(0, targetEva - 10);
      if (hasStatus(targetUnit, "sts_paralyze")) targetEva = Math.max(0, targetEva - 15);
      if (targetIsHero && mods.accEvaEncounters > 0) {
        targetEva = Math.max(0, targetEva + Number(mods.accEvaModPct || 0));
      }
      if (targetIsHero && !isMagical) {
        const relicPhysEva = Math.round(getHeroRelicHookSum(targetUnit, "phys_st_evasion_pct") * 100);
        if (relicPhysEva > 0) targetEva += relicPhysEva;
      }

      let effAcc = attackerAcc + accBonus;
      if (hasStatus(attackerUnit, "sts_blind")) effAcc = Math.round(effAcc * 0.75) - 5;
      if (!attackerIsHero && attackerUnit && hasNegativeAilment(attackerUnit) && anyLivingAllyHasSetFlag("soveUmbralHorizon")) {
        effAcc -= 10;
      }
      if (attackerIsHero && mods.accEvaEncounters > 0) {
        effAcc += Number(mods.accEvaModPct || 0);
      }

      if (!genNeverMiss && (d20 + effAcc) < targetEva) {
        return { dmg: 0, d20, isCrit: false, label: `EVADED! (${d20})` };
      }
      const atkSumTr = attackerIsHero ? getHeroSummonTraitFlags(attackerUnit) : null;
      const extraHeroCritChance = attackerIsHero
        ? (Number((atkProf && atkProf.bonusCritChance) || 0)
          + Number((atkSumTr && atkSumTr.critChanceBonus) || 0)
          + Number(getCosmeticPassives().critChancePct || 0) / 100
          + Number(getMealStats().crit_chance_pct || 0) / 100
          + Number(getHeroGemProfile(attackerUnit).crit_chance_pct || 0) / 100)
        : 0;
      if (attackerIsHero && extraHeroCritChance > 0 && Math.random() < extraHeroCritChance) {
        critMult = 1.5;
        heroRolledSetCrit = true;
        label = (atkProf && atkProf.bonusCritChance > 0) ? "SET CRIT!" : "CRIT!";
      } else if (!attackerIsHero && attackerUnit && Number(attackerUnit.bonusCritChance || 0) > 0 && Math.random() < Number(attackerUnit.bonusCritChance)) {
        critMult = 1.5;
        label = "BOSS CRIT!";
      }
    }

    const heroIsCritting = attackerIsHero && (isSuperCritRoll || d20 === 1 || malMasterCrit || heroRolledSetCrit);
    if (heroIsCritting) {
      if (window.LootSystem && typeof window.LootSystem.getArmoryMilestoneBonuses === "function") {
        const meta = window.LootSystem.getArmoryMilestoneBonuses();
        if (meta && meta.tierReached >= 2) critMult += 0.10;
      }
      if (mods.critDmgEncounters > 0) critMult += Number(mods.critDmgBonusPct || 0) / 100;
      if (attackerUnit.id === "lambchop" && mods.lambchopEncounters > 0) {
        critMult += Number(mods.lambchopCritDmgPct || 0);
      }
      const wpnCrit = getHeroWeaponCritMods(attackerUnit);
      critMult += wpnCrit.critDmgBonus + Number((attackerIsHero && getHeroSummonTraitFlags(attackerUnit).critDmgBonus) || 0) + (attackerIsHero ? Number(getHeroGemProfile(attackerUnit).crit_dmg_pct || 0) / 100 : 0);
      if (isSuperCritRoll) critMult += wpnCrit.superCritDmgBonus;
      if (atkProf) {
        critMult += Number(atkProf.critDmgBonus || 0);
        if (atkProf.masteredWeaponAmpPct > 0 && hasNeonWeapon(attackerUnit, "WPN_MAL_T13S")) {
          critMult += 0.25;
        }
        if (atkProf.rampPerTurn && Number(attackerUnit._setRampStacks || 0) > 0 && ["MAL_RAMP", "SERAPHIC_GEN", "SERAPHIC_MAL"].includes(atkProf.rampPerTurn.kind)) {
          critMult += Number(attackerUnit._setRampStacks || 0) * Number(atkProf.rampPerTurn.pct || 0);
        }
      }
    }

    let effAtk = Number(atkStat || 14);
    if (hasStatus(attackerUnit, "sts_empower")) {
      effAtk *= 1.20;
      if (isSkill) mult *= 1.10;
    }
    if (attackerIsHero) {
      if (mods.atkIntEncounters > 0) effAtk *= (1 + Number(mods.atkIntModPct || 0) / 100);
      if (isMagical && mods.magicEncounters > 0) effAtk *= (1 + Number(mods.magicPowerPct || 0));
    }

    let effDef = Number(defStat || 8);
    if (hasStatus(targetUnit, "sts_void_hex")) effDef *= 0.75;
    if (isMagical && hasStatus(targetUnit, "sts_irradiate")) effDef *= 0.90;
    if (attackerIsHero && atkProf) {
      const stacks = Number(attackerUnit._setRampStacks || 0);
      if (atkProf.rampPerTurn && stacks > 0) {
        effAtk *= (1 + stacks * Number(atkProf.rampPerTurn.pct || 0));
      }
      if (atkProf.hitTakenStrStackPct > 0 && Number(attackerUnit._hitTakenStacksRound || 0) > 0) {
        effAtk *= (1 + Math.min(8, Number(attackerUnit._hitTakenStacksRound || 0)) * atkProf.hitTakenStrStackPct);
      }
      if (atkProf.addDefShieldToDmgPct > 0 && ["earth", "lightning"].includes(String(atkElem || "").toLowerCase())) {
        effAtk += ((Number(attackerUnit.def || 0) + Number(attackerUnit.shieldHp || 0) * 0.25) * atkProf.addDefShieldToDmgPct);
      }
    }
    if (attackerIsHero && !isMagical) {
      const setPhysPen = (atkProf ? (Number(atkProf.physDefIgnorePct || 0) + Number(atkProf.allDefIgnorePct || 0)) : 0) + Number(getHeroSummonTraitFlags(attackerUnit).defIgnorePct || 0) + Number(getHeroGemProfile(attackerUnit).phys_pen_pct || 0) / 100;
      const ignorePct = Math.min(0.75, getHeroRelicHookSum(attackerUnit, "phys_def_ignore_pct") + setPhysPen);
      if (ignorePct > 0) effDef *= (1 - ignorePct);
    }
    if (attackerIsHero && isMagical) {
      const partyMagPen = getLivingPartySetMax("partyMagicPenAuraPct");
      const rampPen = (atkProf && atkProf.rampPerTurn && atkProf.rampPerTurn.kind === "LAM_ECLIPSE")
        ? Number(attackerUnit._setRampStacks || 0) * Number(atkProf.rampPerTurn.pct || 0)
        : 0;
      const setMagPen = Math.min(0.75, (atkProf ? (Number(atkProf.magicPenPct || 0) + Number(atkProf.allDefIgnorePct || 0)) : 0) + Number(getHeroSummonTraitFlags(attackerUnit).defIgnorePct || 0) + Number(getHeroGemProfile(attackerUnit).mag_pen_pct || 0) / 100 + partyMagPen + rampPen);
      if (setMagPen > 0) effDef *= (1 - setMagPen);
    }
    if (targetIsHero && defProf) {
      if (defProf.hitTakenDefStackPct > 0 && Number(targetUnit._hitTakenStacksRound || 0) > 0) {
        effDef *= (1 + Math.min(8, Number(targetUnit._hitTakenStacksRound || 0)) * defProf.hitTakenDefStackPct);
      }
      if (defProf.rampPerTurn && Number(targetUnit._setRampStacks || 0) > 0 && ["BEE_BASTION", "SERAPHIC_BEE", "SERAPHIC_MAL"].includes(defProf.rampPerTurn.kind)) {
        effDef *= (1 + Number(targetUnit._setRampStacks || 0) * Number(defProf.rampPerTurn.pct || 0));
      }
    }
    if (!isMagical && hasStatus(targetUnit, "sts_stone_guard")) effDef *= 1.20;
    if (isMagical && hasStatus(targetUnit, "sts_null_ward")) effDef *= 1.25;
    if (targetIsHero) {
      if (!isMagical && mods.pdefEncounters > 0) effDef *= (1 + Number(mods.pdefModPct || 0) / 100);
      if (mods.frontlineEncounters > 0 && (targetUnit.id === "beefstew" || targetUnit.id === "mal")) {
        effDef *= (1 + Number(mods.frontlineDefPct || 0));
      }
    }

    let elemMult = getElementMultiplier(atkElem, defElem);
    if (!attackerIsHero && targetIsHero && targetUnit && targetUnit.secondary_element && targetUnit.secondary_element !== "None") {
      const secMult = getElementMultiplier(atkElem, targetUnit.secondary_element);
      if (secMult > 1.0 || elemMult > 1.0) elemMult = Math.max(elemMult, secMult);
      else if (secMult < 1.0 && elemMult === 1.0) elemMult = secMult;
    }
    if (attackerUnit && attackerUnit.omniElementalSovereign && atkElem && atkElem !== "Physical" && atkElem !== "Neutral") {
      elemMult = 1.5; // First Sovereign Mastery: 1.5x offensive strength across all 10 elements
    }
    if (targetUnit && targetUnit.omniElementalSovereign && elemMult > 1.0) {
      elemMult = 1.0; // First Sovereign Mastery: zero elemental weaknesses across all 10 elements
    }
    if (attackerIsHero && elemMult > 1.0 && window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("SUPER_EFFECTIVE");
    const fieldMult = getArenaFieldMultiplier(state.arena, atkElem);
    const resPct = getUnitElementalResistance(targetUnit, atkElem);
    const relicFreezeVuln = Math.max(
      attackerIsHero ? getHeroRelicHookSum(attackerUnit, "freeze_magic_vuln_pct") : 0,
      getLivingPartyRelicHookMax("freeze_magic_vuln_pct")
    );
    const freezeMult = (isMagical && hasStatus(targetUnit, "sts_freeze")) ? (1 + Math.max(0.10, relicFreezeVuln)) : 1.0;

    let eventElemMult = 1.0;
    if (attackerIsHero && atkElem) {
      eventElemMult += getHeroRelicElementDamageBonus(attackerUnit, atkElem);
      if (String(attackerUnit.weaponId || "").toUpperCase() === "WPN_MAL_T14") eventElemMult += 0.35;
      if (window.OtherRealm && typeof window.OtherRealm.getGildedWyrmRubyBonusPct === "function") {
        eventElemMult += window.OtherRealm.getGildedWyrmRubyBonusPct(attackerUnit, sd);
      }
      if (String(atkElem).toLowerCase() === "earth" && attackerUnit._wasHitSinceLastTurn) {
        eventElemMult += getHeroRelicHookSum(attackerUnit, "counter_earth_bonus_pct");
      }
      if (targetUnit && ["Dark", "Void"].includes(String(targetUnit.element || ""))) {
        eventElemMult += getHeroRelicHookSum(attackerUnit, "vs_dark_void_dmg_pct");
      }
      if (targetUnit && hasStatus(targetUnit, "sts_void_hex")) {
        eventElemMult += Math.max(
          getHeroRelicHookSum(attackerUnit, "voidmark_party_vuln_pct"),
          getLivingPartyRelicHookMax("voidmark_party_vuln_pct")
        );
      }
      if (mods.fireHolyEncounters > 0 && ["Fire", "Holy", "Radiation"].includes(atkElem)) {
        eventElemMult += Number(mods.fireHolyBonusPct || 0);
      }
      if (mods.waterWindEncounters > 0 && ["Water", "Wind", "Ice"].includes(atkElem)) {
        eventElemMult += Number(mods.waterWindBonusPct || 0);
      }
      if (attackerUnit.id === "lambchop" && mods.lambchopEncounters > 0 && ["Dark", "Void"].includes(atkElem)) {
        eventElemMult += Number(mods.lambchopBonusPct || 0);
      }
      if (mods.voidDarkRadEncounters > 0 && ["Void", "Dark", "Radiation"].includes(atkElem)) {
        eventElemMult += Number(mods.voidDarkRadBonusPct || 0) / 100;
      }
      if (mods.recklessEncounters > 0) {
        eventElemMult += Number(mods.dmgDealtModPct || 0) / 100;
      }
    }
    if (targetIsHero && mods.recklessEncounters > 0) {
      eventElemMult *= (1 + Number(mods.dmgTakenModPct || 0) / 100);
    }
    if (attackerIsHero && atkProf) {
      const el = String(atkElem || "").toLowerCase();
      if (["water", "wind", "ice"].includes(el)) eventElemMult += Number(atkProf.waterWindDmgPct || 0);
      if (["fire", "holy", "radiation"].includes(el)) eventElemMult += Number(atkProf.fireHolyDmgPct || 0);
      if (["earth", "lightning"].includes(el)) {
        eventElemMult += Number(atkProf.earthLightningDmgPct || 0);
        if ((attackerUnit.shieldHp || 0) > 0) eventElemMult += Number(atkProf.shieldedElemDmgPct || 0);
      }
      if (["dark", "void"].includes(el)) eventElemMult += Number(atkProf.darkVoidDmgPct || 0);
      if (turn1AutoCrit) eventElemMult += Number(atkProf.turn1GuaranteedCritBonusPct || 0);
      if (targetUnit && (hasStatus(targetUnit, "sts_freeze") || hasStatus(targetUnit, "sts_blind") || hasStatus(targetUnit, "sts_chill"))) {
        eventElemMult += Number(atkProf.vsFrozenBlindDmgPct || 0) + Number(atkProf.shatterBonusDmgPct || 0);
      }
      if (targetUnit && (hasStatus(targetUnit, "sts_irradiate") || hasStatus(targetUnit, "sts_burn"))) {
        eventElemMult += Number(atkProf.vsIrradiatedDmgPct || 0);
      }
      if (targetUnit && Array.isArray(targetUnit.statuses)) {
        const negCnt = targetUnit.statuses.filter(s => !POSITIVE_STATUS_IDS.includes(s.id)).length;
        if (negCnt >= 1) eventElemMult += Number(atkProf.vsDebuffedDmgPct || 0) * (negCnt >= 2 ? 1 : 0.5);
      }
      if (el === "holy" && targetUnit && (String(targetUnit.element || "").toLowerCase() === "fire" || hasStatus(targetUnit, "sts_burn"))) {
        eventElemMult += Number(atkProf.holyVsFireBossBonusPct || 0);
      }
    }
    if (targetIsHero && defProf) {
      let redPct = Number(defProf.flatDmgRedPct || 0);
      if ((targetUnit.hp || 0) > (targetUnit.maxHp || 1) * 0.5) redPct += Number(defProf.dmgRedAbove50Pct || 0);
      if ((targetUnit.shieldHp || 0) > 0) redPct += Number(defProf.dmgRedWhileShieldedPct || 0);
      if (["fire", "radiation"].includes(String(atkElem || "").toLowerCase())) {
        redPct += getLivingPartySetMax("partyFireDmgRedPct");
      }
      if (attackerUnit && (hasStatus(attackerUnit, "sts_freeze") || hasStatus(attackerUnit, "sts_chill"))) {
        if (anyLivingAllyHasSetFlag("antiNukeAuroraVeil") || getLivingPartySetMax("onCritFrostVeilPct") > 0) redPct += 0.12;
      }
      if (attackerUnit && Array.isArray(attackerUnit.statuses)) {
        const bossDebuffs = attackerUnit.statuses.filter(s => !POSITIVE_STATUS_IDS.includes(s.id)).length;
        if (bossDebuffs >= 2 && anyLivingAllyHasSetFlag("antiNukeTwilightDampener")) redPct += Math.min(0.20, bossDebuffs * 0.05);
      }
      if (redPct > 0) eventElemMult *= Math.max(0.25, 1 - Math.min(0.70, redPct));
    }

    let primerBonus = 1.0;
    let primerTriggered = null;
    let bonusStatusId = null;
    let bonusStatusDur = 2;
    let primerSplashPct = 0;
    let primerLbBonus = 5;

    if (targetUnit && atkElem && atkElem !== "Neutral" && atkElem !== "Physical") {
      if (targetUnit.primer && targetUnit.primer !== atkElem && (synergyRole === "Detonate" || synergyRole === "None")) {
        const primers = getTables().primers_and_synergies || [];
        const a = atkElem.toLowerCase();
        const b = targetUnit.primer.toLowerCase();
        const match = primers.find(p => {
          const e1 = String(p.primer_element || "").toLowerCase();
          const e2 = String(p.detonator_element || "").toLowerCase();
          return (e1 === a && e2 === b) || (e1 === b && e2 === a);
        }) || primers.find(p => String(p.synergy_id || "") === "SYN_10");

        primerBonus = match ? Number(match.bonus_damage_mult || 1.35) : 1.35;
        if (attackerIsHero && window.LootSystem && typeof window.LootSystem.getArmoryMilestoneBonuses === "function") {
          const meta = window.LootSystem.getArmoryMilestoneBonuses();
          if (meta && meta.tierReached >= 3) primerBonus += 0.15;
        }
        if (attackerIsHero && mods.synergyEncounters > 0) {
          primerBonus += Number(mods.synergyBonusPct || 0);
        }
        primerTriggered = match ? `${match.combo_name}!` : "ELEMENTAL DETONATION!";
        if (match && match.bonus_status_id && match.bonus_status_id !== "none") {
          bonusStatusId = match.bonus_status_id;
          bonusStatusDur = Number(match.status_duration || 2);
        }
        if (match) {
          primerSplashPct = Number(match.aoe_splash_pct || 0) / 100;
          primerLbBonus = Number(match.limit_gauge_bonus || 5);
        }
        targetUnit.primer = null;
      } else if (synergyRole === "Primer" || !targetUnit.primer) {
        targetUnit.primer = atkElem;
      }
      // Mythic Relic rel_36 (Heart of the Tenth Eclipse): Every elemental hit automatically Primes & Detonates at 1.50x!
      if (attackerIsHero && getHeroRelicHookSum(attackerUnit, "mythic_tenth_eclipse") > 0) {
        primerBonus = Math.max(primerBonus, 1.50);
        if (!primerTriggered) primerTriggered = "TENTH ECLIPSE CATACLYSM!";
        targetUnit.primer = atkElem;
      }
      if (attackerIsHero && primerTriggered) {
        state.primerDetonationsThisBattle = (state.primerDetonationsThisBattle || 0) + 1;
        if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("PRIMER_COMBO");
      }
    }

    const cpDmg = getCosmeticPassives();
    const mealDmg = getMealStats();
    const encounterIsBoss = Boolean(
      (targetUnit && (targetUnit.isBoss || targetUnit.isSuperboss))
      || (attackerUnit && (attackerUnit.isBoss || attackerUnit.isSuperboss))
      || state.type === "BOSS" || state.type === "SUPERBOSS"
    );
    const riftStatBonusPct = Number(encounterIsBoss ? (cpDmg.allStatsBossPct || 0) : (cpDmg.allStatsMobPct || 0)) / 100;
    if (attackerIsHero && riftStatBonusPct > 0) effAtk *= (1 + riftStatBonusPct);
    if (targetIsHero && riftStatBonusPct > 0) effDef *= (1 + riftStatBonusPct);

    if (attackerIsHero) {
      const totalArmorPenPct = Number(cpDmg.armorPenPct || 0) + Number(mealDmg.armor_pen_pct || 0);
      if (totalArmorPenPct > 0) effDef *= Math.max(0.25, 1 - totalArmorPenPct / 100);
      if (cpDmg.allDmgPct) eventElemMult += Number(cpDmg.allDmgPct) / 100;
      if (mealDmg.all_dmg_pct) eventElemMult += Number(mealDmg.all_dmg_pct) / 100;
      if (cpDmg.allEleDmgPct && atkElem && atkElem !== "Physical" && atkElem !== "Neutral") eventElemMult += Number(cpDmg.allEleDmgPct) / 100;
      const atkGemProf = getHeroGemProfile(attackerUnit);
      if (atkGemProf.all_ele_dmg_pct && atkElem && atkElem !== "Physical" && atkElem !== "Neutral") eventElemMult += Number(atkGemProf.all_ele_dmg_pct) / 100;
      if (atkElem && atkElem !== "Physical" && atkElem !== "Neutral" && getHeroRelicHookSum(attackerUnit, "orin_teacup_sovereign") > 0) {
        eventElemMult += 0.20;
      }
      if (cpDmg.fireDmgPct && String(atkElem).toLowerCase() === "fire") eventElemMult += Number(cpDmg.fireDmgPct) / 100;
      if (cpDmg.holyDmgPct && String(atkElem).toLowerCase() === "holy") eventElemMult += Number(cpDmg.holyDmgPct) / 100;
      if (cpDmg.voidDmgPct && String(atkElem).toLowerCase() === "void") eventElemMult += Number(cpDmg.voidDmgPct) / 100;
      if (cpDmg.darkDmgPct && String(atkElem).toLowerCase() === "dark") eventElemMult += Number(cpDmg.darkDmgPct) / 100;
      if (cpDmg.basicAtkDmgPct && !isSkill) eventElemMult += Number(cpDmg.basicAtkDmgPct) / 100;
      if (cpDmg.firstTurnDmgPct && state.round === 1) eventElemMult += Number(cpDmg.firstTurnDmgPct) / 100;
      if (cpDmg.bossDmgPct && targetUnit && (targetUnit.isBoss || targetUnit.isSuperboss)) eventElemMult += Number(cpDmg.bossDmgPct) / 100;
      if (cpDmg.mimicDmgPct && state.type === "MIMIC") eventElemMult += Number(cpDmg.mimicDmgPct) / 100;
      if (cpDmg.comboDmgPct && primerTriggered) primerBonus += Number(cpDmg.comboDmgPct) / 100;
      if (heroIsCritting && (cpDmg.critDmgPct || mealDmg.crit_dmg_pct)) {
        critMult += (Number(cpDmg.critDmgPct || 0) + Number(mealDmg.crit_dmg_pct || 0)) / 100;
      }
    }
    if (attackerIsHero && targetUnit && targetUnit.isMimic) {
      if (String(atkElem || "").toLowerCase() === "radiation") {
        return {
          dmg: 0,
          d20,
          isCrit: false,
          isImmune: true,
          elemMult: 0,
          fieldMult,
          defended: false,
          label: "RADIATION IMMUNE!",
          primerTriggered: null,
          primerSplashPct: 0,
          primerLbBonus: 0,
          bonusStatusId: null,
          bonusStatusDur: 0
        };
      }
    }
    const mimicMitigationMult = (attackerIsHero && targetUnit && targetUnit.isMimic)
      ? (isMagical ? 0.30 : 0.75)
      : 1.0;
    const defMitigationMult = (targetUnit && targetUnit.defending) ? 0.5 : 1.0;
    const atkPow = Math.max(1, effAtk * mult);
    const raw = attackerIsHero
      ? Math.max(1, atkPow - (effDef * 0.5))
      : Math.max(1, atkPow * (atkPow / (atkPow + Math.max(0, effDef) * 1.35)));
    const dmg = Math.max(1, Math.round(raw * elemMult * fieldMult * freezeMult * eventElemMult * defMitigationMult * mimicMitigationMult * (1 - resPct) * critMult * primerBonus));
    return {
      dmg,
      d20,
      isCrit: Boolean(heroIsCritting) || (!attackerIsHero && critMult > 1.0),
      elemMult,
      fieldMult,
      defended: Boolean(targetUnit && targetUnit.defending && dmg > 0),
      label,
      primerTriggered,
      primerSplashPct,
      primerLbBonus,
      bonusStatusId,
      bonusStatusDur
    };
  }

  function absorbWithShield(unit, incomingDmg, isPrimerDetonation = false) {
    let rem = incomingDmg;
    if (unit && (unit.shieldHp || 0) > 0 && rem > 0) {
      const uProf = (unit.side === "HERO") ? getHeroSetProfile(unit) : null;
      if (unit.side === "HERO" && anyLivingAllyHasSetFlag("antiNukeColossusAegis") && rem > (unit.maxHp || 100) * 0.60) {
        rem = Math.max(1, Math.round(rem * 0.65));
      }
      const mitPct = uProf ? Math.min(0.50, Number(uProf.shieldMitigationPct || 0)) : 0;
      const heroShieldEff = Math.max(0.50, 1.0 - mitPct);
      const shieldMult = ((unit.isSuperboss || (unit.side === "ENEMY" && unit.isElite)) && isPrimerDetonation) ? 2.5 : heroShieldEff;
      const effectiveShieldBurn = Math.round(rem * shieldMult);
      const shieldBurned = Math.min(unit.shieldHp, effectiveShieldBurn);
      unit.shieldHp -= shieldBurned;
      const dmgConsumed = Math.min(rem, Math.ceil(shieldBurned / shieldMult));
      rem -= dmgConsumed;
      if (unit.shieldHp <= 0) {
        if (Array.isArray(unit.statuses)) {
          unit.statuses = unit.statuses.filter(s => s.id !== "sts_stone_guard");
        }
        if (uProf && uProf.shieldBreakReformPct > 0 && !unit._setShieldReformUsed && (unit.hp || 0) > 0) {
          unit._setShieldReformUsed = true;
          unit.shieldHp = Math.max(1, Math.round((unit.maxHp || 150) * uProf.shieldBreakReformPct));
          logCombat(`🛡️ Bull-Hide Stand! ${unit.name} instantly reforms a +${unit.shieldHp} Earth Shield!`);
        }
      }
    }
    return rem;
  }

  function applyDamageToEnemy(enemy, result, casterAtk = 18, actingHero = null, atkElem = "") {
    const prevHp = Number(enemy.hp || 0);
    const prevShield = Number(enemy.shieldHp || 0);
    const netDmg = absorbWithShield(enemy, result.dmg, Boolean(result.primerTriggered));
    enemy.hp = Math.max(0, prevHp - netDmg);
    const hpLost = Math.max(0, prevHp - enemy.hp);
    const shieldAbsorbed = Math.max(0, prevShield - Number(enemy.shieldHp || 0));
    enemy._lastHitDelta = { hpLost, shieldAbsorbed, rawDmg: result.dmg };

    if (result.bonusStatusId) {
      applyStatus(enemy, result.bonusStatusId, result.bonusStatusDur, casterAtk);
    }
    if (result.primerTriggered && Number(result.primerSplashPct || 0) > 0 && result.dmg > 0) {
      const splashDmg = Math.max(1, Math.round(result.dmg * Number(result.primerSplashPct)));
      state.enemies.forEach(other => {
        if (other !== enemy && other.hp > 0) {
          const obHp = other.hp;
          other.hp = Math.max(0, obHp - absorbWithShield(other, splashDmg, true));
          const oLost = Math.max(0, obHp - other.hp);
          const oCard = document.querySelector(`.enemy-slot[data-uid="${other.uid}"]`);
          spawnPopup(oCard, `-${oLost || splashDmg} SPLASH!`, COMBAT_POPUP_COLORS.dot, 1);
        }
      });
    }

    const card = document.querySelector(`.enemy-slot[data-uid="${enemy.uid}"]`);
    if (result.dmg === 0) {
      spawnPopup(card, result.isImmune ? "IMMUNE!" : "MISS!", COMBAT_POPUP_COLORS.miss);
    } else {
      const shownDmg = hpLost > 0 ? hpLost : result.dmg;
      const tag = `-${shownDmg} HP!${result.primerTriggered ? " 💥" : ""}`;
      spawnPopup(card, tag, COMBAT_POPUP_COLORS.dmg);
      triggerEnemyHitFlash(enemy);
      playHitConfirmSfx(result.isCrit, result.d20 === 20);
      spawnTargetVfx(card, "spell", atkElem || (actingHero && actingHero.primary_element) || "Fire");

      // Active OP Relic On-Hit / On-Crit Hooks
      const actHero = actingHero || (() => {
        const act = getActiveActor();
        const sdNow = getSave();
        return (act && act.side === "HERO" && sdNow && sdNow.party) ? sdNow.party[act.index] : null;
      })();
      if (actHero && (actHero.hp || 0) > 0) {
        const elLow = String(atkElem || actHero.primary_element || "").toLowerCase();
        const waterMp = getHeroRelicHookSum(actHero, "mp_on_water_hit");
        if (waterMp > 0 && (elLow === "water" || elLow === "ice")) {
          actHero.mp = Math.min(actHero.maxMp, (actHero.mp || 0) + Math.round(waterMp));
        }
        if (String(actHero.weaponId || "").toUpperCase() === "WPN_LAMBCHOP_T14" && (elLow === "dark" || elLow === "void")) {
          (getSave().party || []).forEach(ally => { if ((ally.hp || 0) > 0) ally.mp = Math.min(ally.maxMp, (ally.mp || 0) + 6); });
        }
        const actGemLeech = getHeroGemProfile(actHero);
        if (actGemLeech.mp_lifesteal_pct > 0 && result.dmg > 0) {
          const prevMp = Number(actHero.mp || 0);
          const mpGain = Math.max(1, Math.round(result.dmg * (actGemLeech.mp_lifesteal_pct / 100)));
          actHero.mp = Math.min(actHero.maxMp, prevMp + mpGain);
          const gotMp = Math.max(0, actHero.mp - prevMp);
          if (gotMp > 0) {
            spawnPopup(document.querySelector(`.hero-slot[data-hero-id="${actHero.id}"]`), `+${gotMp} MP!`, COMBAT_POPUP_COLORS.mp, 1);
          }
        }
        const mealLeechPct = Number(getMealStats().lifesteal_pct || 0) / 100;
        const sumLeechPct = Number(getHeroSummonTraitFlags(actHero).lifestealPct || 0);
        const gemLeechPct = Number(actGemLeech.hp_lifesteal_pct || 0) / 100;
        const darkLeech = ((elLow === "dark" || elLow === "void") ? getHeroRelicHookSum(actHero, "dark_lifesteal_pct") : 0) + mealLeechPct + sumLeechPct + gemLeechPct;
        if (darkLeech > 0) {
          const bHp = actHero.hp;
          const heal = Math.max(1, Math.round(result.dmg * darkLeech));
          actHero.hp = Math.min(actHero.maxHp, bHp + heal);
          const actualLeech = Math.max(0, actHero.hp - bHp);
          if (actualLeech > 0) {
            spawnPopup(document.querySelector(`.hero-slot[data-hero-id="${actHero.id}"]`), `+${actualLeech} HP!`, COMBAT_POPUP_COLORS.heal);
            logCombat(`🌑 Siphoned +${actualLeech} HP! (${actHero.hp}/${actHero.maxHp} HP) to ${actHero.name}.`);
          }
        }
        if (enemy.hp > 0) {
          const burnBonus = elLow === "fire" ? getHeroRelicHookSum(actHero, "burn_chance_bonus") : 0;
          if (burnBonus > 0 && Math.random() < burnBonus) applyStatus(enemy, "sts_burn", 2, actHero.atk, actHero);
          const shockBonus = elLow === "lightning" ? getHeroRelicHookSum(actHero, "shock_chance_bonus") : 0;
          if (shockBonus > 0 && Math.random() < shockBonus) applyStatus(enemy, "sts_paralyze", 2, actHero.atk, actHero);
          const bleedBonus = getHeroRelicHookSum(actHero, "bleed_poison_chance_bonus");
          if (bleedBonus > 0 && Math.random() < bleedBonus) applyStatus(enemy, "sts_bleed", 2, actHero.atk, actHero);
          const voidBonus = elLow === "void" ? getHeroRelicHookSum(actHero, "voidmark_chance_bonus") : 0;
          if (voidBonus > 0 && Math.random() < voidBonus) applyStatus(enemy, "sts_void_hex", 2, actHero.atk, actHero);
        }
        if (result.isCrit) {
          if (getHeroRelicHookSum(actHero, "crit_cleanse_count") > 0 && Array.isArray(actHero.statuses)) {
            const negIdx = actHero.statuses.findIndex(st => !POSITIVE_STATUS_IDS.includes(st.id));
            if (negIdx >= 0) actHero.statuses.splice(negIdx, 1);
          }
          const hasteRounds = Math.round(getHeroRelicHookSum(actHero, "crit_haste_rounds"));
          if (hasteRounds > 0) {
            applyStatus(actHero, "sts_haste", hasteRounds, actHero.atk, actHero);
          }
          triggerArmorSetOnCritHooks(actHero, enemy, result.d20, result.dmg);
        }
        const actProf = getHeroSetProfile(actHero);
        if (enemy.hp > 0 && actProf.onHitFreezeChance > 0 && Math.random() < actProf.onHitFreezeChance) {
          applyStatus(enemy, "sts_freeze", 1 + (actProf.freezeExtraRounds || 0), actHero.atk, actHero);
        }
        if (enemy.hp > 0 && actProf.shatterBonusStrikePct > 0 && hasStatus(enemy, "sts_freeze")) {
          const shStrike = Math.max(1, Math.round(result.dmg * actProf.shatterBonusStrikePct));
          enemy.hp = Math.max(0, enemy.hp - absorbWithShield(enemy, shStrike, false));
          spawnPopup(card, `-${shStrike} SHATTER! ❄️`, COMBAT_POPUP_COLORS.dot, 1);
          logCombat(`❄️ ${actHero.name}'s Shatter Set triggers a -${shStrike} HP follow-up strike!`);
        }
        if (enemy.hp > 0 && actProf.solarFlareTickPct > 0 && (hasStatus(enemy, "sts_irradiate") || hasStatus(enemy, "sts_burn"))) {
          const sfDmg = Math.max(1, Math.round(result.dmg * actProf.solarFlareTickPct));
          enemy.hp = Math.max(0, enemy.hp - absorbWithShield(enemy, sfDmg, false));
          spawnPopup(card, `-${sfDmg} FLARE! ☀️`, COMBAT_POPUP_COLORS.dot, 1);
          logCombat(`☀️ ${actHero.name}'s Solar Flare triggers an instant -${sfDmg} HP burn burst!`);
        }
        if (actProf.darkVoidPartyLeechPct > 0 && (elLow === "dark" || elLow === "void")) {
          const pHeal = Math.max(1, Math.round(result.dmg * actProf.darkVoidPartyLeechPct));
          ((getSave() && getSave().party) || []).forEach(ally => {
            if ((ally.hp || 0) > 0) {
              const ex = Math.max(0, (ally.hp + pHeal) - ally.maxHp);
              ally.hp = Math.min(ally.maxHp, ally.hp + pHeal);
              if (ex > 0 && actProf.antiNukeTwilightDampener) {
                ally.shieldHp = Math.min(Math.round(ally.maxHp * 0.25), (ally.shieldHp || 0) + ex);
              }
            }
          });
        }
        if (result.d20 === 20 && !result._isChainProc) {
          const chainPct = getHeroRelicHookSum(actHero, "nat20_chain_lightning_pct");
          if (chainPct > 0) {
            const chainDmg = Math.max(1, Math.round(result.dmg * chainPct));
            state.enemies.forEach(other => {
              if (other.hp > 0 && other !== enemy) {
                const obHp = other.hp;
                other.hp = Math.max(0, obHp - absorbWithShield(other, chainDmg));
                const oLost = Math.max(0, obHp - other.hp);
                const oCard = document.querySelector(`.enemy-slot[data-uid="${other.uid}"]`);
                spawnPopup(oCard, `-${oLost || chainDmg} HP! ⚡`, COMBAT_POPUP_COLORS.dmg);
              }
            });
            logCombat(`⚡ Arc-Storm Conduit chains -${chainDmg} HP! Lightning DMG across enemy ranks!`);
          }
        }
      }
    }

    const activeDiffP2 = typeof window.getActiveDifficulty === "function" ? window.getActiveDifficulty(getSave()) : null;
    const p2Threshold = (activeDiffP2 && activeDiffP2.difficulty_id === "diff_ascendant") ? 0.65 : 0.50;
    if (
      state.type === "BOSS" &&
      state.boardIndex < 5 &&
      !enemy._realmBossP2VoicePlayed &&
      enemy.hp > 0 &&
      enemy.hp <= enemy.maxHp * p2Threshold
    ) {
      enemy._realmBossP2VoicePlayed = true;
      enemy._bossUltPending = true;
      enemy._realmBossUltUnlocked = true;
      enemy._bossUltCooldown = 0;
      const bSpecP2 = resolveRealmBossVoiceSpec(enemy, state.boardIndex);
      if (bSpecP2.voiceP2 && typeof window.playVoiceLine === "function") {
        window.playVoiceLine(bSpecP2.voiceP2);
      }
      if (bSpecP2.textP2) {
        logCombat(`🗣️ ${enemy.name}: "${bSpecP2.textP2}"`);
        showActionCallout(`"${bSpecP2.textP2}"`);
      }
    }
    if (
      state.type === "BOSS" &&
      state.boardIndex === 5 &&
      !state.malakorPhase2Triggered &&
      enemy.hp > 0 &&
      enemy.hp <= enemy.maxHp * p2Threshold
    ) {
      state.malakorPhase2Triggered = true;
      enemy._bossUltPending = true;
      enemy._realmBossUltUnlocked = true;
      enemy._bossUltCooldown = 0;
      if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("MALAKOR_P2");
      const p2Row = (getTables().enemies || []).find(e => e.entity_id === "boss_b5_malakor_p2");
      const lvDelta = 24;
      const clearsP2 = Math.max(0, Number((getSave() && getSave().clearCount) || 0));
      const ngStatMultP2 = 1 + 0.15 * clearsP2;
      const dHp = Number((activeDiffP2 && activeDiffP2.hp_mp_mult) || 1);
      const dAtk = Number((activeDiffP2 && activeDiffP2.str_int_mult) || 1);
      const hpMult = (1.12 + 0.15 * lvDelta + 0.0085 * lvDelta * lvDelta) * (1 + 4 * 0.12) * 2.45 * dHp * ngStatMultP2;
      const atkMult = (1.48 + 0.185 * lvDelta + 0.0078 * lvDelta * lvDelta) * (1 + 4 * 0.14) * 1.52 * dAtk * ngStatMultP2;
      enemy.statuses = (enemy.statuses || []).filter(st => POSITIVE_STATUS_IDS.includes(st.id));
      enemy.entity_id = "boss_b5_malakor_p2";
      enemy.canonical_key = "BOSS_B5_100_P2";
      enemy.name = p2Row ? p2Row.enemy_name : "Malakor, Ascendant Singularity (Phase 2)";
      enemy.maxHp = p2Row ? Math.round(Number(p2Row.hp_base) * hpMult) : Math.round(enemy.maxHp * 1.35);
      enemy.hp = enemy.maxHp;
      enemy.atk = Math.max(Math.round(enemy.atk * 1.18), p2Row ? Math.round(Number(p2Row.str) * atkMult) : Math.round(enemy.atk * 1.2));
      enemy.matk = Math.max(Math.round(enemy.matk * 1.18), p2Row ? Math.round(Number(p2Row.int) * atkMult) : Math.round(enemy.matk * 1.2));
      enemy.spriteCandidates = ["assets/enemies/boss_b5_100_p2.png", "assets/enemies/boss_b5_malakor_p2.png"];
      enemy.sprite = enemy.spriteCandidates[0];
      enemy.abilities = getAbilitiesForEnemy(enemy, "BOSS_B5_100_P2");
      if (window.AudioEngine && typeof window.AudioEngine.playCombatBgm === "function") {
        window.AudioEngine.playCombatBgm({ type: "BOSS", boardIndex: 5, malakorPhase2: true });
      }

      if (typeof window.playVoiceLine === "function" && REALM_BOSS_VOICE_IDS[5] && REALM_BOSS_VOICE_IDS[5].P2) {
        window.playVoiceLine(REALM_BOSS_VOICE_IDS[5].P2);
      }
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") {
        BoardEngine.playTileCutin("BOSS_B5_P2", () => {
          const p2Msg = `🔥 ${enemy.name} awakens!`;
          logCombat(p2Msg);
          showActionCallout(p2Msg);
          renderCombatScene();
        });
      }
    }

    // Superboss 50% HP Phase 2 Awakening: Cleanses debuffs, erects 35% Max HP Astral Barrier (2.5x weak to Primer Detonations!) & +15% ATK/INT
    if (enemy.isSuperboss && !enemy._sbPhase2 && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.50) {
      enemy._sbPhase2 = true;
      enemy.statuses = (enemy.statuses || []).filter(st => ["sts_stone_guard", "sts_null_ward", "sts_empower", "sts_radiant_regen", "sts_haste"].includes(st.id));
      const barFrac = enemy.omniElementalSovereign ? 0.40 : 0.35;
      enemy.shieldHp = Math.max(enemy.shieldHp || 0, Math.round(enemy.maxHp * barFrac));
      enemy.atk = Math.round(enemy.atk * 1.15);
      enemy.matk = Math.round(enemy.matk * 1.15);
      enemy._sbUltPending = true;
      const sbP2Line = getSuperbossLine(enemy.superboss_id || state.superbossId, "P2");
      const sbAwakenMsg = `🔥 ${enemy.name} awakens! (+${enemy.shieldHp} Astral Barrier — shatter with Primer Detonations!)`;
      logCombat(sbAwakenMsg);
      if (sbP2Line) {
        logCombat(`🗣️ ${enemy.name}: "${sbP2Line}"`);
        showActionCallout(`"${sbP2Line}"`);
        if (typeof window.playVoiceLine === "function") {
          const p2Prefix = SB_LINE_PREFIX[String(enemy.superboss_id || state.superbossId || "").toLowerCase()];
          if (p2Prefix) window.playVoiceLine(`${p2Prefix}_P2`, { matchText: sbP2Line });
        }
      }
      else showActionCallout(sbAwakenMsg);
    }

    if (enemy.isMimic && !enemy._mimicEnraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.50) {
      enemy._mimicEnraged = true;
      enemy.atk = Math.round(enemy.atk * 1.15);
      enemy.matk = Math.round(enemy.matk * 1.15);
      enemy.cooldowns = {};
      applyStatus(enemy, "sts_haste", 2, enemy.atk);
      applyStatus(enemy, "sts_empower", 2, enemy.atk);
      const mimMsg = `🗣️ ${enemy.name}: "STARVING!!" (Ravenous Frenzy — +ATK/INT, [Haste] & [Empower]!)`;
      logCombat(mimMsg);
      showActionCallout(`🗣️ The Gilded Mimic: "STARVING!!"`);
    } else if (enemy.isElite && !enemy.isMimic && !enemy._eliteEnraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.50) {
      enemy._eliteEnraged = true;
      enemy.statuses = (enemy.statuses || []).filter(st => st.id !== "sts_slow" && st.id !== "sts_chill");
      enemy.atk = Math.round(enemy.atk * 1.12);
      enemy.matk = Math.round(enemy.matk * 1.12);
      applyStatus(enemy, "sts_empower", 2, enemy.atk);
      const elMsg = `🔥 ${enemy.name} enters an ELITE FRENZY! (+ATK/INT & [Empower]!)`;
      logCombat(elMsg);
      showActionCallout(elMsg);
    }
  }

  function syncHeroLiveLimitBarDom(hero) {
    const sd = getSave();
    if (!hero || !sd || !Array.isArray(sd.party)) return;
    const hIdx = sd.party.indexOf(hero);
    if (hIdx < 0) return;
    const row = document.querySelector(`.hero-side-row[data-hidx="${hIdx}"]`);
    if (!row) return;
    const lbVal = Math.max(0, Math.min(300, Number(hero.lb || 0)));
    const segs = row.querySelectorAll(".side-lb-segs .lb-seg");
    [0, 1, 2].forEach(i => {
      const seg = segs[i];
      if (!seg) return;
      const req = (i + 1) * 100;
      const pct = Math.max(0, Math.min(100, ((lbVal - i * 100) / 100) * 100));
      seg.classList.toggle("ready", lbVal >= req);
      const fill = seg.firstElementChild;
      if (fill) fill.style.width = `${pct}%`;
    });
    const tierNow = Math.floor(lbVal / 100);
    let badge = row.querySelector(".hero-lb-ready-pill");
    if (tierNow >= 1) {
      if (!badge) {
        badge = document.createElement("span");
        const barsWrap = row.querySelector(".hero-side-bars");
        if (barsWrap) barsWrap.appendChild(badge);
      }
      if (badge) {
        badge.className = `hero-lb-ready-pill t${tierNow}`;
        badge.textContent = `⚡ LB${tierNow}${"!".repeat(tierNow)}`;
      }
    } else if (badge) {
      badge.remove();
    }
  }

  function addLimitGauge(hero, amount) {
    if (!hero || !amount) return 0;
    const cpLb = getCosmeticPassives();
    const mealLb = getMealStats();
    const totalLbBonusPct = Number(cpLb.limitChargePct || 0) + Number(mealLb.limit_charge_pct || 0) + Number(getHeroGemProfile(hero).lb_charge_pct || 0);
    const lbMult = totalLbBonusPct ? (1 + totalLbBonusPct / 100) : 1.0;
    const prev = Math.max(0, Math.min(300, Number(hero.lb || 0)));
    const next = Math.max(0, Math.min(300, prev + Math.round(amount * lbMult)));
    const gained = next - prev;
    hero.lb = next;

    if (gained > 0 && state.active) {
      syncHeroLiveLimitBarDom(hero);
      const prevTier = Math.floor(prev / 100);
      const nextTier = Math.floor(next / 100);
      const crossedTier = nextTier > prevTier && nextTier >= 1 && nextTier <= 3;

      setTimeout(() => {
        if (!state.active) return;
        syncHeroLiveLimitBarDom(hero);
        const heroSlot = document.querySelector(`.hero-slot[data-hero-id="${hero.id}"]`);
        spawnPopup(heroSlot, `+${gained} LB!`, COMBAT_POPUP_COLORS.lb, 1);
        if (crossedTier) {
          spawnPopup(heroSlot, `⚡ LIMIT x${nextTier}${"!".repeat(nextTier)} READY!`, "#fde047", 2);
        }
      }, 135);

      if (crossedTier) {
        setTimeout(() => {
          if (state.active) triggerLimitReadyBattlefieldOverlay(hero, nextTier);
        }, 120);
        logCombat(`⚡ ${hero.name} Limit x${nextTier}${"!".repeat(nextTier)} Ready (${next}/300 LB)!`);
      }
    }
    return gained;
  }

  function heroExecuteBasicAttack(hero, isAccurate = false) {
    const target = ensureValidTarget();
    if (!target) return;

    closeAllMenus();
    setHeroStance(hero, "attack", 620);

    const eqWpnRow = hero.weaponId
      ? ((getTables().weapons || []).find(w => String(w.item_id || w.weapon_id || "").toUpperCase() === String(hero.weaponId).toUpperCase())
        || (typeof window.getStarterWeaponMeta === "function" ? window.getStarterWeaponMeta(hero.weaponId) : null))
      : null;
    const rawWpnElem = eqWpnRow ? String(eqWpnRow.element || (eqWpnRow.elements ? String(eqWpnRow.elements).split("/")[0] : "") || "").trim() : "";
    const elem = (rawWpnElem && ELEMENT_MATRIX[rawWpnElem]) ? rawWpnElem : (hero.primary_element || "Fire");
    const res = calculateDamage({
      mult: isAccurate ? 0.5 : 1.0,
      atkStat: Number(hero.atk || 18),
      defStat: Number(target.def || 8),
      atkElem: elem,
      defElem: target.element,
      attackerUnit: hero,
      targetUnit: target,
      isMagical: false,
      isSkill: false,
      synergyRole: "None",
      accBonus: isAccurate ? 50 : 0,
      attackerAcc: Number(hero.acc || 2)
    });

    const baseLb = isAccurate ? 10 : 15;
    const lbGain = baseLb + (res.d20 === 20 ? 20 : 0) + (res.primerTriggered ? 5 : 0);
    if (hero.id === "lambchop" && res.dmg > 0) {
      hero.mp = Math.min(hero.maxMp, (hero.mp || 0) + Math.max(1, Math.round(hero.maxMp * 0.04)));
    }
    if (!isAccurate && String(hero.id || "").toLowerCase() === "beefstew") {
      hero._bonusThreat = 28;
      hero._threatTurns = 2;
    }

    const prevEnemyHp = target.hp;
    const prevEnemyShield = target.shieldHp || 0;
    const netDmg = absorbWithShield(target, res.dmg);
    target.hp = Math.max(0, prevEnemyHp - netDmg);
    const hpLost = Math.max(0, prevEnemyHp - target.hp);
    const shieldLost = Math.max(0, prevEnemyShield - (target.shieldHp || 0));
    if (res.bonusStatusId) applyStatus(target, res.bonusStatusId, res.bonusStatusDur, hero.atk);

    renderCombatScene();
    addLimitGauge(hero, lbGain);
    triggerHeroFlash(hero);
    if (isAccurate && typeof window.tryPlayCustomSfxMp3 === "function") {
      window.tryPlayCustomSfxMp3("sfx_atk_accurate", () => playHeroAttackSfx(hero.id));
    } else {
      playHeroAttackSfx(hero.id);
    }
    const atkVfxMap = { mal: "slash", lambchop: "slice", gen: "whoosh", beefstew: "thud" };
    const atkVfxType = isAccurate ? "accurate" : (atkVfxMap[String(hero.id || "").toLowerCase()] || "slash");
    const targetSlotEl = document.querySelector(`.enemy-slot[data-uid="${target.uid}"]`);
    spawnTargetVfx(targetSlotEl, atkVfxType, elem);
    if (isAccurate && res.dmg > 0 && window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("ACCURATE_ATTACK");
    if (res.dmg > 0) {
      spawnPopup(targetSlotEl, `-${hpLost || res.dmg} HP!${res.primerTriggered ? " 💥" : ""}`, COMBAT_POPUP_COLORS.dmg);
      triggerEnemyHitFlash(target);
      playHitConfirmSfx(res.isCrit, res.d20 === 20);
      if (res.isCrit) {
        triggerArmorSetOnCritHooks(hero, target, res.d20, res.dmg);
      }
      const bAtkProf = getHeroSetProfile(hero);
      if (target.hp > 0 && bAtkProf.onHitFreezeChance > 0 && Math.random() < bAtkProf.onHitFreezeChance) {
        applyStatus(target, "sts_freeze", 1 + (bAtkProf.freezeExtraRounds || 0), hero.atk, hero);
      }
      if (target.hp > 0 && bAtkProf.turn1Windwalker && state.round <= 2) {
        const wwDmg = Math.max(1, Math.round(res.dmg * 0.50));
        target.hp = Math.max(0, target.hp - absorbWithShield(target, wwDmg, false));
        spawnPopup(targetSlotEl, `-${wwDmg} GALE! 💨`, COMBAT_POPUP_COLORS.dot, 1);
        logCombat(`💨 Windwalker Opener strikes a second time for -${wwDmg} HP!`);
      }
    } else {
      spawnPopup(targetSlotEl, "MISS!", COMBAT_POPUP_COLORS.miss);
    }

    const atkVerb = isAccurate ? "accurately strikes" : "attacks";
    const deltaTxt = res.dmg > 0
      ? `for -${hpLost} HP!${shieldLost > 0 ? ` (-${shieldLost} Shield)` : ""}`
      : `(EVADED)`;
    const line = `${hero.name} ${atkVerb} ${target.name} ${deltaTxt} (d20:${res.d20}, +${lbGain} LB)${res.label ? ` [${res.label}]` : ""}${res.primerTriggered ? ` ⚡ ${res.primerTriggered}` : ""}${target.hp <= 0 ? ` 💀 ${target.name} is defeated!` : ` (${target.hp}/${target.maxHp} HP)`}`.trim();
    logCombat(line);
    showActionCallout(res.dmg > 0 ? `${hero.name} hits ${target.name} for -${hpLost || res.dmg} HP!` : `${target.name} evades ${hero.name}!`);

    // Neon Protocol (T13-S) Basic Attack Passives
    const neonAmp = 1 + Number(getHeroSetProfile(hero).masteredWeaponAmpPct || 0);
    if (!isAccurate && hasNeonWeapon(hero, "WPN_GEN_T13S") && res.dmg > 0) {
      const ricDmg = Math.max(1, Math.round(res.dmg * 0.60 * neonAmp));
      state.enemies.forEach(other => {
        if (other !== target && other.hp > 0) {
          const obHp = other.hp;
          other.hp = Math.max(0, obHp - absorbWithShield(other, ricDmg, false));
          const oLost = Math.max(0, obHp - other.hp);
          const oEl = document.querySelector(`.enemy-slot[data-uid="${other.uid}"]`);
          spawnPopup(oEl, `-${oLost || ricDmg} HP!`, COMBAT_POPUP_COLORS.dmg, 1);
        }
      });
      logCombat(`🏹 Protocol: Ricochet bounces -${ricDmg} HP to all remaining foes!`);
    }
    if (!isAccurate && hasNeonWeapon(hero, "WPN_BEEFSTEW_T13S") && res.dmg > 0 && target.hp > 0) {
      if (Math.random() < Math.min(0.85, 0.50 * neonAmp)) {
        applyStatus(target, "sts_stun", 1, hero.atk, hero);
        applyStatus(target, "sts_void_hex", 2, hero.atk, hero);
        logCombat(`🔨 EMP Ground-Lock stuns ${target.name} & shreds DEF/M.RES (2t)!`);
      }
    }
    if (!isAccurate && hasNeonWeapon(hero, "WPN_LAMBCHOP_T13S") && res.dmg > 0) {
      const livingAllies = (getSave().party || []).filter(a => (a.hp || 0) > 0);
      if (livingAllies.length > 0) {
        const share = Math.max(1, Math.ceil((res.dmg * 0.10 * neonAmp) / livingAllies.length));
        livingAllies.forEach(a => {
          a.hp = Math.min(a.maxHp, a.hp + share);
          spawnPopup(document.querySelector(`.hero-slot[data-hero-id="${a.id}"]`), `+${share} HP!`, COMBAT_POPUP_COLORS.heal, 1);
        });
        logCombat(`🌙 System Restore siphons +${share} HP to each living ally!`);
      }
    }

    // Mythic Relic rel_33 (Halo of the Fallen Sun): Basic & Accurate Attacks strike twice (+50% Solar splash & +10 LB)
    if (target.hp > 0 && (getHeroRelicHookSum(hero, "mythic_fallen_sun") > 0 || String(hero.weaponId || "").toUpperCase() === "WPN_MAL_T14")) {
      const bonusDmg = Math.max(1, Math.round((res.dmg || Math.round(hero.atk * 0.5)) * 0.50));
      const bBefore = target.hp;
      target.hp = Math.max(0, bBefore - absorbWithShield(target, bonusDmg, false));
      const bLost = Math.max(0, bBefore - target.hp);
      addLimitGauge(hero, 10);
      setTimeout(() => {
        spawnPopup(targetSlotEl, `-${bLost || bonusDmg} SOLAR!`, COMBAT_POPUP_COLORS.dot, 1);
        logCombat(`🔥 Halo of the Fallen Sun triggers a Solar Twin-Strike on ${target.name} for -${bLost || bonusDmg} HP! (+10 LB)`);
        renderCombatScene();
      }, 180);
    }

    setTimeout(() => nextActor(hero), delayMs(650));
  }

  const SPELL_MP_COST_MULT = 1.65;

  function normalizeSpell(s, casterHero = null) {
    const sd = getSave();
    const mods = (sd && sd.pendingModifiers) || {};
    let cost = Number(s.mp_cost ?? 0);
    if (cost > 0) {
      cost = Math.max(2, Math.ceil(cost * SPELL_MP_COST_MULT));
    }
    if (cost > 0 && mods.mpCostEncounters > 0) {
      cost = Math.max(1, Math.round(cost * (1 + Number(mods.mpCostModPct || 0) / 100)));
    }
    if (cost > 0 && casterHero) {
      const gemMpRed = Math.min(75, Number(getHeroGemProfile(casterHero).mp_cost_red_pct || 0));
      if (gemMpRed > 0) cost = Math.max(1, Math.round(cost * (1 - gemMpRed / 100)));
    }
    if (cost > 0 && casterHero && getHeroRelicHookSum(casterHero, "mythic_chronometer") > 0) {
      cost = Math.max(1, Math.floor(cost * 0.5));
    }
    if (casterHero && hasNeonWeapon(casterHero, "WPN_LAMBCHOP_T13S")) {
      cost = 0;
    }
    if (casterHero) {
      const cProf = getHeroSetProfile(casterHero);
      if ((cProf.freeFirstSkill && !casterHero._freeFirstSkillUsed) || casterHero._freeDoubleCastNext) {
        cost = 0;
      }
    }
    return {
      id: s.ability_id || s.spell_id || "SPL_CUSTOM",
      actionType: s.action_type || "Spell",
      name: s.ability_name || s.spell_name || "Elemental Strike",
      element: s.element || "Fire",
      mpCost: cost,
      targetType: String(s.target_type || "Single_Enemy"),
      hitCount: Math.max(1, Number(s.hit_count || 1)),
      scalingStat: String(s.scaling_stat || "INT").toUpperCase(),
      mult: Number(s.skill_mult ?? s.base_power_mult ?? 1.4),
      accBonus: Number(s.accuracy_bonus || 0),
      synergyRole: s.synergy_role || "None",
      statusId: (s.status_id && s.status_id !== "none") ? s.status_id : null,
      statusChance: Number(s.status_chance ?? 0.8),
      statusDuration: Number(s.status_duration || 2),
      stanceAnim: String(s.stance_anim || "cast").trim().toLowerCase() === "attack" ? "attack" : "cast",
      summary: [s.effect_summary || s.description || "", (s.bonus_effect && s.bonus_effect !== "None" && s.bonus_effect !== "nan") ? s.bonus_effect : ""].filter(Boolean).join(" — ")
    };
  }

  function applyAllyHealOrBuff(hero, sp, chosenAlly = null) {
    const sd = getSave();
    const mods = (sd && sd.pendingModifiers) || {};
    const baseHealMod = mods.healRecvEncounters > 0 ? (1 + Number(mods.healRecvModPct || 0) / 100) : 1.0;
    const overhealToShieldPct = getHeroRelicHookSum(hero, "overheal_to_shield_pct") + (String(hero.weaponId || "").toUpperCase() === "WPN_LAMBCHOP_T14" ? 1.0 : 0);
    const wisMult = mods.magicEncounters > 0 ? (1 + Number(mods.magicPowerPct || 0)) : 1.0;
    const offStat = sp.scalingStat === "ATK"
      ? Number(hero.atk || 18)
      : (sp.scalingStat === "WIS" ? Math.round(Number(hero.wis || 14) * wisMult) : Number(hero.matk || 18));

    const tType = sp.targetType.toUpperCase();
    const targets = tType === "SELF"
      ? [hero]
      : (tType === "SINGLE_ALLY" ? [chosenAlly || ensureValidAllyTarget(sp.id === "spl_lmb_drk_04")] : (sd.party || []));

    const healPopQueue = [];
    const healedDetails = [];
    const buffedDetails = [];

    targets.filter(Boolean).forEach(ally => {
      const allyRelicHealBonus = getHeroRelicHookSum(ally, "healing_received_pct") + Number(getHeroSummonTraitFlags(ally).healingRecvPct || 0);
      const healMod = Math.max(0.2, baseHealMod + allyRelicHealBonus);
      const healAmt = sp.mult > 0 ? Math.max(10, Math.round(offStat * sp.mult * healMod)) : 0;
      const beforeHp = Math.max(0, Number(ally.hp || 0));
      if (sp.id === "spl_lmb_drk_04" && ally.hp <= 0) {
        ally.hp = Math.max(1, Math.round(ally.maxHp * 0.35));
        ally.stance = "idle";
        if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("REVIVE");
      }
      if (ally.hp > 0) {
        if (healAmt > 0 || sp.id === "spl_lmb_drk_04") {
          const excess = Math.max(0, (ally.hp + healAmt) - ally.maxHp);
          if (healAmt > 0) ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
          if (excess > 0 && overhealToShieldPct > 0) {
            ally.shieldHp = (ally.shieldHp || 0) + Math.round(excess * overhealToShieldPct);
          }
          const actualHealed = Math.max(0, ally.hp - beforeHp);
          const shownHeal = actualHealed > 0 ? actualHealed : healAmt;
          if (shownHeal > 0) {
            healPopQueue.push({ id: ally.id, val: shownHeal });
            healedDetails.push(`${ally.name}: +${shownHeal} HP! (${ally.hp}/${ally.maxHp} HP)`);
          }
        }
        if (sp.id === "spl_lmb_drk_03" && Array.isArray(ally.statuses)) {
          ally.statuses = ally.statuses.filter(st => POSITIVE_STATUS_IDS.includes(st.id));
        }
        if (sp.statusId) {
          applyStatus(ally, sp.statusId, sp.statusDuration, hero.atk);
          buffedDetails.push(`${ally.name} [${sp.statusId.replace(/^sts_/, "")} ${sp.statusDuration}t]`);
        }
        if (sp.id === "spl_gen_wnd_02") {
          applyStatus(ally, "sts_haste", 2, hero.atk);
          buffedDetails.push(`${ally.name} [haste 2t]`);
        }
        if (sp.id === "spl_bef_ear_04") {
          ally.shieldHp = Math.max(ally.shieldHp || 0, Math.round((ally.maxHp || 100) * 0.30));
          if (ally === hero) {
            applyStatus(hero, "sts_taunt", 2, hero.atk);
            buffedDetails.push(`${hero.name} [taunt 2t]`);
          }
        }
      }
    });

    const supLbGain = Math.round(15 * (1 + getHeroRelicHookSum(hero, "support_limit_charge_pct")));
    const targetDesc = tType === "SINGLE_ALLY" && targets[0] ? ` on ${targets[0].name}` : "";
    const parts = [`${hero.name} casts ${sp.name}${targetDesc} (-${sp.mpCost} MP, +${supLbGain} LB)`];
    if (healedDetails.length) parts.push(`Healed ${healedDetails.join(", ")}`);
    if (buffedDetails.length) parts.push(`Buffed: ${buffedDetails.join(", ")}`);
    const msg = parts.join(" • ");
    logCombat(msg);
    showActionCallout(`${hero.name} casts ${sp.name}${targetDesc}`);
    if (state.type === "MIMIC" && String(hero.id || "").toLowerCase() === "lambchop" && !state._mimicTruceShown) {
      state._mimicTruceShown = true;
      logCombat('🎁 The Gilded Mimic pauses, deeply confused. "Friend...?"');
      if (typeof window.showToast === "function") window.showToast('🎁 The Gilded Mimic looks deeply confused. "Friend...?"');
    }
    renderCombatScene();
    if (healPopQueue.length > 0 && typeof playSpellCastSfx === "function") {
      playSpellCastSfx("heal");
    }
    healPopQueue.forEach(p => {
      const hEl = document.querySelector(`.hero-slot[data-hero-id="${p.id}"]`);
      spawnTargetVfx(hEl, "spell", "heal");
      spawnPopup(hEl, `+${p.val} HP!`, COMBAT_POPUP_COLORS.heal);
    });
    addLimitGauge(hero, supLbGain);

    const finishSpellTurn = () => {
      if (state.active && (hero.hp || 0) > 0 && !hero._chronoBonusTurnUsedThisRound && getHeroRelicHookSum(hero, "mythic_chronometer") > 0 && !state.enemies.every(e => e.hp <= 0)) {
        hero._chronoBonusTurnUsedThisRound = true;
        const cMsg = `⚡ Singularity Chronometer bends time — instant bonus turn for ${hero.name}!`;
        logCombat(cMsg);
        showActionCallout(cMsg);
        advanceTurn();
        return;
      }
      nextActor(hero);
    };
    setTimeout(finishSpellTurn, delayMs(700));
  }

  function heroCastSpell(hero, rawSpell, explicitAlly = null) {
    const sp = normalizeSpell(rawSpell, hero);
    if ((hero.mp || 0) < sp.mpCost) {
      window.showToast("Not enough MP!");
      return;
    }

    const tType = sp.targetType.toUpperCase();
    if (tType === "SINGLE_ALLY" && !explicitAlly) {
      const sd = getSave();
      const party = (sd && sd.party) || [];
      const anyNeedsTarget = sp.id === "spl_lmb_drk_04" ? party.some(a => (a.hp || 0) <= 0) : party.filter(a => (a.hp || 0) > 0).length > 1;
      if (anyNeedsTarget) {
        state.menuMode = "ALLY_TARGET";
        state.pendingAllyAction = { kind: "SPELL", spell: sp };
        renderCombatScene();
        showAllyTargetPicker(hero, {
          title: `Select Ally for ${sp.name}`,
          allowKo: sp.id === "spl_lmb_drk_04",
          onSelect: (ally) => {
            hero.mp -= sp.mpCost;
            closeAllMenus();
            setHeroStance(hero, sp.stanceAnim, 680);
            applyAllyHealOrBuff(hero, sp, ally);
          },
          onBack: () => {
            state.menuMode = "SPELLS";
            state.pendingAllyAction = null;
            renderCombatScene();
            showSpellsSubMenu(hero);
          }
        });
        return;
      }
    }

    hero.mp -= sp.mpCost;
    const castProf = getHeroSetProfile(hero);
    if (castProf.freeFirstSkill && !hero._freeFirstSkillUsed) {
      hero._freeFirstSkillUsed = true;
    }
    const forceEchoDoubleCast = Boolean(hero._freeDoubleCastNext);
    if (hero._freeDoubleCastNext) hero._freeDoubleCastNext = false;
    if (castProf.holySkillSolarWardPct > 0 && String(sp.element || "").toLowerCase() === "holy") {
      const wGain = Math.max(1, Math.round((hero.maxHp || 135) * castProf.holySkillSolarWardPct));
      hero.shieldHp = Math.max(hero.shieldHp || 0, wGain);
      logCombat(`☀️ Celestial Phoenix grants ${hero.name} a +${wGain} Solar Ward!`);
    }
    if (castProf.spellHealLowestAllyPct > 0) {
      const lowA = ((getSave() && getSave().party) || [])[findLowestHpAliveAllyIndex()];
      if (lowA && (lowA.hp || 0) > 0) {
        lowA.hp = Math.min(lowA.maxHp, lowA.hp + Math.max(1, Math.round(lowA.maxHp * castProf.spellHealLowestAllyPct)));
      }
    }
    if ((castProf.waterSkillCleanseBurn && ["water", "ice"].includes(String(sp.element || "").toLowerCase())) || castProf.everySkillCleanseBurn) {
      let cleansedTotal = 0;
      ((getSave() && getSave().party) || []).forEach(ally => {
        if ((ally.hp || 0) > 0 && Array.isArray(ally.statuses)) {
          const bIdx = ally.statuses.findIndex(st => ["sts_burn", "sts_irradiate", "sts_poison", "sts_bleed"].includes(st.id));
          if (bIdx >= 0) {
            ally.statuses.splice(bIdx, 1);
            cleansedTotal++;
            if (castProf.cleanseInvertToEnemy) applyStatus(ally, "sts_null_ward", 1, hero.atk, hero);
          }
        }
      });
      if (cleansedTotal > 0) {
        if (castProf.cleansePartyHealPct > 0) {
          ((getSave() && getSave().party) || []).forEach(ally => {
            if ((ally.hp || 0) > 0) {
              ally.hp = Math.min(ally.maxHp, ally.hp + Math.max(1, Math.round(ally.maxHp * castProf.cleansePartyHealPct)));
              addLimitGauge(ally, 6);
            }
          });
        }
        if (castProf.cleanseInvertToEnemy) {
          const invTgt = ensureValidTarget();
          if (invTgt && invTgt.hp > 0) {
            applyStatus(invTgt, "sts_irradiate", 3, Math.round((hero.matk || 25) * 1.35), hero);
            applyStatus(invTgt, "sts_void_hex", 3, Math.round((hero.matk || 25) * 1.35), hero);
            logCombat(`🌌 Astral Starless Inversion hurls cleansed DoTs onto ${invTgt.name}!`);
          }
        }
      }
    }
    closeAllMenus();
    hero.stance = sp.stanceAnim || "cast";
    renderCombatScene();
    triggerHeroFlash(hero);
    playSpellCastSfx(sp.element);
    setHeroStance(hero, sp.stanceAnim || "cast", 780);

    const sd = getSave();
    const mods = (sd && sd.pendingModifiers) || {};
    const wisMult = mods.magicEncounters > 0 ? (1 + Number(mods.magicPowerPct || 0)) : 1.0;
    const isMagical = sp.scalingStat === "INT" || sp.scalingStat === "WIS";
    const offStat = sp.scalingStat === "ATK"
      ? Number(hero.atk || 18)
      : (sp.scalingStat === "WIS" ? Math.round(Number(hero.wis || 14) * wisMult) : Number(hero.matk || 18));

    let totalLbGain = 15;

    if (tType.includes("ALLY") || tType.includes("ALLIES") || tType === "SELF") {
      applyAllyHealOrBuff(hero, sp, explicitAlly);
      return;
    }

    const postRenderPopups = [];
    if (tType.includes("ALL_ENEMIES")) {
      const hitDetails = [];
      state.enemies.forEach(enm => {
        if (enm.hp > 0) {
          const hpBefore = enm.hp;
          let totalDmg = 0;
          let anyPrimer = false;
          const mhBonus = getHeroRelicHookSum(hero, "multihit_bonus_pct");
          for (let h = 0; h < sp.hitCount; h++) {
            const res = calculateDamage({
              mult: sp.mult * (h > 0 && mhBonus > 0 ? (1 + mhBonus) : 1) * (sp.id === "spl_mal_fire_03" && hasStatus(enm, "sts_burn") ? 1.20 : 1.0),
              atkStat: offStat,
              defStat: isMagical ? Number(enm.mres || 8) : Number(enm.def || 8),
              atkElem: sp.element,
              defElem: enm.element,
              attackerUnit: hero,
              targetUnit: enm,
              isMagical,
              isSkill: true,
              synergyRole: sp.synergyRole,
              accBonus: sp.accBonus,
              attackerAcc: Number(hero.acc || 2)
            });
            totalDmg += res.dmg;
            if (res.d20 === 20) totalLbGain += 20;
            if (res.primerTriggered) { totalLbGain += Number(res.primerLbBonus || 5); anyPrimer = true; }
            applyDamageToEnemy(enm, res, hero.atk, hero, sp.element);
          }
          if (totalDmg > 0 && sp.statusId && Math.random() < sp.statusChance) {
            applyStatus(enm, sp.statusId, sp.statusDuration, hero.atk, hero);
          }
          const lost = Math.max(0, hpBefore - enm.hp);
          postRenderPopups.push({
            sel: `.enemy-slot[data-uid="${enm.uid}"]`,
            txt: totalDmg > 0 ? `-${lost || totalDmg} HP!${anyPrimer ? " 💥" : ""}` : "MISS!",
            col: totalDmg > 0 ? COMBAT_POPUP_COLORS.dmg : COMBAT_POPUP_COLORS.miss
          });
          hitDetails.push(totalDmg > 0
            ? `${enm.name}: -${lost || totalDmg} HP! (${enm.hp}/${enm.maxHp} HP${enm.hp <= 0 ? " 💀 KO" : ""})`
            : `${enm.name}: EVADED`);
        }
      });
      const msg = `${hero.name} casts ${sp.name} on all foes (-${sp.mpCost} MP, +${totalLbGain} LB) -> ${hitDetails.join(", ")}`;
      logCombat(msg);
      showActionCallout(`${hero.name} casts ${sp.name}!`);
      renderCombatScene();
      postRenderPopups.forEach(p => spawnPopup(document.querySelector(p.sel), p.txt, p.col));
      if (sp.id === "spl_lmb_vod_03") {
        (sd.party || []).forEach(a => { if (a !== hero) addLimitGauge(a, 10); });
        totalLbGain += 10;
      }
      addLimitGauge(hero, totalLbGain);
    } else {
      const target = ensureValidTarget();
      if (target) {
        const hpBefore = target.hp;
        const shBefore = target.shieldHp || 0;
        let totalDmg = 0;
        let lastLabel = "";
        let lastPrimer = "";
        const mhBonusSt = getHeroRelicHookSum(hero, "multihit_bonus_pct");
        for (let h = 0; h < sp.hitCount; h++) {
          if (target.hp <= 0) break;
          const res = calculateDamage({
            mult: sp.mult * (h > 0 && mhBonusSt > 0 ? (1 + mhBonusSt) : 1),
            atkStat: offStat,
            defStat: isMagical
              ? Number(target.mres || 8) * (sp.id === "spl_mal_rad_01" ? 0.70 : (sp.id === "spl_lmb_vod_04" ? 0.75 : 1.0))
              : Number(target.def || 8),
            atkElem: sp.element,
            defElem: target.element,
            attackerUnit: hero,
            targetUnit: target,
            isMagical,
            isSkill: true,
            synergyRole: sp.synergyRole,
            accBonus: sp.accBonus,
            attackerAcc: Number(hero.acc || 2)
          });
          totalDmg += res.dmg;
          if (res.label) lastLabel = res.label;
          if (res.primerTriggered) lastPrimer = res.primerTriggered;
          if (res.d20 === 20) totalLbGain += 20;
          if (res.primerTriggered) totalLbGain += Number(res.primerLbBonus || 5);
          applyDamageToEnemy(target, res, hero.atk, hero, sp.element);
        }
        if (totalDmg > 0 && sp.statusId && Math.random() < sp.statusChance) {
          applyStatus(target, sp.statusId, sp.statusDuration, hero.atk, hero);
        }
        let siphonNote = "";
        if (sp.id === "spl_lmb_vod_01" && totalDmg > 0) {
          const lowest = (sd.party || [])[findLowestHpAliveAllyIndex()];
          if (lowest && lowest.hp > 0) {
            const bHp = lowest.hp;
            const siphonAmt = Math.round(totalDmg * 0.5);
            lowest.hp = Math.min(lowest.maxHp, bHp + siphonAmt);
            const healedSiphon = Math.max(0, lowest.hp - bHp) || siphonAmt;
            postRenderPopups.push({ sel: `.hero-slot[data-hero-id="${lowest.id}"]`, txt: `+${healedSiphon} HP!`, col: COMBAT_POPUP_COLORS.heal });
            siphonNote = ` • Siphoned +${healedSiphon} HP! to ${lowest.name} (${lowest.hp}/${lowest.maxHp} HP)`;
          }
        }
        if (sp.id === "spl_lmb_vod_02" && totalDmg > 0) {
          hero.mp = Math.min(hero.maxMp, (hero.mp || 0) + 12);
        }
        const hpLost = Math.max(0, hpBefore - target.hp);
        const shLost = Math.max(0, shBefore - (target.shieldHp || 0));
        postRenderPopups.push({
          sel: `.enemy-slot[data-uid="${target.uid}"]`,
          txt: totalDmg > 0 ? `-${hpLost || totalDmg} HP!${lastPrimer ? " 💥" : ""}` : "MISS!",
          col: totalDmg > 0 ? COMBAT_POPUP_COLORS.dmg : COMBAT_POPUP_COLORS.miss
        });
        const statusNote = totalDmg > 0 && sp.statusId ? ` +${sp.statusId.replace(/^sts_/, "")} (${sp.statusDuration}t)` : "";
        const koNote = target.hp <= 0 ? ` 💀 ${target.name} is defeated!` : ` (${target.hp}/${target.maxHp} HP)`;
        const deltaPart = totalDmg > 0 ? `for -${hpLost || totalDmg} HP!${shLost > 0 ? ` (-${shLost} Shield)` : ""}` : "(EVADED)";
        const msg = `${hero.name} casts ${sp.name} on ${target.name} ${deltaPart} (-${sp.mpCost} MP, +${totalLbGain} LB)${statusNote}${lastLabel ? ` [${lastLabel}]` : ""}${lastPrimer ? ` ⚡ ${lastPrimer}` : ""}${koNote}${siphonNote}`;
        logCombat(msg);
        showActionCallout(`${hero.name} casts ${sp.name} (${totalDmg > 0 ? `-${hpLost || totalDmg} HP!` : "MISS!"})`);
        renderCombatScene();
        postRenderPopups.forEach(p => spawnPopup(document.querySelector(p.sel), p.txt, p.col));
        addLimitGauge(hero, totalLbGain);
      } else {
        renderCombatScene();
      }
    }

    if ((forceEchoDoubleCast || (castProf.doubleCastChance > 0 && Math.random() < castProf.doubleCastChance)) && !state.enemies.every(e => e.hp <= 0)) {
      const echoTgt = ensureValidTarget();
      if (echoTgt && echoTgt.hp > 0) {
        const echoRes = calculateDamage({
          mult: sp.mult * 0.50,
          atkStat: offStat,
          defStat: isMagical ? Number(echoTgt.mres || 8) : Number(echoTgt.def || 8),
          atkElem: sp.element,
          defElem: echoTgt.element,
          attackerUnit: hero,
          targetUnit: echoTgt,
          isMagical,
          isSkill: true,
          synergyRole: sp.synergyRole,
          accBonus: sp.accBonus,
          attackerAcc: Number(hero.acc || 2)
        });
        applyDamageToEnemy(echoTgt, echoRes, hero.atk, hero, sp.element);
        logCombat(`🌀 Echo Double-Cast! ${hero.name} repeats ${sp.name} at 50% power for -${echoRes.dmg} HP!`);
        if (castProf.doubleCastPartyLb > 0) {
          (sd.party || []).forEach(a => { if ((a.hp || 0) > 0) addLimitGauge(a, castProf.doubleCastPartyLb); });
        }
        renderCombatScene();
      }
    }

    if (hasNeonWeapon(hero, "WPN_LAMBCHOP_T13S")) {
      const livingParty = (sd.party || []).filter(a => (a.hp || 0) > 0);
      const spellTotalDealt = state.enemies.reduce((s, e) => s + Number((e._lastHitDelta && e._lastHitDelta.rawDmg) || 0), 0);
      state.enemies.forEach(e => { if (e._lastHitDelta) e._lastHitDelta.rawDmg = 0; });
      if (spellTotalDealt > 0 && livingParty.length > 0) {
        const mpShare = Math.max(1, Math.ceil((spellTotalDealt * 0.10) / livingParty.length));
        livingParty.forEach(a => { a.mp = Math.min(a.maxMp, (a.mp || 0) + mpShare); });
        logCombat(`🌙 Neon Protocol Scythe siphons +${mpShare} MP to each living ally!`);
      }
    }

    const finishSpellTurn = () => {
      if (state.active && (hero.hp || 0) > 0 && !hero._chronoBonusTurnUsedThisRound && getHeroRelicHookSum(hero, "mythic_chronometer") > 0 && !state.enemies.every(e => e.hp <= 0)) {
        hero._chronoBonusTurnUsedThisRound = true;
        const cMsg = `⚡ Singularity Chronometer bends time — instant bonus turn for ${hero.name}!`;
        logCombat(cMsg);
        showActionCallout(cMsg);
        advanceTurn();
        return;
      }
      nextActor(hero);
    };
    setTimeout(finishSpellTurn, delayMs(700));
  }

  function getHeroLimitOptions(hero) {
    const shortMap = { mal: "MAL", gen: "GEN", beefstew: "BEF", lambchop: "LMB" };
    const code = shortMap[hero.id] || "MAL";
    const lbRows = getTables().combat_and_limit_breaks || [];
    const curLb = Number(hero.lb || 0);

    return [1, 2, 3].map(tier => {
      const ruleId = `LB_${code}_0${tier}`;
      const lbRow = lbRows.find(r => String(r.rule_id || "").toUpperCase() === ruleId);
      const reqGauge = tier * 100;
      const unlocked = curLb >= reqGauge;
      const name = (lbRow && lbRow.name) || (tier === 1 ? "Limit Break I" : (tier === 2 ? "Super Limit II" : "Hyper Limit III"));
      const desc = (lbRow && (lbRow.effect_details || lbRow.mechanics_and_formula)) || `Costs ${reqGauge} Limit Gauge (${tier === 1 ? "Single/Burst" : (tier === 2 ? "AoE/Guard" : "Hyper Overdrive")}).`;
      return { tier, ruleId, code, reqGauge, unlocked, name, desc };
    });
  }

  function heroLimitBreak(hero, chosenTier = null) {
    const lb = Number(hero.lb || 0);
    if (lb < 100) return;

    const tier = chosenTier || (lb >= 300 ? 3 : (lb >= 200 ? 2 : 1));
    const gaugeCost = tier * 100;
    if (lb < gaugeCost) return;

    closeAllMenus();
    const shortMap = { mal: "MAL", gen: "GEN", beefstew: "BEF", lambchop: "LMB" };
    const code = shortMap[hero.id] || "MAL";
    const ruleId = `LB_${code}_0${tier}`;
    const lbRows = getTables().combat_and_limit_breaks || [];
    const lbRow = lbRows.find(r => String(r.rule_id || "").toUpperCase() === ruleId);
    const lbName = lbRow ? lbRow.name : "ASTRAL OVERDRIVE";

    if (tier === 3) {
      state.usedHyperLimitThisBattle = true;
      if (!state.hyperLimitHeroesThisBattle) state.hyperLimitHeroesThisBattle = new Set();
      state.hyperLimitHeroesThisBattle.add(String(hero.id || "").toLowerCase().replace(/^hero_/, ""));
    }
    if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") {
      window.AchievementSystem.recordCombatEvent("LIMIT_BREAK", {
        tier,
        heroId: hero.id,
        fourHeroesHyperInSameBattle: Boolean(state.hyperLimitHeroesThisBattle && state.hyperLimitHeroesThisBattle.size >= 4)
      });
    }
    playLimitBreakCutin(hero, tier, lbName, () => {
      if (!state.active) return;
      const actualLbCost = getHeroRelicHookSum(hero, "mythic_fallen_sun") > 0 ? Math.round(gaugeCost * 0.5) : gaugeCost;
      hero.lb = Math.max(0, Number(hero.lb || lb) - actualLbCost);
      setHeroStance(hero, "attack", 820);
      renderCombatScene();
      triggerHeroFlash(hero);
      playHeroAttackSfx(hero.id);

      const multMap = {
        LB_MAL_01: 3.5, LB_MAL_02: 4.2, LB_MAL_03: 6.0,
        LB_GEN_01: 3.5, LB_GEN_02: 4.0, LB_GEN_03: 6.2,
        LB_BEF_01: 3.2, LB_BEF_02: 3.8, LB_BEF_03: 5.8,
        LB_LMB_01: 3.5, LB_LMB_02: 4.2, LB_LMB_03: 6.5
      };
      const mult = multMap[ruleId] || 3.5;
      const isSingle = ["LB_MAL_01", "LB_MAL_03", "LB_GEN_01", "LB_LMB_01", "LB_LMB_03"].includes(ruleId);
      const elem = tier === 3 && hero.sub_element && hero.sub_element !== "None"
        ? hero.sub_element
        : (tier === 2 ? hero.secondary_element : hero.primary_element);

      const targets = isSingle ? [ensureValidTarget()].filter(Boolean) : state.enemies.filter(e => e.hp > 0);
      const lbSummaries = [];
      const lbPopups = [];
      targets.forEach(enm => {
        const hpBefore = enm.hp;
        if (ruleId === "LB_LMB_03" && !enm.primer) enm.primer = "Dark";
        const res = calculateDamage({
          mult,
          atkStat: Math.max(Number(hero.atk || 20), Number(hero.matk || 20)),
          defStat: Number(enm.def || 8) * (ruleId === "LB_MAL_03" ? 0.5 : 1.0),
          atkElem: elem,
          defElem: enm.element,
          attackerUnit: hero,
          targetUnit: enm,
          isMagical: true,
          isSkill: true,
          synergyRole: "Detonate",
          accBonus: 25,
          attackerAcc: Number(hero.acc || 2)
        });
        applyDamageToEnemy(enm, res, hero.atk, hero, elem);
        const lost = Math.max(0, hpBefore - enm.hp);
        lbPopups.push({ uid: enm.uid, lost: lost || res.dmg });
        lbSummaries.push(`${enm.name}: -${lost || res.dmg} HP! (${enm.hp}/${enm.maxHp} HP${enm.hp <= 0 ? " 💀 KO" : ""})`);
        if (code === "MAL") applyStatus(enm, tier === 1 ? "sts_burn" : "sts_irradiate", 3, hero.atk);
        if (code === "GEN") {
          applyStatus(enm, "sts_freeze", 2, hero.atk);
          if (tier === 2 && Math.random() < 0.50) applyStatus(enm, "sts_stun", 1, hero.atk);
        }
        if (code === "LMB") {
          if (tier === 1 || tier === 3) applyStatus(enm, "sts_void_hex", 3, hero.atk);
          if (tier === 2) {
            applyStatus(enm, "sts_slow", 2, hero.atk);
            applyStatus(enm, "sts_void_hex", 2, hero.atk);
          }
        }
      });

      if (code === "GEN" && tier === 3) {
        const sdNow = getSave();
        if (sdNow && sdNow.pendingModifiers) sdNow.pendingModifiers.forcedNat20NextAttack = true;
      }
      if (code === "LMB" && tier === 2) {
        hero.mp = Math.min(hero.maxMp, (hero.mp || 0) + Math.max(1, Math.round((hero.maxMp || 50) * 0.15)));
      }
      if (code === "BEF") {
        const shieldFrac = (tier === 3 ? 0.50 : (tier === 2 ? 0.35 : 0.30)) * getPartyShieldBonusMult();
        if (tier >= 2) applyStatus(hero, "sts_taunt", 2, hero.atk);
        (getSave().party || []).forEach(ally => {
          if (ally.hp > 0) {
            if (tier === 3 && Array.isArray(ally.statuses)) {
              ally.statuses = ally.statuses.filter(st => ["sts_stone_guard", "sts_null_ward", "sts_empower", "sts_radiant_regen", "sts_haste", "sts_taunt"].includes(st.id));
            }
            applyStatus(ally, "sts_stone_guard", 3, hero.atk);
            ally.shieldHp = Math.max(ally.shieldHp || 0, Math.round((ally.maxHp || 100) * shieldFrac));
          }
        });
      }

      const lbProf = getHeroSetProfile(hero);
      let grantInstantBonusTurn = false;
      if (lbProf.lbBonusEffect === "GEN_T12") {
        grantInstantBonusTurn = true;
        targets.forEach(enm => { if (enm && enm.hp > 0) applyStatus(enm, "sts_void_hex", 3, hero.atk, hero); });
        addLimitGauge(hero, 25);
        logCombat(`🌪️ Primordial Tempest Loop! ${hero.name} shreds enemy defenses, refunds +25 LB, and seizes an instant bonus turn!`);
      } else if (lbProf.lbBonusEffect === "MAL_T12") {
        targets.forEach(enm => {
          if (enm && enm.hp > 0 && hasStatus(enm, "sts_irradiate")) {
            const detDmg = Math.max(25, Math.round((hero.atk || 30) * 2.5));
            enm.hp = Math.max(0, enm.hp - absorbWithShield(enm, detDmg, true));
            logCombat(`☢️ Primordial Core-Breaker detonates [Irradiate] on ${enm.name} for -${detDmg} HP!`);
          }
        });
        ((getSave() && getSave().party) || []).forEach(a => { if (a !== hero && (a.hp || 0) > 0) addLimitGauge(a, 25); });
      } else if (lbProf.lbBonusEffect === "BEE_T12") {
        ((getSave() && getSave().party) || []).forEach(a => {
          if ((a.hp || 0) > 0) {
            a.shieldHp = Math.max(a.shieldHp || 0, Math.round((a.maxHp || 150) * 0.35));
            if (a !== hero) addLimitGauge(a, 25);
          }
        });
        targets.forEach(enm => { if (enm && enm.hp > 0) applyStatus(enm, "sts_stun", 1, hero.atk, hero); });
        logCombat(`🪨 Primordial Core-Stone Tremor shields the party (35% Max HP) and feeds +25 LB to all allies!`);
      } else if (lbProf.lbBonusEffect === "LAM_T12") {
        hero._freeDoubleCastNext = true;
        targets.forEach(enm => {
          if (enm && enm.hp > 0 && Array.isArray(enm.statuses)) {
            enm.statuses.forEach(st => { if (!POSITIVE_STATUS_IDS.includes(st.id)) st.turns += 2; });
          }
        });
        ((getSave() && getSave().party) || []).forEach(a => { if (a !== hero && (a.hp || 0) > 0) addLimitGauge(a, 25); });
        logCombat(`🌌 Primordial Void-Singularity extends boss debuffs (+2t), primes a 0-MP Double-Cast, and grants allies +25 LB!`);
      }

      const msg = `⚡ ${hero.name} unleashes ${lbName} (Tier ${tier}, -${gaugeCost} LB, ${mult}x ${elem}) -> ${lbSummaries.join(", ") || "No targets"}`;
      logCombat(msg);
      showActionCallout(`⚡ ${hero.name}: ${lbName}!`);
      renderCombatScene();
      lbPopups.forEach(p => {
        const enmEl = document.querySelector(`.enemy-slot[data-uid="${p.uid}"]`);
        spawnTargetVfx(enmEl, "spell", elem);
        spawnPopup(enmEl, `-${p.lost} HP!`, COMBAT_POPUP_COLORS.dmg);
      });
      setTimeout(() => {
        if (grantInstantBonusTurn && state.active && (hero.hp || 0) > 0 && !state.enemies.every(e => e.hp <= 0)) {
          advanceTurn();
        } else {
          nextActor(hero);
        }
      }, delayMs(850));
    });
  }


  function getEffectiveSummonMpCost(hero, sumRow) {
    if (!sumRow) return 0;
    const sd = getSave();
    const mods = (sd && sd.pendingModifiers) || {};
    let cost = Math.max(0, Number(sumRow.mp_cost || 30));
    if (cost > 0 && mods.mpCostEncounters > 0) {
      cost = Math.max(1, Math.round(cost * (1 + Number(mods.mpCostModPct || 0) / 100)));
    }
    if (cost > 0 && hero) {
      const gemMpRed = Math.min(75, Number(getHeroGemProfile(hero).mp_cost_red_pct || 0));
      if (gemMpRed > 0) cost = Math.max(1, Math.round(cost * (1 - gemMpRed / 100)));
    }
    if (cost > 0 && hero && getHeroRelicHookSum(hero, "mythic_chronometer") > 0) {
      cost = Math.max(1, Math.floor(cost * 0.5));
    }
    if (hero && (hasNeonWeapon(hero, "WPN_LAMBCHOP_T13S") || getHeroRelicHookSum(hero, "orin_teacup_sovereign") > 0)) {
      cost = 0;
    }
    return cost;
  }

  function heroExecuteSummon(hero) {
    const sumRow = getHeroEquippedSummonRow(hero);
    if (!sumRow) {
      if (typeof window.showToast === "function") window.showToast("No Summon Stone attuned to this hero!");
      return;
    }
    if (hero._summonUsedThisBattle) {
      if (typeof window.showToast === "function") window.showToast(`${sumRow.summon_name} has already answered your call this battle!`);
      return;
    }
    const mpCost = getEffectiveSummonMpCost(hero, sumRow);
    if (Number(hero.mp || 0) < mpCost) {
      if (typeof window.showToast === "function") window.showToast(`Requires ${mpCost} MP to summon ${sumRow.summon_name}!`);
      return;
    }

    closeAllMenus();
    hero.mp = Math.max(0, Number(hero.mp || 0) - mpCost);
    hero._summonUsedThisBattle = true;
    const sumId = String(sumRow.summon_id || "").toUpperCase();
    const elem = sumRow.element || "Void";
    const callName = sumRow.call_name || "Astral Call";
    const totalMult = Number(sumRow.power_mult || 3.4);
    const hits = Math.max(1, Number(sumRow.hit_count || 1));
    const perHitMult = totalMult / hits;
    const primerElem = sumRow.primer_applied || elem;

    const runCallMechanics = () => {
      if (!state.active) return;
      setHeroStance(hero, "cast", 850);
      renderCombatScene();
      triggerHeroFlash(hero);
      playSpellCastSfx(elem);

      const sd = getSave();
      const party = (sd && sd.party) || [];
      const baseOff = Math.max(Number(hero.atk || 20), Number(hero.matk || 20), Number(hero.wis || 18))
        + (sumId === "SUM_04_TERRAMAW" ? Math.round(Number(hero.def || 20) * 0.65) : 0);

      let totalDealtAllFoes = 0;
      const foeSummaries = [];
      const popQueue = [];

      state.enemies.forEach(enm => {
        if (enm.hp <= 0) return;
        const hpBefore = enm.hp;
        let enmTotalDmg = 0;
        let detonated = false;

        // Nebula Wrath (SUM_10): auto-Detonates any active Primer at 1.50x power on hit 1!
        let nebulaBoost = 1.0;
        if (sumId === "SUM_10_NEBULA_WRATH" && enm.primer) {
          nebulaBoost = 1.50;
          detonated = true;
          enm.primer = null;
          state.primerDetonationsThisBattle = (state.primerDetonationsThisBattle || 0) + 1;
          if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") {
            window.AchievementSystem.recordCombatEvent("PRIMER_COMBO");
          }
        }

        for (let h = 0; h < hits; h++) {
          if (enm.hp <= 0) break;
          const res = calculateDamage({
            mult: perHitMult * (h === 0 ? nebulaBoost : 1.0),
            atkStat: baseOff,
            defStat: Math.min(Number(enm.def || 8), Number(enm.mres || 8)),
            atkElem: elem,
            defElem: enm.element,
            attackerUnit: hero,
            targetUnit: enm,
            isMagical: true,
            isSkill: true,
            synergyRole: "Detonate",
            accBonus: sumId === "SUM_06_KAELEN" ? 35 : 25,
            attackerAcc: Number(hero.acc || 4) + (sumId === "SUM_06_KAELEN" ? 15 : 0)
          });
          enmTotalDmg += res.dmg;
          if (res.primerTriggered) detonated = true;
          applyDamageToEnemy(enm, res, baseOff, hero, elem);
        }

        // Always leave the summon's signature Elemental Primer on surviving foes
        if (enm.hp > 0 && primerElem) {
          enm.primer = primerElem;
        }

        // Per-Summon enemy debuffs
        if (enm.hp > 0) {
          if (sumId === "SUM_01_VULCAN") applyStatus(enm, "sts_burn", 3, baseOff, hero);
          else if (sumId === "SUM_03_SKADI") {
            applyStatus(enm, "sts_freeze", 2, baseOff, hero);
            applyStatus(enm, "sts_slow", 2, baseOff, hero);
          } else if (sumId === "SUM_06_KAELEN") {
            if (Math.random() < 0.50) applyStatus(enm, "sts_stun", 1, baseOff, hero);
          } else if (sumId === "SUM_08_BIGBEARD") {
            applyStatus(enm, "sts_irradiate", 3, baseOff, hero);
            applyStatus(enm, "sts_void_hex", 2, baseOff, hero);
          } else if (sumId === "SUM_09_NOCTURNE") {
            applyStatus(enm, "sts_blind", 2, baseOff, hero);
            applyStatus(enm, "sts_void_hex", 2, baseOff, hero);
          }
        }

        const lost = Math.max(0, hpBefore - enm.hp);
        totalDealtAllFoes += (lost || enmTotalDmg);
        popQueue.push({ uid: enm.uid, lost: lost || enmTotalDmg, det: detonated });
        foeSummaries.push(`${enm.name}: -${lost || enmTotalDmg} HP!${enm.hp <= 0 ? " 💀 KO" : ` (${enm.hp}/${enm.maxHp})`}`);
      });

      // Per-Summon Party Boons!
      const boonNotes = [];
      if (sumId === "SUM_01_VULCAN") {
        party.forEach(a => { if ((a.hp || 0) > 0) applyStatus(a, "sts_empower", 2, baseOff, hero); });
        boonNotes.push("Party +ATK/INT [Empower 2t]");
      } else if (sumId === "SUM_02_PELAGIA") {
        party.forEach(a => {
          if ((a.hp || 0) <= 0) return;
          if (Array.isArray(a.statuses)) {
            let removed = 0;
            for (let i = a.statuses.length - 1; i >= 0 && removed < 2; i--) {
              if (!POSITIVE_STATUS_IDS.includes(a.statuses[i].id)) {
                a.statuses.splice(i, 1);
                removed++;
              }
            }
          }
          const hAmt = Math.max(1, Math.round((a.maxHp || 100) * 0.25));
          a.hp = Math.min(a.maxHp, a.hp + hAmt);
          spawnPopup(document.querySelector(`.hero-slot[data-hero-id="${a.id}"]`), `+${hAmt} HP!`, COMBAT_POPUP_COLORS.heal, 1);
        });
        boonNotes.push("Cleansed 2 debuffs & healed party +25% HP");
      } else if (sumId === "SUM_04_TERRAMAW") {
        const shMult = getPartyShieldBonusMult();
        party.forEach(a => {
          if ((a.hp || 0) > 0) {
            applyStatus(a, "sts_stone_guard", 2, baseOff, hero);
            a.shieldHp = Math.max(a.shieldHp || 0, Math.round((a.maxHp || 120) * 0.30 * shMult));
          }
        });
        boonNotes.push("Party +30% Stone Guard Barrier");
      } else if (sumId === "SUM_05_ZEPHYRA") {
        party.forEach(a => { if ((a.hp || 0) > 0) applyStatus(a, "sts_haste", 2, baseOff, hero); });
        boonNotes.push("Party +25% SPD [Haste 2t]");
      } else if (sumId === "SUM_06_KAELEN") {
        addLimitGauge(hero, 25);
        boonNotes.push(`${hero.name} +25 LB`);
      } else if (sumId === "SUM_07_AURELIA") {
        let revivedCnt = 0;
        party.forEach(a => {
          if ((a.hp || 0) <= 0) {
            a.hp = Math.max(1, Math.round((a.maxHp || 100) * 0.35));
            a.stance = "idle";
            revivedCnt++;
          } else {
            const hAmt = Math.max(1, Math.round((a.maxHp || 100) * 0.20));
            a.hp = Math.min(a.maxHp, a.hp + hAmt);
          }
          applyStatus(a, "sts_null_ward", 2, baseOff, hero);
        });
        if (revivedCnt > 0 && window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") {
          window.AchievementSystem.recordCombatEvent("REVIVE");
        }
        boonNotes.push(revivedCnt > 0 ? `Revived ${revivedCnt} KO'd ally & granted [Null Ward]` : "Healed party +20% HP & granted [Null Ward]");
      } else if (sumId === "SUM_09_NOCTURNE") {
        party.forEach(a => {
          if ((a.hp || 0) > 0) {
            a.hp = Math.min(a.maxHp, a.hp + Math.max(1, Math.round((a.maxHp || 100) * 0.15)));
            a.mp = Math.min(a.maxMp, (a.mp || 0) + Math.max(1, Math.round((a.maxMp || 50) * 0.15)));
          }
        });
        boonNotes.push("Siphoned +15% HP & +15% MP to party");
      }

      addLimitGauge(hero, 20);
      renderCombatScene();
      popQueue.forEach(p => {
        const enmEl = document.querySelector(`.enemy-slot[data-uid="${p.uid}"]`);
        spawnTargetVfx(enmEl, "spell", elem);
        spawnPopup(enmEl, `-${p.lost} HP!${p.det ? " 💥" : ""}`, COMBAT_POPUP_COLORS.dmg);
      });

      const boonTxt = boonNotes.length ? ` • ${boonNotes.join(" • ")}` : "";
      logCombat(`🌟 ${hero.name} summons ${sumRow.summon_name} — ${callName} (-${mpCost} MP, ${totalMult}x ${elem}) -> ${foeSummaries.join(", ")}${boonTxt}`);
      showActionCallout(`🌟 ${sumRow.summon_name}: ${callName}!`);
      setTimeout(() => nextActor(hero), delayMs(850));
    };

    if (window.SummonSystem && typeof window.SummonSystem.playSummonCutin === "function") {
      window.SummonSystem.playSummonCutin(sumRow, { onDone: runCallMechanics });
    } else {
      runCallMechanics();
    }
  }

  function heroDefend(hero) {
    if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("DEFEND");
    closeAllMenus();
    hero.defending = true;
    hero.mp = Math.min(hero.maxMp, (hero.mp || 0) + 4);
    setHeroStance(hero, "idle", 500);
    renderCombatScene();
    addLimitGauge(hero, 10);
    const msg = `🛡️ ${hero.name} defends (-50% incoming DMG, +10 LB!, +4 MP -> ${hero.mp}/${hero.maxMp} MP, ${hero.lb}/300 LB)!`;
    logCombat(msg);
    showActionCallout(`${hero.name} Defends!`);
    setTimeout(() => nextActor(hero), delayMs(550));
  }

  function heroFlee(hero) {
    if (state.type === "BOSS" || state.type === "SUPERBOSS") {
      window.showToast(state.type === "SUPERBOSS" ? "Cannot flee from an Other Realm Sovereign!" : "Cannot flee from a Realm Boss!");
      return;
    }
    closeAllMenus();
    state.active = false;
    state.phase = "IDLE";
    decrementPendingEncounterModifiers();
    if (window.CookingSystem && typeof window.CookingSystem.consumeFightBuff === "function") {
      if (window.OtherRealm && typeof window.OtherRealm.partyHasOrinTeacup === "function" && window.OtherRealm.partyHasOrinTeacup(getSave())) {
        logCombat("☕ Cup of Orin's Tea keeps your Hearth Meal warm for the next battle!");
      } else {
        window.CookingSystem.consumeFightBuff();
      }
    }
    if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("FLEE");
    const msg = `💨 ${hero.name} leads the party in a swift retreat!`;
    logCombat(msg);
    if (typeof window.showToast === "function") window.showToast(msg);
    if (typeof window.setScreen === "function") window.setScreen("BOARD");
    if (typeof state.onDefeat === "function") state.onDefeat();
  }

  const POSITIVE_STATUS_IDS = ["sts_stone_guard", "sts_null_ward", "sts_empower", "sts_radiant_regen", "sts_haste", "sts_taunt"];

  function hasNegativeAilment(unit) {
    return Array.isArray(unit && unit.statuses) && unit.statuses.some(st => !POSITIVE_STATUS_IDS.includes(st.id));
  }

  function validateConsumableTarget(itemId, targetAlly, sd) {
    const party = (sd && sd.party) || [];
    if (itemId === "itm_tact_03" && (state.type === "BOSS" || state.type === "SUPERBOSS")) {
      return { ok: false, reason: "Cannot use Smoke Bomb against a Boss!" };
    }
    if (itemId === "itm_tact_04" && sd && sd.pendingModifiers && sd.pendingModifiers.forcedNat20NextAttack) {
      return { ok: false, reason: "Guaranteed Nat 20 is already active!" };
    }
    if (itemId === "itm_tact_02") {
      const et = ensureValidTarget();
      if (!et) return { ok: false, reason: "No valid enemy target!" };
      return { ok: true };
    }
    if (itemId === "itm_revive_02") {
      const needs = party.some(a => (a.hp || 0) < (a.maxHp || 1) || (a.mp || 0) < (a.maxMp || 1));
      return needs ? { ok: true } : { ok: false, reason: "All allies already have full HP & MP!" };
    }
    if (itemId === "itm_cure_02") {
      const needs = party.some(a => (a.hp || 0) > 0 && (hasNegativeAilment(a) || !hasStatus(a, "sts_null_ward")));
      return needs ? { ok: true } : { ok: false, reason: "Party is already cleansed and warded!" };
    }
    if (!targetAlly) return { ok: false, reason: "No valid ally target!" };

    const isKo = (targetAlly.hp || 0) <= 0;
    if (itemId === "itm_revive_01") {
      return isKo ? { ok: true } : { ok: false, reason: `${targetAlly.name} is not KO'd!` };
    }
    if (isKo) {
      return { ok: false, reason: `${targetAlly.name} is KO'd — use a Revive item!` };
    }
    if (["itm_hp_01", "itm_hp_02", "itm_hp_03"].includes(itemId) && targetAlly.hp >= targetAlly.maxHp) {
      return { ok: false, reason: `${targetAlly.name}'s HP is already full!` };
    }
    if (["itm_mp_01", "itm_mp_02"].includes(itemId) && targetAlly.mp >= targetAlly.maxMp) {
      return { ok: false, reason: `${targetAlly.name}'s MP is already full!` };
    }
    if (itemId === "itm_hybrid_01" && targetAlly.hp >= targetAlly.maxHp && targetAlly.mp >= targetAlly.maxMp) {
      return { ok: false, reason: `${targetAlly.name}'s HP & MP are already full!` };
    }
    if (itemId === "itm_cure_01" && !hasNegativeAilment(targetAlly)) {
      return { ok: false, reason: `${targetAlly.name} has no status ailments!` };
    }
    if (itemId === "itm_tact_01" && Number(targetAlly.lb || 0) >= 300) {
      return { ok: false, reason: `${targetAlly.name}'s Limit Gauge is already full (300/300)!` };
    }
    return { ok: true };
  }

  function applyConsumableToAlly(hero, itemId, itemName, ally) {
    const sd = getSave();
    const bag = sd.inventory && sd.inventory.consumables;
    if (!bag || !bag[itemId] || bag[itemId] <= 0) return;

    const targetAlly = ally || ensureValidAllyTarget(itemId === "itm_revive_01" || itemId === "itm_revive_02") || hero;
    const guard = validateConsumableTarget(itemId, targetAlly, sd);
    if (!guard.ok) {
      if (typeof window.showToast === "function") window.showToast(`⚠️ ${guard.reason}`);
      return;
    }

    closeAllMenus();
    setHeroStance(hero, "cast", 560);

    const cpCons = getCosmeticPassives();
    const saveChance = Number(cpCons.saveConsumablePct || 0);
    if (saveChance > 0 && Math.random() * 100 < saveChance) {
      logCombat(`🎲 Dice Whisperer saved your ${itemName}!`);
      if (typeof window.showToast === "function") window.showToast(`🎲 Saved ${itemName}!`);
    } else {
      bag[itemId] = Math.max(0, bag[itemId] - 1);
      if (bag[itemId] === 0) delete bag[itemId];
    }
    if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("BATTLE_ITEM");
    const hpBeforeMap = new Map((sd.party || []).map(a => [a.id, Math.max(0, Number(a.hp || 0))]));

    if (itemId === "itm_hp_01") {
      targetAlly.hp = Math.min(targetAlly.maxHp, targetAlly.hp + Math.round(targetAlly.maxHp * 0.35));
    } else if (itemId === "itm_hp_02") {
      targetAlly.hp = Math.min(targetAlly.maxHp, targetAlly.hp + Math.round(targetAlly.maxHp * 0.70));
    } else if (itemId === "itm_hp_03") {
      targetAlly.hp = targetAlly.maxHp;
    } else if (itemId === "itm_mp_01") {
      targetAlly.mp = Math.min(targetAlly.maxMp, targetAlly.mp + Math.round(targetAlly.maxMp * 0.35));
    } else if (itemId === "itm_mp_02") {
      targetAlly.mp = Math.min(targetAlly.maxMp, targetAlly.mp + Math.round(targetAlly.maxMp * 0.70));
    } else if (itemId === "itm_hybrid_01") {
      targetAlly.hp = Math.min(targetAlly.maxHp, targetAlly.hp + Math.round(targetAlly.maxHp * 0.50));
      targetAlly.mp = Math.min(targetAlly.maxMp, targetAlly.mp + Math.round(targetAlly.maxMp * 0.50));
    } else if (itemId === "itm_revive_01") {
      const koAlly = (targetAlly.hp || 0) <= 0 ? targetAlly : ((sd.party || []).find(a => a.hp <= 0) || targetAlly);
      const wasKo = (koAlly.hp || 0) <= 0;
      koAlly.hp = Math.max(1, Math.round(koAlly.maxHp * 0.50));
      koAlly.mp = Math.max(koAlly.mp, Math.round(koAlly.maxMp * 0.25));
      koAlly.stance = "idle";
      if (wasKo && window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("REVIVE");
    } else if (itemId === "itm_revive_02") {
      const hadKo = (sd.party || []).some(a => (a.hp || 0) <= 0);
      (sd.party || []).forEach(a => {
        a.hp = a.maxHp;
        a.mp = a.maxMp;
        a.stance = "idle";
      });
      if (hadKo && window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("REVIVE");
    } else if (itemId === "itm_cure_01") {
      targetAlly.statuses = (targetAlly.statuses || []).filter(st => POSITIVE_STATUS_IDS.includes(st.id));
    } else if (itemId === "itm_cure_02") {
      (sd.party || []).forEach(a => {
        a.statuses = (a.statuses || []).filter(st => POSITIVE_STATUS_IDS.includes(st.id));
        if ((a.hp || 0) > 0) applyStatus(a, "sts_null_ward", 1, hero.atk);
      });
    } else if (itemId === "itm_buff_01") {
      applyStatus(targetAlly, "sts_empower", 3, hero.atk);
    } else if (itemId === "itm_buff_02") {
      applyStatus(targetAlly, "sts_stone_guard", 3, hero.atk);
      applyStatus(targetAlly, "sts_null_ward", 3, hero.atk);
    } else if (itemId === "itm_tact_01") {
      addLimitGauge(targetAlly, 150);
    } else if (itemId === "itm_tact_02") {
      const enemyTarget = ensureValidTarget();
      if (enemyTarget) {
        enemyTarget.primer = hero.primary_element || "Fire";
      }
    } else if (itemId === "itm_tact_04") {
      if (sd && sd.pendingModifiers) sd.pendingModifiers.forcedNat20NextAttack = true;
    } else if (itemId === "itm_tact_03" && state.type !== "BOSS" && state.type !== "SUPERBOSS") {
      state.active = false;
      decrementPendingEncounterModifiers();
    if (window.CookingSystem && typeof window.CookingSystem.consumeFightBuff === "function") {
      if (window.OtherRealm && typeof window.OtherRealm.partyHasOrinTeacup === "function" && window.OtherRealm.partyHasOrinTeacup(getSave())) {
        logCombat("☕ Cup of Orin's Tea keeps your Hearth Meal warm for the next battle!");
      } else {
        window.CookingSystem.consumeFightBuff();
      }
    }
      if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("FLEE");
      window.showToast("💨 Shadow Smoke Bomb! 100% Escape!");
      if (typeof window.setScreen === "function") window.setScreen("BOARD");
      if (typeof state.onDefeat === "function") state.onDefeat();
      return;
    } else {
      targetAlly.hp = Math.min(targetAlly.maxHp, targetAlly.hp + Math.round(targetAlly.maxHp * 0.35));
    }

    renderCombatScene();
    const healLogBits = [];
    (sd.party || []).forEach(a => {
      const gainedHp = Math.max(0, Number(a.hp || 0) - (hpBeforeMap.get(a.id) || 0));
      if (gainedHp > 0) {
        spawnPopup(document.querySelector(`.hero-slot[data-hero-id="${a.id}"]`), `+${gainedHp} HP!`, COMBAT_POPUP_COLORS.heal);
        healLogBits.push(`${a.name}: +${gainedHp} HP! (${a.hp}/${a.maxHp} HP)`);
      }
    });
    const deltaSummary = healLogBits.length ? ` -> ${healLogBits.join(", ")}` : ` (${targetAlly.hp}/${targetAlly.maxHp} HP, ${targetAlly.mp}/${targetAlly.maxMp} MP, ${targetAlly.lb || 0}/300 LB)`;
    const msg = `${hero.name} uses ${itemName} on ${targetAlly.name}${deltaSummary}!`;
    logCombat(msg);
    showActionCallout(`${hero.name} uses ${itemName}!`);
    setTimeout(() => nextActor(hero), delayMs(600));
  }

  function heroUseConsumable(hero, itemId, explicitAlly = null) {
    const sd = getSave();
    const bag = sd.inventory && sd.inventory.consumables;
    if (!bag || !bag[itemId] || bag[itemId] <= 0) return;

    const meta = (getTables().consumables || []).find(c => (c.item_id || c.id) === itemId) || {};
    const name = meta.item_name || meta.name || itemId;
    const tType = String(meta.target_type || "Single_Ally").toLowerCase();
    const isRevive = itemId === "itm_revive_01";
    const isPartyWide = tType.includes("all") || itemId === "itm_revive_02" || itemId === "itm_cure_02";
    const isEnemyOrSelf = tType.includes("enemy") || tType.includes("self") || itemId === "itm_tact_02" || itemId === "itm_tact_03" || itemId === "itm_tact_04";

    if (!isPartyWide && !isEnemyOrSelf && !explicitAlly) {
      const party = (sd && sd.party) || [];
      const validAllies = party.filter(a => validateConsumableTarget(itemId, a, sd).ok);
      if (validAllies.length === 0) {
        const sampleCheck = validateConsumableTarget(itemId, isRevive ? (party[0] || hero) : (party.find(a => (a.hp || 0) > 0) || hero), sd);
        if (typeof window.showToast === "function") {
          window.showToast(`⚠️ ${sampleCheck.reason || "No ally needs that item right now!"}`);
        }
        return;
      }
      if (validAllies.length > 0) {
        state.menuMode = "ALLY_TARGET";
        state.pendingAllyAction = { kind: "ITEM", itemId, itemName: name, allowKo: isRevive };
        renderCombatScene();
        showAllyTargetPicker(hero, {
          title: `Use ${name} on Who?`,
          allowKo: isRevive,
          onSelect: (ally) => applyConsumableToAlly(hero, itemId, name, ally),
          onBack: () => {
            state.menuMode = "ITEMS";
            state.pendingAllyAction = null;
            renderCombatScene();
            showItemsSubMenu(hero);
          }
        });
        return;
      }
    }

    applyConsumableToAlly(hero, itemId, name, explicitAlly);
  }

  function executeSuperbossUltimate(enemy, onDone) {
    if (!enemy || !state.active) { if (typeof onDone === "function") onDone(); return; }
    const sd = getSave();
    const party = (sd && sd.party) || [];
    const sbId = String(enemy.superboss_id || state.superbossId || "").toLowerCase();
    enemy._sbUltPending = false;
    enemy._sbUltCooldown = 3;

    const ultNames = {
      sb_00_orin: "The First Wheel Unbound",
      sb_01_ignis_prime: "Helios Reckoning",
      sb_02_avaros: "Sovereign's Tithe",
      sb_03_chronos_null: "The Broken Second",
      sb_04_primordial_zero: "Event Horizon"
    };
    const ultName = ultNames[sbId] || "Sovereign Ultimate";

    playSuperbossCutin(sbId, "ult", `${enemy.name} — ${ultName}!`, () => {
      if (!state.active) { if (typeof onDone === "function") onDone(); return; }
      const aliveHeroes = party.filter(h => (h.hp || 0) > 0);
      if (!aliveHeroes.length) { handleDefeat(); return; }

      if (sbId === "sb_00_orin") {
        // The First Wheel Unbound: Cycles through all 10 Elements (8 Natural + Ice & Radiation) in 10 rapid spokes,
        // finishing with a Sovereign Keystone Collapse whose power drops by 35% if his Astral Barrier was shattered!
        const wheelElements = ["Fire", "Water", "Ice", "Earth", "Wind", "Lightning", "Holy", "Radiation", "Dark", "Void"];
        const barrierBroken = (enemy.shieldHp || 0) <= 0;
        let spokeIdx = 0;
        logCombat(`☸️ ${enemy.name} unleashes THE FIRST WHEEL UNBOUND (10-Element Convergence)!`);
        showActionCallout(`☸️ THE FIRST WHEEL UNBOUND — 10 ELEMENTS!`);

        const fireSpoke = () => {
          if (!state.active) { if (typeof onDone === "function") onDone(); return; }
          if (spokeIdx < wheelElements.length) {
            const spokeElem = wheelElements[spokeIdx];
            const living = party.filter(h => (h.hp || 0) > 0);
            if (!living.length) { handleDefeat(); return; }
            const target = living[spokeIdx % living.length];
            const res = calculateDamage({
              mult: barrierBroken ? 0.44 : 0.56,
              atkStat: Number(enemy.matk || 195),
              defStat: Number(target.mres || 24),
              atkElem: spokeElem,
              defElem: target.primary_element,
              attackerUnit: enemy,
              targetUnit: target,
              isMagical: true,
              isSkill: true,
              accBonus: 18,
              attackerAcc: Number(enemy.acc || 32)
            });
            const slotEl = document.querySelector(`.hero-slot[data-hero-id="${target.id}"]`);
            if (res.dmg === 0) {
              spawnPopup(slotEl, `EVADED ${spokeElem.toUpperCase()}!`, COMBAT_POPUP_COLORS.miss);
            } else {
              let spokeDmg = res.dmg;
              const vProf = getHeroSetProfile(target);
              if (vProf.multiHitRedPct > 0) {
                spokeDmg = Math.max(1, Math.round(spokeDmg * (1 - Math.min(0.55, vProf.multiHitRedPct))));
              }
              const prevHp = target.hp;
              target.hp = Math.max(0, target.hp - absorbWithShield(target, spokeDmg));
              const lost = Math.max(0, prevHp - target.hp);
              spawnTargetVfx(slotEl, "spell", spokeElem);
              spawnPopup(slotEl, `-${lost || spokeDmg} ${spokeElem.toUpperCase()}!`, COMBAT_POPUP_COLORS.dmg);
              playHitConfirmSfx(res.isCrit, false);
              if (spokeElem === "Ice") applyStatus(target, "sts_chill", 2, enemy.atk);
              else if (spokeElem === "Radiation") applyStatus(target, "sts_irradiate", 2, enemy.atk);
              if (target.hp <= 0) {
                if (vProf.cheatDeathSave && !target._setCheatDeathUsed) {
                  target._setCheatDeathUsed = true;
                  target.hp = Math.max(1, Math.round(target.maxHp * (vProf.cheatDeathSave.hpPct || 0.01)));
                  if (vProf.cheatDeathSave.shieldPct > 0) target.shieldHp = (target.shieldHp || 0) + Math.round(target.maxHp * vProf.cheatDeathSave.shieldPct);
                  logCombat(`🌟 ${vProf.cheatDeathSave.label} keeps ${target.name} standing through the ${spokeElem} spoke!`);
                } else {
                  target.stance = "ko";
                  state.anyHeroKodThisBattle = true;
                }
              } else {
                setHeroStance(target, "hurt", 220);
              }
            }
            spokeIdx++;
            renderCombatScene();
            setTimeout(fireSpoke, Math.max(85, delayMs(120)));
            return;
          }

          // Final Tenth-Spoke Party Convergence Wave
          const livingEnd = party.filter(h => (h.hp || 0) > 0);
          if (!livingEnd.length) { handleDefeat(); return; }
          const finFrac = barrierBroken ? 0.42 : 0.68;
          const logs = [];
          livingEnd.forEach(h => {
            const rawWave = Math.max(1, Math.round(Number(h.maxHp || 120) * finFrac * (1 - getUnitElementalResistance(h, enemy.element || "Void") * 0.65)));
            const prevHp = h.hp;
            h.hp = Math.max(0, h.hp - absorbWithShield(h, rawWave));
            if (h.hp <= 0) {
              const hProf = getHeroSetProfile(h);
              if (hProf.cheatDeathSave && !h._setCheatDeathUsed) {
                h._setCheatDeathUsed = true;
                h.hp = Math.max(1, Math.round(h.maxHp * (hProf.cheatDeathSave.hpPct || 0.01)));
              }
            }
            const lost = Math.max(0, prevHp - h.hp);
            if (h.hp <= 0) { h.stance = "ko"; state.anyHeroKodThisBattle = true; }
            else setHeroStance(h, "hurt", 500);
            spawnPopup(document.querySelector(`.hero-slot[data-hero-id="${h.id}"]`), lost > 0 ? `-${lost} HP!` : "WARDED!", COMBAT_POPUP_COLORS.dmg);
            logs.push(`${h.name}: -${lost} HP`);
          });
          // Shift Orin's twin-spoke Aegis forward immediately after completing the Wheel!
          if (Array.isArray(enemy.aegisCycle) && enemy.aegisCycle.length > 1) {
            enemy.aegisIdx = ((enemy.aegisIdx || 0) + 1) % enemy.aegisCycle.length;
            const pair = enemy.aegisCycle[enemy.aegisIdx];
            enemy.element = pair[0];
            enemy.secondaryElement = pair[1] || "None";
          }
          logCombat(`☸️ THE FIRST WHEEL CONVERGES (${barrierBroken ? "Astral Barrier Broken — Mitigated!" : "Full 10-Spoke Force!"}) • ${logs.join(" • ")}`);
          renderCombatScene();
          if (party.every(h => (h.hp || 0) <= 0)) { handleDefeat(); return; }
          setTimeout(() => { if (typeof onDone === "function") onDone(); }, delayMs(700));
        };
        fireSpoke();
      } else if (sbId === "sb_01_ignis_prime") {
        // Helios Reckoning: Radiation/Solar AoE; +100% DMG per active Burn or Irradiate
        const logs = [];
        aliveHeroes.forEach(h => {
          const dots = (h.statuses || []).filter(s => s.id === "sts_burn" || s.id === "sts_irradiate").length;
          const mult = 1.35 * (1 + dots * 1.0);
          const res = calculateDamage({
            mult,
            atkStat: Number(enemy.matk || 140),
            defStat: Number(h.mres || 20),
            atkElem: "Radiation",
            defElem: h.primary_element,
            attackerUnit: enemy,
            targetUnit: h,
            isMagical: true,
            isSkill: true,
            accBonus: 20,
            attackerAcc: Number(enemy.acc || 24)
          });
          const prevHp = h.hp;
          h.hp = Math.max(0, h.hp - absorbWithShield(h, res.dmg));
          const lost = Math.max(0, prevHp - h.hp);
          if (h.hp <= 0) { h.stance = "ko"; state.anyHeroKodThisBattle = true; }
          else setHeroStance(h, "hurt", 550);
          spawnPopup(document.querySelector(`.hero-slot[data-hero-id="${h.id}"]`), lost > 0 ? `-${lost} HP!` : "MISS!", lost > 0 ? COMBAT_POPUP_COLORS.dmg : COMBAT_POPUP_COLORS.miss);
          logs.push(`${h.name}: -${lost} HP${dots ? ` (${dots} DoT bonus!)` : ""}`);
        });
        logCombat(`☀️ ${enemy.name} unleashes HELIOS RECKONING! ${logs.join(" • ")}`);
        showActionCallout(`☀️ HELIOS RECKONING!`);
        renderCombatScene();
        if (party.every(h => (h.hp || 0) <= 0)) { handleDefeat(); return; }
        setTimeout(() => { if (typeof onDone === "function") onDone(); }, delayMs(750));
      } else if (sbId === "sb_02_avaros") {
        // Sovereign's Tithe: Highest current HP hero, ignores 50% P.DEF, 40% splash to rest
        const tank = aliveHeroes.reduce((best, h) => (h.hp > best.hp ? h : best), aliveHeroes[0]);
        const res = calculateDamage({
          mult: 2.15,
          atkStat: Number(enemy.atk || 150),
          defStat: Number(tank.def || 20) * 0.5,
          atkElem: "Earth",
          defElem: tank.primary_element,
          attackerUnit: enemy,
          targetUnit: tank,
          isMagical: false,
          isSkill: true,
          accBonus: 22,
          attackerAcc: Number(enemy.acc || 24)
        });
        const prevTankHp = tank.hp;
        const tankNet = absorbWithShield(tank, res.dmg);
        tank.hp = Math.max(0, tank.hp - tankNet);
        const tankLost = Math.max(0, prevTankHp - tank.hp);
        if (tank.hp <= 0) { tank.stance = "ko"; state.anyHeroKodThisBattle = true; }
        else setHeroStance(tank, "hurt", 550);
        spawnPopup(document.querySelector(`.hero-slot[data-hero-id="${tank.id}"]`), tankLost > 0 ? `-${tankLost} HP!` : "SHIELDED!", COMBAT_POPUP_COLORS.dmg);

        const splashRaw = Math.max(1, Math.round(tankLost * 0.40));
        const splashLogs = [];
        aliveHeroes.forEach(h => {
          if (h === tank || h.hp <= 0) return;
          const prevHp = h.hp;
          h.hp = Math.max(0, h.hp - absorbWithShield(h, splashRaw));
          const lost = Math.max(0, prevHp - h.hp);
          if (h.hp <= 0) { h.stance = "ko"; state.anyHeroKodThisBattle = true; }
          spawnPopup(document.querySelector(`.hero-slot[data-hero-id="${h.id}"]`), lost > 0 ? `-${lost} HP!` : "BLOCKED!", COMBAT_POPUP_COLORS.dot);
          splashLogs.push(`${h.name}: -${lost}`);
        });
        logCombat(`🐉 ${enemy.name} unleashes SOVEREIGN'S TITHE on ${tank.name} (-${tankLost} HP, ignores 50% P.DEF)! Splash: ${splashLogs.join(", ") || "none"}`);
        showActionCallout(`🐉 SOVEREIGN'S TITHE!`);
        renderCombatScene();
        if (party.every(h => (h.hp || 0) <= 0)) { handleDefeat(); return; }
        setTimeout(() => { if (typeof onDone === "function") onDone(); }, delayMs(750));
      } else if (sbId === "sb_03_chronos_null") {
        // The Broken Second: 12 independent random Lightning/Ice projectiles (EVA/Blind primary safeguard)
        const hitCounts = {};
        let step = 0;
        logCombat(`⏳ ${enemy.name} unleashes THE BROKEN SECOND (12-hit random barrage)!`);
        showActionCallout(`⏳ THE BROKEN SECOND — 12 HITS!`);

        const fireBolt = () => {
          if (!state.active || step >= 12) {
            Object.entries(hitCounts).forEach(([hid, cnt]) => {
              if (cnt >= 3) {
                const hero = party.find(h => h.id === hid);
                if (hero && hero.hp > 0) {
                  applyStatus(hero, "sts_slow", 2, enemy.atk);
                  logCombat(`⏳ ${hero.name} was struck ${cnt}× and knocked back with [Slow]!`);
                }
              }
            });
            renderCombatScene();
            if (party.every(h => (h.hp || 0) <= 0)) { handleDefeat(); return; }
            setTimeout(() => { if (typeof onDone === "function") onDone(); }, delayMs(450));
            return;
          }
          const living = party.filter(h => (h.hp || 0) > 0);
          if (!living.length) { handleDefeat(); return; }
          const target = living[Math.floor(Math.random() * living.length)];
          const boltElem = step % 2 === 0 ? "Lightning" : "Ice";
          const res = calculateDamage({
            mult: 0.42,
            atkStat: Number(enemy.matk || 160),
            defStat: Number(target.mres || 20),
            atkElem: boltElem,
            defElem: target.primary_element,
            attackerUnit: enemy,
            targetUnit: target,
            isMagical: true,
            isSkill: true,
            accBonus: 10,
            attackerAcc: Number(enemy.acc || 22)
          });
          const slotEl = document.querySelector(`.hero-slot[data-hero-id="${target.id}"]`);
          if (res.dmg === 0) {
            spawnPopup(slotEl, `EVADED!`, COMBAT_POPUP_COLORS.miss);
            const whiteoutHero = anyLivingAllyHasSetFlag("soveWhiteoutCounter");
            if (whiteoutHero && enemy.hp > 0) {
              const shardDmg = Math.max(1, Math.round((whiteoutHero.matk || 25) * 0.35));
              enemy.hp = Math.max(0, enemy.hp - absorbWithShield(enemy, shardDmg, false));
              addLimitGauge(whiteoutHero, 6);
              spawnPopup(document.querySelector(`.enemy-slot[data-uid="${enemy.uid}"]`), `-${shardDmg} SHARD! ❄️`, COMBAT_POPUP_COLORS.dot, 1);
            }
            const umbralHero = anyLivingAllyHasSetFlag("soveUmbralHorizon");
            if (umbralHero && enemy.hp > 0) {
              const hexDmg = Math.max(1, Math.round((umbralHero.matk || 25) * 0.20));
              enemy.hp = Math.max(0, enemy.hp - absorbWithShield(enemy, hexDmg, false));
            }
          } else {
            let boltDmg = res.dmg;
            const tProf = getHeroSetProfile(target);
            // Beefstew T9 Lightning Rod intercepts 35% of stray bolts aimed at allies while Beefstew is shielded
            const titanHero = party.find(h => (h.hp || 0) > 0 && (h.shieldHp || 0) > 0 && getHeroSetProfile(h).multiHitRedPct >= 0.25);
            const actualVictim = (titanHero && titanHero !== target && Math.random() < 0.35) ? titanHero : target;
            const vProf = getHeroSetProfile(actualVictim);
            if (vProf.multiHitRedPct > 0) {
              boltDmg = Math.max(1, Math.round(boltDmg * (1 - Math.min(0.55, vProf.multiHitRedPct))));
            }
            const prevHp = actualVictim.hp;
            actualVictim.hp = Math.max(0, actualVictim.hp - absorbWithShield(actualVictim, boltDmg));
            const lost = Math.max(0, prevHp - actualVictim.hp);
            hitCounts[actualVictim.id] = (hitCounts[actualVictim.id] || 0) + 1;
            actualVictim._hitTakenStacksRound = Number(actualVictim._hitTakenStacksRound || 0) + 1;
            if (vProf.hitTakenLbFlat > 0) addLimitGauge(actualVictim, vProf.hitTakenLbFlat);
            if (vProf.soveSolarRetribution) {
              actualVictim.hp = Math.min(actualVictim.maxHp, actualVictim.hp + Math.max(1, Math.round(actualVictim.maxHp * 0.04)));
              addLimitGauge(actualVictim, 7);
              if (hitCounts[actualVictim.id] === 5 && enemy.hp > 0) {
                const novaDmg = Math.max(20, Math.round((actualVictim.atk || 35) * 1.45));
                enemy.hp = Math.max(0, enemy.hp - absorbWithShield(enemy, novaDmg, false));
                logCombat(`☀️ Sovereign Solar Retribution! ${actualVictim.name} erupts with a -${novaDmg} HP Holy Nova!`);
              }
            }
            if (vProf.soveTitanFortress) {
              actualVictim._titanHitsAbsorbed = Number(actualVictim._titanHitsAbsorbed || 0) + 1;
              if (actualVictim._titanHitsAbsorbed % 3 === 0) {
                party.forEach(a => {
                  if ((a.hp || 0) > 0) {
                    a.shieldHp = (a.shieldHp || 0) + Math.max(1, Math.round(a.maxHp * 0.10));
                    addLimitGauge(a, 10);
                  }
                });
                logCombat(`🛡️ Sovereign Titan Fortress pulses a 10% Party Earth Shield & +10 LB!`);
              }
            }
            if (anyLivingAllyHasSetFlag("soveUmbralHorizon") && Array.isArray(enemy.statuses)) {
              const debCnt = enemy.statuses.filter(s => !POSITIVE_STATUS_IDS.includes(s.id)).length;
              if (debCnt > 0) {
                party.forEach(a => { if ((a.hp || 0) > 0) a.hp = Math.min(a.maxHp, a.hp + Math.max(1, Math.round(a.maxHp * 0.02 * Math.min(3, debCnt)))); });
              }
            }
            if (Math.random() < 0.35) applyStatus(actualVictim, "sts_slow", 2, enemy.atk);
            if (actualVictim.hp <= 0) {
              if (vProf.cheatDeathSave && !actualVictim._setCheatDeathUsed) {
                actualVictim._setCheatDeathUsed = true;
                actualVictim.hp = Math.max(1, Math.round(actualVictim.maxHp * (vProf.cheatDeathSave.hpPct || 0.01)));
                if (vProf.cheatDeathSave.shieldPct > 0) actualVictim.shieldHp = (actualVictim.shieldHp || 0) + Math.round(actualVictim.maxHp * vProf.cheatDeathSave.shieldPct);
                if (vProf.cheatDeathSave.lbGain > 0) addLimitGauge(actualVictim, vProf.cheatDeathSave.lbGain);
                logCombat(`🌟 ${vProf.cheatDeathSave.label} saves ${actualVictim.name} from lethal barrage!`);
              } else {
                actualVictim.stance = "ko";
                state.anyHeroKodThisBattle = true;
              }
            } else {
              setHeroStance(actualVictim, "hurt", 260);
            }
            const vSlotEl = document.querySelector(`.hero-slot[data-hero-id="${actualVictim.id}"]`) || slotEl;
            spawnPopup(vSlotEl, `-${lost || boltDmg} HP!`, COMBAT_POPUP_COLORS.dmg);
            playHitConfirmSfx(res.isCrit, false);
          }
          step++;
          renderCombatScene();
          setTimeout(fireBolt, Math.max(90, delayMs(130)));
        };
        fireBolt();
      } else {
        // Primordial Zero — Event Horizon: 100% Max HP raw Void wipe, drops to 75% Max HP if Astral Barrier is broken
        // Countered by T11 Celestial Sets (Colossus Aegis, Aurora Veil, Twilight Dampener, Phoenix Rebirth)
        const barrierBroken = (enemy.shieldHp || 0) <= 0;
        let hpFrac = barrierBroken ? 0.75 : 1.00;
        const bossDebuffCnt = Array.isArray(enemy.statuses) ? enemy.statuses.filter(s => !POSITIVE_STATUS_IDS.includes(s.id)).length : 0;
        if (bossDebuffCnt >= 3 && anyLivingAllyHasSetFlag("antiNukeTwilightDampener")) {
          hpFrac *= 0.75;
          logCombat(`🌙 Celestial Twilight Dampener saps Event Horizon (-25% Ultimate DMG)!`);
        }
        const anyShielded = aliveHeroes.some(a => (a.shieldHp || 0) > 0);
        const auroraHero = anyLivingAllyHasSetFlag("antiNukeAuroraVeil");
        if (auroraHero && anyShielded) {
          hpFrac *= 0.82;
          if (!state._auroraNukeHalfUsed) {
            state._auroraNukeHalfUsed = true;
            hpFrac *= 0.50;
            applyStatus(enemy, "sts_freeze", 2, auroraHero.atk, auroraHero);
            logCombat(`❄️ Celestial Aurora Veil shatters half of Event Horizon and freezes ${enemy.name}!`);
          }
        }
        const colossusSaveReady = Boolean(anyLivingAllyHasSetFlag("antiNukeColossusAegis")) && !state._colossusNukeSaveUsed;
        let colossusTriggered = false;
        const logs = [];
        aliveHeroes.forEach(h => {
          const rawDmg = Math.max(1, Math.round(Number(h.maxHp || 100) * hpFrac));
          const prevHp = h.hp;
          const net = absorbWithShield(h, rawDmg);
          h.hp = Math.max(0, h.hp - net);
          if (h.hp <= 0) {
            const hProf = getHeroSetProfile(h);
            if (colossusSaveReady) {
              h.hp = 1;
              colossusTriggered = true;
            } else if (hProf.cheatDeathSave && !h._setCheatDeathUsed) {
              h._setCheatDeathUsed = true;
              h.hp = Math.max(1, Math.round(h.maxHp * (hProf.cheatDeathSave.hpPct || 0.01)));
              if (hProf.cheatDeathSave.shieldPct > 0) h.shieldHp = (h.shieldHp || 0) + Math.round(h.maxHp * hProf.cheatDeathSave.shieldPct);
              if (hProf.cheatDeathSave.partyShieldPct > 0) {
                aliveHeroes.forEach(ally => { if ((ally.hp || 0) > 0) ally.shieldHp = (ally.shieldHp || 0) + Math.round(ally.maxHp * hProf.cheatDeathSave.partyShieldPct); });
              }
              if (hProf.cheatDeathSave.lbGain > 0) addLimitGauge(h, hProf.cheatDeathSave.lbGain);
              logCombat(`🔥 ${hProf.cheatDeathSave.label} revives ${h.name}!`);
            }
          }
          const lost = Math.max(0, prevHp - h.hp);
          if (h.hp <= 0) { h.stance = "ko"; state.anyHeroKodThisBattle = true; }
          else setHeroStance(h, "hurt", 650);
          spawnPopup(document.querySelector(`.hero-slot[data-hero-id="${h.id}"]`), lost > 0 ? `-${lost} HP!` : "SHIELDED!", COMBAT_POPUP_COLORS.dmg);
          logs.push(`${h.name}: -${lost} HP`);
        });
        if (colossusTriggered) {
          state._colossusNukeSaveUsed = true;
          logCombat(`🛡️ Celestial Colossus Aegis holds the line — party survives Event Horizon at 1 HP!`);
        }
        logCombat(`🌑 ${enemy.name} unleashes EVENT HORIZON (${barrierBroken ? "BARRIER BROKEN → 75% Max HP!" : "UNMITIGATED → 100% Max HP!"}) • ${logs.join(" • ")}`);
        showActionCallout(barrierBroken ? `🌑 EVENT HORIZON (75% Max HP!)` : `🌑 EVENT HORIZON (100% Max HP!)`);
        renderCombatScene();
        if (party.every(h => (h.hp || 0) <= 0)) { handleDefeat(); return; }
        setTimeout(() => { if (typeof onDone === "function") onDone(); }, delayMs(800));
      }
    });
  }

  function executeEnemyTurn(enemy) {
    if (!state.active || enemy.hp <= 0) {
      nextActor(enemy);
      return;
    }
    const sd = getSave();
    const aliveHeroes = (sd.party || []).filter(h => (h.hp || 0) > 0);
    if (!aliveHeroes.length) {
      handleDefeat();
      return;
    }

    if (enemy.isSuperboss && (enemy._sbUltPending || (enemy._sbPhase2 && (enemy._sbUltCooldown || 0) <= 0))) {
      executeSuperbossUltimate(enemy, () => nextActor(enemy));
      return;
    }
    if (enemy._sbUltCooldown > 0) enemy._sbUltCooldown--;

    Object.keys(enemy.cooldowns || {}).forEach(k => {
      if (enemy.cooldowns[k] > 0) enemy.cooldowns[k]--;
    });

    const silenced = hasStatus(enemy, "sts_silence");
    const bossLimitAbility = (!silenced && enemy.isBoss && !enemy.isSuperboss)
      ? (enemy.abilities || []).find(a => a.slot_type === "Boss_Limit_Break")
      : null;
    const shouldFireBossLimit = Boolean(
      bossLimitAbility && (enemy._bossUltPending || (enemy._realmBossUltUnlocked && Number(enemy._bossUltCooldown || 0) <= 0))
    );
    if (!shouldFireBossLimit && Number(enemy._bossUltCooldown || 0) > 0) {
      enemy._bossUltCooldown--;
    }

    const readyAbilities = silenced ? [] : (enemy.abilities || []).filter(a =>
      a.slot_type !== "Boss_Limit_Break" && (!enemy.cooldowns[a.ability_id] || enemy.cooldowns[a.ability_id] <= 0)
    );
    let chosenAbility = null;
    if (shouldFireBossLimit) {
      chosenAbility = bossLimitAbility;
      enemy._bossUltPending = false;
      enemy._realmBossUltUnlocked = true;
      enemy._bossUltCooldown = 4;
      logCombat(`🌋 ${enemy.name} unleashes BOSS LIMIT BREAK: ${chosenAbility.ability_name}!`);
    } else if (readyAbilities.length > 0) {
      const totalWeight = readyAbilities.reduce((s, a) => s + Number(a.ai_weight || 50), 0);
      let r = Math.random() * totalWeight;
      for (const a of readyAbilities) {
        r -= Number(a.ai_weight || 50);
        if (r <= 0) { chosenAbility = a; break; }
      }
      if (!chosenAbility) chosenAbility = readyAbilities[0];
      const cd = Number(chosenAbility.cooldown || 0);
      if (cd > 0) enemy.cooldowns[chosenAbility.ability_id] = cd;
    }

    const mult = chosenAbility ? Number(chosenAbility.skill_mult ?? 1.0) : 1.0;
    const abName = chosenAbility ? chosenAbility.ability_name : "Attack";
    const abElem = chosenAbility
      ? (chosenAbility.useActivePrimaryElement
          ? (enemy.element || chosenAbility.element)
          : (chosenAbility.useActiveSecondaryElement
              ? ((enemy.secondaryElement && enemy.secondaryElement !== "None") ? enemy.secondaryElement : enemy.element)
              : (chosenAbility.element || enemy.element)))
      : enemy.element;
    const isMagical = chosenAbility && String(chosenAbility.scaling_stat || "").toUpperCase() === "INT";
    const targetType = chosenAbility ? String(chosenAbility.target_type || "Single_Hero") : "Single_Hero";
    const hits = chosenAbility ? Math.max(1, Number(chosenAbility.hit_count || 1)) : 1;

    showActionCallout(`${enemy.name} uses ${abName}!`);

    if (targetType === "Self" || targetType === "All_Enemies") {
      const recipients = targetType === "Self" ? [enemy] : state.enemies.filter(e => e.hp > 0);
      const actionNotes = [];
      recipients.forEach(rec => {
        const beforeHp = rec.hp;
        if (chosenAbility && String(chosenAbility.bonus_effect || "").toLowerCase().includes("restores")) {
          rec.hp = Math.min(rec.maxHp, rec.hp + Math.round(rec.maxHp * 0.12));
        }
        const healedAmt = Math.max(0, rec.hp - beforeHp);
        let buffTag = "";
        if (chosenAbility && chosenAbility.status_id && chosenAbility.status_id !== "none") {
          const dur = Number(chosenAbility.status_duration || 2);
          applyStatus(rec, chosenAbility.status_id, dur, enemy.atk);
          buffTag = ` +${chosenAbility.status_id.replace(/^sts_/, "")} (${dur}t)`;
        }
        const bits = [];
        if (healedAmt > 0) bits.push(`+${healedAmt} HP! (${rec.hp}/${rec.maxHp} HP)`);
        if (buffTag) bits.push(`Buff${buffTag}`);
        actionNotes.push(`${rec.name}${bits.length ? `: ${bits.join(", ")}` : ""}`);
        rec._pendingSelfHeal = healedAmt;
      });
      logCombat(`${enemy.name} uses ${abName}! ${actionNotes.join(" | ")}`);
      renderCombatScene();
      recipients.forEach(rec => {
        if (rec._pendingSelfHeal > 0) {
          spawnPopup(document.querySelector(`.enemy-slot[data-uid="${rec.uid}"]`), `+${rec._pendingSelfHeal} HP!`, COMBAT_POPUP_COLORS.heal);
          rec._pendingSelfHeal = 0;
        }
      });
      setTimeout(() => nextActor(enemy), delayMs(700));
      return;
    }

    const targets = targetType === "All_Heroes"
      ? aliveHeroes
      : [pickEnemySingleTarget(aliveHeroes)].filter(Boolean);

    const targetLogLines = [];
    targets.forEach(target => {
      target.side = "HERO";
      const prevHp = Number(target.hp || 0);
      const prevShield = Number(target.shieldHp || 0);
      let totalDmg = 0;
      let anyCrit = false;
      for (let h = 0; h < hits; h++) {
        if (target.hp <= 0) break;
        const res = calculateDamage({
          mult: mult || 1.0,
          atkStat: isMagical ? Number(enemy.matk || 12) : Number(enemy.atk || 12),
          defStat: isMagical ? Number(target.mres || 10) : Number(target.def || 10),
          atkElem: abElem,
          defElem: target.primary_element,
          attackerUnit: enemy,
          targetUnit: target,
          isMagical,
          isSkill: Boolean(chosenAbility),
          synergyRole: "None",
          accBonus: Number((chosenAbility && chosenAbility.accuracy_bonus) || 0),
          attackerAcc: Number(enemy.acc || 8)
        });
        totalDmg += res.dmg;
        if (res.isCrit) anyCrit = true;
        const net = absorbWithShield(target, res.dmg);
        target.hp = Math.max(0, (target.hp || 0) - net);
        addLimitGauge(target, res.isCrit ? 20 : 10);
      }

      const hpLost = Math.max(0, prevHp - Number(target.hp || 0));
      const shieldAbsorbed = Math.max(0, prevShield - Number(target.shieldHp || 0));
      let revived = false;

      const tSetProf = getHeroSetProfile(target);
      if (totalDmg === 0) {
        const whiteoutHero = anyLivingAllyHasSetFlag("soveWhiteoutCounter");
        if (whiteoutHero && enemy.hp > 0) {
          const shardDmg = Math.max(1, Math.round((whiteoutHero.matk || 25) * 0.35));
          enemy.hp = Math.max(0, enemy.hp - absorbWithShield(enemy, shardDmg, false));
          addLimitGauge(whiteoutHero, 6);
          spawnPopup(document.querySelector(`.enemy-slot[data-uid="${enemy.uid}"]`), `-${shardDmg} SHARD! ❄️`, COMBAT_POPUP_COLORS.dot, 1);
          logCombat(`❄️ Sovereign Whiteout counters ${enemy.name}'s miss for -${shardDmg} HP (+6 LB)!`);
        }
        if (tSetProf.partyEvaAuraFlat > 0) {
          target.mp = Math.min(target.maxMp, (target.mp || 0) + Math.max(1, Math.round(target.maxMp * 0.10)));
          addLimitGauge(target, 8);
        }
      }
      if (totalDmg > 0) {
        target._wasHitSinceLastTurn = true;
        target._hitTakenStacksRound = Number(target._hitTakenStacksRound || 0) + hits;
        if (tSetProf.hitTakenLbFlat > 0) addLimitGauge(target, tSetProf.hitTakenLbFlat * hits);
        if (tSetProf.thornsReflectPct > 0 && enemy.hp > 0 && (prevShield > 0 || tSetProf.thornsReflectPct >= 0.30)) {
          const refDmg = Math.max(1, Math.round(totalDmg * tSetProf.thornsReflectPct));
          enemy.hp = Math.max(0, enemy.hp - absorbWithShield(enemy, refDmg, false));
          spawnPopup(document.querySelector(`.enemy-slot[data-uid="${enemy.uid}"]`), `-${refDmg} THORNS! ⚡`, COMBAT_POPUP_COLORS.dot, 1);
          logCombat(`⚡ Tectonic Thorns reflects -${refDmg} DMG back onto ${enemy.name}!`);
        }
        if (shieldAbsorbed > 0 && tSetProf.shieldAbsorbCounterPct > 0 && enemy.hp > 0) {
          const gCounter = Math.max(1, Math.round((target.atk || 20) * tSetProf.shieldAbsorbCounterPct));
          enemy.hp = Math.max(0, enemy.hp - absorbWithShield(enemy, gCounter, false));
          logCombat(`🪨 Granite Counter slams ${enemy.name} for -${gCounter} Earth DMG!`);
        }
        const malRiposteAmp = 1 + Number(tSetProf.masteredWeaponAmpPct || 0);
        // Mal Neon Protocol (T13-S): 50% physical-only counterattack (max 1x per enemy attack)
        if (!isMagical && hasNeonWeapon(target, "WPN_MAL_T13S") && enemy.hp > 0 && Math.random() < Math.min(0.80, 0.50 * malRiposteAmp)) {
          const cDmg = Math.max(1, Math.round(Number(target.atk || 20) * 0.75 * 1.5 * malRiposteAmp));
          const ebHp = enemy.hp;
          enemy.hp = Math.max(0, ebHp - absorbWithShield(enemy, cDmg, false));
          applyStatus(enemy, "sts_burn", 2, target.atk, target);
          addLimitGauge(target, 10);
          spawnPopup(document.querySelector(`.enemy-slot[data-uid="${enemy.uid}"]`), `-${Math.max(0, ebHp - enemy.hp) || cDmg} RIPOSTE!`, COMBAT_POPUP_COLORS.dmg, 1);
          logCombat(`⚔️ Overclocked Riposte! ${target.name} counters ${enemy.name} for -${Math.max(0, ebHp - enemy.hp) || cDmg} Crit DMG (+10 LB, [Burn])!`);
        }
        if (String(target.weaponId || "").toUpperCase() === "WPN_BEEFSTEW_T14" && enemy.hp > 0) {
          const thorns = Math.max(1, Math.round(totalDmg * 0.25));
          enemy.hp = Math.max(1, enemy.hp - thorns);
        }
      }
      if (totalDmg > 0 && String(abElem).toLowerCase() === "lightning") {
        const mpConv = getHeroRelicHookSum(target, "lightning_dmg_to_mp_pct");
        if (mpConv > 0) target.mp = Math.min(target.maxMp, (target.mp || 0) + Math.max(1, Math.round(totalDmg * mpConv)));
      }
      if (target.hp > 0 && target.hp <= target.maxHp * 0.35 && !target._umbralShieldUsed) {
        const lowShieldPct = getHeroRelicHookSum(target, "low_hp_shield_pct");
        if (lowShieldPct > 0) {
          target._umbralShieldUsed = true;
          const shGain = Math.max(1, Math.round(target.maxHp * lowShieldPct));
          target.shieldHp = (target.shieldHp || 0) + shGain;
          logCombat(`🌑 Umbral Shroud Cowl cloaks ${target.name} in a +${shGain} HP Shield!`);
        }
      }
      if (target.hp <= 0) {
        const cheatHpPct = getHeroRelicHookSum(target, "cheat_death_hp_pct");
        const mods = (sd && sd.pendingModifiers) || {};
        if (!target._neonAutoResUsed && hasNeonWeapon(target, "WPN_LAMBCHOP_T13S")) {
          target._neonAutoResUsed = true;
          target.hp = Number(target.maxHp || 100);
          target.mp = Number(target.maxMp || 50);
          target.stance = "idle";
          revived = true;
          logCombat(`🌙 System Restore! ${target.name} auto-revives to 100% HP & MP!`);
        } else if (!target._cheatDeathUsed && cheatHpPct > 0) {
          target._cheatDeathUsed = true;
          target.hp = Math.max(1, Math.round(target.maxHp * cheatHpPct));
          target.stance = "idle";
          revived = true;
          applyStatus(enemy, "sts_burn", 3, target.atk || 18);
          if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("CHEAT_DEATH");
          logCombat(`🔥 Phoenix Ember Heart saves ${target.name} from lethal damage (${target.hp} HP) and scorches ${enemy.name}!`);
        } else if (!state.tenthEclipseReviveUsed && window.OtherRealm && window.OtherRealm.partyHasMythicRelic("rel_36", sd)) {
          state.tenthEclipseReviveUsed = true;
          (sd.party || []).forEach(ally => {
            ally.hp = Number(ally.maxHp || 100);
            ally.mp = Number(ally.maxMp || 50);
            ally.stance = "idle";
          });
          revived = true;
          const voidBlast = Math.max(40, Math.round((target.matk || target.atk || 40) * 2.5));
          state.enemies.forEach(foe => {
            if (foe.hp > 0) foe.hp = Math.max(0, foe.hp - absorbWithShield(foe, voidBlast, true));
          });
          if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("CHEAT_DEATH");
          logCombat(`🌀 Heart of the Tenth Eclipse erupts! Full party revived to 100% HP/MP and all foes blasted for -${voidBlast} Void DMG!`);
        } else if (!target._setCheatDeathUsed && tSetProf.cheatDeathSave) {
          target._setCheatDeathUsed = true;
          const sv = tSetProf.cheatDeathSave;
          target.hp = Math.max(1, Math.round(target.maxHp * (sv.hpPct || 0.01)));
          if (sv.shieldPct > 0) target.shieldHp = (target.shieldHp || 0) + Math.round(target.maxHp * sv.shieldPct);
          if (sv.partyShieldPct > 0) {
            (sd.party || []).forEach(ally => {
              if ((ally.hp || 0) > 0) ally.shieldHp = (ally.shieldHp || 0) + Math.round(ally.maxHp * sv.partyShieldPct);
            });
          }
          if (sv.lbGain > 0) addLimitGauge(target, sv.lbGain);
          if (sv.forceNat20 && sd && sd.pendingModifiers) sd.pendingModifiers.forcedNat20NextAttack = true;
          target.stance = "idle";
          revived = true;
          if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("CHEAT_DEATH");
          logCombat(`🌟 ${sv.label}! ${target.name} defies death (${target.hp}/${target.maxHp} HP)!`);
        } else if (!state._mealAutoReviveUsed && Number(getMealStats().auto_revive_hp_pct || 0) > 0) {
          state._mealAutoReviveUsed = true;
          const revFrac = Math.min(1, Number(getMealStats().auto_revive_hp_pct || 50) / 100);
          target.hp = Math.max(1, Math.round(target.maxHp * revFrac));
          target.stance = "idle";
          revived = true;
          if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("CHEAT_DEATH");
          logCombat(`🍲 Sovereign's Feast revives ${target.name} at ${target.hp}/${target.maxHp} HP!`);
        } else if (mods.autoReviveNextBattle) {
          mods.autoReviveNextBattle = false;
          target.hp = Math.max(1, Math.round(target.maxHp * 0.50));
          target.stance = "idle";
          revived = true;
          if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("CHEAT_DEATH");
          logCombat(`🔥 Phoenix Spark revives ${target.name} at 50% HP (${target.hp}/${target.maxHp} HP)!`);
        } else {
          target.stance = "ko";
          state.anyHeroKodThisBattle = true;
          if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("HERO_KO");
        }
      } else if (totalDmg > 0) {
        setHeroStance(target, "hurt", 520);
      }

      let inflictedStatus = "";
      if (totalDmg > 0 && target.hp > 0 && chosenAbility) {
        if (chosenAbility.stripPositiveBuff && Array.isArray(target.statuses)) {
          const pIdx = target.statuses.findIndex(st => POSITIVE_STATUS_IDS.includes(st.id) && st.id !== "sts_null_ward");
          if (pIdx >= 0) {
            const stripped = target.statuses.splice(pIdx, 1)[0];
            inflictedStatus += ` (Stripped ${stripped.name}!)`;
          }
        }
        if (chosenAbility.status_id && chosenAbility.status_id !== "none") {
          const sChance = Number(chosenAbility.status_chance ?? 0.5);
          if (Math.random() < sChance) {
            const dur = Number(chosenAbility.status_duration || 2);
            applyStatus(target, chosenAbility.status_id, dur, enemy.atk);
            inflictedStatus += ` +${chosenAbility.status_id.replace(/^sts_/, "")} (${dur}t)`;
          }
        }
        if (chosenAbility.secondary_status_id && Math.random() < 0.60) {
          applyStatus(target, chosenAbility.secondary_status_id, Number(chosenAbility.secondary_status_dur || 2), enemy.atk);
          inflictedStatus += ` +${chosenAbility.secondary_status_id.replace(/^sts_/, "")}`;
        }
      }

      target._pendingHitPopup = totalDmg === 0
        ? { text: "MISS!", color: COMBAT_POPUP_COLORS.miss }
        : { text: `-${hpLost > 0 ? hpLost : totalDmg} HP!`, color: COMBAT_POPUP_COLORS.dmg };

      if (totalDmg === 0) {
        targetLogLines.push(`${target.name}: EVADED (${abElem})`);
      } else {
        const shownDelta = hpLost > 0 ? hpLost : totalDmg;
        const shieldTxt = shieldAbsorbed > 0 ? ` (-${shieldAbsorbed} Shield)` : "";
        const critTxt = anyCrit ? " [CRIT]" : "";
        const koTxt = (!revived && target.hp <= 0) ? ` 💀 ${target.name} is KO'd! (0/${target.maxHp} HP)` : ` (${target.hp}/${target.maxHp} HP)`;
        targetLogLines.push(`${target.name}: -${shownDelta} HP!${shieldTxt}${critTxt}${inflictedStatus}${koTxt}`);
      }
    });

    if (chosenAbility && (Number(chosenAbility.lifestealPct || 0) > 0 || Number(chosenAbility.siphonShieldPct || 0) > 0) && enemy.hp > 0) {
      const sumDealt = targets.reduce((acc, t) => acc + (t._pendingHitPopup && t._pendingHitPopup.color === COMBAT_POPUP_COLORS.dmg ? (parseInt(String(t._pendingHitPopup.text).replace(/\D+/g, ""), 10) || 0) : 0), 0);
      if (sumDealt > 0) {
        let gainedMimHp = 0;
        let gainedMimShield = 0;
        if (Number(chosenAbility.lifestealPct || 0) > 0) {
          const beforeMimHp = enemy.hp;
          const leechHeal = Math.max(1, Math.round(sumDealt * Number(chosenAbility.lifestealPct)));
          enemy.hp = Math.min(enemy.maxHp, beforeMimHp + leechHeal);
          gainedMimHp = Math.max(0, enemy.hp - beforeMimHp) || leechHeal;
        }
        if (Number(chosenAbility.siphonShieldPct || 0) > 0) {
          const minFloor = Math.round((enemy.maxHp || 100) * Number(chosenAbility.siphonMinShieldMaxHpPct || 0.12));
          gainedMimShield = Math.max(minFloor, Math.round(sumDealt * Number(chosenAbility.siphonShieldPct)));
          enemy.shieldHp = (enemy.shieldHp || 0) + gainedMimShield;
        }
        setTimeout(() => {
          const eSlot = document.querySelector(`.enemy-slot[data-uid="${enemy.uid}"]`);
          if (gainedMimHp > 0) spawnPopup(eSlot, `+${gainedMimHp} HP!`, COMBAT_POPUP_COLORS.heal);
          if (gainedMimShield > 0) spawnPopup(eSlot, `+${gainedMimShield} SHIELD!`, "#38bdf8", 1);
        }, 120);
        const siphonBits = [];
        if (gainedMimHp > 0) siphonBits.push(`+${gainedMimHp} HP`);
        if (gainedMimShield > 0) siphonBits.push(`+${gainedMimShield} Shield`);
        if (siphonBits.length) targetLogLines.push(`${enemy.name} siphons ${siphonBits.join(" & ")}!`);
      }
    }

    logCombat(`${enemy.name} uses ${abName}! -> ${targetLogLines.join(" • ")}`);
    renderCombatScene();
    targets.forEach(target => {
      if (target._pendingHitPopup) {
        const heroCard = document.querySelector(`.hero-slot[data-hero-id="${target.id}"]`);
        spawnPopup(heroCard, target._pendingHitPopup.text, target._pendingHitPopup.color);
        if (target._pendingHitPopup.color === COMBAT_POPUP_COLORS.dmg) {
          spawnTargetVfx(heroCard, isMagical ? "spell" : "slash", abElem || enemy.element || "Fire");
          if (typeof window.tryPlayCustomSfxMp3 === "function") {
            window.tryPlayCustomSfxMp3(isMagical ? "sfx_enemy_spell" : "sfx_enemy_phys", () => playHitConfirmSfx(false, false));
          } else {
            playHitConfirmSfx(false, false);
          }
        }
        target._pendingHitPopup = null;
      }
    });
    setTimeout(() => nextActor(enemy), delayMs(700));
  }

  function handleVictory() {
    state.active = false;
    state.phase = "VICTORY";
    if (window.AudioEngine) {
      if (typeof window.AudioEngine.resumeAllContexts === "function") window.AudioEngine.resumeAllContexts();
      if (typeof window.AudioEngine.play === "function") window.AudioEngine.play("victory", { loop: true });
    }
    closeAllMenus();
    const sd = getSave();
    decrementPendingEncounterModifiers();
    if (window.CookingSystem && typeof window.CookingSystem.consumeFightBuff === "function") {
      if (window.OtherRealm && typeof window.OtherRealm.partyHasOrinTeacup === "function" && window.OtherRealm.partyHasOrinTeacup(getSave())) {
        logCombat("☕ Cup of Orin's Tea keeps your Hearth Meal warm for the next battle!");
      } else {
        window.CookingSystem.consumeFightBuff();
      }
    }

    const beefHero = sd && Array.isArray(sd.party) ? sd.party.find(h => String(h.id || "").toLowerCase() === "beefstew") : null;
    const beefstewFullWithShield = Boolean(beefHero && (beefHero.hp || 0) >= (beefHero.maxHp || 1) && (beefHero.shieldHp || 0) > 0);
    if (window.AchievementSystem && typeof window.AchievementSystem.recordBattleVictory === "function") {
      window.AchievementSystem.recordBattleVictory({
        encounterType: state.type,
        superbossId: state.superbossId,
        boardIndex: state.boardIndex,
        enemyCount: state.enemies.length,
        rounds: state.round,
        anyHeroKod: state.anyHeroKodThisBattle,
        beefstewFullWithShield
      });
    }

    if (sd && Array.isArray(sd.party)) {
      sd.party.forEach(h => {
        if ((h.hp || 0) <= 0) h.hp = 1;
        h.statuses = [];
        h.shieldHp = 0;
        h.defending = false;
        h.stance = "victory";
      });
    }
    renderCombatScene();

    const totalXp = state.enemies.reduce((sum, e) => sum + Number(e.xp_reward || 20), 0);
    const rawGold = state.enemies.reduce((sum, e) => sum + Number(e.gold_reward || 15), 0);
    const wyrmGoldMult = (window.OtherRealm && window.OtherRealm.partyHasMythicRelic("rel_34", sd)) ? 2 : 1;
    const cpGold = getCosmeticPassives();
    const rubyBonusMult = cpGold.rubyGainPct ? (1 + Number(cpGold.rubyGainPct) / 100) : 1.0;
    const totalGold = Math.round(rawGold * wyrmGoldMult * rubyBonusMult);

    const primaryLootTable = state.enemies[0] ? state.enemies[0].loot_table_id : `DROP_B${state.boardIndex}_MOB`;

    const finishAndExit = () => {
      if (sd && Array.isArray(sd.party)) {
        sd.party.forEach(h => { h.stance = "idle"; });
      }
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
      const isRealmBossClear = state.type === "BOSS" && typeof state.onVictory === "function";
      if (!isRealmBossClear) {
        if (typeof window.setScreen === "function") window.setScreen("BOARD");
      } else {
        const uiCombatEl = document.getElementById("ui-combat");
        if (uiCombatEl) uiCombatEl.style.display = "none";
      }
      if (window.OtherRealm && typeof window.OtherRealm.evaluatePostCombatTriggers === "function") {
        window.OtherRealm.evaluatePostCombatTriggers({
          encounterType: state.type,
          boardIndex: state.boardIndex,
          usedHyperLimit: state.usedHyperLimitThisBattle,
          anyHeroKod: state.anyHeroKodThisBattle,
          primerDetonations: state.primerDetonationsThisBattle
        });
      }
      if (typeof state.onVictory === "function") state.onVictory();
    };

    if (state.type === "BOSS") {
      const bossUnit = state.enemies[0];
      const bSpecDef = resolveRealmBossVoiceSpec(bossUnit, state.boardIndex);
      if (bSpecDef.textDefeat && bossUnit) {
        logCombat(`🗣️ ${bossUnit.name}: "${bSpecDef.textDefeat}"`);
        showActionCallout(`"${bSpecDef.textDefeat}"`);
      }
      if (bSpecDef.voiceDefeat && typeof window.playVoiceLine === "function") {
        window.playVoiceLine(bSpecDef.voiceDefeat);
      }
    }

    if (state.type === "SUPERBOSS" && window.OtherRealm && typeof window.OtherRealm.grantSuperbossVictoryRewards === "function") {
      const sbDefLine = getSuperbossLine(state.superbossId, "DEFEAT");
      const sbName = (state.enemies[0] && state.enemies[0].name) || "Sovereign";
      if (sbDefLine) { logCombat(`🗣️ ${sbName}: "${sbDefLine}"`); showActionCallout(`"${sbDefLine}"`); }
      if (typeof window.playVoiceLine === "function") {
        const defPrefix = SB_LINE_PREFIX[String(state.superbossId || "").toLowerCase()];
        if (defPrefix) window.playVoiceLine(`${defPrefix}_DEFEAT`, { matchText: sbDefLine });
      }
      playSuperbossCutin(state.superbossId, "defeat", `${sbName} — Conquered!`, () => {
        waitForActiveVoice(() => {
          window.OtherRealm.grantSuperbossVictoryRewards(state.superbossId, finishAndExit);
        });
      });
      return;
    }

    const attachLootBattleSummaryPanel = () => {
      const lootModal = document.getElementById("modal-loot");
      if (!lootModal) return;
      const body = lootModal.querySelector(".modal-body");
      const claimBtn = document.getElementById("btn-loot-claim");
      if (!body) return;
      let panel = document.getElementById("loot-battle-summary-panel");
      if (panel) panel.remove();
      const lines = (Array.isArray(state.battleLogHistory) && state.battleLogHistory.length > 0)
        ? state.battleLogHistory.slice()
        : Array.from(document.querySelectorAll("#combat-log .combat-log-line")).map(n => n.textContent || "").filter(Boolean);
      panel = document.createElement("div");
      panel.id = "loot-battle-summary-panel";
      panel.className = "loot-battle-log-wrap";
      const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      panel.innerHTML = `
        <div class="loot-battle-log-head">
          <span>📜 BATTLE SUMMARY (${state.round} Round${state.round === 1 ? "" : "s"}${state.primerDetonationsThisBattle ? ` • ${state.primerDetonationsThisBattle} Combo${state.primerDetonationsThisBattle === 1 ? "" : "s"}` : ""})</span>
          <span style="color:#86efac;">+${totalXp} XP • ◆ +${totalGold}</span>
        </div>
        <div class="loot-battle-log-list">
          ${lines.length ? lines.map(l => `<div>${esc(l)}</div>`).join("") : `<div>Victory achieved!</div>`}
        </div>
      `;
      if (claimBtn && claimBtn.parentNode === body) {
        body.insertBefore(panel, claimBtn);
      } else {
        body.appendChild(panel);
      }
      const listEl = panel.querySelector(".loot-battle-log-list");
      if (listEl) listEl.scrollTop = listEl.scrollHeight;
    };

    const wrappedFinishAndExit = () => {
      const p = document.getElementById("loot-battle-summary-panel");
      if (p) p.remove();
      finishAndExit();
    };

    if (window.LootSystem && typeof window.LootSystem.grantCombatSpoils === "function") {
      window.LootSystem.grantCombatSpoils({
        encounterType: state.type,
        boardIndex: state.boardIndex,
        lootTableId: primaryLootTable,
        xpGained: totalXp,
        goldGained: totalGold,
        onClose: wrappedFinishAndExit
      });
      attachLootBattleSummaryPanel();
      requestAnimationFrame(attachLootBattleSummaryPanel);
    } else {
      if (sd) sd.rubies = (sd.rubies || 0) + totalGold;
      if (typeof window.grantPartyXp === "function") window.grantPartyXp(totalXp, { source: "battle" });
      window.showToast(`🏆 Victory! +${totalXp} XP, +${totalGold} Rubies`);
      finishAndExit();
    }
  }

  function handleDefeat() {
    if (window.AchievementSystem && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("PARTY_WIPE");
    state.active = false;
    state.phase = "DEFEAT";
    if (window.AudioEngine && typeof window.AudioEngine.play === "function") {
      window.AudioEngine.play("defeat");
    }
    closeAllMenus();
    const sd = getSave();

    if (state.type === "SUPERBOSS" && window.OtherRealm && typeof window.OtherRealm.restorePartyAfterRiftDefeat === "function") {
      window.OtherRealm.restorePartyAfterRiftDefeat();
      window.showToast("🌀 Ejected from The Other Realm! Pre-rift HP & MP restored (battle consumables used remain spent).");
      if (typeof window.setScreen === "function") window.setScreen("BOARD");
      const wasOrin = String(state.superbossId || "").toLowerCase() === "sb_00_orin";
      setTimeout(() => {
        if (window.OtherRealm && typeof window.OtherRealm.openHubModal === "function") {
          window.OtherRealm.openHubModal();
          if (wasOrin && typeof window.OtherRealm.openOrinHutView === "function") {
            setTimeout(() => window.OtherRealm.openOrinHutView(), 90);
          }
        }
      }, 220);
      if (typeof state.onDefeat === "function") state.onDefeat();
      return;
    }

    decrementPendingEncounterModifiers();
    if (window.CookingSystem && typeof window.CookingSystem.consumeFightBuff === "function") {
      if (window.OtherRealm && typeof window.OtherRealm.partyHasOrinTeacup === "function" && window.OtherRealm.partyHasOrinTeacup(getSave())) {
        logCombat("☕ Cup of Orin's Tea keeps your Hearth Meal warm for the next battle!");
      } else {
        window.CookingSystem.consumeFightBuff();
      }
    }

    if (sd) {
      sd.tileIndex = 1;
      (sd.party || []).forEach(h => {
        h.hp = Number(h.maxHp || 100);
        h.mp = Number(h.maxMp || 50);
        h.statuses = [];
        h.shieldHp = 0;
        h.defending = false;
        h.stance = "idle";
      });
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    }

    const exitToBoardAfterWipe = () => {
      if (typeof window.setScreen === "function") window.setScreen("BOARD");
      if (typeof state.onDefeat === "function") state.onDefeat();
    };

    let defModal = document.getElementById("modal-party-defeat");
    if (!defModal) {
      defModal = document.createElement("div");
      defModal.id = "modal-party-defeat";
      defModal.className = "modal-backdrop";
      defModal.style.cssText = "position:fixed;inset:0;z-index:130;background:rgba(5,8,17,0.92);display:none;align-items:center;justify-content:center;padding:14px;";
      defModal.innerHTML = `
        <div class="modal-card" style="position:relative;max-width:420px;width:100%;overflow:hidden;border-color:#a855f7;">
          <video id="defeat-recovery-video" autoplay loop muted playsinline webkit-playsinline preload="auto" style="width:100%;max-height:240px;object-fit:cover;display:none;background:#050811;">
            <source src="assets/videos/orin_defeat_loop.mp4" type="video/mp4" />
          </video>
          <div class="modal-header" style="background:linear-gradient(90deg,#1e1b4b,#3b0764);">
            <span>🌙 ORIN'S SANCTUARY — RECOVERED</span>
          </div>
          <div class="modal-body" style="text-align:center;gap:10px;">
            <div style="display:flex;justify-content:center;gap:10px;align-items:center;">
              <img id="defeat-lambchop-tap" src="assets/heroes/portraits/portrait_lambchop.png" alt="Lambchop" title="Tap Lambchop" style="width:62px;height:62px;border-radius:12px;border:2px solid #c084fc;cursor:pointer;object-fit:cover;box-shadow:0 0 14px rgba(192,132,252,0.45);touch-action:manipulation;" />
              <div style="text-align:left;flex:1;">
                <div style="font-size:0.74rem;font-weight:900;color:#fde047;">HP &amp; MP 100% RESTORED!</div>
                <div id="defeat-orin-line" style="font-size:0.75rem;color:#e2e8f0;font-style:italic;line-height:1.35;margin-top:3px;"></div>
              </div>
            </div>
            <p class="modal-desc" style="font-size:0.73rem;color:#94a3b8;">Retreated safely to Tile 1 of the current board with all Rubies, XP, and Armory gear intact.</p>
            <button type="button" id="btn-defeat-return-board" class="title-btn gold">RETURN TO BOARD ▶</button>
          </div>
        </div>
      `;
      document.body.appendChild(defModal);
      const lmbImg = defModal.querySelector("#defeat-lambchop-tap");
      if (lmbImg) {
        let _cd = false;
        lmbImg.addEventListener("pointerdown", () => {
          if (_cd) return;
          _cd = true;
          setTimeout(() => { _cd = false; }, 1400);
          if (typeof window.showToast === "function") {
            window.showToast('🌙 Lambchop: "I\'m not gonna kill you, but I don\'t have to save you, either."');
          }
        });
      }
    }

    const defVid = defModal.querySelector("#defeat-recovery-video");
    if (defVid) {
      defVid.onloadeddata = () => { defVid.style.display = "block"; };
      defVid.onerror = () => { defVid.style.display = "none"; };
      defVid.play().catch(() => {});
    }
    const orinWipeFallbacks = [
      "Easy now—breathe. My owl dragged the four of you back before the rift could close. Drink something warm and try that board again.",
      "You're intact, your Ruby pouch is still tied shut, and Beefstew is already eyeing my rug. Call it a tactical rehearsal."
    ];
    const wipeId = Math.random() < 0.5 ? "ORIN_WIPE_01" : "ORIN_WIPE_02";
    const wipeLine = typeof window.getDialogueLine === "function"
      ? window.getDialogueLine(wipeId, orinWipeFallbacks[wipeId === "ORIN_WIPE_01" ? 0 : 1])
      : orinWipeFallbacks[0];
    const lineEl = defModal.querySelector("#defeat-orin-line");
    if (lineEl) lineEl.textContent = `"${wipeLine}"`;
    if (typeof window.playVoiceLine === "function") window.playVoiceLine(wipeId, { matchText: wipeLine, speakerHint: "orin" });
    const retBtn = defModal.querySelector("#btn-defeat-return-board");
    if (retBtn) {
      retBtn.onclick = () => {
        if (defVid) { try { defVid.pause(); } catch (_) {} }
        defModal.style.display = "none";
        exitToBoardAfterWipe();
      };
    }
    defModal.style.display = "flex";
  }

  // ==================== STREAMLINED ACTION MENU TREE ====================
  function updateTurnBanner(hero) {
    const turnBanner = document.getElementById("combat-turn-banner");
    if (!turnBanner || !hero) return;
    const aliveCount = state.enemies.filter(e => e.hp > 0).length;
    const tgt = ensureValidTarget();
    const tgtHint = aliveCount > 1 && tgt ? ` • Target: ${tgt.name}` : "";
    turnBanner.textContent = `Round ${state.round} • ${hero.name}'s Turn${tgtHint}`;
  }

  function showHeroActionMenu(hero) {
    updateTurnBanner(hero);
    const dock = document.getElementById("combat-commands");
    if (!dock) return;
    dock.classList.remove("hidden");
    dock.style.display = "flex";
    dock.style.visibility = "visible";
    dock.style.opacity = "1";
    dock.className = "combat-command-dock root-single";
    dock.innerHTML = `
      <button type="button" id="btn-combat-action" class="cmd-btn action-main">⚡ ACTION</button>
    `;
    const actBtn = document.getElementById("btn-combat-action");
    if (actBtn) {
      actBtn.onclick = () => {
        if (state.menuMode && state.menuMode !== "ROOT") {
          closeAllMenus();
          showHeroActionMenu(hero);
          return;
        }
        state.menuMode = "ACTION";
        showActionListMenu(hero);
      };
    }

    if (!state.menuMode || state.menuMode === "ROOT") {
      state.menuMode = "ROOT";
      hideActionMenuHost();
      return;
    }

    if (state.menuMode === "ACTION") {
      showActionListMenu(hero);
    } else if (state.menuMode === "ATTACK") {
      showAttackSubMenu(hero);
    } else if (state.menuMode === "SPELLS") {
      showSpellsSubMenu(hero);
    } else if (state.menuMode === "LIMIT") {
      showLimitSubMenu(hero);
    } else if (state.menuMode === "ITEMS") {
      showItemsSubMenu(hero);
    } else if (state.menuMode === "ENEMY_TARGET" && state.pendingEnemyAction) {
      showEnemyTargetPicker(hero, state.pendingEnemyAction);
    } else if (state.menuMode === "ALLY_TARGET" && state.pendingAllyAction) {
      const p = state.pendingAllyAction;
      if (p.kind === "SPELL") {
        showAllyTargetPicker(hero, {
          title: `Select Ally for ${p.spell.name}`,
          allowKo: p.spell.id === "spl_lmb_drk_04",
          onSelect: (ally) => {
            hero.mp -= p.spell.mpCost;
            closeAllMenus();
            hero.stance = p.spell.stanceAnim || "cast";
            renderCombatScene();
            triggerHeroFlash(hero);
            playSpellCastSfx(p.spell.element);
            setHeroStance(hero, p.spell.stanceAnim || "cast", 780);
            applyAllyHealOrBuff(hero, p.spell, ally);
          },
          onBack: () => {
            state.menuMode = "SPELLS";
            state.pendingAllyAction = null;
            showSpellsSubMenu(hero);
          }
        });
      } else if (p.kind === "ITEM") {
        showAllyTargetPicker(hero, {
          title: `Use ${p.itemName} on Who?`,
          allowKo: Boolean(p.allowKo),
          onSelect: (ally) => applyConsumableToAlly(hero, p.itemId, p.itemName, ally),
          onBack: () => {
            state.menuMode = "ITEMS";
            state.pendingAllyAction = null;
            showItemsSubMenu(hero);
          }
        });
      }
    }
  }

  function showActionListMenu(hero) {
    const win = getActionMenuHost();
    if (!win) return;
    win.className = "combat-action-floating-window tree-list";

    const silenced = hasStatus(hero, "sts_silence");
    const canLimit = Number(hero.lb || 0) >= 100;
    const canFlee = state.type !== "BOSS" && state.type !== "SUPERBOSS";
    const eqSum = getHeroEquippedSummonRow(hero);
    const sumCost = eqSum ? getEffectiveSummonMpCost(hero, eqSum) : 0;
    const sumUsed = Boolean(hero._summonUsedThisBattle);
    const sumEnoughMp = eqSum ? Number(hero.mp || 0) >= sumCost : false;
    const canSummon = Boolean(eqSum && !silenced && !sumUsed && sumEnoughMp);
    const sumDesc = !eqSum
      ? "No Summon Stone attuned (equip in Armory or Bag)."
      : (sumUsed
          ? `${eqSum.summon_name} already answered your call this battle.`
          : (silenced
              ? "Silenced — cannot invoke Astral Call."
              : (!sumEnoughMp
                  ? `Requires ${sumCost} MP (${hero.mp}/${hero.maxMp} MP) • ${eqSum.call_name}.`
                  : `${eqSum.summon_name}: ${eqSum.call_name} (${sumCost} MP • ${eqSum.element} AoE, 1×/battle).`)));

    win.innerHTML = `
      <div class="menu-sub-header">
        <span>${hero.name} — Choose Action</span>
        <button type="button" class="menu-mini-back" id="btn-back-root">✕ CLOSE</button>
      </div>
      <button type="button" class="menu-choice-btn atk" id="act-1-attack">
        <span class="mc-title">1. Attack</span>
        <span class="mc-desc">Choose between Regular Strike or high-accuracy strike.</span>
      </button>
      <button type="button" class="menu-choice-btn skill" id="act-2-spells" ${silenced ? "disabled" : ""}>
        <span class="mc-title">2. Spells</span>
        <span class="mc-desc">${silenced ? "Silenced — cannot cast MP spells." : "Cast elemental magic, heals, primers, or detonators."}</span>
      </button>
      <button type="button" class="menu-choice-btn limit" id="act-3-limit" ${!canLimit ? "disabled" : ""}>
        <span class="mc-title">3. Limit</span>
        <span class="mc-desc">${canLimit ? `Unleash charged Limit tiers (${hero.lb}/300 gauge).` : `Requires 100+ Limit Gauge (${hero.lb}/300).`}</span>
      </button>
      <button type="button" class="menu-choice-btn summon" id="act-4-summon" style="border-left:3px solid #e879f9;" ${!canSummon ? "disabled" : ""}>
        <span class="mc-title">4. Summon ${eqSum ? `<em class="mc-meta">${sumUsed ? "SPENT" : `${sumCost} MP • ${eqSum.element}`}</em>` : ""}</span>
        <span class="mc-desc">${sumDesc}</span>
      </button>
      <button type="button" class="menu-choice-btn def" id="act-5-defend">
        <span class="mc-title">5. Defend</span>
        <span class="mc-desc">Halve incoming damage this round &amp; gain +10 LB / +4 MP.</span>
      </button>
      <button type="button" class="menu-choice-btn item" id="act-6-items">
        <span class="mc-title">6. Items</span>
        <span class="mc-desc">Use battle potions, elixirs, revives, or tactical items.</span>
      </button>
      <button type="button" class="menu-choice-btn flee" id="act-7-flee" ${!canFlee ? "disabled" : ""}>
        <span class="mc-title">7. Flee</span>
        <span class="mc-desc">${canFlee ? "Retreat from this encounter back to the board." : (state.type === "SUPERBOSS" ? "Cannot flee from an Other Realm Sovereign." : "Cannot flee from a Realm Boss.")}</span>
      </button>
    `;

    document.getElementById("btn-back-root").onclick = () => {
      closeAllMenus();
      showHeroActionMenu(hero);
    };
    document.getElementById("act-1-attack").onclick = () => {
      state.menuMode = "ATTACK";
      showAttackSubMenu(hero);
    };
    document.getElementById("act-2-spells").onclick = () => {
      state.menuMode = "SPELLS";
      showSpellsSubMenu(hero);
    };
    document.getElementById("act-3-limit").onclick = () => {
      state.menuMode = "LIMIT";
      showLimitSubMenu(hero);
    };
    document.getElementById("act-4-summon").onclick = () => heroExecuteSummon(hero);
    document.getElementById("act-5-defend").onclick = () => heroDefend(hero);
    document.getElementById("act-6-items").onclick = () => {
      state.menuMode = "ITEMS";
      showItemsSubMenu(hero);
    };
    document.getElementById("act-7-flee").onclick = () => heroFlee(hero);
  }

  function showAttackSubMenu(hero) {
    const win = getActionMenuHost();
    if (!win) return;
    win.className = "combat-action-floating-window tree-list";

    const shortId = String(hero.id || "").toLowerCase().replace(/^hero_/, "");
    const canonicalId = `hero_${shortId}`;
    const rows = (getTables().hero_spells || []).filter(s => String(s.hero_id || "").toLowerCase() === canonicalId);
    const regRow = rows.find(s => s.action_type === "Basic_Attack");
    const accRow = rows.find(s => s.action_type === "Accurate_Attack");

    const regName = (regRow && regRow.ability_name) || "Regular Attack";
    const accName = (accRow && accRow.ability_name) || "Accuracy Attack";
    const regDesc = (regRow && (regRow.effect_summary || regRow.description || regRow.bonus_effect)) || `100% ${hero.primary_element} ATK • +15 Limit Gauge.`;
    const accDesc = (accRow && (accRow.effect_summary || accRow.description || accRow.bonus_effect)) || `50% ${hero.primary_element} ATK • +50 ACC & +10 Limit Gauge.`;

    win.innerHTML = `
      <div class="menu-sub-header">
        <span>1. Attack (${hero.name})</span>
        <button type="button" class="menu-mini-back" id="btn-back-action">◀ BACK</button>
      </div>
      <button type="button" class="menu-choice-btn atk" id="btn-atk-reg">
        <span class="mc-title">a. ${regName} <em class="mc-meta">100% DMG • +15 LB</em></span>
        <span class="mc-desc">${regDesc}</span>
      </button>
      <button type="button" class="menu-choice-btn atk" id="btn-atk-acc">
        <span class="mc-title">b. ${accName} <em class="mc-meta">50% DMG • +50 ACC</em></span>
        <span class="mc-desc">${accDesc}</span>
      </button>
    `;

    document.getElementById("btn-back-action").onclick = () => {
      state.menuMode = "ACTION";
      showActionListMenu(hero);
    };
    const promptAttackTarget = (isAcc, atkLabel) => {
      state.menuMode = "ENEMY_TARGET";
      state.pendingEnemyAction = {
        kind: "ATTACK",
        isAccurate: isAcc,
        title: `Select Target — ${atkLabel}`,
        isAoE: false,
        onConfirm: (eIdx) => {
          state.selectedTargetIdx = eIdx;
          state.pendingEnemyAction = null;
          heroExecuteBasicAttack(hero, isAcc);
        },
        onBack: () => {
          state.pendingEnemyAction = null;
          state.menuMode = "ATTACK";
          renderCombatScene();
          showAttackSubMenu(hero);
        }
      };
      renderCombatScene();
      showEnemyTargetPicker(hero, state.pendingEnemyAction);
    };
    document.getElementById("btn-atk-reg").onclick = () => promptAttackTarget(false, regName);
    document.getElementById("btn-atk-acc").onclick = () => promptAttackTarget(true, accName);
  }

  function showEnemyTargetPicker(hero, cfg) {
    const win = getActionMenuHost();
    if (!win || !cfg) return;
    win.className = "combat-action-floating-window tree-list";
    ensureValidTarget();

    const aliveEnemies = state.enemies.map((enm, idx) => ({ enm, idx })).filter(x => x.enm && x.enm.hp > 0);
    const enemyRowsHtml = cfg.isAoE
      ? `
        <button type="button" class="menu-choice-btn skill enemy-pick-confirm-aoe">
          <span class="mc-title">🎯 All Living Foes (${aliveEnemies.length}) <em class="mc-meta">CONFIRM CAST ▶</em></span>
          <span class="mc-desc">${aliveEnemies.map(x => `${x.enm.name} (${x.enm.hp}/${x.enm.maxHp} HP)`).join(" • ")}</span>
        </button>
      `
      : aliveEnemies.map(({ enm, idx }, orderIdx) => {
          const isCur = idx === state.selectedTargetIdx;
          const shTxt = (enm.shieldHp || 0) > 0 ? ` (+${enm.shieldHp} Shd)` : "";
          const prTxt = enm.primer ? ` • ⚡ Primed: ${enm.primer}` : "";
          const secTxt = enm.secondaryElement && enm.secondaryElement !== "None" ? `/${enm.secondaryElement}` : "";
          return `
            <button type="button" class="menu-choice-btn atk enemy-pick-btn ${isCur ? "selected-target-choice" : ""}" data-eidx="${idx}" style="${isCur ? "border-color:#facc15;box-shadow:0 0 10px rgba(250,204,21,0.32);" : ""}">
              <span class="mc-title">${isCur ? "▼ " : ""}${String.fromCharCode(97 + orderIdx)}. ${enm.name} <em class="mc-meta">${enm.element}${secTxt}</em></span>
              <span class="mc-desc">HP ${enm.hp}/${enm.maxHp}${shTxt}${prTxt}</span>
            </button>
          `;
        }).join("");

    win.innerHTML = `
      <div class="menu-sub-header">
        <span>${cfg.title || "Select Enemy Target"}</span>
        <button type="button" class="menu-mini-back" id="btn-enemy-target-back">◀ BACK</button>
      </div>
      <div class="modal-desc" style="font-size:0.70rem;padding:2px 4px 4px;color:#cbd5e1;">${cfg.isAoE ? "Confirm area-of-effect strike on all enemies:" : "Tap an enemy below (or tap an enemy sprite on the battlefield) to strike:"}</div>
      <div class="menu-scroll-list">${enemyRowsHtml}</div>
    `;

    const backBtn = document.getElementById("btn-enemy-target-back");
    if (backBtn) backBtn.onclick = () => { if (typeof cfg.onBack === "function") cfg.onBack(); };

    const aoeBtn = win.querySelector(".enemy-pick-confirm-aoe");
    if (aoeBtn) {
      aoeBtn.onclick = () => {
        if (typeof cfg.onConfirm === "function") cfg.onConfirm(state.selectedTargetIdx);
      };
    }
    win.querySelectorAll(".enemy-pick-btn").forEach(btn => {
      btn.onclick = () => {
        const pickedIdx = Number(btn.dataset.eidx || 0);
        state.selectedTargetIdx = pickedIdx;
        if (typeof cfg.onConfirm === "function") cfg.onConfirm(pickedIdx);
      };
    });
  }

  function showSpellsSubMenu(hero) {
    const win = getActionMenuHost();
    if (!win) return;
    win.className = "combat-action-floating-window tree-list";

    const shortId = String(hero.id || "").toLowerCase().replace(/^hero_/, "");
    const canonicalId = `hero_${shortId}`;
    const partyLv = Number((getSave() && getSave().level) || 1);

    const spells = (getTables().hero_spells || []).filter(s =>
      String(s.hero_id || "").toLowerCase() === canonicalId &&
      String(s.action_type || "") === "Spell" &&
      Number(s.unlock_level || 1) <= partyLv
    );

    const usable = spells.length > 0 ? spells : [{
      ability_id: "SPL_DEFAULT",
      ability_name: `${hero.primary_element} Strike`,
      element: hero.primary_element,
      mp_cost: 8,
      skill_mult: 1.4,
      target_type: "Single_Enemy",
      scaling_stat: "INT",
      synergy_role: "Primer",
      effect_summary: "Elemental strike that primes or detonates elemental combos."
    }];

    const itemsHtml = usable.map((sp, i) => {
      const norm = normalizeSpell(sp, hero);
      const enoughMp = (hero.mp || 0) >= norm.mpCost;
      const roleBadge = norm.synergyRole && norm.synergyRole !== "None" ? ` • ${norm.synergyRole}` : "";
      const descText = norm.summary || `${norm.element} ${norm.targetType.replace(/_/g, " ")} (${norm.mult}x ${norm.scalingStat})${roleBadge}.`;
      return `
        <button type="button" class="menu-choice-btn skill combat-sub-spell" data-sidx="${i}" ${!enoughMp ? "disabled" : ""}>
          <span class="mc-title">${String.fromCharCode(97 + i)}. ${norm.name} <em class="mc-meta">${norm.mpCost} MP • ${norm.element}${roleBadge}</em></span>
          <span class="mc-desc">${descText}</span>
        </button>
      `;
    }).join("");

    win.innerHTML = `
      <div class="menu-sub-header">
        <span>2. Spells (MP: ${hero.mp}/${hero.maxMp})</span>
        <button type="button" class="menu-mini-back" id="btn-back-action">◀ BACK</button>
      </div>
      <div class="menu-scroll-list">${itemsHtml}</div>
    `;

    document.getElementById("btn-back-action").onclick = () => {
      state.menuMode = "ACTION";
      showActionListMenu(hero);
    };
    win.querySelectorAll(".combat-sub-spell").forEach(b => {
      b.onclick = () => {
        const pickedRaw = usable[Number(b.dataset.sidx)];
        const norm = normalizeSpell(pickedRaw, hero);
        if ((hero.mp || 0) < norm.mpCost) {
          window.showToast("Not enough MP!");
          return;
        }
        const tUp = norm.targetType.toUpperCase();
        if (tUp.includes("ALLY") || tUp.includes("ALLIES") || tUp === "SELF") {
          heroCastSpell(hero, pickedRaw);
          return;
        }
        const isAoESpell = tUp.includes("ALL_ENEMIES");
        state.menuMode = "ENEMY_TARGET";
        state.pendingEnemyAction = {
          kind: "SPELL",
          rawSpell: pickedRaw,
          title: `Select Target — ${norm.name} (${norm.mpCost} MP)`,
          isAoE: isAoESpell,
          onConfirm: (eIdx) => {
            if (!isAoESpell) state.selectedTargetIdx = eIdx;
            state.pendingEnemyAction = null;
            heroCastSpell(hero, pickedRaw);
          },
          onBack: () => {
            state.pendingEnemyAction = null;
            state.menuMode = "SPELLS";
            renderCombatScene();
            showSpellsSubMenu(hero);
          }
        };
        renderCombatScene();
        showEnemyTargetPicker(hero, state.pendingEnemyAction);
      };
    });
  }

  function showLimitSubMenu(hero) {
    const win = getActionMenuHost();
    if (!win) return;
    win.className = "combat-action-floating-window tree-list";

    const opts = getHeroLimitOptions(hero);
    const rowsHtml = opts.map((o, idx) => `
      <button type="button" class="menu-choice-btn limit combat-sub-limit" data-tier="${o.tier}" ${!o.unlocked ? "disabled" : ""}>
        <span class="mc-title">${String.fromCharCode(97 + idx)}. ${o.name} <em class="mc-meta">${o.unlocked ? `READY (${o.reqGauge} LB)` : `LOCKED (${hero.lb || 0}/${o.reqGauge})`}</em></span>
        <span class="mc-desc">${o.desc}</span>
      </button>
    `).join("");

    win.innerHTML = `
      <div class="menu-sub-header">
        <span>3. Limit Break (${hero.lb || 0}/300)</span>
        <button type="button" class="menu-mini-back" id="btn-back-action">◀ BACK</button>
      </div>
      <div class="menu-scroll-list">${rowsHtml}</div>
    `;

    document.getElementById("btn-back-action").onclick = () => {
      state.menuMode = "ACTION";
      showActionListMenu(hero);
    };
    win.querySelectorAll(".combat-sub-limit").forEach(b => {
      b.onclick = () => {
        const pickedTier = Number(b.dataset.tier);
        const pickedOpt = opts.find(o => o.tier === pickedTier);
        const singleLbIds = ["LB_MAL_01", "LB_MAL_03", "LB_GEN_01", "LB_LMB_01", "LB_LMB_03"];
        const isSingleLb = Boolean(pickedOpt && singleLbIds.includes(pickedOpt.ruleId));
        if (!isSingleLb) {
          heroLimitBreak(hero, pickedTier);
          return;
        }
        state.menuMode = "ENEMY_TARGET";
        state.pendingEnemyAction = {
          kind: "LIMIT",
          tier: pickedTier,
          title: `Select Target — ${pickedOpt.name}`,
          isAoE: false,
          onConfirm: (eIdx) => {
            state.selectedTargetIdx = eIdx;
            state.pendingEnemyAction = null;
            heroLimitBreak(hero, pickedTier);
          },
          onBack: () => {
            state.pendingEnemyAction = null;
            state.menuMode = "LIMIT";
            renderCombatScene();
            showLimitSubMenu(hero);
          }
        };
        renderCombatScene();
        showEnemyTargetPicker(hero, state.pendingEnemyAction);
      };
    });
  }

  function showItemsSubMenu(hero) {
    const win = getActionMenuHost();
    if (!win) return;
    win.className = "combat-action-floating-window tree-list";

    const sd = getSave();
    const bag = (sd && sd.inventory && sd.inventory.consumables) || {};
    const entries = Object.entries(bag).filter(([id, qty]) => {
      if (Number(qty) <= 0) return false;
      const meta = (getTables().consumables || []).find(c => c.item_id === id);
      if (!meta) return true;
      return String(meta.usable_in_battle || "True").toLowerCase() === "true";
    });

    if (entries.length === 0) {
      win.innerHTML = `
        <div class="menu-sub-header">
          <span>5. Items</span>
          <button type="button" class="menu-mini-back" id="btn-back-action">◀ BACK</button>
        </div>
        <div class="combat-wait-msg">No battle consumables in bag.</div>
      `;
      document.getElementById("btn-back-action").onclick = () => {
        state.menuMode = "ACTION";
        showActionListMenu(hero);
      };
      return;
    }

    const rowsHtml = entries.map(([id, qty], idx) => {
      const meta = (getTables().consumables || []).find(c => c.item_id === id) || {};
      const label = meta.item_name || id;
      const desc = meta.effect_description || "Battle consumable item.";
      return `
        <button type="button" class="menu-choice-btn item combat-sub-item" data-iid="${id}">
          <span class="mc-title">${String.fromCharCode(97 + idx)}. ${label} <em class="mc-meta">x${qty}</em></span>
          <span class="mc-desc">${desc}</span>
        </button>
      `;
    }).join("");

    win.innerHTML = `
      <div class="menu-sub-header">
        <span>5. Items</span>
        <button type="button" class="menu-mini-back" id="btn-back-action">◀ BACK</button>
      </div>
      <div class="menu-scroll-list">${rowsHtml}</div>
    `;

    document.getElementById("btn-back-action").onclick = () => {
      state.menuMode = "ACTION";
      showActionListMenu(hero);
    };
    win.querySelectorAll(".combat-sub-item").forEach(b => {
      b.onclick = () => heroUseConsumable(hero, b.dataset.iid);
    });
  }

  function showAllyTargetPicker(hero, { title, allowKo, onSelect, onBack }) {
    const win = getActionMenuHost();
    if (!win) return;
    win.className = "combat-action-floating-window tree-list";

    const sd = getSave();
    const party = (sd && sd.party) || [];

    const pendingItemId = state.pendingAllyAction && state.pendingAllyAction.kind === "ITEM" ? state.pendingAllyAction.itemId : null;
    const heroButtonsHtml = party.map((ally, idx) => {
      const isKo = (ally.hp || 0) <= 0;
      const itemInvalid = pendingItemId ? !validateConsumableTarget(pendingItemId, ally, sd).ok : false;
      const disabled = (allowKo ? !isKo : isKo) || itemInvalid;
      return `
        <button type="button" class="ally-pick-btn ${disabled ? "disabled-ally" : ""}" data-aidx="${idx}" ${disabled ? "disabled" : ""}>
          <strong>${ally.name}</strong>
          <span>${isKo ? "KO" : `HP ${ally.hp}/${ally.maxHp} • MP ${ally.mp}`}</span>
        </button>
      `;
    }).join("");

    win.innerHTML = `
      <div class="menu-sub-header">
        <span>${title}</span>
        <button type="button" class="menu-mini-back" id="btn-ally-back">◀ BACK</button>
      </div>
      <div class="modal-desc">Tap a hero name below or tap a glowing hero sprite on the arena:</div>
      <div class="ally-pick-grid">${heroButtonsHtml}</div>
    `;

    document.getElementById("btn-ally-back").onclick = onBack;
    win.querySelectorAll(".ally-pick-btn").forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.aidx);
        state.selectedAllyIdx = idx;
        onSelect(party[idx]);
      };
    });
  }

  function attachSpriteFallbackChain(imgEl, candidates, svgFallbackText = "⚔️") {
    if (!imgEl || !Array.isArray(candidates) || candidates.length === 0) return;
    const iconFallbackMap = {
      "⚔️": "assets/ui/icons/slot_weapon.png",
      "🛡️": "assets/ui/icons/ui_party.png"
    };
    const fullList = iconFallbackMap[svgFallbackText]
      ? [...candidates, iconFallbackMap[svgFallbackText]]
      : candidates;
    let idx = 1;
    imgEl.onerror = () => {
      if (idx < fullList.length) {
        imgEl.src = fullList[idx++];
      } else {
        imgEl.onerror = null;
        imgEl.src = "data:image/svg+xml;utf8," + encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" viewBox="0 0 84 84"><circle cx="42" cy="42" r="34" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5"/><text x="42" y="48" font-size="26" text-anchor="middle" fill="#fde047">${svgFallbackText}</text></svg>`
        );
      }
    };
  }

  function renderTurnOrderBar(sd) {
    const bar = document.getElementById("combat-turn-order");
    if (!bar) return;

    const arenaChip = state.arena
      ? `<span class="arena-aura-chip" title="${state.arena.realm_name}">✨ ${state.arena.boosted_element_1}/${state.arena.boosted_element_2} +${Math.round((Number(state.arena.boost_mult || 1.1) - 1) * 100)}%</span>`
      : `<span class="arena-aura-chip">B${state.boardIndex}</span>`;

    const lbDebugBtnHtml = window.ENABLE_DEBUG_MENU !== false ? `<button type="button" id="btn-combat-debug" class="combat-util-btn gold" title="Open Debug Menu">🛠️</button>` : "";
    const speedBtnHtml = `<button type="button" id="btn-combat-speed" class="combat-util-btn">${state.speedMult}x</button>`;
    const logBtnHtml = `<button type="button" id="btn-open-combat-log" class="combat-util-btn gold">📜 LOG</button>`;

    const queueTokens = (state.turnQueue || []).slice(state.turnIndex).map((item, offset) => {
      const isNow = offset === 0;
      if (item.side === "HERO") {
        const h = sd && sd.party && sd.party[item.index];
        if (!h || (h.hp || 0) <= 0) return "";
        const pSrc = typeof window.getHeroPortraitPath === "function" ? window.getHeroPortraitPath(h.id) : "";
        return `
          <div class="turn-chip hero ${isNow ? "is-current" : ""}" title="${h.name}">
            <img src="${pSrc}" alt="${h.name}" />
          </div>
        `;
      } else {
        const enm = state.enemies[item.index];
        if (!enm || enm.hp <= 0) return "";
        const initial = String(enm.name || "?").charAt(0).toUpperCase();
        return `
          <div class="turn-chip enemy ${isNow ? "is-current" : ""}" title="${enm.name}">
            <span>${initial}</span>
          </div>
        `;
      }
    }).filter(Boolean).join("");

    bar.innerHTML = `
      <div class="turn-queue-track">${queueTokens || `<span class="inspect-muted">Queue</span>`}</div>
      <div class="combat-top-actions">${arenaChip}${lbDebugBtnHtml}${speedBtnHtml}${logBtnHtml}</div>
    `;

    const speedBtn = document.getElementById("btn-combat-speed");
    if (speedBtn) {
      speedBtn.onclick = () => {
        const maxSpd = (window.AchievementSystem && typeof window.AchievementSystem.isTurbo4xUnlocked === "function" && window.AchievementSystem.isTurbo4xUnlocked(sd)) ? 4 : 3;
        state.speedMult = state.speedMult >= maxSpd ? 1 : (state.speedMult + 1);
        if (sd) {
          sd.combatSpeed = state.speedMult;
          if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
        }
        renderTurnOrderBar(sd);
    if (uiCombat) {
      let cBuffs = document.getElementById("combat-active-buffs");
      if (!cBuffs) {
        cBuffs = document.createElement("div");
        cBuffs.id = "combat-active-buffs";
        cBuffs.className = "board-active-buffs combat-active-buffs";
        const stripRef = document.getElementById("combat-side-status-strip");
        if (stripRef && stripRef.parentNode) stripRef.parentNode.insertBefore(cBuffs, stripRef);
        else uiCombat.appendChild(cBuffs);
      }
      if (typeof window.renderActiveBuffPillsInto === "function") {
        window.renderActiveBuffPillsInto(cBuffs);
      }
    }
      };
    }
    const combatDebugBtn = document.getElementById("btn-combat-debug");
    if (combatDebugBtn) {
      combatDebugBtn.onclick = () => {
        if (typeof window.openDebugMenu === "function") window.openDebugMenu();
      };
    }
    const logBtn = document.getElementById("btn-open-combat-log");
    if (logBtn) {
      logBtn.onclick = openBattleLogModal;
    }
  }

  const ELEMENT_ICON_MAP = {
    Fire: "🔥",
    Water: "💧",
    Ice: "❄️",
    Earth: "🌍",
    Wind: "💨",
    Lightning: "⚡",
    Holy: "✨",
    Radiation: "☢️",
    Dark: "🌑",
    Void: "🌀"
  };

  const ELEMENT_SLUG_MAP = {
    Fire: "elem_fire",
    Water: "elem_water",
    Ice: "elem_ice",
    Earth: "elem_earth",
    Wind: "elem_wind",
    Lightning: "elem_lightning",
    Holy: "elem_holy",
    Radiation: "elem_radiation",
    Dark: "elem_dark",
    Void: "elem_void"
  };

  function getElementIcon(elemName) {
    const key = String(elemName || "").trim();
    const glyph = ELEMENT_ICON_MAP[key] || "✦";
    const slug = ELEMENT_SLUG_MAP[key] || "elem_neutral";
    if (typeof window.uiIcon === "function") {
      return window.uiIcon(slug, glyph, "elem-ic");
    }
    return glyph;
  }

  const EMBEDDED_ARENA_PLACEMENTS = {
  "arena_b1_01": {
    "heroes": {
      "lambchop": {
        "x": 0.118,
        "y": 0.72,
        "scale": 1.3
      },
      "mal": {
        "x": 0.347,
        "y": 0.714,
        "scale": 1.3
      },
      "gen": {
        "x": 0.116,
        "y": 0.834,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.386,
        "y": 0.899,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.707,
          "y": 0.774,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.754,
          "y": 0.702,
          "scale": 1.9
        },
        {
          "x": 0.791,
          "y": 0.862,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.65,
          "y": 0.747,
          "scale": 2.1
        },
        {
          "x": 0.81,
          "y": 0.66,
          "scale": 2.1
        },
        {
          "x": 0.83,
          "y": 0.84,
          "scale": 2.1
        }
      ]
    },
    "elite": {
      "x": 0.74,
      "y": 0.74,
      "scale": 1.75
    }
  },
  "arena_b1_02": {
    "heroes": {
      "lambchop": {
        "x": 0.178,
        "y": 0.798,
        "scale": 1.3
      },
      "mal": {
        "x": 0.384,
        "y": 0.76,
        "scale": 1.3
      },
      "gen": {
        "x": 0.143,
        "y": 0.878,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.411,
        "y": 0.934,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.696,
          "y": 0.828,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.749,
          "y": 0.759,
          "scale": 1.9
        },
        {
          "x": 0.8,
          "y": 0.907,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.637,
          "y": 0.812,
          "scale": 2.15
        },
        {
          "x": 0.779,
          "y": 0.714,
          "scale": 2.15
        },
        {
          "x": 0.857,
          "y": 0.895,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.728,
      "y": 0.833,
      "scale": 1.75
    }
  },
  "arena_b1_03": {
    "heroes": {
      "lambchop": {
        "x": 0.173,
        "y": 0.684,
        "scale": 1.3
      },
      "mal": {
        "x": 0.38,
        "y": 0.677,
        "scale": 1.3
      },
      "gen": {
        "x": 0.159,
        "y": 0.768,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.395,
        "y": 0.859,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.713,
          "y": 0.719,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.791,
          "y": 0.657,
          "scale": 1.9
        },
        {
          "x": 0.801,
          "y": 0.785,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.667,
          "y": 0.704,
          "scale": 2.15
        },
        {
          "x": 0.829,
          "y": 0.614,
          "scale": 2.15
        },
        {
          "x": 0.841,
          "y": 0.794,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.725,
      "y": 0.725,
      "scale": 1.75
    }
  },
  "arena_b1_boss": {
    "heroes": {
      "lambchop": {
        "x": 0.102,
        "y": 0.761,
        "scale": 1.3
      },
      "mal": {
        "x": 0.299,
        "y": 0.746,
        "scale": 1.3
      },
      "gen": {
        "x": 0.12,
        "y": 0.857,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.342,
        "y": 0.929,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.732,
          "y": 0.822,
          "scale": 2.5
        }
      ],
      "2": [
        {
          "x": 0.791,
          "y": 0.657,
          "scale": 1.3
        },
        {
          "x": 0.801,
          "y": 0.785,
          "scale": 1.3
        }
      ],
      "3": [
        {
          "x": 0.667,
          "y": 0.704,
          "scale": 1.2
        },
        {
          "x": 0.829,
          "y": 0.614,
          "scale": 1.2
        },
        {
          "x": 0.841,
          "y": 0.794,
          "scale": 1.2
        }
      ]
    },
    "elite": {
      "x": 0.725,
      "y": 0.725,
      "scale": 1.75
    }
  },
  "arena_b2_01": {
    "heroes": {
      "lambchop": {
        "x": 0.114,
        "y": 0.823,
        "scale": 1.3
      },
      "mal": {
        "x": 0.309,
        "y": 0.922,
        "scale": 1.3
      },
      "gen": {
        "x": 0.095,
        "y": 0.919,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.404,
        "y": 0.828,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.701,
          "y": 0.839,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.708,
          "y": 0.77,
          "scale": 1.9
        },
        {
          "x": 0.791,
          "y": 0.907,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.61,
          "y": 0.831,
          "scale": 2.15
        },
        {
          "x": 0.81,
          "y": 0.784,
          "scale": 2.15
        },
        {
          "x": 0.845,
          "y": 0.922,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.75,
      "y": 0.841,
      "scale": 1.75
    }
  },
  "arena_b2_02": {
    "heroes": {
      "lambchop": {
        "x": 0.114,
        "y": 0.823,
        "scale": 1.3
      },
      "mal": {
        "x": 0.309,
        "y": 0.922,
        "scale": 1.3
      },
      "gen": {
        "x": 0.105,
        "y": 0.888,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.404,
        "y": 0.828,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.701,
          "y": 0.839,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.677,
          "y": 0.779,
          "scale": 1.9
        },
        {
          "x": 0.734,
          "y": 0.906,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.61,
          "y": 0.831,
          "scale": 2.15
        },
        {
          "x": 0.742,
          "y": 0.755,
          "scale": 2.15
        },
        {
          "x": 0.777,
          "y": 0.911,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.75,
      "y": 0.841,
      "scale": 1.75
    }
  },
  "arena_b2_03": {
    "heroes": {
      "lambchop": {
        "x": 0.215,
        "y": 0.736,
        "scale": 1.3
      },
      "mal": {
        "x": 0.421,
        "y": 0.678,
        "scale": 1.3
      },
      "gen": {
        "x": 0.138,
        "y": 0.768,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.403,
        "y": 0.881,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.716,
          "y": 0.711,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.683,
          "y": 0.655,
          "scale": 1.9
        },
        {
          "x": 0.829,
          "y": 0.759,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.847,
          "y": 0.749,
          "scale": 2.15
        },
        {
          "x": 0.715,
          "y": 0.616,
          "scale": 2.15
        },
        {
          "x": 0.679,
          "y": 0.888,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.715,
      "y": 0.72,
      "scale": 1.75
    }
  },
  "arena_b2_boss": {
    "heroes": {
      "lambchop": {
        "x": 0.12,
        "y": 0.832,
        "scale": 1.3
      },
      "mal": {
        "x": 0.343,
        "y": 0.921,
        "scale": 1.3
      },
      "gen": {
        "x": 0.107,
        "y": 0.898,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.338,
        "y": 0.811,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.741,
          "y": 0.851,
          "scale": 2.5
        }
      ],
      "2": [
        {
          "x": 0.683,
          "y": 0.655,
          "scale": 1.4
        },
        {
          "x": 0.829,
          "y": 0.759,
          "scale": 1.4
        }
      ],
      "3": [
        {
          "x": 0.599,
          "y": 0.697,
          "scale": 1.3
        },
        {
          "x": 0.715,
          "y": 0.616,
          "scale": 1.3
        },
        {
          "x": 0.795,
          "y": 0.735,
          "scale": 1.3
        }
      ]
    },
    "elite": {
      "x": 0.715,
      "y": 0.72,
      "scale": 1.75
    }
  },
  "arena_b3_01": {
    "heroes": {
      "lambchop": {
        "x": 0.173,
        "y": 0.733,
        "scale": 1.3
      },
      "mal": {
        "x": 0.334,
        "y": 0.85,
        "scale": 1.3
      },
      "gen": {
        "x": 0.125,
        "y": 0.767,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.413,
        "y": 0.746,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.751,
          "y": 0.727,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.683,
          "y": 0.655,
          "scale": 1.9
        },
        {
          "x": 0.747,
          "y": 0.799,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.633,
          "y": 0.713,
          "scale": 2.15
        },
        {
          "x": 0.775,
          "y": 0.593,
          "scale": 2.15
        },
        {
          "x": 0.741,
          "y": 0.825,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.715,
      "y": 0.72,
      "scale": 1.75
    }
  },
  "arena_b3_02": {
    "heroes": {
      "lambchop": {
        "x": 0.116,
        "y": 0.785,
        "scale": 1.3
      },
      "mal": {
        "x": 0.366,
        "y": 0.925,
        "scale": 1.3
      },
      "gen": {
        "x": 0.11,
        "y": 0.885,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.34,
        "y": 0.792,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.656,
          "y": 0.8,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.705,
          "y": 0.745,
          "scale": 1.9
        },
        {
          "x": 0.762,
          "y": 0.904,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.605,
          "y": 0.794,
          "scale": 2.15
        },
        {
          "x": 0.788,
          "y": 0.735,
          "scale": 2.15
        },
        {
          "x": 0.783,
          "y": 0.907,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.667,
      "y": 0.823,
      "scale": 1.75
    }
  },
  "arena_b3_03": {
    "heroes": {
      "lambchop": {
        "x": 0.116,
        "y": 0.785,
        "scale": 1.3
      },
      "mal": {
        "x": 0.366,
        "y": 0.925,
        "scale": 1.3
      },
      "gen": {
        "x": 0.11,
        "y": 0.885,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.34,
        "y": 0.792,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.68,
          "y": 0.79,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.624,
          "y": 0.707,
          "scale": 1.9
        },
        {
          "x": 0.776,
          "y": 0.871,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.605,
          "y": 0.794,
          "scale": 2.15
        },
        {
          "x": 0.793,
          "y": 0.72,
          "scale": 2.15
        },
        {
          "x": 0.815,
          "y": 0.917,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.667,
      "y": 0.823,
      "scale": 1.75
    }
  },
  "arena_b3_boss": {
    "heroes": {
      "lambchop": {
        "x": 0.085,
        "y": 0.814,
        "scale": 1.3
      },
      "mal": {
        "x": 0.32,
        "y": 0.933,
        "scale": 1.3
      },
      "gen": {
        "x": 0.104,
        "y": 0.896,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.299,
        "y": 0.808,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.721,
          "y": 0.851,
          "scale": 2.5
        }
      ],
      "2": [
        {
          "x": 0.624,
          "y": 0.707,
          "scale": 1.4
        },
        {
          "x": 0.776,
          "y": 0.871,
          "scale": 1.4
        }
      ],
      "3": [
        {
          "x": 0.605,
          "y": 0.794,
          "scale": 1.3
        },
        {
          "x": 0.788,
          "y": 0.735,
          "scale": 1.3
        },
        {
          "x": 0.783,
          "y": 0.907,
          "scale": 1.3
        }
      ]
    },
    "elite": {
      "x": 0.667,
      "y": 0.823,
      "scale": 1.75
    }
  },
  "arena_b4_01": {
    "heroes": {
      "lambchop": {
        "x": 0.198,
        "y": 0.843,
        "scale": 1.3
      },
      "mal": {
        "x": 0.295,
        "y": 0.947,
        "scale": 1.3
      },
      "gen": {
        "x": 0.104,
        "y": 0.896,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.398,
        "y": 0.852,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.725,
          "y": 0.906,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.662,
          "y": 0.789,
          "scale": 1.9
        },
        {
          "x": 0.791,
          "y": 0.901,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.701,
          "y": 0.778,
          "scale": 2.15
        },
        {
          "x": 0.62,
          "y": 0.89,
          "scale": 2.15
        },
        {
          "x": 0.827,
          "y": 0.962,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.729,
      "y": 0.824,
      "scale": 1.75
    }
  },
  "arena_b4_02": {
    "heroes": {
      "lambchop": {
        "x": 0.237,
        "y": 0.844,
        "scale": 1.3
      },
      "mal": {
        "x": 0.33,
        "y": 0.934,
        "scale": 1.3
      },
      "gen": {
        "x": 0.094,
        "y": 0.846,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.465,
        "y": 0.857,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.801,
          "y": 0.839,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.865,
          "y": 0.822,
          "scale": 1.9
        },
        {
          "x": 0.696,
          "y": 0.919,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.713,
          "y": 0.884,
          "scale": 2.15
        },
        {
          "x": 0.848,
          "y": 0.98,
          "scale": 2.15
        },
        {
          "x": 0.884,
          "y": 0.808,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.779,
      "y": 0.87,
      "scale": 1.75
    }
  },
  "arena_b4_03": {
    "heroes": {
      "lambchop": {
        "x": 0.18,
        "y": 0.765,
        "scale": 1.3
      },
      "mal": {
        "x": 0.337,
        "y": 0.879,
        "scale": 1.3
      },
      "gen": {
        "x": 0.094,
        "y": 0.846,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.429,
        "y": 0.774,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.801,
          "y": 0.839,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.759,
          "y": 0.719,
          "scale": 1.9
        },
        {
          "x": 0.835,
          "y": 0.866,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.783,
          "y": 0.696,
          "scale": 2.15
        },
        {
          "x": 0.671,
          "y": 0.818,
          "scale": 2.15
        },
        {
          "x": 0.847,
          "y": 0.934,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.78,
      "y": 0.8,
      "scale": 1.75
    }
  },
  "arena_b4_boss": {
    "heroes": {
      "lambchop": {
        "x": 0.124,
        "y": 0.805,
        "scale": 1.3
      },
      "mal": {
        "x": 0.288,
        "y": 0.924,
        "scale": 1.3
      },
      "gen": {
        "x": 0.089,
        "y": 0.883,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.343,
        "y": 0.811,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.728,
          "y": 0.823,
          "scale": 2.5
        }
      ],
      "2": [
        {
          "x": 0.759,
          "y": 0.719,
          "scale": 1.4
        },
        {
          "x": 0.835,
          "y": 0.866,
          "scale": 1.4
        }
      ],
      "3": [
        {
          "x": 0.783,
          "y": 0.696,
          "scale": 1.3
        },
        {
          "x": 0.671,
          "y": 0.818,
          "scale": 1.3
        },
        {
          "x": 0.866,
          "y": 0.894,
          "scale": 1.3
        }
      ]
    },
    "elite": {
      "x": 0.78,
      "y": 0.8,
      "scale": 1.75
    }
  },
  "arena_b5_01": {
    "heroes": {
      "lambchop": {
        "x": 0.124,
        "y": 0.805,
        "scale": 1.3
      },
      "mal": {
        "x": 0.288,
        "y": 0.924,
        "scale": 1.3
      },
      "gen": {
        "x": 0.089,
        "y": 0.883,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.343,
        "y": 0.811,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.728,
          "y": 0.823,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.759,
          "y": 0.719,
          "scale": 1.9
        },
        {
          "x": 0.835,
          "y": 0.866,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.825,
          "y": 0.698,
          "scale": 2.15
        },
        {
          "x": 0.671,
          "y": 0.818,
          "scale": 2.15
        },
        {
          "x": 0.827,
          "y": 0.926,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.78,
      "y": 0.8,
      "scale": 1.75
    }
  },
  "arena_b5_02": {
    "heroes": {
      "lambchop": {
        "x": 0.124,
        "y": 0.805,
        "scale": 1.3
      },
      "mal": {
        "x": 0.288,
        "y": 0.924,
        "scale": 1.3
      },
      "gen": {
        "x": 0.089,
        "y": 0.883,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.343,
        "y": 0.811,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.728,
          "y": 0.823,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.759,
          "y": 0.719,
          "scale": 1.9
        },
        {
          "x": 0.835,
          "y": 0.866,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.783,
          "y": 0.696,
          "scale": 2.15
        },
        {
          "x": 0.671,
          "y": 0.818,
          "scale": 2.15
        },
        {
          "x": 0.841,
          "y": 0.927,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.78,
      "y": 0.8,
      "scale": 1.75
    }
  },
  "arena_b5_03": {
    "heroes": {
      "lambchop": {
        "x": 0.124,
        "y": 0.805,
        "scale": 1.3
      },
      "mal": {
        "x": 0.288,
        "y": 0.924,
        "scale": 1.3
      },
      "gen": {
        "x": 0.089,
        "y": 0.883,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.343,
        "y": 0.811,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.728,
          "y": 0.823,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.759,
          "y": 0.719,
          "scale": 1.9
        },
        {
          "x": 0.835,
          "y": 0.866,
          "scale": 1.9
        }
      ],
      "3": [
        {
          "x": 0.783,
          "y": 0.696,
          "scale": 2.15
        },
        {
          "x": 0.647,
          "y": 0.816,
          "scale": 2.15
        },
        {
          "x": 0.848,
          "y": 0.936,
          "scale": 2.15
        }
      ]
    },
    "elite": {
      "x": 0.78,
      "y": 0.8,
      "scale": 1.75
    }
  },
  "arena_b5_boss": {
    "heroes": {
      "lambchop": {
        "x": 0.124,
        "y": 0.805,
        "scale": 1.3
      },
      "mal": {
        "x": 0.288,
        "y": 0.924,
        "scale": 1.3
      },
      "gen": {
        "x": 0.089,
        "y": 0.883,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.343,
        "y": 0.811,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.728,
          "y": 0.823,
          "scale": 1.5
        }
      ],
      "2": [
        {
          "x": 0.759,
          "y": 0.719,
          "scale": 1.4
        },
        {
          "x": 0.835,
          "y": 0.866,
          "scale": 1.4
        }
      ],
      "3": [
        {
          "x": 0.783,
          "y": 0.696,
          "scale": 1.3
        },
        {
          "x": 0.671,
          "y": 0.818,
          "scale": 1.3
        },
        {
          "x": 0.866,
          "y": 0.894,
          "scale": 1.3
        }
      ]
    },
    "elite": {
      "x": 0.78,
      "y": 0.8,
      "scale": 1.75
    }
  },
  "arena_b5_boss_p2": {
    "heroes": {
      "lambchop": {
        "x": 0.124,
        "y": 0.805,
        "scale": 1.3
      },
      "mal": {
        "x": 0.288,
        "y": 0.924,
        "scale": 1.3
      },
      "gen": {
        "x": 0.089,
        "y": 0.883,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.343,
        "y": 0.811,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.728,
          "y": 0.823,
          "scale": 2.5
        }
      ],
      "2": [
        {
          "x": 0.759,
          "y": 0.719,
          "scale": 1.4
        },
        {
          "x": 0.835,
          "y": 0.866,
          "scale": 1.4
        }
      ],
      "3": [
        {
          "x": 0.783,
          "y": 0.696,
          "scale": 1.3
        },
        {
          "x": 0.671,
          "y": 0.818,
          "scale": 1.3
        },
        {
          "x": 0.866,
          "y": 0.894,
          "scale": 1.3
        }
      ]
    },
    "elite": {
      "x": 0.78,
      "y": 0.8,
      "scale": 1.75
    }
  },
  "arena_sb_01_ignis_prime": {
    "heroes": {
      "lambchop": {
        "x": 0.081,
        "y": 0.749,
        "scale": 1.3
      },
      "mal": {
        "x": 0.328,
        "y": 0.875,
        "scale": 1.3
      },
      "gen": {
        "x": 0.116,
        "y": 0.823,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.315,
        "y": 0.76,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.768,
          "y": 0.87,
          "scale": 4.55
        }
      ],
      "2": [
        {
          "x": 0.759,
          "y": 0.719,
          "scale": 1.4
        },
        {
          "x": 0.835,
          "y": 0.866,
          "scale": 1.4
        }
      ],
      "3": [
        {
          "x": 0.783,
          "y": 0.696,
          "scale": 1.3
        },
        {
          "x": 0.671,
          "y": 0.818,
          "scale": 1.3
        },
        {
          "x": 0.866,
          "y": 0.894,
          "scale": 1.3
        }
      ]
    },
    "elite": {
      "x": 0.78,
      "y": 0.8,
      "scale": 1.75
    }
  },
  "arena_sb_02_avaros": {
    "heroes": {
      "lambchop": {
        "x": 0.088,
        "y": 0.754,
        "scale": 1.3
      },
      "mal": {
        "x": 0.312,
        "y": 0.846,
        "scale": 1.3
      },
      "gen": {
        "x": 0.132,
        "y": 0.825,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.297,
        "y": 0.726,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.804,
          "y": 0.97,
          "scale": 5.5
        }
      ],
      "2": [
        {
          "x": 0.759,
          "y": 0.719,
          "scale": 1.4
        },
        {
          "x": 0.835,
          "y": 0.866,
          "scale": 1.4
        }
      ],
      "3": [
        {
          "x": 0.783,
          "y": 0.696,
          "scale": 1.3
        },
        {
          "x": 0.671,
          "y": 0.818,
          "scale": 1.3
        },
        {
          "x": 0.866,
          "y": 0.894,
          "scale": 1.3
        }
      ]
    },
    "elite": {
      "x": 0.78,
      "y": 0.8,
      "scale": 1.75
    }
  },
  "arena_sb_03_chronos_null": {
    "heroes": {
      "lambchop": {
        "x": 0.246,
        "y": 0.658,
        "scale": 1.3
      },
      "mal": {
        "x": 0.302,
        "y": 0.9,
        "scale": 1.3
      },
      "gen": {
        "x": 0.089,
        "y": 0.883,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.133,
        "y": 0.803,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.671,
          "y": 0.877,
          "scale": 5
        }
      ],
      "2": [
        {
          "x": 0.759,
          "y": 0.719,
          "scale": 1.4
        },
        {
          "x": 0.835,
          "y": 0.866,
          "scale": 1.4
        }
      ],
      "3": [
        {
          "x": 0.783,
          "y": 0.696,
          "scale": 1.3
        },
        {
          "x": 0.671,
          "y": 0.818,
          "scale": 1.3
        },
        {
          "x": 0.866,
          "y": 0.894,
          "scale": 1.3
        }
      ]
    },
    "elite": {
      "x": 0.78,
      "y": 0.8,
      "scale": 1.75
    }
  },
  "arena_sb_00_orin": {
    "heroes": {
      "lambchop": { "x": 0.088, "y": 0.742, "scale": 1.3 },
      "mal":      { "x": 0.312, "y": 0.878, "scale": 1.3 },
      "gen":      { "x": 0.118, "y": 0.834, "scale": 1.2 },
      "beefstew": { "x": 0.322, "y": 0.758, "scale": 2.0 }
    },
    "enemies": {
      "1": [ { "x": 0.735, "y": 0.885, "scale": 3.25 } ]
    }
  },
  "arena_sb_04_primordial_zero": {
    "heroes": {
      "lambchop": {
        "x": 0.084,
        "y": 0.728,
        "scale": 1.3
      },
      "mal": {
        "x": 0.308,
        "y": 0.88,
        "scale": 1.3
      },
      "gen": {
        "x": 0.114,
        "y": 0.832,
        "scale": 1.2
      },
      "beefstew": {
        "x": 0.319,
        "y": 0.753,
        "scale": 2
      }
    },
    "enemies": {
      "1": [
        {
          "x": 0.691,
          "y": 0.926,
          "scale": 5.35
        }
      ],
      "2": [
        {
          "x": 0.759,
          "y": 0.719,
          "scale": 1.4
        },
        {
          "x": 0.835,
          "y": 0.866,
          "scale": 1.4
        }
      ],
      "3": [
        {
          "x": 0.783,
          "y": 0.696,
          "scale": 1.3
        },
        {
          "x": 0.671,
          "y": 0.818,
          "scale": 1.3
        },
        {
          "x": 0.866,
          "y": 0.894,
          "scale": 1.3
        }
      ]
    },
    "elite": {
      "x": 0.78,
      "y": 0.8,
      "scale": 1.75
    }
  }
};

  function getCustomArenaPlacement() {
    const extMap = window.ARENA_PLACEMENTS || globalThis.ARENA_PLACEMENTS;
    const map = (extMap && typeof extMap === "object" && Object.keys(extMap).length > 0)
      ? Object.assign({}, EMBEDDED_ARENA_PLACEMENTS, extMap)
      : EMBEDDED_ARENA_PLACEMENTS;
    if (!map || typeof map !== "object") return null;
    const rawAid = state.arena && state.arena.arena_id ? String(state.arena.arena_id) : "";
    const activeSbRaw = state.superbossId || (state.enemies && state.enemies[0] && state.enemies[0].superboss_id) || "";
    const sbSlug = (state.type === "SUPERBOSS" && activeSbRaw)
      ? String(activeSbRaw).trim().toLowerCase().replace(/^(arena_|boss_)/, "")
      : "";
    const sbKey = sbSlug ? `arena_${sbSlug}` : null;
    const isB5P2 = state.type === "BOSS" && Number(state.boardIndex) === 5 && Boolean(state.malakorPhase2Triggered);
    const candidates = [
      sbKey,
      isB5P2 ? "arena_b5_boss_p2" : null,
      rawAid,
      rawAid.toLowerCase(),
      state.type === "BOSS" ? `arena_b${state.boardIndex}_boss` : null,
      state.arena && state.arena.realm_name,
      `arena_b${state.boardIndex}_01`,
      `B${state.boardIndex}_T${state.tileId}`,
      `board_${state.boardIndex}`
    ].filter(Boolean);
    const lowerMap = {};
    Object.keys(map).forEach(k => { lowerMap[String(k).toLowerCase()] = map[k]; });
    for (const k of candidates) {
      if (map[k]) return map[k];
      const hit = lowerMap[String(k).toLowerCase()];
      if (hit) return hit;
    }
    return null;
  }

  function renderCombatScene() {
    ensureCombatUtilityUi();
    if (!state.active) {
      hideActionMenuHost();
    }
    const uiCombat = document.getElementById("ui-combat");
    let stageEl = document.getElementById("combat-battlefield-stage");
    const enemyZone = document.getElementById("combat-enemies");
    const partyZone = document.getElementById("combat-party");
    const heroBarsCol = document.getElementById("combat-hero-bars-col");
    const enemyBarsCol = document.getElementById("combat-enemy-bars-col");
    if (uiCombat && enemyZone && partyZone && !stageEl) {
      stageEl = document.createElement("div");
      stageEl.id = "combat-battlefield-stage";
      stageEl.className = "combat-battlefield-stage";
      enemyZone.parentNode.insertBefore(stageEl, enemyZone);
      stageEl.appendChild(partyZone);
      stageEl.appendChild(enemyZone);
    }
    const sd = getSave();
    const customPlace = getCustomArenaPlacement();
    if (stageEl) {
      stageEl.querySelectorAll(":scope > .enemy-slot, :scope > .hero-slot").forEach(n => n.remove());
    }
    if (uiCombat) {
      uiCombat.querySelectorAll(":scope > .enemy-slot, :scope > .hero-slot").forEach(n => n.remove());
    }

    renderTurnOrderBar(sd);
    if (uiCombat) {
      let cBuffs = document.getElementById("combat-active-buffs");
      if (!cBuffs) {
        cBuffs = document.createElement("div");
        cBuffs.id = "combat-active-buffs";
        cBuffs.className = "board-active-buffs combat-active-buffs";
        const stripRef = document.getElementById("combat-side-status-strip");
        if (stripRef && stripRef.parentNode) stripRef.parentNode.insertBefore(cBuffs, stripRef);
        else uiCombat.appendChild(cBuffs);
      }
      if (typeof window.renderActiveBuffPillsInto === "function") {
        window.renderActiveBuffPillsInto(cBuffs);
      }
    }

    ensureCodeVfxStyles();
    if (state.active) ensureValidTarget();
    const isEnemyTargetContext = state.active && state.phase === "HERO_INPUT" && (state.menuMode === "ENEMY_TARGET" || state.menuMode === "ATTACK" || state.menuMode === "SPELLS" || state.menuMode === "LIMIT");
    const isAllyTargetContext = state.active && state.phase === "HERO_INPUT" && (state.menuMode === "ITEMS" || state.menuMode === "ALLY_TARGET");

    const goldArrowSvgHtml = `
      <div class="enemy-target-gold-arrow" aria-hidden="true">
        <svg width="26" height="22" viewBox="0 0 26 22" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="elTgtGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="55%" stop-color="#facc15"/>
              <stop offset="100%" stop-color="#b45309"/>
            </linearGradient>
          </defs>
          <polygon points="2,2 24,2 13,20" fill="url(#elTgtGoldGrad)" stroke="#422006" stroke-width="2" stroke-linejoin="round"/>
          <polygon points="6,4.5 20,4.5 13,16" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1"/>
        </svg>
      </div>
    `;

    const handleEnemyTargetTap = (i) => {
      const enm = state.enemies[i];
      if (!enm || enm.hp <= 0) return;
      if (state.menuMode === "ENEMY_TARGET" && state.pendingEnemyAction) {
        state.selectedTargetIdx = i;
        if (typeof state.pendingEnemyAction.onConfirm === "function") {
          state.pendingEnemyAction.onConfirm(i);
        }
        return;
      }
      if (isEnemyTargetContext) {
        state.selectedTargetIdx = i;
        const active = getActiveActor();
        const hero = active && active.side === "HERO" && sd && sd.party && sd.party[active.index];
        updateTurnBanner(hero);
        renderCombatScene();
      } else {
        openEnemyBestiaryModal(i);
      }
    };

    if (enemyBarsCol) {
      enemyBarsCol.innerHTML = state.enemies.map((enm, idx) => {
        const hpPct = Math.max(0, Math.min(100, Math.round((enm.hp / Math.max(1, enm.maxHp)) * 100)));
        const shPct = Math.max(0, Math.min(100, Math.round(((enm.shieldHp || 0) / Math.max(1, enm.maxHp)) * 100)));
        const isTgt = idx === state.selectedTargetIdx && enm.hp > 0 ? "is-target" : "";
        const dead = enm.hp <= 0 ? "ko" : "";
        const primed = enm.hp > 0 && enm.primer ? "is-primed" : "";
        const elIcon = getElementIcon(enm.element);
        const secIcon = enm.secondaryElement && enm.secondaryElement !== "None" ? getElementIcon(enm.secondaryElement) : "";
        const primerBadge = enm.primer ? `<span class="enemy-primer-icon">${getElementIcon(enm.primer)}⚡</span>` : "";
        const tgtCaret = isTgt ? `<span style="color:#facc15;font-size:0.68rem;font-weight:900;text-shadow:0 0 6px rgba(250,204,21,0.9);">▶</span>` : "";
        const statusStripHtml = renderSeparatedStatusChipsHtml(enm, false);

        return `
          <div class="enemy-side-row ${isTgt} ${dead} ${primed}" data-eidx="${idx}">
            <div class="enemy-side-bars">
              <div class="enemy-side-meta">
                ${tgtCaret}
                ${primerBadge}
                ${secIcon ? `<span class="enemy-el-icon sub">${secIcon}</span>` : ""}
                <span class="enemy-el-icon">${elIcon}</span>
              </div>
              <div class="side-bar-track hp">
                <div class="side-bar-fill hp" style="width:${hpPct}%"></div>
                ${shPct > 0 ? `<div class="side-bar-shield" style="width:${shPct}%"></div>` : ""}
              </div>
              ${statusStripHtml}
            </div>
            <div class="enemy-side-portrait-wrap">
              <img class="enemy-side-portrait-img" data-eidx="${idx}" src="${enm.sprite}" alt="${enm.name}" />
            </div>
          </div>
        `;
      }).join("");

      bindStatusChipPopovers(enemyBarsCol);

      enemyBarsCol.querySelectorAll(".enemy-side-portrait-img").forEach(img => {
        const enm = state.enemies[Number(img.dataset.eidx)];
        if (enm) attachSpriteFallbackChain(img, enm.spriteCandidates || [enm.sprite], "👹");
      });

      enemyBarsCol.querySelectorAll(".enemy-side-row").forEach(row => {
        row.onclick = () => handleEnemyTargetTap(Number(row.dataset.eidx));
      });
    }

    if (enemyZone) {
      const eCount = Math.min(3, Math.max(1, state.enemies.length));
      const encScaleClass = (state.type === "BOSS" || state.type === "SUPERBOSS") ? "enc-boss" : ((state.type === "ELITE" || state.type === "MIMIC") ? "enc-elite" : "enc-mob");
      enemyZone.className = `combat-enemies-zone enm-count-${eCount} ${encScaleClass}`;
      enemyZone.innerHTML = state.enemies.map((enm, idx) => {
        const isSelectedAlive = idx === state.selectedTargetIdx && enm.hp > 0 && state.active && state.phase !== "VICTORY";
        const selected = isSelectedAlive ? "targeted" : "";
        const dead = enm.hp <= 0 ? "defeated" : "";
        const primed = enm.hp > 0 && enm.primer ? `primed primer-${String(enm.primer).toLowerCase()}` : "";
        const rankClass = enm.isBoss ? "is-boss" : (enm.isElite ? "is-elite" : "is-mob");

        return `
          <div class="enemy-slot open-unit enm-slot-${idx} ${rankClass} ${selected} ${dead} ${primed}" data-uid="${enm.uid}" data-eidx="${idx}">
            ${isSelectedAlive ? goldArrowSvgHtml : ""}
            <img class="enemy-sprite" data-eidx="${idx}" src="${enm.sprite}" alt="${enm.name}" />
          </div>
        `;
      }).join("");

      enemyZone.querySelectorAll(".enemy-sprite").forEach(img => {
        const enm = state.enemies[Number(img.dataset.eidx)];
        if (enm) attachSpriteFallbackChain(img, enm.spriteCandidates || [enm.sprite], "👹");
      });

      enemyZone.querySelectorAll(".enemy-slot").forEach(el => {
        el.onclick = () => handleEnemyTargetTap(Number(el.dataset.eidx));
      });

      if (customPlace && customPlace.enemies && uiCombat) {
        const eCount = Math.min(3, Math.max(1, state.enemies.length));
        const directCoords = customPlace.enemies[eCount] || customPlace.enemies[String(eCount)];
        const threeCoords = customPlace.enemies[3] || customPlace.enemies["3"];
        const eCoords = (Array.isArray(directCoords) && directCoords.length > 0)
          ? directCoords
          : (Array.isArray(threeCoords) ? threeCoords.slice(0, eCount) : []);

        const mobBaseByCount = { 1: 80, 2: 60, 3: 54 };
        const mobScales = (customPlace.enemyScales && (customPlace.enemyScales[eCount] || customPlace.enemyScales[String(eCount)])) || [];
        enemyZone.querySelectorAll(".enemy-slot").forEach(el => {
          const idx = Number(el.dataset.eidx);
          const enmObj = state.enemies[idx];
          const bossOverride = (enmObj && enmObj.isBoss && customPlace.bosses && (customPlace.bosses[enmObj.canonical_key] || customPlace.bosses[enmObj.entity_id]))
            || (enmObj && enmObj.isBoss && customPlace.boss && (Array.isArray(customPlace.boss) ? customPlace.boss[idx] : customPlace.boss));
          const eliteOverride = (enmObj && enmObj.isElite && idx === 0 && customPlace && (customPlace.elite || (Array.isArray(customPlace.elites) && customPlace.elites[0]))) || null;
          const c = bossOverride || eliteOverride || eCoords[idx];
          const isBossEnm = Boolean(enmObj && (enmObj.isBoss || enmObj.isSuperboss));
          const isEliteEnm = Boolean(enmObj && enmObj.isElite);
          const rawSc = (c && typeof c.scale === "number")
            ? c.scale
            : (typeof mobScales[idx] === "number" ? mobScales[idx] : (mobScales[idx] && typeof mobScales[idx].scale === "number" ? mobScales[idx].scale : 1));
          const maxAllowedScale = isBossEnm ? 6.50 : 2.50;
          const sc = Math.min(maxAllowedScale, Math.max(0.50, Number(rawSc || 1)));
          // Exact 1:1 pixel formula from arena_mapper.html (rankBase * sc, height-driven, width: auto)
          const rankBase = isBossEnm ? 106 : (isEliteEnm ? 78 : (mobBaseByCount[eCount] || 64));
          const px = Math.round(rankBase * sc);
          const spr = el.querySelector(".enemy-sprite");
          if (spr) {
            spr.style.setProperty("height", `${px}px`, "important");
            spr.style.setProperty("width", "auto", "important");
            spr.style.setProperty("max-width", isBossEnm ? "none" : `${Math.round(px * 1.35)}px`, "important");
            spr.style.setProperty("max-height", "none", "important");
            spr.style.objectFit = "contain";
          }
          if (c && typeof c.x === "number" && typeof c.y === "number") {
            // Exact coordinate bounds from arena_mapper.html v7.1.8 (bosses/superbosses allow -0.25..1.40 x and -0.10..1.25 y)
            const minX = isBossEnm ? -0.25 : -0.05;
            const maxX = isBossEnm ? 1.40 : 1.05;
            const minY = isBossEnm ? -0.10 : -0.04;
            const maxY = isBossEnm ? 1.25 : 1.12;
            const clampedX = Math.min(maxX, Math.max(minX, Number(c.x)));
            const clampedY = Math.min(maxY, Math.max(minY, Number(c.y)));
            if (uiCombat && el.parentNode !== uiCombat) {
              uiCombat.appendChild(el);
            }
            el.style.position = "absolute";
            el.style.zIndex = String(15 + Math.round(clampedY * 10));
            el.style.left = `${(clampedX * 100).toFixed(2)}%`;
            el.style.top = `${(clampedY * 100).toFixed(2)}%`;
            el.style.transform = "translate(-50%, -100%)";
          }
        });
      }
    }

    if (partyZone && sd && Array.isArray(sd.party)) {
      const activeActor = getActiveActor();
      const formationOrder = ["lambchop", "mal", "gen", "beefstew"];
      const indexedParty = sd.party.map((h, idx) => ({ h, idx }));
      indexedParty.sort((a, b) => {
        const ka = String(a.h.id || "").toLowerCase();
        const kb = String(b.h.id || "").toLowerCase();
        const ia = formationOrder.indexOf(ka);
        const ib = formationOrder.indexOf(kb);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
      if (heroBarsCol) {
        heroBarsCol.innerHTML = sd.party.map((h, idx) => {
          const hpPct = Math.max(0, Math.min(100, Math.round(((h.hp || 0) / Math.max(1, h.maxHp || 1)) * 100)));
          const shPct = Math.max(0, Math.min(100, Math.round(((h.shieldHp || 0) / Math.max(1, h.maxHp || 1)) * 100)));
          const mpPct = Math.max(0, Math.min(100, Math.round(((h.mp || 0) / Math.max(1, h.maxMp || 1)) * 100)));
          const lbVal = Number(h.lb || 0);
          const t1Pct = Math.max(0, Math.min(100, (lbVal / 100) * 100));
          const t2Pct = Math.max(0, Math.min(100, ((lbVal - 100) / 100) * 100));
          const t3Pct = Math.max(0, Math.min(100, ((lbVal - 200) / 100) * 100));
          const isTurn = activeActor && activeActor.side === "HERO" && activeActor.index === idx ? "is-turn" : "";
          const allySel = isAllyTargetContext && (h.hp || 0) > 0 ? "ally-selectable" : "";
          const isKo = (h.hp || 0) <= 0 ? "ko" : "";
          const pSrc = typeof window.getHeroPortraitPath === "function" ? window.getHeroPortraitPath(h.id) : "";

          const lbTierReady = Math.floor(lbVal / 100);
          const lbBadgeHtml = (lbTierReady >= 1 && (h.hp || 0) > 0)
            ? `<span class="hero-lb-ready-pill t${lbTierReady}">⚡ LB${lbTierReady}${"!".repeat(lbTierReady)}</span>`
            : "";
          const heroStatusesHtml = renderSeparatedStatusChipsHtml(h, false);

          return `
            <div class="hero-side-row ${isTurn} ${allySel} ${isKo}" data-hidx="${idx}">
              <img class="hero-side-portrait" src="${pSrc}" alt="${h.name}" />
              <div class="hero-side-bars">
                <div class="side-bar-track hp">
                  <div class="side-bar-fill hp" style="width:${hpPct}%"></div>
                  ${shPct > 0 ? `<div class="side-bar-shield" style="width:${shPct}%"></div>` : ""}
                </div>
                <div class="side-bar-track mp">
                  <div class="side-bar-fill mp" style="width:${mpPct}%"></div>
                </div>
                <div style="display:flex;align-items:center;gap:4px;">
                  <div class="side-lb-segs" style="flex:1;">
                    <div class="lb-seg ${lbVal >= 100 ? "ready" : ""}"><div style="width:${t1Pct}%"></div></div>
                    <div class="lb-seg locked-tier ${lbVal >= 200 ? "ready" : ""}"><div style="width:${t2Pct}%"></div></div>
                    <div class="lb-seg locked-tier ${lbVal >= 300 ? "ready" : ""}"><div style="width:${t3Pct}%"></div></div>
                  </div>
                  ${lbBadgeHtml}
                </div>
                ${heroStatusesHtml}
              </div>
            </div>
          `;
        }).join("");

        bindStatusChipPopovers(heroBarsCol);

        heroBarsCol.querySelectorAll(".hero-side-row").forEach(row => {
          row.onclick = () => {
            const idx = Number(row.dataset.hidx);
            const ally = sd.party[idx];
            if (!ally) return;
            if (isAllyTargetContext && state.pendingAllyAction) {
              state.selectedAllyIdx = idx;
              const active = getActiveActor();
              const actingHero = active && active.side === "HERO" && sd.party[active.index];
              if (actingHero) {
                if (state.pendingAllyAction.kind === "ITEM") {
                  applyConsumableToAlly(actingHero, state.pendingAllyAction.itemId, state.pendingAllyAction.itemName, ally);
                } else if (state.pendingAllyAction.kind === "SPELL") {
                  actingHero.mp -= state.pendingAllyAction.spell.mpCost;
                  closeAllMenus();
                  setHeroStance(actingHero, state.pendingAllyAction.spell.stanceAnim, 680);
                  applyAllyHealOrBuff(actingHero, state.pendingAllyAction.spell, ally);
                }
              }
            } else {
              state.selectedAllyIdx = idx;
              openHeroCharacterSheet(idx);
            }
          };
        });
      }

      partyZone.innerHTML = indexedParty.map(({ h, idx }, formSlot) => {
        const isTurn = activeActor && activeActor.side === "HERO" && activeActor.index === idx;
        const isAllyTarget = isAllyTargetContext && idx === state.selectedAllyIdx;
        const stance = (h.hp || 0) <= 0 ? "ko" : (h.stance || "idle");
        const candidates = typeof window.getHeroStanceFallbackPaths === "function"
          ? window.getHeroStanceFallbackPaths(h, stance)
          : [`assets/heroes/${h.id}/${h.id}_t01_${stance}.png`, `assets/heroes/${h.id}/${h.id}_t00_${stance}.png`, `assets/heroes/portraits/portrait_${h.id}.png`];

        return `
          <div class="hero-slot open-unit hero-pos-${formSlot} hero-size-${String(h.id || "").toLowerCase()} ${isTurn ? "active-turn" : ""} ${isAllyTarget ? "ally-targeted" : ""} ${isAllyTargetContext && (h.hp || 0) > 0 ? "ally-selectable" : ""} ${h.hp <= 0 ? "ko" : ""}" data-hero-id="${h.id}" data-hidx="${idx}">
            <div class="hero-sprite-wrap">
              <img class="combat-hero-sprite" data-hidx="${idx}" src="${candidates[0]}" alt="${h.name}" />
            </div>
          </div>
        `;
      }).join("");

      partyZone.querySelectorAll(".combat-hero-sprite").forEach(img => {
        const h = sd.party[Number(img.dataset.hidx)];
        if (h) {
          const stance = (h.hp || 0) <= 0 ? "ko" : (h.stance || "idle");
          const candidates = typeof window.getHeroStanceFallbackPaths === "function"
            ? window.getHeroStanceFallbackPaths(h, stance)
            : [`assets/heroes/${h.id}/${h.id}_t01_${stance}.png`, `assets/heroes/${h.id}/${h.id}_t00_${stance}.png`, `assets/heroes/portraits/portrait_${h.id}.png`];
          attachSpriteFallbackChain(img, candidates, "🛡️");
        }
      });

      const handleHeroArenaSelect = (idx) => {
        const ally = sd.party[idx];
        if (!ally) return;
        if (String(ally.id || "").toLowerCase() === "gen") {
          state._genBattleTaps = (state._genBattleTaps || 0) + 1;
          if (state._genBattleTaps === 5 && typeof window.showToast === "function") {
            window.showToast('🎨 Gen: "Wait—who painted this backdrop? The lighting is gorgeous... I kind of want to grab my brushes and add more stars."');
          }
        }
        if (isAllyTargetContext && state.pendingAllyAction) {
          state.selectedAllyIdx = idx;
          const active = getActiveActor();
          const actingHero = active && active.side === "HERO" && sd.party[active.index];
          if (actingHero) {
            if (state.pendingAllyAction.kind === "ITEM") {
              applyConsumableToAlly(actingHero, state.pendingAllyAction.itemId, state.pendingAllyAction.itemName, ally);
            } else if (state.pendingAllyAction.kind === "SPELL") {
              actingHero.mp -= state.pendingAllyAction.spell.mpCost;
              closeAllMenus();
              setHeroStance(actingHero, state.pendingAllyAction.spell.stanceAnim, 680);
              applyAllyHealOrBuff(actingHero, state.pendingAllyAction.spell, ally);
            }
          }
        } else {
          state.selectedAllyIdx = idx;
          openHeroCharacterSheet(idx);
        }
      };

      partyZone.onclick = (ev) => {
        const slotEl = ev.target && ev.target.closest(".hero-slot");
        if (!slotEl) return;
        ev.stopPropagation();
        handleHeroArenaSelect(Number(slotEl.dataset.hidx));
      };

      partyZone.querySelectorAll(".hero-slot").forEach(el => {
        el.onclick = (ev) => {
          ev.stopPropagation();
          handleHeroArenaSelect(Number(el.dataset.hidx));
        };
      });

      if (customPlace && customPlace.heroes && uiCombat) {
        const scalesMap = customPlace.heroScales || {};
        // Exact BASE_HERO_PX from arena_mapper.html (lambchop/mal/beefstew mapped on 9:16 t01; gen mapped on 1:1 t01)
        const mapperBaseHeroPx = { lambchop: 96, mal: 96, gen: 68, beefstew: 96 };
        const normalizeHeroSpriteBox = (spr, hid, sc) => {
          if (!spr) return;
          const baseH = mapperBaseHeroPx[hid] || 68;
          const nw = Number(spr.naturalWidth || 0);
          const nh = Number(spr.naturalHeight || 0);
          const hasDims = nw > 0 && nh > 0;
          const isSquare = hasDims ? (nw / nh >= 0.78) : (hid === "gen");

          let px = Math.round(baseH * sc);
          let liftPx = 0;

          if (hid === "gen") {
            // Gen was mapped using a 1:1 sprite (BASE_HERO_PX.gen = 68)
            if (!isSquare && hasDims) {
              px = Math.round(96 * sc);
              liftPx = -Math.round(px * 0.14);
            }
          } else {
            // Mal, Beefstew & Lambchop were mapped using 9:16 sprites (BASE_HERO_PX = 96).
            // When they load a 1:1 square sprite (such as t00), use the exact 68px 1:1 base from arena_mapper.html
            // and compensate for the 14% bottom transparent margin of the 9:16 canvas.
            const px916 = Math.round(96 * sc);
            if (isSquare && hasDims) {
              px = Math.round(68 * sc);
              liftPx = Math.round(px916 * 0.14);
            } else {
              px = px916;
              liftPx = 0;
            }
          }

          spr.style.setProperty("height", `${px}px`, "important");
          spr.style.setProperty("width", "auto", "important");
          spr.style.maxWidth = `${Math.round(px * 1.35)}px`;
          spr.style.maxHeight = "none";
          spr.style.objectFit = "contain";
          spr.style.marginBottom = `${liftPx}px`;
        };

        partyZone.querySelectorAll(".hero-slot").forEach(el => {
          const hid = String(el.dataset.heroId || "").toLowerCase();
          const c = customPlace.heroes[hid];
          const rawScale = (c && typeof c.scale === "number")
            ? c.scale
            : (typeof scalesMap[hid] === "number" ? scalesMap[hid] : (scalesMap[hid] && typeof scalesMap[hid].scale === "number" ? scalesMap[hid].scale : 1));
          const sc = Math.min(6.50, Math.max(0.50, Number(rawScale || 1)));
          const spr = el.querySelector(".combat-hero-sprite");
          if (spr) {
            normalizeHeroSpriteBox(spr, hid, sc);
            spr.onload = () => normalizeHeroSpriteBox(spr, hid, sc);
          }
          if (c && typeof c.x === "number" && typeof c.y === "number") {
            // Match arena_mapper.html v7.1.8 hero coordinate bounds (-0.05..1.05 x, -0.10..1.25 y)
            const clampedX = Math.min(1.05, Math.max(-0.05, Number(c.x)));
            const clampedY = Math.min(1.25, Math.max(-0.10, Number(c.y)));
            if (uiCombat && el.parentNode !== uiCombat) {
              uiCombat.appendChild(el);
            }
            el.style.position = "absolute";
            el.style.zIndex = String(15 + Math.round(clampedY * 10));
            el.style.left = `${(clampedX * 100).toFixed(2)}%`;
            el.style.top = `${(clampedY * 100).toFixed(2)}%`;
            el.style.transform = "translate(-50%, -100%)";
          }
        });
      }
    }

    const existingDirectBtn = document.getElementById("btn-combat-action-direct");
    if (existingDirectBtn) {
      existingDirectBtn.style.display = "none";
    }

    if (state.active && sd && Array.isArray(sd.party)) {
      const active = getActiveActor();
      const hero = (active && active.side === "HERO" && sd.party[active.index] && (sd.party[active.index].hp || 0) > 0)
        ? sd.party[active.index]
        : (sd.party.find(h => (h.hp || 0) > 0) || null);

      if (hero && (state.phase === "HERO_INPUT" || state.phase === "IDLE") && (!state.menuMode || state.menuMode === "ROOT")) {
        state.phase = "HERO_INPUT";
        showHeroActionMenu(hero);
      }
    }
  }

  function debugSetEnemiesOneHp() {
    if (!state.active) return false;
    state.enemies.forEach(e => {
      if (e.hp > 0) e.hp = 1;
    });
    renderCombatScene();
    return true;
  }

  function debugInstantWin() {
    if (!state.active) return false;
    state.enemies.forEach(e => { e.hp = 0; });
    renderCombatScene();
    handleVictory();
    return true;
  }

  function debugChargePartyLimit(deltaOrTarget = 100, isStep = false) {
    const sd = getSave();
    if (!sd || !Array.isArray(sd.party)) return false;
    sd.party.forEach(h => {
      if ((h.hp || 0) <= 0) return;
      if (state.active) {
        if (isStep) {
          if ((h.lb || 0) >= 300) h.lb = 0;
          addLimitGauge(h, Number(deltaOrTarget || 100));
        } else {
          const cur = Number(h.lb || 0);
          if (cur >= 300) h.lb = 0;
          addLimitGauge(h, 300 - Number(h.lb || 0));
        }
      } else {
        if (isStep) {
          const next = ((Number(h.lb || 0) >= 300) ? 0 : Number(h.lb || 0)) + Number(deltaOrTarget || 100);
          h.lb = Math.max(0, Math.min(300, next));
        } else {
          h.lb = 300;
        }
      }
    });
    if (state.active) renderCombatScene();
    return true;
  }

  function debugTriggerPhase2Ultimate() {
    if (!state.active) return false;
    const sb = state.enemies.find(e => e.isSuperboss && e.hp > 0);
    if (!sb) return false;
    if (!sb._sbPhase2) {
      sb._sbPhase2 = true;
      sb.hp = Math.min(sb.hp, Math.max(1, Math.round(sb.maxHp * 0.49)));
      sb.shieldHp = Math.max(sb.shieldHp || 0, Math.round(sb.maxHp * 0.35));
      sb.atk = Math.round(sb.atk * 1.15);
      sb.matk = Math.round(sb.matk * 1.15);
    }
    executeSuperbossUltimate(sb, () => nextActor(sb));
    return true;
  }

  function debugSkipToDefeat() {
    if (!state.active) return false;
    state.enemies.forEach(e => { e.hp = 0; });
    renderCombatScene();
    handleVictory();
    return true;
  }

  function debugForcePartyWipe() {
    if (!state.active) return false;
    const sd = getSave();
    if (sd && Array.isArray(sd.party)) {
      sd.party.forEach(h => { h.hp = 0; h.stance = "ko"; });
    }
    renderCombatScene();
    handleDefeat();
    return true;
  }

  return {
    start,
    debugTriggerPhase2Ultimate,
    debugSkipToDefeat,
    debugForcePartyWipe,
    resolveCanonicalKey: resolveCanonicalEnemyKey,
    getCatalogMeta: (key) => CANONICAL_ENEMY_CATALOG[String(key || "").toUpperCase()] || null,
    renderCombatScene,
    openCharacterSheet: openHeroCharacterSheet,
    debugSetEnemiesOneHp,
    debugInstantWin,
    debugChargePartyLimit,
    getState: () => state
  };
})();

window.CombatEngine = CombatEngine;
