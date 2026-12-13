const SAVE_KEY = "elementals_save_v1";

const GAME_STATE = {
  TITLE: "TITLE",
  BOARD: "BOARD",
  COMBAT: "COMBAT",
  ARMORY: "ARMORY",
  SHOP: "SHOP"
};

let currentState = GAME_STATE.TITLE;
let saveData = null;

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");

const uiTitle = document.getElementById("ui-title");
const uiBoard = document.getElementById("ui-board");
const titleBgVideo = document.getElementById("title-bg-video");
const titleBgm = document.getElementById("title-bgm");
const btnTitleAudio = document.getElementById("btn-title-audio");
const btnContinue = document.getElementById("btn-continue");
const btnNewGame = document.getElementById("btn-new-game");
const btnMenu = document.getElementById("btn-menu");
const btnCredits = document.getElementById("btn-credits");

const modalMenu = document.getElementById("modal-menu");
const modalCredits = document.getElementById("modal-credits");
const saveCodeBox = document.getElementById("save-code-box");
const saveStatus = document.getElementById("save-status");

let titleAudioUserMuted = false;
let titleAudioPlaying = false;

// Web Audio API + HTMLAudio Hybrid for iOS Reliability
const TITLE_BGM_URL = "assets/title/bgm_title.mp3";
let audioCtx = null;
let bgmBuffer = null;
let bgmSource = null;
let bgmLoading = false;

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

// Synthesized Crisp UI Menu Click Sound (Zero external file required)
function playMenuClickSound() {
  if (titleAudioUserMuted) return;
  try {
    const ctxAudio = getAudioContext();
    if (!ctxAudio) return;

    const now = ctxAudio.currentTime;

    // Subtle metallic/woody RPG tap (two quick pitched pops)
    const osc = ctxAudio.createOscillator();
    const gain = ctxAudio.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.055);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(ctxAudio.destination);

    osc.start(now);
    osc.stop(now + 0.065);
  } catch (_) {}
}

// Attach click sound to all UI & modal buttons automatically
document.addEventListener("pointerdown", (e) => {
  const btn = e.target.closest("button");
  if (btn && !btn.disabled && btn.id !== "btn-title-audio") {
    playMenuClickSound();
  }
}, true);

// Load Title Screen Static Fallback Background
const titleBg = new Image();
let titleBgLoaded = false;
titleBg.onload = () => {
  titleBgLoaded = true;
};
titleBg.src = "assets/title/bg_title_screen.png";

function updateAudioButtonState() {
  if (!btnTitleAudio) return;
  const active = titleAudioPlaying && !titleAudioUserMuted;
  btnTitleAudio.textContent = active ? "♫" : "♪";
  btnTitleAudio.classList.toggle("muted", !active);
}

function stopTitleMusic(resetTime = false) {
  if (bgmSource) {
    try {
      bgmSource.onended = null;
      bgmSource.stop();
      bgmSource.disconnect();
    } catch (_) {}
    bgmSource = null;
  }
  if (titleBgm) {
    titleBgm.pause();
    if (resetTime) titleBgm.currentTime = 0;
  }
  titleAudioPlaying = false;
  updateAudioButtonState();
}

async function startTitleMusic() {
  if (currentState !== GAME_STATE.TITLE || titleAudioUserMuted || titleAudioPlaying) {
    updateAudioButtonState();
    return;
  }

  // Try Web Audio API first (most reliable on iOS Safari / Chrome)
  try {
    const ctxAudio = getAudioContext();
    if (ctxAudio) {
      if (ctxAudio.state === "suspended") {
        await ctxAudio.resume();
      }
      if (!bgmBuffer && !bgmLoading) {
        bgmLoading = true;
        const resp = await fetch(TITLE_BGM_URL);
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        const arrayBuf = await resp.arrayBuffer();
        bgmBuffer = await ctxAudio.decodeAudioData(arrayBuf);
        bgmLoading = false;
      }
      if (bgmBuffer && currentState === GAME_STATE.TITLE && !titleAudioUserMuted) {
        stopTitleMusic(false);
        const src = ctxAudio.createBufferSource();
        src.buffer = bgmBuffer;
        src.connect(ctxAudio.destination);
        src.onended = () => {
          if (bgmSource === src) {
            bgmSource = null;
            titleAudioPlaying = false;
            updateAudioButtonState();
          }
        };
        src.start(0);
        bgmSource = src;
        titleAudioPlaying = true;
        updateAudioButtonState();
        return;
      }
    }
  } catch (err) {
    bgmLoading = false;
    console.warn("Web Audio fallback to <audio>:", err);
  }

  // Fallback to standard HTML5 <audio> element
  if (titleBgm) {
    try {
      titleBgm.muted = false;
      titleBgm.volume = 1.0;
      await titleBgm.play();
      titleAudioPlaying = true;
      updateAudioButtonState();
    } catch (err) {
      console.warn("HTML5 audio play blocked or file missing:", err);
      titleAudioPlaying = false;
      updateAudioButtonState();
    }
  }
}

