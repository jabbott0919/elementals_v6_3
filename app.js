<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>Elementals - Mobile Weapon Aligner</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, sans-serif; background: #18181b; color: #f4f4f5; margin: 0; padding: 12px; display: flex; flex-direction: column; align-items: center; gap: 12px; overflow-x: hidden; }
  .canvas-wrap { width: 100%; max-width: 420px; aspect-ratio: 1 / 1; position: relative; z-index: 1; }
  canvas { width: 100%; height: 100%; display: block; background: #09090b; border: 2px solid #3f3f46; border-radius: 10px; touch-action: none; }
  .panel { background: #27272a; padding: 14px; border-radius: 10px; width: 100%; max-width: 420px; display: flex; flex-direction: column; gap: 12px; position: relative; z-index: 10; touch-action: manipulation; }
  .picker-row { display: flex; gap: 6px; align-items: center; }
  .step-btn { background: #3f3f46; color: #fff; border: none; border-radius: 8px; min-width: 44px; min-height: 44px; font-size: 16px; font-weight: bold; }
  select { flex: 1; min-height: 44px; background: #18181b; color: #fff; border: 1px solid #52525b; padding: 8px 10px; border-radius: 8px; font-size: 16px; -webkit-appearance: menulist; appearance: menulist; }
  label { display: flex; flex-direction: column; font-size: 13px; gap: 4px; color: #a1a1aa; }
  input[type="range"] { width: 100%; height: 30px; margin: 0; }
  .row { display: flex; justify-content: space-between; align-items: center; color: #fff; font-weight: 600; font-size: 14px; }
  .nudge-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .nudge-btn { background: #3f3f46; color: #fff; border: none; padding: 12px 0; border-radius: 6px; font-size: 15px; font-weight: bold; }
  .grip-box-panel { background: #18181b; border: 1px solid #3f3f46; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 10px; }
  .btn-row { display: flex; gap: 8px; }
  button.action { flex: 1; background: #3b82f6; color: white; border: none; padding: 12px 8px; border-radius: 8px; font-weight: bold; font-size: 13px; min-height: 44px; }
  button.save { background: #10b981; }
  button.batch { background: #8b5cf6; }
  textarea { width: 100%; background: #18181b; color: #4ade80; border: 1px solid #3f3f46; border-radius: 8px; padding: 8px; font-family: monospace; height: 100px; font-size: 12px; }
  .status { font-size: 13px; color: #fbbf24; min-height: 18px; word-break: break-word; font-weight: 500; }
</style>
</head>
<body>
<div class="canvas-wrap"><canvas id="stage" width="420" height="420"></canvas></div>
<div class="panel">
  <label>Hero Stance</label>
  <div class="picker-row">
    <button type="button" class="step-btn" onclick="stepSelect(heroSelect,-1)">◀</button>
    <select id="heroSelect"></select>
    <button type="button" class="step-btn" onclick="stepSelect(heroSelect,1)">▶</button>
  </div>
  <label>Weapon</label>
  <div class="picker-row">
    <button type="button" class="step-btn" onclick="stepSelect(weaponSelect,-1)">◀</button>
    <select id="weaponSelect"></select>
    <button type="button" class="step-btn" onclick="stepSelect(weaponSelect,1)">▶</button>
  </div>
  <div id="statusMsg" class="status"></div>
  <div class="nudge-row">
    <button type="button" class="nudge-btn" onclick="nudge(-1,0)">◀ X</button>
    <button type="button" class="nudge-btn" onclick="nudge(1,0)">X ▶</button>
    <button type="button" class="nudge-btn" onclick="nudge(0,-1)">▲ Y</button>
    <button type="button" class="nudge-btn" onclick="nudge(0,1)">Y ▼</button>
  </div>
  <label><div class="row"><span>X Offset</span><span id="xVal">0</span></div><input type="range" id="xSlider" min="-200" max="200" value="0"></label>
  <label><div class="row"><span>Y Offset</span><span id="yVal">0</span></div><input type="range" id="ySlider" min="-200" max="200" value="0"></label>
  <label><div class="row"><span>Weapon Rotation</span><span id="rotVal">0°</span></div><input type="range" id="rotSlider" min="-180" max="180" value="0"></label>
  <label><div class="row"><span>Weapon Scale</span><span id="scaleVal">0.50</span></div><input type="range" id="scaleSlider" min="0.05" max="2.0" step="0.05" value="0.5"></label>
  <label style="flex-direction:row;align-items:center;gap:10px;color:#fff;"><input type="checkbox" id="behindCheck" style="width:22px;height:22px;"> Draw Weapon Behind Hero</label>
  <div class="grip-box-panel">
    <label style="flex-direction:row;align-items:center;gap:10px;color:#38bdf8;font-weight:600;"><input type="checkbox" id="gripShowCheck" checked style="width:20px;height:20px;"> Show Transparent Grip Block</label>
    <label><div class="row"><span>Grip Block Size</span><span id="gripSizeVal">36px</span></div><input type="range" id="gripSizeSlider" min="10" max="120" value="36"></label>
    <label><div class="row"><span>Grip Block Angle</span><span id="gripRotVal">0°</span></div><input type="range" id="gripRotSlider" min="-180" max="180" value="0"></label>
    <label style="flex-direction:row;align-items:center;gap:10px;color:#a1a1aa;font-size:12px;"><input type="checkbox" id="gripLockCheck" checked style="width:18px;height:18px;"> Match Weapon Rotation (+ Offset)</label>
  </div>
  <div class="btn-row">
    <button type="button" class="action save" id="saveComboBtn">Save Combo</button>
    <button type="button" class="action batch" id="copyTiersBtn">Copy to All Tiers</button>
  </div>
  <button type="button" class="action" id="copyAllBtn">Copy Master JSON</button>
  <textarea id="output" readonly></textarea>
</div>
<script src="app.js?v=7"></script>
</body>
</html>

