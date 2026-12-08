// events.js - Complete 60-Card Event Deck & Resolution Modal (GDD v6.5 / CSV v6.2)

const EVENT_CARDS = [
  // ================= 20 BLESSINGS =================
  { id: "BLESS_01", name: "Goddess's Fountain", category: "Blessing", npc: "NPC_04", trigger: "Auto", mechanic: "None", summary: "Restores 100% Max HP and 100% Max MP to the entire party." },
  { id: "BLESS_02", name: "Ruby Vein", category: "Blessing", npc: "NPC_16", trigger: "1d20", mechanic: "11-20: Jackpot | 1-10: Standard", summary: "Grants 75 × Board Rubies (150 × Board on 11-20)." },
  { id: "BLESS_03", name: "Windfall Shrine", category: "Blessing", npc: "NPC_05", trigger: "Auto", mechanic: "None", summary: "Advances the party forward 5 tiles and grants +30 bonus XP." },
  { id: "BLESS_04", name: "Limit Conduit", category: "Blessing", npc: "NPC_12", trigger: "Auto", mechanic: "None", summary: "Charges +50% Limit Gauge for all 4 heroes." },
  { id: "BLESS_05", name: "Guardian's Ward", category: "Blessing", npc: "NPC_08", trigger: "Auto", mechanic: "None", summary: "Grants all allies a 20% Max HP Shield for the next 2 encounters." },
  { id: "BLESS_06", name: "Aether Spring", category: "Blessing", npc: "NPC_09", trigger: "Auto", mechanic: "None", summary: "Increases party Magic Power and WIS by +15% for 3 encounters." },
  { id: "BLESS_07", name: "Wandering Cache", category: "Blessing", npc: "NPC_01", trigger: "Auto", mechanic: "None", summary: "Unlocks 1 random unowned Armory Set Piece from the current board's tier bracket (or 50% Ruby value if mastered)." },
  { id: "BLESS_08", name: "Master Blacksmith", category: "Blessing", npc: "NPC_02", trigger: "Auto", mechanic: "None", summary: "The Spectral Blacksmith strikes a free rune: grants +1 Permanent Slot Temper Rank (up to +5 Sovereign cap) on your chosen hero's Weapon Slot." },
  { id: "BLESS_09", name: "Solar Blessing", category: "Blessing", npc: "NPC_07", trigger: "Auto", mechanic: "None", summary: "Grants +15% Fire and Holy damage (and +15% Radiation DoT potency for Mal) for 3 encounters." },
  { id: "BLESS_10", name: "Tidal Grace", category: "Blessing", npc: "NPC_11", trigger: "Auto", mechanic: "None", summary: "Grants +15% Water and Wind damage (and extends Gen's [Freeze] duration by +1 round) for 3 encounters." },
  { id: "BLESS_11", name: "Tectonic Resolve", category: "Blessing", npc: "NPC_13", trigger: "Auto", mechanic: "None", summary: "Grants +20% P.DEF and M.RES to Beefstew and the frontline for 3 encounters." },
  { id: "BLESS_12", name: "Eclipse Boon", category: "Blessing", npc: "NPC_14", trigger: "Auto", mechanic: "None", summary: "Grants +15% Dark and Void damage and +10% Crit Damage to Lambchop for 3 encounters." },
  { id: "BLESS_13", name: "Chrono Blessing", category: "Blessing", npc: "NPC_06", trigger: "Auto", mechanic: "None", summary: "Grants +4 SPD and guaranteed first turn in the next 2 battles." },
  { id: "BLESS_14", name: "Merchant's Gratitude", category: "Blessing", npc: "NPC_01", trigger: "Auto", mechanic: "None", summary: "Grants a 25% discount coupon at the next Fixed Shop stop." },
  { id: "BLESS_15", name: "Phoenix Spark", category: "Blessing", npc: "NPC_04", trigger: "Auto", mechanic: "None", summary: "Applies Auto-Revive (50% HP) to the first ally knocked out in the next battle." },
  { id: "BLESS_16", name: "Starlight Map", category: "Blessing", npc: "NPC_10", trigger: "Auto", mechanic: "None", summary: "Reveals the next 10 tiles and grants +50 XP to the party." },
  { id: "BLESS_17", name: "Lucky Die", category: "Blessing", npc: "NPC_03", trigger: "Auto", mechanic: "None", summary: "Your next attack in combat automatically rolls a Natural 20 (2.0x Super Crit)." },
  { id: "BLESS_18", name: "Harmonious Resonance", category: "Blessing", npc: "NPC_12", trigger: "Auto", mechanic: "None", summary: "Dual-Element Detonations deal +25% bonus damage for the next 3 encounters." },
  { id: "BLESS_19", name: "Aetherial Feast", category: "Blessing", npc: "NPC_09", trigger: "Auto", mechanic: "None", summary: "Restores 60% HP/MP and cures all status ailments including [Freeze] and [Irradiate]." },
  { id: "BLESS_20", name: "Sovereign's Favor", category: "Blessing", npc: "NPC_07", trigger: "Auto", mechanic: "None", summary: "Grants 100 × Board Rubies and +25% Limit Gauge to all heroes." },

  // ================= 20 HAZARDS =================
  { id: "HAZ_01", name: "Venomous Spore Cloud", category: "Hazard", npc: "NPC_15", trigger: "1d20", mechanic: "11-20: Resist | 1-10: Hit", summary: "On 1-10, party takes 15% Max HP damage and enters next fight with [Poison]." },
  { id: "HAZ_02", name: "Crumbling Bridge", category: "Hazard", npc: "NPC_15", trigger: "1d20", mechanic: "11-20: Leap Across | 1-10: Fall", summary: "On 1-10, party is pushed back 3 tiles and loses 12% Max HP." },
  { id: "HAZ_03", name: "Shadow Ambush", category: "Hazard", npc: "NPC_17", trigger: "Auto", mechanic: "None", summary: "Triggers an immediate ambush battle with enemies acting first." },
  { id: "HAZ_04", name: "Mana Drain Obelisk", category: "Hazard", npc: "NPC_15", trigger: "1d20", mechanic: "11-20: Resist | 1-10: Drain", summary: "On 1-10, all heroes lose 35% of their current MP." },
  { id: "HAZ_05", name: "Bandit Toll", category: "Hazard", npc: "NPC_17", trigger: "1d20", mechanic: "11-20: Intimidate | 1-10: Robbed", summary: "On 1-10, lose 40 × Board Rubies." },
  { id: "HAZ_06", name: "Cursed Mist", category: "Hazard", npc: "NPC_15", trigger: "Auto", mechanic: "None", summary: "Reduces party ACC and EVA by -10% for the next 2 encounters." },
  { id: "HAZ_07", name: "Magma Vent", category: "Hazard", npc: "NPC_15", trigger: "1d20", mechanic: "11-20: Dodge | 1-10: Burned", summary: "On 1-10, frontline takes 18% Max HP Fire damage." },
  { id: "HAZ_08", name: "Void Static", category: "Hazard", npc: "NPC_15", trigger: "Auto", mechanic: "None", summary: "Drains -20% Limit Gauge from all heroes." },
  { id: "HAZ_09", name: "Permafrost Snare", category: "Hazard", npc: "NPC_15", trigger: "1d20", mechanic: "11-20: Break Free | 1-10: Chilled", summary: "On 1-10, party SPD is reduced by -3 for the next 2 encounters." },
  { id: "HAZ_10", name: "Mimic Chest", category: "Hazard", npc: "NPC_18", trigger: "Auto", mechanic: "None", summary: "A disguised Treasure Chest attacks! Triggers a hard battle with +50 × Board bonus Rubies." },
  { id: "HAZ_11", name: "Gravity Well", category: "Hazard", npc: "NPC_15", trigger: "1d20", mechanic: "11-20: Resist | 1-10: Pinned", summary: "On 1-10, next movement roll is halved (rounded up)." },
  { id: "HAZ_12", name: "Blighted Idol", category: "Hazard", npc: "NPC_14", trigger: "Auto", mechanic: "None", summary: "Inflicts [Void Hex] (-15% M.RES) on the party for 2 encounters." },
  { id: "HAZ_13", name: "Shattered Ground", category: "Hazard", npc: "NPC_15", trigger: "1d20", mechanic: "11-20: Steady | 1-10: Stumble", summary: "On 1-10, party takes 10% Max HP damage and loses 1 consumable." },
  { id: "HAZ_14", name: "Arcane Backlash", category: "Hazard", npc: "NPC_06", trigger: "Auto", mechanic: "None", summary: "Casting spells costs +25% MP for the next 2 encounters." },
  { id: "HAZ_15", name: "Phantom Tollgate", category: "Hazard", npc: "NPC_17", trigger: "1d20", mechanic: "11-20: Banish | 1-10: Pay", summary: "On 1-10, lose 35 × Board Rubies or take 20% Max HP Dark damage." },
  { id: "HAZ_16", name: "Blinding Flare", category: "Hazard", npc: "NPC_15", trigger: "1d20", mechanic: "11-20: Shield Eyes | 1-10: Blinded", summary: "On 1-10, party starts the next encounter with [Blind] for 1 round." },
  { id: "HAZ_17", name: "Rift Distortion", category: "Hazard", npc: "NPC_10", trigger: "Auto", mechanic: "None", summary: "Teleports the party backward 4 tiles." },
  { id: "HAZ_18", name: "Rust Spores", category: "Hazard", npc: "NPC_15", trigger: "Auto", mechanic: "None", summary: "Reduces party P.DEF by -15% for the next 2 encounters." },
  { id: "HAZ_19", name: "Soul Chill", category: "Hazard", npc: "NPC_14", trigger: "Auto", mechanic: "None", summary: "Reduces healing received by -25% for the next 2 encounters." },
  { id: "HAZ_20", name: "Malakor's Gaze", category: "Hazard", npc: "NPC_17", trigger: "1d20", mechanic: "11-20: Defy | 1-10: Dread", summary: "On 1-10, party takes 15% Max HP Void damage and loses -15% Limit Gauge." },

  // ================= 20 WILD MAGIC =================
  { id: "WILD_01", name: "Trickster's Dice", category: "Wild Magic", npc: "NPC_03", trigger: "1d20", mechanic: "11-20: Win | 1-10: Lose", summary: "On 11-20, win 120 × Board Rubies; on 1-10, lose 60 × Board Rubies." },
  { id: "WILD_02", name: "Chaos Portal", category: "Wild Magic", npc: "NPC_10", trigger: "1d20", mechanic: "11-20: Leap Forward | 1-10: Warp Back", summary: "On 11-20, warp +8 tiles forward; on 1-10, warp -4 tiles backward." },
  { id: "WILD_03", name: "Volatile Aether", category: "Wild Magic", npc: "NPC_06", trigger: "1d20", mechanic: "11-20: Overcharge | 1-10: Backfire", summary: "On 11-20, fill Limit Gauge to 100% for 1 random hero; on 1-10, party takes 15% HP damage." },
  { id: "WILD_04", name: "Peddler's Mystery Box", category: "Wild Magic", npc: "NPC_01", trigger: "1d20", mechanic: "11-20: Relic/Gear | 1-10: Junk", summary: "On 11-20, gain 1 random unowned Mastery Relic or Armory piece; on 1-10, gain 10 Rubies." },
  { id: "WILD_05", name: "Gambler's Double-or-Nothing", category: "Wild Magic", npc: "NPC_03", trigger: "1d20", mechanic: "18-20: Triple | 11-17: Double | 1-10: Half", summary: "Multiplies current pouch Rubies (capped at +300 × Board) or loses 20% current Rubies." },
  { id: "WILD_06", name: "Elemental Inversion", category: "Wild Magic", npc: "NPC_09", trigger: "1d20", mechanic: "11-20: Empower | 1-10: Scramble", summary: "On 11-20, all Elemental Synergy reactions deal +30% damage for 3 fights; on 1-10, randomizes turn order." },
  { id: "WILD_07", name: "Spirit Bargain", category: "Wild Magic", npc: "NPC_14", trigger: "1d20", mechanic: "11-20: Shadow Boon | 1-10: Blood Price", summary: "Trades 20% Max HP for +25% ATK/INT for 3 encounters (no HP cost on 11-20)." },
  { id: "WILD_08", name: "Cursed Reforge", category: "Wild Magic", npc: "NPC_02", trigger: "1d20", mechanic: "11-20: Temper Up | 1-10: Anvil Backlash", summary: "On 11-20, grants +1 Permanent Slot Temper Rank (up to +5 Sovereign cap) on a random equipped slot; on 1-10, deals 15% Max HP damage." },
  { id: "WILD_09", name: "Time Loop", category: "Wild Magic", npc: "NPC_10", trigger: "1d20", mechanic: "11-20: Bonus Turn | 1-10: Stasis", summary: "On 11-20, immediately roll movement again with +2 bonus tiles; on 1-10, lose 15% MP." },
  { id: "WILD_10", name: "Fortune's Roulette", category: "Wild Magic", npc: "NPC_03", trigger: "1d20", mechanic: "11-20: Jackpot | 1-10: Tax", summary: "On 11-20, gain 100 × Board Rubies + 50 XP; on 1-10, lose 40 × Board Rubies." },
  { id: "WILD_11", name: "Astral Swap", category: "Wild Magic", npc: "NPC_06", trigger: "1d20", mechanic: "11-20: Full Restore | 1-10: Swap", summary: "On 11-20, restores 100% HP/MP; on 1-10, swaps current HP% and MP% across the party." },
  { id: "WILD_12", name: "Prismatic Surge", category: "Wild Magic", npc: "NPC_12", trigger: "1d20", mechanic: "11-20: Auto-Prime | 1-10: Static", summary: "On 11-20, all enemies start the next battle afflicted with a random Elemental Primer." },
  { id: "WILD_13", name: "Gilded Mimic", category: "Wild Magic", npc: "NPC_18", trigger: "1d20", mechanic: "11-20: Treasure | 1-10: Ambush", summary: "On 11-20, opens a free Armory Vault Chest; on 1-10, triggers a Mimic fight." },
  { id: "WILD_14", name: "Berserker's Totem", category: "Wild Magic", npc: "NPC_13", trigger: "1d20", mechanic: "11-20: Fury | 1-10: Reckless", summary: "On 11-20, +25% Crit Damage for 3 fights; on 1-10, +25% Damage Dealt and +15% Damage Taken for 2 fights." },
  { id: "WILD_15", name: "Fae Riddle", category: "Wild Magic", npc: "NPC_05", trigger: "1d20", mechanic: "11-20: Solved | 1-10: Trick", summary: "On 11-20, grants +75 XP and +30% Limit Gauge; on 1-10, moves party -2 tiles." },
  { id: "WILD_16", name: "Void Whisper", category: "Wild Magic", npc: "NPC_14", trigger: "1d20", mechanic: "11-20: Mastery | 1-10: Corruption", summary: "On 11-20, +20% Void, Dark & Radiation damage for 3 fights; on 1-10, party takes 12% HP damage." },
  { id: "WILD_17", name: "Phoenix Roulette", category: "Wild Magic", npc: "NPC_04", trigger: "1d20", mechanic: "11-20: Rebirth | 1-10: Scorch", summary: "On 11-20, full party heal + Phoenix Feather item; on 1-10, 15% Max HP Fire damage." },
  { id: "WILD_18", name: "Merchant's Gamble", category: "Wild Magic", npc: "NPC_01", trigger: "1d20", mechanic: "11-20: Free Relic | 1-10: Overpriced", summary: "On 11-20, unlocks 1 random unowned Mastery Relic for free; on 1-10, next shop costs +15%." },
  { id: "WILD_19", name: "Gravity Flip", category: "Wild Magic", npc: "NPC_10", trigger: "1d20", mechanic: "11-20: Tailwind | 1-10: Headwind", summary: "On 11-20, next 2 board rolls gain +3 tiles; on 1-10, next 2 board rolls suffer -2 tiles." },
  { id: "WILD_20", name: "Nexus Singularity", category: "Wild Magic", npc: "NPC_12", trigger: "1d20", mechanic: "18-20: Ascend | 11-17: Surge | 1-10: Drain", summary: "On 18-20, +100% Limit Gauge for ALL 4 heroes + 100 × Board Rubies; on 11-17, +40% Limit Gauge; on 1-10, -25% Limit Gauge." }
];

