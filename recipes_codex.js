// recipes_codex.js — Elementals v7.7.23 Standalone Dynamic Recipe & Dish Collector Tab
// Works independently of codex.js: injects a sleek "🍳 Recipes" button into the Astral Cloud / Board Guide
// and exposes window.RecipesCodex.open() for direct access.
(function () {
  const BLANK_CARD_BG = "assets/ui/recipes/recipe_card_blank.png";
  const SCROLL_FALLBACK = "assets/ui/icons/icon_recipe_scroll.png";

  let activeFilter = "all"; // "all" | "1" | "2" | "3" | "4" | "5"
  let flippedIds = new Set(); // recipe_ids currently flipped to Dish Card view

  function getSave() {
    return window.saveData || window.GameState || null;
  }

  function getRecipes() {
    if (window.CookingSystem && typeof window.CookingSystem.getRecipes === "function") {
      return window.CookingSystem.getRecipes();
    }
    return (window.GameData && window.GameData.tables && window.GameData.tables.recipes) || [];
  }

  function getIngredients() {
    if (window.CookingSystem && typeof window.CookingSystem.getIngredients === "function") {
      return window.CookingSystem.getIngredients();
    }
    return (window.GameData && window.GameData.tables && window.GameData.tables.ingredients) || [];
  }

  function getIngMeta(ingId) {
    return getIngredients().find(i => i.ingredient_id === ingId) || {
      ingredient_id: ingId,
      name: String(ingId || "").replace(/^ing_/, "").replace(/_/g, " ")
    };
  }

  function getDishImgPath(recipeId) {
    if (window.CookingSystem && typeof window.CookingSystem.getRecipeIconPath === "function") {
      return window.CookingSystem.getRecipeIconPath(recipeId);
    }
    const slug = String(recipeId || "").replace(/^rec_/, "food_");
    return `assets/consumables/${slug}.png`;
  }

  function getIngImgPath(ingId) {
    return `assets/ui/ingredients/${String(ingId || "").toLowerCase()}.png`;
  }

  function injectStyles() {
    if (document.getElementById("rcx-styles")) return;
    const st = document.createElement("style");
    st.id = "rcx-styles";
    st.textContent = `
      .rcx-modal-card{max-width:520px;width:95%;max-height:89dvh;display:flex;flex-direction:column;overflow:hidden}
      .rcx-header-stats{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:8px 12px;background:#090d16;border-bottom:1px solid #334155;font-size:0.7rem;color:#cbd5e1;font-weight:800}
      .rcx-filter-row{display:flex;gap:5px;flex-wrap:wrap;padding:8px 12px;background:#0b1120;border-bottom:1px solid #1e293b}
      .rcx-filter-btn{padding:4px 9px;border-radius:999px;border:1px solid #334155;background:#0f172a;color:#cbd5e1;font-size:0.65rem;font-weight:800;cursor:pointer}
      .rcx-filter-btn.active{border-color:#fbbf24;background:#92400e;color:#fef08a}
      .rcx-grid{flex:1;overflow-y:auto;padding:12px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;-webkit-overflow-scrolling:touch}
      @media (max-width:380px){.rcx-grid{grid-template-columns:1fr}}

      .rcx-card{position:relative;border-radius:12px;overflow:hidden;min-height:228px;display:flex;flex-direction:column;justify-content:space-between;padding:12px 10px 10px;border:1.5px solid #475569;box-shadow:0 6px 16px rgba(0,0,0,0.55);cursor:pointer;transition:transform 0.14s ease,border-color 0.14s ease}
      .rcx-card:active{transform:scale(0.98)}
      .rcx-card.unlocked{border-color:#d97706}
      .rcx-card.cooked{border-color:#fde047;box-shadow:0 6px 18px rgba(0,0,0,0.6),0 0 12px rgba(250,204,21,0.22)}
      .rcx-card.locked{background:linear-gradient(160deg,#0f172a,#020617);filter:grayscale(0.7);opacity:0.78}

      /* Parchment Recipe Card Face (uses blank recipe_card_blank.png with clean CSS fallback) */
      .rcx-card.face-recipe.unlocked{
        background:
          linear-gradient(180deg,rgba(255,248,231,0.88) 0%,rgba(244,228,188,0.92) 100%),
          url('${BLANK_CARD_BG}') center/100% 100% no-repeat;
        color:#2d1b0e;
      }
      /* Dish Card Face (dark astral frame showcasing food_*.png) */
      .rcx-card.face-dish.unlocked{
        background:radial-gradient(circle at 50% 35%,rgba(120,53,15,0.45),rgba(9,13,22,0.97) 75%);
        color:#f8fafc;
      }

      .rcx-top-row{display:flex;align-items:flex-start;justify-content:space-between;gap:4px}
      .rcx-title{font-family:Georgia,'Times New Roman',serif;font-size:0.78rem;font-weight:900;line-height:1.15}
      .rcx-tier-pill{font-size:0.56rem;font-weight:900;padding:2px 6px;border-radius:999px;background:rgba(15,23,42,0.85);color:#fde047;white-space:nowrap;flex-shrink:0}
      .rcx-card.face-recipe.unlocked .rcx-tier-pill{background:rgba(66,32,6,0.88);color:#fef3c7}

      .rcx-ing-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:8px 0}
      .rcx-ing-slot{background:rgba(255,255,255,0.52);border:1px solid rgba(120,53,15,0.28);border-radius:7px;padding:4px 2px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px}
      .rcx-ing-img{width:28px;height:28px;object-fit:contain;display:block}
      .rcx-ing-fb{font-size:1.05rem;line-height:28px}
      .rcx-ing-name{font-size:0.52rem;font-weight:800;line-height:1.1;color:#3b2314;word-break:break-word}
      .rcx-ing-qty{font-size:0.5rem;font-weight:900;color:#15803d}
      .rcx-ing-qty.zero{color:#991b1b}

      .rcx-dish-stage{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;margin:6px 0}
      .rcx-dish-img{width:68px;height:68px;object-fit:contain;filter:drop-shadow(0 6px 10px rgba(0,0,0,0.65))}
      .rcx-dish-stars{font-size:0.86rem;color:#fde047;letter-spacing:1px}
      .rcx-buff{font-size:0.6rem;font-weight:800;line-height:1.25;text-align:center;padding:4px 5px;border-radius:6px;background:rgba(15,23,42,0.10)}
      .rcx-card.face-dish .rcx-buff{background:rgba(15,23,42,0.72);color:#e2e8f0;border:1px solid rgba(251,191,36,0.28)}
      .rcx-flip-hint{font-size:0.52rem;font-weight:900;text-align:center;opacity:0.78;margin-top:4px;letter-spacing:0.4px;text-transform:uppercase}

      .rcx-locked-body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;margin:auto 0;color:#94a3b8}
      .rcx-locked-img{width:42px;height:42px;object-fit:contain;opacity:0.45}
      .rcx-fab-btn{position:fixed;left:12px;bottom:calc(146px + env(safe-area-inset-bottom));z-index:18}
    `;
    document.head.appendChild(st);
  }

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function ensureModal() {
    let modal = document.getElementById("modal-recipes-codex");
    if (modal) return modal;
    const host = document.getElementById("game-shell") || document.body;
    modal = document.createElement("div");
    modal.id = "modal-recipes-codex";
    modal.className = "modal-backdrop hidden";
    modal.style.display = "none";
    modal.style.zIndex = "124";
    modal.innerHTML = `
      <div class="modal-card rcx-modal-card">
        <div class="modal-header">
          <span>🍳 RECIPE &amp; DISH COLLECTION</span>
          <button id="btn-close-recipes-codex" type="button" class="modal-close-btn">✕</button>
        </div>
        <div id="rcx-stats-bar" class="rcx-header-stats"></div>
        <div id="rcx-filter-bar" class="rcx-filter-row"></div>
        <div id="rcx-grid" class="rcx-grid"></div>
      </div>
    `;
    host.appendChild(modal);
    document.getElementById("btn-close-recipes-codex").onclick = close;
    modal.addEventListener("click", (ev) => { if (ev.target === modal) close(); });
    return modal;
  }

  function render() {
    const modal = ensureModal();
    const sd = getSave() || {};
    const recipes = getRecipes();
    const unlockedSet = new Set(Array.isArray(sd.unlockedRecipes) ? sd.unlockedRecipes : ["rec_hearthwood_stew"]);
    const cookedMap = (sd.cookedDishes && typeof sd.cookedDishes === "object") ? sd.cookedDishes : {};
    const ownedIngs = (sd.ingredients && typeof sd.ingredients === "object") ? sd.ingredients : {};

    const unlockedCount = recipes.filter(r => unlockedSet.has(r.recipe_id)).length;
    const cookedCount = recipes.filter(r => Boolean(cookedMap[r.recipe_id])).length;

    const statsBar = document.getElementById("rcx-stats-bar");
    if (statsBar) {
      statsBar.innerHTML = `
        <span>📜 Recipes: <strong style="color:#fde047;">${unlockedCount}/${recipes.length}</strong></span>
        <span>🍽️ Dishes Cooked: <strong style="color:#4ade80;">${cookedCount}/${recipes.length}</strong></span>
        <span style="color:#94a3b8;font-size:0.6rem;">Tap card to flip</span>
      `;
    }

    const filterBar = document.getElementById("rcx-filter-bar");
    if (filterBar) {
      const filters = [
        { id: "all", label: "All (15)" },
        { id: "1", label: "B1" },
        { id: "2", label: "B2" },
        { id: "3", label: "B3" },
        { id: "4", label: "B4" },
        { id: "5", label: "B5" }
      ];
      filterBar.innerHTML = filters.map(f =>
        `<button type="button" class="rcx-filter-btn ${activeFilter === f.id ? "active" : ""}" data-rfilt="${f.id}">${f.label}</button>`
      ).join("");
      filterBar.querySelectorAll(".rcx-filter-btn").forEach(btn => {
        btn.onclick = () => {
          activeFilter = btn.dataset.rfilt || "all";
          render();
        };
      });
    }

    const grid = document.getElementById("rcx-grid");
    if (!grid) return;

    const visible = recipes.filter(r => activeFilter === "all" || String(r.board_tier || 1) === activeFilter);
    grid.innerHTML = visible.map(r => {
      const rid = r.recipe_id;
      const isUnlocked = unlockedSet.has(rid);
      const dishInfo = cookedMap[rid] || null;
      const isCooked = Boolean(dishInfo);
      const showDishFace = isCooked && flippedIds.has(rid);

      if (!isUnlocked) {
        return `
          <div class="rcx-card locked" data-rid="${escapeHtml(rid)}">
            <div class="rcx-top-row">
              <span class="rcx-title">???</span>
              <span class="rcx-tier-pill">B${escapeHtml(r.board_tier || 1)}</span>
            </div>
            <div class="rcx-locked-body">
              <img class="rcx-locked-img" src="${SCROLL_FALLBACK}" alt="Locked" onerror="this.style.display='none';" />
              <div style="font-size:0.62rem;font-weight:800;">Undiscovered Recipe</div>
              <div style="font-size:0.56rem;color:#64748b;">Barnaby's Shop (Board ${escapeHtml(r.board_tier || 1)}+)</div>
            </div>
          </div>
        `;
      }

      if (showDishFace) {
        const bestStars = Math.max(1, Math.min(3, Number(dishInfo.bestStars || 1)));
        return `
          <div class="rcx-card unlocked cooked face-dish" data-rid="${escapeHtml(rid)}" data-canflip="1">
            <div class="rcx-top-row">
              <span class="rcx-title">${escapeHtml(r.name)}</span>
              <span class="rcx-tier-pill">DISH</span>
            </div>
            <div class="rcx-dish-stage">
              <img class="rcx-dish-img" src="${getDishImgPath(rid)}" alt="${escapeHtml(r.name)}" onerror="this.style.display='none';" />
              <div class="rcx-dish-stars">${"★".repeat(bestStars)}${"☆".repeat(3 - bestStars)}</div>
              <div style="font-size:0.56rem;color:#94a3b8;">Cooked ${Number(dishInfo.timesCooked || 1)}×</div>
            </div>
            <div class="rcx-buff">${escapeHtml(r.buff_2star_label || "")}</div>
            <div class="rcx-flip-hint">↻ Tap for Recipe Card</div>
          </div>
        `;
      }

      const ingIds = [r.ing_1, r.ing_2, r.ing_3].filter(Boolean);
      const ingHtml = ingIds.map(iid => {
        const meta = getIngMeta(iid);
        const qty = Number(ownedIngs[iid] || 0);
        return `
          <div class="rcx-ing-slot">
            <img class="rcx-ing-img" src="${getIngImgPath(iid)}" alt="${escapeHtml(meta.name)}" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='block';" />
            <span class="rcx-ing-fb" style="display:none;">🌿</span>
            <div class="rcx-ing-name">${escapeHtml(meta.name)}</div>
            <div class="rcx-ing-qty ${qty <= 0 ? "zero" : ""}">×${qty}</div>
          </div>
        `;
      }).join("");

      return `
        <div class="rcx-card unlocked ${isCooked ? "cooked" : ""} face-recipe" data-rid="${escapeHtml(rid)}" data-canflip="${isCooked ? "1" : "0"}">
          <div class="rcx-top-row">
            <span class="rcx-title">${escapeHtml(r.name)}</span>
            <span class="rcx-tier-pill">B${escapeHtml(r.board_tier || 1)}</span>
          </div>
          <div class="rcx-ing-grid">${ingHtml}</div>
          <div class="rcx-buff">${escapeHtml(r.buff_2star_label || "")}</div>
          <div class="rcx-flip-hint">${isCooked ? "↻ Tap for Dish Card" : "Cook 1★+ to unlock Dish Card"}</div>
        </div>
      `;
    }).join("");

    grid.querySelectorAll(".rcx-card[data-canflip='1']").forEach(card => {
      card.onclick = () => {
        const rid = card.dataset.rid;
        if (flippedIds.has(rid)) flippedIds.delete(rid);
        else flippedIds.add(rid);
        render();
      };
    });
  }

  function open() {
    injectStyles();
    const modal = ensureModal();
    render();
    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  function close() {
    const modal = document.getElementById("modal-recipes-codex");
    if (modal) {
      modal.classList.add("hidden");
      modal.style.display = "none";
    }
  }

  // Inject a quick-access "🍳 Recipes" pill right inside the Board side rail (near Achievements/Settings)
  function injectQuickButton() {
    const boardSide = document.querySelector("#ui-board .board-side-controls");
    if (false && boardSide && !document.getElementById("btn-board-recipes-codex")) {
      const btn = document.createElement("button");
      btn.id = "btn-board-recipes-codex";
      btn.type = "button";
      btn.className = "cam-btn";
      btn.title = "Recipe & Dish Collection";
      btn.textContent = "📜";
      btn.onclick = open;
      const settingsBtn = document.getElementById("btn-board-settings");
      if (settingsBtn) boardSide.insertBefore(btn, settingsBtn);
      else boardSide.appendChild(btn);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { injectStyles(); injectQuickButton(); });
  } else {
    injectStyles();
    injectQuickButton();
  }

  window.RecipesCodex = { open, close, render };
})();