if (titleBgm) {
  titleBgm.addEventListener("ended", () => {
    titleAudioPlaying = false;
    updateAudioButtonState();
  });
}

if (btnTitleAudio) {
  btnTitleAudio.addEventListener("click", (e) => {
    e.stopPropagation();
    if (titleAudioPlaying && !titleAudioUserMuted) {
      titleAudioUserMuted = true;
      stopTitleMusic(false);
    } else {
      titleAudioUserMuted = false;
      playMenuClickSound();
      startTitleMusic();
    }
  });
}

// Unlock title music on first user tap/click anywhere on the title screen
function unlockTitleAudio() {
  if (currentState === GAME_STATE.TITLE && !titleAudioPlaying && !titleAudioUserMuted) {
    startTitleMusic();
  }
}
document.addEventListener("pointerdown", unlockTitleAudio);
document.addEventListener("touchstart", unlockTitleAudio, { passive: true });

function createDefaultSave() {
  return {
    version: "6.4",
    rubies: 0,
    boardIndex: 1,
    tileIndex: 1,
    level: 1,
    xp: 0,
    armoryUnlocked: [],
    equipped: {
      mal: { weaponTier: 1 },
      beefstew: { weaponTier: 1 },
      gen: { weaponTier: 1 },
      lambchop: { weaponTier: 1 }
    },
    timestamp: Date.now()
  };
}

function loadLocalSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.warn("Save read error:", err);
    return null;
  }
}

function writeLocalSave(data) {
  try {
    data.timestamp = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    saveData = data;
    refreshContinueButton();
  } catch (err) {
    console.warn("Save write error:", err);
  }
}

function refreshContinueButton() {
  btnContinue.disabled = !saveData;
}

function setGameState(newState) {
  currentState = newState;
  const isTitle = newState === GAME_STATE.TITLE;

  uiTitle.classList.toggle("active", isTitle);
  uiBoard.classList.toggle("active", newState === GAME_STATE.BOARD);

  if (isTitle) {
    if (titleBgVideo) {
      titleBgVideo.play().catch(() => {});
    }
    if (!titleAudioUserMuted) {
      startTitleMusic();
    } else {
      updateAudioButtonState();
    }
  } else {
    if (titleBgVideo) {
      titleBgVideo.pause();
    }
    stopTitleMusic(true);
  }

  if (newState === GAME_STATE.BOARD && typeof BoardEngine !== "undefined") {
    BoardEngine.syncFromSave();
  }
}

// Title Screen Listeners
btnContinue.addEventListener("click", () => {
  if (!saveData) return;
  setGameState(GAME_STATE.BOARD);
});

btnNewGame.addEventListener("click", () => {
  if (saveData) {
    const ok = confirm("Start a New Run? Your Persistent Armory stays intact, while current board progress resets to Tile 1.");
    if (!ok) return;
    const preservedArmory = Array.isArray(saveData.armoryUnlocked) ? saveData.armoryUnlocked : [];
    const fresh = createDefaultSave();
    fresh.armoryUnlocked = preservedArmory;
    writeLocalSave(fresh);
  } else {
    writeLocalSave(createDefaultSave());
  }
  setGameState(GAME_STATE.BOARD);
});

btnMenu.addEventListener("click", () => {
  saveStatus.textContent = "";
  saveCodeBox.value = saveData ? btoa(JSON.stringify(saveData)) : "";
  modalMenu.classList.remove("hidden");
});

document.getElementById("btn-close-menu").addEventListener("click", () => {
  modalMenu.classList.add("hidden");
});

btnCredits.addEventListener("click", () => {
  modalCredits.classList.remove("hidden");
});

document.getElementById("btn-close-credits").addEventListener("click", () => {
  modalCredits.classList.add("hidden");
});

