// rest.js — Elementals Campfire Rest Recovery Modal (v6.6)
(function () {
  'use strict';

  const SAVE_KEY = 'elementals_save_v1';

  // Fallback party roster if saveData.party hasn't been initialized yet
    const DEFAULT_PARTY = [
    { id: 'gen', name: 'Gen', element: 'Ice', hp: 100, maxHp: 100, mp: 60, maxMp: 60 },
    { id: 'mal', name: 'Mal', element: 'Dark', hp: 95, maxHp: 95, mp: 75, maxMp: 75 },
    { id: 'beefstew', name: 'Beefstew', element: 'Earth', hp: 130, maxHp: 130, mp: 45, maxMp: 45 },
    { id: 'lambchop', name: 'Lambchop', element: 'Light', hp: 90, maxHp: 90, mp: 80, maxMp: 80 }
  ];
  const CAMPFIRE_LINES = [
    "Warm embers crackle against the night chill—your party's strength returns in full.",
    "A brief respite by the firelight mends battered armor and restores astral mana.",
    "Starlight shimmers overhead as every wound closes and spirit energy overflows.",
    "Rested, fed, and rekindled—the Elemental Angels stand ready for the road ahead!"
  ];

  function getSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return typeof saveData !== 'undefined' && saveData ? saveData : {
      version: '6.6',
      boardIndex: 1,
      tileIndex: 1,
      party: DEFAULT_PARTY.map(h => ({ ...h }))
    };
  }

  function writeSave(sd) {
    sd.timestamp = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(sd));
    } catch (e) {
      console.warn('[RestSystem] Save error:', e);
    }
    if (typeof saveData !== 'undefined' && saveData && saveData !== sd) {
      Object.assign(saveData, sd);
    }
    if (typeof window.syncFromSave === 'function') {
      try { window.syncFromSave(); } catch (e) {}
    }
  }

  function healFullParty(sd) {
    // Ensure party array exists
    if (!Array.isArray(sd.party) || sd.party.length === 0) {
      sd.party = DEFAULT_PARTY.map(h => ({ ...h }));
    }

    const summary = [];

    sd.party.forEach((hero, idx) => {
      if (!hero) return;
      const fallback = DEFAULT_PARTY[idx] || { name: `Hero ${idx + 1}`, maxHp: 100, maxMp: 60 };
      const name = hero.name || hero.hero || fallback.name;
      const maxHp = Number(hero.maxHp || hero.max_hp || fallback.maxHp) || 100;
      const maxMp = Number(hero.maxMp || hero.max_mp || fallback.maxMp) || 60;

      const prevHp = hero.hp !== undefined ? Number(hero.hp) : maxHp;
      const prevMp = hero.mp !== undefined ? Number(hero.mp) : maxMp;

      hero.maxHp = maxHp;
      hero.maxMp = maxMp;
      hero.hp = maxHp;
      hero.mp = maxMp;
      if (Array.isArray(hero.statuses)) hero.statuses = [];
      hero.ko = false;

      summary.push({
        name,
        element: hero.element || fallback.element || '',
        healedHp: Math.max(0, maxHp - prevHp),
        healedMp: Math.max(0, maxMp - prevMp),
        maxHp,
        maxMp
      });
    });

    // Also sync flat HP/MP maps if used elsewhere
    if (sd.partyHp && typeof sd.partyHp === 'object') {
      sd.party.forEach(h => {
        const key = (h.id || h.name || '').toLowerCase();
        if (key && sd.partyHp[key] !== undefined) sd.partyHp[key] = h.maxHp;
      });
    }
    if (sd.partyMp && typeof sd.partyMp === 'object') {
      sd.party.forEach(h => {
        const key = (h.id || h.name || '').toLowerCase();
        if (key && sd.partyMp[key] !== undefined) sd.partyMp[key] = h.maxMp;
      });
    }

    // Clear Shadow Bargain 1 HP flag after resting
    if (sd.shadowBargainActive1Hp) {
      sd.shadowBargainActive1Hp = false;
    }

    return summary;
  }

  function triggerRestCampfire(boardIndex, onComplete) {
    const bNum = Math.min(5, Math.max(1, Number(boardIndex) || 1));
    const sd = getSave();
    const partySummary = healFullParty(sd);
    writeSave(sd);

    const existing = document.getElementById('elementals-rest-modal');
    if (existing) existing.remove();

    const quote = CAMPFIRE_LINES[Math.floor(Math.random() * CAMPFIRE_LINES.length)];

    const overlay = document.createElement('div');
    overlay.id = 'elementals-rest-modal';
    overlay.style.cssText = `
      position: fixed; inset: 0; z-index: 10050;
      background: rgba(12, 8, 6, 0.85);
      display: flex; align-items: center; justify-content: center;
      padding: 16px; font-family: system-ui, -apple-system, sans-serif;
    `;

    const rowsHtml = partySummary.map(h => `
      <div style="
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 183, 77, 0.28);
        border-left: 4px solid #ff9800;
        border-radius: 10px; padding: 9px 12px;
        display: flex; justify-content: space-between; align-items: center;
      ">
        <div>
          <div style="font-size: 14px; font-weight: 800; color: #ffffff;">
            ${h.name}
          </div>
          <div style="font-size: 11px; color: #ffcc80;">
            Status Cleared &bull; Full Vitality
          </div>
        </div>
        <div style="text-align: right; font-size: 12px; font-weight: 800;">
          <div style="color: #69f0ae;">HP ${h.maxHp}/${h.maxHp} ${h.healedHp > 0 ? `(+${h.healedHp})` : '(MAX)'}</div>
          <div style="color: #40c4ff;">MP ${h.maxMp}/${h.maxMp} ${h.healedMp > 0 ? `(+${h.healedMp})` : '(MAX)'}</div>
        </div>
      </div>
    `).join('');

    overlay.innerHTML = `
      <div style="
        width: 100%; max-width: 400px;
        background: linear-gradient(180deg, #2b1810 0%, #140b08 100%);
        border: 2px solid #ffb74d; border-radius: 18px;
        box-shadow: 0 18px 45px rgba(0, 0, 0, 0.8);
        color: #fff3e0; padding: 18px; box-sizing: border-box;
      ">
        <div style="font-size: 11px; font-weight: 800; letter-spacing: 1px; color: #ffb74d; text-transform: uppercase; margin-bottom: 4px;">
          Realm ${bNum} Sanctuary Campfire
        </div>

        <h2 style="margin: 0 0 8px 0; font-size: 20px; font-weight: 900; color: #ffd54f; letter-spacing: 0.4px;">
          HP &amp; MP FULLY RESTORED!
        </h2>

        <p style="
          margin: 0 0 14px 0; font-size: 12.5px; font-style: italic; line-height: 1.4;
          color: #ffe0b2; background: rgba(255, 152, 0, 0.12);
          border-left: 3px solid #ff9800; border-radius: 8px; padding: 8px 10px;
        ">
          “${quote}”
        </p>

        <div style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px;">
          ${rowsHtml}
        </div>

        <button id="elementals-rest-continue-btn" style="
          width: 100%; padding: 12px; border-radius: 11px; border: none;
          background: linear-gradient(135deg, #ffb74d, #f57c00);
          color: #1a0f08; font-weight: 900; font-size: 14px; letter-spacing: 0.5px;
          cursor: pointer; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
        ">
          CONTINUE JOURNEY
        </button>
      </div>
    `;

    document.body.appendChild(overlay);
    document.getElementById('elementals-rest-continue-btn').onclick = () => {
      overlay.remove();
      if (typeof onComplete === 'function') onComplete();
    };
  }

  window.RestSystem = {
    triggerRestCampfire,
    healFullParty
  };
})();
