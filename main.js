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
const btnContinue = document.getElementById("btn-continue");
const btnNewGame = document.getElementById("btn-new-game");
const btnMenu = document.getElementById("btn-menu");
const btnCredits = document.getElementById("btn-credits");

const modalMenu = document.getElementById("modal-menu");
const modalCredits = document.getElementById("modal-credits");
const saveCodeBox = document.getElementById("save-code-box");
const saveStatus = document.getElementById("save-status");

// Load Title Screen Background
const titleBg = new Image();
let titleBgLoaded = false;
titleBg.onload = () => {
  titleBgLoaded = true;
};
titleBg.src = "assets/ui/bg_title_screen.png";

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
  uiTitle.classList.toggle("active", newState === GAME_STATE.TITLE);
  uiBoard.classList.toggle("active", newState === GAME_STATE.BOARD);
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

// Touch & Mouse Drag Scouting + Branch Taps
canvas.addEventListener("touchstart", (e) => {
  if (currentState === GAME_STATE.BOARD && e.touches.length > 0 && typeof BoardEngine !== "undefined") {
    e.preventDefault();
    BoardEngine.handlePointerDown(e.touches[0].clientX, e.touches[0].clientY, canvas);
  }
}, { passive: false });

canvas.addEventListener("touchmove", (e) => {
  if (currentState === GAME_STATE.BOARD && e.touches.length > 0 && typeof BoardEngine !== "undefined") {
    e.preventDefault();
    BoardEngine.handlePointerMove(e.touches[0].clientX, e.touches[0].clientY, canvas);
  }
}, { passive: false });

canvas.addEventListener("touchend", (e) => {
  if (currentState === GAME_STATE.BOARD && e.changedTouches.length > 0 && typeof BoardEngine !== "undefined") {
    e.preventDefault();
    BoardEngine.handlePointerUp(e.changedTouches[0].clientX, e.changedTouches[0].clientY, canvas);
  }
}, { passive: false });

canvas.addEventListener("mousedown", (e) => {
  if (currentState === GAME_STATE.BOARD && typeof BoardEngine !== "undefined") {
    BoardEngine.handlePointerDown(e.clientX, e.clientY, canvas);
  }
});

canvas.addEventListener("mousemove", (e) => {
  if (currentState === GAME_STATE.BOARD && typeof BoardEngine !== "undefined") {
    BoardEngine.handlePointerMove(e.clientX, e.clientY, canvas);
  }
});

canvas.addEventListener("mouseup", (e) => {
  if (currentState === GAME_STATE.BOARD && typeof BoardEngine !== "undefined") {
    BoardEngine.handlePointerUp(e.clientX, e.clientY, canvas);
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
