// events.js — Elementals v7.0 60-Card Event Deck Engine (Interactive 1d20 Roll Stage, 60 Framed Cards & Event-Only Peddler/Mimic)

const EventSystem = (() => {
  let onCompleteCallback = null;

  function getTables() {
    return (window.GameData && window.GameData.tables) || {};
  }

  function getSave() {
    return window.saveData || window.GameState;
  }

  function roll1d20() {
    return Math.floor(Math.random() * 20) + 1;
  }

  function clampSlotTemper(sd, key, delta = 1) {
    if (!sd.slotTemper || typeof sd.slotTemper !== "object") sd.slotTemper = {};
    const cur = Number(sd.slotTemper[key] || 0);
    const next = Math.min(5, Math.max(0, cur + delta));
    sd.slotTemper[key] = next;
    return next;
  }

  function applyPartyHpDeltaPct(sd, pct) {
    if (pct < 0 && window._inHazardResolution) { const d = typeof window.getActiveDifficulty === 'function' ? window.getActiveDifficulty(sd) : null; if (d && (d.difficulty_id === 'diff_veteran' || d.difficulty_id === 'diff_ascendant')) pct *= 1.20; }
    (sd.party || []).forEach(h => {
      const maxHp = Number(h.maxHp || 100);
      const delta = Math.round(maxHp * pct);
      if (delta >= 0) {
        if (h.hp > 0) h.hp = Math.min(maxHp, h.hp + delta);
      } else if (h.hp > 0) {
        h.hp = Math.max(1, h.hp + delta);
      }
    });
  }

  function applyPartyMpDeltaPct(sd, pct) {
    if (pct < 0 && window._inHazardResolution) { const d = typeof window.getActiveDifficulty === 'function' ? window.getActiveDifficulty(sd) : null; if (d && (d.difficulty_id === 'diff_veteran' || d.difficulty_id === 'diff_ascendant')) pct *= 1.20; }
    (sd.party || []).forEach(h => {
      const maxMp = Number(h.maxMp || 50);
      const delta = Math.round(maxMp * pct);
      h.mp = Math.min(maxMp, Math.max(0, (h.mp || 0) + delta));
    });
  }

  function applyPartyLimitDelta(sd, delta) {
    if (delta < 0 && window._inHazardResolution) { const d = typeof window.getActiveDifficulty === 'function' ? window.getActiveDifficulty(sd) : null; if (d && (d.difficulty_id === 'diff_veteran' || d.difficulty_id === 'diff_ascendant')) delta = Math.round(delta * 1.20); }
    (sd.party || []).forEach(h => {
      h.lb = Math.min(300, Math.max(0, (h.lb || 0) + delta));
    });
  }

  let d20AudioCtx = null;
  function playD20Sound(kind = "tick") {
    const sd = getSave();
    if (sd && sd.audioMuted) return;
    const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    if (sfxMult <= 0) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!d20AudioCtx) d20AudioCtx = new Ctx();
      if (d20AudioCtx.state === "suspended") d20AudioCtx.resume();
      const now = d20AudioCtx.currentTime;
      const osc = d20AudioCtx.createOscillator();
      const gain = d20AudioCtx.createGain();
      if (kind === "tick") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520 + Math.random() * 240, now);
        gain.gain.setValueAtTime(0.07 * sfxMult, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        osc.connect(gain);
        gain.connect(d20AudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
      } else if (kind === "win") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.07);
        gain.gain.setValueAtTime(0.14 * sfxMult, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(d20AudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.23);
      } else {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.18);
        gain.gain.setValueAtTime(0.11 * sfxMult, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
        osc.connect(gain);
        gain.connect(d20AudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.21);
      }
    } catch (e) {}
  }

  // Explicit set of all 31 canonical 1d20 cards + flexible schema check so CSV header variations never skip player roll
  const D20_CARD_IDS = new Set([
    "BLESS_02",
    "HAZ_01", "HAZ_02", "HAZ_04", "HAZ_05", "HAZ_07", "HAZ_09", "HAZ_11", "HAZ_13", "HAZ_15", "HAZ_16", "HAZ_20",
    "WILD_01", "WILD_02", "WILD_03", "WILD_04", "WILD_05", "WILD_06", "WILD_07", "WILD_08", "WILD_09", "WILD_10",
    "WILD_11", "WILD_12", "WILD_13", "WILD_14", "WILD_15", "WILD_16", "WILD_17", "WILD_18", "WILD_19", "WILD_20"
  ]);

  function cardRequiresD20Roll(card) {
    if (!card) return false;
    const cid = String(card.card_id || "").trim().toUpperCase();
    if (D20_CARD_IDS.has(cid)) return true;
    const trig = String(card.trigger_type || card.roll_type || "").trim().toLowerCase();
    if (trig.includes("d20") || trig === "roll") return true;
    const mech = String(card.roll_mechanic || "").trim().toLowerCase();
    if (mech && mech !== "none" && /\d+\s*-\s*\d+/.test(mech)) return true;
    const summary = String(card.effect_summary || "").toLowerCase();
    return summary.includes("on 11-20") || summary.includes("on 1-10") || summary.includes("on 18-20");
  }

  const D20_EYE_INNER_HTML = `<svg class="d20-eye-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <clipPath id="d20HexClip">
      <polygon points="50,3 91,26.5 91,73.5 50,97 9,73.5 9,26.5"/>
    </clipPath>
    <clipPath id="d20EyeOrbClip">
      <circle cx="50" cy="50" r="37"/>
    </clipPath>
    <!-- Default / Blessing: Teal-Emerald & Gold Dragon Eye (Top-Right / Mid-Left Reference) -->
    <radialGradient id="d20IrisTeal" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="22%" stop-color="#f59e0b"/>
      <stop offset="46%" stop-color="#10b981"/>
      <stop offset="74%" stop-color="#0284c7"/>
      <stop offset="92%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
    <!-- Hazard: Fiery Crimson-Amber Dragon Eye (Top-Left / Bottom-Right Reference) -->
    <radialGradient id="d20IrisCrimson" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="24%" stop-color="#f97316"/>
      <stop offset="56%" stop-color="#dc2626"/>
      <stop offset="82%" stop-color="#7f1d1d"/>
      <stop offset="95%" stop-color="#1e0505"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
    <!-- Wild Magic: Astral Violet-Magenta Dragon Eye (Top-Center / Bottom-Left Reference) -->
    <radialGradient id="d20IrisViolet" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f5d0fe"/>
      <stop offset="26%" stop-color="#e879f9"/>
      <stop offset="55%" stop-color="#9333ea"/>
      <stop offset="80%" stop-color="#3b0764"/>
      <stop offset="95%" stop-color="#0f0524"/>
      <stop offset="100%" stop-color="#020617"/>
    </radialGradient>
    <!-- Clear Resin Specular Sheen -->
    <linearGradient id="d20GlassSheen" x1="12%" y1="6%" x2="86%" y2="92%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.46"/>
      <stop offset="28%" stop-color="#ffffff" stop-opacity="0.10"/>
      <stop offset="65%" stop-color="#000000" stop-opacity="0.10"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.42"/>
    </linearGradient>
    <linearGradient id="d20TopLeftFacet" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.03"/>
    </linearGradient>
  </defs>

  <!-- Outer Dark Resin Body -->
  <g clip-path="url(#d20HexClip)">
    <rect x="0" y="0" width="100" height="100" fill="#050914"/>

    <!-- Suspended Liquid-Core Dragon Eyeball -->
    <g clip-path="url(#d20EyeOrbClip)">
      <circle class="d20-iris-fill" cx="50" cy="50" r="37" fill="url(#d20IrisTeal)"/>
      <!-- Fibrous Dragon Iris Striations -->
      <g class="d20-iris-fibers" stroke="#e0f2fe" stroke-opacity="0.32" stroke-width="1.05" stroke-linecap="round">
        <line x1="50" y1="15" x2="50" y2="27"/><line x1="50" y1="73" x2="50" y2="85"/>
        <line x1="15" y1="50" x2="29" y2="50"/><line x1="71" y1="50" x2="85" y2="50"/>
        <line x1="25" y1="25" x2="36" y2="36"/><line x1="75" y1="75" x2="64" y2="64"/>
        <line x1="75" y1="25" x2="64" y2="36"/><line x1="25" y1="75" x2="36" y2="64"/>
        <line x1="36" y1="18" x2="42" y2="31"/><line x1="64" y1="82" x2="58" y2="69"/>
        <line x1="64" y1="18" x2="58" y2="31"/><line x1="36" y1="82" x2="42" y2="69"/>
        <line x1="18" y1="36" x2="31" y2="42"/><line x1="82" y1="64" x2="69" y2="58"/>
        <line x1="82" y1="36" x2="69" y2="42"/><line x1="18" y1="64" x2="31" y2="58"/>
      </g>
      <!-- Stardust Glitter Flecks Inside Resin Core -->
      <g fill="#ffffff" opacity="0.65">
        <circle cx="37" cy="34" r="0.9"/><circle cx="63" cy="37" r="1.0"/>
        <circle cx="34" cy="58" r="0.8"/><circle cx="65" cy="60" r="0.9"/>
        <circle cx="44" cy="67" r="0.7"/><circle cx="57" cy="29" r="0.8"/>
      </g>
      <!-- Vertical Reptilian Slit Pupil + Wet Catchlight -->
      <path d="M50,21 C56.2,33 56.8,43 56.8,50 C56.8,57 56.2,67 50,79 C43.8,67 43.2,57 43.2,50 C43.2,43 43.8,33 50,21 Z" fill="#020617"/>
      <path d="M50,23 C54.5,34 55,43 55,50 C55,57 54.5,66 50,77" fill="none" stroke="#fef08a" stroke-opacity="0.38" stroke-width="0.9"/>
      <ellipse cx="42" cy="35" rx="4.2" ry="2.2" transform="rotate(-32 42 35)" fill="#ffffff" opacity="0.62"/>
      <circle cx="45.5" cy="40" r="1.2" fill="#ffffff" opacity="0.48"/>
      <!-- Spherical Depth Vignette -->
      <circle cx="50" cy="50" r="37" fill="none" stroke="#020617" stroke-width="6" opacity="0.72"/>
    </g>

    <!-- 10 Crystal-Clear Icosahedron Facet Shading Planes -->
    <polygon points="50,3 50,21 9,26.5" fill="url(#d20TopLeftFacet)"/>
    <polygon points="9,26.5 50,21 25,64.5" fill="#ffffff" fill-opacity="0.13"/>
    <polygon points="50,3 91,26.5 50,21" fill="#ffffff" fill-opacity="0.16"/>
    <polygon points="91,26.5 75,64.5 50,21" fill="#000000" fill-opacity="0.08"/>
    <polygon points="91,26.5 91,73.5 75,64.5" fill="#000000" fill-opacity="0.24"/>
    <polygon points="91,73.5 50,97 75,64.5" fill="#000000" fill-opacity="0.34"/>
    <polygon points="50,97 25,64.5 75,64.5" fill="#000000" fill-opacity="0.18"/>
    <polygon points="50,97 9,73.5 25,64.5" fill="#000000" fill-opacity="0.28"/>
    <polygon points="9,73.5 9,26.5 25,64.5" fill="#ffffff" fill-opacity="0.05"/>
    <!-- Front Center Equilateral Facet Glass Tint -->
    <polygon points="50,21 75,64.5 25,64.5" fill="url(#d20GlassSheen)" fill-opacity="0.35"/>

    <!-- Angled Peripheral Facet Inlaid Numbers (just like real macro resin d20) -->
    <g class="d20-side-nums" font-family="Georgia, 'Times New Roman', serif" font-weight="900" font-size="10.5" text-anchor="middle">
      <text x="32" y="38" transform="rotate(-55 32 38)">14</text>
      <text x="68" y="38" transform="rotate(55 68 38)">2</text>
      <text x="50" y="79">8</text>
      <text x="35" y="16" font-size="8.5" transform="rotate(-22 35 16)">18</text>
      <text x="65" y="16" font-size="8.5" transform="rotate(22 65 16)">4</text>
      <text x="16" y="53" font-size="8.5" transform="rotate(-78 16 53)">12</text>
      <text x="84" y="53" font-size="8.5" transform="rotate(78 84 53)">16</text>
      <text x="27" y="79" font-size="8.5" transform="rotate(34 27 79)">10</text>
      <text x="73" y="79" font-size="8.5" transform="rotate(-34 73 79)">6</text>
    </g>

    <!-- Sharp Glass-Resin Bevel Ridges (10 Facet Edges) -->
    <g fill="none" stroke="#e2e8f0" stroke-opacity="0.62" stroke-width="1.15" stroke-linejoin="round">
      <!-- Center Equilateral Triangle -->
      <polygon points="50,21 75,64.5 25,64.5" stroke="#ffffff" stroke-opacity="0.86" stroke-width="1.35"/>
      <!-- 9 Radial Facet Ridges to Outer Vertices -->
      <line x1="50" y1="3" x2="50" y2="21"/>
      <line x1="9" y1="26.5" x2="50" y2="21"/>
      <line x1="91" y1="26.5" x2="50" y2="21"/>
      <line x1="9" y1="26.5" x2="25" y2="64.5"/>
      <line x1="9" y1="73.5" x2="25" y2="64.5"/>
      <line x1="50" y1="97" x2="25" y2="64.5"/>
      <line x1="50" y1="97" x2="75" y2="64.5"/>
      <line x1="91" y1="73.5" x2="75" y2="64.5"/>
      <line x1="91" y1="26.5" x2="75" y2="64.5"/>
    </g>
  </g>

  <!-- Crisp Outer Hexagonal Crystal Rim -->
  <polygon class="d20-outer-rim" points="50,3 91,26.5 91,73.5 50,97 9,73.5 9,26.5" fill="none" stroke="#cbd5e1" stroke-opacity="0.82" stroke-width="2.1" stroke-linejoin="round"/>
</svg><span id="event-d20-num" class="event-d20-num">20</span>`;

  function ensureD20EyeSvg(dieEl) {
    if (!dieEl) return null;
    let numSpan = dieEl.querySelector("#event-d20-num") || dieEl.querySelector(".event-d20-num");
    if (!numSpan || !dieEl.querySelector(".d20-eye-svg")) {
      dieEl.innerHTML = D20_EYE_INNER_HTML;
      numSpan = dieEl.querySelector("#event-d20-num");
    }
    return numSpan;
  }

  function setD20FaceText(dieEl, val) {
    const numSpan = ensureD20EyeSvg(dieEl);
    if (numSpan) numSpan.textContent = String(val);
  }

  function ensureD20StageDom() {
    let stage = document.getElementById("event-d20-stage");
    if (!stage) {
      const effectBox = document.getElementById("event-card-effect");
      if (effectBox && effectBox.parentNode) {
        stage = document.createElement("div");
        stage.id = "event-d20-stage";
        stage.className = "event-d20-stage hidden";
        stage.innerHTML = `
          <div id="event-d20-die" class="event-d20-die">${D20_EYE_INNER_HTML}</div>
          <div id="event-d20-stakes" class="event-d20-stakes">11–20: Success • 1–10: Hazard</div>
        `;
        effectBox.parentNode.insertBefore(stage, effectBox);
      }
    } else {
      ensureD20EyeSvg(document.getElementById("event-d20-die"));
    }
    return stage;
  }

  function resolveCardEffect(card, bIdx, tId, setPostAction, forcedRoll = null) {
    const sd = getSave();
    if (!sd) return "Nothing happened.";
    const id = String(card.card_id || "").toUpperCase();
    const needsRoll = cardRequiresD20Roll(card);
    const roll = needsRoll ? (forcedRoll !== null ? Number(forcedRoll) : roll1d20()) : null;
    const rollPrefix = roll !== null ? `[1d20 Rolled: ${roll}] ` : "";
    const high = roll !== null && roll >= 11;
    const superHigh = roll !== null && roll >= 18;

    window._inHazardResolution = id.startsWith("HAZ_");
    if (id.startsWith("HAZ_") && sd.pendingModifiers && sd.pendingModifiers.wardOfPassageActive) {
      sd.pendingModifiers.wardOfPassageActive = false;
      return "🛡️ Ward of Passage shattered to completely negate this Hazard!";
    }

    switch (id) {
      // ===== BLESSINGS (BLESS_01 .. BLESS_20) =====
      case "BLESS_01":
        if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(true);
        return "Restored 100% Max HP and 100% Max MP to the entire party!";
      case "BLESS_02": {
        const gain = (high ? 150 : 75) * bIdx;
        sd.rubies = (sd.rubies || 0) + gain;
        return `${rollPrefix}Mined a rich Ruby vein for +${gain} Rubies!`;
      }
      case "BLESS_03":
        sd.tileIndex = Math.min(100, Number(sd.tileIndex || 1) + 5);
        if (typeof window.grantPartyXp === "function") window.grantPartyXp(30);
        return "Windfall Shrine advances the party +5 tiles and grants +30 XP!";
      case "BLESS_04":
        applyPartyLimitDelta(sd, 50);
        return "Charged +50 Limit Gauge for all 4 heroes!";
      case "BLESS_05":
        sd.pendingModifiers.shieldPct = 0.20;
        sd.pendingModifiers.shieldEncounters = 2;
        return "Granted a 20% Max HP Shield for the next 2 encounters!";
      case "BLESS_06":
        sd.pendingModifiers.magicPowerPct = 0.15;
        sd.pendingModifiers.magicEncounters = 3;
        return "Party Magic Power & WIS increased by +15% for 3 encounters!";
      case "BLESS_07": {
        const [minTier, topTier] = typeof window.getUnlockedBoardTierBand === "function"
          ? window.getUnlockedBoardTierBand(bIdx, sd)
          : [Math.max(1, (bIdx - 1) * 3 + 1), Math.min(12, bIdx * 3)];
        if (window.LootSystem && typeof window.LootSystem.rollSmartArmorDrop === "function") {
          const res = window.LootSystem.rollSmartArmorDrop(minTier, topTier, 50);
          if (res.item) return `Unlocked Armory piece: ${res.item.name}!`;
          sd.rubies = (sd.rubies || 0) + res.bonusRubies;
          return `Bracket mastered! Converted duplicate into +${res.bonusRubies} Rubies!`;
        }
        sd.rubies = (sd.rubies || 0) + 100 * bIdx;
        return `Found +${100 * bIdx} Rubies!`;
      }
      case "BLESS_08": {
        // Updated GDD v6.7 Section 4.4: +1 Permanent Slot Temper Rank (up to +5 cap) on Weapon Slot
        const heroes = sd.party || [];
        const targetHero = heroes.find(h => Number((sd.slotTemper && sd.slotTemper[`${h.hero_id.toLowerCase()}_weapon`]) || 0) < 5) || heroes[0];
        if (targetHero) {
          const key = `${targetHero.hero_id.toLowerCase()}_weapon`;
          const newRank = clampSlotTemper(sd, key, 1);
          if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
          return `Spectral Blacksmith tempered ${targetHero.name}'s Weapon Slot to +${newRank}!`;
        }
        return "Weapon Slot already at +5 Sovereign cap!";
      }
      case "BLESS_09":
        sd.pendingModifiers.fireHolyBonusPct = 0.15;
        sd.pendingModifiers.fireHolyEncounters = 3;
        return "+15% Fire, Holy & Radiation potency for 3 encounters!";
      case "BLESS_10":
        sd.pendingModifiers.waterWindBonusPct = 0.15;
        sd.pendingModifiers.freezeExtendRounds = 1;
        sd.pendingModifiers.waterWindEncounters = 3;
        return "+15% Water & Wind DMG and +1 Freeze round for 3 encounters!";
      case "BLESS_11":
        sd.pendingModifiers.frontlineDefPct = 0.20;
        sd.pendingModifiers.frontlineEncounters = 3;
        return "+20% P.DEF and M.RES for Beefstew & frontline for 3 encounters!";
      case "BLESS_12":
        sd.pendingModifiers.lambchopBonusPct = 0.15;
        sd.pendingModifiers.lambchopCritDmgPct = 0.10;
        sd.pendingModifiers.lambchopEncounters = 3;
        return "+15% Dark/Void DMG and +10% Crit DMG for Lambchop for 3 encounters!";
      case "BLESS_13":
        sd.pendingModifiers.spdMod = 4;
        sd.pendingModifiers.spdEncounters = 2;
        sd.pendingModifiers.firstTurnBattles = 2;
        return "+4 SPD and guaranteed first turn in the next 2 battles!";
      case "BLESS_14":
        sd.shopDiscountPct = 25;
        return "Obtained a 25% discount coupon for your next Fixed Shop stop!";
      case "BLESS_15":
        sd.pendingModifiers.autoReviveNextBattle = true;
        return "Phoenix Spark active: first KO'd ally auto-revives at 50% HP next battle!";
      case "BLESS_16":
        if (typeof window.grantPartyXp === "function") window.grantPartyXp(50);
        return "Starlight Map reveals the path ahead and grants +50 Party XP!";
      case "BLESS_17":
        sd.pendingModifiers.forcedNat20NextAttack = true;
        return "Lucky Die blessed! Your next combat attack rolls a guaranteed Natural 20!";
      case "BLESS_18":
        sd.pendingModifiers.synergyBonusPct = 0.25;
        sd.pendingModifiers.synergyEncounters = 3;
        return "Dual-Element Detonations deal +25% bonus damage for 3 encounters!";
      case "BLESS_19":
        applyPartyHpDeltaPct(sd, 0.60);
        applyPartyMpDeltaPct(sd, 0.60);
        (sd.party || []).forEach(h => { h.statuses = []; });
        return "Aetherial Feast restores 60% HP/MP and cleanses all status ailments!";
      case "BLESS_20": {
        const gain = 100 * bIdx;
        sd.rubies = (sd.rubies || 0) + gain;
        applyPartyLimitDelta(sd, 25);
        return `Sovereign's Favor grants +${gain} Rubies and +25 Limit Gauge!`;
      }

      // ===== HAZARDS (HAZ_01 .. HAZ_20) =====
      case "HAZ_01":
        if (high) return `${rollPrefix}Resisted the venomous spore cloud!`;
        applyPartyHpDeltaPct(sd, -0.15);
        sd.pendingModifiers.startStatuses = [{ id: "sts_burn", name: "Poison", turns: 2 }];
        sd.pendingModifiers.startStatusEncounters = 1;
        return `${rollPrefix}Party inhales spores, taking 15% Max HP damage and [Poison] next fight!`;
      case "HAZ_02":
        if (high) return `${rollPrefix}Leapt cleanly across the crumbling bridge!`;
        sd.tileIndex = Math.max(1, Number(sd.tileIndex || 1) - 3);
        applyPartyHpDeltaPct(sd, -0.12);
        return `${rollPrefix}Bridge collapses! Pushed back 3 tiles and lost 12% Max HP.`;
      case "HAZ_03":
        if (typeof window.startCombatEncounter === "function") {
          setPostAction((done) => {
            window.startCombatEncounter({
              type: "BATTLE",
              boardId: bIdx,
              tileId: tId,
              ambush: true,
              onVictory: done,
              onDefeat: done
            });
          }, "FIGHT AMBUSH!");
          return "⚔️ Shadow Ambush! Enemies strike first when battle begins!";
        }
        return "Shadow Ambush evaded!";
      case "HAZ_04":
        if (high) return `${rollPrefix}Resisted the Mana Drain Obelisk!`;
        applyPartyMpDeltaPct(sd, -0.35);
        return `${rollPrefix}Obelisk drains 35% of party MP!`;
      case "HAZ_05": {
        if (high) return `${rollPrefix}Intimidated the bandits into retreating!`;
        const loss = Math.min(sd.rubies || 0, 40 * bIdx);
        sd.rubies = Math.max(0, (sd.rubies || 0) - loss);
        return `${rollPrefix}Robbed of ${loss} Rubies!`;
      }
      case "HAZ_06":
        sd.pendingModifiers.accEvaModPct = -10;
        sd.pendingModifiers.accEvaEncounters = 2;
        return "Cursed Mist lowers party ACC and EVA by -10% for 2 encounters.";
      case "HAZ_07":
        if (high) return `${rollPrefix}Dodged the erupting magma vent!`;
        applyPartyHpDeltaPct(sd, -0.18);
        return `${rollPrefix}Scorched by magma for 18% Max HP damage!`;
      case "HAZ_08":
        applyPartyLimitDelta(sd, -20);
        return "Void Static drains -20 Limit Gauge from all heroes.";
      case "HAZ_09":
        if (high) return `${rollPrefix}Broke free from the permafrost snare!`;
        sd.pendingModifiers.spdMod = -3;
        sd.pendingModifiers.spdEncounters = 2;
        return `${rollPrefix}Chilled! Party SPD reduced by -3 for 2 encounters.`;
      case "HAZ_10":
        if (typeof window.startCombatEncounter === "function") {
          setPostAction((done) => {
            const startMimicBattle = () => {
              window.startCombatEncounter({
                type: "MIMIC",
                boardId: bIdx,
                tileId: tId,
                ambush: true,
                onVictory: done,
                onDefeat: done
              });
            };
            if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") {
              BoardEngine.playTileCutin("MIMIC_FIGHT", startMimicBattle);
            } else {
              startMimicBattle();
            }
          }, "FIGHT MIMIC!");
          return "👹 Disguised Mimic attacks! Defeat it for bonus Ruby spoils!";
        }
        return "Mimic Chest escaped!";
      case "HAZ_11":
        if (high) return `${rollPrefix}Resisted the gravity well!`;
        sd.pendingModifiers.halfNextMove = true;
        return `${rollPrefix}Pinned by gravity! Next movement roll is halved.`;
      case "HAZ_12":
        sd.pendingModifiers.startStatuses = [{ id: "sts_void_hex", name: "Void Hex", turns: 2 }];
        sd.pendingModifiers.startStatusEncounters = 2;
        return "Blighted Idol curses the party with [Void Hex] for 2 encounters.";
      case "HAZ_13": {
        if (high) return `${rollPrefix}Kept steady footing across shattered ground!`;
        applyPartyHpDeltaPct(sd, -0.10);
        let lostText = "";
        const bag = sd.inventory && sd.inventory.consumables;
        if (bag && typeof bag === "object") {
          const keys = Object.keys(bag).filter(k => Number(bag[k]) > 0);
          if (keys.length > 0) {
            const pickKey = keys[Math.floor(Math.random() * keys.length)];
            bag[pickKey] = Math.max(0, Number(bag[pickKey]) - 1);
            if (bag[pickKey] === 0) delete bag[pickKey];
            lostText = ` and dropped 1 ${pickKey}`;
          }
        }
        return `${rollPrefix}Stumbled on shattered ground for 10% Max HP damage${lostText}!`;
      }
      case "HAZ_14":
        sd.pendingModifiers.mpCostModPct = 25;
        sd.pendingModifiers.mpCostEncounters = 2;
        return "Arcane Backlash: spells cost +25% MP for the next 2 encounters.";
      case "HAZ_15": {
        if (high) return `${rollPrefix}Banished the phantom tollkeeper!`;
        const toll = 35 * bIdx;
        if ((sd.rubies || 0) >= toll) {
          sd.rubies -= toll;
          return `${rollPrefix}Paid ${toll} Rubies at the Phantom Tollgate.`;
        }
        applyPartyHpDeltaPct(sd, -0.20);
        return `${rollPrefix}Couldn't pay the toll—took 20% Max HP Dark damage!`;
      }
      case "HAZ_16":
        if (high) return `${rollPrefix}Shielded eyes from the blinding flare!`;
        sd.pendingModifiers.startStatuses = [{ id: "sts_blind", name: "Blind", turns: 1 }];
        sd.pendingModifiers.startStatusEncounters = 1;
        return `${rollPrefix}Party starts Round 1 of the next encounter afflicted with [Blind]!`;
      case "HAZ_17":
        sd.tileIndex = Math.max(1, Number(sd.tileIndex || 1) - 4);
        return "Rift Distortion teleports the party backward 4 tiles!";
      case "HAZ_18":
        sd.pendingModifiers.pdefModPct = -15;
        sd.pendingModifiers.pdefEncounters = 2;
        return "Rust Spores reduce party P.DEF by -15% for 2 encounters.";
      case "HAZ_19":
        sd.pendingModifiers.healRecvModPct = -25;
        sd.pendingModifiers.healRecvEncounters = 2;
        return "Soul Chill reduces healing received by -25% for 2 encounters.";
      case "HAZ_20":
        if (high) return `${rollPrefix}Defied Malakor's crushing gaze!`;
        applyPartyHpDeltaPct(sd, -0.15);
        applyPartyLimitDelta(sd, -15);
        return `${rollPrefix}Dread strikes! Lost 15% Max HP and -15 Limit Gauge.`;

      // ===== WILD MAGIC (WILD_01 .. WILD_20) =====
      case "WILD_01": {
        if (high) {
          const win = 120 * bIdx;
          sd.rubies = (sd.rubies || 0) + win;
          return `${rollPrefix}Trickster's Dice pays out +${win} Rubies!`;
        }
        const lose = Math.min(sd.rubies || 0, 60 * bIdx);
        sd.rubies = Math.max(0, (sd.rubies || 0) - lose);
        return `${rollPrefix}Snake eyes! Lost ${lose} Rubies.`;
      }
      case "WILD_02":
        if (high) {
          sd.tileIndex = Math.min(100, Number(sd.tileIndex || 1) + 8);
          return `${rollPrefix}Chaos Portal warps the party +8 tiles forward!`;
        }
        sd.tileIndex = Math.max(1, Number(sd.tileIndex || 1) - 4);
        return `${rollPrefix}Chaos Portal warps the party -4 tiles backward!`;
      case "WILD_03": {
        if (high) {
          const heroes = sd.party || [];
          const h = heroes[Math.floor(Math.random() * heroes.length)];
          if (h) h.lb = Math.max(h.lb || 0, 100);
          return `${rollPrefix}Overcharged! ${h ? h.name : "A hero"} gained 100 Limit Gauge!`;
        }
        applyPartyHpDeltaPct(sd, -0.15);
        return `${rollPrefix}Volatile Aether backfires for 15% Max HP damage!`;
      }
      case "WILD_04": {
        if (typeof window.openPeddlerModal === "function") {
          const deals = typeof window.buildPeddlerDeals === "function"
            ? window.buildPeddlerDeals(bIdx, { discountPct: high ? 25 : 0 })
            : null;
          setPostAction((done) => {
            window.openPeddlerModal(deals, done);
          }, "🧳 VISIT MYSTERIOUS PEDDLER");
        }
        if (high && window.LootSystem) {
          const [tMin, tMax] = typeof window.getUnlockedBoardTierBand === "function"
            ? window.getUnlockedBoardTierBand(bIdx, sd)
            : [1, Math.min(12, bIdx * 3)];
          const res = window.LootSystem.rollSmartArmorDrop(tMin, tMax, 50);
          if (res.item) return `${rollPrefix}Mystery Box yielded ${res.item.name} — and the Mysterious Peddler opens his Rift Relic Bargains (-25% Ruby Toll)!`;
        }
        sd.rubies = (sd.rubies || 0) + 25 * bIdx;
        return `${rollPrefix}Found ${25 * bIdx} Rubies inside the Mystery Box — and the Mysterious Peddler emerges with 2 Relic Bargains!`;
      }
      case "WILD_05": {
        const cur = sd.rubies || 0;
        if (superHigh) {
          const bonus = Math.min(300 * bIdx, cur * 2);
          sd.rubies = cur + bonus;
          return `${rollPrefix}JACKPOT! Pouch increased by +${bonus} Rubies!`;
        }
        if (high) {
          const bonus = Math.min(300 * bIdx, cur);
          sd.rubies = cur + bonus;
          return `${rollPrefix}Doubled! Pouch increased by +${bonus} Rubies!`;
        }
        const loss = Math.round(cur * 0.20);
        sd.rubies = Math.max(0, cur - loss);
        return `${rollPrefix}Lost 20% of pouch (${loss} Rubies).`;
      }
      case "WILD_06":
        if (high) {
          sd.pendingModifiers.synergyBonusPct = 0.30;
          sd.pendingModifiers.synergyEncounters = 3;
          return `${rollPrefix}Elemental Synergy reactions deal +30% DMG for 3 fights!`;
        }
        sd.pendingModifiers.randomizeTurnOrderNext = true;
        return `${rollPrefix}Turn order scrambled for the next battle!`;
      case "WILD_07":
        if (!high) applyPartyHpDeltaPct(sd, -0.20);
        sd.pendingModifiers.atkIntModPct = 25;
        sd.pendingModifiers.atkIntEncounters = 3;
        return `${rollPrefix}${high ? "Shadow Boon!" : "Paid 20% Max HP!"} +25% ATK/INT for 3 encounters!`;
      case "WILD_08": {
        // Updated GDD v6.7 Section 4.4: +1 Random Slot Temper Rank (up to +5 cap) on 11-20; 15% Max HP anvil backlash on 1-10
        if (high) {
          const slots = ["weapon", "Head", "Chest", "Hands", "Legs", "Feet", "Cloak", "Neck", "Ring 1", "Ring 2"];
          const heroes = sd.party || [];
          const hero = heroes[Math.floor(Math.random() * heroes.length)];
          const slot = slots[Math.floor(Math.random() * slots.length)];
          if (hero) {
            const key = `${hero.hero_id.toLowerCase()}_${slot}`;
            const rank = clampSlotTemper(sd, key, 1);
            if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
            return `${rollPrefix}Anvil surges! ${hero.name}'s ${slot} slot tempered to +${rank}!`;
          }
        }
        applyPartyHpDeltaPct(sd, -0.15);
        return `${rollPrefix}Anvil Backlash! Party takes 15% Max HP damage!`;
      }
      case "WILD_09":
        if (high) {
          sd.pendingModifiers.nextMoveBonus = 2;
          setPostAction((done) => {
            done();
            if (typeof BoardEngine !== "undefined" && typeof BoardEngine.rollDice === "function") {
              setTimeout(() => BoardEngine.rollDice(), 120);
            }
          }, "🎲 BONUS ROLL (+2 TILES)");
          return `${rollPrefix}Time Loop! Immediately roll movement again with +2 bonus tiles!`;
        }
        applyPartyMpDeltaPct(sd, -0.15);
        return `${rollPrefix}Caught in temporal stasis—lost 15% Max MP.`;
      case "WILD_10": {
        if (high) {
          const win = 100 * bIdx;
          sd.rubies = (sd.rubies || 0) + win;
          if (typeof window.grantPartyXp === "function") window.grantPartyXp(50);
          return `${rollPrefix}Roulette Jackpot! +${win} Rubies and +50 XP!`;
        }
        const tax = Math.min(sd.rubies || 0, 40 * bIdx);
        sd.rubies = Math.max(0, (sd.rubies || 0) - tax);
        return `${rollPrefix}Roulette Tax! Lost ${tax} Rubies.`;
      }
      case "WILD_11":
        if (high) {
          if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(true);
          return `${rollPrefix}Astral Swap restores 100% HP & MP!`;
        }
        (sd.party || []).forEach(h => {
          const hpPct = (h.hp || 1) / Math.max(1, h.maxHp || 100);
          const mpPct = (h.mp || 0) / Math.max(1, h.maxMp || 50);
          h.hp = Math.max(1, Math.round((h.maxHp || 100) * mpPct));
          h.mp = Math.round((h.maxMp || 50) * hpPct);
        });
        return `${rollPrefix}Swapped current HP% and MP% across the party!`;
      case "WILD_12":
        if (high) {
          sd.pendingModifiers.autoPrimeEnemiesNext = true;
          return `${rollPrefix}All enemies start the next battle with a random Elemental Primer!`;
        }
        return `${rollPrefix}Harmless prismatic sparks crackle in the air.`;
      case "WILD_13":
        if (high && window.LootSystem) {
          // 11-20 roll on Mimic Event Card: play mimic_pry.mp4 (MIMIC_PRY) then open Vault Chest loot!
          setPostAction((done) => {
            const openRewardChest = () => {
              window.LootSystem.openChest({ boardIndex: bIdx, tileId: tId, skipMimic: true, onClose: done });
            };
            if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") {
              BoardEngine.playTileCutin("MIMIC_PRY", openRewardChest);
            } else {
              openRewardChest();
            }
          }, "OPEN VAULT CHEST");
          return `${rollPrefix}Pried open safely! Free Armory Vault Chest unlocked!`;
        }
        if (typeof window.startCombatEncounter === "function") {
          // 1-10 roll on Mimic Event Card: play mimic_fight.mp4 (MIMIC_FIGHT) right before entering Mimic combat!
          setPostAction((done) => {
            const startMimicBattle = () => {
              window.startCombatEncounter({
                type: "MIMIC",
                boardId: bIdx,
                tileId: tId,
                ambush: true,
                onVictory: done,
                onDefeat: done
              });
            };
            if (typeof BoardEngine !== "undefined" && typeof BoardEngine.playTileCutin === "function") {
              BoardEngine.playTileCutin("MIMIC_FIGHT", startMimicBattle);
            } else {
              startMimicBattle();
            }
          }, "FIGHT MIMIC!");
          return `${rollPrefix}Ambush! The Gilded Mimic bursts from the chest!`;
        }
        return `${rollPrefix}The Gilded Mimic vanishes!`;
      case "WILD_14":
        if (high) {
          sd.pendingModifiers.critDmgBonusPct = 25;
          sd.pendingModifiers.critDmgEncounters = 3;
          return `${rollPrefix}Berserker's Fury: +25% Crit Damage for 3 fights!`;
        }
        sd.pendingModifiers.dmgDealtModPct = 25;
        sd.pendingModifiers.dmgTakenModPct = 15;
        sd.pendingModifiers.recklessEncounters = 2;
        return `${rollPrefix}Reckless Totem: +25% DMG Dealt and +15% DMG Taken for 2 fights!`;
      case "WILD_15":
        if (high) {
          if (typeof window.grantPartyXp === "function") window.grantPartyXp(75);
          applyPartyLimitDelta(sd, 30);
          return `${rollPrefix}Fae Riddle solved! +75 XP and +30 Limit Gauge!`;
        }
        sd.tileIndex = Math.max(1, Number(sd.tileIndex || 1) - 2);
        return `${rollPrefix}Tricked by the Fae! Moved -2 tiles backward.`;
      case "WILD_16":
        if (high) {
          sd.pendingModifiers.voidDarkRadBonusPct = 20;
          sd.pendingModifiers.voidDarkRadEncounters = 3;
          return `${rollPrefix}Void Mastery: +20% Void/Dark/Radiation DMG for 3 fights!`;
        }
        applyPartyHpDeltaPct(sd, -0.12);
        return `${rollPrefix}Void Corruption deals 12% Max HP damage!`;
      case "WILD_17":
        if (high) {
          if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(true);
          if (window.LootSystem) window.LootSystem.grantItemToSave("itm_revive_01", 1);
          return `${rollPrefix}Phoenix Rebirth! Full party heal + 1 Phoenix Feather!`;
        }
        applyPartyHpDeltaPct(sd, -0.15);
        return `${rollPrefix}Phoenix Scorch deals 15% Max HP Fire damage!`;
      case "WILD_18":
        if (high && window.LootSystem) {
          const res = window.LootSystem.rollSmartRelicDrop(50);
          if (res.item) return `${rollPrefix}Unlocked Mastery Relic: ${res.item.name}!`;
        }
        sd.shopPriceModPct = 15;
        return `${rollPrefix}Overpriced! Next Fixed Shop visit costs +15%.`;
      case "WILD_19":
        if (high) {
          sd.pendingModifiers.bonusMoveRollsRemaining = 2;
          sd.pendingModifiers.bonusMoveRollMod = 3;
          return `${rollPrefix}Tailwind! Next 2 board rolls gain +3 tiles!`;
        }
        sd.pendingModifiers.bonusMoveRollsRemaining = 2;
        sd.pendingModifiers.bonusMoveRollMod = -2;
        return `${rollPrefix}Headwind! Next 2 board rolls suffer -2 tiles.`;
      case "WILD_20": {
        if (superHigh) {
          const win = 100 * bIdx;
          sd.rubies = (sd.rubies || 0) + win;
          applyPartyLimitDelta(sd, 100);
          return `${rollPrefix}ASCEND! +100 Limit Gauge for all heroes and +${win} Rubies!`;
        }
        if (high) {
          applyPartyLimitDelta(sd, 40);
          return `${rollPrefix}Nexus Surge! +40 Limit Gauge for all heroes!`;
        }
        applyPartyLimitDelta(sd, -25);
        return `${rollPrefix}Nexus Drain! -25 Limit Gauge across the party.`;
      }
      case "EVT_PEDDLER": {
        if (typeof window.openPeddlerModal === "function") {
          const deals = typeof window.buildPeddlerDeals === "function"
            ? window.buildPeddlerDeals(bIdx)
            : null;
          setPostAction((done) => {
            window.openPeddlerModal(deals, done);
          }, "🧳 BROWSE RIFT BARGAINS");
        }
        return "A rift tears open! The Mysterious Peddler offers 2 forbidden bargains from beyond the Astral Veil.";
      }
      default: {
        const fallbackRubies = 40 * bIdx;
        sd.rubies = (sd.rubies || 0) + fallbackRubies;
        return `Discovered +${fallbackRubies} Rubies!`;
      }
    }
  }

  // Full 60-Card Canonical Event Deck (elementals_events_v6.2.csv) — guarantees all 60 cards & images pull even if CSV isn't fetched
  const CANONICAL_EVENT_DECK = [
    {
        "card_id": "BLESS_01",
        "card_name": "Goddess's Fountain",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Restores 100% Max HP and 100% Max MP to the entire party."
    },
    {
        "card_id": "BLESS_02",
        "card_name": "Ruby Vein",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Jackpot | 1-10: Standard",
        "effect_summary": "Grants 75 x board_index Rubies (150 x board_index on 11-20)."
    },
    {
        "card_id": "BLESS_03",
        "card_name": "Windfall Shrine",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Advances the party forward 5 tiles and grants +30 bonus XP."
    },
    {
        "card_id": "BLESS_04",
        "card_name": "Limit Conduit",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Charges +50% Limit Gauge for all 4 heroes."
    },
    {
        "card_id": "BLESS_05",
        "card_name": "Guardian's Ward",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Grants all allies a 20% Max HP Shield for the next 2 encounters."
    },
    {
        "card_id": "BLESS_06",
        "card_name": "Aether Spring",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Increases party Magic Power and WIS by +15% for 3 encounters."
    },
    {
        "card_id": "BLESS_07",
        "card_name": "Wandering Cache",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Unlocks 1 random unowned Armory Set Piece from the current board's tier bracket (or 50% Ruby value if mastered)."
    },
    {
        "card_id": "BLESS_08",
        "card_name": "Master Blacksmith",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "The Spectral Blacksmith strikes a free rune: grants +1 Permanent Slot Temper Rank (up to +5 Sovereign cap) on your chosen hero's Weapon Slot in the Persistent Armory."
    },
    {
        "card_id": "BLESS_09",
        "card_name": "Solar Blessing",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Grants +15% Fire and Holy damage (and +15% Radiation DoT potency for Mal) for 3 encounters."
    },
    {
        "card_id": "BLESS_10",
        "card_name": "Tidal Grace",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Grants +15% Water and Wind damage (and extends Gen's [Freeze] duration by +1 round) for 3 encounters."
    },
    {
        "card_id": "BLESS_11",
        "card_name": "Tectonic Resolve",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Grants +20% P.DEF and M.RES to Beefstew and the frontline for 3 encounters."
    },
    {
        "card_id": "BLESS_12",
        "card_name": "Eclipse Boon",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Grants +15% Dark and Void damage and +10% Crit Damage to Lambchop for 3 encounters."
    },
    {
        "card_id": "BLESS_13",
        "card_name": "Chrono Blessing",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Grants +4 SPD and guaranteed first turn in the next 2 battles."
    },
    {
        "card_id": "BLESS_14",
        "card_name": "Merchant's Gratitude",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Grants a 25% discount coupon at the next Fixed Shop stop."
    },
    {
        "card_id": "BLESS_15",
        "card_name": "Phoenix Spark",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Applies Auto-Revive (50% HP) to the first ally knocked out in the next battle."
    },
    {
        "card_id": "BLESS_16",
        "card_name": "Starlight Map",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Reveals the next 10 tiles and grants +50 XP to the party."
    },
    {
        "card_id": "BLESS_17",
        "card_name": "Lucky Die",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Your next attack in combat automatically rolls a Natural 20 (2.0x Super Crit)."
    },
    {
        "card_id": "BLESS_18",
        "card_name": "Harmonious Resonance",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Dual-Element Detonations deal +25% bonus damage for the next 3 encounters."
    },
    {
        "card_id": "BLESS_19",
        "card_name": "Aetherial Feast",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Restores 60% HP/MP and cures all status ailments including [Freeze] and [Irradiate]."
    },
    {
        "card_id": "BLESS_20",
        "card_name": "Sovereign's Favor",
        "category": "Blessing",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Grants 100 x board_index Rubies and +25% Limit Gauge to all heroes."
    },
    {
        "card_id": "HAZ_01",
        "card_name": "Venomous Spore Cloud",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Resist | 1-10: Hit",
        "effect_summary": "On 1-10, party takes 15% Max HP damage and enters next fight with [Poison]."
    },
    {
        "card_id": "HAZ_02",
        "card_name": "Crumbling Bridge",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Leap Across | 1-10: Fall",
        "effect_summary": "On 1-10, party is pushed back 3 tiles and loses 12% Max HP."
    },
    {
        "card_id": "HAZ_03",
        "card_name": "Shadow Ambush",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Triggers an immediate ambush battle with enemies acting first."
    },
    {
        "card_id": "HAZ_04",
        "card_name": "Mana Drain Obelisk",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Resist | 1-10: Drain",
        "effect_summary": "On 1-10, all heroes lose 35% of their current MP."
    },
    {
        "card_id": "HAZ_05",
        "card_name": "Bandit Toll",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Intimidate | 1-10: Robbed",
        "effect_summary": "On 1-10, lose 40 x board_index Rubies."
    },
    {
        "card_id": "HAZ_06",
        "card_name": "Cursed Mist",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Reduces party ACC and EVA by -10% for the next 2 encounters."
    },
    {
        "card_id": "HAZ_07",
        "card_name": "Magma Vent",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Dodge | 1-10: Burned",
        "effect_summary": "On 1-10, frontline takes 18% Max HP Fire damage."
    },
    {
        "card_id": "HAZ_08",
        "card_name": "Void Static",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Drains -20% Limit Gauge from all heroes."
    },
    {
        "card_id": "HAZ_09",
        "card_name": "Permafrost Snare",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Break Free | 1-10: Chilled",
        "effect_summary": "On 1-10, party SPD is reduced by -3 for the next 2 encounters."
    },
    {
        "card_id": "HAZ_10",
        "card_name": "Mimic Chest",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "A disguised Treasure Chest attacks! Triggers a hard battle with bonus Ruby rewards."
    },
    {
        "card_id": "HAZ_11",
        "card_name": "Gravity Well",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Resist | 1-10: Pinned",
        "effect_summary": "On 1-10, next movement roll is halved (rounded up)."
    },
    {
        "card_id": "HAZ_12",
        "card_name": "Blighted Idol",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Inflicts [Void Hex] (-15% M.RES) on the party for 2 encounters."
    },
    {
        "card_id": "HAZ_13",
        "card_name": "Shattered Ground",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Steady | 1-10: Stumble",
        "effect_summary": "On 1-10, party takes 10% Max HP damage and loses 1 consumable."
    },
    {
        "card_id": "HAZ_14",
        "card_name": "Arcane Backlash",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Casting spells costs +25% MP for the next 2 encounters."
    },
    {
        "card_id": "HAZ_15",
        "card_name": "Phantom Tollgate",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Banish | 1-10: Pay",
        "effect_summary": "On 1-10, lose 35 x board_index Rubies or take 20% Max HP Dark damage."
    },
    {
        "card_id": "HAZ_16",
        "card_name": "Blinding Flare",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Shield Eyes | 1-10: Blinded",
        "effect_summary": "On 1-10, party starts the next encounter with [Blind] for 1 round."
    },
    {
        "card_id": "HAZ_17",
        "card_name": "Rift Distortion",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Teleports the party backward 4 tiles."
    },
    {
        "card_id": "HAZ_18",
        "card_name": "Rust Spores",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Reduces party P.DEF by -15% for the next 2 encounters."
    },
    {
        "card_id": "HAZ_19",
        "card_name": "Soul Chill",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "Auto",
        "roll_mechanic": "None",
        "effect_summary": "Reduces healing received by -25% for the next 2 encounters."
    },
    {
        "card_id": "HAZ_20",
        "card_name": "Malakor's Gaze",
        "category": "Hazard",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Defy | 1-10: Dread",
        "effect_summary": "On 1-10, party takes 15% Max HP Void damage and loses -15% Limit Gauge."
    },
    {
        "card_id": "WILD_01",
        "card_name": "Trickster's Dice",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Win | 1-10: Lose",
        "effect_summary": "On 11-20, win 120 x board_index Rubies; on 1-10, lose 60 x board_index Rubies."
    },
    {
        "card_id": "WILD_02",
        "card_name": "Chaos Portal",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Leap Forward | 1-10: Warp Back",
        "effect_summary": "On 11-20, warp +8 tiles forward; on 1-10, warp -4 tiles backward."
    },
    {
        "card_id": "WILD_03",
        "card_name": "Volatile Aether",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Overcharge | 1-10: Backfire",
        "effect_summary": "On 11-20, fill Limit Gauge to 100% for 1 random hero; on 1-10, party takes 15% HP damage."
    },
    {
        "card_id": "WILD_04",
        "card_name": "Peddler's Mystery Box",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Relic/Gear | 1-10: Junk",
        "effect_summary": "On 11-20, gain 1 random unowned Mastery Relic or Armory piece; on 1-10, gain 10 Rubies."
    },
    {
        "card_id": "WILD_05",
        "card_name": "Gambler's Double-or-Nothing",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "18-20: Triple | 11-17: Double | 1-10: Half",
        "effect_summary": "Multiplies current pouch Rubies (capped at +300 x board_index) or loses 20% current Rubies."
    },
    {
        "card_id": "WILD_06",
        "card_name": "Elemental Inversion",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Empower | 1-10: Scramble",
        "effect_summary": "On 11-20, all Elemental Synergy reactions deal +30% damage for 3 fights; on 1-10, randomizes turn order."
    },
    {
        "card_id": "WILD_07",
        "card_name": "Spirit Bargain",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Shadow Boon | 1-10: Blood Price",
        "effect_summary": "Trades 20% Max HP for +25% ATK/INT for 3 encounters (no HP cost on 11-20)."
    },
    {
        "card_id": "WILD_08",
        "card_name": "Cursed Reforge",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Temper Up | 1-10: Anvil Backlash",
        "effect_summary": "The Spectral Blacksmith strikes the anvil: on 11-20, grants +1 Permanent Slot Temper Rank (up to +5 Sovereign cap) on a random equipped slot in your Persistent Armory; on 1-10, anvil backlash deals 15% Max HP damage to the party."
    },
    {
        "card_id": "WILD_09",
        "card_name": "Time Loop",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Bonus Turn | 1-10: Stasis",
        "effect_summary": "On 11-20, immediately roll movement again with +2 bonus tiles; on 1-10, lose 15% MP."
    },
    {
        "card_id": "WILD_10",
        "card_name": "Fortune's Roulette",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Jackpot | 1-10: Tax",
        "effect_summary": "On 11-20, gain 100 x board_index Rubies + 50 XP; on 1-10, lose 40 x board_index Rubies."
    },
    {
        "card_id": "WILD_11",
        "card_name": "Astral Swap",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Full Restore | 1-10: Swap",
        "effect_summary": "On 11-20, restores 100% HP/MP; on 1-10, swaps current HP% and MP% across the party."
    },
    {
        "card_id": "WILD_12",
        "card_name": "Prismatic Surge",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Auto-Prime | 1-10: Static",
        "effect_summary": "On 11-20, all enemies start the next battle afflicted with a random Elemental Primer."
    },
    {
        "card_id": "WILD_13",
        "card_name": "Gilded Mimic",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Treasure | 1-10: Ambush",
        "effect_summary": "On 11-20, opens a free Armory Vault Chest; on 1-10, triggers a Mimic fight."
    },
    {
        "card_id": "WILD_14",
        "card_name": "Berserker's Totem",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Fury | 1-10: Reckless",
        "effect_summary": "On 11-20, +25% Crit Damage for 3 fights; on 1-10, +25% Damage Dealt and +15% Damage Taken for 2 fights."
    },
    {
        "card_id": "WILD_15",
        "card_name": "Fae Riddle",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Solved | 1-10: Trick",
        "effect_summary": "On 11-20, grants +75 XP and +30% Limit Gauge; on 1-10, moves party -2 tiles."
    },
    {
        "card_id": "WILD_16",
        "card_name": "Void Whisper",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Mastery | 1-10: Corruption",
        "effect_summary": "On 11-20, +20% Void/Dark/Radiation damage for 3 fights; on 1-10, party takes 12% HP damage."
    },
    {
        "card_id": "WILD_17",
        "card_name": "Phoenix Roulette",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Rebirth | 1-10: Scorch",
        "effect_summary": "On 11-20, full party heal + Phoenix Feather item; on 1-10, 15% Max HP Fire damage."
    },
    {
        "card_id": "WILD_18",
        "card_name": "Merchant's Gamble",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Free Relic | 1-10: Overpriced",
        "effect_summary": "On 11-20, unlocks 1 random unowned Mastery Relic for free; on 1-10, next shop costs +15%."
    },
    {
        "card_id": "WILD_19",
        "card_name": "Gravity Flip",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "11-20: Tailwind | 1-10: Headwind",
        "effect_summary": "On 11-20, next 2 board rolls gain +3 tiles; on 1-10, next 2 board rolls suffer -2 tiles."
    },
    {
        "card_id": "WILD_20",
        "card_name": "Nexus Singularity",
        "category": "Wild Magic",
        "board_min": 1,
        "board_max": 5,
        "trigger_type": "1d20",
        "roll_mechanic": "18-20: Ascend | 11-17: Surge | 1-10: Drain",
        "effect_summary": "On 18-20, +100% Limit Gauge for ALL 4 heroes + 100 x board_index Rubies; on 11-17, +40% Limit Gauge; on 1-10, -25% Limit Gauge."
    }
];

  const PEDDLER_EVENT_CARD = {
    card_id: "EVT_PEDDLER",
    card_name: "The Mysterious Peddler",
    category: "Wild Magic",
    board_min: 1,
    board_max: 5,
    trigger_type: "Auto",
    roll_mechanic: "None",
    effect_summary: "A masked planar smuggler slips through a crack in the Astral Veil, offering his Mystery Astral Crate and The Shadow Bargain."
  };

  function getEventCardImageCandidates(cardId) {
    const lower = String(cardId || "bless_01").trim().toLowerCase();
    const upper = lower.toUpperCase();
    if (upper === "EVT_PEDDLER") {
      return [
        "assets/events/evt_peddler.png",
        "assets/events/peddler.png",
        "assets/npcs/npc_10_rift_walker.png",
        "assets/events/wild_04.png",
        "assets/npcs/npc_01_wandering_peddler.png"
      ];
    }
    return [
      `assets/events/${lower}.png`,
      `assets/events/${upper}.png`,
      `assets/cards/${lower}.png`
    ];
  }

  function trigger(opts = {}) {
    const sd = getSave();
    const bIdx = Number(opts.boardIndex || (sd && sd.boardIndex) || 1);
    const tId = Number(opts.tileId || (sd && sd.tileIndex) || 1);
    onCompleteCallback = typeof opts.onComplete === "function" ? opts.onComplete : null;

    const finishEvent = () => {
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
      if (typeof window.updateBoardHud === "function") window.updateBoardHud();
      if (typeof onCompleteCallback === "function") {
        const cb = onCompleteCallback;
        onCompleteCallback = null;
        cb();
      }
    };

    const loadedEvents = getTables().events || [];
    const baseDeck = loadedEvents.length >= 60 ? loadedEvents.slice() : CANONICAL_EVENT_DECK.slice();
    if (!baseDeck.some(c => String(c.card_id || "").toUpperCase() === "EVT_PEDDLER")) {
      baseDeck.push(PEDDLER_EVENT_CARD);
    }
    const sourceDeck = baseDeck;
    const deck = sourceDeck.filter(c => {
      const bMin = Number(c.board_min || 1);
      const bMax = Number(c.board_max || 5);
      return bIdx >= bMin && bIdx <= bMax;
    });

    const pool = deck.length > 0 ? deck : CANONICAL_EVENT_DECK;
    const card = pool[Math.floor(Math.random() * pool.length)];

    let postActionFn = null;
    let customBtnLabel = "CONTINUE";
    const setPostAction = (fn, btnLabel) => {
      postActionFn = fn;
      if (btnLabel) customBtnLabel = btnLabel;
    };

    const modal = document.getElementById("modal-event");
    const badgeEl = document.getElementById("event-deck-badge");
    const artFrameEl = document.getElementById("event-card-art-frame");
    const imgEl = document.getElementById("event-card-img");
    const titleEl = document.getElementById("event-card-title");
    const descEl = document.getElementById("event-card-desc");
    const d20StageEl = ensureD20StageDom();
    const d20DieEl = document.getElementById("event-d20-die");
    const d20StakesEl = document.getElementById("event-d20-stakes");
    const effectEl = document.getElementById("event-card-effect");
    const contBtn = document.getElementById("btn-event-continue");

    const needsRoll = cardRequiresD20Roll(card);

    if (!modal || !contBtn) {
      const outcome = resolveCardEffect(card, bIdx, tId, setPostAction);
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.syncFromSave === "function" && sd && Number(sd.tileIndex) !== tId) {
        BoardEngine.syncFromSave();
      }
      if (typeof window.showToast === "function") window.showToast(outcome);
      if (typeof postActionFn === "function") postActionFn(finishEvent);
      else finishEvent();
      return;
    }

    const catUpper = String(card.category || "EVENT").toUpperCase();
    const catClass = catUpper.includes("HAZ") ? "cat-hazard" : (catUpper.includes("WILD") ? "cat-wild" : "cat-blessing");

    if (badgeEl) badgeEl.textContent = `✨ ${catUpper} CARD • ${card.card_id || ""}`;
    if (titleEl) titleEl.textContent = card.card_name || card.card_title || "Astral Event";
    if (descEl) descEl.textContent = card.effect_summary || "";

    if (artFrameEl) {
      artFrameEl.classList.remove("cat-blessing", "cat-hazard", "cat-wild", "hidden");
      artFrameEl.classList.add(catClass);
      artFrameEl.style.display = "flex";
    }

    if (imgEl) {
      const candidates = getEventCardImageCandidates(card.card_id);
      let cIdx = 1;
      imgEl.alt = `${card.card_name || card.card_id}`;
      imgEl.onerror = () => {
        if (cIdx < candidates.length) {
          imgEl.src = candidates[cIdx++];
        } else {
          imgEl.onerror = null;
          if (artFrameEl) artFrameEl.style.display = "none";
        }
      };
      imgEl.src = candidates[0];
    }

    if (effectEl) {
      effectEl.classList.remove("awaiting-roll", "roll-win", "roll-fail");
    }

    const bindContinueClose = () => {
      contBtn.disabled = false;
      contBtn.classList.remove("primary");
      contBtn.classList.add("gold");
      contBtn.textContent = customBtnLabel;
      contBtn.onclick = () => {
        modal.classList.add("hidden");
        modal.style.display = "none";
        if (typeof postActionFn === "function") {
          postActionFn(finishEvent);
        } else {
          finishEvent();
        }
      };
    };

    const applyAndRenderOutcome = (rolledVal = null) => {
      const outcome = resolveCardEffect(card, bIdx, tId, setPostAction, rolledVal);
      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.syncFromSave === "function" && sd && Number(sd.tileIndex) !== tId) {
        BoardEngine.syncFromSave();
      }
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
      if (typeof window.updateBoardHud === "function") window.updateBoardHud();

      if (effectEl) {
        effectEl.classList.remove("awaiting-roll", "roll-win", "roll-fail");
        if (rolledVal !== null) {
          effectEl.classList.add(rolledVal >= 11 ? "roll-win" : "roll-fail");
        }
        effectEl.textContent = outcome;
      }
      bindContinueClose();
    };

    if (!needsRoll) {
      // Auto-triggered card: hide 1d20 stage and show effect immediately
      if (d20StageEl) {
        d20StageEl.classList.add("hidden");
        d20StageEl.style.display = "none";
      }
      applyAndRenderOutcome(null);
    } else {
      // Interactive 1d20 roll card: wait for player to tap ROLL D20!
      const canonicalCard = CANONICAL_EVENT_DECK.find(c => c.card_id === String(card.card_id || "").toUpperCase());
      const rawMech = (card.roll_mechanic && card.roll_mechanic !== "None")
        ? card.roll_mechanic
        : (canonicalCard && canonicalCard.roll_mechanic !== "None" ? canonicalCard.roll_mechanic : "");
      const stakesText = rawMech
        ? String(rawMech).replace(/\|/g, "•")
        : "11–20: Favorable • 1–10: Backlash";

      if (d20StageEl) {
        d20StageEl.classList.remove("hidden");
        d20StageEl.style.display = "flex";
      }
      if (d20DieEl) {
        d20DieEl.classList.remove("rolling", "roll-win", "roll-jackpot", "roll-fail", "eye-teal", "eye-crimson", "eye-violet");
        const eyeTheme = catUpper.includes("HAZ") ? "eye-crimson" : (catUpper.includes("WILD") ? "eye-violet" : "eye-teal");
        d20DieEl.classList.add(eyeTheme);
        setD20FaceText(d20DieEl, "20");
      }
      if (d20StakesEl) {
        d20StakesEl.textContent = stakesText;
      }
      if (effectEl) {
        effectEl.classList.add("awaiting-roll");
        effectEl.textContent = "🎲 Fate awaits — tap ROLL D20 below!";
      }

      contBtn.disabled = false;
      contBtn.classList.remove("gold");
      contBtn.classList.add("primary");
      contBtn.textContent = "🎲 ROLL D20";

      let isRolling = false;
      contBtn.onclick = () => {
        if (isRolling) return;
        isRolling = true;
        contBtn.disabled = true;
        contBtn.textContent = "🎲 ROLLING...";

        if (d20DieEl) {
          d20DieEl.classList.remove("roll-win", "roll-jackpot", "roll-fail");
          d20DieEl.classList.add("rolling");
        }

        const totalTicks = 10;
        let tick = 0;
        const finalRoll = roll1d20();

        const stepRoll = () => {
          tick++;
          if (tick < totalTicks) {
            const preview = Math.floor(Math.random() * 20) + 1;
            if (d20DieEl) setD20FaceText(d20DieEl, preview);
            playD20Sound("tick");
            setTimeout(stepRoll, 55 + tick * 6);
          } else {
            if (d20DieEl) {
              d20DieEl.classList.remove("rolling");
              setD20FaceText(d20DieEl, finalRoll);
              if (finalRoll >= 18) d20DieEl.classList.add("roll-jackpot");
              else if (finalRoll >= 11) d20DieEl.classList.add("roll-win");
              else d20DieEl.classList.add("roll-fail");
            }
            if (d20StakesEl) {
              const tierTag = finalRoll === 20 ? "NAT 20!" : (finalRoll >= 11 ? "SUCCESS!" : "FAILED ROLL");
              d20StakesEl.textContent = `Rolled ${finalRoll} (${tierTag}) • ${stakesText}`;
            }
            playD20Sound(finalRoll >= 11 ? "win" : "fail");
            applyAndRenderOutcome(finalRoll);
          }
        };

        stepRoll();
      };
    }

    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  return { trigger };
})();

window.EventSystem = EventSystem;