class EventCardManager {
  constructor() {
    this.ensureDOM();
    this.activeCard = null;
    this.boardIndex = 1;
    this.onCompleteCallback = null;
  }

  ensureDOM() {
    if (document.getElementById("event-overlay")) return;
    const overlay = document.createElement("div");
    overlay.id = "event-overlay";
    overlay.innerHTML = `
      <div class="event-card-scene">
        <div id="event-card-el" class="event-card">
          <div class="event-header">
            <span id="event-badge" class="event-badge">BLESSING</span>
            <span id="event-id-tag" class="event-id-tag">BLESS_01</span>
          </div>
          <h2 id="event-title" class="event-title">Card Name</h2>
          <div class="event-art-box">
            <img id="event-art-img" alt="" style="display:none;" />
            <div id="event-art-fallback" class="event-art-fallback">✨</div>
          </div>
          <p id="event-desc" class="event-desc"></p>
          <div id="event-roll-panel" class="event-roll-panel" style="display:none;">
            <div id="event-die-display" class="event-die-display">d20</div>
            <div id="event-mechanic-label" style="font-size:12px;color:#cbd5e1;text-align:center;"></div>
          </div>
          <div id="event-outcome-box" class="event-outcome-box" style="display:none;"></div>
          <div id="event-actions"></div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  triggerEvent(options = {}) {
    this.boardIndex = options.boardIndex || 1;
    this.gameState = options.gameState || window.gameState || null;
    this.onCompleteCallback = options.onComplete || null;

    const card = options.cardId
      ? EVENT_CARDS.find(c => c.id === options.cardId)
      : EVENT_CARDS[Math.floor(Math.random() * EVENT_CARDS.length)];

    this.activeCard = card;
    this.renderCard(card);
  }

  renderCard(card) {
    const overlay = document.getElementById("event-overlay");
    const cardEl = document.getElementById("event-card-el");
    const badge = document.getElementById("event-badge");
    const idTag = document.getElementById("event-id-tag");
    const title = document.getElementById("event-title");
    const img = document.getElementById("event-art-img");
    const fallback = document.getElementById("event-art-fallback");
    const desc = document.getElementById("event-desc");
    const rollPanel = document.getElementById("event-roll-panel");
    const dieDisplay = document.getElementById("event-die-display");
    const mechLabel = document.getElementById("event-mechanic-label");
    const outcomeBox = document.getElementById("event-outcome-box");
    const actions = document.getElementById("event-actions");

    cardEl.className = "event-card";
    if (card.category === "Blessing") cardEl.classList.add("cat-blessing");
    else if (card.category === "Hazard") cardEl.classList.add("cat-hazard");
    else cardEl.classList.add("cat-wild");

    badge.textContent = card.category;
    idTag.textContent = card.id;
    title.textContent = card.name;
    desc.textContent = card.summary;
    outcomeBox.style.display = "none";
    outcomeBox.className = "event-outcome-box";
    actions.innerHTML = "";

    const iconMap = { Blessing: "✨", Hazard: "⚠️", "Wild Magic": "🌀" };
    fallback.textContent = iconMap[card.category] || "❓";
    fallback.style.display = "block";
    img.style.display = "none";
    img.onload = () => {
      fallback.style.display = "none";
      img.style.display = "block";
    };
    img.onerror = () => {
      img.style.display = "none";
      fallback.style.display = "block";
    };
    img.src = `assets/events/${card.id.toLowerCase()}.png`;

    overlay.classList.add("active");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => cardEl.classList.add("revealed"));
    });

    if (card.trigger === "1d20") {
      rollPanel.style.display = "flex";
      dieDisplay.textContent = "d20";
      mechLabel.textContent = card.mechanic;

      const rollBtn = document.createElement("button");
      rollBtn.className = "event-btn roll";
      rollBtn.textContent = "🎲 Roll 1d20";
      rollBtn.onclick = () => this.handleRoll(card);
      actions.appendChild(rollBtn);
    } else {
      rollPanel.style.display = "none";
      this.resolveOutcome(card, null);
    }
  }

  handleRoll(card) {
    const dieDisplay = document.getElementById("event-die-display");
    const actions = document.getElementById("event-actions");
    actions.innerHTML = "";

    let ticks = 0;
    const interval = setInterval(() => {
      dieDisplay.textContent = Math.floor(Math.random() * 20) + 1;
      ticks++;
      if (ticks >= 10) {
        clearInterval(interval);
        const finalRoll = Math.floor(Math.random() * 20) + 1;
        dieDisplay.textContent = finalRoll;
        this.resolveOutcome(card, finalRoll);
      }
    }, 45);
  }

  resolveOutcome(card, roll) {
    const b = this.boardIndex;
    const outcomeBox = document.getElementById("event-outcome-box");
    const actions = document.getElementById("event-actions");
    actions.innerHTML = "";

    const result = {
      cardId: card.id,
      category: card.category,
      roll,
      isNegative: false,
      summaryText: "",
      triggerCombat: null,
      moveTiles: 0,
      rubiesDelta: 0,
      xpDelta: 0
    };

    if (card.id === "BLESS_08") {
      outcomeBox.style.display = "block";
      outcomeBox.textContent = "Choose a hero's Weapon Slot for +1 Permanent Temper Rank:";
      const grid = document.createElement("div");
      grid.className = "event-choice-grid";
      ["Mal", "Gen", "Beefstew", "Lambchop"].forEach(heroName => {
        const btn = document.createElement("button");
        btn.className = "event-btn claim";
        btn.textContent = `⚒️ ${heroName}`;
        btn.onclick = () => {
          result.summaryText = `${heroName}'s Weapon Slot tempered (+1 Rank)!`;
          result.temperedHero = heroName;
          this.close(result);
        };
        grid.appendChild(btn);
      });
      actions.appendChild(grid);
      return;
    }

    if (card.id === "HAZ_15" && roll <= 10) {
      const toll = 35 * b;
      outcomeBox.style.display = "block";
      outcomeBox.classList.add("bad");
      outcomeBox.textContent = `Rolled ${roll}: Phantom Tollgate blocks the path!`;
      const grid = document.createElement("div");
      grid.className = "event-choice-grid";

      const payBtn = document.createElement("button");
      payBtn.className = "event-btn";
      payBtn.textContent = `Pay ${toll} Rubies`;
      payBtn.onclick = () => {
        result.isNegative = true;
        result.rubiesDelta = -toll;
        result.summaryText = `Paid ${toll} Rubies to cross.`;
        this.close(result);
      };

      const dmgBtn = document.createElement("button");
      dmgBtn.className = "event-btn danger";
      dmgBtn.textContent = `Take 20% Dark DMG`;
      dmgBtn.onclick = () => {
        result.isNegative = true;
        result.hpPctDelta = -0.20;
        result.summaryText = `Took 20% Max HP Dark damage!`;
        this.close(result);
      };

      grid.appendChild(payBtn);
      grid.appendChild(dmgBtn);
      actions.appendChild(grid);
      return;
    }

    switch (card.id) {
      case "BLESS_01": result.hpPctDelta = 1; result.mpPctDelta = 1; result.summaryText = "Party fully restored to 100% HP & MP!"; break;
      case "BLESS_02": result.rubiesDelta = (roll >= 11 ? 150 : 75) * b; result.summaryText = `${roll >= 11 ? "JACKPOT! " : ""}Gained +${result.rubiesDelta} Rubies!`; break;
      case "BLESS_03": result.moveTiles = 5; result.xpDelta = 30; result.summaryText = "Advanced +5 tiles and gained +30 XP!"; break;
      case "BLESS_04": result.limitDelta = 50; result.summaryText = "All 4 heroes gained +50% Limit Gauge!"; break;
      case "BLESS_05": result.buff = "GUARDIAN_WARD"; result.summaryText = "20% Max HP Shield applied for 2 encounters!"; break;
      case "BLESS_06": result.buff = "AETHER_SPRING"; result.summaryText = "+15% Magic Power & WIS for 3 encounters!"; break;
      case "BLESS_07": result.grantArmoryPiece = true; result.summaryText = "Unlocked 1 Armory Set Piece from current board bracket!"; break;
      case "BLESS_09": result.buff = "SOLAR_BLESSING"; result.summaryText = "+15% Fire, Holy & Radiation DoT for 3 encounters!"; break;
      case "BLESS_10": result.buff = "TIDAL_GRACE"; result.summaryText = "+15% Water/Wind & +1 [Freeze] round for 3 encounters!"; break;
      case "BLESS_11": result.buff = "TECTONIC_RESOLVE"; result.summaryText = "+20% P.DEF & M.RES for Beefstew & frontline (3 fights)!"; break;
      case "BLESS_12": result.buff = "ECLIPSE_BOON"; result.summaryText = "+15% Dark/Void & +10% Crit DMG for Lambchop (3 fights)!"; break;
      case "BLESS_13": result.buff = "CHRONO_BLESSING"; result.summaryText = "+4 SPD & guaranteed first turn for 2 battles!"; break;
      case "BLESS_14": result.shopDiscount = 0.25; result.summaryText = "25% discount coupon ready for next Fixed Shop!"; break;
      case "BLESS_15": result.buff = "PHOENIX_SPARK"; result.summaryText = "Auto-Revive (50% HP) armed for next battle!"; break;
      case "BLESS_16": result.revealTiles = 10; result.xpDelta = 50; result.summaryText = "Revealed next 10 tiles & gained +50 XP!"; break;
      case "BLESS_17": result.buff = "LUCKY_DIE"; result.summaryText = "Next attack guaranteed Natural 20 (2.0x Super Crit)!"; break;
      case "BLESS_18": result.buff = "HARMONIOUS_RESONANCE"; result.summaryText = "+25% Dual-Element Detonation damage for 3 fights!"; break;
      case "BLESS_19": result.hpPctDelta = 0.6; result.mpPctDelta = 0.6; result.cureStatuses = true; result.summaryText = "Restored 60% HP/MP & cured all ailments!"; break;
      case "BLESS_20": result.rubiesDelta = 100 * b; result.limitDelta = 25; result.summaryText = `Gained +${result.rubiesDelta} Rubies & +25% Limit Gauge!`; break;

      case "HAZ_01":
        result.isNegative = roll <= 10;
        result.hpPctDelta = result.isNegative ? -0.15 : 0;
        result.summaryText = result.isNegative ? `Rolled ${roll}: Party took 15% Max HP DMG & [Poison]!` : `Rolled ${roll}: Resisted the spore cloud!`;
        break;
      case "HAZ_02":
        result.isNegative = roll <= 10;
        result.moveTiles = result.isNegative ? -3 : 0;
        result.hpPctDelta = result.isNegative ? -0.12 : 0;
        result.summaryText = result.isNegative ? `Rolled ${roll}: Fell back 3 tiles & lost 12% Max HP!` : `Rolled ${roll}: Leapt across safely!`;
        break;
      case "HAZ_03":
        result.isNegative = true; result.triggerCombat = "AMBUSH";
        result.summaryText = "Ambush! Enemies strike first!";
        break;
      case "HAZ_04":
        result.isNegative = roll <= 10; result.mpPctDelta = result.isNegative ? -0.35 : 0;
        result.summaryText = result.isNegative ? `Rolled ${roll}: Lost 35% current MP!` : `Rolled ${roll}: Resisted the Mana Drain!`;
        break;
      case "HAZ_05":
        result.isNegative = roll <= 10; result.rubiesDelta = result.isNegative ? -40 * b : 0;
        result.summaryText = result.isNegative ? `Rolled ${roll}: Robbed of ${40 * b} Rubies!` : `Rolled ${roll}: Intimidated the bandits!`;
        break;
      case "HAZ_06": result.isNegative = true; result.debuff = "CURSED_MIST"; result.summaryText = "-10% ACC & EVA for the next 2 encounters."; break;
      case "HAZ_07":
        result.isNegative = roll <= 10; result.frontlineHpDelta = result.isNegative ? -0.18 : 0;
        result.summaryText = result.isNegative ? `Rolled ${roll}: Frontline burned for 18% Max HP!` : `Rolled ${roll}: Dodged the magma vent!`;
        break;
      case "HAZ_08": result.isNegative = true; result.limitDelta = -20; result.summaryText = "Drained -20% Limit Gauge from all heroes."; break;
      case "HAZ_09":
        result.isNegative = roll <= 10; result.debuff = result.isNegative ? "PERMAFROST_SNARE" : null;
        result.summaryText = result.isNegative ? `Rolled ${roll}: Chilled! -3 SPD for 2 encounters.` : `Rolled ${roll}: Broke free of the ice!`;
        break;
      case "HAZ_10":
        result.isNegative = true; result.triggerCombat = "MIMIC"; result.bonusMimicRubies = 50 * b;
        result.summaryText = `Mimic attacks! Defeat it for +${50 * b} bonus Rubies!`;
        break;
      case "HAZ_11":
        result.isNegative = roll <= 10; result.debuff = result.isNegative ? "GRAVITY_WELL" : null;
        result.summaryText = result.isNegative ? `Rolled ${roll}: Next movement roll is halved!` : `Rolled ${roll}: Resisted the gravity pull!`;
        break;
      case "HAZ_12": result.isNegative = true; result.debuff = "VOID_HEX"; result.summaryText = "Afflicted with [Void Hex] (-15% M.RES) for 2 fights."; break;
      case "HAZ_13":
        result.isNegative = roll <= 10; result.hpPctDelta = result.isNegative ? -0.10 : 0; result.loseConsumable = result.isNegative;
        result.summaryText = result.isNegative ? `Rolled ${roll}: Took 10% Max HP DMG & dropped 1 consumable!` : `Rolled ${roll}: Kept your footing!`;
        break;
      case "HAZ_14": result.isNegative = true; result.debuff = "ARCANE_BACKLASH"; result.summaryText = "Spells cost +25% MP for the next 2 encounters."; break;
      case "HAZ_15":
        result.isNegative = false;
        result.summaryText = `Rolled ${roll}: Banished the Phantom Tollgate!`;
        break;
      case "HAZ_16":
        result.isNegative = roll <= 10; result.debuff = result.isNegative ? "BLINDING_FLARE" : null;
        result.summaryText = result.isNegative ? `Rolled ${roll}: Party starts next battle [Blinded] for 1 round!` : `Rolled ${roll}: Shielded your eyes in time!`;
        break;
      case "HAZ_17": result.isNegative = true; result.moveTiles = -4; result.summaryText = "Warped backward 4 tiles!"; break;
      case "HAZ_18": result.isNegative = true; result.debuff = "RUST_SPORES"; result.summaryText = "Party P.DEF reduced by -15% for 2 encounters."; break;
      case "HAZ_19": result.isNegative = true; result.debuff = "SOUL_CHILL"; result.summaryText = "Healing received reduced by -25% for 2 encounters."; break;
      case "HAZ_20":
        result.isNegative = roll <= 10; result.hpPctDelta = result.isNegative ? -0.15 : 0; result.limitDelta = result.isNegative ? -15 : 0;
        result.summaryText = result.isNegative ? `Rolled ${roll}: Took 15% Void DMG & lost -15% Limit Gauge!` : `Rolled ${roll}: Defied Malakor's Gaze!`;
        break;

      case "WILD_01":
        result.isNegative = roll <= 10; result.rubiesDelta = (roll >= 11 ? 120 : -60) * b;
        result.summaryText = roll >= 11 ? `Rolled ${roll}: Won +${120 * b} Rubies!` : `Rolled ${roll}: Lost ${60 * b} Rubies!`;
        break;
      case "WILD_02":
        result.isNegative = roll <= 10; result.moveTiles = roll >= 11 ? 8 : -4;
        result.summaryText = roll >= 11 ? `Rolled ${roll}: Warped +8 tiles forward!` : `Rolled ${roll}: Warped -4 tiles backward!`;
        break;
      case "WILD_03":
        result.isNegative = roll <= 10;
        if (roll >= 11) { result.maxLimitRandomHero = true; result.summaryText = `Rolled ${roll}: Filled 1 random hero's Limit Gauge to 100%!`; }
        else { result.hpPctDelta = -0.15; result.summaryText = `Rolled ${roll}: Backfire! Party took 15% HP damage!`; }
        break;
      case "WILD_04":
        result.isNegative = false;
        if (roll >= 11) { result.grantRandomRelicOrGear = true; result.summaryText = `Rolled ${roll}: Unlocked 1 random unowned Relic or Armory piece!`; }
        else { result.rubiesDelta = 10; result.summaryText = `Rolled ${roll}: Found 10 Rubies in the junk box.`; }
        break;
      case "WILD_05":
        result.isNegative = roll <= 10;
        result.gambleMultiplier = roll >= 18 ? 3 : (roll >= 11 ? 2 : 0.8);
        result.gambleCap = 300 * b;
        result.summaryText = roll >= 18 ? `Rolled ${roll}: TRIPLE pouch Rubies (up to +${300 * b})!` : roll >= 11 ? `Rolled ${roll}: DOUBLE pouch Rubies (up to +${300 * b})!` : `Rolled ${roll}: Lost 20% of current Rubies!`;
        break;
      case "WILD_06":
        result.isNegative = roll <= 10;
        result.summaryText = roll >= 11 ? `Rolled ${roll}: +30% Elemental Synergy damage for 3 fights!` : `Rolled ${roll}: Turn order scrambled for next fight!`;
        break;
      case "WILD_07":
        result.isNegative = false; result.hpPctDelta = roll <= 10 ? -0.20 : 0; result.buff = "SPIRIT_BARGAIN";
        result.summaryText = roll >= 11 ? `Rolled ${roll}: Shadow Boon! +25% ATK/INT for 3 fights (no HP cost)!` : `Rolled ${roll}: Traded 20% Max HP for +25% ATK/INT for 3 fights!`;
        break;
      case "WILD_08":
        result.isNegative = roll <= 10;
        if (roll >= 11) { result.randomSlotTemper = 1; result.summaryText = `Rolled ${roll}: +1 Permanent Temper Rank on a random equipped slot!`; }
        else { result.hpPctDelta = -0.15; result.summaryText = `Rolled ${roll}: Anvil backlash dealt 15% Max HP damage!`; }
        break;
      case "WILD_09":
        result.isNegative = roll <= 10;
        if (roll >= 11) { result.bonusMovementRoll = 2; result.summaryText = `Rolled ${roll}: Roll movement again immediately with +2 tiles!`; }
        else { result.mpPctDelta = -0.15; result.summaryText = `Rolled ${roll}: Stasis! Lost 15% MP.`; }
        break;
      case "WILD_10":
        result.isNegative = roll <= 10;
        if (roll >= 11) { result.rubiesDelta = 100 * b; result.xpDelta = 50; result.summaryText = `Rolled ${roll}: Jackpot! +${100 * b} Rubies & +50 XP!`; }
        else { result.rubiesDelta = -40 * b; result.summaryText = `Rolled ${roll}: Taxed for ${40 * b} Rubies!`; }
        break;
      case "WILD_11":
        result.isNegative = roll <= 10;
        if (roll >= 11) { result.hpPctDelta = 1; result.mpPctDelta = 1; result.summaryText = `Rolled ${roll}: Party restored to 100% HP & MP!`; }
        else { result.swapHpMpPct = true; result.summaryText = `Rolled ${roll}: Swapped current HP% and MP% across the party!`; }
        break;
      case "WILD_12":
        result.isNegative = roll <= 10;
        result.summaryText = roll >= 11 ? `Rolled ${roll}: Enemies start next fight with a random Elemental Primer!` : `Rolled ${roll}: Harmless static fizzle.`;
        break;
      case "WILD_13":
        result.isNegative = roll <= 10;
        if (roll >= 11) { result.grantArmoryPiece = true; result.summaryText = `Rolled ${roll}: Opened a free Armory Vault Chest!`; }
        else { result.triggerCombat = "MIMIC"; result.summaryText = `Rolled ${roll}: It's a Mimic ambush!`; }
        break;
      case "WILD_14":
        result.isNegative = false;
        result.summaryText = roll >= 11 ? `Rolled ${roll}: +25% Crit Damage for 3 fights!` : `Rolled ${roll}: Reckless! +25% DMG Dealt & +15% DMG Taken for 2 fights.`;
        break;
      case "WILD_15":
        result.isNegative = roll <= 10;
        if (roll >= 11) { result.xpDelta = 75; result.limitDelta = 30; result.summaryText = `Rolled ${roll}: Riddle solved! +75 XP & +30% Limit Gauge!`; }
        else { result.moveTiles = -2; result.summaryText = `Rolled ${roll}: Fae trick! Moved -2 tiles backward.`; }
        break;
      case "WILD_16":
        result.isNegative = roll <= 10;
        if (roll >= 11) { result.buff = "VOID_WHISPER"; result.summaryText = `Rolled ${roll}: +20% Void, Dark & Radiation DMG for 3 fights!`; }
        else { result.hpPctDelta = -0.12; result.summaryText = `Rolled ${roll}: Corruption dealt 12% HP damage!`; }
        break;
      case "WILD_17":
        result.isNegative = roll <= 10;
        if (roll >= 11) { result.hpPctDelta = 1; result.grantItem = "Phoenix Feather"; result.summaryText = `Rolled ${roll}: Full party heal + 1 Phoenix Feather!`; }
        else { result.hpPctDelta = -0.15; result.summaryText = `Rolled ${roll}: Scorched for 15% Max HP Fire damage!`; }
        break;
      case "WILD_18":
        result.isNegative = roll <= 10;
        if (roll >= 11) { result.grantRandomRelic = true; result.summaryText = `Rolled ${roll}: Unlocked 1 random unowned Mastery Relic!`; }
        else { result.shopDiscount = -0.15; result.summaryText = `Rolled ${roll}: Next Fixed Shop prices increased by +15%!`; }
        break;
      case "WILD_19":
        result.isNegative = roll <= 10;
        result.summaryText = roll >= 11 ? `Rolled ${roll}: Tailwind! Next 2 board rolls gain +3 tiles!` : `Rolled ${roll}: Headwind! Next 2 board rolls suffer -2 tiles!`;
        break;
      case "WILD_20":
        result.isNegative = roll <= 10;
        if (roll >= 18) { result.limitDelta = 100; result.rubiesDelta = 100 * b; result.summaryText = `Rolled ${roll}: ASCEND! +100% Limit Gauge for ALL 4 heroes + ${100 * b} Rubies!`; }
        else if (roll >= 11) { result.limitDelta = 40; result.summaryText = `Rolled ${roll}: Surge! +40% Limit Gauge for all heroes!`; }
        else { result.limitDelta = -25; result.summaryText = `Rolled ${roll}: Drain! -25% Limit Gauge across the party!`; }
        break;
    }

    outcomeBox.style.display = "block";
    if (result.isNegative) outcomeBox.classList.add("bad");
    outcomeBox.textContent = result.summaryText;

    const claimBtn = document.createElement("button");
    claimBtn.className = "event-btn claim";
    claimBtn.textContent = result.triggerCombat ? "⚔️ Enter Battle" : "Continue";
    claimBtn.onclick = () => this.close(result);
    actions.appendChild(claimBtn);
  }

  close(result) {
    const overlay = document.getElementById("event-overlay");
    const cardEl = document.getElementById("event-card-el");
    cardEl.classList.remove("revealed");
    setTimeout(() => {
      overlay.classList.remove("active");
      if (this.onCompleteCallback) this.onCompleteCallback(result);
    }, 240);
  }
}

window.eventCardManager = new EventCardManager();
