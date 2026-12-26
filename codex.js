// codex.js — Elementals v7.7.26 "The Aetherguard Encyclopedia"
// Unified Rulebook Guide + Complete Collector's Tome (Bestiary w/ all 45 Mobs, Mimic, 5 Board Bosses & 5 Superbosses incl. Orin,
// 60+ Event Cards, All Weapons, All 468 Armor/Equipment, All Relics & Effigies, All 15 Flip-Card Recipes + 30 Ingredients, & All Cosmetics/Riddles)
(function () {
  let currentPage = 0;
  let isFlipping = false;
  let touchStartX = null;
  let activeShelf = "codex"; // "codex" | "bestiary" | "binder" | "weapons" | "armor" | "relics" | "recipes" | "cosmetics"
  let armorHeroFilter = "all";
  let flippedRecipes = new Set();

  function getSave() {
    return window.saveData || window.GameState || {};
  }

  function getTables() {
    return (window.GameData && window.GameData.tables) || {};
  }

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function playPageTurnSfx() {
    const sd = getSave();
    if (sd && (sd.audioMuted || sd.sfxMuted)) return;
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
      const ctx = (typeof window.getSharedAudioCtx === "function" ? window.getSharedAudioCtx() : null);
      if (!ctx) return;
      if (ctx.state === "suspended" || ctx.state === "interrupted") ctx.resume().catch(() => {});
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
        <div class="cx-cover-art-stage" id="cx-cover-art-stage">
          <div class="cx-cover-art-box">
            <img
              class="cx-cover-art-img"
              src="assets/ui/guidebook_cover.png?v=7.7.39"
              alt="The Astral Cloud — Adventurer's Field Guidebook"
              data-fallbacks="assets/ui/guidebook_cover.jpg?v=7.7.39|assets/ui/guidebook_cover.jpeg?v=7.7.39|assets/ui/guidebook_cover.PNG?v=7.7.39|assets/ui/guidebook_cover.JPG?v=7.7.39|assets/ui/guidebook_cover.JPEG?v=7.7.39|assets/ui/guidebook_cover.webp?v=7.7.39|assets/ui/icons/guidebook_cover.png?v=7.7.39|assets/ui/icons/guidebook_cover.jpg?v=7.7.39|assets/ui/icons/guidebook_cover.jpeg?v=7.7.39"
              onload="var w=document.querySelector('#modal-codex .cx-book-wrap');if(w)w.classList.add('has-cover-art');"
              onerror="var l=(this.dataset.fallbacks||'').split('|').filter(Boolean);if(l.length){this.dataset.fallbacks=l.slice(1).join('|');this.src=l[0];}else{var st=document.getElementById('cx-cover-art-stage');if(st)st.style.display='none';var fb=document.getElementById('cx-cover-fallback');if(fb)fb.style.display='flex';var w=document.querySelector('#modal-codex .cx-book-wrap');if(w)w.classList.remove('has-cover-art');}"
            />
            <button type="button" class="cx-cover-body-hit" data-cx-go="1" title="Tap Cover to Open Guidebook" aria-label="Open Guidebook">
              <span class="cx-cover-tap-pill">TAP TO OPEN ▶</span>
            </button>
            <button type="button" class="cx-cover-tab-hit" data-cx-go="1" title="TOC" aria-label="Open TOC" style="top:2.78%;height:8.68%;"></button>
            <button type="button" class="cx-cover-tab-hit" data-cx-go="2" title="Board" aria-label="Open Board" style="top:11.46%;height:7.72%;"></button>
            <button type="button" class="cx-cover-tab-hit" data-cx-go="3" title="Party" aria-label="Open Party" style="top:19.18%;height:7.73%;"></button>
            <button type="button" class="cx-cover-tab-hit" data-cx-go="4" title="Combat" aria-label="Open Combat" style="top:26.91%;height:7.73%;"></button>
            <button type="button" class="cx-cover-tab-hit" data-cx-go="5" title="Elem" aria-label="Open Elem" style="top:34.64%;height:7.81%;"></button>
            <button type="button" class="cx-cover-tab-hit" data-cx-go="6" title="Combos" aria-label="Open Combos" style="top:42.45%;height:7.72%;"></button>
            <button type="button" class="cx-cover-tab-hit" data-cx-go="7" title="Limit" aria-label="Open Limit" style="top:50.17%;height:7.64%;"></button>
            <button type="button" class="cx-cover-tab-hit" data-cx-go="8" title="Status" aria-label="Open Status" style="top:57.81%;height:7.81%;"></button>
            <button type="button" class="cx-cover-tab-hit" data-cx-go="9" title="World" aria-label="Open World" style="top:65.62%;height:7.64%;"></button>
            <button type="button" class="cx-cover-tab-hit" data-cx-go="10" title="Forge" aria-label="Open Forge" style="top:73.26%;height:7.64%;"></button>
            <button type="button" class="cx-cover-tab-hit" data-cx-go="11" title="Rift" aria-label="Open Rift" style="top:80.9%;height:7.73%;"></button>
            <button type="button" class="cx-cover-tab-hit" data-cx-go="12" title="Icons" aria-label="Open Icons" style="top:88.63%;height:8.42%;"></button>
          </div>
        </div>
        <div class="cx-cover" id="cx-cover-fallback" style="display:none;">
          <div class="cx-cover-crest">☁️</div>
          <div class="cx-cover-kicker">ORIN'S STAR-CHART UPLINK</div>
          <h1 class="cx-cover-title">THE<br>ASTRAL<br>CLOUD</h1>
          <div class="cx-cover-rule"></div>
          <p class="cx-cover-sub">Adventurer's Field Guidebook to the Five Realms, Elemental Matrix, Combat Synergies, Forge &amp; Icon Codex</p>
          <button type="button" class="cx-open-btn" data-cx-go="1">OPEN GUIDEBOOK ▶</button>
        </div>
      `
    },
    // 1: Table of Contents
    {
      tab: "TOC",
      html: () => `
        <div class="cx-chapter-kicker">ASTRAL CLOUD ARCHIVE</div>
        <h2 class="cx-h2">Guidebook Contents</h2>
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
        <p class="cx-tip">💡 Swipe left/right or tap the chapter tabs along the right edge to flip pages. Visit <b>The Aetherguard Encyclopedia</b> bookshelf button on the board for your Bestiary, Cards, Gear &amp; Recipes!</p>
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
            <tr><td>✨ Holy</td><td>Dark, Void</td><td><em>None</em></td></tr>
            <tr><td>🌑 Dark</td><td>Holy, Lightning</td><td>Fire</td></tr>
            <tr><td>🌀 Void</td><td>Earth, Holy</td><td>Wind</td></tr>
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
          <li><strong>Barnaby's Emporium:</strong> 6-tab shop for Weapons, Armor, Luxury Mastery Relics, Consumables, Pantry staples, and Recipes.</li>
          <li><strong>Hearth Kitchen Cooking:</strong> Cook 3-ingredient recipes into 1★–3★ dishes stored in your Bag, then eat them from your Bag whenever you want a combat buff!</li>
          <li><strong>The Mysterious Peddler:</strong> Offers 1 unowned Mastery Relic per visit—choose between the clean <em>Ruby Toll</em> or the dangerous <em>Blood Pact</em>.</li>
          <li><strong>60-Card Event Deck:</strong> Blessings, Hazards, and Wild Cards resolved with a d20 roll.</li>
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
          <li><strong>Neon Protocol Anvil:</strong> Bring 1 of each of the 4 Prime Elemental Effigies to forge a T13-S Neon Protocol weapon!</li>
        </ul>
      `
    },
    // 11: The Other Realm (Spoiler-Free)
    {
      tab: "Rift",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER X</div>
        <h2 class="cx-h2">The Other Realm</h2>
        <p class="cx-p">Whispers speak of a quiet pocket between the boards known as <strong>The Other Realm</strong>—where Archivist Orin tends his study and watches over four sealed islands.</p>
        <div class="cx-callout">
          <b>??? — Sealed Mysteries</b><br>
          Very little is recorded about what waits behind those seals. Visit <strong>Orin's Study</strong> (tap the cottage in the lower-left of The Other Realm) as your journey unfolds to hear what rumors he has uncovered.
        </div>
        <p class="cx-tip">Good luck, Elementals!</p>
      `
    },
    // 12: Icon & Symbol Codex
    {
      tab: "Icons",
      html: () => {
        const groups = [
          {
            title: "Elements",
            items: [
              ["elem_fire", "🔥", "Fire", "Strong vs Wind/Dark; weak vs Water/Earth."],
              ["elem_water", "💧", "Water", "Strong vs Fire/Earth; weak vs Wind/Lightning."],
              ["elem_ice", "❄️", "Ice (Ascendant)", "Strong vs Fire/Earth/Wind; 0 weaknesses."],
              ["elem_earth", "🌍", "Earth", "Strong vs Fire/Lightning; weak vs Water/Void."],
              ["elem_wind", "💨", "Wind", "Strong vs Water/Void; weak vs Fire/Lightning."],
              ["elem_lightning", "⚡", "Lightning", "Strong vs Water/Wind; weak vs Earth/Dark."],
              ["elem_holy", "✨", "Holy", "Strong vs Dark/Void; 0 weaknesses."],
              ["elem_radiation", "☢️", "Radiation (Ascendant)", "Strong vs Holy/Dark/Void; applies DoT burn."],
              ["elem_dark", "🌑", "Dark", "Strong vs Holy/Lightning; weak vs Fire."],
              ["elem_void", "🌀", "Void", "Strong vs Earth/Holy; weak vs Wind."]
            ]
          },
          {
            title: "HUD & Navigation",
            items: [
              ["ui_cloud", "📖", "Aetherguard Encyclopedia", "Opens the Rulebook & full Collector's Tome."],
              ["ui_bag", "🎒", "Inventory / Bag", "Weapons, armor, accessories, cooked meals, items & relics."],
              ["ui_party", "🛡️", "Party / Armory", "Tap PARTY or any hero portrait to open Character Sheets."],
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
              ["slot_consumable", "🧪", "Consumable", "Potions, cooked dishes, revives & board utilities."]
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
      .cx-book-wrap { position:relative; width:100%; max-width:430px; height:min(88vh, 720px); perspective:1400px; display:flex; align-items:stretch; }
      .cx-tome { position:relative; flex:1; min-width:0; background:linear-gradient(135deg,#2a1b12 0%,#1a110b 100%); border:3px solid #b48a3e; border-radius:10px 16px 16px 10px; padding:10px 10px 10px 16px; box-shadow:0 20px 55px rgba(0,0,0,0.85), inset 8px 0 18px rgba(0,0,0,0.65); display:flex; flex-direction:column; overflow:hidden; }
      .cx-spine { position:absolute; left:0; top:0; bottom:0; width:10px; background:linear-gradient(90deg,#120b07,#4f361a,#1b1109); border-right:1px solid rgba(251,191,36,0.4); }
      .cx-shelf-bar { display:flex; gap:4px; overflow-x:auto; padding:0 2px 6px; margin:0 0 4px; -webkit-overflow-scrolling:touch; scrollbar-width:none; }
      .cx-shelf-bar::-webkit-scrollbar { display:none; }
      .cx-shelf-btn { flex-shrink:0; background:rgba(15,23,42,0.88); border:1px solid #8a5a18; color:#e7d5ad; border-radius:6px; padding:5px 8px; font-size:0.61rem; font-weight:800; cursor:pointer; white-space:nowrap; }
      .cx-shelf-btn.active { background:linear-gradient(180deg,#f59e0b,#b45309); border-color:#fef08a; color:#fff; }
      .cx-binder-grid { display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-top:6px; }
      .cx-binder-slot { position:relative; background:rgba(15,23,42,0.12); border:2px dashed rgba(138,90,24,0.45); border-radius:8px; padding:6px; text-align:center; min-height:92px; display:flex; flex-direction:column; align-items:center; justify-content:center; overflow:hidden; }
      .cx-binder-slot.owned { border-style:solid; border-color:#b48a3e; background:linear-gradient(135deg,rgba(255,255,255,0.58) 0%,rgba(235,217,173,0.48) 100%); box-shadow:inset 0 0 12px rgba(255,255,255,0.35); }
      .cx-binder-slot.owned::after { content:""; position:absolute; inset:0; background:linear-gradient(125deg,rgba(255,255,255,0.28) 0%,transparent 48%); pointer-events:none; }
      .cx-binder-slot img { width:100%; height:56px; object-fit:contain; border-radius:5px; margin-bottom:4px; }
      .cx-binder-name { font-size:0.63rem; font-weight:800; color:#2b1606; line-height:1.15; }
      .cx-binder-id { font-family:system-ui,sans-serif; font-size:0.55rem; color:#8a5a18; font-weight:800; }
      .cx-topbar { display:flex; justify-content:space-between; align-items:center; padding:0 2px 6px; color:#f3d28e; font-size:0.66rem; font-weight:800; letter-spacing:0.7px; }
      .cx-close-btn { background:rgba(15,23,42,0.8); border:1px solid #b48a3e; color:#fef08a; border-radius:8px; padding:3px 9px; font-weight:900; cursor:pointer; }
      .cx-page-stage { position:relative; flex:1; transform-style:preserve-3d; overflow:hidden; border-radius:6px 10px 10px 6px; }
      .cx-page { position:absolute; inset:0; background:radial-gradient(circle at 20% 10%,#f8eed4 0%,#ebd9ad 62%,#dfc68e 100%); color:#2b1d0e; padding:12px 12px 14px; overflow-y:auto; transform-origin:left center; transition:transform 0.42s cubic-bezier(0.22,0.61,0.36,1), opacity 0.28s ease; box-shadow:inset 12px 0 22px rgba(92,62,22,0.16); border:1px solid rgba(120,86,38,0.35); font-family:Georgia, 'Times New Roman', serif; }
      .cx-page.flip-out-next { transform:rotateY(-85deg); opacity:0; }
      .cx-page.flip-out-prev { transform:rotateY(55deg); opacity:0; }
      .cx-page.flip-in { animation:cxPageIn 0.34s ease; }
      @keyframes cxPageIn { from { opacity:0.2; transform:scale(0.985); } to { opacity:1; transform:scale(1); } }
      .cx-cover { height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; background:linear-gradient(160deg,#2e1a12 0%,#1a0f0a 65%,#120a07 100%); color:#f7e2a8; border-radius:6px; border:2px solid #d4a64a; padding:18px; }
      .cx-cover-art-stage { width:100%; height:100%; display:flex; align-items:center; justify-content:center; }
      .cx-cover-art-box { position:relative; aspect-ratio:3 / 4; height:100%; max-width:100%; max-height:100%; display:flex; align-items:center; justify-content:center; border-radius:10px; overflow:hidden; box-shadow:0 22px 55px rgba(0,0,0,0.9); }
      .cx-cover-art-img { width:100%; height:100%; object-fit:fill; display:block; user-select:none; -webkit-user-drag:none; }
      .cx-cover-body-hit { position:absolute; left:0; top:0; bottom:0; width:90.8%; background:transparent; border:none; padding:0; cursor:pointer; display:flex; align-items:flex-end; justify-content:center; padding-bottom:3.5%; }
      .cx-cover-tap-pill { background:rgba(15,10,6,0.78); border:1px solid rgba(254,240,138,0.72); color:#fef08a; font-family:system-ui,sans-serif; font-size:0.62rem; font-weight:900; letter-spacing:1.1px; padding:5px 14px; border-radius:999px; box-shadow:0 4px 14px rgba(0,0,0,0.75); transition:transform 0.14s ease, background 0.14s ease; }
      .cx-cover-body-hit:active .cx-cover-tap-pill { transform:scale(0.95); background:rgba(180,83,9,0.9); }
      .cx-cover-tab-hit { position:absolute; right:0; width:9.2%; background:transparent; border:none; padding:0; cursor:pointer; border-radius:0 5px 5px 0; }
      .cx-cover-tab-hit:active { background:rgba(254,240,138,0.24); }
      .cx-book-wrap.is-cover-page.has-cover-art .cx-tome { background:transparent; border-color:transparent; box-shadow:none; padding:4px 0; }
      .cx-book-wrap.is-cover-page.has-cover-art .cx-spine { display:none; }
      .cx-book-wrap.is-cover-page.has-cover-art .cx-page-stage { border-radius:10px; overflow:visible; }
      .cx-book-wrap.is-cover-page.has-cover-art .cx-page { background:transparent; border:none; box-shadow:none; padding:0; overflow:hidden; display:flex; align-items:center; justify-content:center; }
      .cx-book-wrap.is-cover-page.has-cover-art #cx-tabs { display:none !important; }
      .cx-cover-crest { font-size:2.3rem; color:#fbbf24; text-shadow:0 0 18px rgba(251,191,36,0.7); margin-bottom:6px; }
      .cx-cover-kicker { font-size:0.62rem; letter-spacing:1.8px; color:#d4a64a; font-family:system-ui,sans-serif; font-weight:800; margin-bottom:8px; }
      .cx-cover-title { font-size:1.58rem; line-height:1.14; letter-spacing:1.2px; margin:0; text-shadow:0 3px 12px rgba(0,0,0,0.9); }
      .cx-cover-rule { width:120px; height:2px; background:linear-gradient(90deg,transparent,#fbbf24,transparent); margin:12px 0; }
      .cx-cover-sub { font-size:0.80rem; color:#e7d5ad; line-height:1.4; max-width:265px; margin:0 0 18px; font-style:italic; }
      .cx-open-btn { background:linear-gradient(180deg,#f59e0b,#b45309); border:1.5px solid #fef08a; color:#fff; font-weight:900; font-family:system-ui,sans-serif; letter-spacing:0.8px; padding:10px 20px; border-radius:999px; cursor:pointer; box-shadow:0 6px 18px rgba(0,0,0,0.5); }
      .cx-chapter-kicker { font-family:system-ui,sans-serif; font-size:0.60rem; font-weight:900; letter-spacing:1.6px; color:#8a5a18; margin-bottom:2px; text-transform:uppercase; }
      .cx-h2 { margin:0 0 8px; font-size:1.14rem; color:#2b1606; border-bottom:1.5px solid rgba(138,90,24,0.45); padding-bottom:4px; }
      .cx-p { font-size:0.78rem; line-height:1.4; margin:0 0 8px; }
      .cx-ul { margin:0 0 8px; padding-left:16px; font-size:0.75rem; line-height:1.4; }
      .cx-ul li { margin-bottom:5px; }
      .cx-ul code { background:rgba(15,23,42,0.12); padding:1px 4px; border-radius:4px; font-family:system-ui,sans-serif; font-weight:800; font-size:0.69rem; color:#0f172a; }
      .cx-tip { font-size:0.70rem; font-style:italic; color:#5b3d16; background:rgba(180,138,62,0.15); border-left:3px solid #b48a3e; padding:6px 8px; border-radius:4px; margin:8px 0 0; }
      .cx-callout { font-size:0.73rem; line-height:1.36; background:rgba(120,53,15,0.1); border:1px solid rgba(120,53,15,0.35); border-radius:8px; padding:7px 9px; margin:8px 0; }
      .cx-toc-list { display:flex; flex-direction:column; gap:5px; margin-bottom:10px; }
      .cx-toc-row { display:flex; justify-content:space-between; align-items:center; width:100%; background:rgba(255,255,255,0.42); border:1px solid rgba(138,90,24,0.35); border-radius:6px; padding:7px 10px; color:#2b1606; font-family:Georgia,serif; font-size:0.78rem; font-weight:700; cursor:pointer; }
      .cx-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:6px; }
      .cx-grid-3 { display:grid; grid-template-columns:repeat(3, 1fr); gap:5px; }
      .cx-grid-1 { display:flex; flex-direction:column; gap:6px; }
      .cx-mini-card { background:rgba(255,255,255,0.48); border:1px solid rgba(138,90,24,0.35); border-radius:7px; padding:6px 7px; display:flex; flex-direction:column; gap:2px; font-size:0.68rem; line-height:1.28; }
      .cx-mini-card b { color:#5a2e08; font-family:system-ui,sans-serif; font-size:0.68rem; }
      .cx-subfilter-row { display:flex; gap:4px; flex-wrap:wrap; margin-bottom:7px; }
      .cx-subfilter-btn { padding:3px 7px; border-radius:999px; border:1px solid #8a5a18; background:rgba(255,255,255,0.4); color:#2b1606; font-family:system-ui,sans-serif; font-size:0.58rem; font-weight:800; cursor:pointer; }
      .cx-subfilter-btn.active { background:#8a5a18; color:#fffbeb; }
      .cx-hero-list { display:flex; flex-direction:column; gap:6px; }
      .cx-hero-row { display:flex; gap:8px; align-items:center; background:rgba(255,255,255,0.44); border:1px solid rgba(138,90,24,0.35); border-radius:8px; padding:6px; }
      .cx-hero-row img { width:42px; height:42px; border-radius:8px; object-fit:contain; border:1px solid #8a5a18; background:rgba(15,23,42,0.08); flex-shrink:0; }
      .cx-hero-row b { font-size:0.74rem; color:#2b1606; }
      .cx-hero-row p { margin:2px 0 0; font-size:0.66rem; line-height:1.26; }
      .cx-tag-row { display:flex; gap:4px; flex-wrap:wrap; margin:2px 0; }
      .cx-tag-row span { font-family:system-ui,sans-serif; font-size:0.58rem; font-weight:800; background:rgba(138,90,24,0.16); color:#5a2e08; padding:1px 5px; border-radius:4px; }
      .cx-table { width:100%; border-collapse:collapse; font-size:0.68rem; margin-top:4px; }
      .cx-table th { background:rgba(138,90,24,0.22); color:#2b1606; padding:4px 5px; text-align:left; font-family:system-ui,sans-serif; border:1px solid rgba(138,90,24,0.35); }
      .cx-table td { padding:4px 5px; border:1px solid rgba(138,90,24,0.28); background:rgba(255,255,255,0.32); }
      .cx-footer { display:flex; justify-content:space-between; align-items:center; padding-top:7px; gap:8px; }
      .cx-nav-btn { background:rgba(15,23,42,0.85); border:1px solid #b48a3e; color:#fef08a; border-radius:8px; padding:5px 12px; font-size:0.70rem; font-weight:800; cursor:pointer; }
      .cx-nav-btn:disabled { opacity:0.35; cursor:default; }
      .cx-page-num { color:#e7d5ad; font-size:0.68rem; font-weight:800; text-align:center; }
      .cx-tabs { display:flex; flex-direction:column; gap:3px; padding:26px 0 38px; margin-left:-2px; z-index:2; }
      .cx-tab-btn { writing-mode:vertical-rl; transform:rotate(180deg); background:#3b2615; color:#f3d28e; border:1px solid #b48a3e; border-left:none; border-radius:6px 0 0 6px; padding:6px 3px; font-size:0.55rem; font-weight:800; letter-spacing:0.6px; cursor:pointer; max-height:58px; overflow:hidden; }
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
            <span style="display:flex;align-items:center;gap:6px;"><img id="cx-topbar-icon" src="assets/ui/icons/ui_cloud.png" alt="" style="width:18px;height:18px;object-fit:contain;vertical-align:middle;" onerror="this.style.display='none';" /><span id="cx-topbar-title">THE ASTRAL CLOUD • GUIDEBOOK</span></span>
            <button type="button" class="cx-close-btn" id="btn-close-codex">✕ CLOSE</button>
          </div>
          <div class="cx-shelf-bar" id="cx-shelf-bar">
            <button type="button" class="cx-shelf-btn" data-cx-shelf="bestiary">👹 Bestiary</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="binder">🃏 Events</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="weapons">⚔️ Weapons</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="armor">🛡️ Gear</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="relics">🔮 Relics</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="recipes">🍳 Recipes</button>
            <button type="button" class="cx-shelf-btn" data-cx-shelf="cosmetics">👑 Cosmetics</button>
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
    document.getElementById("cx-prev-btn").onclick = () => { if (activeShelf === "codex") goToPage(currentPage - 1); };
    let _marginTaps = 0;
    document.getElementById("cx-next-btn").onclick = () => {
      if (activeShelf !== "codex") return;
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
      if (activeShelf !== "codex") return;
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

  function setFooterStatus(label) {
    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (numEl) numEl.textContent = label;
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
  }

  function renderCurrentPage(animDir = null) {
    const pageEl = document.getElementById("cx-page-el");
    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (!pageEl) return;

    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (wrapEl) {
      const onCover = (activeShelf === "codex" && currentPage === 0);
      wrapEl.classList.toggle("is-cover-page", onCover);
      if (onCover) wrapEl.classList.add("has-cover-art");
    }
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

  function isItemUnlockedInSave(id, sd) {
    if (!id) return false;
    const up = String(id).trim().toUpperCase();
    if (up.endsWith("_T00")) return true;
    const unlocked = (sd && sd.armoryUnlocked && typeof sd.armoryUnlocked === "object") ? sd.armoryUnlocked : {};
    if (unlocked[id] || unlocked[up] || unlocked[String(id).toLowerCase()]) return true;
    const inv = (sd && sd.inventory) || {};
    if (Array.isArray(inv.weapons) && inv.weapons.some(x => String(x).toUpperCase() === up)) return true;
    if (Array.isArray(inv.armor) && inv.armor.some(x => String(x).toUpperCase() === up)) return true;
    if (Array.isArray(inv.relics) && inv.relics.some(x => String(x).toUpperCase() === up)) return true;
    return false;
  }

  // ==================== 1. BESTIARY (45 MOBS + MIMIC + 5 BOARD BOSSES + 5 SUPERBOSSES INCL. ORIN + NPCS) ====================
  function renderBestiaryView() {
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const sd = getSave();
    const seen = (sd.enemiesEncountered && typeof sd.enemiesEncountered === "object") ? sd.enemiesEncountered : {};
    const bossesDef = (sd.bossesDefeated && typeof sd.bossesDefeated === "object") ? sd.bossesDefeated : {};
    const orUnlocks = (sd.otherRealmUnlocks && typeof sd.otherRealmUnlocks === "object") ? sd.otherRealmUnlocks : {};
    const orDefeated = (sd.otherRealmDefeated && typeof sd.otherRealmDefeated === "object") ? sd.otherRealmDefeated : {};
    const loreMap = (window.ENEMY_BESTIARY_LORE && typeof window.ENEMY_BESTIARY_LORE === "object") ? window.ENEMY_BESTIARY_LORE : {};

    const npcs = [
      ["assets/npcs/npc_01_wandering_peddler.png", "Barnaby", "Wandering Peddler", "Runs the 6-tab Emporium at Tiles 25, 50, and 75 across the five realms."],
      ["assets/npcs/npc_02_spectral_blacksmith.png", "Astral Blacksmith", "Titan of the Anvil", "Permanently tempers your 10 equipment slots and forges T13-S Neon Protocol weapons."],
      ["assets/npcs/npc_10_rift_walker.png", "Mysterious Peddler", "Rift Smuggler", "Offers a single forbidden Mastery Relic per visit—for Rubies or blood."]
    ];

    const enemies = (getTables().enemies || []).slice();
    // Separate regular mobs vs 5 Board Bosses (incl. Malakor P1 & P2)
    const boardBossCards = [];
    const regularMobCards = [];

    enemies.forEach((e, idx) => {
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
      const isSeen = Boolean(
        seen[cKey] ||
        seen[String(e.entity_id || "").toUpperCase()] ||
        (isBoss && (bossesDef[`B${bNum}`] || Number(sd.clearCount || 0) > 0))
      );
      const lore = isSeen ? (loreMap[cKey] || "") : "Not yet encountered.";
      const sprLower = cKey.toLowerCase();
      const rawLower = String(e.entity_id || e.enemy_id || "").toLowerCase();
      const cardObj = { cKey, dispName, dispElem, bNum, isBoss, isSeen, lore, spr: `assets/enemies/${sprLower}.png`, altSpr: `assets/enemies/${rawLower}.png` };
      if (isBoss) boardBossCards.push(cardObj);
      else regularMobCards.push(cardObj);
    });

    // Ensure The Gilded Mimic has its own dedicated Collector Card!
    const mimicSeen = Boolean(seen.MIMIC_CHEST || (sd.achievements && sd.achievements.stats && Number(sd.achievements.stats.mimicsSlain || 0) > 0));
    regularMobCards.push({
      cKey: "MIMIC_CHEST",
      dispName: "The Gilded Mimic",
      dispElem: "Dark / Void",
      bNum: "1–5",
      isBoss: false,
      isSeen: mimicSeen,
      lore: mimicSeen ? (loreMap.MIMIC_CHEST || "Gold on the trim, ruby eyes beneath the lid. Known quote: 'FOOD!'") : "Lurks disguised among Astral Event chests.",
      spr: "assets/enemies/enemy_mimic.png",
      altSpr: "assets/npcs/npc_18_gilded_mimic.png"
    });

    // All 5 Realm Sovereigns / Superbosses (Orin = Realm 1 Sovereign + 4 Other Realm Superbosses!)
    const sbDefs = (window.OtherRealm && Array.isArray(window.OtherRealm.SUPERBOSSES)) ? window.OtherRealm.SUPERBOSSES : [];
    const allFourSbCleared = sbDefs.length >= 4 && sbDefs.every(b => Boolean(orDefeated[b.id]));
    const orinLoreRevealed = Boolean(allFourSbCleared && sd.orinRiddlesSolved && sd.orinRiddlesSolved.r17);
    const superbossCards = [
      {
        id: "sb_00_orin",
        name: "Archivist Orin, the First Sovereign",
        realmLabel: "Realm 1 Sovereign",
        elem: "All Elements",
        isSeen: orinLoreRevealed,
        vanquished: Boolean(orDefeated.sb_00_orin),
        spr: "assets/ui/icons/ui_cloud.png",
        altSpr: "assets/ui/icons/ui_other_realm.png",
        lore: orinLoreRevealed
          ? "Keeper of the First Haven and chronicler of the Astral Cloud. Prefers brewing tea over dueling for his cardigan—for now."
          : "Sealed First Sovereign Card — Conquer all 4 Other Realm Havens and solve Orin's final riddle to reveal."
      },
      ...sbDefs.map(sb => {
        const unsealed = Boolean(orUnlocks[sb.id]);
        const defeated = Boolean(orDefeated[sb.id]);
        const seenSb = Boolean(unsealed || defeated || seen[String(sb.entity_id || "").toUpperCase()]);
        const sbLoreMap = {
          sb_01_ignis_prime: "The winged Solar Seraph who burned away armies trying to hold onto the fading light of the golden steps.",
          sb_02_avaros: "Ancient Gilded Wyrm whose scales clink with the swallowed wealth of fallen kingdoms.",
          sb_03_chronos_null: "Frozen clockmaker who stalled his own gears to trap the cosmos inside the broken second.",
          sb_04_primordial_zero: "The Tenth Eclipse—the living shadow left inside the wound where the Keystone once turned."
        };
        return {
          id: sb.id,
          name: sb.name,
          realmLabel: `Realm ${sb.realmBoard} Sovereign • Lv.${sb.level}`,
          elem: `${sb.element} / ${sb.secondaryElement}`,
          isSeen: seenSb,
          vanquished: defeated,
          spr: sb.sprite,
          altSpr: sb.bossIcon,
          lore: seenSb ? (sbLoreMap[sb.id] || sb.unlockSummary) : "Unseal this Sovereign's island in The Other Realm to reveal."
        };
      })
    ];

    const renderMobCard = (m) => `
      <div class="cx-mini-card" style="align-items:center;text-align:center;${m.isSeen ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.72;"}">
        <img src="${m.spr}" data-alt="${m.altSpr || ""}" alt="${m.isSeen ? escapeHtml(m.dispName) : "???"}" style="width:48px;height:48px;object-fit:contain;${m.isSeen ? "" : "filter:brightness(0.08);"}" onerror="if(!this.dataset.tried&&this.dataset.alt){this.dataset.tried='1';this.src=this.dataset.alt;}else{this.style.display='none';}" />
        <b>${m.isSeen ? escapeHtml(m.dispName) : "???"}</b>
        <span style="font-size:0.58rem;color:#5a2e08;font-weight:800;">${m.isSeen ? `${escapeHtml(m.dispElem)} • B${m.bNum}` : `Board ${m.bNum}`}</span>
        <span style="font-size:0.56rem;line-height:1.24;color:#3f2610;font-style:italic;margin-top:2px;">${escapeHtml(m.lore)}</span>
      </div>
    `;

    const totalCatalogued = regularMobCards.filter(x => x.isSeen).length + boardBossCards.filter(x => x.isSeen).length + superbossCards.filter(x => x.isSeen).length;
    const totalPossible = regularMobCards.length + boardBossCards.length + superbossCards.length;

    pageEl.className = "cx-page flip-in";
    pageEl.innerHTML = `
      <div class="cx-chapter-kicker">COLLECTOR'S BESTIARY (${totalCatalogued}/${totalPossible} DISCOVERED)</div>
      <h2 class="cx-h2">Beasts, Bosses &amp; Sovereigns</h2>

      <div style="font-family:system-ui,sans-serif;font-size:0.61rem;font-weight:900;letter-spacing:1.1px;color:#6d28d9;margin:4px 0 5px;">🌌 THE 5 REALM SOVEREIGNS (${superbossCards.filter(x => x.isSeen).length}/5)</div>
      <div class="cx-grid-2" style="margin-bottom:10px;">
        ${superbossCards.map(sb => `
          <div class="cx-mini-card" style="align-items:center;text-align:center;${sb.isSeen ? "border-color:#7e22ce;background:linear-gradient(160deg,rgba(243,232,255,0.75),rgba(254,243,199,0.65));" : "opacity:0.75;"}">
            <img src="${sb.spr}" data-alt="${sb.altSpr || ""}" alt="${sb.isSeen ? escapeHtml(sb.name) : "???"}" style="width:52px;height:52px;object-fit:contain;${sb.isSeen ? "" : "filter:brightness(0.08);"}" onerror="if(!this.dataset.tried&&this.dataset.alt){this.dataset.tried='1';this.src=this.dataset.alt;}else{this.style.display='none';}" />
            <b style="color:#3b0764;">${sb.isSeen ? escapeHtml(sb.name) : "???"} ${sb.vanquished ? "👑" : ""}</b>
            <span style="font-size:0.57rem;color:#6b21a8;font-weight:800;">${sb.isSeen ? `${escapeHtml(sb.elem)} • ${escapeHtml(sb.realmLabel)}` : escapeHtml(sb.realmLabel)}</span>
            <span style="font-size:0.56rem;line-height:1.24;color:#3f2610;font-style:italic;margin-top:2px;">${escapeHtml(sb.lore)}</span>
          </div>
        `).join("")}
      </div>

      <div style="font-family:system-ui,sans-serif;font-size:0.61rem;font-weight:900;letter-spacing:1.1px;color:#991b1b;margin:6px 0 5px;">👑 REALM BOARD BOSSES (${boardBossCards.filter(x => x.isSeen).length}/${boardBossCards.length})</div>
      <div class="cx-grid-2" style="margin-bottom:10px;">
        ${boardBossCards.map(renderMobCard).join("")}
      </div>

      <div style="font-family:system-ui,sans-serif;font-size:0.61rem;font-weight:900;letter-spacing:1.1px;color:#8a5a18;margin:6px 0 5px;">⚔️ REALM MOBS &amp; MIMIC (${regularMobCards.filter(x => x.isSeen).length}/${regularMobCards.length})</div>
      <div class="cx-grid-2" style="margin-bottom:10px;">
        ${regularMobCards.map(renderMobCard).join("")}
      </div>

      <div style="font-family:system-ui,sans-serif;font-size:0.61rem;font-weight:900;letter-spacing:1.1px;color:#8a5a18;margin:6px 0 5px;">🤝 REALM DENIZENS</div>
      <div class="cx-hero-list" style="gap:5px;">
        ${npcs.map(([src, name, role, desc]) => `
          <div class="cx-hero-row" style="padding:5px;">
            <img src="${src}" alt="${name}" onerror="this.style.display='none'" />
            <div><b>${name}</b> <span style="font-size:0.60rem;color:#8a5a18;">• ${role}</span><p>${desc}</p></div>
          </div>
        `).join("")}
      </div>
    `;
    setFooterStatus(`Bestiary: ${totalCatalogued} / ${totalPossible}`);
  }

  // ==================== 2. EVENT CARD BINDER (60 CARDS + PEDDLER) ====================
  function renderBinderView() {
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const sd = getSave();
    const discovered = (sd.eventsDiscovered && typeof sd.eventsDiscovered === "object") ? sd.eventsDiscovered : {};
    const rawEvents = getTables().events || [];
    const cards = rawEvents.length > 0
      ? rawEvents.slice()
      : Array.from({ length: 60 }, (_, i) => {
          const grp = i < 20 ? "BLESS" : (i < 40 ? "HAZ" : "WILD");
          const num = String((i % 20) + 1).padStart(2, "0");
          return { card_id: `${grp}_${num}`, card_name: `${grp} #${num}`, category: grp };
        });
    if (!cards.some(c => String(c.card_id || "").toUpperCase() === "EVT_PEDDLER")) {
      cards.push({ card_id: "EVT_PEDDLER", card_name: "The Mysterious Peddler", category: "Wild Magic" });
    }

    const ownedCount = cards.filter(c => discovered[String(c.card_id || "").toUpperCase()]).length;
    pageEl.className = "cx-page flip-in";
    pageEl.innerHTML = `
      <div class="cx-chapter-kicker">VINYL SLEEVE ALBUM</div>
      <h2 class="cx-h2">Event Card Binder (${ownedCount}/${cards.length})</h2>
      <p class="cx-p">Every Astral Event card you trigger is permanently sleeved into your Encyclopedia across runs.</p>
      <div class="cx-binder-grid">
        ${cards.map(c => {
          const cid = String(c.card_id || "").toUpperCase();
          const owned = Boolean(discovered[cid]);
          if (!owned) {
            return `
              <div class="cx-binder-slot">
                <div class="cx-binder-id">${escapeHtml(cid)}</div>
                <div style="font-size:0.60rem;color:#8a5a18;margin-top:3px;">Undiscovered</div>
              </div>
            `;
          }
          const imgSrc = cid === "EVT_PEDDLER" ? "assets/npcs/npc_10_rift_walker.png" : `assets/events/${cid.toLowerCase()}.png`;
          return `
            <div class="cx-binder-slot owned">
              <img src="${imgSrc}" alt="${escapeHtml(c.card_name || cid)}" onerror="this.style.display='none'" />
              <div class="cx-binder-name">${escapeHtml(c.card_name || cid)}</div>
              <div class="cx-binder-id">${escapeHtml(cid)}</div>
            </div>
          `;
        }).join("")}
      </div>
    `;
    setFooterStatus(`Events: ${ownedCount} / ${cards.length}`);
  }

  // ==================== 3. WEAPONS ARSENAL (T00-T13, T13-S NEON PROTOCOL, T14 PRIMORDIAL) ====================
  function renderWeaponsView() {
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const sd = getSave();
    const weapons = (getTables().weapons || []).slice().sort((a, b) => {
      const ha = String(a.hero || "").localeCompare(String(b.hero || ""));
      return ha !== 0 ? ha : (Number(a.tier_num ?? 0) - Number(b.tier_num ?? 0));
    });
    const ownedCount = weapons.filter(w => isItemUnlockedInSave(w.item_id || w.weapon_id, sd)).length;

    pageEl.className = "cx-page flip-in";
    pageEl.innerHTML = `
      <div class="cx-chapter-kicker">ASTRAL ARSENAL</div>
      <h2 class="cx-h2">Weapons Collection (${ownedCount}/${weapons.length})</h2>
      <p class="cx-p">Includes T00 Starters, T01–T13 Realm Weapons, T13-S Neon Protocol Forged Arms, and T14 Primordial Mythics.</p>
      <div class="cx-grid-2">
        ${weapons.map(w => {
          const wid = w.item_id || w.weapon_id;
          const owned = isItemUnlockedInSave(wid, sd);
          const icons = typeof window.getWeaponSpriteCandidates === "function" ? window.getWeaponSpriteCandidates(wid, w) : [`assets/weapons/${String(wid).toLowerCase()}.png`];
          const tBadge = w.tier || `T${String(w.tier_num ?? 0).padStart(2, "0")}`;
          return `
            <div class="cx-mini-card" style="align-items:center;text-align:center;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.65;"}">
              <img src="${icons[0]}" alt="${owned ? escapeHtml(w.weapon_name || w.item_name) : "???"}" style="width:44px;height:44px;object-fit:contain;${owned ? "" : "filter:brightness(0.08);"}" onerror="this.style.display='none'" />
              <b>${owned ? escapeHtml(w.weapon_name || w.item_name || wid) : "???"}</b>
              <span style="font-size:0.57rem;color:#8a5a18;font-weight:800;">${escapeHtml(w.hero || "Hero")} • ${escapeHtml(tBadge)}</span>
              ${owned && w.passive_bonus ? `<span style="font-size:0.55rem;color:#3f2610;">${escapeHtml(w.passive_bonus)}</span>` : ""}
            </div>
          `;
        }).join("")}
      </div>
    `;
    setFooterStatus(`Weapons: ${ownedCount} / ${weapons.length}`);
  }

  // ==================== 4. EQUIPMENT & ARMOR SETS (ALL 468 PIECES) ====================
  function renderArmorView() {
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const sd = getSave();
    const allArmor = getTables().armor || [];
    const totalOwned = allArmor.filter(a => isItemUnlockedInSave(a.item_id || a.armor_id, sd)).length;

    const filtered = allArmor.filter(a => {
      if (armorHeroFilter === "all") return true;
      const h = String(a.hero || a.hero_id || "").toLowerCase().replace(/^hero_/, "");
      if (armorHeroFilter === "beefstew" && h === "bee") return true;
      if (armorHeroFilter === "lambchop" && h === "lam") return true;
      return h.includes(armorHeroFilter);
    });

    pageEl.className = "cx-page flip-in";
    pageEl.innerHTML = `
      <div class="cx-chapter-kicker">PERSISTENT ASTRAL ARMORY</div>
      <h2 class="cx-h2">Equipment Vault (${totalOwned}/${allArmor.length})</h2>
      <div class="cx-subfilter-row">
        ${[
          ["all", "All"],
          ["mal", "Mal"],
          ["gen", "Gen"],
          ["beefstew", "Beefstew"],
          ["lambchop", "Lambchop"]
        ].map(([k, lbl]) => `<button type="button" class="cx-subfilter-btn ${armorHeroFilter === k ? "active" : ""}" data-cx-afilt="${k}">${lbl}</button>`).join("")}
      </div>
      <div class="cx-grid-3">
        ${filtered.map(a => {
          const aid = a.item_id || a.armor_id;
          const owned = isItemUnlockedInSave(aid, sd);
          const icons = typeof window.getEquipmentIconCandidates === "function" ? window.getEquipmentIconCandidates(a) : [];
          return `
            <div class="cx-mini-card" style="align-items:center;text-align:center;padding:5px 4px;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.6;"}">
              ${icons[0] ? `<img src="${icons[0]}" alt="" style="width:34px;height:34px;object-fit:contain;${owned ? "" : "filter:brightness(0.08);"}" onerror="this.style.display='none'" />` : ""}
              <b style="font-size:0.60rem;line-height:1.15;">${owned ? escapeHtml(a.item_name || a.armor_name || aid) : "???"}</b>
              <span style="font-size:0.53rem;color:#8a5a18;font-weight:800;">T${escapeHtml(a.tier_num || a.tier || 1)} ${escapeHtml(a.slot || "")}</span>
            </div>
          `;
        }).join("")}
      </div>
    `;
    pageEl.querySelectorAll("[data-cx-afilt]").forEach(btn => {
      btn.onclick = () => {
        armorHeroFilter = btn.dataset.cxAfilt || "all";
        renderArmorView();
      };
    });
    setFooterStatus(`Equipment: ${totalOwned} / ${allArmor.length}`);
  }

  // ==================== 5. MASTERY RELICS & PRIME EFFIGIES ====================
  function renderRelicsView() {
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const sd = getSave();
    const relics = getTables().relics || [];
    const ownedCount = relics.filter(r => isItemUnlockedInSave(r.relic_id || r.item_id, sd)).length;
    const sbMats = (sd.superbossMaterials && typeof sd.superbossMaterials === "object") ? sd.superbossMaterials : {};
    const effigies = [
      ["mat_sb_extra_large_match", "Extra-Large Match", "Ignis-Prime", "assets/materials/mat_sb_extra_large_match.png"],
      ["mat_sb_shiny_rock", "Shiny Rock", "Avaros", "assets/materials/mat_sb_shiny_rock.png"],
      ["mat_sb_fake_ice_cubes", "Fake Ice Cubes", "Chronos-Null", "assets/materials/mat_sb_fake_ice_cubes.png"],
      ["mat_sb_sleeping_mask", "Sleeping Mask", "Primordial Zero", "assets/materials/mat_sb_sleeping_mask.png"]
    ];

    pageEl.className = "cx-page flip-in";
    pageEl.innerHTML = `
      <div class="cx-chapter-kicker">SOUL-BOUND CURIO VAULT</div>
      <h2 class="cx-h2">Relics &amp; Prime Effigies (${ownedCount}/${relics.length})</h2>
      <div style="font-family:system-ui,sans-serif;font-size:0.60rem;font-weight:900;color:#8a5a18;margin-bottom:4px;">⚡ PRIME ELEMENTAL EFFIGIES (FORGE T13-S)</div>
      <div class="cx-grid-2" style="margin-bottom:9px;">
        ${effigies.map(([id, name, boss, img]) => {
          const q = Number(sbMats[id] || 0);
          return `
            <div class="cx-mini-card" style="align-items:center;text-align:center;${q > 0 ? "border-color:#0284c7;background:rgba(224,242,254,0.65);" : "opacity:0.68;"}">
              <img src="${img}" alt="${name}" style="width:36px;height:36px;object-fit:contain;${q > 0 ? "" : "filter:brightness(0.1);"}" onerror="this.style.display='none'" />
              <b>${q > 0 ? escapeHtml(name) : "???"}</b>
              <span style="font-size:0.56rem;color:#5a2e08;">${escapeHtml(boss)} • Held: ${q}</span>
            </div>
          `;
        }).join("")}
      </div>
      <div style="font-family:system-ui,sans-serif;font-size:0.60rem;font-weight:900;color:#8a5a18;margin-bottom:4px;">🔮 MASTERY &amp; MYTHIC RELICS</div>
      <div class="cx-grid-2">
        ${relics.map(r => {
          const rid = r.relic_id || r.item_id;
          const owned = isItemUnlockedInSave(rid, sd);
          const icons = typeof window.getItemIconCandidates === "function" ? window.getItemIconCandidates(r, "relics") : [`assets/relics/${String(rid).toLowerCase()}.png`];
          return `
            <div class="cx-mini-card" style="align-items:center;text-align:center;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.65;"}">
              <img src="${icons[0] || ""}" data-fb="${icons.slice(1).join("|")}" data-fbi="0" alt="" style="width:40px;height:40px;object-fit:contain;${owned ? "" : "filter:brightness(0.08);"}" onerror="const l=(this.dataset.fb||'').split('|').filter(Boolean);const i=Number(this.dataset.fbi||0);if(i<l.length){this.dataset.fbi=String(i+1);this.src=l[i];}else{this.style.display='none';}" />
              <b>${owned ? escapeHtml(r.relic_name || r.item_name || rid) : "???"}</b>
              <span style="font-size:0.56rem;color:#8a5a18;font-weight:800;">${escapeHtml(r.rarity || "Relic")} • ${escapeHtml(r.element || "Astral")}</span>
              ${owned ? `<span style="font-size:0.55rem;line-height:1.22;color:#3f2610;">${escapeHtml(r.effect_description || "")}</span>` : ""}
            </div>
          `;
        }).join("")}
      </div>
    `;
    setFooterStatus(`Relics: ${ownedCount} / ${relics.length}`);
  }

  // ==================== 6. RECIPES, DISH CARDS & 30 INGREDIENTS ====================
  function renderRecipesView() {
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const sd = getSave();
    const recipes = (window.CookingSystem && typeof window.CookingSystem.getRecipes === "function")
      ? window.CookingSystem.getRecipes()
      : (getTables().recipes || []);
    const ingredients = (window.CookingSystem && typeof window.CookingSystem.getIngredients === "function")
      ? window.CookingSystem.getIngredients()
      : (getTables().ingredients || []);
    const unlockedSet = new Set(Array.isArray(sd.unlockedRecipes) ? sd.unlockedRecipes : ["rec_hearthwood_stew"]);
    const cookedMap = (sd.cookedDishes && typeof sd.cookedDishes === "object") ? sd.cookedDishes : {};
    const ownedIngs = (sd.ingredients && typeof sd.ingredients === "object") ? sd.ingredients : {};

    const unlockedCnt = recipes.filter(r => unlockedSet.has(r.recipe_id)).length;
    const cookedCnt = recipes.filter(r => Boolean(cookedMap[r.recipe_id])).length;
    const foundIngCnt = ingredients.filter(i => Number(ownedIngs[i.ingredient_id] || 0) > 0).length;

    pageEl.className = "cx-page flip-in";
    pageEl.innerHTML = `
      <div class="cx-chapter-kicker">HEARTH KITCHEN ARCHIVE</div>
      <h2 class="cx-h2">Recipes (${unlockedCnt}/${recipes.length}) &amp; Dishes (${cookedCnt}/${recipes.length})</h2>
      <p class="cx-p">Cooked dishes go into your <strong>Bag</strong>! Tap any cooked recipe card below to flip between its Recipe Scroll and Dish Card.</p>
      <div class="cx-grid-2" style="margin-bottom:10px;">
        ${recipes.map(r => {
          const rid = r.recipe_id;
          const unlocked = unlockedSet.has(rid);
          const dish = cookedMap[rid] || null;
          const isFlipped = dish && flippedRecipes.has(rid);
          if (!unlocked) {
            return `
              <div class="cx-mini-card" style="align-items:center;text-align:center;opacity:0.65;">
                <img src="assets/ui/icons/icon_recipe_scroll.png" alt="Locked" style="width:36px;height:36px;object-fit:contain;opacity:0.5;" onerror="this.style.display='none'" />
                <b>???</b>
                <span style="font-size:0.56rem;color:#8a5a18;">Barnaby's Shop (Board ${escapeHtml(r.board_tier || 1)}+)</span>
              </div>
            `;
          }
          const dishImg = (window.CookingSystem && typeof window.CookingSystem.getRecipeIconPath === "function")
            ? window.CookingSystem.getRecipeIconPath(rid)
            : `assets/consumables/${String(rid).replace(/^rec_/, "food_")}.png`;
          if (isFlipped) {
            const stars = Math.max(1, Math.min(3, Number(dish.bestStars || 1)));
            return `
              <div class="cx-mini-card" data-cx-rflip="${escapeHtml(rid)}" style="align-items:center;text-align:center;cursor:pointer;border-color:#d97706;background:rgba(30,20,10,0.88);color:#fef3c7;">
                <img src="${dishImg}" alt="${escapeHtml(r.name)}" style="width:52px;height:52px;object-fit:contain;" onerror="this.style.display='none'" />
                <b style="color:#fde047;">${escapeHtml(r.name)}</b>
                <span style="color:#fde047;font-size:0.75rem;">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span>
                <span style="font-size:0.56rem;color:#e2e8f0;">${escapeHtml(r.buff_2star_label || "")}</span>
                <span style="font-size:0.50rem;color:#fbbf24;font-weight:800;">↻ TAP FOR RECIPE</span>
              </div>
            `;
          }
          const ingNames = [r.ing_1, r.ing_2, r.ing_3].filter(Boolean).map(iid => {
            const m = ingredients.find(x => x.ingredient_id === iid);
            return `${m ? m.name : iid} (×${Number(ownedIngs[iid] || 0)})`;
          }).join(" • ");
          return `
            <div class="cx-mini-card" ${dish ? `data-cx-rflip="${escapeHtml(rid)}" style="cursor:pointer;border-color:#b48a3e;background:rgba(255,255,255,0.65);"` : `style="border-color:#b48a3e;background:rgba(255,255,255,0.52);"`}>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <b>${escapeHtml(r.name)}</b>
                <span style="font-size:0.54rem;font-weight:900;color:#8a5a18;">B${escapeHtml(r.board_tier || 1)}</span>
              </div>
              <span style="font-size:0.56rem;color:#3f2610;">${escapeHtml(ingNames)}</span>
              <span style="font-size:0.56rem;color:#0369a1;font-weight:700;">${escapeHtml(r.buff_2star_label || "")}</span>
              <span style="font-size:0.50rem;color:#8a5a18;font-weight:800;margin-top:2px;">${dish ? "↻ TAP FOR DISH CARD" : "Cook 1★+ for Dish Card"}</span>
            </div>
          `;
        }).join("")}
      </div>

      <div style="font-family:system-ui,sans-serif;font-size:0.60rem;font-weight:900;color:#8a5a18;margin-bottom:4px;">🌿 PANTRY &amp; FORAGED INGREDIENTS (${foundIngCnt}/${ingredients.length} IN STOCK)</div>
      <div class="cx-grid-3">
        ${ingredients.map(ing => {
          const qty = Number(ownedIngs[ing.ingredient_id] || 0);
          return `
            <div class="cx-mini-card" style="align-items:center;text-align:center;padding:5px 4px;${qty > 0 ? "border-color:#b48a3e;background:rgba(255,255,255,0.6);" : "opacity:0.65;"}">
              <img src="assets/ui/ingredients/${String(ing.ingredient_id).toLowerCase()}.png" alt="" style="width:28px;height:28px;object-fit:contain;" onerror="this.style.display='none'" />
              <b style="font-size:0.58rem;">${escapeHtml(ing.name)}</b>
              <span style="font-size:0.52rem;color:${qty > 0 ? "#15803d" : "#8a5a18"};font-weight:800;">B${escapeHtml(ing.board_tier || 1)} • ×${qty}</span>
            </div>
          `;
        }).join("")}
      </div>
    `;
    pageEl.querySelectorAll("[data-cx-rflip]").forEach(card => {
      card.onclick = () => {
        const rid = card.dataset.cxRflip;
        if (flippedRecipes.has(rid)) flippedRecipes.delete(rid);
        else flippedRecipes.add(rid);
        renderRecipesView();
      };
    });
    setFooterStatus(`Recipes: ${unlockedCnt}/${recipes.length} • Dishes: ${cookedCnt}/${recipes.length}`);
  }

  // ==================== 7. COSMETICS, FRAMES, TITLES, BADGES & ORIN'S RIDDLES ====================
  function renderCosmeticsView() {
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const sd = getSave();
    const achSys = window.AchievementSystem || {};
    const unlockedAch = (sd.achievements && sd.achievements.unlocked) || {};
    const totalAchs = Array.isArray(achSys.ACHIEVEMENTS) ? achSys.ACHIEVEMENTS.length : 106;
    const unlockedAchCnt = Object.keys(unlockedAch).length;

    const frames = Array.isArray(achSys.FRAME_CATALOG) ? achSys.FRAME_CATALOG : [];
    const backgrounds = Array.isArray(achSys.BACKGROUND_CATALOG) ? achSys.BACKGROUND_CATALOG : [];
    const titlesMap = achSys.TITLE_PASSIVES || {};
    const allTitles = Object.keys(titlesMap);
    const badgesMap = achSys.BADGE_PASSIVES || {};
    const allBadges = Object.keys(badgesMap).filter(k => k !== "🪐");

    const unlockedTitles = new Set(["Astral Traveler"]);
    const unlockedBadges = new Set(["🏆"]);
    (achSys.ACHIEVEMENTS || []).forEach(a => {
      if (unlockedAch[a.id] && a.reward) {
        if (a.reward.title) unlockedTitles.add(a.reward.title);
        if (a.reward.badge) unlockedBadges.add(a.reward.badge);
      }
    });

    const riddlesSolved = sd.orinRiddlesSolved ? Object.keys(sd.orinRiddlesSolved).filter(k => sd.orinRiddlesSolved[k]).length : 0;

    pageEl.className = "cx-page flip-in";
    pageEl.innerHTML = `
      <div class="cx-chapter-kicker">PRESTIGE &amp; HONORS</div>
      <h2 class="cx-h2">Cosmetics, Frames &amp; Feats</h2>
      <div class="cx-callout" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
        <span>🏆 <b>Trophies:</b> ${unlockedAchCnt}/${totalAchs}</span>
        <span>🧩 <b>Orin's Riddles:</b> ${riddlesSolved}/17</span>
        <span>🦉 <b>Owl Best Streak:</b> ${Number(sd.owlBestStreak || 0)}×</span>
      </div>

      <div style="font-family:system-ui,sans-serif;font-size:0.60rem;font-weight:900;color:#8a5a18;margin:6px 0 4px;">🖼️ LEADERBOARD FRAMES (${frames.filter(f => !f.ach || unlockedAch[f.ach]).length}/${frames.length})</div>
      <div class="cx-grid-2" style="margin-bottom:9px;">
        ${frames.map(f => {
          const owned = !f.ach || Boolean(unlockedAch[f.ach]);
          return `
            <div class="cx-mini-card" style="position:relative;overflow:hidden;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.65);" : "opacity:0.62;"}">
              ${owned && f.img ? `<img src="${f.img}" alt="" style="width:100%;height:34px;object-fit:cover;border-radius:4px;margin-bottom:2px;" onerror="this.style.display='none'" />` : ""}
              <b>${owned ? escapeHtml(f.label) : "🔒 Locked Frame"}</b>
              <span style="font-size:0.55rem;color:#3f2610;">${owned ? escapeHtml(f.passive && f.passive.label) : "Unlock via Trophy Hall"}</span>
            </div>
          `;
        }).join("")}
      </div>

      <div style="font-family:system-ui,sans-serif;font-size:0.60rem;font-weight:900;color:#8a5a18;margin:6px 0 4px;">🏞️ PROFILE BACKGROUNDS (${backgrounds.filter(b => !b.ach || unlockedAch[b.ach]).length}/${backgrounds.length})</div>
      <div class="cx-grid-2" style="margin-bottom:9px;">
        ${backgrounds.map(b => {
          const owned = !b.ach || Boolean(unlockedAch[b.ach]);
          const bgPreview = b.img || b.fallbackImg || "";
          const bgFb = (b.img && b.fallbackImg) ? b.fallbackImg : "";
          return `
            <div class="cx-mini-card" style="position:relative;overflow:hidden;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.65);" : "opacity:0.62;"}">
              ${owned && bgPreview ? `<img src="${bgPreview}" data-fb="${bgFb}" alt="" style="width:100%;height:34px;object-fit:cover;border-radius:4px;margin-bottom:2px;" onerror="if(this.dataset.fb){var f=this.dataset.fb;this.dataset.fb='';this.src=f;}else{this.style.display='none';}" />` : ""}
              <b>${owned ? escapeHtml(b.label) : "🔒 Locked Background"}</b>
              <span style="font-size:0.55rem;color:#3f2610;">${owned ? escapeHtml(b.passive && b.passive.label) : "Unlock via Trophy Hall"}</span>
            </div>
          `;
        }).join("")}
      </div>

      <div style="font-family:system-ui,sans-serif;font-size:0.60rem;font-weight:900;color:#8a5a18;margin:6px 0 4px;">« PLAYER TITLES » (${unlockedTitles.size}/${allTitles.length})</div>
      <div class="cx-grid-2" style="margin-bottom:9px;">
        ${allTitles.map(t => {
          const owned = unlockedTitles.has(t);
          return `
            <div class="cx-mini-card" style="${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.65);" : "opacity:0.58;"}">
              <b>${owned ? `« ${escapeHtml(t)} »` : "« ??? »"}</b>
              <span style="font-size:0.55rem;color:#3f2610;">${owned ? escapeHtml(titlesMap[t].label) : "Locked Title"}</span>
            </div>
          `;
        }).join("")}
      </div>

      <div style="font-family:system-ui,sans-serif;font-size:0.60rem;font-weight:900;color:#8a5a18;margin:6px 0 4px;">🎖️ CREST BADGES (${unlockedBadges.size}/${allBadges.length})</div>
      <div class="cx-grid-3">
        ${allBadges.map(bKey => {
          const owned = unlockedBadges.has(bKey);
          const iconHtml = (achSys.renderBadgeIconHtml && owned) ? achSys.renderBadgeIconHtml(bKey, 28) : `<span style="font-size:1.1rem;">🔒</span>`;
          return `
            <div class="cx-mini-card" style="align-items:center;text-align:center;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.65);" : "opacity:0.58;"}">
              ${iconHtml}
              <span style="font-size:0.54rem;color:#3f2610;font-weight:700;">${owned ? escapeHtml(badgesMap[bKey].label) : "Locked"}</span>
            </div>
          `;
        }).join("")}
      </div>
    `;
    setFooterStatus(`Trophies: ${unlockedAchCnt}/${totalAchs} • Frames: ${frames.filter(f => !f.ach || unlockedAch[f.ach]).length}/${frames.length} • BGs: ${backgrounds.filter(b => !b.ach || unlockedAch[b.ach]).length}/${backgrounds.length}`);
  }

  function applyModalModeChrome(isGuideMode) {
    const shelfBar = document.getElementById("cx-shelf-bar");
    const tabsEl = document.getElementById("cx-tabs");
    const footerEl = document.querySelector("#modal-codex .cx-footer");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    const iconEl = document.getElementById("cx-topbar-icon");
    const titleEl = document.getElementById("cx-topbar-title");

    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (wrapEl && !isGuideMode) wrapEl.classList.remove("is-cover-page");
    if (shelfBar) shelfBar.style.display = isGuideMode ? "none" : "flex";
    if (tabsEl) tabsEl.style.display = isGuideMode ? "flex" : "none";
    if (prevBtn) prevBtn.style.visibility = isGuideMode ? "visible" : "hidden";
    if (nextBtn) nextBtn.style.visibility = isGuideMode ? "visible" : "hidden";
    if (footerEl) footerEl.style.justifyContent = isGuideMode ? "space-between" : "center";

    if (iconEl) {
      iconEl.style.display = "";
      if (isGuideMode) {
        iconEl.onerror = function () { this.style.display = "none"; };
        iconEl.src = "assets/ui/icons/ui_cloud.png";
      } else {
        iconEl.onerror = function () {
          this.onerror = function () { this.style.display = "none"; };
          this.src = "assets/ui/icons/ui_guidebook_icon.png";
        };
        iconEl.src = "assets/ui/icons/ui_encyclopedia_icon.png";
      }
    }
    if (titleEl) {
      titleEl.textContent = isGuideMode ? "THE ASTRAL CLOUD • GUIDEBOOK" : "THE AETHERGUARD ENCYCLOPEDIA";
    }
  }

  function setShelf(shelf) {
    activeShelf = shelf || "codex";
    const isGuideMode = (activeShelf === "codex");
    applyModalModeChrome(isGuideMode);
    document.querySelectorAll(".cx-shelf-btn").forEach(b => b.classList.toggle("active", b.dataset.cxShelf === activeShelf));
    if (activeShelf === "bestiary") renderBestiaryView();
    else if (activeShelf === "binder") renderBinderView();
    else if (activeShelf === "weapons") renderWeaponsView();
    else if (activeShelf === "armor") renderArmorView();
    else if (activeShelf === "relics") renderRelicsView();
    else if (activeShelf === "recipes") renderRecipesView();
    else if (activeShelf === "cosmetics") renderCosmeticsView();
    else renderCurrentPage(null);
  }

  function openGuidebook(startPage = 0) {
    const modal = ensureModal();
    currentPage = Math.max(0, Math.min(PAGES.length - 1, Number(startPage || 0)));
    setShelf("codex");
    modal.style.display = "flex";
  }

  function openEncyclopedia(startShelf = "bestiary") {
    const modal = ensureModal();
    document.querySelectorAll(".cx-shelf-btn").forEach(btn => {
      btn.onclick = () => setShelf(btn.dataset.cxShelf);
    });
    const validShelves = ["bestiary", "binder", "weapons", "armor", "relics", "recipes", "cosmetics"];
    const target = validShelves.includes(String(startShelf)) ? String(startShelf) : "bestiary";
    setShelf(target);
    modal.style.display = "flex";
  }

  function open(startPageOrShelf = 0) {
    if (typeof startPageOrShelf === "string" && startPageOrShelf !== "codex") {
      openEncyclopedia(startPageOrShelf);
    } else {
      openGuidebook(typeof startPageOrShelf === "number" ? startPageOrShelf : 0);
    }
  }

  function close() {
    const modal = document.getElementById("modal-codex");
    if (modal) modal.style.display = "none";
  }

  window.GameGuideModal = { open, openGuidebook, openEncyclopedia, close, goToPage, setShelf };
})();
