// combat.js — GDD v6.7 Step 4: 1d20 Dual-Crit Engine, 14 Statuses, 12 Limit Breaks,
// Live CSV Schema Alignment (arenas, enemies, enemy_abilities, status_effects),
// LootSystem & Boss Cutscene Bridges, Wipe Save Persistence, and Click-to-Target Selection.

window.CombatSystem = (function() {
  var state = {
    active: false,
    type: "BATTLE",
    boardId: 1,
    tileId: 1,
    arena: null,
    enemies: [],
    heroes: [],
    turnQueue: [],
    turnIndex: 0,
    round: 1,
    selectedTargetIdx: 0,
    pendingAction: null,
    locked: false,
    onComplete: null
  };

  function getTable(name) {
    return (window.GameDB && window.GameDB.tables && window.GameDB.tables[name]) || [];
  }

  function norm(val) {
    return String(val || "").trim().toLowerCase();
  }

  function splitList(raw) {
    if (!raw) return [];
    return String(raw)
      .split(/[|,;/]+/)
      .map(function(s) { return s.trim(); })
      .filter(Boolean);
  }

  // --- Fix #1: arenas.csv Schema Alignment (board_index, favored_elements, opposed_elements, bg_asset) ---
  function pickArenaForBoard(boardId) {
    var arenas = getTable("arenas");
    var bId = Number(boardId) || 1;
    var pool = arenas.filter(function(r) {
      var rowBoard = Number(r.board_index !== undefined ? r.board_index : r.board);
      return rowBoard === bId;
    });
    if (!pool.length) pool = arenas;

    var chosen = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
    if (!chosen) {
      return {
        arena_id: "ARENA_B" + bId + "_01",
        arena_name: "Verdant Clearing",
        board_index: bId,
        favored_elements: ["Earth"],
        opposed_elements: ["Fire"],
        field_bonus_pct: 15,
        field_penalty_pct: 15,
        bg_asset: "assets/arenas/arena_b" + bId + "_01.png"
      };
    }

    var bgRaw = String(chosen.bg_asset || chosen.bg_image || "").trim();
    if (bgRaw && bgRaw.indexOf("/") === -1) {
      bgRaw = "assets/arenas/" + bgRaw;
    }

    return {
      arena_id: chosen.arena_id || chosen.id || ("ARENA_B" + bId + "_01"),
      arena_name: chosen.arena_name || chosen.name || "Elemental Arena",
      board_index: Number(chosen.board_index !== undefined ? chosen.board_index : bId),
      favored_elements: splitList(chosen.favored_elements || chosen.field_element),
      opposed_elements: splitList(chosen.opposed_elements),
      field_bonus_pct: Number(chosen.field_bonus_pct !== undefined ? chosen.field_bonus_pct : 15),
      field_penalty_pct: Number(chosen.field_penalty_pct !== undefined ? chosen.field_penalty_pct : 15),
      bg_asset: bgRaw || ("assets/arenas/arena_b" + bId + "_01.png")
    };
  }

  // --- Fix #2: enemies.csv & enemy_abilities.csv Schema Alignment ---
  function getEnemyAbilities(enemyRow) {
    var allAbilities = getTable("enemy_abilities");
    var eId = norm(enemyRow.enemy_id || enemyRow.id);
    var explicitIds = splitList(enemyRow.ability_ids || enemyRow.abilities);

    var matched = allAbilities.filter(function(ab) {
      var abId = norm(ab.ability_id || ab.id);
      var ownerId = norm(ab.enemy_id);
      if (explicitIds.length && explicitIds.some(function(x) { return norm(x) === abId; })) return true;
      return eId && ownerId === eId;
    });

    return matched.map(function(ab) {
      return {
        ability_id: ab.ability_id || ab.id || "eab_basic",
        ability_name: ab.ability_name || ab.name || "Feral Strike",
        element: ab.element || enemyRow.primary_element || "Physical",
        damage_type: ab.damage_type || "Physical",
        damage_mult: Number(ab.damage_mult !== undefined ? ab.damage_mult : (ab.power_mult || 1.15)),
        target_type: ab.target_type || "Single Enemy",
        status_id: ab.status_id || ab.inflict_status || "",
        status_chance: Number(ab.status_chance !== undefined ? ab.status_chance : 35),
        cooldown_rounds: Number(ab.cooldown_rounds !== undefined ? ab.cooldown_rounds : (ab.cooldown || 0)),
        cdRemaining: 0
      };
    });
  }

  function scaleEnemyStats(row, boardId, encounterType) {
    var partyLvl = Math.max(1, (window.gameState && (window.gameState.level || window.gameState.partyLevel)) || 1);
    var tier = norm(row.enemy_tier || row.tier || "normal");
    var isBoss = encounterType === "BOSS" || tier === "boss";
    var isElite = encounterType === "ELITE" || tier === "elite";
    var isMimic = encounterType === "MIMIC" || tier === "mimic";

    var lvlScale = 1 + (partyLvl - 1) * 0.14 + Math.pow(Math.max(0, boardId - 1), 1.35) * 0.18;
    var tierMult = isBoss ? 2.15 : (isElite ? 1.45 : (isMimic ? 1.35 : 1.0));

    var baseHp = Number(row.base_hp || row.hp || 95);
    var baseAtk = Number(row.base_atk || row.atk || 16);
    var baseDef = Number(row.base_def || row.def || 8);
    var baseMres = Number(row.base_mres !== undefined ? row.base_mres : (row.base_mdef || 8));
    var baseSpd = Number(row.base_spd || row.spd || 12);

    var maxHp = Math.max(25, Math.round(baseHp * lvlScale * tierMult));
    var spriteRaw = String(row.sprite_asset || row.sprite || "").trim();
    if (spriteRaw && spriteRaw.indexOf("/") === -1) {
      spriteRaw = "assets/enemies/" + spriteRaw;
    }

    return {
      uid: (row.enemy_id || row.id || "mob") + "_" + Math.random().toString(36).slice(2, 6),
      enemy_id: row.enemy_id || row.id || "ENM_UNKNOWN",
      name: row.enemy_name || row.name || "Wild Fiend",
      enemy_tier: isBoss ? "Boss" : (isElite ? "Elite" : (isMimic ? "Mimic" : "Normal")),
      primary_element: row.primary_element || row.element || "Neutral",
      weakness: row.weakness || "",
      resistance: row.resistance || "",
      hp: maxHp,
      maxHp: maxHp,
      atk: Math.max(5, Math.round(baseAtk * (1 + (partyLvl - 1) * 0.1) * (isBoss ? 1.35 : (isElite ? 1.18 : 1.0)))),
      def: Math.max(2, Math.round(baseDef * (1 + (partyLvl - 1) * 0.08))),
      mres: Math.max(2, Math.round(baseMres * (1 + (partyLvl - 1) * 0.08))),
      spd: Math.max(4, Math.round(baseSpd + Math.floor(partyLvl * 0.4))),
      base_xp: Number(row.base_xp !== undefined ? row.base_xp : (isBoss ? 180 : 35)),
      base_rubies: Number(row.base_rubies !== undefined ? row.base_rubies : (isBoss ? 120 : 20)),
      drop_table_id: row.drop_table_id || (isBoss ? ("DROP_B" + boardId + "_BOSS") : ("DROP_B" + boardId + "_MOB")),
      intro_video: row.intro_video || "",
      victory_video: row.victory_video || "",
      sprite_asset: spriteRaw || "assets/enemies/enemy_placeholder.png",
      abilities: getEnemyAbilities(row),
      statuses: [],
      isEnemy: true
    };
  }

  function pickEnemiesForEncounter(boardId, encounterType, explicitIds) {
    var allEnemies = getTable("enemies");
    var bId = Number(boardId) || 1;
    var upperType = String(encounterType || "BATTLE").toUpperCase();
    var selectedRows = [];

    if (Array.isArray(explicitIds) && explicitIds.length && allEnemies.length) {
      explicitIds.forEach(function(id) {
        var found = allEnemies.find(function(r) {
          return norm(r.enemy_id || r.id) === norm(id);
        });
        if (found) selectedRows.push(found);
      });
    }

    if (!selectedRows.length && allEnemies.length) {
      var boardPool = allEnemies.filter(function(r) {
        return Number(r.board_index !== undefined ? r.board_index : r.board) === bId;
      });
      if (!boardPool.length) boardPool = allEnemies;

      if (upperType === "BOSS") {
        var bosses = boardPool.filter(function(r) { return norm(r.enemy_tier || r.tier) === "boss"; });
        if (bosses.length) selectedRows.push(bosses[0]);
      } else if (upperType === "MIMIC") {
        var mimics = allEnemies.filter(function(r) {
          return norm(r.enemy_tier || r.tier) === "mimic" || norm(r.enemy_name || r.name).indexOf("mimic") !== -1;
        });
        if (mimics.length) {
          selectedRows.push(mimics[0]);
        } else {
          selectedRows.push({
            enemy_id: "ENM_MIMIC_B" + bId,
            enemy_name: "Astral Treasure Mimic",
            enemy_tier: "Mimic",
            primary_element: "Dark",
            base_hp: 135 + bId * 45,
            base_atk: 20 + bId * 6,
            base_def: 12 + bId * 3,
            base_mres: 12 + bId * 3,
            base_spd: 15,
            base_xp: 65 * bId,
            base_rubies: 55 * bId,
            drop_table_id: "DROP_CHEST",
            sprite_asset: "assets/enemies/enemy_mimic.png"
          });
        }
      } else {
        var normals = boardPool.filter(function(r) {
          var t = norm(r.enemy_tier || r.tier);
          return t !== "boss" && t !== "mimic";
        });
        if (!normals.length) normals = boardPool;
        var count = upperType === "ELITE" ? 2 : (Math.random() < 0.45 ? 2 : 1);
        for (var i = 0; i < count; i++) {
          selectedRows.push(normals[Math.floor(Math.random() * normals.length)]);
        }
      }
    }

    if (!selectedRows.length) {
      selectedRows.push({
        enemy_id: "ENM_FALLBACK_B" + bId,
        enemy_name: upperType === "BOSS" ? "Realm Guardian" : "Wild Stalker",
        enemy_tier: upperType === "BOSS" ? "Boss" : "Normal",
        primary_element: "Earth",
        base_hp: 110 + bId * 40,
        base_atk: 16 + bId * 5,
        base_def: 9 + bId * 2,
        base_mres: 9 + bId * 2,
        base_spd: 12,
        base_xp: 40 * bId,
        base_rubies: 25 * bId,
        drop_table_id: "DROP_B" + bId + "_MOB",
        sprite_asset: "assets/enemies/enemy_placeholder.png"
      });
    }

    return selectedRows.map(function(r) {
      return scaleEnemyStats(r, bId, upperType);
    });
  }

  // --- Fix #3: status_effects.csv Schema Alignment (status_id, status_name, category, default_duration, boss_cap) ---
  function getStatusMeta(statusKey) {
    var table = getTable("status_effects");
    var needle = norm(statusKey);
    var row = table.find(function(r) {
      return norm(r.status_id || r.id) === needle || norm(r.status_name || r.name) === needle;
    });

    if (!row) {
      return {
        status_id: statusKey || "STS_DOT",
        status_name: statusKey || "Afflicted",
        category: "Debuff",
        default_duration: 2,
        formula_or_effect: "5% Max HP DoT per turn",
        boss_cap: "5% Max HP"
      };
    }

    return {
      status_id: row.status_id || row.id || statusKey,
      status_name: row.status_name || row.name || statusKey,
      category: row.category || row.type || "Debuff",
      default_duration: Math.max(1, Number(row.default_duration !== undefined ? row.default_duration : (row.duration || 2))),
      formula_or_effect: row.formula_or_effect || row.effect || "",
      boss_cap: row.boss_cap || ""
    };
  }

  function applyStatusToUnit(target, statusKey, durationOverride) {
    if (!target || target.hp <= 0 || !statusKey) return;
    var meta = getStatusMeta(statusKey);
    var dur = Math.max(1, Number(durationOverride || meta.default_duration || 2));
    if (!Array.isArray(target.statuses)) target.statuses = [];

    var existing = target.statuses.find(function(s) { return norm(s.status_id) === norm(meta.status_id); });
    if (existing) {
      existing.turns = Math.max(existing.turns, dur);
    } else {
      target.statuses.push({
        status_id: meta.status_id,
        status_name: meta.status_name,
        category: meta.category,
        turns: dur,
        formula_or_effect: meta.formula_or_effect,
        boss_cap: meta.boss_cap
      });
    }
    logCombat(target.name + " is afflicted with [" + meta.status_name + "] (" + dur + "t)!");
  }

  function processTurnStartStatuses(unit) {
    if (!unit || unit.hp <= 0 || !Array.isArray(unit.statuses) || !unit.statuses.length) {
      return { skipTurn: false };
    }
    var skipTurn = false;
    var isBoss = norm(unit.enemy_tier) === "boss";

    unit.statuses.forEach(function(st) {
      var idLow = norm(st.status_id + " " + st.status_name + " " + st.formula_or_effect);
      if (idLow.indexOf("burn") !== -1 || idLow.indexOf("poison") !== -1 || idLow.indexOf("bleed") !== -1 || idLow.indexOf("irradiate") !== -1 || idLow.indexOf("dot") !== -1) {
        var rawDot = Math.max(4, Math.round(unit.maxHp * 0.06));
        var bossCap = Math.max(5, Math.round(unit.maxHp * 0.05));
        var dmg = isBoss ? Math.min(rawDot, bossCap) : rawDot;
        unit.hp = Math.max(0, unit.hp - dmg);
        logCombat(unit.name + " takes " + dmg + " " + st.status_name + " damage!");
      }
      if (idLow.indexOf("regen") !== -1 || idLow.indexOf("hot") !== -1) {
        var heal = Math.max(5, Math.round(unit.maxHp * 0.08));
        unit.hp = Math.min(unit.maxHp, unit.hp + heal);
        logCombat(unit.name + " recovers " + heal + " HP from " + st.status_name + ".");
      }
      if (idLow.indexOf("stun") !== -1 || idLow.indexOf("freeze") !== -1 || idLow.indexOf("frozen") !== -1 || idLow.indexOf("sleep") !== -1) {
        skipTurn = true;
        logCombat(unit.name + " is immobilized by " + st.status_name + "!");
      }
      st.turns -= 1;
    });

    unit.statuses = unit.statuses.filter(function(st) { return st.turns > 0; });
    return { skipTurn: skipTurn };
  }

  // --- Damage & Field Modifier Math ---
  function getFieldMultiplier(element) {
    if (!state.arena || !element) return 1.0;
    var el = norm(element);
    var favored = (state.arena.favored_elements || []).map(norm);
    var opposed = (state.arena.opposed_elements || []).map(norm);
    if (favored.indexOf(el) !== -1) {
      return 1 + (Number(state.arena.field_bonus_pct || 15) / 100);
    }
    if (opposed.indexOf(el) !== -1) {
      return Math.max(0.5, 1 - (Number(state.arena.field_penalty_pct || 15) / 100));
    }
    return 1.0;
  }

  function rollD20Attack(attacker, defender, opts) {
    var cfg = Object.assign({ mult: 1.0, element: attacker.element || attacker.primary_element || "Physical", isMagic: false }, opts || {});
    var d20 = Math.floor(Math.random() * 20) + 1;
    var isCrit = d20 >= 19;
    var isGlance = d20 === 1;

    var offStat = cfg.isMagic ? (attacker.int || attacker.atk || 15) : (attacker.atk || 15);
    var defStat = cfg.isMagic ? (defender.mres || defender.def || 8) : (defender.def || 8);

    var baseDmg = Math.max(3, (offStat * cfg.mult) - (defStat * 0.45));
    var fieldMult = getFieldMultiplier(cfg.element);
    var critMult = isCrit ? 1.75 : (isGlance ? 0.65 : 1.0);
    var variance = 0.92 + Math.random() * 0.16;

    var finalDmg = Math.max(1, Math.round(baseDmg * fieldMult * critMult * variance));
    return {
      damage: finalDmg,
      d20: d20,
      isCrit: isCrit,
      isGlance: isGlance,
      fieldMult: fieldMult
    };
  }

  // --- Combat Log & Portrait UI Rendering ---
  function logCombat(msg) {
    var logEl = document.getElementById("combat-log") || document.getElementById("combat-feed");
    if (!logEl) return;
    var line = document.createElement("div");
    line.className = "combat-log-line";
    line.textContent = msg;
    logEl.appendChild(line);
    logEl.scrollTop = logEl.scrollHeight;
  }

  function getAliveEnemies() {
    return state.enemies.filter(function(e) { return e.hp > 0; });
  }

  function getAliveHeroes() {
    return state.heroes.filter(function(h) { return h.hp > 0; });
  }

  function getCurrentActor() {
    return state.turnQueue[state.turnIndex] || null;
  }

  function ensureValidEnemyTarget() {
    if (state.enemies[state.selectedTargetIdx] && state.enemies[state.selectedTargetIdx].hp > 0) {
      return state.selectedTargetIdx;
    }
    var idx = state.enemies.findIndex(function(e) { return e.hp > 0; });
    state.selectedTargetIdx = idx >= 0 ? idx : 0;
    return state.selectedTargetIdx;
  }

  // --- Fix #10: Click-to-Target Selection on Enemy & Hero Slots ---
  function selectTargetUnit(isEnemySlot, idx) {
    if (state.locked) return;
    if (state.pendingAction && state.pendingAction.targetScope === "ALLY" && !isEnemySlot) {
      var ally = state.heroes[idx];
      if (!ally) return;
      var action = state.pendingAction;
      state.pendingAction = null;
      executePendingTargetedAction(action, ally);
      return;
    }

    if (isEnemySlot && state.enemies[idx] && state.enemies[idx].hp > 0) {
      state.selectedTargetIdx = idx;
      if (state.pendingAction && state.pendingAction.targetScope === "ENEMY") {
        var enemyAction = state.pendingAction;
        state.pendingAction = null;
        executePendingTargetedAction(enemyAction, state.enemies[idx]);
        return;
      }
      renderCombatUI();
    }
  }

  function renderCombatUI() {
    var combatEl = document.getElementById("ui-combat");
    if (!combatEl) return;

    if (state.arena && state.arena.bg_asset) {
      combatEl.style.backgroundImage = "url('" + state.arena.bg_asset + "')";
      combatEl.style.backgroundSize = "cover";
      combatEl.style.backgroundPosition = "center";
    }

    var arenaTitle = document.getElementById("combat-arena-name");
    if (arenaTitle && state.arena) {
      var favText = state.arena.favored_elements.length ? (" | +" + state.arena.field_bonus_pct + "% " + state.arena.favored_elements.join("/")) : "";
      arenaTitle.textContent = state.arena.arena_name + favText;
    }

    var turnBanner = document.getElementById("combat-turn-banner");
    var actor = getCurrentActor();
    if (turnBanner) {
      if (state.pendingAction) {
        turnBanner.textContent = state.pendingAction.promptText || "Tap a target!";
      } else if (actor) {
        turnBanner.textContent = "Round " + state.round + " • " + actor.name + "'s Turn";
      }
    }

    ensureValidEnemyTarget();

    // Render Enemies
    var enemyZone = document.getElementById("combat-enemies");
    if (enemyZone) {
      enemyZone.innerHTML = "";
      state.enemies.forEach(function(en, idx) {
        var slot = document.createElement("div");
        var isTargeted = idx === state.selectedTargetIdx && en.hp > 0;
        var awaitingEnemyPick = state.pendingAction && state.pendingAction.targetScope === "ENEMY" && en.hp > 0;
        slot.className = "enemy-slot" + (en.hp <= 0 ? " defeated" : "") + (isTargeted ? " targeted" : "") + (awaitingEnemyPick ? " targetable-pulse" : "");
        slot.style.cursor = en.hp > 0 ? "pointer" : "default";

        var hpPct = Math.max(0, Math.min(100, Math.round((en.hp / Math.max(1, en.maxHp)) * 100)));
        var statusTags = (en.statuses || []).map(function(s) {
          return '<span class="status-pill">' + s.status_name + " (" + s.turns + ")</span>";
        }).join("");

        slot.innerHTML =
          '<div class="enemy-name-bar">' +
            '<span class="enemy-name">' + en.name + '</span>' +
            '<span class="enemy-el-tag">' + en.primary_element + '</span>' +
          '</div>' +
          '<div class="enemy-hp-wrap"><div class="enemy-hp-fill" style="width:' + hpPct + '%"></div></div>' +
          '<div class="enemy-hp-text">' + en.hp + ' / ' + en.maxHp + ' HP</div>' +
          '<img class="enemy-sprite" src="' + en.sprite_asset + '" alt="' + en.name + '" onerror="this.style.opacity=\'0.35\'">' +
          '<div class="status-row">' + statusTags + '</div>';

        slot.addEventListener("click", function() {
          selectTargetUnit(true, idx);
        });
        enemyZone.appendChild(slot);
      });
    }

    // Render Heroes
    var partyZone = document.getElementById("combat-party");
    if (partyZone) {
      partyZone.innerHTML = "";
      state.heroes.forEach(function(hero, idx) {
        var isActiveTurn = actor && !actor.isEnemy && actor.id === hero.id;
        var awaitingAllyPick = state.pendingAction && state.pendingAction.targetScope === "ALLY";
        var card = document.createElement("div");
        card.className = "hero-slot" + (hero.hp <= 0 ? " ko" : "") + (isActiveTurn ? " active-turn" : "") + (awaitingAllyPick ? " targetable-pulse" : "");
        if (awaitingAllyPick) card.style.cursor = "pointer";

        var hpPct = Math.max(0, Math.min(100, Math.round((hero.hp / Math.max(1, hero.maxHp)) * 100)));
        var mpPct = Math.max(0, Math.min(100, Math.round((hero.mp / Math.max(1, hero.maxMp)) * 100)));
        var lbPct = Math.max(0, Math.min(100, Math.round(hero.limitGauge || 0)));
        var statusTags = (hero.statuses || []).map(function(s) {
          return '<span class="status-pill">' + s.status_name + " (" + s.turns + ")</span>";
        }).join("");

        card.innerHTML =
          '<div class="hero-card-top">' +
            '<span class="hero-card-name">' + hero.name + '</span>' +
            '<span class="hero-card-el">' + hero.element + '</span>' +
          '</div>' +
          '<div class="bar-mini hp"><div style="width:' + hpPct + '%"></div></div>' +
          '<div class="bar-label">HP ' + hero.hp + '/' + hero.maxHp + '</div>' +
          '<div class="bar-mini mp"><div style="width:' + mpPct + '%"></div></div>' +
          '<div class="bar-label">MP ' + hero.mp + '/' + hero.maxMp + '</div>' +
          '<div class="bar-mini lb"><div style="width:' + lbPct + '%"></div></div>' +
          '<div class="bar-label">LB ' + lbPct + '%</div>' +
          '<div class="status-row">' + statusTags + '</div>';

        card.addEventListener("click", function() {
          selectTargetUnit(false, idx);
        });
        partyZone.appendChild(card);
      });
    }

    renderCommandDock();
  }

  function renderCommandDock() {
    var dock = document.getElementById("combat-commands");
    if (!dock) return;
    var actor = getCurrentActor();
    var isHeroTurn = actor && !actor.isEnemy && actor.hp > 0 && !state.locked;

    dock.innerHTML = "";
    if (!isHeroTurn) {
      dock.innerHTML = '<div class="combat-wait-msg">' + (state.locked ? "Resolving..." : "Enemy Turn...") + '</div>';
      return;
    }

    if (state.pendingAction) {
      var cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "cmd-btn cancel";
      cancelBtn.textContent = "✖ Cancel Target";
      cancelBtn.onclick = function() {
        state.pendingAction = null;
        renderCombatUI();
      };
      dock.appendChild(cancelBtn);
      return;
    }

    var btnAtk = document.createElement("button");
    btnAtk.type = "button";
    btnAtk.className = "cmd-btn atk";
    btnAtk.textContent = "⚔️ Attack";
    btnAtk.onclick = function() { performHeroAttack(actor); };

    var btnSkill = document.createElement("button");
    btnSkill.type = "button";
    btnSkill.className = "cmd-btn skill";
    btnSkill.textContent = "✨ Skill";
    btnSkill.onclick = function() { openSkillSubmenu(actor); };

    var btnItem = document.createElement("button");
    btnItem.type = "button";
    btnItem.className = "cmd-btn item";
    btnItem.textContent = "🧪 Item";
    btnItem.onclick = function() { openItemSubmenu(actor); };

    var btnLimit = document.createElement("button");
    btnLimit.type = "button";
    btnLimit.className = "cmd-btn limit";
    btnLimit.textContent = "🔥 Limit (" + Math.round(actor.limitGauge || 0) + "%)";
    btnLimit.disabled = (actor.limitGauge || 0) < 100;
    btnLimit.onclick = function() { performHeroLimitBreak(actor); };

    dock.appendChild(btnAtk);
    dock.appendChild(btnSkill);
    dock.appendChild(btnItem);
    dock.appendChild(btnLimit);
  }

  // --- Hero Actions ---
  function gainLimitGauge(hero, amount) {
    hero.limitGauge = Math.min(100, Math.max(0, (hero.limitGauge || 0) + amount));
  }

  function performHeroAttack(hero) {
    if (state.locked) return;
    ensureValidEnemyTarget();
    var target = state.enemies[state.selectedTargetIdx];
    if (!target || target.hp <= 0) return;

    state.locked = true;
    var res = rollD20Attack(hero, target, { mult: 1.0, element: hero.element, isMagic: false });
    target.hp = Math.max(0, target.hp - res.damage);
    gainLimitGauge(hero, res.isCrit ? 30 : 20);

    var tag = res.isCrit ? " [CRIT d20=" + res.d20 + "!]" : (res.isGlance ? " [Glance]" : "");
    logCombat(hero.name + " strikes " + target.name + " for " + res.damage + " dmg!" + tag);

    finishActorTurn();
  }

  function openSkillSubmenu(hero) {
    var dock = document.getElementById("combat-commands");
    if (!dock) return;
    var spells = getTable("hero_spells").filter(function(s) {
      return norm(s.hero_id || s.hero_name || s.caster).indexOf(norm(hero.id)) !== -1 ||
             norm(s.hero_name || s.caster) === norm(hero.name);
    });

    dock.innerHTML = "";
    if (!spells.length) {
      spells = [{
        spell_id: "SPL_" + hero.id.toUpperCase() + "_01",
        spell_name: hero.element + " Surge",
        element: hero.element,
        mp_cost: 12,
        damage_mult: 1.45,
        target_type: "Single Enemy",
        status_id: ""
      }];
    }

    spells.forEach(function(sp) {
      var name = sp.spell_name || sp.name || "Elemental Art";
      var cost = Number(sp.mp_cost !== undefined ? sp.mp_cost : 10);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-btn skill";
      btn.textContent = name + " (" + cost + " MP)";
      btn.disabled = hero.mp < cost;
      btn.onclick = function() {
        castHeroSpell(hero, sp);
      };
      dock.appendChild(btn);
    });

    var backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "cmd-btn cancel";
    backBtn.textContent = "↩ Back";
    backBtn.onclick = function() { renderCommandDock(); };
    dock.appendChild(backBtn);
  }

  function castHeroSpell(hero, spell) {
    var cost = Number(spell.mp_cost !== undefined ? spell.mp_cost : 10);
    if (hero.mp < cost) return;

    var tType = norm(spell.target_type || "Single Enemy");
    var isAllySpell = tType.indexOf("ally") !== -1 || tType.indexOf("party") !== -1 || tType.indexOf("heal") !== -1;
    var isSingleTarget = tType.indexOf("single") !== -1;

    if (isSingleTarget && !isAllySpell && getAliveEnemies().length > 1) {
      state.pendingAction = {
        kind: "SPELL",
        hero: hero,
        spell: spell,
        targetScope: "ENEMY",
        promptText: "Select Enemy for " + (spell.spell_name || spell.name)
      };
      renderCombatUI();
      return;
    }

    if (isSingleTarget && isAllySpell && state.heroes.length > 1) {
      state.pendingAction = {
        kind: "SPELL",
        hero: hero,
        spell: spell,
        targetScope: "ALLY",
        promptText: "Select Ally for " + (spell.spell_name || spell.name)
      };
      renderCombatUI();
      return;
    }

    var defaultTarget = isAllySpell ? hero : state.enemies[ensureValidEnemyTarget()];
    resolveSpellExecution(hero, spell, defaultTarget);
  }

  function resolveSpellExecution(hero, spell, chosenTarget) {
    state.locked = true;
    var cost = Number(spell.mp_cost !== undefined ? spell.mp_cost : 10);
    hero.mp = Math.max(0, hero.mp - cost);
    gainLimitGauge(hero, 25);

    var name = spell.spell_name || spell.name || "Spell";
    var tType = norm(spell.target_type || "Single Enemy");
    var mult = Number(spell.damage_mult || spell.power_mult || 1.45);
    var el = spell.element || hero.element;
    var statusId = spell.status_id || spell.inflict_status || "";

    if (tType.indexOf("party") !== -1 || tType.indexOf("all allies") !== -1) {
      getAliveHeroes().forEach(function(ally) {
        var heal = Math.max(12, Math.round((hero.int || 20) * mult));
        ally.hp = Math.min(ally.maxHp, ally.hp + heal);
        if (statusId) applyStatusToUnit(ally, statusId);
      });
      logCombat(hero.name + " casts " + name + " restoring the party!");
    } else if (tType.indexOf("ally") !== -1) {
      var allyTarget = chosenTarget || hero;
      var singleHeal = Math.max(15, Math.round((hero.int || 20) * mult * 1.25));
      allyTarget.hp = Math.min(allyTarget.maxHp, allyTarget.hp + singleHeal);
      if (statusId) applyStatusToUnit(allyTarget, statusId);
      logCombat(hero.name + " casts " + name + " on " + allyTarget.name + " (+" + singleHeal + " HP)!");
    } else if (tType.indexOf("all") !== -1 || tType.indexOf("aoe") !== -1) {
      logCombat(hero.name + " unleashes " + name + " across all foes!");
      getAliveEnemies().forEach(function(en) {
        var res = rollD20Attack(hero, en, { mult: mult * 0.85, element: el, isMagic: true });
        en.hp = Math.max(0, en.hp - res.damage);
        logCombat("  → " + en.name + " takes " + res.damage + " " + el + " dmg!");
        if (statusId && en.hp > 0) applyStatusToUnit(en, statusId);
      });
    } else {
      var target = chosenTarget || state.enemies[ensureValidEnemyTarget()];
      if (target && target.hp > 0) {
        var resSingle = rollD20Attack(hero, target, { mult: mult, element: el, isMagic: true });
        target.hp = Math.max(0, target.hp - resSingle.damage);
        logCombat(hero.name + " casts " + name + " on " + target.name + " for " + resSingle.damage + " " + el + " dmg!");
        if (statusId && target.hp > 0) applyStatusToUnit(target, statusId);
      }
    }

    finishActorTurn();
  }

  function openItemSubmenu(hero) {
    var dock = document.getElementById("combat-commands");
    if (!dock) return;
    var inv = (window.gameState && window.gameState.inventory && window.gameState.inventory.consumables) || {};
    var names = Object.keys(inv).filter(function(k) { return Number(inv[k]) > 0; });

    dock.innerHTML = "";
    if (!names.length) {
      var empty = document.createElement("div");
      empty.className = "combat-wait-msg";
      empty.textContent = "No consumables left!";
      dock.appendChild(empty);
    } else {
      names.forEach(function(itemName) {
        var qty = Number(inv[itemName]);
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cmd-btn item";
        btn.textContent = itemName + " x" + qty;
        btn.onclick = function() {
          useCombatItem(hero, itemName);
        };
        dock.appendChild(btn);
      });
    }

    var backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "cmd-btn cancel";
    backBtn.textContent = "↩ Back";
    backBtn.onclick = function() { renderCommandDock(); };
    dock.appendChild(backBtn);
  }

  function useCombatItem(hero, itemName) {
    var inv = (window.gameState && window.gameState.inventory && window.gameState.inventory.consumables) || {};
    if (!inv[itemName] || inv[itemName] <= 0) return;

    var consRows = getTable("consumables");
    var row = consRows.find(function(r) {
      return norm(r.item_name || r.name) === norm(itemName);
    });
    var tType = norm(row ? (row.target_type || "Single Ally") : "Single Ally");
    var isEnemyBomb = tType.indexOf("enemy") !== -1;

    if (isEnemyBomb && getAliveEnemies().length > 1) {
      state.pendingAction = {
        kind: "ITEM",
        hero: hero,
        itemName: itemName,
        row: row,
        targetScope: "ENEMY",
        promptText: "Select Enemy for " + itemName
      };
      renderCombatUI();
      return;
    }

    if (!isEnemyBomb && tType.indexOf("party") === -1 && state.heroes.length > 1) {
      state.pendingAction = {
        kind: "ITEM",
        hero: hero,
        itemName: itemName,
        row: row,
        targetScope: "ALLY",
        promptText: "Select Ally for " + itemName
      };
      renderCombatUI();
      return;
    }

    var defaultTarget = isEnemyBomb ? state.enemies[ensureValidEnemyTarget()] : hero;
    resolveItemExecution(hero, itemName, row, defaultTarget);
  }

  function resolveItemExecution(hero, itemName, row, chosenTarget) {
    state.locked = true;
    var inv = window.gameState.inventory.consumables;
    inv[itemName] = Math.max(0, Number(inv[itemName]) - 1);

    var low = norm(itemName);
    var effectText = norm(row ? (row.effect_description || row.effect || "") : low);
    var val = Number(row && row.potency_value !== undefined ? row.potency_value : 0);

    if (low.indexOf("phoenix") !== -1 || effectText.indexOf("revive") !== -1) {
      var reviveTarget = chosenTarget || hero;
      reviveTarget.hp = Math.max(1, Math.round(reviveTarget.maxHp * 0.5));
      logCombat(hero.name + " uses " + itemName + " reviving " + reviveTarget.name + "!");
    } else if (low.indexOf("ether") !== -1 || effectText.indexOf("mp") !== -1) {
      var mpTarget = chosenTarget || hero;
      var mpGain = val || Math.max(25, Math.round(mpTarget.maxMp * 0.5));
      mpTarget.mp = Math.min(mpTarget.maxMp, mpTarget.mp + mpGain);
      logCombat(hero.name + " uses " + itemName + " on " + mpTarget.name + " (+" + mpGain + " MP)!");
    } else if (effectText.indexOf("damage") !== -1 || norm(row && row.target_type).indexOf("enemy") !== -1) {
      var foe = chosenTarget || state.enemies[ensureValidEnemyTarget()];
      var dmg = val || 65;
      if (foe && foe.hp > 0) {
        foe.hp = Math.max(0, foe.hp - dmg);
        logCombat(hero.name + " throws " + itemName + " at " + foe.name + " for " + dmg + " dmg!");
      }
    } else {
      var hpTarget = chosenTarget || hero;
      var hpGain = val || Math.max(55, Math.round(hpTarget.maxHp * 0.45));
      hpTarget.hp = Math.min(hpTarget.maxHp, hpTarget.hp + hpGain);
      logCombat(hero.name + " uses " + itemName + " on " + hpTarget.name + " (+" + hpGain + " HP)!");
    }

    finishActorTurn();
  }

  function executePendingTargetedAction(action, target) {
    if (!action) return;
    if (action.kind === "SPELL") {
      resolveSpellExecution(action.hero, action.spell, target);
    } else if (action.kind === "ITEM") {
      resolveItemExecution(action.hero, action.itemName, action.row, target);
    }
  }

  function performHeroLimitBreak(hero) {
    if (state.locked || (hero.limitGauge || 0) < 100) return;
    state.locked = true;
    hero.limitGauge = 0;

    var lbNames = {
      mal: "SOLAR CATACLYSM",
      beefstew: "TECTONIC AEGIS",
      gen: "ABSOLUTE ZERO VOLLEY",
      lambchop: "ASTRAL SANCTUARY"
    };
    var title = lbNames[norm(hero.id)] || "ELEMENTAL OVERDRIVE";
    logCombat("★ LIMIT BREAK: " + hero.name.toUpperCase() + " — " + title + "! ★");

    if (norm(hero.id) === "lambchop") {
      state.heroes.forEach(function(ally) {
        ally.hp = ally.maxHp;
        ally.mp = Math.min(ally.maxMp, ally.mp + 20);
        ally.statuses = [];
      });
      logCombat("Lambchop fully restores and purifies the entire party!");
    } else {
      getAliveEnemies().forEach(function(en) {
        var res = rollD20Attack(hero, en, { mult: 2.35, element: hero.element, isMagic: norm(hero.id) === "mal" });
        en.hp = Math.max(0, en.hp - res.damage);
        logCombat("  ★ " + en.name + " takes " + res.damage + " Limit damage!");
      });
      if (norm(hero.id) === "beefstew") {
        applyStatusToUnit(hero, "Shielded", 2);
      }
    }

    finishActorTurn();
  }

  // --- Enemy AI Turn ---
  function executeEnemyTurn(enemy) {
    if (!enemy || enemy.hp <= 0) {
      advanceTurnQueue();
      return;
    }

    var aliveHeroes = getAliveHeroes();
    if (!aliveHeroes.length) {
      endCombat(false);
      return;
    }

    // Reduce cooldowns
    (enemy.abilities || []).forEach(function(ab) {
      if (ab.cdRemaining > 0) ab.cdRemaining -= 1;
    });

    var readySkills = (enemy.abilities || []).filter(function(ab) { return ab.cdRemaining <= 0; });
    var chosenSkill = (readySkills.length && Math.random() < 0.6)
      ? readySkills[Math.floor(Math.random() * readySkills.length)]
      : null;

    var targetHero = aliveHeroes[Math.floor(Math.random() * aliveHeroes.length)];

    if (chosenSkill) {
      chosenSkill.cdRemaining = chosenSkill.cooldown_rounds || 2;
      var isAoe = norm(chosenSkill.target_type).indexOf("all") !== -1 || norm(chosenSkill.target_type).indexOf("party") !== -1;
      var isMagic = norm(chosenSkill.damage_type).indexOf("mag") !== -1 || norm(chosenSkill.element) !== "physical";

      if (isAoe) {
        logCombat(enemy.name + " uses " + chosenSkill.ability_name + "!");
        aliveHeroes.forEach(function(h) {
          var res = rollD20Attack(enemy, h, { mult: chosenSkill.damage_mult * 0.8, element: chosenSkill.element, isMagic: isMagic });
          h.hp = Math.max(0, h.hp - res.damage);
          gainLimitGauge(h, 15);
          logCombat("  → " + h.name + " takes " + res.damage + " dmg!");
          if (chosenSkill.status_id && h.hp > 0 && (Math.random() * 100) < chosenSkill.status_chance) {
            applyStatusToUnit(h, chosenSkill.status_id);
          }
        });
      } else {
        var resSingle = rollD20Attack(enemy, targetHero, { mult: chosenSkill.damage_mult, element: chosenSkill.element, isMagic: isMagic });
        targetHero.hp = Math.max(0, targetHero.hp - resSingle.damage);
        gainLimitGauge(targetHero, 18);
        logCombat(enemy.name + " casts " + chosenSkill.ability_name + " on " + targetHero.name + " for " + resSingle.damage + " dmg!");
        if (chosenSkill.status_id && targetHero.hp > 0 && (Math.random() * 100) < chosenSkill.status_chance) {
          applyStatusToUnit(targetHero, chosenSkill.status_id);
        }
      }
    } else {
      var resAtk = rollD20Attack(enemy, targetHero, { mult: 1.0, element: enemy.primary_element, isMagic: false });
      targetHero.hp = Math.max(0, targetHero.hp - resAtk.damage);
      gainLimitGauge(targetHero, 15);
      logCombat(enemy.name + " attacks " + targetHero.name + " for " + resAtk.damage + " dmg!");
    }

    setTimeout(function() {
      finishActorTurn();
    }, 520);
  }

  // --- Turn Queue & Victory / Defeat Resolution ---
  function buildTurnQueue() {
    var units = state.heroes.concat(state.enemies).filter(function(u) { return u.hp > 0; });
    units.sort(function(a, b) {
      return (b.spd || 10) - (a.spd || 10);
    });
    state.turnQueue = units;
    state.turnIndex = 0;
  }

  function finishActorTurn() {
    renderCombatUI();

    if (getAliveEnemies().length === 0) {
      setTimeout(function() { endCombat(true); }, 450);
      return;
    }
    if (getAliveHeroes().length === 0) {
      setTimeout(function() { endCombat(false); }, 450);
      return;
    }

    advanceTurnQueue();
  }

  function advanceTurnQueue() {
    state.turnIndex += 1;
    while (state.turnIndex < state.turnQueue.length && state.turnQueue[state.turnIndex].hp <= 0) {
      state.turnIndex += 1;
    }

    if (state.turnIndex >= state.turnQueue.length) {
      state.round += 1;
      buildTurnQueue();
    }

    var nextActor = getCurrentActor();
    if (!nextActor) {
      endCombat(getAliveEnemies().length === 0);
      return;
    }

    var tick = processTurnStartStatuses(nextActor);
    renderCombatUI();

    if (getAliveEnemies().length === 0) {
      setTimeout(function() { endCombat(true); }, 400);
      return;
    }
    if (getAliveHeroes().length === 0) {
      setTimeout(function() { endCombat(false); }, 400);
      return;
    }

    if (tick.skipTurn) {
      state.locked = true;
      setTimeout(function() {
        advanceTurnQueue();
      }, 550);
      return;
    }

    if (nextActor.isEnemy) {
      state.locked = true;
      setTimeout(function() {
        executeEnemyTurn(nextActor);
      }, 480);
    } else {
      state.locked = false;
      renderCombatUI();
    }
  }

  function playBossCutsceneIfAvailable(videoAsset, done) {
    if (!videoAsset) {
      if (typeof done === "function") done();
      return;
    }
    var src = videoAsset.indexOf("/") === -1 ? ("assets/cutscenes/" + videoAsset) : videoAsset;
    var overlay = document.getElementById("cutscene-overlay");
    var vid = document.getElementById("cutscene-video");
    if (!overlay || !vid) {
      if (typeof done === "function") done();
      return;
    }

    var finished = false;
    var finishCutscene = function() {
      if (finished) return;
      finished = true;
      vid.pause();
      overlay.classList.add("hidden");
      overlay.style.display = "none";
      if (typeof done === "function") done();
    };

    vid.src = src;
    vid.onended = finishCutscene;
    vid.onerror = finishCutscene;
    overlay.onclick = finishCutscene;
    overlay.classList.remove("hidden");
    overlay.style.display = "flex";
    vid.play().catch(finishCutscene);
  }

  // --- Fixes #4 & #5: Wire LootSystem, Boss Video/Board Advance, and Wipe Save ---
  function endCombat(victory) {
    state.active = false;
    state.locked = true;

    var gs = window.gameState || {};
    var bId = state.boardId || gs.boardIndex || gs.currentBoard || 1;
    var encType = String(state.type || "BATTLE").toUpperCase();

    var finalizeExit = function(payload) {
      if (typeof window.saveGame === "function") {
        window.saveGame();
      }
      if (typeof state.onComplete === "function") {
        state.onComplete(payload);
      } else if (typeof window.showScreen === "function") {
        window.showScreen("BOARD");
      }
    };

    if (victory) {
      var totalXp = state.enemies.reduce(function(sum, e) { return sum + (Number(e.base_xp) || 35); }, 0);
      var totalRubies = state.enemies.reduce(function(sum, e) { return sum + (Number(e.base_rubies) || 20); }, 0);

      gs.rubies = (gs.rubies || 0) + totalRubies;
      if (typeof window.grantPartyXp === "function") {
        window.grantPartyXp(totalXp);
      }

      // Revive any KO'd heroes at 1 HP after victory
      state.heroes.forEach(function(h) {
        if (h.hp <= 0) h.hp = 1;
        h.statuses = [];
      });

      var primaryEnemy = state.enemies[0] || {};
      var lootApi = window.LootSystem || window.LootEngine || null;

      if (encType === "BOSS") {
        if (!gs.defeatedBosses) gs.defeatedBosses = {};
        gs.defeatedBosses["board_" + bId] = true;

        var afterBossSpoils = function() {
          playBossCutsceneIfAvailable(primaryEnemy.victory_video, function() {
            if (typeof BoardEngine !== "undefined" && typeof BoardEngine.advanceToNextBoard === "function") {
              BoardEngine.advanceToNextBoard();
            } else if (bId < 5) {
              gs.boardIndex = bId + 1;
              gs.currentBoard = bId + 1;
              gs.tileIndex = 1;
              gs.currentTile = 1;
            }
            finalizeExit({ victory: true, type: encType, xpGained: totalXp, rubiesGained: totalRubies });
          });
        };

        if (lootApi && typeof lootApi.grantBossSpoils === "function") {
          lootApi.grantBossSpoils(bId, afterBossSpoils);
        } else {
          afterBossSpoils();
        }
      } else if (encType === "MIMIC") {
        if (lootApi && typeof lootApi.grantChestLoot === "function") {
          lootApi.grantChestLoot(bId, function() {
            finalizeExit({ victory: true, type: encType, xpGained: totalXp, rubiesGained: totalRubies });
          });
        } else {
          finalizeExit({ victory: true, type: encType, xpGained: totalXp, rubiesGained: totalRubies });
        }
      } else {
        if (lootApi && typeof lootApi.grantCombatLoot === "function") {
          lootApi.grantCombatLoot(bId, encType, function() {
            finalizeExit({ victory: true, type: encType, xpGained: totalXp, rubiesGained: totalRubies });
          });
        } else {
          if (typeof window.showToast === "function") {
            window.showToast("Victory! +" + totalXp + " XP, +" + totalRubies + " Rubies");
          }
          finalizeExit({ victory: true, type: encType, xpGained: totalXp, rubiesGained: totalRubies });
        }
      }
    } else {
      // Fix #5: GDD WIPE_01–03 Recovery + Save Persistence
      var lostRubies = Math.floor((gs.rubies || 0) * 0.25);
      gs.rubies = Math.max(0, (gs.rubies || 0) - lostRubies);
      gs.tileIndex = 1;
      gs.currentTile = 1;

      state.heroes.forEach(function(h) {
        h.hp = Math.max(1, Math.round(h.maxHp * 0.5));
        h.mp = Math.max(0, Math.round(h.maxMp * 0.5));
        h.statuses = [];
      });

      if (typeof BoardEngine !== "undefined" && typeof BoardEngine.syncFromSave === "function") {
        BoardEngine.syncFromSave();
      }
      if (typeof window.showToast === "function") {
        window.showToast("Party Defeated! Returned to Tile 1 (-" + lostRubies + " Rubies).");
      }

      // Explicitly persist wipe state before returning to BOARD
      finalizeExit({ victory: false, type: encType, lostRubies: lostRubies });
    }
  }

  function start(config) {
    var opts = config || {};
    state.active = true;
    state.type = String(opts.type || "BATTLE").toUpperCase();
    state.boardId = Number(opts.boardId) || ((window.gameState && (window.gameState.boardIndex || window.gameState.currentBoard)) || 1);
    state.tileId = Number(opts.tileId) || 1;
    state.round = 1;
    state.selectedTargetIdx = 0;
    state.pendingAction = null;
    state.locked = false;
    state.onComplete = opts.onComplete || null;

    if (typeof window.syncPartyMaxStats === "function") {
      window.syncPartyMaxStats(false);
    }

    state.heroes = (window.gameState && Array.isArray(window.gameState.heroes)) ? window.gameState.heroes : [];
    state.heroes.forEach(function(h) {
      if (!Array.isArray(h.statuses)) h.statuses = [];
      if (typeof h.limitGauge !== "number") h.limitGauge = 0;
    });

    state.arena = pickArenaForBoard(state.boardId);
    state.enemies = pickEnemiesForEncounter(state.boardId, state.type, opts.enemyIds);

    var logEl = document.getElementById("combat-log") || document.getElementById("combat-feed");
    if (logEl) logEl.innerHTML = "";

    buildTurnQueue();

    var beginTurnFlow = function() {
      logCombat("Encounter started in " + state.arena.arena_name + "!");
      renderCombatUI();

      var first = getCurrentActor();
      if (first && first.isEnemy) {
        state.locked = true;
        setTimeout(function() {
          executeEnemyTurn(first);
        }, 550);
      }
    };

    var primaryEnemy = state.enemies[0] || {};
    if (state.type === "BOSS" && primaryEnemy.intro_video) {
      playBossCutsceneIfAvailable(primaryEnemy.intro_video, beginTurnFlow);
    } else {
      beginTurnFlow();
    }
  }

  return {
    start: start,
    getState: function() { return state; }
  };
})();
