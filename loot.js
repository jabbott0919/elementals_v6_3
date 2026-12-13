// loot.js — GDD v6.6 CSV-Driven Loot Drops (loot_drops.csv) & Mimic Ambush Engine

window.LootSystem = (() => {
  function getDropTable(tableId) {
    const rows = (window.GameDB && window.GameDB.tables && window.GameDB.tables.loot_drops) || [];
    return rows.filter(r => String(r.drop_table_id || "").trim() === String(tableId).trim());
  }

  function rollDropTable(tableId) {
    const entries = getDropTable(tableId);
    if (!entries.length) {
      return { category: "Rubies", item_name: "Rubies", quantity: 25 };
    }
    const totalWeight = entries.reduce((sum, r) => sum + (Number(r.weight) || 0), 0);
    let roll = Math.random() * totalWeight;
    for (const entry of entries) {
      roll -= (Number(entry.weight) || 0);
      if (roll <= 0) {
        const minQ = Number(entry.min_qty) || 1;
        const maxQ = Number(entry.max_qty) || minQ;
        const qty = minQ === maxQ ? minQ : (Math.floor(Math.random() * (maxQ - minQ + 1)) + minQ);
        return {
          drop_table_id: entry.drop_table_id,
          category: entry.category || "Rubies",
          item_name: entry.item_name || "Rubies",
          quantity: qty
        };
      }
    }
    const last = entries[entries.length - 1];
    return { category: last.category || "Rubies", item_name: last.item_name || "Rubies", quantity: Number(last.min_qty) || 1 };
  }

  function grantDropToParty(drop) {
    if (!drop || !window.gameState) return null;
    const cat = String(drop.category || "").toLowerCase();
    const name = String(drop.item_name || "").trim();
    const qty = Math.max(1, Number(drop.quantity) || 1);

    if (cat === "empty" || name.toLowerCase() === "nothing") {
      return "Empty! Nothing inside.";
    }

    if (cat === "rubies" || name.toLowerCase() === "rubies") {
      window.gameState.rubies = (window.gameState.rubies || 0) + qty;
      return `+${qty} Rubies`;
    }

    if (!window.gameState.inventory) {
      window.gameState.inventory = { consumables: {}, weapons: [], armor: [], relics: [] };
    }

    if (cat === "consumable") {
      window.gameState.inventory.consumables[name] = (window.gameState.inventory.consumables[name] || 0) + qty;
      return `${name} x${qty}`;
    }

    if (cat === "weapon") {
      for (let i = 0; i < qty; i++) window.gameState.inventory.weapons.push(name);
      return `Weapon: ${name}${qty > 1 ? ` x${qty}` : ""}`;
    }

    if (cat === "equipment" || cat === "armor") {
      for (let i = 0; i < qty; i++) window.gameState.inventory.armor.push(name);
      return `Armor: ${name}${qty > 1 ? ` x${qty}` : ""}`;
    }

    if (cat === "relic") {
      for (let i = 0; i < qty; i++) window.gameState.inventory.relics.push(name);
      return `Relic: ${name}${qty > 1 ? ` x${qty}` : ""}`;
    }

    window.gameState.inventory.consumables[name] = (window.gameState.inventory.consumables[name] || 0) + qty;
    return `${name} x${qty}`;
  }

  function openChest(boardNum, tileNum, onComplete) {
    const bId = Number(boardNum || (window.gameState && (window.gameState.boardIndex || window.gameState.currentBoard)) || 1);
    const tId = Number(tileNum || (window.gameState && (window.gameState.tileIndex || window.gameState.currentTile)) || 1);
    const chestKey = `b${bId}_t${tId}`;

    if (window.gameState && window.gameState.lootedChests && window.gameState.lootedChests[chestKey]) {
      showLootModal("Empty Chest", ["This treasure chest has already been opened."], onComplete);
      return;
    }

    const mimicChance = Number(window.getEconParam ? window.getEconParam("CHEST_MIMIC_CHANCE", 0.2) : 0.2);

    showChoiceModal(
      "Treasure Chest Found!",
      "A heavy iron-bound chest sits along the path. Do you pry it open?",
      "Open Chest",
      "Leave It",
      () => {
        if (window.gameState) {
          if (!window.gameState.lootedChests) window.gameState.lootedChests = {};
          window.gameState.lootedChests[chestKey] = true;
        }

        if (Math.random() < mimicChance && typeof window.startCombatEncounter === "function") {
          window.startCombatEncounter({
            type: "MIMIC",
            boardId: bId,
            tileId: tId,
            enemyIds: ["MIMIC"],
            onVictory: () => {
              const drop1 = rollDropTable("DROP_MIMIC");
              const drop2 = rollDropTable("DROP_CHEST");
              const lines = [grantDropToParty(drop1), grantDropToParty(drop2)].filter(Boolean);
              if (typeof window.saveGame === "function") window.saveGame();
              showLootModal("Mimic Defeated!", lines.length ? lines : ["+75 Rubies"], onComplete);
            },
            onDefeat: () => {
              if (typeof onComplete === "function") onComplete();
            }
          });
        } else {
          const drop = rollDropTable("DROP_CHEST");
          const label = grantDropToParty(drop);
          if (typeof window.saveGame === "function") window.saveGame();
          showLootModal("Treasure Found!", [label || "+40 Rubies"], onComplete);
        }
      },
      onComplete
    );
  }

  function triggerChestTile(boardNum, onComplete) {
    const tId = (window.gameState && (window.gameState.tileIndex || window.gameState.currentTile)) || 1;
    openChest(boardNum, tId, onComplete);
  }

  function rollCombatSpoils(encounterType, boardNum, summary, onComplete) {
    const bId = Math.max(1, Math.min(5, Number(boardNum) || 1));
    const type = String(encounterType || "BATTLE").toUpperCase();
    const lines = [];

    if (summary && summary.xpGained) {
      lines.push(`+${summary.xpGained} Party XP${summary.leveledUp ? ` (LEVEL UP! Lv.${summary.newLevel})` : ""}`);
    }

    if (type === "BOSS") {
      const bossTable = `DROP_B${bId}_BOSS`;
      const d1 = rollDropTable(bossTable);
      const d2 = rollDropTable(bossTable);
      const l1 = grantDropToParty(d1);
      const l2 = grantDropToParty(d2);
      if (l1) lines.push(l1);
      if (l2) lines.push(l2);
    } else if (type === "ELITE" || type === "MINIBOSS") {
      const d1 = rollDropTable("DROP_ELITE");
      const l1 = grantDropToParty(d1);
      if (l1) lines.push(l1);
    } else if (type === "MIMIC") {
      const d1 = rollDropTable("DROP_MIMIC");
      const l1 = grantDropToParty(d1);
      if (l1) lines.push(l1);
    } else {
      const mobTable = `DROP_B${bId}_MOB`;
      const d1 = rollDropTable(mobTable);
      const l1 = grantDropToParty(d1);
      if (l1) lines.push(l1);
    }

    if (typeof window.saveGame === "function") window.saveGame();
    showLootModal(type === "BOSS" ? "Boss Spoils!" : "Battle Spoils!", lines, onComplete);
    return lines;
  }

  function triggerBossVictory(boardNum, onComplete) {
    const bId = Math.max(1, Math.min(5, Number(boardNum) || 1));
    if (window.gameState) {
      if (!window.gameState.defeatedBosses) window.gameState.defeatedBosses = {};
      window.gameState.defeatedBosses[`b${bId}`] = true;
      if (typeof window.saveGame === "function") window.saveGame();
    }
    if (typeof onComplete === "function") onComplete();
  }

  function showLootModal(title, rewardLines, onClose) {
    removeExistingLootModal();
    const overlay = document.createElement("div");
    overlay.id = "loot-modal-overlay";
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(5,8,16,0.82);display:flex;align-items:center;justify-content:center;z-index:85;padding:16px;";

    const itemsHtml = (rewardLines || []).map(line =>
      `<div style="padding:8px 12px;margin:6px 0;background:rgba(255,215,100,0.1);border:1px solid rgba(255,215,100,0.35);border-radius:8px;color:#ffe699;font-weight:600;text-align:center;">${line}</div>`
    ).join("");

    overlay.innerHTML = `
      <div style="width:100%;max-width:340px;background:linear-gradient(180deg,#1c2336,#101522);border:2px solid #d4af37;border-radius:14px;padding:18px;box-shadow:0 12px 32px rgba(0,0,0,0.75);color:#fff;font-family:inherit;">
        <h3 style="margin:0 0 10px;text-align:center;color:#ffd764;font-size:1.2rem;letter-spacing:0.5px;">${title}</h3>
        <div style="margin-bottom:14px;">${itemsHtml}</div>
        <button id="loot-modal-ok" style="width:100%;padding:11px;border:none;border-radius:10px;background:linear-gradient(180deg,#f5c443,#c99116);color:#1a1200;font-weight:800;font-size:1rem;cursor:pointer;">CLAIM</button>
      </div>
    `;
    document.body.appendChild(overlay);
    document.getElementById("loot-modal-ok").onclick = () => {
      removeExistingLootModal();
      if (typeof onClose === "function") onClose();
    };
  }

  function showChoiceModal(title, body, confirmLabel, cancelLabel, onConfirm, onCancel) {
    removeExistingLootModal();
    const overlay = document.createElement("div");
    overlay.id = "loot-modal-overlay";
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(5,8,16,0.82);display:flex;align-items:center;justify-content:center;z-index:85;padding:16px;";

    overlay.innerHTML = `
      <div style="width:100%;max-width:340px;background:linear-gradient(180deg,#1c2336,#101522);border:2px solid #d4af37;border-radius:14px;padding:18px;box-shadow:0 12px 32px rgba(0,0,0,0.75);color:#fff;font-family:inherit;">
        <h3 style="margin:0 0 8px;text-align:center;color:#ffd764;font-size:1.15rem;">${title}</h3>
        <p style="margin:0 0 16px;text-align:center;color:#d6deeb;font-size:0.95rem;line-height:1.4;">${body}</p>
        <div style="display:flex;gap:10px;">
          <button id="loot-choice-no" style="flex:1;padding:10px;border:1px solid #4a5568;border-radius:10px;background:#1e2638;color:#cbd5e0;font-weight:700;cursor:pointer;">${cancelLabel}</button>
          <button id="loot-choice-yes" style="flex:1;padding:10px;border:none;border-radius:10px;background:linear-gradient(180deg,#f5c443,#c99116);color:#1a1200;font-weight:800;cursor:pointer;">${confirmLabel}</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    document.getElementById("loot-choice-yes").onclick = () => {
      removeExistingLootModal();
      if (typeof onConfirm === "function") onConfirm();
    };
    document.getElementById("loot-choice-no").onclick = () => {
      removeExistingLootModal();
      if (typeof onCancel === "function") onCancel();
    };
  }

  function removeExistingLootModal() {
    const el = document.getElementById("loot-modal-overlay");
    if (el) el.remove();
  }

  return {
    rollDropTable,
    grantDropToParty,
    openChest,
    triggerChestTile,
    rollCombatSpoils,
    triggerBossVictory,
    showLootModal
  };
})();
