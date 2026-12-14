// events.js — GDD v6.8 Dynamic Board Event Encounters

const EventSystem = (() => {
  let onCompleteCallback = null;

  function getSave() {
    return window.saveData || window.GameState;
  }

  const EVENT_POOL = [
    {
      id: "EVT_ASTRAL_SPRING",
      title: "✨ Starlight Spring",
      body: "A shimmering pool of liquid starlight wells up between ancient stones.",
      choices: [
        {
          label: "Drink deeply (Restore 50% HP & MP)",
          action: (sd) => {
            (sd.party || []).forEach(h => {
              h.hp = Math.min(h.maxHp, (h.hp || 0) + Math.round((h.maxHp || 100) * 0.5));
              h.mp = Math.min(h.maxMp, (h.mp || 0) + Math.round((h.maxMp || 50) * 0.5));
            });
            return "The party feels refreshed (+50% HP/MP)!";
          }
        },
        {
          label: "Collect Ruby sediment (+75 Rubies)",
          action: (sd) => {
            sd.rubies = (sd.rubies || 0) + 75;
            return "Gathered 75 Rubies from the riverbed!";
          }
        }
      ]
    },
    {
      id: "EVT_WANDERING_SCHOLAR",
      title: "📜 Astral Chronicler",
      body: "A hooded scholar offers to share ancient combat tactics in exchange for a small donation.",
      choices: [
        {
          label: "Donate 40 Rubies (+120 Party XP)",
          requiresRubies: 40,
          action: (sd) => {
            sd.rubies -= 40;
            if (typeof window.grantPartyXp === "function") window.grantPartyXp(120);
            return "Studied the tome (+120 Party XP)!";
          }
        },
        {
          label: "Trade stories and depart (+25 Party XP)",
          action: () => {
            if (typeof window.grantPartyXp === "function") window.grantPartyXp(25);
            return "Parted ways amicably (+25 Party XP).";
          }
        }
      ]
    },
    {
      id: "EVT_CURSED_ALTAR",
      title: "🔮 Obsidian Obelisk",
      body: "Dark runes pulse across a monolith. Touching it may yield treasure—or awaken a guardian.",
      choices: [
        {
          label: "Channel the runes (50% +150 Rubies / 50% Elite Ambush)",
          ambushChance: 0.5,
          action: (sd) => {
            sd.rubies = (sd.rubies || 0) + 150;
            return "The obelisk shatters into 150 Rubies!";
          }
        },
        {
          label: "Leave it undisturbed",
          action: () => "You step cautiously past the obelisk."
        }
      ]
    },
    {
      id: "EVT_SUPPLY_CACHE",
      title: "🎒 Abandoned Caravan",
      body: "A broken merchant wagon sits by the trail with intact supply crates.",
      choices: [
        {
          label: "Salvage potions (+1 Healing Draught, +1 Ether)",
          action: () => {
            if (window.LootSystem) {
              window.LootSystem.grantItemToSave("CONS_01", 1);
              window.LootSystem.grantItemToSave("CONS_02", 1);
            }
            return "Recovered a Healing Draught and an Ether!";
          }
        },
        {
          label: "Search the strongbox (+60 Rubies)",
          action: (sd) => {
            sd.rubies = (sd.rubies || 0) + 60;
            return "Found 60 Rubies inside the lockbox!";
          }
        }
      ]
    }
  ];

  function trigger(opts = {}) {
    const sd = getSave();
    const bIdx = Number(opts.boardIndex || (sd && sd.boardIndex) || 1);
    const tId = Number(opts.tileId || (sd && sd.tileIndex) || 1);
    onCompleteCallback = typeof opts.onComplete === "function" ? opts.onComplete : null;

    const evt = EVENT_POOL[Math.floor(Math.random() * EVENT_POOL.length)];
    const modal = document.getElementById("modal-event");
    const titleEl = document.getElementById("event-modal-title");
    const bodyEl = document.getElementById("event-modal-body");
    const choicesEl = document.getElementById("event-choices-list");

    const finishEvent = () => {
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
      if (typeof window.updateBoardHud === "function") window.updateBoardHud();
      if (typeof onCompleteCallback === "function") {
        const cb = onCompleteCallback;
        onCompleteCallback = null;
        cb();
      }
    };

    if (!modal || !choicesEl || !evt) {
      if (sd) sd.rubies = (sd.rubies || 0) + 50;
      if (typeof window.showToast === "function") window.showToast("✨ Found 50 Rubies!");
      finishEvent();
      return;
    }

    if (titleEl) titleEl.textContent = evt.title;
    if (bodyEl) bodyEl.textContent = evt.body;

    choicesEl.innerHTML = evt.choices.map((ch, idx) => {
      const disabled = ch.requiresRubies && sd && (sd.rubies || 0) < ch.requiresRubies ? "disabled" : "";
      return `
        <button type="button" class="hud-chip-btn event-choice-btn" data-cidx="${idx}" style="width:100%;padding:12px;" ${disabled}>
          ${ch.label}
        </button>
      `;
    }).join("");

    choicesEl.querySelectorAll(".event-choice-btn").forEach(btn => {
      btn.onclick = () => {
        const choice = evt.choices[Number(btn.dataset.cidx)];
        modal.classList.add("hidden");
        modal.style.display = "none";

        if (choice && choice.ambushChance && Math.random() < choice.ambushChance && typeof window.startCombatEncounter === "function") {
          if (typeof window.showToast === "function") window.showToast("⚠️ It's an ambush!");
          window.startCombatEncounter({
            type: "ELITE",
            boardId: bIdx,
            tileId: tId,
            onVictory: finishEvent,
            onDefeat: finishEvent
          });
          return;
        }

        if (choice && typeof choice.action === "function") {
          const msg = choice.action(sd);
          if (msg && typeof window.showToast === "function") window.showToast(msg);
        }
        finishEvent();
      };
    });

    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  return { trigger };
})();

window.EventSystem = EventSystem;
