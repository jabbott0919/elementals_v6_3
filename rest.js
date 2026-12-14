// rest.js — GDD v6.8 Campfire Rest & Astral Peddler Encounter

const RestModal = (() => {
  let onCloseCallback = null;

  function getSave() {
    return window.saveData || window.GameState;
  }

  function performCampfireRest(pct = 1.0, costRubies = 0) {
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
      if (pct >= 1.0) {
        h.hp = maxHp;
        h.mp = maxMp;
      } else {
        h.hp = Math.min(maxHp, Math.max(1, (h.hp || 0) + Math.round(maxHp * pct)));
        h.mp = Math.min(maxMp, (h.mp || 0) + Math.round(maxMp * pct)));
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

    // GDD Vol 2: Campfire Rest restores 50% HP/MP for free, or 100% Full Restore for 50 Rubies (or free on Board 1)
    const fullRestCost = bIdx === 1 ? 0 : (typeof window.getEconParam === "function" ? window.getEconParam("REST_FULL_COST", 50) : 50);

    // 25% chance the Wandering Astral Peddler visits the campfire
    const peddlerChance = typeof window.getEconParam === "function" ? window.getEconParam("PEDDLER_SPAWN_CHANCE", 0.25) : 0.25;
    const peddlerArrives = Math.random() < (peddlerChance > 1 ? peddlerChance / 100 : peddlerChance);

    const finishRest = () => {
      if (peddlerArrives && typeof window.openPeddlerModal === "function") {
        const deals = [
          {
            id: "CONS_03",
            name: "Elixir of Starlight",
            desc: "Restores 100% HP & MP to one hero in battle",
            price: 60,
            onAccept: () => {
              if (window.LootSystem) window.LootSystem.grantItemToSave("CONS_03", 1);
            }
          },
          {
            id: "CONS_01",
            name: "Healing Draught x2",
            desc: "Bundle of 2 Potions at campfire discount",
            price: 35,
            onAccept: () => {
              if (window.LootSystem) window.LootSystem.grantItemToSave("CONS_01", 2);
            }
          }
        ];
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

    const modal = document.getElementById("modal-event");
    const titleEl = document.getElementById("event-modal-title");
    const bodyEl = document.getElementById("event-modal-body");
    const choicesEl = document.getElementById("event-choices-list");

    if (!modal || !choicesEl) {
      performCampfireRest(1.0, 0);
      if (typeof window.showToast === "function") window.showToast("⛺ Campfire Rest: Party HP & MP restored!");
      finishRest();
      return;
    }

    if (titleEl) titleEl.textContent = "⛺ Astral Campfire";
    if (bodyEl) {
      bodyEl.textContent = "The party gathers around a warm starlit fire. Tend your wounds before pressing onward.";
    }

    choicesEl.innerHTML = `
      <button type="button" class="hud-chip-btn" id="btn-rest-half" style="width:100%;padding:12px;">
        🔥 Short Rest — Restore 50% HP & MP (Free)
      </button>
      <button type="button" class="hud-chip-btn" id="btn-rest-full" style="width:100%;padding:12px;" ${(sd && (sd.rubies || 0) < fullRestCost) ? "disabled" : ""}>
        ✨ Deep Slumber — Full 100% HP & MP (${fullRestCost === 0 ? "Free" : `◆ ${fullRestCost}`})
      </button>
    `;

    const closeEventModal = () => {
      modal.classList.add("hidden");
      modal.style.display = "none";
    };

    const btnHalf = document.getElementById("btn-rest-half");
    if (btnHalf) {
      btnHalf.onclick = () => {
        performCampfireRest(0.5, 0);
        if (typeof window.showToast === "function") window.showToast("🔥 Restored 50% HP & MP!");
        closeEventModal();
        finishRest();
      };
    }

    const btnFull = document.getElementById("btn-rest-full");
    if (btnFull) {
      btnFull.onclick = () => {
        if (performCampfireRest(1.0, fullRestCost)) {
          if (typeof window.showToast === "function") window.showToast("✨ Full 100% HP & MP restored!");
          closeEventModal();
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
