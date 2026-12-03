const statusMsg = document.getElementById('statusMsg');

try {
  const HEROES = ["beefstew", "mal", "gen", "lambchop"];
  const STANCES = ["idle", "attack", "cast", "hurt", "victory", "ko"];
  const MAX_TIERS = 13;

  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const wpnCanvas = document.createElement('canvas');
  wpnCanvas.width = 420;
  wpnCanvas.height = 420;
  const wCtx = wpnCanvas.getContext('2d');

  const heroSelect = document.getElementById('heroSelect');
  const weaponSelect = document.getElementById('weaponSelect');

  HEROES.forEach(h => STANCES.forEach(s => heroSelect.appendChild(new Option(`${h}_${s}.png`, `${h}_${s}.png`))));
  HEROES.forEach(h => {
    for (let t = 1; t <= MAX_TIERS; t++) {
      const f = `wpn_${h}_t${String(t).padStart(2, '0')}.png`;
      weaponSelect.appendChild(new Option(f, f));
    }
    if (h === "gen") {
      for (let t = 1; t <= MAX_TIERS; t++) {
        const f = `wpn_gen_loose_t${String(t).padStart(2, '0')}.png`;
        weaponSelect.appendChild(new Option(f, f));
      }
    }
  });

  let heroImg = null, weaponImg = null, isDragging = false, dragStart = { x: 0, y: 0 };
  const defaultState = () => ({
    x: 0, y: 0, rot: 0, scale: 0.5, behind: false,
    gripCut: true, gx: 0, gy: 0, gSize: 22, gRot: 0,
    grip2Cut: false, g2x: 0, g2y: 0, g2Size: 22, g2Rot: 0
  });
  let state = defaultState();
  let masterData = JSON.parse(localStorage.getItem('elementals_alignments') || '{}');

  window.stepSelect = function(sel, dir) {
    sel.selectedIndex = (sel.selectedIndex + dir + sel.options.length) % sel.options.length;
    loadPair();
  };

  window.nudge = function(dx, dy) {
    state.x += dx;
    state.y += dy;
    syncUI();
  };

  function loadSprite(path, cb) {
    statusMsg.textContent = `Loading ${path}...`;
    const img = new Image();
    img.onload = () => { statusMsg.textContent = ""; cb(img); draw(); };
    img.onerror = () => { statusMsg.textContent = `Missing: ${path}`; cb(null); draw(); };
    img.src = path;
  }

  function loadPair() {
    const key = `${heroSelect.value}__${weaponSelect.value}`;
    state = masterData[key] ? { ...defaultState(), ...masterData[key] } : defaultState();
    syncUI();
    loadSprite(`assets/heroes/${heroSelect.value}`, img => heroImg = img);
    loadSprite(`assets/weapons/${weaponSelect.value}`, img => weaponImg = img);
  }

  heroSelect.addEventListener('change', loadPair);
  weaponSelect.addEventListener('change', loadPair);

  const pairs = [
    ['x', 'xSlider', 'xNum', false],
    ['y', 'ySlider', 'yNum', false],
    ['rot', 'rotSlider', 'rotNum', false],
    ['scale', 'scaleSlider', 'scaleNum', true],
    ['gx', 'gripXSlider', 'gripXNum', false],
    ['gy', 'gripYSlider', 'gripYNum', false],
    ['gSize', 'gripSizeSlider', 'gripSizeNum', false],
    ['gRot', 'gripRotSlider', 'gripRotNum', false],
    ['g2x', 'grip2XSlider', 'grip2XNum', false],
    ['g2y', 'grip2YSlider', 'grip2YNum', false],
    ['g2Size', 'grip2SizeSlider', 'grip2SizeNum', false],
    ['g2Rot', 'grip2RotSlider', 'grip2RotNum', false]
  ];

  const behindCheck = document.getElementById('behindCheck');
  const gripShowCheck = document.getElementById('gripShowCheck');
  const grip2ShowCheck = document.getElementById('grip2ShowCheck');
  const output = document.getElementById('output');

  function syncUI(skipNumKey = null) {
    pairs.forEach(([key, sId, nId, isFloat]) => {
      const sEl = document.getElementById(sId);
      const nEl = document.getElementById(nId);
      sEl.value = state[key];
      if (skipNumKey !== key) {
        nEl.value = isFloat ? Number(state[key]).toFixed(2) : state[key];
      }
    });
    behindCheck.checked = state.behind;
    gripShowCheck.checked = state.gripCut;
    grip2ShowCheck.checked = state.grip2Cut;
    output.value = JSON.stringify(masterData, null, 2);
    draw();
  }

  pairs.forEach(([key, sId, nId, isFloat]) => {
    const sEl = document.getElementById(sId);
    const nEl = document.getElementById(nId);
    sEl.oninput = () => {
      state[key] = isFloat ? parseFloat(sEl.value) : parseInt(sEl.value, 10);
      syncUI();
    };
    nEl.oninput = () => {
      const val = isFloat ? parseFloat(nEl.value) : parseInt(nEl.value, 10);
      if (!isNaN(val)) {
        state[key] = val;
        syncUI(key);
      }
    };
    nEl.onchange = () => syncUI();
  });

  behindCheck.oninput = () => { state.behind = behindCheck.checked; syncUI(); };
  gripShowCheck.oninput = () => { state.gripCut = gripShowCheck.checked; syncUI(); };
  grip2ShowCheck.oninput = () => { state.grip2Cut = grip2ShowCheck.checked; syncUI(); };

  function getPos(e) {
    const r = canvas.getBoundingClientRect(), s = canvas.width / r.width;
    const cx = e.touches ? e.touches[0].clientX : e.clientX, cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: (cx - r.left) * s, y: (cy - r.top) * s };
  }

  canvas.addEventListener('mousedown', e => { isDragging = true; const p = getPos(e); dragStart = { x: p.x - state.x, y: p.y - state.y }; });
  canvas.addEventListener('touchstart', e => { isDragging = true; const p = getPos(e); dragStart = { x: p.x - state.x, y: p.y - state.y }; }, { passive: false });
  window.addEventListener('mousemove', e => { if (!isDragging) return; const p = getPos(e); state.x = Math.round(p.x - dragStart.x); state.y = Math.round(p.y - dragStart.y); syncUI(); });
  window.addEventListener('touchmove', e => { if (!isDragging) return; e.preventDefault(); const p = getPos(e); state.x = Math.round(p.x - dragStart.x); state.y = Math.round(p.y - dragStart.y); syncUI(); }, { passive: false });
  window.addEventListener('mouseup', () => isDragging = false);
  window.addEventListener('touchend', () => isDragging = false);

  document.getElementById('saveComboBtn').onclick = () => {
    const k = `${heroSelect.value}__${weaponSelect.value}`;
    masterData[k] = { ...state };
    localStorage.setItem('elementals_alignments', JSON.stringify(masterData));
    syncUI();
    statusMsg.textContent = `Saved ${k}!`;
  };

  document.getElementById('copyTiersBtn').onclick = () => {
    const hFile = heroSelect.value;
    const wMatch = weaponSelect.value.match(/^(wpn_[a-z_]+)_t\d+\.png$/);
    if (!wMatch) return;
    for (let t = 1; t <= MAX_TIERS; t++) {
      masterData[`${hFile}__${wMatch[1]}_t${String(t).padStart(2, '0')}.png`] = { ...state };
    }
    localStorage.setItem('elementals_alignments', JSON.stringify(masterData));
    syncUI();
    statusMsg.textContent = `Applied to all ${MAX_TIERS} tiers (${wMatch[1]}) for ${hFile}!`;
  };

  document.getElementById('copyAllBtn').onclick = () => {
    navigator.clipboard.writeText(output.value);
    statusMsg.textContent = "Copied Master JSON!";
  };

  function applyCutout(cx, cy, cSize, cRot) {
    wCtx.save();
    wCtx.translate(210 + state.x, 210 + state.y);
    wCtx.rotate(state.rot * Math.PI / 180);
    wCtx.translate(cx, cy);
    wCtx.rotate(cRot * Math.PI / 180);
    wCtx.globalCompositeOperation = 'destination-out';
    const half = cSize / 2;
    wCtx.fillStyle = '#000';
    wCtx.fillRect(-half, -half, cSize, cSize);
    wCtx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, 420, 420);
    let hs = heroImg ? Math.min(300 / heroImg.width, 300 / heroImg.height, 1) : 1;

    const dHero = () => {
      if (!heroImg) return;
      const w = heroImg.width * hs, h = heroImg.height * hs;
      ctx.drawImage(heroImg, 210 - w / 2, 210 - h / 2, w, h);
    };

    const dWpn = () => {
      if (!weaponImg) return;
      wCtx.clearRect(0, 0, 420, 420);
      wCtx.save();
      wCtx.globalCompositeOperation = 'source-over';
      wCtx.translate(210 + state.x, 210 + state.y);
      wCtx.rotate(state.rot * Math.PI / 180);
      const ws = hs * state.scale;
      wCtx.scale(ws, ws);
      wCtx.drawImage(weaponImg, -weaponImg.width / 2, -weaponImg.height / 2);
      wCtx.restore();

      if (state.gripCut) applyCutout(state.gx, state.gy, state.gSize, state.gRot);
      if (state.grip2Cut) applyCutout(state.g2x, state.g2y, state.g2Size, state.g2Rot);

      ctx.drawImage(wpnCanvas, 0, 0);
    };

    state.behind ? (dWpn(), dHero()) : (dHero(), dWpn());
  }

  loadPair();
} catch (err) {
  if (statusMsg) statusMsg.textContent = "JS Error: " + err.message;
}
