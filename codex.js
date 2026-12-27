// codex.js — Elementals v7.7.48 "The Astral Cloud & The Aetherguard Encyclopedia"
// Rulebook Guide (with Full Cover & Spoiler-Free Forge) + 8-Volume Paginated Collector's Tomes:
// Every Volume flows like a real book: Front Cover -> Dedicated Chapter Pages -> Back Cover -> Next Volume's Front Cover!
(function () {
  let currentPage = 0;
  let isFlipping = false;
  let touchStartX = null;
  let activeShelf = "codex"; // "codex" | "bestiary" | "binder" | "weapons" | "armor" | "relics" | "recipes" | "cosmetics" | "denizens"
  let volumePageIdx = 0;     // 0 = Front Cover, 1..N = Chapter Pages, N+1 = Back Cover
  let flippedRecipes = new Set();

  const SHELF_ORDER = [
    "bestiary",
    "binder",
    "weapons",
    "armor",
    "relics",
    "recipes",
    "cosmetics",
    "denizens"
  ];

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

  // ==================== CONCURRENCY-LIMITED LAZY IMAGE LOADER ====================
  const MAX_CONCURRENT_IMG_LOADS = 6;
  let _imgQueue = [];
  let _activeImgLoads = 0;
  let _imgObserver = null;
  let _loadGeneration = 0;

  function expandCandidateVariants(rawList) {
    const out = [];
    (rawList || []).forEach(u => {
      const clean = String(u || "").trim();
      if (!clean) return;
      out.push(clean);
      if (/\.png(\?.*)?$/i.test(clean)) {
        out.push(clean.replace(/\.png(\?.*)?$/i, ".PNG$1"));
        out.push(clean.replace(/\.png(\?.*)?$/i, ".jpg$1"));
        out.push(clean.replace(/\.png(\?.*)?$/i, ".jpeg$1"));
        out.push(clean.replace(/\.png(\?.*)?$/i, ".webp$1"));
      }
    });
    return Array.from(new Set(out));
  }

  function renderSmartImgHtml(candidates, opts = {}) {
    const list = expandCandidateVariants(candidates);
    const cls = opts.className ? `cx-smart-img ${opts.className}` : "cx-smart-img";
    const style = opts.style || "";
    const alt = escapeHtml(opts.alt || "");
    const trimMode = opts.trimMode || ""; // "frame" | "bg" | ""
    const fallbackGlyph = opts.fallbackGlyph || "";
    if (!list.length) {
      return fallbackGlyph
        ? `<span class="cx-img-glyph-fb" style="display:inline-flex;">${fallbackGlyph}</span>`
        : "";
    }
    const glyphHtml = fallbackGlyph
      ? `<span class="cx-img-glyph-fb" style="display:none;">${fallbackGlyph}</span>`
      : "";
    return `<img class="${cls}" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-cx-candidates="${escapeHtml(list.join("|"))}" data-cx-trim="${trimMode}" alt="${alt}" style="${style}" />${glyphHtml}`;
  }

  function resetSmartImageQueue() {
    _loadGeneration++;
    _imgQueue = [];
    _activeImgLoads = 0;
    if (_imgObserver) {
      try { _imgObserver.disconnect(); } catch (_) {}
      _imgObserver = null;
    }
  }

  function pumpSmartImageQueue(gen) {
    if (gen !== _loadGeneration) return;
    while (_activeImgLoads < MAX_CONCURRENT_IMG_LOADS && _imgQueue.length > 0) {
      const imgEl = _imgQueue.shift();
      if (!imgEl || !imgEl.isConnected || imgEl.dataset.cxLoaded === "1") continue;
      _activeImgLoads++;
      loadSingleSmartImage(imgEl, gen);
    }
  }

  function loadSingleSmartImage(imgEl, gen) {
    const list = (imgEl.dataset.cxCandidates || "").split("|").filter(Boolean);
    const trimMode = imgEl.dataset.cxTrim || "";
    let idx = 0;
    let retriedPass = false;

    const finish = (ok) => {
      if (gen === _loadGeneration) {
        _activeImgLoads = Math.max(0, _activeImgLoads - 1);
        pumpSmartImageQueue(gen);
      }
      if (!imgEl.isConnected) return;
      imgEl.dataset.cxLoaded = "1";
      if (!ok) {
        imgEl.style.display = "none";
        const nextSib = imgEl.nextElementSibling;
        if (nextSib && nextSib.classList.contains("cx-img-glyph-fb")) {
          nextSib.style.display = "inline-flex";
        }
      }
    };

    const tryCandidate = () => {
      if (gen !== _loadGeneration || !imgEl.isConnected) {
        finish(false);
        return;
      }
      if (idx >= list.length) {
        if (!retriedPass && list.length > 0) {
          retriedPass = true;
          idx = 0;
          setTimeout(tryCandidate, 420);
          return;
        }
        finish(false);
        return;
      }
      const url = list[idx++];
      const probe = new Image();
      probe.onload = () => {
        if (!imgEl.isConnected) { finish(false); return; }
        imgEl.onload = function () {
          if (trimMode === "frame" && typeof window._autoTrimFrameImg === "function") {
            window._autoTrimFrameImg(imgEl);
          } else if (trimMode === "bg" && typeof window._autoTrimBgImg === "function") {
            window._autoTrimBgImg(imgEl);
          } else if (trimMode === "weapon" && typeof window._autoStripWhiteWeaponBg === "function") {
            window._autoStripWhiteWeaponBg(imgEl);
          }
        };
        imgEl.src = url;
        imgEl.classList.add("is-ready");
        finish(true);
      };
      probe.onerror = () => {
        tryCandidate();
      };
      probe.src = url;
    };

    tryCandidate();
  }

  function hydrateSmartImages(containerEl) {
    resetSmartImageQueue();
    if (!containerEl) return;
    const gen = _loadGeneration;
    const imgs = Array.from(containerEl.querySelectorAll("img[data-cx-candidates]"));
    if (!imgs.length) return;

    // Eagerly queue the first 10 above-the-fold images immediately (avoids CSS 3D flip-in IntersectionObserver blind spots)
    const eager = imgs.slice(0, 10);
    const lazyRest = imgs.slice(10);
    eager.forEach(el => {
      el.dataset.cxQueued = "1";
      _imgQueue.push(el);
    });
    pumpSmartImageQueue(gen);

    if (lazyRest.length > 0 && "IntersectionObserver" in window) {
      _imgObserver = new IntersectionObserver((entries) => {
        if (gen !== _loadGeneration) return;
        entries.forEach(ent => {
          if (ent.isIntersecting || ent.intersectionRatio > 0) {
            const el = ent.target;
            if (_imgObserver) _imgObserver.unobserve(el);
            if (el.dataset.cxQueued !== "1") {
              el.dataset.cxQueued = "1";
              _imgQueue.push(el);
            }
          }
        });
        pumpSmartImageQueue(gen);
      }, {
        root: containerEl,
        rootMargin: "320px 0px",
        threshold: 0.01
      });
      lazyRest.forEach(el => _imgObserver.observe(el));
    } else if (lazyRest.length > 0) {
      lazyRest.forEach(el => { el.dataset.cxQueued = "1"; _imgQueue.push(el); });
      pumpSmartImageQueue(gen);
    } else {
      imgs.forEach(el => { el.dataset.cxQueued = "1"; _imgQueue.push(el); });
      pumpSmartImageQueue(gen);
    }
  }


  // ==================== CUSTOM INTERIOR PARCHMENT PAGE ARTWORK (assets/ui/volumes/vol_page_bg.*) ====================
  let _resolvedPageBgUrl = null;
  let _pageBgProbeStarted = false;

  const PAGE_BG_CANDIDATES = [
    "assets/ui/volumes/vol_page_bg.png?v=7.7.42",
    "assets/ui/volumes/vol_page_bg.jpg?v=7.7.42",
    "assets/ui/volumes/vol_page_bg.jpeg?v=7.7.42",
    "assets/ui/volumes/vol_page_bg.PNG?v=7.7.42",
    "assets/ui/volumes/vol_page_bg.JPG?v=7.7.42",
    "assets/ui/volumes/vol_page_bg.JPEG?v=7.7.42",
    "assets/ui/volumes/vol_page_bg.webp?v=7.7.42",
    "assets/ui/vol_page_bg.png?v=7.7.42",
    "assets/ui/vol_page_bg.jpg?v=7.7.42",
    "assets/ui/vol_page_bg.jpeg?v=7.7.42"
  ];

  function applyResolvedPageBgToWrap() {
    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (!wrapEl) return;
    if (_resolvedPageBgUrl) {
      wrapEl.style.setProperty("--cx-page-bg-img", `url("${_resolvedPageBgUrl}")`);
      wrapEl.classList.add("has-page-bg-art");
    }
  }

  function ensurePageBackgroundProbed() {
    if (_resolvedPageBgUrl) {
      applyResolvedPageBgToWrap();
      return;
    }
    if (_pageBgProbeStarted) return;
    _pageBgProbeStarted = true;

    let idx = 0;
    const tryNext = () => {
      if (idx >= PAGE_BG_CANDIDATES.length) {
        // Allow retry next time modal opens in case user just uploaded the image
        _pageBgProbeStarted = false;
        return;
      }
      const candidate = PAGE_BG_CANDIDATES[idx++];
      const img = new Image();
      img.onload = () => {
        _resolvedPageBgUrl = candidate;
        applyResolvedPageBgToWrap();
      };
      img.onerror = () => {
        tryNext();
      };
      img.src = candidate;
    };
    tryNext();
  }

  // ==================== 8 VOLUME COVERS METADATA (assets/ui/volumes/) ====================
  const VOLUME_META = {
    bestiary: {
      roman: "VOLUME I",
      shortRoman: "Vol. I",
      title: "THE BESTIARY",
      subtitle: "Beasts, Wardens & Sovereigns of Aetherguard",
      crest: "👹",
      slug: "vol_01_bestiary",
      grad: "linear-gradient(160deg,#4a0e14 0%,#26070a 65%,#140406 100%)",
      border: "#d97706"
    },
    binder: {
      roman: "VOLUME II",
      shortRoman: "Vol. II",
      title: "ASTRAL EVENTS",
      subtitle: "Blessings, Hazards & Wild Magic of the Deck",
      crest: "🃏",
      slug: "vol_02_events",
      grad: "linear-gradient(160deg,#122254 0%,#0a1330 65%,#060b1c 100%)",
      border: "#eab308"
    },
    weapons: {
      roman: "VOLUME III",
      shortRoman: "Vol. III",
      title: "ASTRAL ARSENAL",
      subtitle: "Sacred Arms & Forged Steel of the Four Heroes",
      crest: "⚔️",
      slug: "vol_03_weapons",
      grad: "linear-gradient(160deg,#0f3d29 0%,#072116 65%,#04120c 100%)",
      border: "#d4a64a"
    },
    armor: {
      roman: "VOLUME IV",
      shortRoman: "Vol. IV",
      title: "EQUIPMENT VAULT",
      subtitle: "Vestments, Regalia & Sacred Set Synergies",
      crest: "🛡️",
      slug: "vol_04_armor",
      grad: "linear-gradient(160deg,#4f2d0d 0%,#291606 65%,#170c03 100%)",
      border: "#fbbf24"
    },
    relics: {
      roman: "VOLUME V",
      shortRoman: "Vol. V",
      title: "CURIO VAULT",
      subtitle: "Soul-Bound Relics & Elemental Artifacts",
      crest: "🔮",
      slug: "vol_05_relics",
      grad: "linear-gradient(160deg,#301157 0%,#19082e 65%,#0e041a 100%)",
      border: "#e9d5ff"
    },
    recipes: {
      roman: "VOLUME VI",
      shortRoman: "Vol. VI",
      title: "HEARTH KITCHEN",
      subtitle: "Culinary Scrolls, Foraged Pantry & Feasts",
      crest: "🍳",
      slug: "vol_06_recipes",
      grad: "linear-gradient(160deg,#4d1532 0%,#290a1a 65%,#17050e 100%)",
      border: "#f59e0b"
    },
    cosmetics: {
      roman: "VOLUME VII",
      shortRoman: "Vol. VII",
      title: "PRESTIGE & HONORS",
      subtitle: "Trophies, Titles, Frames & Realm Tapestries",
      crest: "👑",
      slug: "vol_07_cosmetics",
      grad: "linear-gradient(160deg,#0e3b47 0%,#072026 65%,#041216 100%)",
      border: "#fde047"
    },
    denizens: {
      roman: "VOLUME VIII",
      shortRoman: "Vol. VIII",
      title: "REALM DENIZENS",
      subtitle: "Wayfarers, Merchants & Encounters of the Road",
      crest: "🤝",
      slug: "vol_08_denizens",
      grad: "linear-gradient(160deg,#2e2218 0%,#1a120d 65%,#0f0a07 100%)",
      border: "#d4a64a"
    }
  };

  const VOLUME_SLUG_ALIASES = {
    vol_01_bestiary:  ["vol_01_bestiary", "vol_01_beasts", "vol_1_bestiary", "vol_01"],
    vol_02_events:    ["vol_02_events", "vol_02_astral_events", "vol_02_binder", "vol_2_events", "vol_02"],
    vol_03_weapons:   ["vol_03_weapons", "vol_03_arsenal", "vol_03_astral_arsenal", "vol_3_weapons", "vol_03"],
    vol_04_armor:     ["vol_04_armor", "vol_04_gear", "vol_04_equipment", "vol_04_equipment_vault", "vol_4_armor", "vol_4_gear", "vol_04"],
    vol_05_relics:    ["vol_05_relics", "vol_05_curio", "vol_05_curio_vault", "vol_5_relics", "vol_05"],
    vol_06_recipes:   ["vol_06_recipes", "vol_06_kitchen", "vol_06_hearth_kitchen", "vol_6_recipes", "vol_06"],
    vol_07_cosmetics: ["vol_07_cosmetics", "vol_07_prestige", "vol_07_prestige_honors", "vol_7_cosmetics", "vol_07"],
    vol_08_denizens:  ["vol_08_denizens", "vol_08_realm_denizens", "vol_08_npcs", "vol_08_npc", "vol_8_denizens", "vol_08"]
  };

  const _resolvedVolCoverCache = {};

  function getVolumeCoverCandidates(slug, isBack = false) {
    const roots = VOLUME_SLUG_ALIASES[slug] || [slug];
    const exts = ["png", "jpg", "jpeg", "PNG", "JPG", "JPEG", "webp"];
    const dirs = ["assets/ui/volumes", "assets/volumes", "assets/ui"];
    const out = [];
    dirs.forEach(d => {
      roots.forEach(r => {
        const names = isBack ? [`${r}_back`, `${r}-back`, `${r}back`] : [r];
        names.forEach(n => {
          exts.forEach(ext => out.push(`${d}/${n}.${ext}?v=7.7.45`));
        });
      });
    });
    return Array.from(new Set(out));
  }

  function probeVolumeCoverArt(cacheKey, candidates, imgEl, stageEl, fbEl) {
    if (!imgEl || !stageEl) return;
    if (_resolvedVolCoverCache[cacheKey]) {
      imgEl.src = _resolvedVolCoverCache[cacheKey];
      stageEl.style.opacity = "1";
      if (fbEl) fbEl.style.display = "none";
      return;
    }
    let idx = 0;
    let settled = false;
    const BATCH = 6;

    const runBatch = () => {
      if (settled || !imgEl.isConnected) return;
      if (idx >= candidates.length) return;
      const slice = candidates.slice(idx, idx + BATCH);
      idx += slice.length;
      let pending = slice.length;
      slice.forEach(url => {
        const p = new Image();
        p.onload = () => {
          if (settled || !imgEl.isConnected) return;
          settled = true;
          _resolvedVolCoverCache[cacheKey] = url;
          imgEl.src = url;
          stageEl.style.opacity = "1";
          if (fbEl) fbEl.style.display = "none";
        };
        p.onerror = () => {
          pending--;
          if (!settled && pending <= 0) runBatch();
        };
        p.src = url;
      });
    };
    runBatch();
  }

  function getAdjacentVolumeKey(shelfKey, delta) {
    const idx = SHELF_ORDER.indexOf(shelfKey);
    if (idx === -1) return "bestiary";
    const nextIdx = (idx + delta + SHELF_ORDER.length) % SHELF_ORDER.length;
    return SHELF_ORDER[nextIdx];
  }

  function scrollActiveShelfBtnIntoView() {
    const activeBtn = document.querySelector(`.cx-shelf-btn[data-cx-shelf="${activeShelf}"]`);
    if (activeBtn && typeof activeBtn.scrollIntoView === "function") {
      try { activeBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); } catch (_) {}
    }
  }

  // Book-style ornate chapter header + quick-jump chapter ribbon inside multi-page Volumes!
  function renderBookChapterHeaderHtml({ shelfKey, chapterIndex, chapters, kicker, title, subtitle = "", countBadge = "" }) {
    const meta = VOLUME_META[shelfKey] || VOLUME_META.bestiary;
    const chapterPillsHtml = chapters.length > 1
      ? `
        <div class="cx-vol-chapter-ribbon">
          ${chapters.map((ch, idx) => `
            <button type="button" class="cx-vol-ch-pill ${idx === chapterIndex ? "active" : ""}" data-cx-vpage="${idx + 1}">
              ${escapeHtml(ch.tabLabel)}
            </button>
          `).join("")}
        </div>
      `
      : "";

    return `
      <div class="cx-book-ch-head">
        <div class="cx-book-ch-top">
          <span class="cx-chapter-kicker" style="margin:0;">${escapeHtml(meta.roman)} • ${escapeHtml(kicker)}</span>
          <div style="display:flex;align-items:center;gap:5px;">
            ${countBadge ? `<span class="cx-book-count-pill">${escapeHtml(countBadge)}</span>` : ""}
            <button type="button" class="cx-back-cover-btn" data-cx-vpage="0" title="Return to Volume Cover">◀ COVER</button>
          </div>
        </div>
        <h2 class="cx-book-ch-title">${title}</h2>
        <div class="cx-book-flourish"><span>✦</span></div>
        ${subtitle ? `<p class="cx-book-ch-sub">${subtitle}</p>` : ""}
        ${chapterPillsHtml}
      </div>
    `;
  }

  // ==================== GUIDEBOOK PAGES (THE ASTRAL CLOUD) ====================
  const GUIDE_TAB_RANGES = [
    [1,  "TOC",    2.78, 11.46],
    [2,  "Board",  11.46, 19.18],
    [3,  "Party",  19.18, 26.91],
    [4,  "Combat", 26.91, 34.64],
    [5,  "Elem",   34.64, 42.45],
    [6,  "Combos", 42.45, 50.17],
    [7,  "Limit",  50.17, 57.81],
    [8,  "Status", 57.81, 65.62],
    [9,  "World",  65.62, 73.26],
    [10, "Forge",  73.26, 80.90],
    [11, "Rift",   80.90, 88.63],
    [12, "Icons",  88.63, 97.05]
  ];

  const GUIDE_COVER_FALLBACKS = [
    "assets/ui/guidebook_cover.jpg?v=7.7.41",
    "assets/ui/guidebook_cover.jpeg?v=7.7.41",
    "assets/ui/guidebook_cover.PNG?v=7.7.41",
    "assets/ui/guidebook_cover.JPG?v=7.7.41",
    "assets/ui/guidebook_cover.JPEG?v=7.7.41",
    "assets/ui/guidebook_cover.webp?v=7.7.41",
    "assets/ui/icons/guidebook_cover.png?v=7.7.41",
    "assets/ui/icons/guidebook_cover.jpg?v=7.7.41",
    "assets/ui/icons/guidebook_cover.jpeg?v=7.7.41"
  ].join("|");

  const PAGES = [
    // 0: Cover
    {
      tab: "Cover",
      html: () => `
        <div class="cx-cover-art-stage" id="cx-cover-art-stage">
          <div class="cx-cover-art-box">
            <img
              class="cx-cover-art-img"
              src="assets/ui/guidebook_cover.png?v=7.7.41"
              alt="The Astral Cloud — Adventurer's Field Guidebook"
              data-fallbacks="${GUIDE_COVER_FALLBACKS}"
              onload="var w=document.querySelector('#modal-codex .cx-book-wrap');if(w)w.classList.add('has-cover-art');"
              onerror="var l=(this.dataset.fallbacks||'').split('|').filter(Boolean);if(l.length){this.dataset.fallbacks=l.slice(1).join('|');this.src=l[0];}else{var st=document.getElementById('cx-cover-art-stage');if(st)st.style.display='none';var fb=document.getElementById('cx-cover-fallback');if(fb)fb.style.display='flex';var w=document.querySelector('#modal-codex .cx-book-wrap');if(w)w.classList.remove('has-cover-art');}"
            />
            <button type="button" class="cx-cover-body-hit" data-cx-go="1" title="Tap Cover to Open Guidebook" aria-label="Open Guidebook">
              <span class="cx-cover-tap-pill">TAP TO OPEN ▶</span>
            </button>
            ${GUIDE_TAB_RANGES.map(([pIdx, lbl, y0, y1]) => `<button type="button" class="cx-cover-tab-hit" data-cx-go="${pIdx}" title="${lbl}" aria-label="Open ${lbl}" style="top:${y0}%;height:${(y1 - y0).toFixed(2)}%;"></button>`).join("")}
          </div>
        </div>
        <div class="cx-cover" id="cx-cover-fallback" style="display:none;">
          <div class="cx-cover-crest">☁️</div>
          <div class="cx-cover-kicker">ORIN'S STAR-CHART UPLINK</div>
          <h1 class="cx-cover-title">THE<br>ASTRAL<br>CLOUD</h1>
          <div class="cx-cover-rule"></div>
          <p class="cx-cover-sub">Adventurer's Field Guidebook to the Five Realms, Elemental Matrix, Combat Synergies, Forge &amp; Icon Codex</p>
          <button type="button" class="cx-open-btn" data-cx-go="1">TAP TO OPEN ▶</button>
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
        <p class="cx-tip">💡 Swipe left/right or tap the chapter tabs along the right edge to flip pages. Tap <b>The Aetherguard Encyclopedia</b> bookshelf button on the board for your 8 Collector's Volumes!</p>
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
          <div class="cx-mini-card"><b>🎲 Rolling (1d6)</b><span>Tap the die button to roll 1d6 and step forward tile by tile (+6 base XP per tile).</span></div>
          <div class="cx-mini-card"><b>🔱 Split Paths</b><span>At fork tiles, tap a pulsing blue tile on the map (or choose A/B) to pick your route.</span></div>
          <div class="cx-mini-card"><b>⚔️ Battle / Elite</b><span>Defeat realm foes for XP, Rubies, weapons, armor, ingredients, and Mastery Relics.</span></div>
          <div class="cx-mini-card"><b>🎁 Chest / Rest</b><span>Loot treasure chests for gear &amp; Rubies, or rest at Campfires to recover HP/MP.</span></div>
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
          <li><strong>Barnaby's Emporium:</strong> 6-tab shop at Tiles 25, 50, and 75 for Weapons, Armor, Luxury Mastery Relics, Consumables, Pantry staples, and Recipes.</li>
          <li><strong>Hearth Kitchen Cooking:</strong> Cook 3-ingredient recipes into 1★–3★ dishes stored in your Bag, then eat them from your Bag whenever you want a combat buff!</li>
          <li><strong>The Mysterious Peddler:</strong> Offers 1 unowned Mastery Relic per visit—choose between the clean <em>Ruby Toll</em> or the dangerous <em>Blood Pact</em>.</li>
          <li><strong>60-Card Event Deck:</strong> Blessings, Hazards, and Wild Cards resolved with a d20 roll.</li>
        </ul>
      `
    },
    // 10: The Astral Blacksmith (Spoiler-Free + Expanded Tempering & Armory Milestone Guide)
    {
      tab: "Forge",
      html: () => `
        <div class="cx-chapter-kicker">CHAPTER IX</div>
        <h2 class="cx-h2">The Astral Blacksmith</h2>
        <p class="cx-p">After defeating a Realm Boss at Tile 100, the <strong>Astral Blacksmith</strong> awakens his anvil between boards to permanently reinforce your heroes.</p>
        <div class="cx-callout">
          <b>Slot-Bound Tempering (Persists Forever)</b><br>
          Tempers bind directly to a hero's <strong>equipment slot</strong> (Weapon, Head, Chest, Gloves, Legs, Feet, Cloak, Neck, Ring 1, and Ring 2)—never to a single item. Swapping to stronger gear or starting a New Game+ run keeps 100% of your forged ranks!
        </div>
        <table class="cx-table" style="margin-bottom:8px;">
          <thead><tr><th>Rank</th><th>Cost</th><th>Flat Bonus</th><th>Slot %</th></tr></thead>
          <tbody>
            <tr><td><strong>+1</strong> Apprentice</td><td>◆ 50</td><td>+4 Pri / +2 Sec</td><td>+3%</td></tr>
            <tr><td><strong>+2</strong> Tempered</td><td>◆ 125</td><td>+8 Pri / +4 Sec</td><td>+6%</td></tr>
            <tr><td><strong>+3</strong> Runed</td><td>◆ 250</td><td>+12 Pri / +6 Sec</td><td>+9%</td></tr>
            <tr><td><strong>+4</strong> Masterwork</td><td>◆ 450</td><td>+16 Pri / +8 Sec</td><td>+12%</td></tr>
            <tr><td><strong>+5</strong> Sovereign</td><td>◆ 750</td><td>+20 Pri / +10 Sec</td><td>+15%</td></tr>
          </tbody>
        </table>
        <div style="font-family:system-ui,sans-serif;font-size:0.60rem;font-weight:900;color:#8a5a18;margin:4px 0 3px;">🏛️ PERSISTENT ARMORY MILESTONES (468 PIECES)</div>
        <ul class="cx-ul" style="margin-bottom:4px;">
          <li><strong>25% (117 pcs):</strong> +10% Ruby Drops &amp; +100 Starting Rubies.</li>
          <li><strong>50% (234 pcs):</strong> +15% Ruby Drops; start runs with 1 Loaded 1d6 &amp; 1 Overdrive Core.</li>
          <li><strong>75% (351 pcs):</strong> +20% Ruby Drops; Battle 1 begins with +25% Limit Gauge.</li>
          <li><strong>100% (468 pcs):</strong> +30% Ruby Drops &amp; +1 Free Weapon Slot Temper on all 4 Heroes.</li>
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
              ["ui_cloud", "☁️", "The Astral Cloud", "Opens Orin's Field Guidebook & rule reference."],
              ["ui_encyclopedia_icon", "📚", "Aetherguard Encyclopedia", "Opens the 8-Volume Collector's Tomes."],
              ["ui_bag", "🎒", "Inventory / Bag", "Weapons, armor, accessories, cooked meals, items & relics."],
              ["ui_party", "🛡️", "Party / Armory", "Tap Party or any hero portrait to open Character Sheets."],
              ["ui_forge", "🔨", "Astral Forge", "Permanent slot tempering (+1 to +5 Sovereign)."],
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
          const cands = slug === "ui_mimic"
            ? [`assets/ui/icons/${slug}.png`, "assets/enemies/enemy_mimic.png", "assets/npcs/npc_18_gilded_mimic.png", "assets/ui/icons/mimic.png"]
            : (slug === "ui_encyclopedia_icon"
                ? ["assets/ui/icons/ui_encyclopedia_icon.png", "assets/ui/icons/ui_guidebook_icon.png"]
                : [`assets/ui/icons/${slug}.png`]);
          return `
            <div class="cx-hero-row" style="padding:4px 6px;gap:7px;">
              ${renderSmartImgHtml(cands, {
                alt: name,
                style: "width:28px;height:28px;border-radius:6px;object-fit:contain;background:rgba(15,23,42,0.12);border:1px solid rgba(138,90,24,0.35);flex-shrink:0;",
                fallbackGlyph: emoji
              })}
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

  // ==================== STYLES ====================
  function injectStyles() {
    if (document.getElementById("codex-styles")) return;
    const style = document.createElement("style");
    style.id = "codex-styles";
    style.textContent = `
      #modal-codex { position:fixed; inset:0; z-index:125; background:rgba(3,6,14,0.82); display:none; align-items:center; justify-content:center; padding:10px; backdrop-filter:blur(4px); }
      .cx-book-wrap { position:relative; width:100%; max-width:430px; height:min(88vh, 720px); perspective:1400px; display:flex; align-items:stretch; }
      .cx-tome { position:relative; flex:1; min-width:0; background:linear-gradient(135deg,#2a1b12 0%,#1a110b 100%); border:3px solid #b48a3e; border-radius:10px 16px 16px 10px; padding:7px 5px 7px 10px; box-shadow:0 20px 55px rgba(0,0,0,0.85), inset 6px 0 14px rgba(0,0,0,0.65); display:flex; flex-direction:column; overflow:hidden; }
      .cx-spine { position:absolute; left:0; top:0; bottom:0; width:10px; background:linear-gradient(90deg,#120b07,#4f361a,#1b1109); border-right:1px solid rgba(251,191,36,0.4); }
      .cx-shelf-bar { display:flex; gap:4px; overflow-x:auto; padding:0 2px 6px; margin:0 0 4px; -webkit-overflow-scrolling:touch; scrollbar-width:none; }
      .cx-shelf-bar::-webkit-scrollbar { display:none; }
      .cx-shelf-btn { flex-shrink:0; background:rgba(15,23,42,0.88); border:1px solid #8a5a18; color:#e7d5ad; border-radius:6px; padding:5px 8px; font-size:0.60rem; font-weight:800; cursor:pointer; white-space:nowrap; }
      .cx-shelf-btn.active { background:linear-gradient(180deg,#f59e0b,#b45309); border-color:#fef08a; color:#fff; }
      .cx-back-cover-btn { background:rgba(42,27,18,0.10); border:1px solid #8a5a18; color:#5a2e08; border-radius:999px; padding:2px 8px; font-family:system-ui,sans-serif; font-size:0.54rem; font-weight:900; letter-spacing:0.5px; cursor:pointer; flex-shrink:0; }
      .cx-back-cover-btn:active { background:#8a5a18; color:#fffbeb; }

      /* Ornate Book Chapter Headers & Chapter Jump Ribbon */
      .cx-book-ch-head { margin-bottom:9px; text-align:center; }
      .cx-book-ch-top { display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px; }
      .cx-book-count-pill { font-family:system-ui,sans-serif; font-size:0.55rem; font-weight:900; color:#5a2e08; background:rgba(180,138,62,0.22); border:1px solid rgba(138,90,24,0.45); border-radius:999px; padding:1px 7px; }
      .cx-book-ch-title { margin:2px 0 3px; font-family:'Cinzel',Georgia,'Times New Roman',serif; font-size:1.12rem; font-weight:800; color:#2b1606; letter-spacing:0.55px; line-height:1.18; }
      .cx-book-flourish { display:flex; align-items:center; justify-content:center; gap:8px; color:#9a6b21; font-size:0.66rem; margin:2px 0 5px; }
      .cx-book-flourish::before, .cx-book-flourish::after { content:""; flex:1; max-width:95px; height:1.5px; background:linear-gradient(90deg,transparent,rgba(138,90,24,0.62),transparent); }
      .cx-book-ch-sub { margin:0 0 6px; font-size:0.72rem; font-style:italic; color:#4f3314; line-height:1.34; }
      .cx-vol-chapter-ribbon { display:flex; gap:4px; overflow-x:auto; justify-content:flex-start; padding:2px 1px 4px; margin-top:4px; -webkit-overflow-scrolling:touch; scrollbar-width:none; border-bottom:1px solid rgba(138,90,24,0.28); }
      .cx-vol-chapter-ribbon::-webkit-scrollbar { display:none; }
      .cx-vol-ch-pill { flex-shrink:0; padding:3px 8px; border-radius:999px; border:1px solid rgba(138,90,24,0.55); background:rgba(255,255,255,0.42); color:#3b210a; font-family:system-ui,sans-serif; font-size:0.56rem; font-weight:800; cursor:pointer; white-space:nowrap; }
      .cx-vol-ch-pill.active { background:linear-gradient(180deg,#92400e,#5a2506); border-color:#d97706; color:#fef3c7; box-shadow:0 1px 4px rgba(0,0,0,0.22); }

      /* Smart Image & Glyph Fallback */
      .cx-smart-img { opacity:0.15; transition:opacity 0.18s ease; }
      .cx-smart-img.is-ready { opacity:1; }
      .cx-img-glyph-fb { width:32px; height:32px; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }

      /* Full-Card Event Binder Slots (Transparent Outline When Undiscovered -> Full Card PNG When Discovered) */
      .cx-binder-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:6px; }
      .cx-binder-slot { position:relative; aspect-ratio:3 / 4.15; min-height:178px; background:transparent; border:1.75px dashed rgba(122,78,20,0.58); border-radius:9px; padding:8px; text-align:center; display:flex; flex-direction:column; align-items:center; justify-content:center; overflow:hidden; box-sizing:border-box; }
      .cx-binder-slot.unowned-outline::before { content:""; position:absolute; inset:5px; border:1px solid rgba(138,90,24,0.22); border-radius:6px; pointer-events:none; }
      .cx-binder-outline-num { font-family:'Cinzel',Georgia,serif; font-size:0.72rem; font-weight:700; letter-spacing:1.1px; color:rgba(90,46,8,0.78); }
      .cx-binder-slot.owned { padding:0; border:2px solid #b48a3e; background:#140d08; box-shadow:0 4px 12px rgba(0,0,0,0.32); }
      .cx-binder-slot.owned::after { content:""; position:absolute; inset:0; background:linear-gradient(125deg,rgba(255,255,255,0.20) 0%,transparent 42%); pointer-events:none; z-index:3; }
      .cx-binder-full-art { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; z-index:1; }
      .cx-binder-caption { position:absolute; left:0; right:0; bottom:0; z-index:2; padding:18px 6px 6px; background:linear-gradient(180deg,rgba(8,5,3,0) 0%,rgba(8,5,3,0.82) 42%,rgba(8,5,3,0.95) 100%); display:flex; flex-direction:column; align-items:center; gap:1px; }
      .cx-binder-name { font-size:0.64rem; font-weight:800; color:#fef3c7; line-height:1.15; text-shadow:0 1px 3px #000; }
      .cx-binder-id { font-family:system-ui,sans-serif; font-size:0.53rem; color:#fbbf24; font-weight:800; letter-spacing:0.5px; }

      /* Fancy Readable Fantasy Honorific Title Cards (Vol. VII Ch. 3) */
      .cx-title-card { background:rgba(255,252,243,0.68); border:1.5px solid rgba(164,118,43,0.65); border-radius:8px; padding:7px 7px 6px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:4px; box-shadow:inset 0 0 10px rgba(180,138,62,0.12); min-height:58px; }
      .cx-title-card.locked { background:transparent; border:1.5px dashed rgba(138,90,24,0.42); box-shadow:none; opacity:0.65; }
      .cx-title-plaque { width:100%; box-sizing:border-box; padding:4px 6px; border-radius:6px; border:1.25px solid #d4a64a; font-family:'Cinzel',Georgia,'Times New Roman',serif; font-size:0.63rem; font-weight:700; letter-spacing:0.35px; line-height:1.22; text-shadow:0 1px 3px rgba(0,0,0,0.92); box-shadow:inset 0 1px 0 rgba(255,255,255,0.22), 0 2px 5px rgba(0,0,0,0.18); word-break:keep-all; overflow-wrap:break-word; }
      .cx-title-plaque.is-plat { background-size:200% 100% !important; animation:cxPlatShimmer 4.5s ease-in-out infinite; }
      @keyframes cxPlatShimmer { 0%,100% { background-position:0% 50%; } 50% { background-position:100% 50%; } }
      .cx-title-plaque-locked { font-family:'Cinzel',Georgia,serif; font-size:0.64rem; font-weight:700; color:#7c531d; letter-spacing:1.2px; }
      .cx-title-buff { font-family:Georgia,'Times New Roman',serif; font-size:0.57rem; font-style:italic; color:#3f2610; line-height:1.22; }

      .cx-topbar { display:flex; justify-content:space-between; align-items:center; padding:0 2px 6px; color:#f3d28e; font-size:0.66rem; font-weight:800; letter-spacing:0.7px; }
      .cx-close-btn { background:rgba(15,23,42,0.8); border:1px solid #b48a3e; color:#fef08a; border-radius:8px; padding:3px 9px; font-weight:900; cursor:pointer; }
      .cx-page-stage { position:relative; flex:1; transform-style:preserve-3d; overflow:hidden; border-radius:8px; }
      .cx-page-bg-layer { display:none; position:absolute; inset:0; background-image:var(--cx-page-bg-img); background-size:108.5% 100%; background-position:right center; background-repeat:no-repeat; pointer-events:none; z-index:0; border-radius:8px; }
      .cx-book-wrap.has-page-bg-art:not(.is-cover-page):not(.is-vol-cover) .cx-page-bg-layer { display:block; }
      .cx-page { position:absolute; inset:0; z-index:1; background:radial-gradient(circle at 20% 10%,#f8eed4 0%,#ebd9ad 62%,#dfc68e 100%); color:#2b1d0e; padding:12px 11px 14px; overflow-y:auto; transform-origin:left center; transition:transform 0.42s cubic-bezier(0.22,0.61,0.36,1), opacity 0.28s ease; box-shadow:inset 10px 0 18px rgba(92,62,22,0.14); border:1px solid rgba(120,86,38,0.35); font-family:Georgia, 'Times New Roman', serif; }
      .cx-book-wrap.has-page-bg-art:not(.is-cover-page):not(.is-vol-cover) .cx-page { background:transparent; box-shadow:none; border-color:rgba(120,86,38,0.22); padding:20px 16px 22px 16px; }
      .cx-book-wrap.has-page-bg-art:not(.is-cover-page):not(.is-vol-cover) .cx-page.flip-out-next,
      .cx-book-wrap.has-page-bg-art:not(.is-cover-page):not(.is-vol-cover) .cx-page.flip-out-prev { background-image:var(--cx-page-bg-img); background-size:108.5% 100%; background-position:right center; }
      .cx-page.flip-out-next { transform:rotateY(-85deg); opacity:0; }
      .cx-page.flip-out-prev { transform:rotateY(55deg); opacity:0; }
      .cx-page.flip-in { animation:cxPageIn 0.34s ease; }
      @keyframes cxPageIn { from { opacity:0.2; transform:scale(0.985); } to { opacity:1; transform:scale(1); } }

      /* Guidebook, Front Volume Covers & Back Volume Covers */
      .cx-cover { width:100%; height:100%; box-sizing:border-box; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; background:linear-gradient(160deg,#2e1a12 0%,#1a0f0a 65%,#120a07 100%); color:#f7e2a8; border-radius:10px; border:2.5px solid #d4a64a; padding:18px; box-shadow:inset 0 0 28px rgba(0,0,0,0.65); position:relative; }
      .cx-cover.is-back-fallback { border-radius:14px 8px 8px 14px; box-shadow:inset -12px 0 24px rgba(0,0,0,0.75), inset 0 0 28px rgba(0,0,0,0.55); }
      .cx-back-seal-ring { width:84px; height:84px; border-radius:50%; border:2px solid rgba(251,191,36,0.55); background:rgba(0,0,0,0.28); display:flex; align-items:center; justify-content:center; font-size:2rem; box-shadow:0 0 20px rgba(0,0,0,0.6), inset 0 0 14px rgba(251,191,36,0.18); margin-bottom:10px; }
      .cx-cover-art-stage { width:100%; height:100%; display:flex; align-items:center; justify-content:center; }
      .cx-cover-art-box { position:relative; aspect-ratio:3 / 4; height:100%; max-width:100%; max-height:100%; display:flex; align-items:center; justify-content:center; border-radius:10px; overflow:hidden; box-shadow:0 18px 46px rgba(0,0,0,0.88); }
      .cx-cover-art-img { width:100%; height:100%; object-fit:fill; display:block; user-select:none; -webkit-user-drag:none; transform:scale(1.015); transform-origin:center; }
      .cx-cover-body-hit { position:absolute; left:0; top:0; bottom:0; width:90.8%; background:transparent; border:none; padding:0; cursor:pointer; }
      .cx-cover-tap-pill { position:absolute; left:50%; top:63.5%; transform:translate(-50%, -50%); white-space:nowrap; background:rgba(15,10,6,0.84); border:1.5px solid rgba(254,240,138,0.82); color:#fef08a; font-family:system-ui,sans-serif; font-size:0.63rem; font-weight:900; letter-spacing:1.1px; padding:6px 16px; border-radius:999px; box-shadow:0 5px 16px rgba(0,0,0,0.85); transition:transform 0.14s ease, background 0.14s ease; }
      .cx-cover-body-hit:active .cx-cover-tap-pill { transform:translate(-50%, -50%) scale(0.95); background:rgba(180,83,9,0.92); }
      .cx-back-cover-actions { position:absolute; left:0; right:0; bottom:7%; display:flex; flex-direction:column; align-items:center; gap:7px; z-index:4; pointer-events:none; }
      .cx-back-cover-actions button { pointer-events:auto; }
      .cx-next-vol-pill { background:linear-gradient(180deg,rgba(180,83,9,0.94),rgba(120,53,15,0.96)); border:1.5px solid #fef08a; color:#fffbeb; font-family:system-ui,sans-serif; font-size:0.63rem; font-weight:900; letter-spacing:0.9px; padding:7px 16px; border-radius:999px; cursor:pointer; box-shadow:0 6px 18px rgba(0,0,0,0.85); }
      .cx-next-vol-pill:active { transform:scale(0.96); }
      .cx-reopen-vol-pill { background:rgba(15,10,6,0.80); border:1px solid rgba(254,240,138,0.55); color:#e7d5ad; font-family:system-ui,sans-serif; font-size:0.56rem; font-weight:800; letter-spacing:0.7px; padding:4px 12px; border-radius:999px; cursor:pointer; }
      .cx-cover-tab-hit { position:absolute; right:0; width:9.2%; background:transparent; border:none; padding:0; cursor:pointer; border-radius:0 5px 5px 0; }
      .cx-cover-tab-hit:active { background:rgba(254,240,138,0.24); }

      /* Full-book cover chrome (Guidebook Page 0) */
      .cx-book-wrap.is-cover-page.has-cover-art .cx-tome { background:transparent; border-color:transparent; box-shadow:none; padding:4px 0; }
      .cx-book-wrap.is-cover-page.has-cover-art .cx-spine { display:none; }
      .cx-book-wrap.is-cover-page.has-cover-art .cx-page-stage { border-radius:10px; overflow:visible; }
      .cx-book-wrap.is-cover-page.has-cover-art .cx-page { background:transparent; border:none; box-shadow:none; padding:0; overflow:hidden; display:flex; align-items:center; justify-content:center; }
      .cx-book-wrap.is-cover-page.has-cover-art #cx-tabs { display:none !important; }

      /* Volume Front & Back Cover chrome (Zero outer margin strip + no floating pills) */
      .cx-book-wrap.is-vol-cover .cx-page-stage { border-radius:9px; background:#0c0704; }
      .cx-book-wrap.is-vol-cover .cx-page { background:transparent; border:none; box-shadow:none; padding:0; overflow:hidden; display:flex; align-items:stretch; justify-content:stretch; }
      .cx-book-wrap.is-vol-cover .cx-cover-art-stage { width:100%; height:100%; }
      .cx-book-wrap.is-vol-cover .cx-cover-art-box { width:100%; height:100%; aspect-ratio:auto; border-radius:9px; }
      .cx-book-wrap.is-vol-cover .cx-cover-art-img { width:100%; height:100%; object-fit:fill; transform:scale(1.022); transform-origin:center; }
      .cx-cover-tap-pill, .cx-back-cover-actions { display:none !important; }

      .cx-cover-crest { font-size:2.4rem; color:#fbbf24; text-shadow:0 0 18px rgba(251,191,36,0.7); margin-bottom:6px; }
      .cx-cover-kicker { font-size:0.64rem; letter-spacing:2px; color:#fbbf24; font-family:system-ui,sans-serif; font-weight:900; margin-bottom:8px; }
      .cx-cover-title { font-size:1.52rem; line-height:1.15; letter-spacing:1.2px; margin:0; text-shadow:0 3px 12px rgba(0,0,0,0.9); }
      .cx-cover-rule { width:120px; height:2px; background:linear-gradient(90deg,transparent,#fbbf24,transparent); margin:12px 0; }
      .cx-cover-sub { font-size:0.78rem; color:#e7d5ad; line-height:1.4; max-width:260px; margin:0 0 18px; font-style:italic; }
      .cx-open-btn { background:linear-gradient(180deg,#f59e0b,#b45309); border:1.5px solid #fef08a; color:#fff; font-weight:900; font-family:system-ui,sans-serif; letter-spacing:0.8px; padding:9px 18px; border-radius:999px; cursor:pointer; box-shadow:0 6px 18px rgba(0,0,0,0.5); }
      .cx-chapter-kicker { font-family:system-ui,sans-serif; font-size:0.60rem; font-weight:900; letter-spacing:1.6px; color:#8a5a18; margin-bottom:2px; text-transform:uppercase; }
      .cx-h2 { margin:0 0 8px; font-size:1.12rem; color:#2b1606; border-bottom:1.5px solid rgba(138,90,24,0.45); padding-bottom:4px; }
      .cx-p { font-size:0.77rem; line-height:1.4; margin:0 0 8px; }
      .cx-ul { margin:0 0 8px; padding-left:16px; font-size:0.74rem; line-height:1.38; }
      .cx-ul li { margin-bottom:4px; }
      .cx-ul code { background:rgba(15,23,42,0.12); padding:1px 4px; border-radius:4px; font-family:system-ui,sans-serif; font-weight:800; font-size:0.69rem; color:#0f172a; }
      .cx-tip { font-size:0.70rem; font-style:italic; color:#5b3d16; background:rgba(180,138,62,0.15); border-left:3px solid #b48a3e; padding:6px 8px; border-radius:4px; margin:8px 0 0; }
      .cx-callout { font-size:0.72rem; line-height:1.36; background:rgba(120,53,15,0.1); border:1px solid rgba(120,53,15,0.35); border-radius:8px; padding:7px 9px; margin:7px 0; }
      .cx-toc-list { display:flex; flex-direction:column; gap:5px; margin-bottom:10px; }
      .cx-toc-row { display:flex; justify-content:space-between; align-items:center; width:100%; background:rgba(255,255,255,0.42); border:1px solid rgba(138,90,24,0.35); border-radius:6px; padding:7px 10px; color:#2b1606; font-family:Georgia,serif; font-size:0.78rem; font-weight:700; cursor:pointer; }
      .cx-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:6px; }
      .cx-grid-3 { display:grid; grid-template-columns:repeat(3, 1fr); gap:5px; }
      .cx-grid-1 { display:flex; flex-direction:column; gap:6px; }
      .cx-mini-card { background:rgba(255,255,255,0.48); border:1px solid rgba(138,90,24,0.35); border-radius:7px; padding:6px 7px; display:flex; flex-direction:column; gap:2px; font-size:0.68rem; line-height:1.28; }
      .cx-mini-card b { color:#5a2e08; font-family:system-ui,sans-serif; font-size:0.68rem; }

      /* Cosmetics Frame & Full-Portrait Background Showcase Boxes */
      .cx-frame-preview-box { position:relative; width:100%; height:64px; border-radius:6px; background:rgba(15,23,42,0.90); border:1px solid rgba(71,85,105,0.55); overflow:hidden; margin-bottom:3px; display:flex; align-items:center; justify-content:center; }
      .cx-frame-preview-box img { width:100%; height:100%; object-fit:fill; display:block; }
      .cx-bg-portrait-box { position:relative; width:86px; aspect-ratio:9 / 16; border-radius:7px; background:rgba(15,23,42,0.92); border:1px solid rgba(138,90,24,0.45); overflow:hidden; margin:2px auto 4px; box-shadow:0 3px 9px rgba(0,0,0,0.28); flex-shrink:0; }
      .cx-bg-portrait-box img { width:100%; height:100%; object-fit:fill; display:block; }

      .cx-hero-list { display:flex; flex-direction:column; gap:6px; }
      .cx-hero-row { display:flex; gap:8px; align-items:center; background:rgba(255,255,255,0.44); border:1px solid rgba(138,90,24,0.35); border-radius:8px; padding:6px; }
      .cx-hero-row img { width:44px; height:44px; border-radius:8px; object-fit:cover; border:1px solid #8a5a18; background:rgba(15,23,42,0.10); flex-shrink:0; }
      .cx-hero-row b { font-size:0.74rem; color:#2b1606; }
      .cx-hero-row p { margin:2px 0 0; font-size:0.65rem; line-height:1.26; }
      .cx-tag-row { display:flex; gap:4px; flex-wrap:wrap; margin:2px 0; }
      .cx-tag-row span { font-family:system-ui,sans-serif; font-size:0.58rem; font-weight:800; background:rgba(138,90,24,0.16); color:#5a2e08; padding:1px 5px; border-radius:4px; }
      .cx-table { width:100%; border-collapse:collapse; font-size:0.66rem; margin-top:4px; }
      .cx-table th { background:rgba(138,90,24,0.22); color:#2b1606; padding:4px 5px; text-align:left; font-family:system-ui,sans-serif; border:1px solid rgba(138,90,24,0.35); }
      .cx-table td { padding:4px 5px; border:1px solid rgba(138,90,24,0.28); background:rgba(255,255,255,0.32); }
      .cx-footer { display:flex; justify-content:space-between; align-items:center; padding-top:7px; gap:8px; min-height:28px; }
      .cx-nav-btn { background:rgba(15,23,42,0.85); border:1px solid #b48a3e; color:#fef08a; border-radius:8px; padding:5px 11px; font-size:0.66rem; font-weight:800; cursor:pointer; white-space:nowrap; }
      .cx-nav-btn:disabled { opacity:0.35; cursor:default; }
      .cx-page-num { color:#e7d5ad; font-size:0.64rem; font-weight:800; text-align:center; flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .cx-tabs { display:flex; flex-direction:column; gap:3px; padding:26px 0 38px; margin-left:-2px; z-index:2; }
      .cx-tab-btn { writing-mode:vertical-rl; transform:rotate(180deg); background:#3b2615; color:#f3d28e; border:1px solid #b48a3e; border-left:none; border-radius:6px 0 0 6px; padding:6px 3px; font-size:0.55rem; font-weight:800; letter-spacing:0.6px; cursor:pointer; max-height:58px; overflow:hidden; }
      .cx-tab-btn.active { background:#d4a64a; color:#1a110b; }
    `;
    document.head.appendChild(style);
  }

  // ==================== BUILD PAGINATED CHAPTERS FOR EACH OF THE 8 VOLUMES ====================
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

  function getEventCardImageCandidates(cid, cardRow = null) {
    const low = String(cid || "").toLowerCase();
    const list = [];
    if (cardRow && (cardRow.card_art || cardRow.image || cardRow.sprite_asset)) {
      list.push(String(cardRow.card_art || cardRow.image || cardRow.sprite_asset));
    }
    if (cid === "EVT_PEDDLER") {
      list.push(
        "assets/events/evt_peddler.png",
        "assets/events/evt_peddler.jpg",
        "assets/events/evt_peddler.webp",
        "assets/npc/npc_wandering_peddler.png",
        "assets/npcs/npc_wandering_peddler.png",
        "assets/npcs/npc_10_rift_walker.png",
        "assets/events/wild_04.png"
      );
    } else {
      list.push(
        `assets/events/${low}.png`,
        `assets/events/${low}.jpg`,
        `assets/events/${low}.jpeg`,
        `assets/events/${low}.webp`,
        `assets/events/cards/${low}.png`
      );
    }
    return list;
  }

  const EVENT_NPC_KEYWORDS = /\b(peddler|merchant|trader|vendor|bard|minstrel|hermit|monk|priest|priestess|cleric|oracle|seer|witch|wizard|mage|scholar|archivist|scribe|alchemist|apothecary|blacksmith|smith|forger|knight|paladin|sentinel|wanderer|traveler|wayfarer|pilgrim|stranger|gambler|trickster|jester|thief|rogue|bandit|hunter|ranger|scout|spirit|ghost|phantom|wraith|fairy|fae|nymph|dryad|druid|elder|sage|cartographer|collector|curator|chef|cook|innkeeper|ferryman|warden|guardian|child|girl|boy|old man|crone|beggar|king|queen|prince|angel|seraph|demon|imp|goblin|dwarf|elf|astrologer)\b/i;

  const FALLBACK_WAYFARER_EVENT_CARDS = [
    { card_id: "BLESS_02", card_name: "Wandering Herbalist", category: "Blessing" },
    { card_id: "BLESS_04", card_name: "Starlight Pilgrim", category: "Blessing" },
    { card_id: "BLESS_06", card_name: "Grove Druid's Blessing", category: "Blessing" },
    { card_id: "BLESS_08", card_name: "Apprentice Forgesmith", category: "Blessing" },
    { card_id: "BLESS_11", card_name: "Traveling Bard's Ballad", category: "Blessing" },
    { card_id: "BLESS_14", card_name: "Generous Caravan Trader", category: "Blessing" },
    { card_id: "BLESS_17", card_name: "Astral Seer's Counsel", category: "Blessing" },
    { card_id: "HAZ_03",   card_name: "Tollbridge Mercenary", category: "Hazard" },
    { card_id: "HAZ_07",   card_name: "Cursed Hermit's Warning", category: "Hazard" },
    { card_id: "HAZ_12",   card_name: "Cutpurse of the Crossroads", category: "Hazard" },
    { card_id: "HAZ_16",   card_name: "Phantom Ferryman", category: "Hazard" },
    { card_id: "HAZ_19",   card_name: "Rift-Touched Zealot", category: "Hazard" },
    { card_id: "WILD_01",  card_name: "The Blind Astrologer", category: "Wild Magic" },
    { card_id: "WILD_03",  card_name: "Masked Dice Gambler", category: "Wild Magic" },
    { card_id: "WILD_06",  card_name: "Wandering Alchemist", category: "Wild Magic" },
    { card_id: "WILD_09",  card_name: "Mirror-Cloaked Stranger", category: "Wild Magic" },
    { card_id: "WILD_12",  card_name: "Clockwork Tinker", category: "Wild Magic" },
    { card_id: "WILD_15",  card_name: "Whispering Void Oracle", category: "Wild Magic" },
    { card_id: "WILD_18",  card_name: "Fae Trickster of the Glade", category: "Wild Magic" },
    { card_id: "WILD_20",  card_name: "The Forgotten Chronicler", category: "Wild Magic" }
  ];

  function getLiveEventRows() {
    const tEvents = getTables().events;
    if (Array.isArray(tEvents) && tEvents.length > 0) return tEvents;
    const es = window.EventSystem || window.EventsEngine || {};
    if (typeof es.getAllCards === "function") {
      const c = es.getAllCards();
      if (Array.isArray(c) && c.length > 0) return c;
    }
    if (typeof es.getDeck === "function") {
      const c = es.getDeck();
      if (Array.isArray(c) && c.length > 0) return c;
    }
    for (const k of ["CARDS", "EVENT_CARDS", "DECK", "cards", "deck"]) {
      if (Array.isArray(es[k]) && es[k].length > 0) return es[k];
    }
    return [];
  }

  function extractEventDeckNpcs(sd) {
    const discovered = (sd.eventsDiscovered && typeof sd.eventsDiscovered === "object") ? sd.eventsDiscovered : {};
    const rawEvents = getLiveEventRows();
    const results = [];
    const seenIds = new Set(["EVT_PEDDLER"]);

    rawEvents.forEach(row => {
      const cid = String(row.card_id || row.event_id || row.id || "").trim().toUpperCase();
      if (!cid || seenIds.has(cid)) return;
      const explicitNpc = String(row.npc_name || row.speaker || row.character || "").trim();
      const title = String(row.card_name || row.event_name || row.name || row.title || "").trim();
      const allValuesText = Object.values(row || {}).map(v => String(v || "")).join(" ");
      const body = String(
        row.flavor_text || row.description || row.event_text || row.narrative ||
        row.story_text || row.card_text || row.prompt || row.summary || row.effect_desc || ""
      ).trim();
      const combined = `${explicitNpc} ${title} ${body} ${allValuesText}`;
      const isNpcCard = Boolean(explicitNpc) || EVENT_NPC_KEYWORDS.test(combined);
      if (!isNpcCard) return;

      seenIds.add(cid);
      const isMet = Boolean(discovered[cid]);
      const cat = String(row.category || row.card_type || (cid.startsWith("BLESS") ? "Blessing" : (cid.startsWith("HAZ") ? "Hazard" : "Wild Magic"))).trim();
      const npcDisplayName = explicitNpc || title || cid;
      const slug = typeof window.slugifyAssetName === "function" ? window.slugifyAssetName(npcDisplayName) : "";
      const npcImgs = [];
      if (row.npc_portrait || row.npc_asset || row.portrait_asset) {
        npcImgs.push(String(row.npc_portrait || row.npc_asset || row.portrait_asset));
      }
      if (slug) {
        npcImgs.push(`assets/npc/${slug}.png`, `assets/npc/npc_${slug}.png`, `assets/npcs/${slug}.png`, `assets/npcs/npc_${slug}.png`);
      }
      npcImgs.push(...getEventCardImageCandidates(cid, row));

      const loreText = body
        ? (body.length > 145 ? `${body.slice(0, 142).trim()}...` : body)
        : `Encountered via Astral Event Card ${cid} (${cat}).`;

      results.push({
        cid,
        name: npcDisplayName,
        role: `${cat} (${cid})`,
        desc: loreText,
        isMet,
        cands: npcImgs
      });
    });

    if (results.length === 0) {
      const byId = {};
      rawEvents.forEach(r => {
        const k = String(r.card_id || r.event_id || r.id || "").trim().toUpperCase();
        if (k) byId[k] = r;
      });
      FALLBACK_WAYFARER_EVENT_CARDS.forEach(fb => {
        const cid = fb.card_id;
        const live = byId[cid] || null;
        const isMet = Boolean(discovered[cid]);
        const name = (live && (live.npc_name || live.card_name || live.title || live.name)) || fb.card_name;
        const cat = (live && (live.category || live.card_type)) || fb.category;
        results.push({
          cid,
          name,
          role: `${cat} (${cid})`,
          desc: `Encountered on the board via Event Card ${cid}.`,
          isMet,
          cands: getEventCardImageCandidates(cid, live)
        });
      });
    }

    return results;
  }

  // 1. VOL I CHAPTERS (3 Pages: Sovereigns | Realm Wardens | Realm Beasts & Mimic)
  function buildBestiaryChapters(sd) {
    const seen = (sd.enemiesEncountered && typeof sd.enemiesEncountered === "object") ? sd.enemiesEncountered : {};
    const bossesDef = (sd.bossesDefeated && typeof sd.bossesDefeated === "object") ? sd.bossesDefeated : {};
    const orUnlocks = (sd.otherRealmUnlocks && typeof sd.otherRealmUnlocks === "object") ? sd.otherRealmUnlocks : {};
    const orDefeated = (sd.otherRealmDefeated && typeof sd.otherRealmDefeated === "object") ? sd.otherRealmDefeated : {};
    const loreMap = (window.ENEMY_BESTIARY_LORE && typeof window.ENEMY_BESTIARY_LORE === "object") ? window.ENEMY_BESTIARY_LORE : {};

    const enemies = (getTables().enemies || []).slice();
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
      const cands = [
        `assets/enemies/${sprLower}.png`,
        rawLower ? `assets/enemies/${rawLower}.png` : "",
        e.sprite_filename ? `assets/enemies/${String(e.sprite_filename).trim()}` : ""
      ].filter(Boolean);
      const cardObj = { cKey, dispName, dispElem, bNum, isBoss, isSeen, lore, cands };
      if (isBoss) boardBossCards.push(cardObj);
      else regularMobCards.push(cardObj);
    });

    const mimicSeen = Boolean(seen.MIMIC_CHEST || (sd.achievements && sd.achievements.stats && Number(sd.achievements.stats.mimicsSlain || 0) > 0));
    regularMobCards.push({
      cKey: "MIMIC_CHEST",
      dispName: "The Gilded Mimic",
      dispElem: "Dark / Void",
      bNum: "1–5",
      isBoss: false,
      isSeen: mimicSeen,
      lore: mimicSeen ? (loreMap.MIMIC_CHEST || "Gold on the trim, ruby eyes beneath the lid. Known quote: 'FOOD!'") : "Lurks disguised among Astral Event chests.",
      cands: ["assets/npc/enemy_mimic.png", "assets/enemies/enemy_mimic.png", "assets/npcs/npc_18_gilded_mimic.png", "assets/enemies/npc_18_gilded_mimic.png"]
    });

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
        cands: ["assets/npc/npc_orin.png", "assets/npcs/npc_orin.png", "assets/npcs/orin.png", "assets/npcs/portrait_orin.png", "assets/other_realm/orin.png", "assets/ui/orin_portrait.png", "assets/ui/icons/ui_cloud.png"],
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
          cands: [sb.sprite, sb.bossIcon].filter(Boolean),
          lore: seenSb ? (sbLoreMap[sb.id] || sb.unlockSummary) : "Unseal this Sovereign's island in The Other Realm to reveal."
        };
      })
    ];

    const renderMobCard = (m) => `
      <div class="cx-mini-card" style="align-items:center;text-align:center;${m.isSeen ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.72;"}">
        ${renderSmartImgHtml(m.cands, {
          alt: m.isSeen ? m.dispName : "???",
          style: `width:48px;height:48px;object-fit:contain;${m.isSeen ? "" : "filter:brightness(0.08);"}`,
          fallbackGlyph: "👾"
        })}
        <b>${m.isSeen ? escapeHtml(m.dispName) : "???"}</b>
        <span style="font-size:0.58rem;color:#5a2e08;font-weight:800;">${m.isSeen ? `${escapeHtml(m.dispElem)} • B${m.bNum}` : `Board ${m.bNum}`}</span>
        <span style="font-size:0.56rem;line-height:1.24;color:#3f2610;font-style:italic;margin-top:2px;">${escapeHtml(m.lore)}</span>
      </div>
    `;

    const sbSeenCnt = superbossCards.filter(x => x.isSeen).length;
    const bossSeenCnt = boardBossCards.filter(x => x.isSeen).length;
    const mobSeenCnt = regularMobCards.filter(x => x.isSeen).length;

    return [
      {
        tabLabel: `I. Sovereigns (${sbSeenCnt}/5)`,
        kicker: "CHAPTER I",
        title: "The Five Realm Sovereigns",
        subtitle: "Ancient rulers sealed beyond the Astral Veil in The Other Realm.",
        countBadge: `${sbSeenCnt} / 5`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${superbossCards.map(sb => `
              <div class="cx-mini-card" style="align-items:center;text-align:center;${sb.isSeen ? "border-color:#7e22ce;background:linear-gradient(160deg,rgba(243,232,255,0.75),rgba(254,243,199,0.65));" : "opacity:0.75;"}">
                ${(!sb.isSeen && sb.id === "sb_00_orin")
                  ? `<svg viewBox="0 0 64 64" width="54" height="54" style="display:block;filter:drop-shadow(0 2px 5px rgba(0,0,0,0.35));" aria-hidden="true"><path d="M32 4 C43 7, 55 16, 57 29 C59 42, 49 55, 36 59 C24 62, 10 53, 7 40 C4 26, 13 12, 25 6 Z" fill="#130d0a"/><path d="M32 9 L45 21 L41 48 L32 56 L23 48 L19 21 Z" fill="#090605"/><circle cx="32" cy="31" r="17" fill="none" stroke="#1f1612" stroke-width="2.5" stroke-dasharray="5 3"/></svg>`
                  : renderSmartImgHtml(sb.cands, {
                      alt: sb.isSeen ? sb.name : "???",
                      style: `width:54px;height:54px;object-fit:contain;${sb.isSeen ? "" : "filter:brightness(0.08);"}`,
                      fallbackGlyph: "🌌"
                    })}
                <b style="color:#3b0764;">${sb.isSeen ? escapeHtml(sb.name) : "???"} ${sb.vanquished ? "👑" : ""}</b>
                <span style="font-size:0.57rem;color:#6b21a8;font-weight:800;">${sb.isSeen ? `${escapeHtml(sb.elem)} • ${escapeHtml(sb.realmLabel)}` : escapeHtml(sb.realmLabel)}</span>
                <span style="font-size:0.56rem;line-height:1.24;color:#3f2610;font-style:italic;margin-top:2px;">${escapeHtml(sb.lore)}</span>
              </div>
            `).join("")}
          </div>
        `
      },
      {
        tabLabel: `II. Bosses (${bossSeenCnt}/${boardBossCards.length})`,
        kicker: "CHAPTER II",
        title: "Realm Board Wardens",
        subtitle: "Colossal guardians standing watch at Tile 100 of each Elemental Board.",
        countBadge: `${bossSeenCnt} / ${boardBossCards.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${boardBossCards.map(renderMobCard).join("")}
          </div>
        `
      },
      {
        tabLabel: `III. Beasts (${mobSeenCnt}/${regularMobCards.length})`,
        kicker: "CHAPTER III",
        title: "Realm Beasts &amp; The Mimic",
        subtitle: "Denizens of the wild trails, caverns, calderas, skylands, and citadel.",
        countBadge: `${mobSeenCnt} / ${regularMobCards.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${regularMobCards.map(renderMobCard).join("")}
          </div>
        `
      }
    ];
  }

  // 2. VOL II CHAPTERS (3 Pages: Blessings | Hazards | Wild Magic & Rift)
  function buildBinderChapters(sd) {
    const discovered = (sd.eventsDiscovered && typeof sd.eventsDiscovered === "object") ? sd.eventsDiscovered : {};
    const rawEvents = getLiveEventRows();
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

    const blessCards = [];
    const hazCards = [];
    const wildCards = [];

    cards.forEach(c => {
      const cid = String(c.card_id || "").toUpperCase();
      const cat = String(c.category || "").toLowerCase();
      if (cid.startsWith("BLESS") || cat.includes("bless")) blessCards.push(c);
      else if (cid.startsWith("HAZ") || cat.includes("haz")) hazCards.push(c);
      else wildCards.push(c);
    });

    const renderCardGrid = (subset) => `
      <div class="cx-binder-grid">
        ${subset.map(c => {
          const cid = String(c.card_id || "").toUpperCase();
          const owned = Boolean(discovered[cid]);
          if (!owned) {
            return `
              <div class="cx-binder-slot unowned-outline">
                <span class="cx-binder-outline-num">${escapeHtml(cid)}</span>
              </div>
            `;
          }
          const cands = getEventCardImageCandidates(cid, c);
          return `
            <div class="cx-binder-slot owned">
              ${renderSmartImgHtml(cands, {
                className: "cx-binder-full-art",
                alt: c.card_name || cid,
                fallbackGlyph: "🃏"
              })}
              <div class="cx-binder-caption">
                <div class="cx-binder-name">${escapeHtml(c.card_name || cid)}</div>
                <div class="cx-binder-id">${escapeHtml(cid)}</div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    const cntOwned = (arr) => arr.filter(c => discovered[String(c.card_id || "").toUpperCase()]).length;

    return [
      {
        tabLabel: `I. Blessings (${cntOwned(blessCards)}/${blessCards.length})`,
        kicker: "CHAPTER I",
        title: "Astral Blessings",
        subtitle: "Benevolent shrines, boons, and starlit fortunes drawn from the deck.",
        countBadge: `${cntOwned(blessCards)} / ${blessCards.length}`,
        bodyHtml: () => renderCardGrid(blessCards)
      },
      {
        tabLabel: `II. Hazards (${cntOwned(hazCards)}/${hazCards.length})`,
        kicker: "CHAPTER II",
        title: "Realm Hazards",
        subtitle: "Traps, ambushes, and elemental trials weathered by a 1d20 roll.",
        countBadge: `${cntOwned(hazCards)} / ${hazCards.length}`,
        bodyHtml: () => renderCardGrid(hazCards)
      },
      {
        tabLabel: `III. Wild Magic (${cntOwned(wildCards)}/${wildCards.length})`,
        kicker: "CHAPTER III",
        title: "Wild Magic &amp; Rift Bargains",
        subtitle: "High-stakes wagers, unstable anomalies, and the Mysterious Peddler.",
        countBadge: `${cntOwned(wildCards)} / ${wildCards.length}`,
        bodyHtml: () => renderCardGrid(wildCards)
      }
    ];
  }

  // 3. VOL III CHAPTERS (4 Pages: Mal | Gen | Beefstew | Lambchop — T00 through T13-S Only)
  function buildWeaponsChapters(sd) {
    const allWeapons = (getTables().weapons || []).filter(w => {
      const wid = String(w.item_id || w.weapon_id || "").trim().toUpperCase();
      const tStr = String(w.tier || "").trim().toUpperCase();
      const tNum = Number(w.tier_num ?? 0);
      if (wid.endsWith("_T14") || wid.includes("_T14_") || tStr === "T14" || tNum >= 14) return false;
      return true;
    });
    const heroGroups = [
      { key: "mal",      roman: "I",   tab: "I. Mal",      title: "Mal's Solar Greatswords",    sub: "Radiant blades tempered in Fire, Holy light, and solar overdrive." },
      { key: "gen",      roman: "II",  tab: "II. Gen",     title: "Gen's Frostwind Bows",       sub: "Precision longbows channeling Gale winds, tidal Water, and permafrost." },
      { key: "beefstew", roman: "III", tab: "III. Beefstew",title: "Beefstew's Thunder Hammers", sub: "Earth-shattering warhammers resonating with storm and bedrock." },
      { key: "lambchop", roman: "IV",  tab: "IV. Lambchop",title: "Lambchop's Void Scythes",    sub: "Crescent reapers woven from twilight shadow and astral singularity." }
    ];

    const matchHero = (w, hKey) => {
      const h = String(w.hero || w.hero_id || "").toLowerCase().replace(/^hero_/, "");
      const wid = String(w.item_id || w.weapon_id || "").toLowerCase();
      if (hKey === "beefstew" && (h === "bee" || h.includes("beef") || wid.includes("_beefstew_") || wid.includes("_bee_"))) return true;
      if (hKey === "lambchop" && (h === "lam" || h.includes("lamb") || wid.includes("_lambchop_") || wid.includes("_lam_"))) return true;
      return h === hKey || wid.includes(`_${hKey}_`);
    };

    const renderWeaponSet = (subset) => {
      const sorted = subset.slice().sort((a, b) => {
        const ta = Number(a.tier_num ?? 0), tb = Number(b.tier_num ?? 0);
        if (ta !== tb) return ta - tb;
        return String(a.item_id || a.weapon_id || "").localeCompare(String(b.item_id || b.weapon_id || ""));
      });
      return `
        <div class="cx-grid-2">
          ${sorted.map(w => {
            const wid = w.item_id || w.weapon_id;
            const upId = String(wid || "").toUpperCase();
            const owned = isItemUnlockedInSave(wid, sd);
            const isSecretWeapon = upId.endsWith("_T13S") || String(w.tier || "").toUpperCase() === "T13-S";
            const icons = typeof window.getWeaponSpriteCandidates === "function"
              ? window.getWeaponSpriteCandidates(wid, w)
              : [`assets/weapons/${String(wid).toLowerCase()}.png`];
            const rawTierBadge = w.tier || `T${String(w.tier_num ?? 0).padStart(2, "0")}`;
            const shownTierBadge = (!owned && isSecretWeapon) ? "Secret Tier" : rawTierBadge;
            return `
              <div class="cx-mini-card" style="align-items:center;text-align:center;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.65;"}">
                ${(!owned && isSecretWeapon)
                  ? `<span style="width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;font-size:1.3rem;opacity:0.55;">❔</span>`
                  : renderSmartImgHtml(icons, {
                      alt: owned ? (w.weapon_name || w.item_name || wid) : "???",
                      style: `width:46px;height:46px;object-fit:contain;${owned ? "" : "filter:brightness(0.08);"}`,
                      trimMode: "weapon",
                      fallbackGlyph: "⚔️"
                    })}
                <b>${owned ? escapeHtml(w.weapon_name || w.item_name || wid) : "???"}</b>
                <span style="font-size:0.57rem;color:#8a5a18;font-weight:800;">${escapeHtml(shownTierBadge)}${w.rarity ? ` • ${escapeHtml(w.rarity)}` : ""}</span>
                ${owned && w.passive_bonus ? `<span style="font-size:0.55rem;color:#3f2610;">${escapeHtml(w.passive_bonus)}</span>` : ""}
              </div>
            `;
          }).join("")}
        </div>
      `;
    };

    return heroGroups.map(hg => {
      const subset = allWeapons.filter(w => matchHero(w, hg.key));
      const ownedCnt = subset.filter(w => isItemUnlockedInSave(w.item_id || w.weapon_id, sd)).length;
      return {
        tabLabel: `${hg.tab} (${ownedCnt}/${subset.length})`,
        kicker: `CHAPTER ${hg.roman}`,
        title: hg.title,
        subtitle: hg.sub,
        countBadge: `${ownedCnt} / ${subset.length}`,
        bodyHtml: () => renderWeaponSet(subset)
      };
    });
  }

  // 4. VOL IV CHAPTERS (4 Pages: Mal | Gen | Beefstew | Lambchop Regalia)
  function buildArmorChapters(sd) {
    const allArmor = getTables().armor || [];
    const heroGroups = [
      { key: "mal",      roman: "I",   tab: "I. Mal",      title: "Mal's Vanguard Regalia",       sub: "Heavy solar plate, cloaks, and signets across Tiers 1–13." },
      { key: "gen",      roman: "II",  tab: "II. Gen",     title: "Gen's Windrunner Vestments",   sub: "Swift ranger leathers, frost-lined cloaks, and precision bands." },
      { key: "beefstew", roman: "III", tab: "III. Beefstew",title: "Beefstew's Bastion Plate",    sub: "Unbreakable bulwark armor and thunder-warded talismans." },
      { key: "lambchop", roman: "IV",  tab: "IV. Lambchop",title: "Lambchop's Voidweaver Robes",  sub: "Astral silk vestments, siphon pendants, and eclipse rings." }
    ];

    const slotFallbackEmoji = (rawSlot) => {
      const s = String(rawSlot || "").toLowerCase();
      if (s.includes("helm") || s.includes("head")) return "👑";
      if (s.includes("glove") || s.includes("hand")) return "🧤";
      if (s.includes("leg")) return "🦵";
      if (s.includes("feet") || s.includes("boot")) return "🥾";
      if (s.includes("cape") || s.includes("cloak")) return "🧥";
      if (s.includes("neck") || s.includes("pendant")) return "📿";
      if (s.includes("ring")) return "💍";
      return "🛡️";
    };

    const matchHero = (a, hKey) => {
      const h = String(a.hero || a.hero_id || "").toLowerCase().replace(/^hero_/, "");
      if (hKey === "beefstew" && h === "bee") return true;
      if (hKey === "lambchop" && h === "lam") return true;
      return h.includes(hKey);
    };

    return heroGroups.map(hg => {
      const subset = allArmor.filter(a => matchHero(a, hg.key));
      const ownedCnt = subset.filter(a => isItemUnlockedInSave(a.item_id || a.armor_id, sd)).length;
      return {
        tabLabel: `${hg.tab} (${ownedCnt}/${subset.length})`,
        kicker: `CHAPTER ${hg.roman}`,
        title: hg.title,
        subtitle: hg.sub,
        countBadge: `${ownedCnt} / ${subset.length}`,
        bodyHtml: () => `
          <div class="cx-grid-3">
            ${subset.map(a => {
              const aid = a.item_id || a.armor_id;
              const owned = isItemUnlockedInSave(aid, sd);
              const icons = typeof window.getEquipmentIconCandidates === "function" ? window.getEquipmentIconCandidates(a) : [];
              return `
                <div class="cx-mini-card" style="align-items:center;text-align:center;padding:5px 4px;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.6;"}">
                  ${renderSmartImgHtml(icons, {
                    alt: owned ? (a.item_name || a.armor_name || aid) : "",
                    style: `width:36px;height:36px;object-fit:contain;${owned ? "" : "filter:brightness(0.08);"}`,
                    fallbackGlyph: slotFallbackEmoji(a.slot)
                  })}
                  <b style="font-size:0.60rem;line-height:1.15;">${owned ? escapeHtml(a.item_name || a.armor_name || aid) : "???"}</b>
                  <span style="font-size:0.53rem;color:#8a5a18;font-weight:800;">T${escapeHtml(a.tier_num || a.tier || 1)} ${escapeHtml(a.slot || "")}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      };
    });
  }

  // 5. VOL V CHAPTERS (2 Pages: Prime Elemental Effigies | Mastery & Mythic Relics)
  function buildRelicsChapters(sd) {
    const relics = getTables().relics || [];
    const ownedCount = relics.filter(r => isItemUnlockedInSave(r.relic_id || r.item_id, sd)).length;
    const sbMats = (sd.superbossMaterials && typeof sd.superbossMaterials === "object") ? sd.superbossMaterials : {};
    const effigies = [
      {
        id: "mat_sb_extra_large_match",
        name: "Extra-Large Match",
        boss: "Ignis-Prime",
        elem: "Fire",
        lore: "An impossibly hot sulfur-tipped brand plucked from the Solar Seraph's brazier—never burns down.",
        emoji: "🔥",
        icons: [
          "assets/materials/mat_sb_extra_large_match.png",
          "assets/consumables/mat_sb_extra_large_match.png",
          "assets/ui/icons/mat_sb_extra_large_match.png",
          "assets/items/mat_sb_extra_large_match.png",
          "assets/relics/mat_sb_extra_large_match.png",
          "assets/ui/icons/elem_fire.png"
        ]
      },
      {
        id: "mat_sb_shiny_rock",
        name: "Shiny Rock",
        boss: "Avaros",
        elem: "Earth",
        lore: "A suspiciously heavy nugget of compressed sovereign ore Prized above entire kingdoms by the Gilded Wyrm.",
        emoji: "🌍",
        icons: [
          "assets/materials/mat_sb_shiny_rock.png",
          "assets/consumables/mat_sb_shiny_rock.png",
          "assets/ui/icons/mat_sb_shiny_rock.png",
          "assets/items/mat_sb_shiny_rock.png",
          "assets/relics/mat_sb_shiny_rock.png",
          "assets/ui/icons/elem_earth.png"
        ]
      },
      {
        id: "mat_sb_fake_ice_cubes",
        name: "Fake Ice Cubes",
        boss: "Chronos-Null",
        elem: "Ice",
        lore: "Crystalline cubes of stalled time that clink in the glass yet refuse to melt across millennia.",
        emoji: "❄️",
        icons: [
          "assets/materials/mat_sb_fake_ice_cubes.png",
          "assets/consumables/mat_sb_fake_ice_cubes.png",
          "assets/ui/icons/mat_sb_fake_ice_cubes.png",
          "assets/items/mat_sb_fake_ice_cubes.png",
          "assets/relics/mat_sb_fake_ice_cubes.png",
          "assets/ui/icons/elem_ice.png"
        ]
      },
      {
        id: "mat_sb_sleeping_mask",
        name: "Sleeping Mask",
        boss: "Primordial Zero",
        elem: "Dark",
        lore: "Velvet-black eye-shade woven from the Tenth Eclipse—hummed softly when held near an awakened anvil.",
        emoji: "🌑",
        icons: [
          "assets/materials/mat_sb_sleeping_mask.png",
          "assets/consumables/mat_sb_sleeping_mask.png",
          "assets/ui/icons/mat_sb_sleeping_mask.png",
          "assets/items/mat_sb_sleeping_mask.png",
          "assets/relics/mat_sb_sleeping_mask.png",
          "assets/ui/icons/elem_dark.png"
        ]
      }
    ];

    const effigiesFound = effigies.filter(ef => Number(sbMats[ef.id] || 0) > 0).length;

    return [
      {
        tabLabel: `I. Effigies (${effigiesFound}/4)`,
        kicker: "CHAPTER I",
        title: "Prime Elemental Effigies",
        subtitle: "Peculiar sovereign curios dropped only by the rulers of The Other Realm.",
        countBadge: `${effigiesFound} / 4`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${effigies.map(ef => {
              const q = Number(sbMats[ef.id] || 0);
              return `
                <div class="cx-mini-card" style="align-items:center;text-align:center;padding:9px 8px;${q > 0 ? "border-color:#0284c7;background:rgba(224,242,254,0.68);" : "opacity:0.68;"}">
                  ${renderSmartImgHtml(ef.icons, {
                    alt: q > 0 ? ef.name : "???",
                    style: `width:46px;height:46px;object-fit:contain;${q > 0 ? "" : "filter:brightness(0.08);"}`,
                    fallbackGlyph: ef.emoji
                  })}
                  <b>${q > 0 ? escapeHtml(ef.name) : "???"}</b>
                  <span style="font-size:0.57rem;color:#0369a1;font-weight:800;">${escapeHtml(ef.boss)} • Held: ${q}</span>
                  <span style="font-size:0.56rem;line-height:1.24;color:#3f2610;font-style:italic;margin-top:2px;">${q > 0 ? escapeHtml(ef.lore) : "Conquer this Sovereign in The Other Realm to claim."}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      },
      {
        tabLabel: `II. Relics (${ownedCount}/${relics.length})`,
        kicker: "CHAPTER II",
        title: "Mastery &amp; Mythic Relics",
        subtitle: "Soul-bound elemental talismans—each hero may attune up to two at once.",
        countBadge: `${ownedCount} / ${relics.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${relics.map(r => {
              const rid = r.relic_id || r.item_id;
              const owned = isItemUnlockedInSave(rid, sd);
              const icons = typeof window.getItemIconCandidates === "function"
                ? window.getItemIconCandidates(r, "relics")
                : [`assets/relics/${String(rid).toLowerCase()}.png`];
              return `
                <div class="cx-mini-card" style="align-items:center;text-align:center;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.65;"}">
                  ${renderSmartImgHtml(icons, {
                    alt: owned ? (r.relic_name || r.item_name || rid) : "???",
                    style: `width:40px;height:40px;object-fit:contain;${owned ? "" : "filter:brightness(0.08);"}`,
                    fallbackGlyph: "🔮"
                  })}
                  <b>${owned ? escapeHtml(r.relic_name || r.item_name || rid) : "???"}</b>
                  <span style="font-size:0.56rem;color:#8a5a18;font-weight:800;">${escapeHtml(r.rarity || "Relic")} • ${escapeHtml(r.element || "Astral")}</span>
                  ${owned ? `<span style="font-size:0.55rem;line-height:1.22;color:#3f2610;">${escapeHtml(r.effect_description || "")}</span>` : ""}
                </div>
              `;
            }).join("")}
          </div>
        `
      }
    ];
  }

  // 6. VOL VI CHAPTERS (2 Pages: Culinary Scrolls & Dish Cards | Foraged Pantry)
  function buildRecipesChapters(sd) {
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

    return [
      {
        tabLabel: `I. Recipes (${unlockedCnt}/${recipes.length})`,
        kicker: "CHAPTER I",
        title: "Culinary Scrolls &amp; Dish Cards",
        subtitle: `Cooked dishes go to your Bag (${cookedCnt}/${recipes.length} tasted). Tap any cooked card to flip!`,
        countBadge: `${unlockedCnt} / ${recipes.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${recipes.map(r => {
              const rid = r.recipe_id;
              const unlocked = unlockedSet.has(rid);
              const dish = cookedMap[rid] || null;
              const isFlipped = dish && flippedRecipes.has(rid);
              if (!unlocked) {
                return `
                  <div class="cx-mini-card" style="align-items:center;text-align:center;opacity:0.65;">
                    ${renderSmartImgHtml(["assets/ui/icons/icon_recipe_scroll.png"], {
                      alt: "Locked",
                      style: "width:36px;height:36px;object-fit:contain;opacity:0.5;",
                      fallbackGlyph: "📜"
                    })}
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
                    ${renderSmartImgHtml([dishImg], {
                      alt: r.name,
                      style: "width:52px;height:52px;object-fit:contain;",
                      fallbackGlyph: "🍲"
                    })}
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
        `
      },
      {
        tabLabel: `II. Pantry (${foundIngCnt}/${ingredients.length})`,
        kicker: "CHAPTER II",
        title: "Pantry &amp; Foraged Ingredients",
        subtitle: "Region-foraged wild goods and Barnaby's pantry staples currently in stock.",
        countBadge: `${foundIngCnt} / ${ingredients.length}`,
        bodyHtml: () => `
          <div class="cx-grid-3">
            ${ingredients.map(ing => {
              const qty = Number(ownedIngs[ing.ingredient_id] || 0);
              const ingLow = String(ing.ingredient_id).toLowerCase();
              return `
                <div class="cx-mini-card" style="align-items:center;text-align:center;padding:5px 4px;${qty > 0 ? "border-color:#b48a3e;background:rgba(255,255,255,0.6);" : "opacity:0.65;"}">
                  ${renderSmartImgHtml([`assets/ui/ingredients/${ingLow}.png`, `assets/ingredients/${ingLow}.png`], {
                    alt: ing.name,
                    style: "width:30px;height:30px;object-fit:contain;",
                    fallbackGlyph: "🌿"
                  })}
                  <b style="font-size:0.58rem;">${escapeHtml(ing.name)}</b>
                  <span style="font-size:0.52rem;color:${qty > 0 ? "#15803d" : "#8a5a18"};font-weight:800;">B${escapeHtml(ing.board_tier || 1)} • ×${qty}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      }
    ];
  }

  // 7. VOL VII CHAPTERS (4 Pages: Leaderboard Frames | Profile Backgrounds | Player Titles | Crest Badges)
  function buildCosmeticsChapters(sd) {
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

    const framesOwnedCnt = frames.filter(f => !f.ach || unlockedAch[f.ach]).length;
    const bgsOwnedCnt = backgrounds.filter(b => !b.ach || unlockedAch[b.ach]).length;
    const riddlesSolved = sd.orinRiddlesSolved ? Object.keys(sd.orinRiddlesSolved).filter(k => sd.orinRiddlesSolved[k]).length : 0;

    return [
      {
        tabLabel: `I. Frames (${framesOwnedCnt}/${frames.length})`,
        kicker: "CHAPTER I",
        title: "Leaderboard Frames",
        subtitle: "Ornate culinary-blessed nameplates displayed across the Trophy Hall and Leaderboard.",
        countBadge: `${framesOwnedCnt} / ${frames.length}`,
        bodyHtml: () => `
          <div class="cx-callout" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:0;">
            <span>🏆 <b>Trophies:</b> ${unlockedAchCnt}/${totalAchs}</span>
            <span>🧩 <b>Riddles:</b> ${riddlesSolved}/17</span>
            <span>🦉 <b>Bubo Streak:</b> ${Number(sd.owlBestStreak || 0)}×</span>
          </div>
          <div class="cx-grid-2">
            ${frames.map(f => {
              const owned = !f.ach || Boolean(unlockedAch[f.ach]);
              const frameCands = typeof achSys.getFrameImageCandidates === "function"
                ? achSys.getFrameImageCandidates(f)
                : (f.img ? [f.img, ...(f.id === "frost" ? ["assets/ui/frames/frame_frostglass.png"] : [])] : []);
              return `
                <div class="cx-mini-card" style="position:relative;overflow:hidden;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.65);" : "opacity:0.62;"}">
                  ${owned
                    ? `<div class="cx-frame-preview-box">${
                        frameCands.length
                          ? renderSmartImgHtml(frameCands, { alt: f.label, trimMode: "frame", fallbackGlyph: "🖼️" })
                          : `<span style="font-size:0.55rem;color:#94a3b8;font-family:system-ui,sans-serif;font-weight:800;">DEFAULT SLATE</span>`
                      }</div>`
                    : ""}
                  <b>${owned ? escapeHtml(f.label) : "🔒 Locked Frame"}</b>
                  <span style="font-size:0.55rem;color:#3f2610;">${owned ? escapeHtml(f.passive && f.passive.label) : "Unlock via Trophy Hall"}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      },
      {
        tabLabel: `II. Tapestries (${bgsOwnedCnt}/${backgrounds.length})`,
        kicker: "CHAPTER II",
        title: "Profile Backgrounds",
        subtitle: "Vertical realm tapestries granting board travel, shop, rest, and meal passives.",
        countBadge: `${bgsOwnedCnt} / ${backgrounds.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${backgrounds.map(b => {
              const owned = !b.ach || Boolean(unlockedAch[b.ach]);
              const bgCands = typeof achSys.getBackgroundImageCandidates === "function"
                ? achSys.getBackgroundImageCandidates(b)
                : [
                    b.img || "",
                    ...(Array.isArray(b.altImgs) ? b.altImgs : []),
                    b.fallbackImg || ""
                  ].filter(Boolean);
              return `
                <div class="cx-mini-card" style="align-items:center;text-align:center;position:relative;overflow:hidden;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.65);" : "opacity:0.62;"}">
                  ${owned
                    ? `<div class="cx-bg-portrait-box" style="border-color:${b.border || "#475569"};background:${b.tint || "rgba(15,23,42,0.92)"};">${
                        bgCands.length
                          ? renderSmartImgHtml(bgCands, { alt: b.label, trimMode: "bg", fallbackGlyph: "🏞️" })
                          : `<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:0.52rem;color:#94a3b8;font-family:system-ui,sans-serif;font-weight:800;padding:4px;">DEFAULT SLATE</span>`
                      }</div>`
                    : ""}
                  <b>${owned ? escapeHtml(b.label) : "🔒 Locked Background"}</b>
                  <span style="font-size:0.55rem;color:#3f2610;">${owned ? escapeHtml(b.passive && b.passive.label) : "Unlock via Trophy Hall"}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      },
      {
        tabLabel: `III. Titles (${unlockedTitles.size}/${allTitles.length})`,
        kicker: "CHAPTER III",
        title: "Player Honorific Titles",
        subtitle: "Earned epithets inscribed beneath your Callsign for combat and exploration buffs.",
        countBadge: `${unlockedTitles.size} / ${allTitles.length}`,
        bodyHtml: () => `
          <div class="cx-grid-2">
            ${allTitles.map(t => {
              const owned = unlockedTitles.has(t);
              if (!owned) {
                return `
                  <div class="cx-title-card locked">
                    <div class="cx-title-plaque-locked">✦ ??? ✦</div>
                    <span class="cx-title-buff">Locked Title</span>
                  </div>
                `;
              }
              const st = (typeof achSys.getTitleVisualStyle === "function")
                ? achSys.getTitleVisualStyle(t)
                : { bg: "linear-gradient(180deg,#3b2312,#1f1209)", border: "#d4a64a", text: "#fef3c7" };
              const plaqueCls = `cx-title-plaque${st.plat ? " is-plat" : ""}`;
              return `
                <div class="cx-title-card">
                  <div class="${plaqueCls}" style="background:${st.bg};border-color:${st.border};color:${st.text};">&laquo;&nbsp;${escapeHtml(t)}&nbsp;&raquo;</div>
                  <span class="cx-title-buff">${escapeHtml(titlesMap[t].label)}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      },
      {
        tabLabel: `IV. Badges (${unlockedBadges.size}/${allBadges.length})`,
        kicker: "CHAPTER IV",
        title: "Heraldic Crest Badges",
        subtitle: "Trophy emblems set beside your nameplate, each carrying an enduring stat blessing.",
        countBadge: `${unlockedBadges.size} / ${allBadges.length}`,
        bodyHtml: () => `
          <div class="cx-grid-3">
            ${allBadges.map(bKey => {
              const owned = unlockedBadges.has(bKey);
              const badgeFiles = achSys.BADGE_ICON_FILES || {};
              const bSrc = badgeFiles[bKey] || (String(bKey).startsWith("badge_") ? `assets/ui/trophies/${bKey}.png` : "assets/ui/trophies/trophy_default.png");
              return `
                <div class="cx-mini-card" style="align-items:center;text-align:center;${owned ? "border-color:#b48a3e;background:rgba(255,255,255,0.65);" : "opacity:0.58;"}">
                  ${owned
                    ? renderSmartImgHtml([bSrc, "assets/ui/trophies/trophy_default.png"], {
                        alt: badgesMap[bKey].label,
                        style: "width:30px;height:30px;object-fit:contain;",
                        fallbackGlyph: "🏆"
                      })
                    : `<span style="font-size:1.1rem;">🔒</span>`}
                  <span style="font-size:0.54rem;color:#3f2610;font-weight:700;">${owned ? escapeHtml(badgesMap[bKey].label) : "Locked"}</span>
                </div>
              `;
            }).join("")}
          </div>
        `
      }
    ];
  }

  // 8. VOL VIII CHAPTERS (2 Pages: Key Realm Denizens | Event Deck Wayfarers)
  function buildDenizensChapters(sd) {
    const seenEnemies = (sd.enemiesEncountered && typeof sd.enemiesEncountered === "object") ? sd.enemiesEncountered : {};
    const achStats = (sd.achievements && sd.achievements.stats) || {};
    const discoveredEvents = (sd.eventsDiscovered && typeof sd.eventsDiscovered === "object") ? sd.eventsDiscovered : {};

    const mimicMet = Boolean(seenEnemies.MIMIC_CHEST || Number(achStats.mimicsSlain || 0) > 0);
    const peddlerMet = Boolean(discoveredEvents.EVT_PEDDLER || discoveredEvents.WILD_04 || Number(achStats.peddlerDeals || 0) > 0);

    // Pull live modal DOM avatar srcs first if available so Denizen portraits match active in-game NPC portraits!
    const liveBarnabySrc = (document.getElementById("shop-barnaby-avatar") && document.getElementById("shop-barnaby-avatar").getAttribute("src")) || "";
    const liveSmithSrc = (document.getElementById("blacksmith-avatar") && document.getElementById("blacksmith-avatar").getAttribute("src")) || "";
    const cleanLive = (s) => (s && !s.startsWith("data:") && !s.includes("/events/") && !s.includes("ui_forge")) ? s : "";

    const coreDenizens = [
      {
        name: "Archivist Orin",
        role: "Keeper of the First Haven",
        isMet: true,
        cands: [
          "assets/npc/npc_orin.png",
          "assets/npc/orin.png",
          "assets/npcs/npc_orin.png",
          "assets/npcs/orin.png",
          "assets/npcs/archivist_orin.png",
          "assets/other_realm/orin.png",
          "assets/ui/orin_portrait.png"
        ],
        glyph: "🧙‍♂️",
        desc: "Chronicler of the Astral Cloud who pulled your party across the stars, sewed tether-charms into your coats, and tends his study in The Other Realm."
      },
      {
        name: "Bubo Montgomery",
        role: "Orin's Star-Owl • Silent Arbiter",
        isMet: true,
        cands: [
          "assets/npc/orin_owl.png",
          "assets/npc/npc_orin_owl.png",
          "assets/npc/npc_owl.png",
          "assets/npc/bubo_montgomery.png",
          "assets/npc/npc_bubo.png",
          "assets/npc/npc_star_owl.png",
          "assets/npc/owl.png",
          "assets/npcs/orin_owl.png",
          "assets/npcs/npc_orin_owl.png",
          "assets/npcs/npc_owl.png",
          "assets/npcs/owl.png",
          "assets/other_realm/orin_owl.png"
        ],
        glyph: "🦉",
        desc: "Has watched empires fall through Orin's brass telescope without blinking once—and runs a ruthless 2d6 parlor wager from his perch."
      },
      {
        name: "Barnaby",
        role: "Wandering Peddler",
        isMet: true,
        cands: [
          "assets/npc/npc_barnaby.png",
          "assets/npc/barnaby.png",
          "assets/npcs/npc_barnaby.png",
          "assets/npcs/npc_01_wandering_peddler.png",
          "assets/npcs/barnaby.png",
          "assets/ui/npc_01_wandering_peddler.png",
          cleanLive(liveBarnabySrc)
        ].filter(Boolean),
        glyph: "🛒",
        desc: "Jovial proprietor of the 6-tab Astral Emporium at Tiles 25, 50, and 75 across all five realms—even when volcanic ash ruins his velvet coat."
      },
      {
        name: "The Astral Blacksmith",
        role: "Titan of the Anvil",
        isMet: true,
        cands: [
          "assets/npc/astral_blacksmith.png",
          "assets/npc/npc_astral_blacksmith.png",
          "assets/npc/npc_blacksmith.png",
          "assets/npc/the_astral_blacksmith.png",
          "assets/npc/blacksmith.png",
          "assets/npc/npc_02_spectral_blacksmith.png",
          "assets/npc/spectral_blacksmith.png",
          "assets/npcs/astral_blacksmith.png",
          "assets/npcs/npc_astral_blacksmith.png",
          "assets/npcs/npc_blacksmith.png",
          "assets/npcs/npc_02_spectral_blacksmith.png",
          "assets/npcs/blacksmith.png",
          "assets/ui/npc_02_spectral_blacksmith.png",
          cleanLive(liveSmithSrc)
        ].filter(Boolean),
        glyph: "🔨",
        desc: "Towering spectral smith whose anvil wakes after each Realm Boss falls, permanently tempering your 10 equipment slots across all future runs."
      },
      {
        name: "The Mysterious Peddler",
        role: "Rift Smuggler",
        isMet: peddlerMet,
        cands: [
          "assets/npc/npc_wandering_peddler.png",
          "assets/npc/npc_peddler.png",
          "assets/npc/npc_mysterious_peddler.png",
          "assets/npcs/npc_wandering_peddler.png",
          "assets/npcs/npc_10_rift_walker.png",
          "assets/npcs/mysterious_peddler.png",
          "assets/events/evt_peddler.png"
        ],
        glyph: "🧳",
        desc: peddlerMet
          ? "Slips through cracks in the Astral Veil to offer unowned Mastery Relics—demanding either glittering Rubies or a harrowing Blood Pact."
          : "Rumored hooded smuggler who steps out from cracks between the boards during Astral Events."
      },
      {
        name: "The Gilded Mimic",
        role: "Voracious Chest Trickster",
        isMet: mimicMet,
        cands: [
          "assets/npc/enemy_mimic.png",
          "assets/enemies/enemy_mimic.png",
          "assets/npcs/npc_18_gilded_mimic.png",
          "assets/enemies/npc_18_gilded_mimic.png"
        ],
        glyph: "🎁",
        desc: mimicMet
          ? "Disguises itself among Astral Event treasure chests with gleaming trim and hungry eyes. Can occasionally be bribed with cooked food ('FOOD!')."
          : "Whispers warn that not every gilded chest among the Astral Event cards is uninhabited."
      }
    ];

    const eventNpcs = extractEventDeckNpcs(sd);
    const metCoreCnt = coreDenizens.filter(d => d.isMet).length;
    const metEventCnt = eventNpcs.filter(d => d.isMet).length;

    return [
      {
        tabLabel: `I. Key Denizens (${metCoreCnt}/${coreDenizens.length})`,
        kicker: "CHAPTER I",
        title: "Key Realm Denizens",
        subtitle: "Recurring allies, merchants, smiths, and tricksters across the five realms.",
        countBadge: `${metCoreCnt} / ${coreDenizens.length}`,
        bodyHtml: () => `
          <div class="cx-hero-list" style="gap:6px;">
            ${coreDenizens.map(d => `
              <div class="cx-hero-row" style="padding:6px;${d.isMet ? "border-color:#b48a3e;background:rgba(255,255,255,0.62);" : "opacity:0.68;"}">
                ${renderSmartImgHtml(d.cands, {
                  alt: d.isMet ? d.name : "???",
                  style: `width:48px;height:48px;border-radius:8px;object-fit:cover;${d.isMet ? "" : "filter:brightness(0.08);"}`,
                  fallbackGlyph: d.glyph
                })}
                <div style="min-width:0;">
                  <b>${d.isMet ? escapeHtml(d.name) : "???"}</b>
                  <span style="font-size:0.59rem;color:#8a5a18;font-weight:800;"> • ${escapeHtml(d.role)}</span>
                  <p>${escapeHtml(d.desc)}</p>
                </div>
              </div>
            `).join("")}
          </div>
        `
      },
      {
        tabLabel: `II. Wayfarers (${metEventCnt}/${eventNpcs.length})`,
        kicker: "CHAPTER II",
        title: "Event Deck Wayfarers",
        subtitle: "Wandering spirits, scholars, and strangers recorded from the Astral Event Deck.",
        countBadge: `${metEventCnt} / ${eventNpcs.length}`,
        bodyHtml: () => `
          <div class="cx-binder-grid">
            ${eventNpcs.map(en => {
              if (!en.isMet) {
                return `
                  <div class="cx-binder-slot unowned-outline">
                    <span class="cx-binder-outline-num">${escapeHtml(en.cid)}</span>
                  </div>
                `;
              }
              return `
                <div class="cx-binder-slot owned">
                  ${renderSmartImgHtml(en.cands, {
                    className: "cx-binder-full-art",
                    alt: en.name,
                    fallbackGlyph: "🃏"
                  })}
                  <div class="cx-binder-caption">
                    <div class="cx-binder-name">${escapeHtml(en.name)}</div>
                    <div class="cx-binder-id">${escapeHtml(en.cid)}</div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `
      }
    ];
  }

  function getVolumeChapters(shelfKey, sd = getSave()) {
    if (shelfKey === "bestiary") return buildBestiaryChapters(sd);
    if (shelfKey === "binder") return buildBinderChapters(sd);
    if (shelfKey === "weapons") return buildWeaponsChapters(sd);
    if (shelfKey === "armor") return buildArmorChapters(sd);
    if (shelfKey === "relics") return buildRelicsChapters(sd);
    if (shelfKey === "recipes") return buildRecipesChapters(sd);
    if (shelfKey === "cosmetics") return buildCosmeticsChapters(sd);
    if (shelfKey === "denizens") return buildDenizensChapters(sd);
    return buildBestiaryChapters(sd);
  }

  // ==================== VOLUME FRONT COVER, CHAPTER PAGES & BACK COVER RENDERERS ====================
  function renderVolumeFrontCoverView(shelfKey, chapters, animDir = null) {
    resetSmartImageQueue();
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const meta = VOLUME_META[shelfKey] || VOLUME_META.bestiary;
    const cacheKey = `front:${meta.slug}`;
    const cachedUrl = _resolvedVolCoverCache[cacheKey] || "";
    const cands = getVolumeCoverCandidates(meta.slug, false);
    const shelfIdx = SHELF_ORDER.indexOf(shelfKey);
    const prevShelf = shelfIdx > 0 ? SHELF_ORDER[shelfIdx - 1] : null;
    const prevMeta = prevShelf ? VOLUME_META[prevShelf] : null;

    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (wrapEl) wrapEl.classList.add("is-vol-cover");

    pageEl.className = "cx-page" + (animDir ? " flip-in" : "");
    pageEl.innerHTML = `
      <div class="cx-cover cx-vol-fallback-tome cx-vol-open-trigger" id="cx-vol-cover-fb" style="cursor:pointer;display:${cachedUrl ? "none" : "flex"};background:${meta.grad};border-color:${meta.border};">
        <div class="cx-cover-crest">${meta.crest}</div>
        <div class="cx-cover-kicker">${escapeHtml(meta.roman)}</div>
        <h1 class="cx-cover-title">${escapeHtml(meta.title)}</h1>
        <div class="cx-cover-rule"></div>
        <p class="cx-cover-sub" style="margin-bottom:0;">${escapeHtml(meta.subtitle)}</p>
      </div>
      <div class="cx-cover-art-stage" id="cx-vol-cover-stage" style="position:absolute;inset:0;z-index:2;opacity:${cachedUrl ? "1" : "0"};transition:opacity 0.16s ease;">
        <div class="cx-cover-art-box">
          <img
            id="cx-vol-front-img"
            class="cx-cover-art-img"
            src="${cachedUrl || "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"}"
            alt="${escapeHtml(meta.roman + " — " + meta.title)}"
          />
          <button type="button" class="cx-cover-body-hit cx-vol-open-trigger" style="width:100%;" title="Tap to Open ${escapeHtml(meta.title)}" aria-label="Open ${escapeHtml(meta.title)}"></button>
        </div>
      </div>
    `;

    if (!cachedUrl) {
      probeVolumeCoverArt(
        cacheKey,
        cands,
        document.getElementById("cx-vol-front-img"),
        document.getElementById("cx-vol-cover-stage"),
        document.getElementById("cx-vol-cover-fb")
      );
    }

    pageEl.querySelectorAll(".cx-vol-open-trigger").forEach(btn => {
      btn.onclick = () => goToVolumePage(1);
    });

    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (numEl) numEl.textContent = `${meta.shortRoman} • ${chapters.length} ${chapters.length === 1 ? "Chapter" : "Chapters"}`;
    if (prevBtn) {
      prevBtn.textContent = prevMeta ? `◀ ${prevMeta.shortRoman.toUpperCase()}` : "◀ PREV";
      prevBtn.style.visibility = prevMeta ? "visible" : "hidden";
      prevBtn.disabled = !prevMeta;
    }
    if (nextBtn) {
      nextBtn.textContent = "OPEN ▶";
      nextBtn.style.visibility = "visible";
      nextBtn.disabled = false;
      nextBtn.style.opacity = "";
    }
  }

  function renderVolumeBackCoverView(shelfKey, chapters, animDir = null) {
    resetSmartImageQueue();
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const meta = VOLUME_META[shelfKey] || VOLUME_META.bestiary;
    const cacheKey = `back:${meta.slug}`;
    const cachedUrl = _resolvedVolCoverCache[cacheKey] || "";
    const cands = getVolumeCoverCandidates(meta.slug, true);

    const nextShelf = getAdjacentVolumeKey(shelfKey, 1);
    const nextMeta = VOLUME_META[nextShelf] || VOLUME_META.bestiary;
    const isLastVol = (SHELF_ORDER.indexOf(shelfKey) === SHELF_ORDER.length - 1);
    const nextPromptLabel = isLastVol
      ? `RETURN TO ${nextMeta.roman} ▶`
      : `OPEN ${nextMeta.roman}: ${nextMeta.title} ▶`;

    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (wrapEl) wrapEl.classList.add("is-vol-cover");

    pageEl.className = "cx-page" + (animDir ? " flip-in" : "");
    pageEl.innerHTML = `
      <div class="cx-cover is-back-fallback cx-vol-next-tome-trigger" id="cx-vol-back-fb" style="cursor:pointer;display:${cachedUrl ? "none" : "flex"};background:${meta.grad};border-color:${meta.border};">
        <div class="cx-back-seal-ring">${meta.crest}</div>
        <div class="cx-cover-kicker">END OF ${escapeHtml(meta.roman)}</div>
        <div class="cx-cover-rule"></div>
        <p class="cx-cover-sub" style="margin-bottom:0;">${escapeHtml(meta.title)} Closed</p>
      </div>
      <div class="cx-cover-art-stage" id="cx-vol-back-stage" style="position:absolute;inset:0;z-index:2;opacity:${cachedUrl ? "1" : "0"};transition:opacity 0.16s ease;">
        <div class="cx-cover-art-box">
          <img
            id="cx-vol-back-img"
            class="cx-cover-art-img"
            src="${cachedUrl || "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"}"
            alt="${escapeHtml(meta.roman + " — Back Cover")}"
          />
          <button type="button" class="cx-cover-body-hit cx-vol-next-tome-trigger" style="width:100%;" title="${escapeHtml(nextPromptLabel)}" aria-label="${escapeHtml(nextPromptLabel)}"></button>
        </div>
      </div>
    `;

    if (!cachedUrl) {
      probeVolumeCoverArt(
        cacheKey,
        cands,
        document.getElementById("cx-vol-back-img"),
        document.getElementById("cx-vol-back-stage"),
        document.getElementById("cx-vol-back-fb")
      );
    }

    pageEl.querySelectorAll(".cx-vol-next-tome-trigger").forEach(btn => {
      btn.onclick = () => advanceToNextVolume();
    });
    pageEl.querySelectorAll(".cx-vol-prev-ch-trigger").forEach(btn => {
      btn.onclick = () => goToVolumePage(chapters.length);
    });

    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (numEl) numEl.textContent = `End of ${meta.shortRoman}`;
    if (prevBtn) {
      prevBtn.textContent = "◀ PREV";
      prevBtn.style.visibility = "visible";
      prevBtn.disabled = false;
    }
    if (nextBtn) {
      nextBtn.textContent = `${nextMeta.shortRoman.toUpperCase()} ▶`;
      nextBtn.style.visibility = "visible";
      nextBtn.disabled = false;
      nextBtn.style.opacity = "";
    }
  }

  function renderVolumeChapterPageView(shelfKey, chapters, chIdx, animDir = null, preserveScrollTop = null) {
    const pageEl = document.getElementById("cx-page-el");
    if (!pageEl) return;
    const meta = VOLUME_META[shelfKey] || VOLUME_META.bestiary;
    const ch = chapters[chIdx] || chapters[0];

    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (wrapEl) wrapEl.classList.remove("is-vol-cover");

    pageEl.className = "cx-page" + (animDir ? " flip-in" : "");
    pageEl.innerHTML = `
      ${renderBookChapterHeaderHtml({
        shelfKey,
        chapterIndex: chIdx,
        chapters,
        kicker: ch.kicker,
        title: ch.title,
        subtitle: ch.subtitle,
        countBadge: ch.countBadge
      })}
      ${ch.bodyHtml()}
    `;
    pageEl.scrollTop = preserveScrollTop !== null ? preserveScrollTop : 0;

    pageEl.querySelectorAll("[data-cx-vpage]").forEach(btn => {
      btn.onclick = () => goToVolumePage(Number(btn.dataset.cxVpage));
    });

    // Recipe card flip binding (in-place without losing scroll position)
    pageEl.querySelectorAll("[data-cx-rflip]").forEach(card => {
      card.onclick = () => {
        const rid = card.dataset.cxRflip;
        if (flippedRecipes.has(rid)) flippedRecipes.delete(rid);
        else flippedRecipes.add(rid);
        const keepY = pageEl.scrollTop;
        const latestChapters = getVolumeChapters(shelfKey);
        renderVolumeChapterPageView(shelfKey, latestChapters, chIdx, null, keepY);
      };
    });

    hydrateSmartImages(pageEl);

    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (numEl) {
      numEl.textContent = `${meta.shortRoman} • Ch. ${chIdx + 1}/${chapters.length} (${ch.countBadge})`;
    }
    if (prevBtn) {
      prevBtn.textContent = chIdx === 0 ? "◀ COVER" : "◀ PREV";
      prevBtn.style.visibility = "visible";
      prevBtn.disabled = false;
    }
    if (nextBtn) {
      nextBtn.textContent = chIdx >= chapters.length - 1 ? "CLOSE TOME ▶" : "NEXT ▶";
      nextBtn.style.visibility = "visible";
      nextBtn.disabled = false;
      nextBtn.style.opacity = "";
    }
  }

  // Animated page turn within or across Volumes!
  function animateTomeFlip(dir, applyStateFn) {
    if (isFlipping) return;
    isFlipping = true;
    playPageTurnSfx();
    const pageEl = document.getElementById("cx-page-el");
    if (pageEl) pageEl.classList.add(dir === "next" ? "flip-out-next" : "flip-out-prev");
    setTimeout(() => {
      applyStateFn(dir);
      isFlipping = false;
    }, 185);
  }

  function goToVolumePage(targetPageIdx) {
    const chapters = getVolumeChapters(activeShelf);
    const maxIdx = chapters.length + 1; // 0 = Front Cover, 1..N = Chapters, N+1 = Back Cover
    const clamped = Math.max(0, Math.min(maxIdx, Number(targetPageIdx || 0)));
    if (clamped === volumePageIdx || isFlipping) return;
    const dir = clamped > volumePageIdx ? "next" : "prev";
    animateTomeFlip(dir, (d) => {
      volumePageIdx = clamped;
      renderActiveShelf(d);
    });
  }

  function advanceToNextVolume() {
    const nextShelf = getAdjacentVolumeKey(activeShelf, 1);
    animateTomeFlip("next", (d) => {
      activeShelf = nextShelf;
      volumePageIdx = 0;
      renderActiveShelf(d);
      scrollActiveShelfBtnIntoView();
    });
  }

  function stepBackToPrevVolume() {
    const curIdx = SHELF_ORDER.indexOf(activeShelf);
    if (curIdx <= 0) return;
    const prevShelf = SHELF_ORDER[curIdx - 1];
    const prevChapters = getVolumeChapters(prevShelf);
    animateTomeFlip("prev", (d) => {
      activeShelf = prevShelf;
      volumePageIdx = prevChapters.length + 1; // Land on previous Volume's Back Cover!
      renderActiveShelf(d);
      scrollActiveShelfBtnIntoView();
    });
  }

  function handleVolumeNextStep() {
    const chapters = getVolumeChapters(activeShelf);
    const backCoverIdx = chapters.length + 1;
    if (volumePageIdx < backCoverIdx) {
      goToVolumePage(volumePageIdx + 1);
    } else {
      advanceToNextVolume();
    }
  }

  function handleVolumePrevStep() {
    if (volumePageIdx > 0) {
      goToVolumePage(volumePageIdx - 1);
    } else {
      stepBackToPrevVolume();
    }
  }

  // ==================== MODAL DOM & NAVIGATION BINDINGS ====================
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
            <button type="button" class="cx-shelf-btn" data-cx-shelf="denizens">🤝 Denizens</button>
          </div>
          <div class="cx-page-stage" id="cx-page-stage">
            <div class="cx-page-bg-layer" id="cx-page-bg-layer"></div>
            <div class="cx-page" id="cx-page-el"></div>
          </div>
          <div class="cx-footer">
            <button type="button" class="cx-nav-btn" id="cx-prev-btn">◀ PREV</button>
            <span class="cx-page-num" id="cx-page-num"></span>
            <button type="button" class="cx-nav-btn" id="cx-next-btn">NEXT ▶</button>
          </div>
        </div>
        <div class="cx-tabs" id="cx-tabs"></div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById("btn-close-codex").onclick = close;
    modal.addEventListener("click", (ev) => { if (ev.target === modal) close(); });

    document.querySelectorAll(".cx-shelf-btn").forEach(btn => {
      btn.onclick = () => {
        playPageTurnSfx();
        setShelf(btn.dataset.cxShelf, { showCover: true });
      };
    });

    document.getElementById("cx-prev-btn").onclick = () => {
      if (activeShelf === "codex") goToPage(currentPage - 1);
      else handleVolumePrevStep();
    };

    let _marginTaps = 0;
    document.getElementById("cx-next-btn").onclick = () => {
      if (activeShelf !== "codex") {
        handleVolumeNextStep();
        return;
      }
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

    let touchStartY = null;
    const stage = document.getElementById("cx-page-stage");
    stage.addEventListener("pointerdown", (ev) => {
      touchStartX = ev.clientX;
      touchStartY = ev.clientY;
    });
    stage.addEventListener("pointerup", (ev) => {
      if (touchStartX === null) return;
      const dx = ev.clientX - touchStartX;
      const dy = touchStartY !== null ? Math.abs(ev.clientY - touchStartY) : 0;
      touchStartX = null;
      touchStartY = null;
      // Ignore vertical scroll drags; only flip on clear horizontal swipe!
      if (Math.abs(dx) < 46 || Math.abs(dx) < dy * 1.25) return;
      if (activeShelf === "codex") {
        if (dx < 0) goToPage(currentPage + 1);
        else goToPage(currentPage - 1);
      } else {
        if (dx < 0) handleVolumeNextStep();
        else handleVolumePrevStep();
      }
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
    resetSmartImageQueue();
    const pageEl = document.getElementById("cx-page-el");
    const numEl = document.getElementById("cx-page-num");
    const prevBtn = document.getElementById("cx-prev-btn");
    const nextBtn = document.getElementById("cx-next-btn");
    if (!pageEl) return;

    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (wrapEl) {
      wrapEl.classList.remove("is-vol-cover");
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
    hydrateSmartImages(pageEl);

    if (numEl) numEl.textContent = currentPage === 0 ? "" : `Page ${currentPage + 1} / ${PAGES.length}`;
    if (prevBtn) {
      prevBtn.textContent = "◀ PREV";
      prevBtn.style.visibility = "visible";
      prevBtn.disabled = currentPage <= 0;
    }
    if (nextBtn) {
      nextBtn.textContent = "NEXT ▶";
      nextBtn.style.visibility = "visible";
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

  function applyModalModeChrome(isGuideMode) {
    const shelfBar = document.getElementById("cx-shelf-bar");
    const tabsEl = document.getElementById("cx-tabs");
    const footerEl = document.querySelector("#modal-codex .cx-footer");
    const iconEl = document.getElementById("cx-topbar-icon");
    const titleEl = document.getElementById("cx-topbar-title");

    const wrapEl = document.querySelector("#modal-codex .cx-book-wrap");
    if (wrapEl && !isGuideMode) wrapEl.classList.remove("is-cover-page");
    if (wrapEl && isGuideMode) wrapEl.classList.remove("is-vol-cover");
    if (shelfBar) shelfBar.style.display = isGuideMode ? "none" : "flex";
    if (tabsEl) tabsEl.style.display = isGuideMode ? "flex" : "none";
    if (footerEl) footerEl.style.justifyContent = "space-between";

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

  function renderActiveShelf(animDir = null) {
    ensurePageBackgroundProbed();
    const isGuideMode = (activeShelf === "codex");
    applyModalModeChrome(isGuideMode);
    document.querySelectorAll(".cx-shelf-btn").forEach(b => b.classList.toggle("active", b.dataset.cxShelf === activeShelf));

    if (isGuideMode) {
      renderCurrentPage(animDir);
      return;
    }

    const chapters = getVolumeChapters(activeShelf);
    const backCoverIdx = chapters.length + 1;
    if (volumePageIdx <= 0) {
      volumePageIdx = 0;
      renderVolumeFrontCoverView(activeShelf, chapters, animDir);
    } else if (volumePageIdx >= backCoverIdx) {
      volumePageIdx = backCoverIdx;
      renderVolumeBackCoverView(activeShelf, chapters, animDir);
    } else {
      renderVolumeChapterPageView(activeShelf, chapters, volumePageIdx - 1, animDir);
    }
  }

  function setShelf(shelf, opts = {}) {
    activeShelf = shelf || "codex";
    if (activeShelf === "codex") {
      volumePageIdx = 0;
    } else if (typeof opts.startVolumePage === "number") {
      volumePageIdx = opts.startVolumePage;
    } else {
      volumePageIdx = opts.showCover === false ? 1 : 0;
    }
    renderActiveShelf(null);
    scrollActiveShelfBtnIntoView();
  }

  function openGuidebook(startPage = 0) {
    const modal = ensureModal();
    currentPage = Math.max(0, Math.min(PAGES.length - 1, Number(startPage || 0)));
    setShelf("codex", { showCover: false });
    modal.style.display = "flex";
  }

  function openEncyclopedia(startShelf = "bestiary", opts = {}) {
    const modal = ensureModal();
    const target = SHELF_ORDER.includes(String(startShelf)) ? String(startShelf) : "bestiary";
    const showCover = opts.showCover !== undefined ? Boolean(opts.showCover) : true;
    setShelf(target, { showCover });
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
    resetSmartImageQueue();
    const modal = document.getElementById("modal-codex");
    if (modal) modal.style.display = "none";
  }

  window.GameGuideModal = {
    open,
    openGuidebook,
    openEncyclopedia,
    close,
    goToPage,
    goToVolumePage,
    setShelf
  };
})();
