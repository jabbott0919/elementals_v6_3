const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

// Configuration — adjust folder path or JSON filename if needed
const ASSET_PATH = './assets/';
const JSON_FILE = './weapon_offsets.json';

let weaponOffsets = {};
const imageCache = {};

// Current test state
const state = {
  hero: 'beefstew',
  stance: 'idle',
  tier: 't01'
};

// Load a single image with caching
function loadImage(filename) {
  if (imageCache[filename]) return Promise.resolve(imageCache[filename]);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      imageCache[filename] = img;
      resolve(img);
    };
    img.onerror = () => {
      console.warn('Missing sprite:', ASSET_PATH + filename);
      resolve(null);
    };
    img.src = ASSET_PATH + filename;
  });
}

// Draw hero and weapon using your saved JSON offsets
function drawHeroWithWeapon(heroImg, heroFile, weaponImg, weaponFile, centerX, centerY) {
  const key = `${heroFile}__${weaponFile}`;
  const data = weaponOffsets[key] || { x: 0, y: 0, rot: 0, scale: 0.5, behind: false, gripCut: false };

  const renderWeapon = () => {
    if (!weaponImg) return;
    ctx.save();
    ctx.translate(centerX + data.x, centerY + data.y);
    ctx.rotate((data.rot * Math.PI) / 180);
    ctx.scale(data.scale, data.scale);

    if (data.gripCut) {
      const offCanvas = document.createElement('canvas');
      offCanvas.width = weaponImg.width;
      offCanvas.height = weaponImg.height;
      const offCtx = offCanvas.getContext('2d');

      offCtx.drawImage(weaponImg, 0, 0);
      offCtx.save();
      offCtx.translate(weaponImg.width / 2 + data.gx, weaponImg.height / 2 + data.gy);
      offCtx.rotate((data.gRot * Math.PI) / 180);
      offCtx.clearRect(-data.gSize / 2, -data.gSize / 2, data.gSize, data.gSize);
      offCtx.restore();

      ctx.drawImage(offCanvas, -weaponImg.width / 2, -weaponImg.height / 2);
    } else {
      ctx.drawImage(weaponImg, -weaponImg.width / 2, -weaponImg.height / 2);
    }
    ctx.restore();
  };

  if (data.behind) {
    renderWeapon();
    if (heroImg) ctx.drawImage(heroImg, centerX - heroImg.width / 2, centerY - heroImg.height / 2);
  } else {
    if (heroImg) ctx.drawImage(heroImg, centerX - heroImg.width / 2, centerY - heroImg.height / 2);
    renderWeapon();
  }

  statusEl.textContent = weaponOffsets[key]
    ? `Loaded: ${key}`
    : `No offset found for: ${key}`;
}

// Main render function
async function renderScene() {
  const heroFile = `${state.hero}_${state.stance}.png`;
  const weaponFile = `wpn_${state.hero}_${state.tier}.png`;

  const [heroImg, weaponImg] = await Promise.all([
    loadImage(heroFile),
    loadImage(weaponFile)
  ]);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle floor shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(canvas.width / 2, canvas.height / 2 + 120, 90, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  drawHeroWithWeapon(heroImg, heroFile, weaponImg, weaponFile, canvas.width / 2, canvas.height / 2);
}

// Wire up HUD test buttons
document.getElementById('heroBtns').addEventListener('click', (e) => {
  if (e.target.tagName !== 'BUTTON') return;
  document.querySelectorAll('#heroBtns button').forEach(b => b.classList.remove('active'));
  e.target.classList.add('active');
  state.hero = e.target.dataset.hero;
  renderScene();
});

document.getElementById('stanceBtns').addEventListener('click', (e) => {
  if (e.target.tagName !== 'BUTTON') return;
  document.querySelectorAll('#stanceBtns button').forEach(b => b.classList.remove('active'));
  e.target.classList.add('active');
  state.stance = e.target.dataset.stance;
  renderScene();
});

// Initialize game
async function init() {
  try {
    const res = await fetch(JSON_FILE);
    if (!res.ok) throw new Error('JSON not found');
    weaponOffsets = await res.json();
    statusEl.textContent = `Loaded ${Object.keys(weaponOffsets).length} weapon alignments.`;
    renderScene();
  } catch (err) {
    statusEl.textContent = `Error loading ${JSON_FILE} — check filename/path.`;
    console.error(err);
  }
}

init();