// Board Screen Listeners
document.getElementById("btn-board-title").addEventListener("click", () => {
  setGameState(GAME_STATE.TITLE);
});

document.getElementById("btn-roll-dice").addEventListener("click", () => {
  if (typeof BoardEngine !== "undefined") BoardEngine.rollDice();
});

document.getElementById("btn-prev-board").addEventListener("click", () => {
  if (typeof BoardEngine !== "undefined") BoardEngine.switchBoard(-1);
});

document.getElementById("btn-next-board").addEventListener("click", () => {
  if (typeof BoardEngine !== "undefined") BoardEngine.switchBoard(1);
});

// Zoom & Camera Controls
const btnZoomIn = document.getElementById("btn-zoom-in");
if (btnZoomIn) {
  btnZoomIn.addEventListener("click", () => {
    if (typeof BoardEngine !== "undefined") BoardEngine.adjustZoom(0.75);
  });
}

const btnZoomOut = document.getElementById("btn-zoom-out");
if (btnZoomOut) {
  btnZoomOut.addEventListener("click", () => {
    if (typeof BoardEngine !== "undefined") BoardEngine.adjustZoom(-0.75);
  });
}

const btnCenterCam = document.getElementById("btn-center-cam");
if (btnCenterCam) {
  btnCenterCam.addEventListener("click", () => {
    if (typeof BoardEngine !== "undefined") BoardEngine.recenterCamera();
  });
}

// Touch & Mouse Drag / Pinch-to-Zoom on Canvas
canvas.addEventListener("pointerdown", (e) => {
  if (currentState === GAME_STATE.BOARD && typeof BoardEngine !== "undefined") {
    BoardEngine.handlePointerDown(e, canvas);
  }
});

canvas.addEventListener("pointermove", (e) => {
  if (currentState === GAME_STATE.BOARD && typeof BoardEngine !== "undefined") {
    BoardEngine.handlePointerMove(e, canvas);
  }
});

canvas.addEventListener("pointerup", (e) => {
  if (currentState === GAME_STATE.BOARD && typeof BoardEngine !== "undefined") {
    BoardEngine.handlePointerUp(e, canvas);
  }
});

canvas.addEventListener("pointercancel", (e) => {
  if (currentState === GAME_STATE.BOARD && typeof BoardEngine !== "undefined") {
    BoardEngine.handlePointerUp(e, canvas);
  }
});

// Export / Import Save Code
document.getElementById("btn-export-save").addEventListener("click", async () => {
  if (!saveData) {
    saveStatus.textContent = "No save data yet—start a New Game first.";
    return;
  }
  const encoded = btoa(JSON.stringify(saveData));
  saveCodeBox.value = encoded;
  try {
    await navigator.clipboard.writeText(encoded);
    saveStatus.textContent = "Save code copied to clipboard!";
  } catch {
    saveCodeBox.select();
    saveStatus.textContent = "Code generated—select and copy the text above.";
  }
});

document.getElementById("btn-import-save").addEventListener("click", () => {
  const rawCode = saveCodeBox.value.trim();
  if (!rawCode) {
    saveStatus.textContent = "Paste a valid save code first.";
    return;
  }
  try {
    const decoded = JSON.parse(atob(rawCode));
    if (!decoded || typeof decoded !== "object" || !decoded.version) {
      throw new Error("Invalid structure");
    }
    writeLocalSave(decoded);
    saveStatus.textContent = "Save restored successfully!";
  } catch {
    saveStatus.textContent = "Invalid save code. Check that nothing was cut off.";
  }
});

// Render Loop
function render(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (currentState === GAME_STATE.TITLE) {
    if (titleBgLoaded) {
      ctx.drawImage(titleBg, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = "#111522";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#f6d57e";
      ctx.font = "bold 28px Georgia";
      ctx.textAlign = "center";
      ctx.fillText("ELEMENTALS", canvas.width / 2, canvas.height * 0.22);
    }
  } else if (currentState === GAME_STATE.BOARD && typeof BoardEngine !== "undefined") {
    BoardEngine.update(now);
    BoardEngine.render(ctx, canvas);
  }

  requestAnimationFrame(render);
}

// Init
if (typeof BoardEngine !== "undefined") {
  BoardEngine.initAssets();
}
saveData = loadLocalSave();
refreshContinueButton();
setGameState(GAME_STATE.TITLE);
requestAnimationFrame(render);
