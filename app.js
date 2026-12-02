const statusMsg = document.getElementById('statusMsg');

try {
  const HEROES = ["beefstew", "mal", "gen", "lambchop"];
  const STANCES = ["idle", "attack", "cast", "hurt", "victory", "ko"];
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const heroSelect = document.getElementById('heroSelect');
  const weaponSelect = document.getElementById('weaponSelect');

  HEROES.forEach(h => {
    STANCES.forEach(s => {
      const f = `${h}_${s}.png`;
      heroSelect.appendChild(new Option(f, f));
    });
  });

  HEROES.forEach(h => {
    for (let t = 1; t <= 20; t++) {
      const f = `wpn_${h}_t${String(t).padStart(2, '0')}.png`;
      weaponSelect.appendChild(new Option(f, f));
    }
  });

  let heroImg = null, weaponImg = null, isDragging = false, dragStart = { x: 0, y: 0 };
  let state = { x: 0, y: 0, rot: 0, scale: 0.5, behind: false };
  let gripBox = { show: true, size: 36, rot: 0, lock: true };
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
    state = masterData[key] ? { ...masterData[key] } : { x: 0, y: 0, rot: 0, scale: 0.5, behind: false };
    syncUI();
    loadSprite(`assets/heroes/${heroSelect.value}`, img => heroImg = img);
    loadSprite(`assets/weapons/${weaponSelect.value}`, img => weaponImg = img);
  }

  heroSelect.addEventListener('change', loadPair);
  weaponSelect.addEventListener('change', loadPair);

  const xSlider = document.getElementById('xSlider');
  const ySlider = document.getElementById('ySlider');
  const rotSlider = document.getElementById('rotSlider');
  const scaleSlider = document.getElementById('scaleSlider');
  const behindCheck = document.getElementById('behindCheck');
  const gripShowCheck = document.getElementById('gripShowCheck');
  const gripSizeSlider = document.getElementById('gripSizeSlider');
  const gripRotSlider = document.getElementById('gripRotSlider');
  const gripLockCheck = document.getElementById('gripLockCheck');
  const output = document.getElementById('output');

  function syncUI() {
    xSlider.value = state.x; document.getElementById('xVal').textContent = state.x;
    ySlider.value = state.y; document.getElementById('yVal').textContent = state.y;
    rotSlider.value = state.rot; document.getElementById('rotVal').textContent = state.rot + '°';
    scaleSlider.value = state.scale; document.getElementById('scaleVal').textContent = state.scale.toFixed(2);
    behindCheck.checked = state.behind;

    gripShowCheck.checked = gripBox.show;
    gripSizeSlider.value = gripBox.size; document.getElementById('gripSizeVal').textContent = gripBox.size + 'px';
    gripRotSlider.value = gripBox.rot; document.getElementById('gripRotVal').textContent = gripBox.rot + '°';
    gripLockCheck.checked = gripBox.lock;

    output.value = JSON.stringify(masterData, null, 2);
    draw();
  }

  xSlider.oninput = () => { state.x = parseFloat(xSlider.value); syncUI(); };
  ySlider.oninput = () => { state.y = parseFloat(ySlider.value); syncUI(); };
  rotSlider.oninput = () => { state.rot = parseFloat(rotSlider.value); syncUI(); };
  scaleSlider.oninput = () => { state.scale = parseFloat(scaleSlider.value); syncUI(); };
  behindCheck.oninput = () => { state.behind = behindCheck.checked; syncUI(); };

  gripShowCheck.oninput = () => { gripBox.show = gripShowCheck.checked; syncUI(); };
  gripSizeSlider.oninput = () => { gripBox.size = parseInt(gripSizeSlider.value, 10); syncUI(); };
  gripRotSlider.oninput = () => { gripBox.rot = parseInt(gripRotSlider.value, 10); syncUI(); };
  gripLockCheck.oninput = () => { gripBox.lock = gripLockCheck.checked; syncUI(); };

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
    const wMatch = weaponSelect.value.match(/^wpn_([a-z]+)_t\d+\.png$/);
    if (!wMatch) return;
    for (let t = 1; t <= 20; t++) {
      masterData[`${hFile}__wpn_${wMatch[1]}_t${String(t).padStart(2, '0')}.png`] = { ...state };
    }
    localStorage.setItem('elementals_alignments', JSON.stringify(masterData));
    syncUI();
    statusMsg.textContent = `Applied to all 20 tiers (${wMatch[1]}) for ${hFile}!`;
  };

  document.getElementById('copyAllBtn').onclick = () => {
    navigator.clipboard.writeText(output.value);
    statusMsg.textContent = "Copied Master JSON!";
  };

  function draw() {
    ctx.clearRect(0, 0, 420, 420);
    let hs = heroImg ? Math.min(300 / heroImg.width, 300 / heroImg.height, 1) : 1;
    const dHero = () => { if (heroImg) { const w = heroImg.width * hs, h = heroImg.height * hs; ctx.drawImage(heroImg, 210 - w / 2, 210 - h / 2, w, h); } };
    const dWpn = () => { if (weaponImg) { ctx.save(); ctx.translate(210 + state.x, 210 + state.y); ctx.rotate(state.rot * Math.PI / 180); const ws = hs * state.scale; ctx.scale(ws, ws); ctx.drawImage(weaponImg, -weaponImg.width / 2, -weaponImg.height / 2); ctx.restore(); } };
    state.behind ? (dWpn(), dHero()) : (dHero(), dWpn());

    if (gripBox.show) {
      ctx.save();
      ctx.translate(210 + state.x, 210 + state.y);
      ctx.rotate(((gripBox.lock ? state.rot : 0) + gripBox.rot) * Math.PI / 180);
      const half = gripBox.size / 2;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-half, -half, gripBox.size, gripBox.size);
      ctx.strokeRect(-half, -half, gripBox.size, gripBox.size);
      ctx.restore();
    }
  }

  loadPair();
} catch (err) {
  if (statusMsg) statusMsg.textContent = "JS Error: " + err.message;
}
