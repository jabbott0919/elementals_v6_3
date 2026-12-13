// ============================================================================
// ELEMENTALS — Loot Drop Roller, Treasure Chests, Mimic Ambush & Spoils Modal
// GDD v6.6 Architecture (Powered by assets/data/loot_drops.csv)
// ============================================================================

(function() {
  const FALLBACK_DROP_ROWS = [
    { drop_table_id: "DROP_CHEST", category: "Rubies",     item_id_or_pool: "RUBY_CHEST",     min_qty: 25, max_qty: 65,  weight: 50 },
    { drop_table_id: "DROP_CHEST", category: "Consumable", item_id_or_pool: "POOL_CONSUMABLE",min_qty: 1,  max_qty: 2,   weight: 30 },
    { drop_table_id: "DROP_CHEST", category: "Equipment",  item_id_or_pool: "POOL_ARMOR",     min_qty: 1,  max_qty: 1,   weight: 12 },
    { drop_table_id: "DROP_CHEST", category: "Relic",      item_id_or_pool: "POOL_RELIC",     min_qty: 1,  max_qty: 1,   weight: 8  },
    { drop_table_id: "DROP_MIMIC", category: "Rubies",     item_id_or_pool: "RUBY_MIMIC",     min_qty: 60, max_qty: 120, weight: 45 },
    { drop_table_id: "DROP_MIMIC", category: "Equipment",  item_id_or_pool: "POOL_ARMOR",     min_qty: 1,  max_qty: 1,   weight: 30 },
    { drop_table_id: "DROP_MIMIC", category: "Relic",      item_id_or_pool: "POOL_RELIC",     min_qty: 1,  max_qty: 1,   weight: 25 }
  ];

  function randInt(min, max) {
    const lo = Math.min(Number(min) || 1, Number(max) || 1);
    const hi = Math.max(Number(min) || 1, Number(max) || 1);
    return Math.floor(Math.random() * (hi - lo + 1)) + lo;
  }

  function pickWeightedRow(rows) {
    if (!rows || rows.length === 0) return null;
    const totalWeight = rows.reduce((sum, r) => sum + Math.max(0, Number(r.weight ?? r.drop_weight ?? 1)), 0);
    if (totalWeight <= 0) return rows[Math.floor(Math.random() * rows.length)];
    let roll = Math.random() * totalWeight;
    for (const r of rows) {
      roll -= Math.max(0, Number(r.weight ?? r.drop_weight ?? 1));
      if (roll <= 0) return r;
    }
    return rows[rows.length - 1];
  }

  function getTableRows(dropTableId) {
    const target = String(dropTableId || "").toUpperCase();
    const dbRows = (window.GameDB && Array.isArray(window.GameDB.loot_drops)) ? window.GameDB.loot_drops : [];
    const matched = dbRows.filter(r => String(r.drop_table_id || r.table_id || "").toUpperCase() === target);
    if (matched.length > 0) return matched;
    return FALLBACK_DROP_ROWS.filter(r => r.drop_table_id === target);
  }

  function matchesBoardFilter(row, boardNum) {
    const bStr = String(row.board ?? row.board_source ?? row.tier ?? "").toUpperCase();
    if (!bStr) return true;
    if (bStr.includes(`B${boardNum}`) || bStr.includes(`BOARD ${boardNum}`) || Number(bStr) === Number(boardNum)) {
      return true;
    }
    return false;
  }

  function resolvePoolItem(category, poolOrId, boardNum) {
    const cat = String(category || "").toUpperCase();
    const key = String(poolOrId || "").trim();
    const upperKey = key.toUpperCase();

    if (cat === "CONSUMABLE") {
      if (window.GameDB?.byId?.consumables?.[key]) return { type: "Consumable", item: window.GameDB.byId.consumables[key] };
      const pool = (window.GameDB?.consumables || []).filter(c => matchesBoardFilter(c, boardNum));
      const list = pool.length ? pool : (window.GameDB?.consumables || []);
      if (list.length) return { type: "Consumable", item: list[Math.floor(Math.random() * list.length)] };
      return { type: "Consumable", item: { item_id: "con_hp_pot_s", name: "Small Health Potion" } };
    }

    if (cat === "EQUIPMENT" || cat === "ARMOR") {
      if (window.GameDB?.byId?.armor?.[key]) return { type: "Equipment", item: window.GameDB.byId.armor[key] };
      const pool = (window.GameDB?.armor || []).filter(a => matchesBoardFilter(a, boardNum));
      const list = pool.length ? pool : (window.GameDB?.armor || []);
      if (list.length) return { type: "Equipment", item: list[Math.floor(Math.random() * list.length)] };
    }

    if (cat === "WEAPON") {
      if (window.GameDB?.byId?.weapons?.[key]) return { type: "Weapon", item: window.GameDB.byId.weapons[key] };
      const pool = (window.GameDB?.weapons || []).filter(w => {
        const b = String(w.board || "").toUpperCase();
        return !b || b === `B${boardNum}` || Number(b) === Number(boardNum);
      });
      const list = pool.length ? pool : (window.GameDB?.weapons || []);
      if (list.length) return { type: "Weapon", item: list[Math.floor(Math.random() * list.length)] };
    }

    if (cat === "RELIC") {
      if (window.GameDB?.byId?.relics?.[key]) return { type: "Relic", item: window.GameDB.byId.relics[key] };
      const pool = (window.GameDB?.relics || []).filter(r => matchesBoardFilter(r, boardNum));
      const list = pool.length ? pool : (window.GameDB?.relics || []);
      if (list.length) return { type: "Relic", item: list[Math.floor(Math.random() * list.length)] };
    }

    if (upperKey.startsWith("POOL_")) {
      return resolvePoolItem(upperKey.replace("POOL_", ""), key, boardNum);
    }

    return null;
  }

  function grantRewardEntry(reward) {
    if (!window.gameState || !reward) return;
    const gs = window.gameState;
    if (!gs.inventory) gs.inventory = { weapons: [], armor: [], relics: [], consumables: [] };

    if (reward.category === "Rubies") {
      gs.rubies = (Number(gs.rubies) || 0) + (Number(reward.qty) || 0);
      return;
    }

    const id = reward.itemId;
    if (!id) return;

    if (reward.category === "Consumable") {
      if (!Array.isArray(gs.inventory.consumables)) gs.inventory.consumables = [];
      const existing = gs.inventory.consumables.find(c => c.id === id);
      if (existing) {
        existing.qty = (Number(existing.qty) || 0) + (Number(reward.qty) || 1);
      } else {
        gs.inventory.consumables.push({ id, qty: Number(reward.qty) || 1 });
      }
    } else if (reward.category === "Equipment") {
      if (!Array.isArray(gs.inventory.armor)) gs.inventory.armor = [];
      for (let i = 0; i < (Number(reward.qty) || 1); i++) {
        gs.inventory.armor.push(id);
      }
    } else if (reward.category === "Weapon") {
      if (!Array.isArray(gs.inventory.weapons)) gs.inventory.weapons = [];
      for (let i = 0; i < (Number(reward.qty) || 1); i++) {
        gs.inventory.weapons.push(id);
      }
    } else if (reward.category === "Relic") {
      if (!Array.isArray(gs.inventory.relics)) gs.inventory.relics = [];
      for (let i = 0; i < (Number(reward.qty) || 1); i++) {
        gs.inventory.relics.push(id);
      }
    }
  }

  function rollDropTable(dropTableId, boardNum = 1, rolls = 1) {
    const rows = getTableRows(dropTableId);
    const rewards = [];

    for (let i = 0; i < rolls; i++) {
      const picked = pickWeightedRow(rows);
      if (!picked) continue;

      const cat = String(picked.category || "Rubies").trim();
      if (cat.toUpperCase() === "EMPTY" || cat.toUpperCase() === "NONE") continue;

      const qty = randInt(picked.min_qty ?? 1, picked.max_qty ?? 1);

      if (cat.toUpperCase() === "RUBIES") {
        const scaledRubies = Math.max(1, Math.round(qty * (1 + (boardNum - 1) * 0.15)));
        const entry = { category: "Rubies", name: `${scaledRubies} Rubies`, qty: scaledRubies, icon: "💎" };
        grantRewardEntry(entry);
        rewards.push(entry);
      } else {
        const resolved = resolvePoolItem(cat, picked.item_id_or_pool || picked.item_id || "", boardNum);
        if (resolved && resolved.item) {
          const it = resolved.item;
          const itemId = it.item_id || it.weapon_id || it.relic_id || it.id;
          const itemName = it.name || it.item_name || it.weapon_name || it.relic_name || itemId;
          const icon = resolved.type === "Weapon" ? "⚔️" : resolved.type === "Equipment" ? "🛡️" : resolved.type === "Relic" ? "🔮" : "🧪";
          const entry = { category: resolved.type, itemId, name: itemName, qty, icon };
          grantRewardEntry(entry);
          rewards.push(entry);
        }
      }
    }

    if (typeof window.saveGameState === "function") window.saveGameState();
    return rewards;
  }

  function showLootModal(title, subtitle, rewards, onClose) {
    const existing = document.getElementById("modal-loot");
    if (existing) existing.remove();

    const modal = document.createElement("div");
    modal.id = "modal-loot";
    modal.className = "modal-backdrop";
    modal.style.zIndex = "45";

    const listHtml = rewards.length > 0
      ? rewards.map(r => `
          <div style="display:flex;align-items:center;justify-content:space-between;background:rgba(30,41,59,0.9);border:1px solid #475569;border-radius:10px;padding:10px 14px;margin-bottom:8px;">
            <span style="font-size:15px;font-weight:bold;color:#f8fafc;">${r.icon || "🎁"} ${r.name}</span>
            <span style="font-size:14px;font-weight:900;color:#fde047;">${r.category === "Rubies" ? "+" + r.qty : "x" + r.qty}</span>
          </div>
        `).join("")
      : `<div style="color:#94a3b8;padding:12px 0;font-style:italic;">The cache was empty...</div>`;

    modal.innerHTML = `
      <div class="modal-card" style="max-width:420px;border:2px solid #eab308;">
        <h2 style="color:#fde047;margin-bottom:4px;">${title}</h2>
        <p class="modal-note" style="margin-bottom:14px;">${subtitle}</p>
        <div style="max-height:240px;overflow-y:auto;margin-bottom:16px;text-align:left;">
          ${listHtml}
        </div>
        <div class="modal-actions">
          <button type="button" id="btn-claim-loot" class="ele-btn btn-continue" style="width:100%;">CLAIM &amp; CONTINUE</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    document.getElementById("btn-claim-loot")?.addEventListener("click", () => {
      modal.remove();
      if (typeof onClose === "function") onClose();
    });
  }

  function openChest(boardNum = 1, tileNum = 1) {
    const bNum = Math.max(1, Math.min(5, Number(boardNum) || 1));
    const chestKey = `B${bNum}_T${tileNum}`;
    if (!window.gameState.openedChests) window.gameState.openedChests = [];

    if (window.gameState.openedChests.includes(chestKey)) {
      showLootModal("EMPTY CHEST", "You already looted this chest earlier.", []);
      return;
    }

    const existing = document.getElementById("modal-loot");
    if (existing) existing.remove();

    const modal = document.createElement("div");
    modal.id = "modal-loot";
    modal.className = "modal-backdrop";
    modal.style.zIndex = "45";
    modal.innerHTML = `
      <div class="modal-card" style="max-width:420px;border:2px solid #eab308;">
        <h2 style="color:#fde047;">TREASURE CHEST</h2>
        <p class="modal-note">An ornate chest rests along the trail. It hums with faint elemental energy...</p>
        <div class="modal-actions" style="display:flex;gap:10px;margin-top:14px;">
          <button type="button" id="btn-open-chest" class="ele-btn btn-continue" style="flex:1;">OPEN CHEST</button>
          <button type="button" id="btn-leave-chest" class="ele-btn btn-menu" style="flex:1;">LEAVE IT</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById("btn-leave-chest")?.addEventListener("click", () => {
      modal.remove();
    });

    document.getElementById("btn-open-chest")?.addEventListener("click", () => {
      modal.remove();
      window.gameState.openedChests.push(chestKey);

      const mimicChance = Number(window.getEconParam?.("CHEST_MIMIC_CHANCE", 0.22)) || 0.22;
      if (Math.random() < mimicChance) {
        if (typeof window.startCombatEncounter === "function") {
          window.startCombatEncounter({
            type: "ELITE",
            boardId: bNum,
            tileId: tileNum,
            isMimic: true,
            onVictory: () => {
              const rewards = rollDropTable("DROP_MIMIC", bNum, 2);
              showLootModal("MIMIC DEFEATED!", "You pried open the Mimic's hoard!", rewards);
            }
          });
        } else {
          const rewards = rollDropTable("DROP_MIMIC", bNum, 2);
          showLootModal("MIMIC AMBUSH!", "You defeated the Mimic and claimed its hoard!", rewards);
        }
      } else {
        const rewards = rollDropTable("DROP_CHEST", bNum, 2);
        showLootModal("CHEST OPENED!", `Treasure recovered on Board ${bNum}`, rewards);
      }
    });
  }

  function rollCombatSpoils(encounterType = "BATTLE", boardNum = 1, summary = {}) {
    const bNum = Math.max(1, Math.min(5, Number(boardNum) || 1));
    const type = String(encounterType || "BATTLE").toUpperCase();

    let tableId = `DROP_B${bNum}_MOB`;
    let rolls = 1;
    let title = "BATTLE VICTORY!";

    if (summary?.isMimic) {
      tableId = "DROP_MIMIC";
      rolls = 2;
      title = "MIMIC VANQUISHED!";
    } else if (type === "ELITE") {
      tableId = "DROP_ELITE";
      rolls = 2;
      title = "ELITE DEFEATED!";
    } else if (type === "BOSS") {
      tableId = `DROP_B${bNum}_BOSS`;
      rolls = 3;
      title = "REALM GUARDIAN DEFEATED!";
    }

    const rewards = rollDropTable(tableId, bNum, rolls);
    const xpGained = Number(summary?.xpEarned || 0);
    const subtitle = xpGained > 0
      ? `Party earned +${xpGained} XP and recovered spoils:`
      : "Spoils recovered from the battlefield:";

    showLootModal(title, subtitle, rewards);
    return rewards;
  }

  window.LootSystem = {
    rollDropTable,
    openChest,
    rollCombatSpoils,
    showLootModal
  };
})();
