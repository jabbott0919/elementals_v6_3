// cooking.js — Elementals v7.7.16 3-Bar Cooking & Recipe Minigame
// Wires cleanly into saveData, GameData.tables, window.tryPlayCustomSfxMp3, window.CombatEngine, and #modal-cooking

const CookingSystem = (() => {
  const COOK_SFX = {
    open: "sfx_cook_open",
    sizzle: "sfx_cook_sizzle",
    flip: "sfx_cook_flip",
    season: "sfx_cook_season",
    hit: "sfx_cook_star_ding",
    miss: "sfx_cook_miss",
    perfect: "sfx_cook_perfect",
    burnt: "sfx_cook_burnt"
  };

  function playCookSfx(key) {
    const sfxKey = COOK_SFX[key] || key;
    if (typeof window.tryPlayCustomSfxMp3 === "function") {
      window.tryPlayCustomSfxMp3(sfxKey);
    }
  }

  const FALLBACK_INGREDIENTS = [
    { ingredient_id: "ing_wild_herb", name: "Wild Herb", category: "loot", board_tier: 1, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Verdant Wilds", description: "A fragrant, slightly peppery leaf gathered along mossy trails." },
    { ingredient_id: "ing_beast_meat", name: "Beast Meat", category: "loot", board_tier: 1, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Verdant Wilds", description: "Lean game cut dropped by wild creatures." },
    { ingredient_id: "ing_forest_berries", name: "Forest Berries", category: "loot", board_tier: 1, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Verdant Wilds", description: "Tart wild berries bursting with natural energy." },
    { ingredient_id: "ing_acorn_nut", name: "Acorn Nut", category: "loot", board_tier: 1, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Verdant Wilds", description: "Crunchy woodland nut prized by trail scouts." },
    { ingredient_id: "ing_glow_mushroom", name: "Glow Mushroom", category: "loot", board_tier: 1, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Verdant Wilds", description: "Bioluminescent cap with a savory, earthy flavor." },
    { ingredient_id: "ing_cave_fish", name: "Cave Fish", category: "loot", board_tier: 2, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Crystalline Caverns", description: "Pale subterranean fish rich in arcane essence." },
    { ingredient_id: "ing_frost_salt", name: "Frost Salt", category: "loot", board_tier: 2, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Crystalline Caverns", description: "Ice-crystal salt scraped from cavern walls." },
    { ingredient_id: "ing_prism_berry", name: "Prism Berry", category: "loot", board_tier: 2, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Crystalline Caverns", description: "Refracting crystal-skinned berry that tingles on the tongue." },
    { ingredient_id: "ing_rime_root", name: "Rime Root", category: "loot", board_tier: 2, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Crystalline Caverns", description: "Dense, frost-hardened tuber found near frozen springs." },
    { ingredient_id: "ing_prime_cut", name: "Prime Cut", category: "loot", board_tier: 3, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Ashen Caldera", description: "Thick marbled slab from high-tier apex beasts." },
    { ingredient_id: "ing_ember_pepper", name: "Ember Pepper", category: "loot", board_tier: 3, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Ashen Caldera", description: "Scorching volcanic chili that practically glows." },
    { ingredient_id: "ing_ash_bean", name: "Ash Bean", category: "loot", board_tier: 3, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Ashen Caldera", description: "Smoky legume roasted naturally in warm caldera soil." },
    { ingredient_id: "ing_iron_grain", name: "Iron Grain", category: "loot", board_tier: 3, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Ashen Caldera", description: "Heavy mineral-rich wheat that makes hearty rations." },
    { ingredient_id: "ing_cloud_egg", name: "Cloud Egg", category: "loot", board_tier: 4, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Celestial Skylands", description: "Weightless, pearlescent egg harvested from sky nests." },
    { ingredient_id: "ing_storm_kelp", name: "Storm Kelp", category: "loot", board_tier: 4, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Celestial Skylands", description: "Crackling wind-borne kelp rich in static tang." },
    { ingredient_id: "ing_sky_fowl", name: "Sky Fowl", category: "loot", board_tier: 4, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Celestial Skylands", description: "Delicate golden-feathered poultry from high plateaus." },
    { ingredient_id: "ing_sun_honey", name: "Sun Honey", category: "loot", board_tier: 4, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "Celestial Skylands", description: "Radiant golden nectar buzzing with warmth." },
    { ingredient_id: "ing_void_truffle", name: "Void Truffle", category: "loot", board_tier: 5, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "The Void Citadel", description: "Ultra-rare dark fungus vibrating with astral energy." },
    { ingredient_id: "ing_rift_berry", name: "Rift Berry", category: "loot", board_tier: 5, source_type: "mobs_and_chests", shop_cost_gold: 0, region: "The Void Citadel", description: "A shifting berry that tastes like every season at once." },
    { ingredient_id: "ing_hearth_salt", name: "Hearth Salt", category: "barnaby_pantry", board_tier: 1, source_type: "barnaby_shop", shop_cost_gold: 15, region: "All", description: "Coarse cooking salt stocked at Barnaby's pantry." },
    { ingredient_id: "ing_wild_honey", name: "Wild Honey", category: "barnaby_pantry", board_tier: 1, source_type: "barnaby_shop", shop_cost_gold: 20, region: "All", description: "Golden jar of reliable trail sweetness." },
    { ingredient_id: "ing_spring_water", name: "Spring Water", category: "barnaby_pantry", board_tier: 1, source_type: "barnaby_shop", shop_cost_gold: 10, region: "All", description: "Clear, crisp broth base from Aetherguard springs." },
    { ingredient_id: "ing_heavy_cream", name: "Heavy Cream", category: "barnaby_pantry", board_tier: 2, source_type: "barnaby_shop", shop_cost_gold: 30, region: "All", description: "Rich dairy base for chowders and airy souffles." },
    { ingredient_id: "ing_cave_sugar", name: "Cave Sugar", category: "barnaby_pantry", board_tier: 2, source_type: "barnaby_shop", shop_cost_gold: 25, region: "All", description: "Fine crystalline sugar that sparkles in the pan." },
    { ingredient_id: "ing_slag_butter", name: "Slag Butter", category: "barnaby_pantry", board_tier: 3, source_type: "barnaby_shop", shop_cost_gold: 45, region: "All", description: "Salted skillet butter with a high smoke point." },
    { ingredient_id: "ing_smoked_paprika", name: "Smoked Paprika", category: "barnaby_pantry", board_tier: 3, source_type: "barnaby_shop", shop_cost_gold: 40, region: "All", description: "Bold red spice ground from dried caldera peppers." },
    { ingredient_id: "ing_slag_salt", name: "Slag Salt", category: "barnaby_pantry", board_tier: 3, source_type: "barnaby_shop", shop_cost_gold: 35, region: "All", description: "Mineral-flecked finishing salt for dense crusts." },
    { ingredient_id: "ing_sky_flour", name: "Sky Flour", category: "barnaby_pantry", board_tier: 4, source_type: "barnaby_shop", shop_cost_gold: 55, region: "All", description: "Feather-light milled flour for delicate pastries." },
    { ingredient_id: "ing_storm_soy", name: "Storm Soy", category: "barnaby_pantry", board_tier: 4, source_type: "barnaby_shop", shop_cost_gold: 60, region: "All", description: "Umami-packed broth seasoning with a bright zing." },
    { ingredient_id: "ing_rift_spice", name: "Rift Spice", category: "barnaby_pantry", board_tier: 5, source_type: "barnaby_shop", shop_cost_gold: 85, region: "All", description: "Rare cosmic seasoning blend from beyond the veil." }
  ];

  const FALLBACK_RECIPES = [
    { recipe_id: "rec_hearthwood_stew", name: "Hearthwood Stew", board_tier: 1, difficulty: "Easy", is_starter: true, shop_cost_gold: 0, ing_1: "ing_wild_herb", ing_2: "ing_beast_meat", ing_3: "ing_hearth_salt", target_zone_width: 28, target_center_min: 30, target_center_max: 70, speed_temp: 1.00, speed_flip: 1.15, speed_season: 1.25, buff_2star_code: "max_hp_pct:15;regen_pct:5", buff_2star_label: "+15% Max HP & +5% Regen/turn (1 fight)" },
    { recipe_id: "rec_sylvan_trail_mix", name: "Sylvan Trail Mix", board_tier: 1, difficulty: "Easy", is_starter: false, shop_cost_gold: 60, ing_1: "ing_forest_berries", ing_2: "ing_acorn_nut", ing_3: "ing_wild_honey", target_zone_width: 28, target_center_min: 30, target_center_max: 70, speed_temp: 1.00, speed_flip: 1.15, speed_season: 1.25, buff_2star_code: "speed_pct:15", buff_2star_label: "+15% Speed / Turn Order (1 fight)" },
    { recipe_id: "rec_mossback_broth", name: "Mossback Broth", board_tier: 1, difficulty: "Easy", is_starter: false, shop_cost_gold: 75, ing_1: "ing_glow_mushroom", ing_2: "ing_wild_herb", ing_3: "ing_spring_water", target_zone_width: 28, target_center_min: 30, target_center_max: 70, speed_temp: 1.00, speed_flip: 1.15, speed_season: 1.25, buff_2star_code: "def_pct:15;status_resist_poison_bleed:1", buff_2star_label: "+15% Defense & Poison/Bleed Resist (1 fight)" },
    { recipe_id: "rec_frostfin_chowder", name: "Frostfin Chowder", board_tier: 2, difficulty: "Easy-Medium", is_starter: false, shop_cost_gold: 120, ing_1: "ing_cave_fish", ing_2: "ing_frost_salt", ing_3: "ing_heavy_cream", target_zone_width: 23, target_center_min: 30, target_center_max: 70, speed_temp: 1.20, speed_flip: 1.35, speed_season: 1.50, buff_2star_code: "mag_atk_pct:18", buff_2star_label: "+18% Magic Attack (1 fight)" },
    { recipe_id: "rec_prism_jelly_tart", name: "Prism Jelly Tart", board_tier: 2, difficulty: "Easy-Medium", is_starter: false, shop_cost_gold: 140, ing_1: "ing_prism_berry", ing_2: "ing_glow_mushroom", ing_3: "ing_cave_sugar", target_zone_width: 23, target_center_min: 30, target_center_max: 70, speed_temp: 1.20, speed_flip: 1.35, speed_season: 1.50, buff_2star_code: "mag_def_pct:20;max_ap_pct:15", buff_2star_label: "+20% Magic Defense & +15% Mana/AP (1 fight)" },
    { recipe_id: "rec_glacier_root_roast", name: "Glacier Root Roast", board_tier: 2, difficulty: "Easy-Medium", is_starter: false, shop_cost_gold: 150, ing_1: "ing_rime_root", ing_2: "ing_beast_meat", ing_3: "ing_hearth_salt", target_zone_width: 23, target_center_min: 30, target_center_max: 70, speed_temp: 1.20, speed_flip: 1.35, speed_season: 1.50, buff_2star_code: "shield_pct:15", buff_2star_label: "+15% Shield / Barrier Strength (1 fight)" },
    { recipe_id: "rec_ember_seared_steak", name: "Ember-Seared Steak", board_tier: 3, difficulty: "Medium", is_starter: false, shop_cost_gold: 210, ing_1: "ing_prime_cut", ing_2: "ing_ember_pepper", ing_3: "ing_slag_butter", target_zone_width: 18, target_center_min: 30, target_center_max: 70, speed_temp: 1.45, speed_flip: 1.60, speed_season: 1.75, buff_2star_code: "phys_atk_pct:20", buff_2star_label: "+20% Physical Attack (1 fight)" },
    { recipe_id: "rec_magma_chili_bowl", name: "Magma Chili Bowl", board_tier: 3, difficulty: "Medium", is_starter: false, shop_cost_gold: 230, ing_1: "ing_ember_pepper", ing_2: "ing_ash_bean", ing_3: "ing_smoked_paprika", target_zone_width: 18, target_center_min: 30, target_center_max: 70, speed_temp: 1.45, speed_flip: 1.60, speed_season: 1.75, buff_2star_code: "crit_chance_pct:15", buff_2star_label: "+15% Crit Chance (1 fight)" },
    { recipe_id: "rec_obsidian_biscuit", name: "Obsidian Biscuit", board_tier: 3, difficulty: "Medium", is_starter: false, shop_cost_gold: 240, ing_1: "ing_iron_grain", ing_2: "ing_beast_meat", ing_3: "ing_slag_salt", target_zone_width: 18, target_center_min: 30, target_center_max: 70, speed_temp: 1.45, speed_flip: 1.60, speed_season: 1.75, buff_2star_code: "armor_pen_pct:20", buff_2star_label: "+20% Armor Penetration / Shred (1 fight)" },
    { recipe_id: "rec_sky_high_souffle", name: "Sky-High Souffle", board_tier: 4, difficulty: "Medium-Hard", is_starter: false, shop_cost_gold: 320, ing_1: "ing_cloud_egg", ing_2: "ing_heavy_cream", ing_3: "ing_sky_flour", target_zone_width: 14, target_center_min: 30, target_center_max: 70, speed_temp: 1.70, speed_flip: 1.85, speed_season: 2.00, buff_2star_code: "eva_pct:18;speed_pct:20", buff_2star_label: "+18% Evasion & +20% Speed (1 fight)" },
    { recipe_id: "rec_tempest_ramen", name: "Tempest Ramen", board_tier: 4, difficulty: "Medium-Hard", is_starter: false, shop_cost_gold: 350, ing_1: "ing_storm_kelp", ing_2: "ing_cloud_egg", ing_3: "ing_storm_soy", target_zone_width: 14, target_center_min: 30, target_center_max: 70, speed_temp: 1.70, speed_flip: 1.85, speed_season: 2.00, buff_2star_code: "crit_dmg_pct:25", buff_2star_label: "+25% Crit Damage (1 fight)" },
    { recipe_id: "rec_gilded_quail_glaze", name: "Gilded Quail Glaze", board_tier: 4, difficulty: "Medium-Hard", is_starter: false, shop_cost_gold: 375, ing_1: "ing_sky_fowl", ing_2: "ing_sun_honey", ing_3: "ing_wild_honey", target_zone_width: 14, target_center_min: 30, target_center_max: 70, speed_temp: 1.70, speed_flip: 1.85, speed_season: 2.00, buff_2star_code: "limit_charge_pct:25", buff_2star_label: "+25% Limit Break Charge Rate (1 fight)" },
    { recipe_id: "rec_astral_wellington", name: "Astral Wellington", board_tier: 5, difficulty: "Spicy", is_starter: false, shop_cost_gold: 500, ing_1: "ing_void_truffle", ing_2: "ing_prime_cut", ing_3: "ing_sky_flour", target_zone_width: 10, target_center_min: 30, target_center_max: 70, speed_temp: 1.95, speed_flip: 2.10, speed_season: 2.25, buff_2star_code: "all_dmg_pct:25", buff_2star_label: "+25% All Damage (1 fight)" },
    { recipe_id: "rec_singularity_sorbet", name: "Singularity Sorbet", board_tier: 5, difficulty: "Spicy", is_starter: false, shop_cost_gold: 540, ing_1: "ing_rift_berry", ing_2: "ing_frost_salt", ing_3: "ing_cave_sugar", target_zone_width: 10, target_center_min: 30, target_center_max: 70, speed_temp: 1.95, speed_flip: 2.10, speed_season: 2.25, buff_2star_code: "all_resist_pct:25;lifesteal_pct:10", buff_2star_label: "+25% All Resistances & +10% Lifesteal (1 fight)" },
    { recipe_id: "rec_sovereigns_feast", name: "Sovereign's Feast", board_tier: 5, difficulty: "Spicy", is_starter: false, shop_cost_gold: 650, ing_1: "ing_void_truffle", ing_2: "ing_sun_honey", ing_3: "ing_rift_spice", target_zone_width: 10, target_center_min: 30, target_center_max: 70, speed_temp: 1.95, speed_flip: 2.10, speed_season: 2.25, buff_2star_code: "all_stats_pct:20;auto_revive_hp_pct:50", buff_2star_label: "+20% All Stats & 1x Auto-Revive at 50% HP (1 fight)" }
  ];

  const STEPS = ["Temperature", "Flip", "Seasoning"];
  const STEP_SFX = ["sizzle", "flip", "season"];
  const STAR_MULT = { 0: 0, 1: 0.75, 2: 1.0, 3: 1.25 };

  let state = {
    open: false,
    selectedRecipeId: "rec_hearthwood_stew",
    selectedIngs: new Set(),
    phase: "select", // "select" | "minigame" | "result"
    stepIndex: 0,
    stars: 0,
    barValue: 0,
    barDir: 1,
    targetCenter: 50,
    targetWidth: 28,
    rafId: null,
    lastTs: 0,
    stepLocked: false
  };

  function getSave() {
    return window.saveData || window.GameState;
  }

  function ensureCookingSave(sd) {
    if (!sd) return null;
    if (!Array.isArray(sd.unlockedRecipes) || sd.unlockedRecipes.length === 0) {
      sd.unlockedRecipes = ["rec_hearthwood_stew"];
    }
    if (!sd.ingredients || typeof sd.ingredients !== "object") {
      sd.ingredients = {};
    }
    if (typeof sd.mimicFoodCount !== "number") {
      sd.mimicFoodCount = 0;
    }
    if (!sd.cookedDishes || typeof sd.cookedDishes !== "object") {
      sd.cookedDishes = {};
    }
    return sd;
  }

  function getRecipes() {
    const csv = window.GameData && window.GameData.tables && window.GameData.tables.recipes;
    if (Array.isArray(csv) && csv.length > 0) return csv;
    return FALLBACK_RECIPES;
  }

  function getIngredients() {
    const csv = window.GameData && window.GameData.tables && window.GameData.tables.ingredients;
    if (Array.isArray(csv) && csv.length > 0) return csv;
    return FALLBACK_INGREDIENTS;
  }

  function getIngredientMeta(ingId) {
    return getIngredients().find(i => i.ingredient_id === ingId) || { ingredient_id: ingId, name: ingId.replace(/^ing_/, "").replace(/_/g, " ") };
  }

  function getRecipeIngIds(r) {
    return [r.ing_1, r.ing_2, r.ing_3].filter(Boolean);
  }

  const RECIPE_SCROLL_ICON = "assets/ui/icons/icon_recipe_scroll.png";

  function getRecipeIconPath(recipeId) {
    if (!recipeId) return RECIPE_SCROLL_ICON;
    const foodSlug = String(recipeId).replace(/^rec_/, "food_");
    return `assets/consumables/${foodSlug}.png`;
  }

  function renderIconHtml(src, fallbackEmoji, className = "cook-icon-img") {
    return `<img src="${src}" class="${className}" alt="" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline';" /><span class="cook-icon-fallback" style="display:none;">${fallbackEmoji}</span>`;
  }


  function parseBuffCode(buffCode, mult = 1.0) {
    const out = {};
    if (!buffCode || mult <= 0) return out;
    String(buffCode).split(";").forEach(pair => {
      const [k, v] = pair.split(":");
      if (!k || v === undefined) return;
      const num = parseFloat(v);
      if (!Number.isNaN(num)) {
        out[k.trim()] = k.trim() === "status_resist_poison_bleed" ? num : Math.round(num * mult * 100) / 100;
      }
    });
    return out;
  }

  function getCookPassives() {
    if (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function") {
      return window.AchievementSystem.getEquippedCosmeticPassives().stats || {};
    }
    return {};
  }

  function stopLoop() {
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  function startBarLoop(recipe) {
    stopLoop();
    state.barValue = 0;
    state.barDir = 1;
    state.stepLocked = false;
    state.lastTs = performance.now();
    const minC = Number(recipe.target_center_min || 30);
    const maxC = Number(recipe.target_center_max || 70);
    state.targetCenter = minC + Math.random() * (maxC - minC);
    const cp = getCookPassives();
    const zoneBonus = Number(cp.cookZoneBonusPct || 0);
    state.targetWidth = Math.min(60, Number(recipe.target_zone_width || 28) * (1 + zoneBonus / 100));
    playCookSfx(STEP_SFX[state.stepIndex]);

    const speedKeys = ["speed_temp", "speed_flip", "speed_season"];
    let speed = Number(recipe[speedKeys[state.stepIndex]] || 1.0);
    const slowAll = Number(cp.cookSlowBarPct || 0);
    const slowBar3 = state.stepIndex === 2 ? Number(cp.cookSlowBar3Pct || 0) : 0;
    speed = speed * Math.max(0.4, 1 - (slowAll + slowBar3) / 100);
    const unitsPerSec = 82 * speed;

    function tick(now) {
      const dt = Math.min(0.05, (now - state.lastTs) / 1000);
      state.lastTs = now;
      state.barValue += state.barDir * unitsPerSec * dt;
      if (state.barValue >= 100) { state.barValue = 100; state.barDir = -1; }
      if (state.barValue <= 0) { state.barValue = 0; state.barDir = 1; }
      const needle = document.getElementById("cook-needle");
      if (needle) needle.style.left = `${state.barValue}%`;
      state.rafId = requestAnimationFrame(tick);
    }
    state.rafId = requestAnimationFrame(tick);
    render();
  }

  function handleBarTap() {
    if (state.stepLocked) return;
    state.stepLocked = true;
    const recipes = getRecipes();
    const recipe = recipes.find(r => r.recipe_id === state.selectedRecipeId) || recipes[0];
    if (!recipe) return;
    stopLoop();

    const half = state.targetWidth / 2;
    const hit = Math.abs(state.barValue - state.targetCenter) <= half;
    if (hit) {
      state.stars += 1;
      playCookSfx("hit");
    } else {
      playCookSfx("miss");
    }

    if (state.stepIndex < 2) {
      state.stepIndex += 1;
      setTimeout(() => startBarLoop(recipe), 220);
    } else {
      finishCooking(recipe);
    }
  }

  function finishCooking(recipe) {
    state.phase = "result";
    const sd = ensureCookingSave(getSave());
    const cp = getCookPassives();
    const notes = [];
    if (sd) {
      // Stormfeather: % chance to upgrade 1★/2★ dish by +1★
      if (state.stars >= 1 && state.stars < 3 && Number(cp.cookStarUpgradePct || 0) > 0) {
        if (Math.random() * 100 < Number(cp.cookStarUpgradePct)) {
          state.stars += 1;
          notes.push("Upgraded +1★!");
        }
      }

      const ingIds = getRecipeIngIds(recipe);
      // Gilded Hoard: % chance to refund all 3 on 3★ cook
      let refundedAll = false;
      if (state.stars === 3 && Number(cp.cookRefundAll3StarPct || 0) > 0 && Math.random() * 100 < Number(cp.cookRefundAll3StarPct)) {
        refundedAll = true;
        notes.push("All 3 ingredients refunded!");
      }
      if (!refundedAll) {
        ingIds.forEach(id => {
          sd.ingredients[id] = Math.max(0, Number(sd.ingredients[id] || 0) - 1);
        });
        // Caldera Ember / Whimsy Cute: % chance to refund 1 ingredient
        if (Number(cp.cookRefundPct || 0) > 0 && Math.random() * 100 < Number(cp.cookRefundPct)) {
          const pick = ingIds[Math.floor(Math.random() * ingIds.length)];
          if (pick) {
            sd.ingredients[pick] = (Number(sd.ingredients[pick]) || 0) + 1;
            notes.push(`Refunded ${getIngredientMeta(pick).name}!`);
          }
        }
      }

      // Mimic Maw: % chance for +1 bonus random ingredient on any cook
      if (Number(cp.cookBonusIngPct || 0) > 0 && Math.random() * 100 < Number(cp.cookBonusIngPct)) {
        const allIng = getIngredients();
        if (allIng.length > 0) {
          const bonus = allIng[Math.floor(Math.random() * allIng.length)];
          sd.ingredients[bonus.ingredient_id] = (Number(sd.ingredients[bonus.ingredient_id]) || 0) + 1;
          notes.push(`Bonus ${bonus.name}!`);
        }
      }

      if (!sd.inventory) sd.inventory = { consumables: {}, weapons: [], armor: [], relics: [], cookedMeals: {} };
      if (!sd.inventory.cookedMeals || typeof sd.inventory.cookedMeals !== "object") sd.inventory.cookedMeals = {};

      if (state.stars === 0) {
        playCookSfx("burnt");
        sd.mimicFoodCount = (sd.mimicFoodCount || 0) + 1;
        const messKey = "meal_charred_mess";
        const curMess = sd.inventory.cookedMeals[messKey] || {
          key: messKey,
          recipeId: "food_charred_mess",
          name: "Charred Mess",
          stars: 0,
          qty: 0,
          multiplier: 0,
          buffCode: "",
          stats: {},
          label: "0★ Burnt Dish — Toss to a Gilded Mimic or discard!",
          fightsRemaining: 0
        };
        curMess.qty = Number(curMess.qty || 0) + 1;
        sd.inventory.cookedMeals[messKey] = curMess;
        notes.push("Stored Charred Mess in Bag!");
      } else {
        playCookSfx(state.stars === 3 ? "perfect" : "hit");
        let mult = STAR_MULT[state.stars] || 1.0;
        const potencyPct = Number(cp.cookBuffPotencyPct || 0) + (state.stars === 3 ? Number(cp.cook3StarPotencyPct || 0) : 0);
        if (potencyPct > 0) mult = Math.round(mult * (1 + potencyPct / 100) * 1000) / 1000;
        const extraFights = state.stars === 3 ? Number(cp.cook3StarExtraFight || 0) : 0;
        const totalFights = 1 + extraFights;
        if (extraFights > 0) notes.push(`Lasts ${totalFights} fights when eaten!`);
        // Track Dish Card unlock on first 1★+ cook
        const isFirstCook = !sd.cookedDishes[recipe.recipe_id];
        const prev = sd.cookedDishes[recipe.recipe_id] || { bestStars: 0, timesCooked: 0 };
        sd.cookedDishes[recipe.recipe_id] = {
          bestStars: Math.max(Number(prev.bestStars || 0), state.stars),
          timesCooked: Number(prev.timesCooked || 0) + 1
        };
        if (isFirstCook) {
          notes.push(`New Dish Card: ${recipe.name}!`);
        }
        const mealKey = `meal_${recipe.recipe_id}_${state.stars}`;
        const existingMeal = sd.inventory.cookedMeals[mealKey];
        const scaledStats = parseBuffCode(recipe.buff_2star_code, mult);
        sd.inventory.cookedMeals[mealKey] = {
          key: mealKey,
          recipeId: recipe.recipe_id,
          name: recipe.name,
          stars: state.stars,
          qty: Number((existingMeal && existingMeal.qty) || 0) + 1,
          multiplier: mult,
          buffCode: recipe.buff_2star_code,
          stats: scaledStats,
          label: recipe.buff_2star_label,
          fightsRemaining: totalFights
        };
        notes.push(`Added ${recipe.name} (${"★".repeat(state.stars)}) to Bag!`);
      }
      if (notes.length > 0 && typeof window.showToast === "function") {
        window.showToast(`🍳 ${notes.join(" • ")}`);
      }
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
      if (typeof window.updateBoardHud === "function") window.updateBoardHud();
    }
    render();
  }

  function ensureModal() {
    let modal = document.getElementById("modal-cooking");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "modal-cooking";
      modal.className = "cook-fullscreen-modal hidden";
      const shell = document.getElementById("game-shell") || document.body;
      shell.appendChild(modal);
    }
    return modal;
  }

  function render() {
    const modal = ensureModal();
    const sd = ensureCookingSave(getSave());
    const recipes = getRecipes();
    const unlockedIds = (sd && sd.unlockedRecipes) || ["rec_hearthwood_stew"];
    const unlocked = recipes.filter(r => unlockedIds.includes(r.recipe_id));
    const recipe = unlocked.find(r => r.recipe_id === state.selectedRecipeId) || unlocked[0] || recipes[0];
    if (recipe) state.selectedRecipeId = recipe.recipe_id;

    let bodyHtml = "";
    if (state.phase === "select") {
      const reqIds = getRecipeIngIds(recipe);
      const hasAll = reqIds.every(id => Number((sd && sd.ingredients && sd.ingredients[id]) || 0) > 0);
      const allSelected = reqIds.every(id => state.selectedIngs.has(id));
      const canCook = hasAll && allSelected;
      const activeBuffHtml = sd && sd.activeMealBuff
        ? `<div class="cook-active-banner" style="display:flex;align-items:center;gap:8px;">${renderIconHtml(getRecipeIconPath(sd.activeMealBuff.recipeId), "🍲", "cook-banner-icon")}<span>Active Buff: <strong>${sd.activeMealBuff.name}</strong> (${"★".repeat(sd.activeMealBuff.stars)}) — ${sd.activeMealBuff.label}</span></div>`
        : "";

      bodyHtml = `
        ${activeBuffHtml}
        <div class="cook-card">
          <div class="cook-section-title">Unlocked Recipes (${unlocked.length}/${recipes.length})</div>
          <div class="cook-recipe-list">
            ${unlocked.map(r => `
              <button type="button" class="cook-recipe-btn ${r.recipe_id === recipe.recipe_id ? "active" : ""}" data-rec="${r.recipe_id}">
                <div class="cook-rec-row">
                  ${renderIconHtml(getRecipeIconPath(r.recipe_id), "🍲", "cook-rec-icon")}
                  <div>
                    <div class="cook-rec-name">${r.name}</div>
                    <div class="cook-rec-meta">Board ${r.board_tier} • ${r.difficulty}</div>
                  </div>
                </div>
              </button>
            `).join("")}
          </div>
        </div>
        <div class="cook-card">
          <div class="cook-section-title">${recipe.name}</div>
          <div class="cook-rec-buff">${recipe.buff_2star_label}</div>
          <div class="cook-ing-hint">Tap all 3 ingredients below to prep the pot:</div>
          <div class="cook-ing-row">
            ${reqIds.map(id => {
              const meta = getIngredientMeta(id);
              const count = Number((sd && sd.ingredients && sd.ingredients[id]) || 0);
              const sel = state.selectedIngs.has(id);
              return `
                <button type="button" class="cook-ing-box ${sel ? "selected" : ""} ${count <= 0 ? "missing" : ""}" data-ing="${id}">
                  <div class="cook-ing-name">${meta.name}</div>
                  <div class="cook-ing-qty">Owned: ${count}</div>
                </button>
              `;
            }).join("")}
          </div>
        </div>
        <button type="button" id="cook-begin-btn" class="title-btn gold cook-action-btn" ${canCook ? "" : "disabled"}>
          ${canCook ? "🔥 BEGIN COOKING" : (hasAll ? "SELECT ALL 3 INGREDIENTS" : "MISSING INGREDIENTS")}
        </button>
      `;
    } else if (state.phase === "minigame") {
      const leftPct = state.targetCenter - state.targetWidth / 2;
      bodyHtml = `
        <div class="cook-card cook-stage-card">
          <div class="cook-stars">${"★".repeat(state.stars)}${"☆".repeat(3 - state.stars)}</div>
          <div class="cook-step-label">Step ${state.stepIndex + 1}/3: ${STEPS[state.stepIndex]}</div>
          <div class="cook-bar-wrap">
            <div class="cook-target-zone" style="left:${leftPct}%;width:${state.targetWidth}%;"></div>
            <div id="cook-needle" class="cook-needle" style="left:${state.barValue}%;"></div>
          </div>
          <button type="button" id="cook-tap-btn" class="title-btn gold cook-action-btn">TAP! (${STEPS[state.stepIndex]})</button>
        </div>
      `;
    } else {
      const title = state.stars === 0 ? "Charred Mess" : state.stars === 1 ? "Burnt" : state.stars === 2 ? "Well-Done" : "Perfect!";
      const desc = state.stars === 0
        ? "0/3 Stars — Stored in your Bag as Mimic food!"
        : `${state.stars}/3 Stars — Stored in your Bag! Use it from Bag → Consumables whenever you're ready: ${recipe.buff_2star_label} (×${STAR_MULT[state.stars]} strength)`;
      bodyHtml = `
        <div class="cook-card cook-stage-card">
          <div class="cook-result-icon-wrap">
            ${renderIconHtml(state.stars === 0 ? "assets/consumables/food_charred_mess.png" : getRecipeIconPath(recipe.recipe_id), state.stars === 0 ? "💀" : "🍲", "cook-result-icon")}
          </div>
          <div class="cook-stars">${"★".repeat(state.stars)}${"☆".repeat(3 - state.stars)}</div>
          <h2 class="cook-result-title">${title} — ${recipe.name}</h2>
          <p class="cook-result-desc">${desc}</p>
          <button type="button" id="cook-done-btn" class="title-btn gold cook-action-btn">DONE</button>
        </div>
      `;
    }

    modal.innerHTML = `
      <div class="cook-header">
        <span style="display:inline-flex;align-items:center;gap:6px;">${renderIconHtml(RECIPE_SCROLL_ICON, "🍳", "cook-header-icon")} HEARTH KITCHEN</span>
        <button type="button" id="cook-close-btn" class="modal-close-btn">✕</button>
      </div>
      <div class="cook-body">${bodyHtml}</div>
    `;

    modal.querySelector("#cook-close-btn").onclick = close;
    modal.querySelectorAll("[data-rec]").forEach(btn => {
      btn.onclick = () => {
        state.selectedRecipeId = btn.dataset.rec;
        state.selectedIngs.clear();
        render();
      };
    });
    modal.querySelectorAll("[data-ing]").forEach(box => {
      box.onclick = () => {
        const id = box.dataset.ing;
        const count = Number((sd && sd.ingredients && sd.ingredients[id]) || 0);
        if (count <= 0) {
          if (typeof window.showToast === "function") window.showToast("You don't own that ingredient yet!");
          return;
        }
        if (state.selectedIngs.has(id)) state.selectedIngs.delete(id);
        else state.selectedIngs.add(id);
        render();
      };
    });
    const beginBtn = modal.querySelector("#cook-begin-btn");
    if (beginBtn) {
      beginBtn.onclick = () => {
        state.phase = "minigame";
        state.stepIndex = 0;
        state.stars = 0;
        startBarLoop(recipe);
      };
    }
    const tapBtn = modal.querySelector("#cook-tap-btn");
    if (tapBtn) tapBtn.onclick = handleBarTap;
    const doneBtn = modal.querySelector("#cook-done-btn");
    if (doneBtn) {
      doneBtn.onclick = () => {
        state.phase = "select";
        state.selectedIngs.clear();
        render();
      };
    }
  }

  function open() {
    ensureCookingSave(getSave());
    state.open = true;
    state.phase = "select";
    state.selectedIngs.clear();
    playCookSfx("open");
    const modal = ensureModal();
    modal.classList.remove("hidden");
    modal.style.display = "flex";
    render();
  }

  function close() {
    stopLoop();
    state.open = false;
    const modal = ensureModal();
    modal.classList.add("hidden");
    modal.style.display = "none";
  }

  function getActiveBuff() {
    const sd = getSave();
    return (sd && sd.activeMealBuff) || null;
  }

  function consumeFightBuff() {
    const sd = getSave();
    if (sd && sd.activeMealBuff) {
      const cp = getCookPassives();
      if (Number(cp.cookBuffPersistPct || 0) > 0 && Math.random() * 100 < Number(cp.cookBuffPersistPct)) {
        if (typeof window.showToast === "function") window.showToast("🍽️ Your meal buff persisted!");
        return;
      }
      sd.activeMealBuff.fightsRemaining = Number(sd.activeMealBuff.fightsRemaining || 1) - 1;
      if (sd.activeMealBuff.fightsRemaining <= 0) {
        delete sd.activeMealBuff;
      }
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    }
  }

  return {
    open,
    close,
    render,
    getRecipes,
    getIngredients,
    getActiveBuff,
    consumeFightBuff,
    getRecipeIconPath,
    recipeScrollIcon: RECIPE_SCROLL_ICON,
    sfxMap: COOK_SFX
  };
})();

window.CookingSystem = CookingSystem;
