// ui_icons.js — Elementals v7.1.6 Universal 62-Icon HUD Engine (Native Transparent PNGs in assets/ui/icons/)
(function () {
  const ICON_BASE = "assets/ui/icons/";

  // All 62 player-facing custom chibi 2D PNG slugs in assets/ui/icons/
  const DIRECT_EMOJI_MAP = new Map([
    ["💧", "elem_water"],
    ["❄️", "elem_ice"],
    ["❄",  "elem_ice"],
    ["🌍", "elem_earth"],
    ["💨", "elem_wind"],
    ["⚡", "elem_lightning"],
    ["☢️", "elem_radiation"],
    ["☢",  "elem_radiation"],
    ["🌑", "elem_dark"],
    ["🌀", "elem_void"],
    ["✦",  "elem_neutral"],
    ["⚔️", "slot_weapon"],
    ["⚔",  "slot_weapon"],
    ["🧤", "slot_gloves"],
    ["🦵", "slot_legs"],
    ["🥾", "slot_boots"],
    ["🧥", "slot_cloak"],
    ["📿", "slot_neck"],
    ["💍", "slot_ring1"],
    ["💎", "slot_ring2"],
    ["🔮", "slot_relic1"],
    ["🧪", "slot_consumable"],
    ["◆",  "ui_ruby"],
    ["🎒", "ui_bag"],
    ["🛒", "ui_shop"],
    ["🎲", "ui_dice"],
    ["🔨", "ui_forge"],
    ["🧳", "ui_peddler"],
    ["🧲", "ui_magnet"],
    ["📜", "ui_scroll"],
    ["📖", "ui_bestiary"],
    ["⛺", "ui_campfire"],
    ["🎁", "ui_chest"],
    ["🧰", "ui_chest"],
    ["🏆", "ui_trophy"],
    ["🔒", "ui_lock"],
    ["⚙️", "ui_settings"],
    ["⚙",  "ui_settings"],
    ["🔊", "ui_sound_on"],
    ["🔇", "ui_sound_off"],
    ["🎵", "ui_music"],
    ["☁️", "ui_cloud"],
    ["☁",  "ui_cloud"],
    ["🔱", "ui_fork"],
    ["🧭", "ui_compass"],
    ["👹", "ui_mimic"],
    ["💥", "ui_detonate"],
    ["💀", "ui_skull"],
    ["🌟", "ui_star"],
    ["✅", "ui_check"],
    ["🔁", "ui_repeat"],
    ["❌", "ui_error"],
    ["⚠️", "ui_warning"],
    ["⚠",  "ui_warning"],
    ["💚", "ui_heal"],
    ["🎉", "ui_levelup"],
    ["🌿", "ui_leaf"],
    ["◎",  "ui_recenter"],
    ["＋", "ui_zoom_in"],
    ["－", "ui_zoom_out"],
    ["✕",  "ui_close"],
    ["◀",  "ui_arrow_left"],
    ["▶",  "ui_arrow_right"],
    ["🌌", "ui_other_realm"]
  ]);

  // Context-aware resolver for multi-duty emojis (🛡️, 👑, 🔥, ✨)
  function resolveContextualSlug(token, el) {
    const clean = token.replace(/\uFE0F/g, "");
    if (clean === "🛡") {
      if (
        el &&
        (el.closest("#btn-open-armory, [data-stab='armory'], #combat-inspect-title, #board-active-buffs, #bag-active-mods-label, .toast-pill") ||
          (el.textContent && /PARTY|CHARACTER SHEET|Ward/i.test(el.textContent)))
      ) {
        return "ui_party";
      }
      return "slot_chest";
    }
    if (clean === "👑") {
      if (el && el.closest("[data-bslot='Head'], .bs-slot-row")) return "slot_head";
      if (el && (el.closest("#modal-loot, .toast-pill") || /Boss|Malakor|Vanquished/i.test(el.textContent || ""))) {
        return "ui_trophy";
      }
      return "slot_head";
    }
    if (clean === "🔥") {
      if (
        el &&
        (el.closest("#modal-rest, #blacksmith-realm-tag") ||
          /CAMPFIRE|T13 Relics in Forge/i.test(el.textContent || ""))
      ) {
        return "ui_campfire";
      }
      return "elem_fire";
    }
    if (clean === "✨") {
      if (el && el.closest("[data-bslot='Relic 2']")) return "slot_relic2";
      return "elem_holy";
    }
    return DIRECT_EMOJI_MAP.get(token) || DIRECT_EMOJI_MAP.get(clean) || null;
  }

  window.onUiIconError = function (imgEl) {
    if (!imgEl) return;
    if (!imgEl.dataset.triedUpper) {
      imgEl.dataset.triedUpper = "1";
      const cur = imgEl.getAttribute("src") || "";
      if (cur.endsWith(".png")) {
        imgEl.src = cur.slice(0, -4) + ".PNG";
        return;
      }
    }
    imgEl.style.display = "none";
    if (imgEl.nextElementSibling) imgEl.nextElementSibling.style.display = "inline-flex";
  };

  window.uiIcon = function (slug, fallbackGlyph = "", extraClass = "") {
    const cleanSlug = String(slug || "").replace(/\.png$/i, "").trim().toLowerCase();
    const rawSrc = `${ICON_BASE}${cleanSlug}.png`;
    const cls = extraClass ? `ui-ic-wrap ${extraClass}` : "ui-ic-wrap";
    return `<span class="${cls}"><img class="ui-ic" src="${rawSrc}" alt="" decoding="async" onerror="window.onUiIconError&&window.onUiIconError(this)" /><span class="ui-ic-fb" style="display:none;">${fallbackGlyph}</span></span>`;
  };

  // Regex matching all 62 target emojis/glyphs in text nodes
  const TOKEN_REGEX = /(🛡️|🛡|⚔️|⚔|⚙️|⚙|☢️|☢|❄️|❄|☁️|☁|⚠️|⚠|💧|🌍|💨|⚡|✨|🌑|🌀|✦|👑|🧤|🦵|🥾|🧥|📿|💍|💎|🔮|🧪|◆|🎒|🛒|🎲|🔨|🧳|🧲|📜|📖|🔥|⛺|🎁|🧰|🏆|🔒|🔊|🔇|🎵|🔱|🧭|👹|💥|💀|🌟|✅|🔁|❌|💚|🎉|🌿|◎|＋|－|✕|◀|▶|🌌)/g;

  function shouldSkipNode(node) {
    if (!node || !node.parentElement) return true;
    const p = node.parentElement;
    const tag = p.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "INPUT" || tag === "OPTION" || tag === "TITLE") {
      return true;
    }
    if (p.classList.contains("ui-ic-fb") || p.closest(".ui-ic-wrap")) return true;
    // Keep dev-only Debug Menu & debug trigger buttons untouched
    if (p.closest("#modal-debug") || p.id === "btn-debug-menu" || p.id === "btn-combat-debug") return true;
    return false;
  }

  function upgradeTextNode(textNode) {
    if (shouldSkipNode(textNode)) return;
    const val = textNode.nodeValue;
    if (!val || !TOKEN_REGEX.test(val)) return;
    TOKEN_REGEX.lastIndex = 0;

    const parentEl = textNode.parentElement;
    const frag = document.createDocumentFragment();
    let lastIdx = 0;
    let match;
    let changed = false;

    while ((match = TOKEN_REGEX.exec(val)) !== null) {
      const tok = match[0];
      const slug = resolveContextualSlug(tok, parentEl);
      if (!slug) continue;

      if (match.index > lastIdx) {
        frag.appendChild(document.createTextNode(val.slice(lastIdx, match.index)));
      }
      const holder = document.createElement("span");
      holder.innerHTML = window.uiIcon(slug, tok);
      const wrap = holder.firstElementChild;
      if (wrap) frag.appendChild(wrap);
      lastIdx = match.index + tok.length;
      changed = true;
    }

    if (!changed) return;
    if (lastIdx < val.length) {
      frag.appendChild(document.createTextNode(val.slice(lastIdx)));
    }
    textNode.parentNode.replaceChild(frag, textNode);
  }

  function scanSubtree(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      upgradeTextNode(root);
      return;
    }
    if (root.nodeType !== 1) return;
    if (root.id === "modal-debug" || (root.closest && root.closest("#modal-debug"))) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    for (let i = 0; i < nodes.length; i++) upgradeTextNode(nodes[i]);

    // Swap inline Blacksmith placeholder anvil SVG avatar if no NPC portrait replaced it yet
    if (root.querySelectorAll) {
      const bsAv = root.id === "blacksmith-avatar" ? root : root.querySelector("#blacksmith-avatar");
      if (bsAv && String(bsAv.getAttribute("src") || "").startsWith("data:image/svg+xml")) {
        bsAv.src = `${ICON_BASE}ui_forge.png`;
      }
    }
  }

  window.upgradeDomIcons = scanSubtree;

  function bootIconObserver() {
    const shell = document.getElementById("game-shell") || document.body;
    if (!shell) return;
    scanSubtree(shell);

    const obs = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === "characterData") {
          upgradeTextNode(m.target);
        } else if (m.type === "childList") {
          for (let j = 0; j < m.addedNodes.length; j++) {
            scanSubtree(m.addedNodes[j]);
          }
        }
      }
    });

    obs.observe(shell, { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootIconObserver);
  } else {
    bootIconObserver();
  }
})();
