// rest.js — GDD v6.8 Campfire Rest Sanctuary (forge_and_economy.csv REST_CAMPFIRE — Peddler moved exclusively to Event Deck) (Patched v6.8.15)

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

  function open(opts = {}) {
    const sd = getSave();
    const bIdx = Number(opts.boardIndex || (sd && sd.boardIndex) || 1);
    onCloseCallback = typeof opts.onClose === "function" ? opts.onClose : null;

    const fullRestCost = bIdx === 1 ? 0 : (typeof window.getEconParam === "function" ? window.getEconParam("REST_FULL_COST", 50) : 50);

    const finishRest = () => {
      if (typeof onCloseCallback === "function") {
        const cb = onCloseCallback;
        onCloseCallback = null;
        cb();
      }
    };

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
