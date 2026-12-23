// codex.js — Elementals v7.5.2 The Aetherguard Codex (Interactive 3D Page-Flip Game Guide Tome)
(function () {
  let currentPage = 0;
  let isFlipping = false;
  let touchStartX = null;

  function playPageTurnSfx() {
    const sd = window.saveData || window.GameState;
    if (sd && sd.audioMuted) return;
    if (typeof window.tryPlayCustomSfxMp3 === "function") {
      window.tryPlayCustomSfxMp3("sfx_page_turn", synthPaperRustle);
    } else {
      synthPaperRustle();
    }
  }

  function synthPaperRustle() {
    const sfxMult = typeof window.getSfxVolumeGain === "function" ? window.getSfxVolumeGain() : 1;
    if (sfxMult <= 0) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const dur = 0.14;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(650, ctx.currentTime + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11 * sfxMult, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start();
    } catch (_) {}
  }

  const PAGES = [
    // 0: Cover
    {
      tab: "Cover",
      html: () => `
        <div class="cx-cover">
          <div class="cx-cover-crest">✦</div>
          <div class="cx-cover-kicker">ARCHIVIST ORIN'S OFFICIAL RULEBOOK</div>
          <h1 class="cx-cover-title">THE<br>AETHERGUARD<br>CODEX</h1>
          <div class="cx-cover-rule"></div>
          <p class="cx-cover-sub">A Field Guide to the Five Realms, Elemental Combat, Astral Forging &amp; The Other Realm</p>
          <button type="button" class="cx-open-btn" data-cx-go="1">OPEN THE TOME ▶</button>
        </div>
      `
    },
    // 1: Table of Contents
    {
      tab: "TOC",
      html: () => `
        <div class="cx-chapter-kicker">CONTENTS</div>
        <h2 class="cx-h2">Table of Contents</h2>
        <div class="cx-toc-list">
          <button type="button" class="cx-toc-row" data-cx-go="2"><span>I. The Mission &amp; The Board</span><b>p. 3</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="3"><span>II. Meet the Elementals</span><b>p. 4</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="4"><span>III. Turn-Based Combat</span><b>p. 5</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="5"><span>IV. The Elemental Matrix</span><b>p. 6</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="6"><span>V. Primers &amp; Detonators</span><b>p. 7</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="7"><span>VI. Limit Breaks (300 LB)</span><b>p. 8</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="8"><span>VII. Statuses &amp; Tenacity</span><b>p. 9</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="9"><span>VIII. Shops, Chests &amp; Events</span><b>p. 10</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="10"><span>IX. The Astral Blacksmith</span><b>p. 11</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="11"><span>X. The Other Realm</span><b>p. 12</b></button>
          <button type="button" class="cx-toc-row" data-cx-go="12"><span>XI. Icon &amp; Symbol Codex</span><b>p. 13</b></button>
        </div>
        <p class="cx-tip">💡 Swipe left/right or tap the edges of any page to flip. Use the tabs on the right to jump between sections.</p>
      `
    },
    // 2: The Mission & The Board
    {
      tab: "Board",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER I</div>
        <h2 class="cx-h2">The Mission &amp; The Board</h2>
        <p class="cx-p">Journey across <strong>5 Elemental Realms</strong>—from the sunlit <em>Verdant Wilds</em> to <em>The Void Citadel</em>—to reach <strong>Tile 100</strong> on each board and defeat its Sovereign Guardian.</p>
        <div class="cx-grid-2">
          <div class="cx-mini-card"><b>🎲 Rolling (1d6)</b><span>Tap ROLL to toss the dragon-cage die and step forward tile by tile.</span></div>
          <div class="cx-mini-card"><b>🔱 Split Paths</b><span>At fork tiles, tap a pulsing blue tile on the map (or choose A/B) to pick your route.</span></div>
          <div class="cx-mini-card"><b>⚔️ Battle / Elite</b><span>Defeat realm foes for XP, Rubies, weapons, armor, and Mastery Relics.</span></div>
          <div class="cx-mini-card"><b>🎁 Chest / Rest</b><span>Loot treasure chests for gear &amp; Rubies, or rest at Campfires to recover.</span></div>
          <div class="cx-mini-card"><b>🛒 Shop / Peddler</b><span>Spend Rubies at Barnaby's Emporium or brave the Mysterious Peddler's bargains.</span></div>
          <div class="cx-mini-card"><b>✨ Astral Events</b><span>Draw from the 60-card Event Deck and roll a d20 to test your fate.</span></div>
        </div>
      `
    },
    // 3: Meet the Party
    {
      tab: "Party",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER II</div>
        <h2 class="cx-h2">Meet the Elementals</h2>
        <p class="cx-p">Each hero brings distinct elements, weapons, and a base <strong>Tenacity</strong> rating that governs single-target enemy hate:</p>
        <div class="cx-hero-list">
          <div class="cx-hero-row">
            <img src="assets/heroes/portraits/portrait_mal.png" alt="Mal" onerror="this.style.display='none'" />
            <div><b>Mal — Radiant Vanguard</b><div class="cx-tag-row"><span>Fire / Holy / Radiation</span><span>Tenacity: 25</span></div><p>Frontline bruiser and clever strategist. Masters critical strikes and heavy solar blades.</p></div>
          </div>
          <div class="cx-hero-row">
            <img src="assets/heroes/portraits/portrait_gen.png" alt="Gen" onerror="this.style.display='none'" />
            <div><b>Gen — Frostwind Ranger</b><div class="cx-tag-row"><span>Water / Wind / Ice</span><span>Tenacity: 15</span></div><p>Swift ranged striker with high speed and evasion. Keeps foes frozen and off-balance.</p></div>
          </div>
          <div class="cx-hero-row">
            <img src="assets/heroes/portraits/portrait_beefstew.png" alt="Beefstew" onerror="this.style.display='none'" />
            <div><b>Beefstew — Thunderstone Sentinel</b><div class="cx-tag-row"><span>Earth / Lightning</span><span>Tenacity: 45</span></div><p>Immovable main tank who draws enemy focus, shields the party, and shatters armor.</p></div>
          </div>
          <div class="cx-hero-row">
            <img src="assets/heroes/portraits/portrait_lambchop.png" alt="Lambchop" onerror="this.style.display='none'" />
            <div><b>Lambchop — Voidweaver Cleric</b><div class="cx-tag-row"><span>Dark / Void</span><span>Tenacity: 10</span></div><p>Party healer and void caster. Keeps the team alive while siphoning life and mana.</p></div>
          </div>
        </div>
      `
    },
    // 4: Turn-Based Combat
    {
      tab: "Combat",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER III</div>
        <h2 class="cx-h2">Turn-Based Combat</h2>
        <p class="cx-p">Turn order is determined by each unit's <strong>SPD</strong> stat. Tap <strong>⚡ ACTION</strong> on your hero's turn to open the command tree:</p>
        <ul class="cx-ul">
          <li><strong>1. Attack:</strong> Choose <em>Regular</em> (100% DMG, +15 LB) or <em>Accurate</em> (50% DMG, +50 ACC, +10 LB).</li>
          <li><strong>2. Spells:</strong> Spend MP for elemental magic, heals, cleanses, Primers, and Detonators.</li>
          <li><strong>3. Limit:</strong> Unleash charged Limit Breaks at 100 / 200 / 300 LB.</li>
          <li><strong>4. Defend:</strong> Halve incoming damage until next turn, +10 LB, and +4 MP.</li>
          <li><strong>5. Items:</strong> Use potions, elixirs, revives, or tactical items.</li>
          <li><strong>6. Flee:</strong> Escape standard battles (blocked on Bosses &amp; Superbosses).</li>
        </ul>
        <div class="cx-callout"><b>🎲 d20 Criticals:</b> Every strike rolls a d20. <strong>Nat 20</strong> lands a <strong>2.0× Super Crit</strong> (+20 LB). <strong>Nat 1</strong> triggers a <strong>1.5× Crit</strong>!</div>
      `
    },
    // 5: Elemental Matrix
    {
      tab: "Elem",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER IV</div>
        <h2 class="cx-h2">The Elemental Matrix</h2>
        <p class="cx-p">Exploiting an enemy's weakness deals <strong>1.5× damage</strong>. Hitting a resistant element deals <strong>0.5× damage</strong>. Tap any enemy in combat to inspect its Bestiary card!</p>
        <table class="cx-table">
          <thead><tr><th>Attack</th><th>1.5× Strong vs</th><th>0.5× Weak vs</th></tr></thead>
          <tbody>
            <tr><td>🔥 Fire</td><td>Wind, Dark</td><td>Water, Earth</td></tr>
            <tr><td>💧 Water</td><td>Fire, Earth</td><td>Wind, Lightning</td></tr>
            <tr><td>🌍 Earth</td><td>Fire, Lightning</td><td>Water, Void</td></tr>
            <tr><td>💨 Wind</td><td>Water, Void</td><td>Fire, Lightning</td></tr>
            <tr><td>⚡ Lightning</td><td>Water, Wind</td><td>Earth, Dark</td></tr>
            <tr><td>✨ Holy</td><td>Dark, Void</td><td>Dark, Void</td></tr>
            <tr><td>🌑 Dark</td><td>Holy, Lightning</td><td>Fire, Holy</td></tr>
            <tr><td>🌀 Void</td><td>Earth, Holy</td><td>Wind, Holy</td></tr>
            <tr><td><strong>❄️ Ice</strong> <em>(Asc.)</em></td><td>Fire, Earth, Wind</td><td><em>None</em></td></tr>
            <tr><td><strong>☢️ Rad.</strong> <em>(Asc.)</em></td><td>Holy, Dark, Void</td><td><em>None</em></td></tr>
          </tbody>
        </table>
        <p class="cx-tip">Every combat arena also boosts 2 elements (+10% to +15% DMG) shown in the top-right chip.</p>
      `
    },
    // 6: Primers & Detonators
    {
      tab: "Combos",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER V</div>
        <h2 class="cx-h2">Primers &amp; Detonators</h2>
        <p class="cx-p">Hitting an enemy with an elemental skill leaves an active <strong>Primer</strong> on them (glowing aura + badge). Following up with a <em>different</em> element <strong>Detonates</strong> the combo for <strong>1.30×–1.50× bonus damage</strong> and extra Limit Gauge!</p>
        <div class="cx-callout">
          <b>Why It Matters Against Superbosses:</b><br>
          When an Other Realm Sovereign activates its Phase 2 <em>Astral Barrier</em>, <strong>Primer Detonations shred that shield at 2.5× speed!</strong>
        </div>
        <ul class="cx-ul">
          <li><strong>Step 1:</strong> Cast a <em>Primer</em> spell (e.g., Mal's Fire or Gen's Ice).</li>
          <li><strong>Step 2:</strong> Switch heroes and strike with a different element (e.g., Lightning or Void).</li>
          <li><strong>Step 3:</strong> Enjoy massive bonus damage, +5 LB, and bonus combo statuses.</li>
        </ul>
      `
    },
    // 7: Limit Breaks
    {
      tab: "Limit",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER VI</div>
        <h2 class="cx-h2">Limit Breaks (300 LB)</h2>
        <p class="cx-p">Your party builds a personal 3-tier Limit Gauge up to <strong>300 LB</strong>. Charge it by attacking (+15), defending (+10), taking hits (+10 to +20), critting (+20), or triggering Primers (+5).</p>
        <div class="cx-grid-1">
          <div class="cx-mini-card"><b>Tier 1 — Normal Limit (100 LB)</b><span>High-impact burst strike or utility opener (3.2×–3.5× power).</span></div>
          <div class="cx-mini-card"><b>Tier 2 — Super Limit (200 LB)</b><span>Secondary-element AoE or party-wide Stone Guard barrier (3.8×–4.2× power).</span></div>
          <div class="cx-mini-card"><b>Tier 3 — Hyper Limit (300 LB)</b><span>Devastating sub-element overdrive (5.8×–6.5× power) with full cut-in!</span></div>
        </div>
      `
    },
    // 8: Status Effects & Tenacity
    {
      tab: "Status",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER VII</div>
        <h2 class="cx-h2">Statuses &amp; Tenacity</h2>
        <p class="cx-p">Key battlefield statuses to watch for on both allies and enemies:</p>
        <ul class="cx-ul">
          <li><strong>Burn / Irradiate / Poison:</strong> Deals damage at the end of the target's turn (DoTs).</li>
          <li><strong>Freeze:</strong> Increases incoming magic damage taken.</li>
          <li><strong>Stun:</strong> Target skips their next turn. <em>Diminishing Returns:</em> after 2 stuns on an enemy, they briefly gain Immunity +3/+2/+1 before resetting.</li>
          <li><strong>Void Hex:</strong> Reduces DEF/M.RES by 25% and drains MP.</li>
          <li><strong>Stone Guard / Null Ward:</strong> Grants a protective barrier or blocks 1 negative status.</li>
        </ul>
        <div class="cx-callout"><b>🛡️ Tenacity (Mob Hate):</b> On Standard, Veteran, and Ascendant difficulties, single-target enemies weight their attacks by each living hero's Tenacity. Beefstew (45) naturally absorbs most hits!</div>
      `
    },
    // 9: Shops, Chests & Events
    {
      tab: "World",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER VIII</div>
        <h2 class="cx-h2">Shops, Chests &amp; Events</h2>
        <ul class="cx-ul">
          <li><strong>Barnaby's Emporium:</strong> 4-tab shop for Weapons, Armor, Luxury Mastery Relics, and Consumables. Prices scale per Realm.</li>
          <li><strong>The Mysterious Peddler:</strong> A rift-walking smuggler who offers 1 unowned Mastery Relic per visit—choose between the clean <em>Ruby Toll</em> or the dangerous <em>Blood Pact</em> (1 HP, 0 MP, Void Hex).</li>
          <li><strong>Campfire Sanctuaries:</strong> Recover HP/MP or prepare buffs before boss pushes.</li>
          <li><strong>60-Card Event Deck:</strong> Blessings, Hazards, and Wild Cards resolved with a d20 roll. Arm a <em>Ward of Passage</em> from your Bag to shatter the next Hazard!</li>
        </ul>
      `
    },
    // 10: The Astral Blacksmith
    {
      tab: "Forge",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER IX</div>
        <h2 class="cx-h2">The Astral Blacksmith</h2>
        <p class="cx-p">After defeating a Realm Boss at Tile 100, you will visit the <strong>Astral Blacksmith</strong> at the Forge between boards.</p>
        <div class="cx-callout">
          <b>Permanent Slot Tempering</b><br>
          Invest Rubies to temper any of your <strong>10 equipment slots</strong> (Weapon, Head, Chest, Gloves, Legs, Feet, Cloak, Neck, Ring 1, and Ring 2) from <code>+1</code> up to <code>+5</code> Sovereign—and even higher through hidden feats.
        </div>
        <ul class="cx-ul">
          <li><strong>Slot-Bound Upgrades:</strong> Tempers stay permanently attached to the <em>slot</em> itself, so swapping to stronger gear keeps your forged bonus.</li>
          <li><strong>Escalating Power:</strong> Higher temper ranks add flat primary/secondary stat boosts plus a percentage multiplier to the item equipped in that slot.</li>
          <li><strong>Relic Slots Excluded:</strong> Mastery Relic slots (Relic 1 &amp; Relic 2) are bound to the soul and cannot be hammered at the anvil.</li>
        </ul>
      `
    },
    // 11: The Other Realm (Spoiler-Free)
    {
      tab: "Rift",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER X</div>
        <h2 class="cx-h2">The Other Realm</h2>
        <p class="cx-p">Whispers speak of a quiet pocket between the boards known as <strong>The Other Realm</strong>—where Archivist Orin tends his study and watches over four sealed doors.</p>
        <div class="cx-callout">
          <b>??? — Sealed Mysteries</b><br>
          Very little is recorded about what waits behind those seals. Visit <strong>Orin's Study</strong> as your journey unfolds to hear what rumors he has uncovered.
        </div>
        <p class="cx-tip">Good luck, Elementals!</p>
      `
    }    ,
    // 12: Icon & Symbol Codex
    {
      tab: "Icons",
      html: () => {
        const groups = [
          {
            title: "Elements",
            items: [
              ["elem_fire", "🔥", "Fire", "Strong vs Wind/Ice; weak vs Earth/Water."],
              ["elem_water", "💧", "Water", "Strong vs Fire/Earth; weak vs Lightning/Wind."],
              ["elem_ice", "❄️", "Ice", "Strong vs Fire/Earth; weak vs Lightning/Wind."],
              ["elem_earth", "🌍", "Earth", "Strong vs Lightning/Fire; weak vs Wind/Water."],
              ["elem_wind", "💨", "Wind", "Strong vs Earth/Water; weak vs Fire/Ice."],
              ["elem_lightning", "⚡", "Lightning", "Strong vs Water/Ice; weak vs Earth."],
              ["elem_holy", "✨", "Holy", "Strong vs Dark/Void; mutual weakness with Dark/Void."],
              ["elem_radiation", "☢️", "Radiation", "Strong vs Dark/Void; applies DoT burn."],
              ["elem_dark", "🌑", "Dark", "Strong vs Holy/Radiation; mutual weakness."],
              ["elem_void", "🌀", "Void", "Strong vs Holy/Radiation; shreds DEF/M.RES."]
            ]
          },
          {
            title: "HUD & Navigation",
            items: [
              ["ui_guidebook_icon", "📖", "Game Guide", "Opens The Aetherguard Codex rulebook."],
              ["ui_bag", "🎒", "Inventory / Bag", "Weapons, armor, accessories, consumables & relics."],
              ["ui_party", "🛡️", "Party / Armory", "Character sheets, stats, spells & 12-slot armory."],
              ["ui_forge", "🔨", "Astral Forge", "Permanent slot tempering (+1 to +5+ Sovereign)."],
              ["ui_other_realm", "🌌", "The Other Realm", "Portal to Orin's Study & the 4 sealed havens."],
              ["ui_mimic", "🎁", "Mimic", "A disguised chest that ambushes the party."]
            ]
          },
          {
            title: "Equipment Slots",
            items: [
              ["slot_weapon", "⚔️", "Weapon", "Hero's primary armament & passive trigger."],
              ["slot_head", "👑", "Head", "Helm or crown slot (DEF/M.RES/HP)."],
              ["slot_chest", "🛡️", "Chest", "Main armor piece (P.DEF/HP)."],
              ["slot_gloves", "🧤", "Gloves", "Hands slot (STR/ACC)."],
              ["slot_legs", "🦵", "Legs", "Greaves slot (P.DEF/SPD)."],
              ["slot_boots", "🥾", "Boots", "Feet slot (SPD/EVA)."],
              ["slot_cloak", "🧥", "Cloak", "Accessory slot (M.DEF/EVA)."],
              ["slot_neck", "📿", "Neck", "Amulet slot (INT/WIS)."],
              ["slot_ring1", "💍", "Ring 1 / 2", "Accessory ring slots for bonus stats."],
              ["slot_relic1", "🔮", "Relic 1 / 2", "Personal Mastery Relic slots (2 per hero)."],
              ["slot_consumable", "🧪", "Consumable", "Potions, elixirs, revives & board utilities."]
            ]
          }
        ];

        const renderRow = ([slug, emoji, name, desc]) => {
          const src = `assets/ui/icons/${slug}.png`;
          const extraFallback = slug === "ui_mimic"
            ? `assets/enemies/enemy_mimic.png|assets/npcs/npc_18_gilded_mimic.png|assets/ui/icons/${slug}.PNG|assets/ui/icons/mimic.png`
            : `assets/ui/icons/${slug}.PNG`;
          return `
            <div class="cx-hero-row" style="padding:4px 6px;gap:7px;">
              <img src="${src}" data-fb="${extraFallback}" data-fbi="0" alt="${name}" style="width:28px;height:28px;border-radius:6px;object-fit:contain;background:rgba(15,23,42,0.12);border:1px solid rgba(138,90,24,0.35);flex-shrink:0;" onerror="const list=(this.dataset.fb||'').split('|').filter(Boolean);const i=Number(this.dataset.fbi||0);if(i<list.length){this.dataset.fbi=String(i+1);this.src=list[i];}else{this.onerror=null;this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline-flex';}" />
              <span style="display:none;width:28px;height:28px;align-items:center;justify-content:center;font-size:1.05rem;flex-shrink:0;">${emoji}</span>
              <div style="min-width:0;">
                <b style="font-size:0.72rem;color:#2b1606;">${name}</b>
                <p style="margin:1px 0 0;font-size:0.64rem;line-height:1.25;">${desc}</p>
              </div>
            </div>
          `;
        };

        return `
          <div class="cx-chapter-kicker">CHAPTER XI</div>
          <h2 class="cx-h2">Icon &amp; Symbol Codex</h2>
          <p class="cx-p">Quick reference for every icon and symbol you will encounter across the realms:</p>
          ${groups.map(g => `
            <div style="font-family:system-ui,sans-serif;font-size:0.62rem;font-weight:900;letter-spacing:1.2px;color:#8a5a18;margin:7px 0 4px;text-transform:uppercase;">${g.title}</div>
            <div class="cx-hero-list" style="gap:4px;">${g.items.map(renderRow).join("")}</div>
          `).join("")}
        `;
      }
    }
  ];

  function injectStyles() {
    if (document.getElementById("codex-styles")) return;
    const style = document.createElement("style");
    style.id = "codex-styles";
    style.textContent = `
      #modal-codex { position:fixed; inset:0; z-index:125; background:rgba(3,6,14,0.82); display:none; align-items:center; justify-content:center; padding:10px; backdrop-filter:blur(4px); }
      .cx-book-wrap { position:relative; width:100%; max-width:410px; height:min(86vh, 690px); perspective:1400px; display:flex; align-items:stretch; }
      .cx-tome { position:relative; flex:1; background:linear-gradient(135deg,#2a1b12 0%,#1a110b 100%); border:3px solid #b48a3e; border-radius:10px 16px 16px 10px; padding:10px 10px 10px 16px; box-shadow:0 20px 55px rgba(0,0,0,0.85), inset 8px 0 18px rgba(0,0,0,0.65); display:flex; flex-direction:column; overflow:hidden; }
      .cx-spine { position:absolute; left:0; top:0; bottom:0; width:10px; background:linear-gradient(90deg,#120b07,#4f361a,#1b1109); border-right:1px solid rgba(251,191,36,0.4); }
      .cx-shelf-bar { display:grid; grid-template-columns:1fr 1fr 1fr; gap:4px; margin:0 2px 6px; }
      .cx-shelf-btn { background:rgba(15,23,42,0.85); border:1px solid #8a5a18; color:#e7d5ad; border-radius:6px; padding:4px 4px; font-size:0.62rem; font-weight:800; cursor:pointer; }
      .cx-shelf-btn.active { background:linear-gradient(180deg,#f59e0b,#b45309); border-color:#fef08a; color:#fff; }
      .cx-binder-grid { display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-top:6px; }
      .cx-binder-slot { position:relative; background:rgba(15,23,42,0.12); border:2px dashed rgba(138,90,24,0.45); border-radius:8px; padding:6px; text-align:center; min-height:92px; display:flex; flex-direction:column; align-items:center; justify-content:center; overflow:hidden; }
      .cx-binder-slot.owned { border-style:solid; border-color:#b48a3e; background:linear-gradient(135deg,rgba(255,255,255,0.55) 0%,rgba(235,217,173,0.45) 100%); box-shadow:inset 0 0 12px rgba(255,255,255,0.35); }
      .cx-binder-slot.owned::after { content:""; position:absolute; inset:0; background:linear-gradient(125deg,rgba(255,255,255,0.28) 0%,transparent 48%); pointer-events:none; }
      .cx-binder-slot img { width:100%; height:56px; object-fit:cover; border-radius:5px; margin-bottom:4px; }
      .cx-binder-name { font-size:0.62rem; font-weight:800; color:#2b1606; line-height:1.15; }
      .cx-binder-id { font-family:system-ui,sans-serif; font-size:0.55rem; color:#8a5a18; font-weight:800; }
      .cx-topbar { display:flex; justify-content:space-between; align-items:center; padding:0 2px 6px; color:#f3d28e; font-size:0.68rem; font-weight:800; letter-spacing:0.8px; }
      .cx-close-btn { background:rgba(15,23,42,0.8); border:1px solid #b48a3e; color:#fef08a; border-radius:8px; padding:3px 9px; font-weight:900; cursor:pointer; }
      .cx-page-stage { position:relative; flex:1; transform-style:preserve-3d; overflow:hidden; border-radius:6px 10px 10px 6px; }
      .cx-page { position:absolute; inset:0; background:radial-gradient(circle at 20% 10%,#f8eed4 0%,#ebd9ad 62%,#dfc68e 100%); color:#2b1d0e; padding:14px 14px 12px; overflow-y:auto; transform-origin:left center; transition:transform 0.42s cubic-bezier(0.22,0.61,0.36,1), opacity 0.28s ease; box-shadow:inset 12px 0 22px rgba(92,62,22,0.16); border:1px solid rgba(120,86,38,0.35); font-family:Georgia, 'Times New Roman', serif; }
      .cx-page.flip-out-next { transform:rotateY(-85deg); opacity:0; }
      .cx-page.flip-out-prev { transform:rotateY(55deg); opacity:0; }
      .cx-page.flip-in { animation:cxPageIn 0.34s ease; }
      @keyframes cxPageIn { from { opacity:0.2; transform:scale(0.985); } to { opacity:1; transform:scale(1); } }
      .cx-cover { height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; background:linear-gradient(160deg,#2e1a12 0%,#1a0f0a 65%,#120a07 100%); color:#f7e2a8; border-radius:6px; border:2px solid #d4a64a; padding:18px; }
      .cx-cover-crest { font-size:2.4rem; color:#fbbf24; text-shadow:0 0 18px rgba(251,191,36,0.7); margin-bottom:8px; }
      .cx-cover-kicker { font-size:0.65rem; letter-spacing:2px; color:#d4a64a; font-family:system-ui,sans-serif; font-weight:800; margin-bottom:10px; }
      .cx-cover-title { font-size:1.8rem; line-height:1.12; letter-spacing:1.4px; margin:0; text-shadow:0 3px 12px rgba(0,0,0,0.9); }
      .cx-cover-rule { width:120px; height:2px; background:linear-gradient(90deg,transparent,#fbbf24,transparent); margin:14px 0; }
      .cx-cover-sub { font-size:0.84rem; color:#e7d5ad; line-height:1.4; max-width:250px; margin:0 0 20px; font-style:italic; }
      .cx-open-btn { background:linear-gradient(180deg,#f59e0b,#b45309); border:1.5px solid #fef08a; color:#fff; font-weight:900; font-family:system-ui,sans-serif; letter-spacing:0.8px; padding:10px 22px; border-radius:999px; cursor:pointer; box-shadow:0 6px 18px rgba(0,0,0,0.5); }
      .cx-chapter-kicker { font-family:system-ui,sans-serif; font-size:0.62rem; font-weight:900; letter-spacing:1.8px; color:#8a5a18; margin-bottom:2px; }
      .cx-h2 { margin:0 0 8px; font-size:1.22rem; color:#2b1606; border-bottom:1.5px solid rgba(138,90,24,0.45); padding-bottom:4px; }
      .cx-p { font-size:0.80rem; line-height:1.42; margin:0 0 8px; }
      .cx-ul { margin:0 0 8px; padding-left:16px; font-size:0.76rem; line-height:1.42; }
      .cx-ul li { margin-bottom:5px; }
      .cx-ul code { background:rgba(15,23,42,0.12); padding:1px 4px; border-radius:4px; font-family:system-ui,sans-serif; font-weight:800; font-size:0.69rem; color:#0f172a; }
      .cx-tip { font-size:0.71rem; font-style:italic; color:#5b3d16; background:rgba(180,138,62,0.15); border-left:3px solid #b48a3e; padding:6px 8px; border-radius:4px; margin:8px 0 0; }
      .cx-callout { font-size:0.74rem; line-height:1.38; background:rgba(120,53,15,0.1); border:1px solid rgba(120,53,15,0.35); border-radius:8px; padding:7px 9px; margin:8px 0; }
      .cx-toc-list { display:flex; flex-direction:column; gap:5px; margin-bottom:10px; }
      .cx-toc-row { display:flex; justify-content:space-between; align-items:center; width:100%; background:rgba(255,255,255,0.42); border:1px solid rgba(138,90,24,0.35); border-radius:6px; padding:7px 10px; color:#2b1606; font-family:Georgia,serif; font-size:0.79rem; font-weight:700; cursor:pointer; }
      .cx-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:6px; }
      .cx-grid-1 { display:flex; flex-direction:column; gap:6px; }
      .cx-mini-card { background:rgba(255,255,255,0.45); border:1px solid rgba(138,90,24,0.35); border-radius:7px; padding:6px 8px; display:flex; flex-direction:column; gap:2px; font-size:0.70rem; line-height:1.3; }
      .cx-mini-card b { color:#5a2e08; font-family:system-ui,sans-serif; font-size:0.70rem; }
      .cx-hero-list { display:flex; flex-direction:column; gap:7px; }
      .cx-hero-row { display:flex; gap:8px; align-items:center; background:rgba(255,255,255,0.42); border:1px solid rgba(138,90,24,0.35); border-radius:8px; padding:6px; }
      .cx-hero-row img { width:44px; height:44px; border-radius:8px; object-fit:cover; border:1px solid #8a5a18; flex-shrink:0; }
      .cx-hero-row b { font-size:0.76rem; color:#2b1606; }
      .cx-hero-row p { margin:2px 0 0; font-size:0.68rem; line-height:1.28; }
      .cx-tag-row { display:flex; gap:5px; flex-wrap:wrap; margin:2px 0; }
      .cx-tag-row span { font-family:system-ui,sans-serif; font-size:0.60rem; font-weight:800; background:rgba(138,90,24,0.16); color:#5a2e08; padding:1px 5px; border-radius:4px; }
      .cx-table { width:100%; border-collapse:collapse; font-size:0.69rem; margin-top:4px; }
      .cx-table th { background:rgba(138,90,24,0.22); color:#2b1606; padding:4px 5px; text-align:left; font-family:system-ui,sans-serif; border:1px solid rgba(138,90,24,0.35); }
      .cx-table td { padding:4px 5px; border:1px solid rgba(138,90,24,0.28); background:rgba(255,255,255,0.32); }
      .cx-footer { display:flex; justify-content:space-between; align-items:center; padding-top:7px; gap:8px; }
      .cx-nav-btn { background:rgba(15,23,42,0.85); border:1px solid #b48a3e; color:#fef08a; border-radius:8px; padding:5px 12px; font-size:0.72rem; font-weight:800; cursor:pointer; }
      .cx-nav-btn:disabled { opacity:0.35; cursor:default; }
      .cx-page-num { color:#e7d5ad; font-size:0.70rem; font-weight:800; }
      .cx-tabs { display:flex; flex-direction:column; gap:3px; padding:26px 0 38px; margin-left:-2px; z-index:2; }
      .cx-tab-btn { writing-mode:vertical-rl; transform:rotate(180deg); background:#3b2615; color:#f3d28e; border:1px solid #b48a3e; border-left:none; border-radius:6px 0 0 6px; padding:6px 3px; font-size:0.56rem; font-weight:800; letter-spacing:0.6px; cursor:pointer; max-height:60px; overflow:hidden; }
      .cx-tab-btn.active { background:#d4a64a; color:#1a110b; }
    `;
    document.head.appendChild(style);
  }

  function ensureModal() {
    injectStyles();
    let modal = document.getElementById("modal-codex");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "modal-codex";
    modal.innerHTML = `
      <div class="cx-book-wrap">
        <div class="cx-tome">
          <div class="cx-spine"></div>
          <div class="cx-topbar">
            <span style="display:flex;align-items:center;gap:6px;"><img src="assets/ui/icons/ui_cloud.png" alt="Cloud" style="width:18px;height:18px;object-fit:contain;vertical-align:middle;margin-right:4px;" />ORIN'S ASTRAL CLOUD</span>
            <button type="button" class="cx-close-btn" id="btn-close-codex">✕ CLOSE</button>
          </div>
          <div class="cx-shelf-bar">
            <button type="button" class="cx-shelf-btn active" data-cx-shelf="codex">📖 Codex</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="bestiary">👹 Bestiary</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="binder">🃏 Events</button>
          </div>
          <div class="cx-page-stage" id="cx-page-stage">
            <div class="cx-page" id="cx-page-el"></div>
          </div>
          <div class="cx-footer">
            <button type="button" class="cx-nav-btn" id="cx-prev-btn">◀ PREV</button>
            <span class="cx-page-num" id="cx-page-num">Cover</span>
            <button type="button" class="cx-nav-btn" id="cx-next-btn">NEXT ▶</button>
          </div>
        </div>
        <div class="cx-tabs" id="cx-tabs"></div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById("btn-close-codex").onclick = close;
    modal.addEventListener("click", (ev) => { if (ev.target === modal) close(); });
    document.getElementById("cx-prev-btn").onclick = () => goToPage(currentPage - 1);
    let _marginTaps = 0;
    document.getElementById("cx-next-btn").onclick = () => {
      if (currentPage >= PAGES.length - 1) {
        _marginTaps++;
        if (_marginTaps >= 3) {
          _marginTaps = 0;
          if (typeof window.showToast === "function") {
            window.showToast('📜 Torn Margin Note: "Note to self: DO NOT leave the Elemental Matrix page near Beefstew again." — Orin');
          }
        }
        return;
      }
      _marginTaps = 0;
      goToPage(currentPage + 1);
    };

    const stage = document.getElementById("cx-page-stage");
    stage.addEventListener("pointerdown", (ev) => { touchStartX = ev.clientX; });
    stage.addEventListener("pointerup", (ev) => {
      if (touchStartX === null) return;
      const dx = ev.clientX - touchStartX;
      touchStartX = null;
      if (dx < -42) goToPage(currentPage + 1);
      else if (dx > 42) goToPage(currentPage - 1);
    });

    const tabsEl = document.getElementById("cx-tabs");
    tabsEl.innerHTML = PAGES.map((p, i) => (
      i === 0 ? "" : `<button type="button" class="cx-tab-btn" data-cx-tab="${i}">${p.tab}</button>`
    )).join("");
    tabsEl.querySelectorAll(".cx-tab-btn").forEach(btn => {
      btn.onclick = () => goToPage(Number(btn.dataset.cxTab));
    });

    return modal;
  }

  function renderCurrentPage(animDir = null) {
    const pageEl = document.getElementById("cx-page-el");
    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (!pageEl) return;

    const p = PAGES[currentPage] || PAGES[0];
    pageEl.className = "cx-page" + (animDir ? " flip-in" : "");
    pageEl.innerHTML = p.html();
    pageEl.scrollTop = 0;
    pageEl.querySelectorAll("[data-cx-go]").forEach(btn => {
      btn.onclick = () => goToPage(Number(btn.dataset.cxGo));
    });

    if (numEl) numEl.textContent = currentPage === 0 ? "Cover" : `Page ${currentPage + 1} / ${PAGES.length}`;
    if (prevBtn) prevBtn.disabled = currentPage <= 0;
    if (nextBtn) {
      nextBtn.disabled = false;
      nextBtn.style.opacity = currentPage >= PAGES.length - 1 ? "0.48" : "";
    }
    document.querySelectorAll("#cx-tabs .cx-tab-btn").forEach(b => {
      b.classList.toggle("active", Number(b.dataset.cxTab) === currentPage);
    });
  }

  function goToPage(targetIdx) {
    const next = Math.max(0, Math.min(PAGES.length - 1, Number(targetIdx || 0)));
    if (next === currentPage || isFlipping) return;
    isFlipping = true;
    const dir = next > currentPage ? "next" : "prev";
    playPageTurnSfx();
    const pageEl = document.getElementById("cx-page-el");
    if (pageEl) pageEl.classList.add(dir === "next" ? "flip-out-next" : "flip-out-prev");
    setTimeout(() => {
      currentPage = next;
      renderCurrentPage(dir);
      isFlipping = false;
    }, 190);
  }

  function open(startPage = 0) {
    const modal = ensureModal();
    currentPage = Math.max(0, Math.min(PAGES.length - 1, Number(startPage || 0)));
    document.querySelectorAll(".cx-shelf-btn").forEach(btn => {
      btn.onclick = () => setShelf(btn.dataset.cxShelf);
    });
    setShelf("codex");
    modal.style.display = "flex";
  }

  function close() {
    const modal = document.getElementById("modal-codex");
    if (modal) modal.style.display = "none";
  }


  let activeShelf = "codex";

  function renderBestiaryView() {
    const pageEl = document.getElementById("cx-page-el");
    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (!pageEl) return;

    const npcs = [
      ["assets/npcs/npc_01_wandering_peddler.png", "Barnaby", "Wandering Peddler", "Runs the 4-tab Emporium at Tiles 25, 50, and 75 across the five realms."],
      ["assets/npcs/npc_02_spectral_blacksmith.png", "Astral Blacksmith", "Titan of the Anvil", "Permanently tempers your 10 equipment slots after each Realm Boss."],
      ["assets/npcs/npc_10_rift_walker.png", "Mysterious Peddler", "Rift Smuggler", "Offers a single forbidden Mastery Relic per visit—for Rubies or blood."],
      ["assets/npcs/npc_18_gilded_mimic.png", "The Gilded Mimic", "Disguised Chest", "Lurks inside event chests waiting to ambush careless travelers. Known quote: \"FOOD!\""]
    ];

    const enemies = (window.GameData && window.GameData.tables && window.GameData.tables.enemies) || [];
    pageEl.className = "cx-page flip-in";
    pageEl.innerHTML = `
      <div class="cx-chapter-kicker">ORIN'S FIELD JOURNAL</div>
      <h2 class="cx-h2">Bestiary — Prologue &amp; Foes</h2>
      <div style="font-family:system-ui,sans-serif;font-size:0.62rem;font-weight:900;letter-spacing:1.2px;color:#8a5a18;margin:4px 0 5px;">REALM CHARACTERS</div>
      <div class="cx-hero-list" style="gap:5px;margin-bottom:10px;">
        ${npcs.map(([src, name, role, desc]) => `
          <div class="cx-hero-row" style="padding:5px;">
            <img src="${src}" alt="${name}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;" onerror="this.style.display='none'" />
            <div><b>${name}</b> <span style="font-size:0.62rem;color:#8a5a18;">• ${role}</span><p>${desc}</p></div>
          </div>
        `).join("")}
      </div>
      <div style="font-family:system-ui,sans-serif;font-size:0.62rem;font-weight:900;letter-spacing:1.2px;color:#8a5a18;margin:6px 0 4px;">CATALOGUED BEASTS (${enemies.length})</div>
      <div class="cx-grid-2">
        ${(() => {
          const sd = window.saveData || window.GameState || {};
          const seen = (sd.enemiesEncountered && typeof sd.enemiesEncountered === "object") ? sd.enemiesEncountered : {};
          const loreMap = (window.ENEMY_BESTIARY_LORE && typeof window.ENEMY_BESTIARY_LORE === "object") ? window.ENEMY_BESTIARY_LORE : {};
          return enemies.map((e, idx) => {
            const bNum = Number(e.board_index || 1);
            const isBoss = String(e.is_boss || "").toLowerCase() === "true";
            const cKey = (window.CombatEngine && typeof window.CombatEngine.resolveCanonicalKey === "function")
              ? window.CombatEngine.resolveCanonicalKey(e, bNum, isBoss, idx)
              : String(e.entity_id || e.enemy_id || "ENEMY_B1_01").toUpperCase();
            const catMeta = (window.CombatEngine && typeof window.CombatEngine.getCatalogMeta === "function")
              ? window.CombatEngine.getCatalogMeta(cKey)
              : null;
            const dispName = (catMeta && catMeta.name) || e.enemy_name || cKey;
            const dispElem = (catMeta && catMeta.element) || e.element_primary || "Neutral";
            const isSeen = Boolean(seen[cKey] || seen[String(e.entity_id || "").toUpperCase()]);
            const lore = isSeen ? (loreMap[cKey] || "") : "Not yet encountered.";
            const sprLower = cKey.toLowerCase();
            const rawLower = String(e.entity_id || e.enemy_id || "").toLowerCase();
            return `
              <div class="cx-mini-card" style="align-items:center;text-align:center;${isSeen ? "" : "opacity:0.72;"}">
                <img src="assets/enemies/${sprLower}.png" data-alt="assets/enemies/${rawLower}.png" alt="${isSeen ? dispName : "???"}" style="width:44px;height:44px;object-fit:contain;${isSeen ? "" : "filter:brightness(0.18);"}" onerror="if(!this.dataset.tried&&this.dataset.alt){this.dataset.tried='1';this.src=this.dataset.alt;}else{this.style.display='none';}" />
                <b>${isSeen ? dispName : "???"}</b>
                <span style="font-size:0.60rem;color:#5a2e08;">${isSeen ? `${dispElem} • B${bNum}` : `Board ${bNum}`}</span>
                <span style="font-size:0.57rem;line-height:1.25;color:#3f2610;font-style:italic;margin-top:3px;">${lore}</span>
              </div>
            `;
          }).join("");
        })()}
      </div>
    `;
    if (numEl) numEl.textContent = "Bestiary";
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
  }

  function renderBinderView() {
    const pageEl = document.getElementById("cx-page-el");
    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (!pageEl) return;

    const sd = window.saveData || window.GameState || {};
    const discovered = (sd.eventsDiscovered && typeof sd.eventsDiscovered === "object") ? sd.eventsDiscovered : {};
    const cards = (window.GameData && window.GameData.tables && Array.isArray(window.GameData.tables.events) && window.GameData.tables.events.length > 0)
      ? window.GameData.tables.events
      : Array.from({ length: 60 }, (_, i) => {
          const grp = i < 20 ? "BLESS" : (i < 40 ? "HAZ" : "WILD");
          const num = String((i % 20) + 1).padStart(2, "0");
          return { card_id: `${grp}_${num}`, card_name: `${grp} #${num}`, category: grp };
        });

    const ownedCount = cards.filter(c => discovered[String(c.card_id || "").toUpperCase()]).length;
    pageEl.className = "cx-page flip-in";
    pageEl.innerHTML = `
      <div class="cx-chapter-kicker">VINYL SLEEVE ALBUM</div>
      <h2 class="cx-h2">Event Card Binder (${ownedCount}/${cards.length})</h2>
      <p class="cx-p">Every Astral Event card you trigger is permanently sleeved into your collection across runs.</p>
      <div class="cx-binder-grid">
        ${cards.map(c => {
          const cid = String(c.card_id || "").toUpperCase();
          const owned = Boolean(discovered[cid]);
          if (!owned) {
            return `
              <div class="cx-binder-slot">
                <div class="cx-binder-id">${cid}</div>
                <div style="font-size:0.62rem;color:#8a5a18;margin-top:3px;">Undiscovered</div>
              </div>
            `;
          }
          return `
            <div class="cx-binder-slot owned">
              <img src="assets/events/${cid.toLowerCase()}.png" alt="${c.card_name || cid}" onerror="this.style.display='none'" />
              <div class="cx-binder-name">${c.card_name || cid}</div>
              <div class="cx-binder-id">${cid}</div>
            </div>
          `;
        }).join("")}
      </div>
    `;
    if (numEl) numEl.textContent = `${ownedCount} / ${cards.length} Cards`;
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
  }

  function setShelf(shelf) {
    activeShelf = shelf || "codex";
    const tabsEl = document.getElementById("cx-tabs");
    document.querySelectorAll(".cx-shelf-btn").forEach(b => b.classList.toggle("active", b.dataset.cxShelf === activeShelf));
    if (tabsEl) tabsEl.style.display = activeShelf === "codex" ? "flex" : "none";
    if (activeShelf === "bestiary") renderBestiaryView();
    else if (activeShelf === "binder") renderBinderView();
    else renderCurrentPage(null);
  }

  window.GameGuideModal = { open, close, goToPage, setShelf };
})();
