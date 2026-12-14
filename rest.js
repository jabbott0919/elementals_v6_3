// rest.js — GDD v6.8 Campfire Rest & Astral Peddler Encounter (forge_and_economy.csv REST_CAMPFIRE + PEDDLER) (Patched)

const RestModal = (() => {
  let onCloseCallback = null;

  function getSave() {
    return window.saveData || window.GameState;
  }

  // Canonical forge_and_economy.csv REST_CAMPFIRE rule:
  // "Cleanses negative statuses; revives KO heroes at 50% HP. Rest Campfire restores 50% Max HP & 50% Max MP."
  function performCampfireRest(pct = 0.5, costRubies = 0) {
    const sd = getSave();
    if (!sd) return false;
    if (costRubies > 0 && (sd.rubies || 0) < costRubies) {
      if (typeof window.showToast === "function") window.showToast("Not enough Rubies!");
      return false;
    }
    if (costRubies > 0) sd.rubies -= costRubies;

    if (typeof window.syncPartyMaxStats === "function") {
      window.syncPartyMaxStats(false);
    }

    (sd.party || []).forEach(h => {
      const maxHp = Number(h.maxHp || 100);
      const maxMp = Number(h.maxMp || 50);
      const isKo = (h.hp || 0) <= 0;

      if (pct >= 1.0) {
        h.hp = maxHp;
        h.mp = maxMp;
      } else if (isKo) {
        // Revive KO'd heroes at 50% Max HP & 50% Max MP
        h.hp = Math.max(1, Math.round(maxHp * 0.50));
        h.mp = Math.min(maxMp, Math.max(Math.round(maxMp * 0.50), (h.mp || 0) + Math.round(maxMp * pct)));
      } else {
        h.hp = Math.min(maxHp, (h.hp || 0) + Math.round(maxHp * pct));
        h.mp = Math.min(maxMp, (h.mp || 0) + Math.round(maxMp * pct));
      }
      h.statuses = [];
    });

    if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
    if (typeof window.updateBoardHud === "function") window.updateBoardHud();
    return true;
  }

  function buildPeddlerDeals(boardIndex) {
    const sd = getSave();
    const bIdx = Math.max(1, Number(boardIndex || 1));
    const crateCost = 150 * bIdx; // PEDDLER_CRATE: 150 x board_index

    return [
      {
        id: "PEDDLER_CRATE",
        name: "Mystery Astral Crate",
        desc: `Unowned Board ${bIdx}..${Math.min(5, bIdx + 1)} Armor/Accessory + Rare Tonic`,
        price: crateCost,
        onAccept: () => {
          if (window.LootSystem) {
            const tMin = Math.max(1, (bIdx - 1) * 3 + 1);
            const tMax = Math.min(13, (bIdx + 1) * 3);
            const res = window.LootSystem.rollSmartArmorDrop(tMin, tMax, 50);
            if (!res.item && res.bonusRubies > 0 && sd) {
              sd.rubies = (sd.rubies || 0) + res.bonusRubies;
            }
            window.LootSystem.grantItemToSave("itm_hybrid_01", 1);
          }
        }
      },
      {
        id: "PEDDLER_SHADOW",
        name: "The Shadow Bargain",
        desc: "Drops living party to 1 HP in exchange for 1 random unowned Mastery Relic",
        price: 0,
        onAccept: () => {
          if (sd && Array.isArray(sd.party)) {
            sd.party.forEach(h => {
              if ((h.hp || 0) > 0) h.hp = 1;
            });
          }
          if (window.LootSystem) {
            const rel = window.LootSystem.rollSmartRelicDrop(50);
            if (!rel.item && rel.bonusRubies > 0 && sd) {
              sd.rubies = (sd.rubies || 0) + rel.bonusRubies;
            }
          }
        }
      }
    ];
  }

  function open(opts = {}) {
    const sd = getSave();
    const bIdx = Number(opts.boardIndex || (sd && sd.boardIndex) || 1);
    onCloseCallback = typeof opts.onClose === "function" ? opts.onClose : null;

    const fullRestCost = bIdx === 1 ? 0 : (typeof window.getEconParam === "function" ? window.getEconParam("REST_FULL_COST", 50) : 50);
    const peddlerChance = typeof window.getEconParam === "function" ? window.getEconParam("PEDDLER_SPAWN_CHANCE", 0.25) : 0.25;
    const peddlerArrives = Math.random() < (peddlerChance > 1 ? peddlerChance / 100 : peddlerChance);

    const finishRest = () => {
      if (peddlerArrives && typeof window.openPeddlerModal === "function") {
        const deals = buildPeddlerDeals(bIdx);
        window.openPeddlerModal(deals, () => {
          if (typeof onCloseCallback === "function") {
            const cb = onCloseCallback;
            onCloseCallback = null;
            cb();
          }
        });
      } else if (typeof onCloseCallback === "function") {
        const cb = onCloseCallback;
        onCloseCallback = null;
        cb();
      }
    };

    // index.html defines #modal-rest with #rest-choices
    const modal = document.getElementById("modal-rest");
    const choicesEl = document.getElementById("rest-choices");

    if (!modal || !choicesEl) {
      performCampfireRest(0.5, 0);
      if (typeof window.showToast === "function") window.showToast("⛺ Campfire Rest: Party HP & MP restored!");
      finishRest();
      return;
    }

    choicesEl.innerHTML = `
      <button type="button" class="title-btn primary" id="btn-rest-half">
        🔥 CAMPFIRE REST — +50% HP/MP &amp; REVIVE KO (FREE)
      </button>
      <button type="button" class="title-btn gold" id="btn-rest-full" ${(sd && (sd.rubies || 0) < fullRestCost) ? "disabled" : ""}>
        ✨ DEEP SLUMBER — 100% FULL RESTORE (${fullRestCost === 0 ? "FREE" : `◆ ${fullRestCost}`})
      </button>
    `;

    const closeRestModal = () => {
      modal.classList.add("hidden");
      modal.style.display = "none";
    };

    const btnHalf = document.getElementById("btn-rest-half");
    if (btnHalf) {
      btnHalf.onclick = () => {
        performCampfireRest(0.5, 0);
        if (typeof window.showToast === "function") window.showToast("🔥 Campfire Rest: +50% HP/MP, KO revived & statuses cleansed!");
        closeRestModal();
        finishRest();
      };
    }

    const btnFull = document.getElementById("btn-rest-full");
    if (btnFull) {
      btnFull.onclick = () => {
        if (performCampfireRest(1.0, fullRestCost)) {
          if (typeof window.showToast === "function") window.showToast("✨ Full 100% HP & MP restored!");
          closeRestModal();
          finishRest();
        }
      };
    }

    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  return { open, performCampfireRest };
})();

window.RestModal = RestModal;
