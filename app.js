const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const JSON_FILE = './weapon_offsets.json';
let weaponOffsets = {};
const imageCache = {};

const state = {
  hero: 'beefstew',
  stance: 'idle',
  tier: 't01'
};

// Try loading from common paths automatically
function loadImage(filename) {
  if (imageCache[filename]) return Promise.resolve(imageCache[filename]);

  const candidates = [
    `./assets/${filename}`,
    `./${filename}`,
    `./assets/heroes/${filename}`,
    `./assets/weapons/${filename}`,
    `./sprites/${filename}`
  ];

  return new Promise((resolve) => {
    let idx = 0;
    function tryNext() {
      if (idx >= candidates.length) {
        resolve({ img: null, failedUrl: candidates[0] });
        return;
      }
      const url = candidates[idx++];
      const img = new Image();
      img.onload = () => {
        imageCache[filename] = { img, url };
        resolve(imageCache[filename]);
      };
      img.onerror = tryNext;
      img.src = url;
    }
    tryNext();
  });
}

function drawHeroWithWeapon(heroRes, heroFile, weaponRes, weaponFile, centerX, centerY) {
  const key = `${heroFile}__${weaponFile}`;
  const data = weaponOffsets[key] || { x: 0, y: 0, rot: 0, scale: 0.5, behind: false, gripCut: false };

  const heroImg = heroRes.img;
  const weaponImg = weaponRes.img;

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

  if (!heroImg || !weaponImg) {
    statusEl.textContent = `Missing: ${!heroImg ? heroFile : ''} ${!weaponImg ? weaponFile : ''}`;
  } else {
    statusEl.textContent = `OK: ${heroRes.url}`;
  }
}

async function renderScene() {
  const heroFile = `${state.hero}_${state.stance}.png`;
  const weaponFile = `wpn_${state.hero}_${state.tier}.png`;

  const [heroRes, weaponRes] = await Promise.all([
    loadImage(heroFile),
    loadImage(weaponFile)
  ]);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(canvas.width / 2, canvas.height / 2 + 120, 90, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  drawHeroWithWeapon(heroRes, heroFile, weaponRes, weaponFile, canvas.width / 2, canvas.height / 2);
}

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

async function init() {
  try {
    const res = await fetch(JSON_FILE);
    if (!res.ok) throw new Error('JSON not found');
    weaponOffsets = await res.json();
    renderScene();
  } catch (err) {
    statusEl.textContent = `Error loading ${JSON_FILE}`;
    console.error(err);
  }
}

init();
