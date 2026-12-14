// loot.js — GDD v6.8 Loot Engine, Chests, Mimics & Combat Spoils Bridge

const LootSystem = (() => {
  function getTables() {
    return (window.GameData && window.GameData.tables) || {};
  }

  function getSave() {
    return window.saveData || window.GameState || window.gameState;
  }

  function findItemRecord(itemId) {
    if (!itemId) return null;
    const idUpper = String(itemId).trim().toUpperCase();
    const t = getTables();

    const pools = [
      { list: t.weapons || [], cat: "weapon" },
      { list: t.armor || [], cat: "armor" },
      { list: t.relics || [], cat: "relic" },
      { list: t.consumables || [], cat: "consumable" }
    ];

    for (const p of pools) {
      const hit = p.list.find(row => {
        const rid = String(row.item_id || row.weapon_id || row.armor_id || row.relic_id || row.consumable_id || "").trim().toUpperCase();
        return rid === idUpper;
      });
      if (hit) {
        return {
          category: p.cat,
          id: hit.item_id || hit.weapon_id || hit.armor_id || hit.relic_id || hit.consumable_id || itemId,
          name: hit.item_name || hit.weapon_name || hit.armor_name || hit.relic_name || hit.name || itemId,
          rarity: hit.rarity || hit.tier || "Common",
          raw: hit
        };
      }
    }
    return null;
  }

  function grantItemToSave(itemId, qty = 1) {
    const sd = getSave();
    if (!sd || !itemId) return null;
    if (!sd.inventory) sd.inventory = { consumables: {}, weapons: [], armor: [], relics: [] };
    if (!sd.armoryUnlocked || typeof sd.armoryUnlocked !== "object") sd.armoryUnlocked = {};

    const rec = findItemRecord(itemId);
    const cleanId = rec ? rec.id : String(itemId).trim();
    const cat = rec ? rec.category : (
      cleanId.toUpperCase().startsWith("WPN_") ? "weapon" :
      cleanId.toUpperCase().startsWith("ARM_") ? "armor" :
      cleanId.toUpperCase().startsWith("REL_") ? "relic" : "consumable"
    );

    if (cat === "consumable") {
      if (!sd.inventory.consumables || Array.isArray(sd.inventory.consumables)) {
        sd.inventory.consumables = {};
      }
      sd.inventory.consumables[cleanId] = (Number(sd.inventory.consumables[cleanId]) || 0) + Math.max(1, Number(qty) || 1);
    } else if (cat === "weapon") {
      if (!Array.isArray(sd.inventory.weapons)) sd.inventory.weapons = [];
      if (!sd.inventory.weapons.includes(cleanId)) sd.inventory.weapons.push(cleanId);
      sd.armoryUnlocked[cleanId] = true;
    } else if (cat === "armor") {
      if (!Array.isArray(sd.inventory.armor)) sd.inventory.armor = [];
      if (!sd.inventory.armor.includes(cleanId)) sd.inventory.armor.push(cleanId);
      sd.armoryUnlocked[cleanId] = true;
    } else if (cat === "relic") {
      if (!Array.isArray(sd.inventory.relics)) sd.inventory.relics = [];
      if (!sd.inventory.relics.includes(cleanId)) sd.inventory.relics.push(cleanId);
      sd.armoryUnlocked[cleanId] = true;
    }

    return {
      id: cleanId,
      name: rec ? rec.name : cleanId,
      category: cat,
      rarity: rec ? rec.rarity : "Common",
      qty: Math.max(1, Number(qty) || 1)
    };
  }

  function rollTableDrops(tableId, boardIndex = 1, encType = "BATTLE") {
    const t = getTables();
    const rows = t.loot_drops || [];
    const results = [];

    let matching = [];
    if (tableId) {
      const targetUpper = String(tableId).trim().toUpperCase();
      matching = rows.filter(r => String(r.loot_table_id || r.table_id || "").trim().toUpperCase() === targetUpper);
    }

    if (matching.length === 0) {
      matching = rows.filter(r => {
        const bVal = Number(r.board_index || r.board || 0);
        const src = String(r.source_type || r.encounter_type || "").toUpperCase();
        const boardOk = !bVal || bVal === Number(boardIndex);
        const srcOk = !src || src === String(encType).toUpperCase();
        return boardOk && srcOk;
      });
    }

    if (matching.length > 0) {
      for (const row of matching) {
        const chance = parseFloat(row.drop_chance || row.drop_rate || row.weight || "100");
        const pct = chance <= 1 ? chance * 100 : chance;
        if (Math.random() * 100 <= pct) {
          const dropId = row.item_id || row.drop_item_id || row.reward_id;
          const minQ = Math.max(1, Number(row.min_qty || row.quantity || 1));
          const maxQ = Math.max(minQ, Number(row.max_qty || minQ));
          const qty = minQ + Math.floor(Math.random() * (maxQ - minQ + 1));
          if (dropId && String(dropId).toUpperCase() !== "NONE") {
            const granted = grantItemToSave(dropId, qty);
            if (granted) results.push(granted);
          }
        }
      }
    }

    // Fallback drop if CSV table had no rows loaded yet
    if (results.length === 0 && (encType === "ELITE" || encType === "BOSS" || encType === "CHEST")) {
      const fallbackId = encType === "BOSS" ? "CONS_03" : "CONS_01";
      const granted = grantItemToSave(fallbackId, 1);
      if (granted) results.push(granted);
    }

    return results;
  }

  function showLootModal({ title = "Spoils Claimed!", subtitle = "", rubies = 0, xp = 0, leveledUp = false, newLevel = 1, items = [], onClose = null }) {
    const modal = document.getElementById("modal-loot");
    const titleEl = document.getElementById("loot-modal-title");
    const subEl = document.getElementById("loot-modal-sub");
    const listEl = document.getElementById("loot-items-list");
    const claimBtn = document.getElementById("btn-claim-loot");

    if (!modal || !listEl) {
      if (typeof window.showToast === "function") {
        window.showToast(`${title} +${rubies} Rubies, +${xp} XP`);
      }
      if (typeof onClose === "function") onClose();
      return;
    }

    if (titleEl) titleEl.textContent = title;
    if (subEl) subEl.textContent = subtitle || (leveledUp ? `Party reached Level ${newLevel}!` : "Rewards added to inventory.");

    const rowsHtml = [];
    if (rubies > 0) {
      rowsHtml.push(`
        <div class="shop-item-row">
          <div>
            <div class="shop-item-title">◆ ${rubies} Rubies</div>
            <div class="shop-item-sub">Currency</div>
          </div>
          <span class="badge-tag">CURRENCY</span>
        </div>
      `);
    }
    if (xp > 0) {
      rowsHtml.push(`
        <div class="shop-item-row">
          <div>
            <div class="shop-item-title">✨ +${xp} Party XP</div>
            <div class="shop-item-sub">${leveledUp ? `LEVEL UP! Now Lv.${newLevel}` : `Level ${newLevel}`}</div>
          </div>
          <span class="badge-tag">XP</span>
        </div>
      `);
    }
    for (const it of items) {
      rowsHtml.push(`
        <div class="shop-item-row">
          <div>
            <div class="shop-item-title">${it.name}${it.qty > 1 ? ` x${it.qty}` : ""}</div>
            <div class="shop-item-sub">${it.category.toUpperCase()} • ${it.rarity}</div>
          </div>
          <span class="badge-tag">${it.id}</span>
        </div>
      `);
    }
    if (rowsHtml.length === 0) {
      rowsHtml.push(`<div class="shop-item-row"><div class="shop-item-title">No additional items dropped.</div></div>`);
    }

    listEl.innerHTML = rowsHtml.join("");
    modal.classList.remove("hidden");
    modal.style.display = "flex";

    const handleClose = () => {
      modal.classList.add("hidden");
      modal.style.display = "none";
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(getSave());
      if (typeof window.updateBoardHud === "function") window.updateBoardHud();
      if (typeof onClose === "function") onClose();
    };

    if (claimBtn) {
      claimBtn.onclick = handleClose;
    }
  }

  function grantCombatSpoils(opts = {}) {
    const sd = getSave();
    const bIdx = Number(opts.boardIndex || (sd && sd.boardIndex) || 1);
    const encType = String(opts.type || "BATTLE").toUpperCase();
    const rubies = Math.max(0, Math.round(Number(opts.gold || opts.rubies || 0)));
    const xp = Math.max(0, Math.round(Number(opts.xp || 0)));

    if (sd && rubies > 0) {
      sd.rubies = (sd.rubies || 0) + rubies;
    }

    let xpRes = { xpGained: xp, leveledUp: false, newLevel: (sd && sd.level) || 1 };
    if (xp > 0 && typeof window.grantPartyXp === "function") {
      xpRes = window.grantPartyXp(xp);
    }

    const droppedItems = rollTableDrops(opts.lootTableId, bIdx, encType);

    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();

    const titleMap = {
      BOSS: "👑 Boss Vanquished!",
      ELITE: "⚔️ Elite Defeated!",
      BATTLE: "🏆 Victory!"
    };

    showLootModal({
      title: titleMap[encType] || "🏆 Victory!",
      subtitle: opts.enemyName ? `Defeated ${opts.enemyName}` : "Combat Spoils",
      rubies,
      xp,
      leveledUp: xpRes.leveledUp,
      newLevel: xpRes.newLevel,
      items: droppedItems,
      onClose: opts.onClose
    });
  }

  function openChest(opts = {}) {
    const sd = getSave();
    const bIdx = Number(opts.boardIndex || (sd && sd.boardIndex) || 1);
    const tId = Number(opts.tileId || (sd && sd.tileIndex) || 1);
    const chestKey = `B${bIdx}_T${tId}`;

    // GDD Vol 2: 20% Mimic Ambush chance on Chest tiles
    const mimicChance = typeof window.getEconParam === "function"
      ? window.getEconParam("CHEST_MIMIC_CHANCE", 0.20)
      : 0.20;
    const roll = Math.random();
    const isMimic = !opts.skipMimic && (roll < (mimicChance > 1 ? mimicChance / 100 : mimicChance));

    if (isMimic && typeof window.startCombatEncounter === "function") {
      if (typeof window.showToast === "function") {
        window.showToast("👹 IT'S A MIMIC! Ambush!");
      }
      window.startCombatEncounter({
        type: "ELITE",
        boardId: bIdx,
        tileId: tId,
        enemyId: `ENM_MIMIC_B${bIdx}`,
        onVictory: () => {
          if (sd && sd.lootedChests) sd.lootedChests[chestKey] = true;
          if (typeof opts.onClose === "function") opts.onClose();
        },
        onDefeat: opts.onClose
      });
      return;
    }

    if (sd && sd.lootedChests) {
      sd.lootedChests[chestKey] = true;
    }

    const baseRubies = 60 + bIdx * 40;
    if (sd) sd.rubies = (sd.rubies || 0) + baseRubies;
    const items = rollTableDrops(`LOOT_CHEST_B${bIdx}`, bIdx, "CHEST");

    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();

    showLootModal({
      title: "🧰 Treasure Chest Opened!",
      subtitle: `Board ${bIdx} • Tile ${tId}`,
      rubies: baseRubies,
      xp: 0,
      items,
      onClose: opts.onClose
    });
  }

  function triggerChestTile(boardIndex, tileId, onClose) {
    openChest({ boardIndex, tileId, onClose });
  }

  return {
    grantItemToSave,
    rollTableDrops,
    grantCombatSpoils,
    grantCombatLoot: grantCombatSpoils,
    grantBossSpoils: grantCombatSpoils,
    grantChestLoot: openChest,
    openChest,
    triggerChestTile
  };
})();

window.LootSystem = LootSystem;
