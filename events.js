// events.js — GDD v6.8 60-Card Event Deck Engine (elementals_events_v6.2.csv + BLESS_08 & WILD_08) (Patched)

const EventSystem = (() => {
  let onCompleteCallback = null;

  function getTables() {
    return (window.GameData && window.GameData.tables) || {};
  }

  function getSave() {
    return window.saveData || window.GameState;
  }

  function roll1d20() {
    return Math.floor(Math.random() * 20) + 1;
  }

  function clampSlotTemper(sd, key, delta = 1) {
    if (!sd.slotTemper || typeof sd.slotTemper !== "object") sd.slotTemper = {};
    const cur = Number(sd.slotTemper[key] || 0);
    const next = Math.min(5, Math.max(0, cur + delta));
    sd.slotTemper[key] = next;
    return next;
  }

  function applyPartyHpDeltaPct(sd, pct) {
    (sd.party || []).forEach(h => {
      const maxHp = Number(h.maxHp || 100);
      const delta = Math.round(maxHp * pct);
      if (delta >= 0) {
        if (h.hp > 0) h.hp = Math.min(maxHp, h.hp + delta);
      } else if (h.hp > 0) {
        h.hp = Math.max(1, h.hp + delta);
      }
    });
  }

  function applyPartyMpDeltaPct(sd, pct) {
    (sd.party || []).forEach(h => {
      const maxMp = Number(h.maxMp || 50);
      const delta = Math.round(maxMp * pct);
      h.mp = Math.min(maxMp, Math.max(0, (h.mp || 0) + delta));
    });
  }

  function applyPartyLimitDelta(sd, delta) {
    (sd.party || []).forEach(h => {
      h.lb = Math.min(300, Math.max(0, (h.lb || 0) + delta));
    });
  }

  function resolveCardEffect(card, bIdx, tId, finishEvent) {
    const sd = getSave();
    if (!sd) return "Nothing happened.";
    const id = String(card.card_id || "").toUpperCase();
    const needsRoll = String(card.trigger_type || "").toLowerCase() === "1d20";
    const roll = needsRoll ? roll1d20() : null;
    const rollPrefix = roll !== null ? `[1d20 Rolled: ${roll}] ` : "";
    const high = roll !== null && roll >= 11;
    const superHigh = roll !== null && roll >= 18;

    switch (id) {
      // ===== BLESSINGS (BLESS_01 .. BLESS_20) =====
      case "BLESS_01":
        if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(true);
        return "Restored 100% Max HP and 100% Max MP to the entire party!";
      case "BLESS_02": {
        const gain = (high ? 150 : 75) * bIdx;
        sd.rubies = (sd.rubies || 0) + gain;
        return `${rollPrefix}Mined a rich Ruby vein for +${gain} Rubies!`;
      }
      case "BLESS_03":
        sd.tileIndex = Math.min(100, Number(sd.tileIndex || 1) + 5);
        if (typeof window.grantPartyXp === "function") window.grantPartyXp(30);
        return "Windfall Shrine advances the party +5 tiles and grants +30 XP!";
      case "BLESS_04":
        applyPartyLimitDelta(sd, 50);
        return "Charged +50 Limit Gauge for all 4 heroes!";
      case "BLESS_05":
        sd.pendingModifiers.shieldPct = 0.20;
        sd.pendingModifiers.shieldEncounters = 2;
        return "Granted a 20% Max HP Shield for the next 2 encounters!";
      case "BLESS_06":
        sd.pendingModifiers.magicPowerPct = 0.15;
        sd.pendingModifiers.magicEncounters = 3;
        return "Party Magic Power & WIS increased by +15% for 3 encounters!";
      case "BLESS_07": {
        const topTier = Math.min(13, bIdx === 5 ? 13 : bIdx * 3);
        const minTier = Math.max(1, topTier - 2);
        if (window.LootSystem && typeof window.LootSystem.rollSmartArmorDrop === "function") {
          const res = window.LootSystem.rollSmartArmorDrop(minTier, topTier, 50);
          if (res.item) return `Unlocked Armory piece: ${res.item.name}!`;
          sd.rubies = (sd.rubies || 0) + res.bonusRubies;
          return `Bracket mastered! Converted duplicate into +${res.bonusRubies} Rubies!`;
        }
        sd.rubies = (sd.rubies || 0) + 100 * bIdx;
        return `Found +${100 * bIdx} Rubies!`;
      }
      case "BLESS_08": {
        // Updated GDD v6.7 Section 4.4: +1 Permanent Slot Temper Rank (up to +5 cap) on Weapon Slot
        const heroes = sd.party || [];
        const targetHero = heroes.find(h => Number((sd.slotTemper && sd.slotTemper[`${h.hero_id.toLowerCase()}_weapon`]) || 0) < 5) || heroes[0];
        if (targetHero) {
          const key = `${targetHero.hero_id.toLowerCase()}_weapon`;
          const newRank = clampSlotTemper(sd, key, 1);
          if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
          return `Spectral Blacksmith tempered ${targetHero.name}'s Weapon Slot to +${newRank}!`;
        }
        return "Weapon Slot already at +5 Sovereign cap!";
      }
      case "BLESS_09":
        sd.pendingModifiers.fireHolyBonusPct = 0.15;
        sd.pendingModifiers.fireHolyEncounters = 3;
        return "+15% Fire, Holy & Radiation potency for 3 encounters!";
      case "BLESS_10":
        sd.pendingModifiers.waterWindBonusPct = 0.15;
        sd.pendingModifiers.freezeExtendRounds = 1;
        sd.pendingModifiers.waterWindEncounters = 3;
        return "+15% Water & Wind DMG and +1 Freeze round for 3 encounters!";
      case "BLESS_11":
        sd.pendingModifiers.frontlineDefPct = 0.20;
        sd.pendingModifiers.frontlineEncounters = 3;
        return "+20% P.DEF and M.RES for Beefstew & frontline for 3 encounters!";
      case "BLESS_12":
        sd.pendingModifiers.lambchopBonusPct = 0.15;
        sd.pendingModifiers.lambchopCritDmgPct = 0.10;
        sd.pendingModifiers.lambchopEncounters = 3;
        return "+15% Dark/Void DMG and +10% Crit DMG for Lambchop for 3 encounters!";
      case "BLESS_13":
        sd.pendingModifiers.spdMod = 4;
        sd.pendingModifiers.spdEncounters = 2;
        sd.pendingModifiers.firstTurnBattles = 2;
        return "+4 SPD and guaranteed first turn in the next 2 battles!";
      case "BLESS_14":
        sd.shopDiscountPct = 25;
        return "Obtained a 25% discount coupon for your next Fixed Shop stop!";
      case "BLESS_15":
        sd.pendingModifiers.autoReviveNextBattle = true;
        return "Phoenix Spark active: first KO'd ally auto-revives at 50% HP next battle!";
      case "BLESS_16":
        if (typeof window.grantPartyXp === "function") window.grantPartyXp(50);
        return "Starlight Map reveals the path ahead and grants +50 Party XP!";
      case "BLESS_17":
        sd.pendingModifiers.forcedNat20NextAttack = true;
        return "Lucky Die blessed! Your next combat attack rolls a guaranteed Natural 20!";
      case "BLESS_18":
        sd.pendingModifiers.synergyBonusPct = 0.25;
        sd.pendingModifiers.synergyEncounters = 3;
        return "Dual-Element Detonations deal +25% bonus damage for 3 encounters!";
      case "BLESS_19":
        applyPartyHpDeltaPct(sd, 0.60);
        applyPartyMpDeltaPct(sd, 0.60);
        (sd.party || []).forEach(h => { h.statuses = []; });
        return "Aetherial Feast restores 60% HP/MP and cleanses all status ailments!";
      case "BLESS_20": {
        const gain = 100 * bIdx;
        sd.rubies = (sd.rubies || 0) + gain;
        applyPartyLimitDelta(sd, 25);
        return `Sovereign's Favor grants +${gain} Rubies and +25 Limit Gauge!`;
      }

      // ===== HAZARDS (HAZ_01 .. HAZ_20) =====
      case "HAZ_01":
        if (high) return `${rollPrefix}Resisted the venomous spore cloud!`;
        applyPartyHpDeltaPct(sd, -0.15);
        return `${rollPrefix}Party inhales spores, taking 15% Max HP damage!`;
      case "HAZ_02":
        if (high) return `${rollPrefix}Leapt cleanly across the crumbling bridge!`;
        sd.tileIndex = Math.max(1, Number(sd.tileIndex || 1) - 3);
        applyPartyHpDeltaPct(sd, -0.12);
        return `${rollPrefix}Bridge collapses! Pushed back 3 tiles and lost 12% Max HP.`;
      case "HAZ_03":
        if (typeof window.startCombatEncounter === "function") {
          setTimeout(() => {
            window.startCombatEncounter({
              type: "BATTLE",
              boardId: bIdx,
              tileId: tId,
              ambush: true,
              onVictory: finishEvent,
              onDefeat: finishEvent
            });
          }, 50);
          return "__DEFERRED__";
        }
        return "Shadow Ambush evaded!";
      case "HAZ_04":
        if (high) return `${rollPrefix}Resisted the Mana Drain Obelisk!`;
        applyPartyMpDeltaPct(sd, -0.35);
        return `${rollPrefix}Obelisk drains 35% of party MP!`;
      case "HAZ_05": {
        if (high) return `${rollPrefix}Intimidated the bandits into retreating!`;
        const loss = Math.min(sd.rubies || 0, 40 * bIdx);
        sd.rubies = Math.max(0, (sd.rubies || 0) - loss);
        return `${rollPrefix}Robbed of ${loss} Rubies!`;
      }
      case "HAZ_06":
        sd.pendingModifiers.accEvaModPct = -10;
        sd.pendingModifiers.accEvaEncounters = 2;
        return "Cursed Mist lowers party ACC and EVA by -10% for 2 encounters.";
      case "HAZ_07":
        if (high) return `${rollPrefix}Dodged the erupting magma vent!`;
        applyPartyHpDeltaPct(sd, -0.18);
        return `${rollPrefix}Scorched by magma for 18% Max HP damage!`;
      case "HAZ_08":
        applyPartyLimitDelta(sd, -20);
        return "Void Static drains -20 Limit Gauge from all heroes.";
      case "HAZ_09":
        if (high) return `${rollPrefix}Broke free from the permafrost snare!`;
        sd.pendingModifiers.spdMod = -3;
        sd.pendingModifiers.spdEncounters = 2;
        return `${rollPrefix}Chilled! Party SPD reduced by -3 for 2 encounters.`;
      case "HAZ_10":
        if (typeof window.startCombatEncounter === "function") {
          setTimeout(() => {
            window.startCombatEncounter({
              type: "MIMIC",
              boardId: bIdx,
              tileId: tId,
              ambush: true,
              onVictory: finishEvent,
              onDefeat: finishEvent
            });
          }, 50);
          return "__DEFERRED__";
        }
        return "Mimic Chest escaped!";
      case "HAZ_11":
        if (high) return `${rollPrefix}Resisted the gravity well!`;
        sd.pendingModifiers.halfNextMove = true;
        return `${rollPrefix}Pinned by gravity! Next movement roll is halved.`;
      case "HAZ_12":
        return "Blighted Idol curses the party with Void Hex (-15% M.RES) for 2 encounters.";
      case "HAZ_13":
        if (high) return `${rollPrefix}Kept steady footing across shattered ground!`;
        applyPartyHpDeltaPct(sd, -0.10);
        return `${rollPrefix}Stumbled on shattered ground for 10% Max HP damage!`;
      case "HAZ_14":
        sd.pendingModifiers.mpCostModPct = 25;
        sd.pendingModifiers.mpCostEncounters = 2;
        return "Arcane Backlash: spells cost +25% MP for the next 2 encounters.";
      case "HAZ_15": {
        if (high) return `${rollPrefix}Banished the phantom tollkeeper!`;
        const toll = 35 * bIdx;
        if ((sd.rubies || 0) >= toll) {
          sd.rubies -= toll;
          return `${rollPrefix}Paid ${toll} Rubies at the Phantom Tollgate.`;
        }
        applyPartyHpDeltaPct(sd, -0.20);
        return `${rollPrefix}Couldn't pay the toll—took 20% Max HP Dark damage!`;
      }
      case "HAZ_16":
        if (high) return `${rollPrefix}Shielded eyes from the blinding flare!`;
        return `${rollPrefix}Party is Blinded for Round 1 of the next encounter!`;
      case "HAZ_17":
        sd.tileIndex = Math.max(1, Number(sd.tileIndex || 1) - 4);
        return "Rift Distortion teleports the party backward 4 tiles!";
      case "HAZ_18":
        sd.pendingModifiers.pdefModPct = -15;
        sd.pendingModifiers.pdefEncounters = 2;
        return "Rust Spores reduce party P.DEF by -15% for 2 encounters.";
      case "HAZ_19":
        sd.pendingModifiers.healRecvModPct = -25;
        sd.pendingModifiers.healRecvEncounters = 2;
        return "Soul Chill reduces healing received by -25% for 2 encounters.";
      case "HAZ_20":
        if (high) return `${rollPrefix}Defied Malakor's crushing gaze!`;
        applyPartyHpDeltaPct(sd, -0.15);
        applyPartyLimitDelta(sd, -15);
        return `${rollPrefix}Dread strikes! Lost 15% Max HP and -15 Limit Gauge.`;

      // ===== WILD MAGIC (WILD_01 .. WILD_20) =====
      case "WILD_01": {
        if (high) {
          const win = 120 * bIdx;
          sd.rubies = (sd.rubies || 0) + win;
          return `${rollPrefix}Trickster's Dice pays out +${win} Rubies!`;
        }
        const lose = Math.min(sd.rubies || 0, 60 * bIdx);
        sd.rubies = Math.max(0, (sd.rubies || 0) - lose);
        return `${rollPrefix}Snake eyes! Lost ${lose} Rubies.`;
      }
      case "WILD_02":
        if (high) {
          sd.tileIndex = Math.min(100, Number(sd.tileIndex || 1) + 8);
          return `${rollPrefix}Chaos Portal warps the party +8 tiles forward!`;
        }
        sd.tileIndex = Math.max(1, Number(sd.tileIndex || 1) - 4);
        return `${rollPrefix}Chaos Portal warps the party -4 tiles backward!`;
      case "WILD_03": {
        if (high) {
          const heroes = sd.party || [];
          const h = heroes[Math.floor(Math.random() * heroes.length)];
          if (h) h.lb = Math.max(h.lb || 0, 100);
          return `${rollPrefix}Overcharged! ${h ? h.name : "A hero"} gained 100 Limit Gauge!`;
        }
        applyPartyHpDeltaPct(sd, -0.15);
        return `${rollPrefix}Volatile Aether backfires for 15% Max HP damage!`;
      }
      case "WILD_04": {
        if (high && window.LootSystem) {
          const res = Math.random() < 0.5
            ? window.LootSystem.rollSmartRelicDrop(50)
            : window.LootSystem.rollSmartArmorDrop(1, Math.min(13, bIdx * 3), 50);
          if (res.item) return `${rollPrefix}Mystery Box yielded ${res.item.name}!`;
        }
        sd.rubies = (sd.rubies || 0) + 10;
        return `${rollPrefix}Found 10 Rubies inside the Mystery Box.`;
      }
      case "WILD_05": {
        const cur = sd.rubies || 0;
        if (superHigh) {
          const bonus = Math.min(300 * bIdx, cur * 2);
          sd.rubies = cur + bonus;
          return `${rollPrefix}JACKPOT! Pouch increased by +${bonus} Rubies!`;
        }
        if (high) {
          const bonus = Math.min(300 * bIdx, cur);
          sd.rubies = cur + bonus;
          return `${rollPrefix}Doubled! Pouch increased by +${bonus} Rubies!`;
        }
        const loss = Math.round(cur * 0.20);
        sd.rubies = Math.max(0, cur - loss);
        return `${rollPrefix}Lost 20% of pouch (${loss} Rubies).`;
      }
      case "WILD_06":
        if (high) {
          sd.pendingModifiers.synergyBonusPct = 0.30;
          sd.pendingModifiers.synergyEncounters = 3;
          return `${rollPrefix}Elemental Synergy reactions deal +30% DMG for 3 fights!`;
        }
        sd.pendingModifiers.randomizeTurnOrderNext = true;
        return `${rollPrefix}Turn order scrambled for the next battle!`;
      case "WILD_07":
        if (!high) applyPartyHpDeltaPct(sd, -0.20);
        sd.pendingModifiers.atkIntModPct = 25;
        sd.pendingModifiers.atkIntEncounters = 3;
        return `${rollPrefix}${high ? "Shadow Boon!" : "Paid 20% Max HP!"} +25% ATK/INT for 3 encounters!`;
      case "WILD_08": {
        // Updated GDD v6.7 Section 4.4: +1 Random Slot Temper Rank (up to +5 cap) on 11-20; 15% Max HP anvil backlash on 1-10
        if (high) {
          const slots = ["weapon", "Helmet", "Chest", "Gloves", "Legs", "Feet", "Cape", "Necklace", "Ring 1", "Ring 2"];
          const heroes = sd.party || [];
          const hero = heroes[Math.floor(Math.random() * heroes.length)];
          const slot = slots[Math.floor(Math.random() * slots.length)];
          if (hero) {
            const key = `${hero.hero_id.toLowerCase()}_${slot}`;
            const rank = clampSlotTemper(sd, key, 1);
            if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
            return `${rollPrefix}Anvil surges! ${hero.name}'s ${slot} slot tempered to +${rank}!`;
          }
        }
        applyPartyHpDeltaPct(sd, -0.15);
        return `${rollPrefix}Anvil Backlash! Party takes 15% Max HP damage!`;
      }
      case "WILD_09":
        if (high) {
          sd.pendingModifiers.nextMoveBonus = 2;
          return `${rollPrefix}Time Loop! Your next board movement roll gains +2 tiles!`;
        }
        applyPartyMpDeltaPct(sd, -0.15);
        return `${rollPrefix}Caught in temporal stasis—lost 15% Max MP.`;
      case "WILD_10": {
        if (high) {
          const win = 100 * bIdx;
          sd.rubies = (sd.rubies || 0) + win;
          if (typeof window.grantPartyXp === "function") window.grantPartyXp(50);
          return `${rollPrefix}Roulette Jackpot! +${win} Rubies and +50 XP!`;
        }
        const tax = Math.min(sd.rubies || 0, 40 * bIdx);
        sd.rubies = Math.max(0, (sd.rubies || 0) - tax);
        return `${rollPrefix}Roulette Tax! Lost ${tax} Rubies.`;
      }
      case "WILD_11":
        if (high) {
          if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(true);
          return `${rollPrefix}Astral Swap restores 100% HP & MP!`;
        }
        (sd.party || []).forEach(h => {
          const hpPct = (h.hp || 1) / Math.max(1, h.maxHp || 100);
          const mpPct = (h.mp || 0) / Math.max(1, h.maxMp || 50);
          h.hp = Math.max(1, Math.round((h.maxHp || 100) * mpPct));
          h.mp = Math.round((h.maxMp || 50) * hpPct);
        });
        return `${rollPrefix}Swapped current HP% and MP% across the party!`;
      case "WILD_12":
        if (high) {
          sd.pendingModifiers.autoPrimeEnemiesNext = true;
          return `${rollPrefix}All enemies start the next battle with a random Elemental Primer!`;
        }
        return `${rollPrefix}Harmless prismatic sparks crackle in the air.`;
      case "WILD_13":
        if (high && window.LootSystem) {
          window.LootSystem.openChest({ boardIndex: bIdx, tileId: tId, skipMimic: true, onClose: finishEvent });
          return "__DEFERRED__";
        }
        if (typeof window.startCombatEncounter === "function") {
          setTimeout(() => {
            window.startCombatEncounter({
              type: "MIMIC",
              boardId: bIdx,
              tileId: tId,
              ambush: true,
              onVictory: finishEvent,
              onDefeat: finishEvent
            });
          }, 50);
          return "__DEFERRED__";
        }
        return `${rollPrefix}The Gilded Mimic vanishes!`;
      case "WILD_14":
        if (high) {
          sd.pendingModifiers.critDmgBonusPct = 25;
          sd.pendingModifiers.critDmgEncounters = 3;
          return `${rollPrefix}Berserker's Fury: +25% Crit Damage for 3 fights!`;
        }
        sd.pendingModifiers.dmgDealtModPct = 25;
        sd.pendingModifiers.dmgTakenModPct = 15;
        sd.pendingModifiers.recklessEncounters = 2;
        return `${rollPrefix}Reckless Totem: +25% DMG Dealt and +15% DMG Taken for 2 fights!`;
      case "WILD_15":
        if (high) {
          if (typeof window.grantPartyXp === "function") window.grantPartyXp(75);
          applyPartyLimitDelta(sd, 30);
          return `${rollPrefix}Fae Riddle solved! +75 XP and +30 Limit Gauge!`;
        }
        sd.tileIndex = Math.max(1, Number(sd.tileIndex || 1) - 2);
        return `${rollPrefix}Tricked by the Fae! Moved -2 tiles backward.`;
      case "WILD_16":
        if (high) {
          sd.pendingModifiers.voidDarkRadBonusPct = 20;
          sd.pendingModifiers.voidDarkRadEncounters = 3;
          return `${rollPrefix}Void Mastery: +20% Void/Dark/Radiation DMG for 3 fights!`;
        }
        applyPartyHpDeltaPct(sd, -0.12);
        return `${rollPrefix}Void Corruption deals 12% Max HP damage!`;
      case "WILD_17":
        if (high) {
          if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(true);
          if (window.LootSystem) window.LootSystem.grantItemToSave("itm_revive_01", 1);
          return `${rollPrefix}Phoenix Rebirth! Full party heal + 1 Phoenix Feather!`;
        }
        applyPartyHpDeltaPct(sd, -0.15);
        return `${rollPrefix}Phoenix Scorch deals 15% Max HP Fire damage!`;
      case "WILD_18":
        if (high && window.LootSystem) {
          const res = window.LootSystem.rollSmartRelicDrop(50);
          if (res.item) return `${rollPrefix}Unlocked Mastery Relic: ${res.item.name}!`;
        }
        sd.shopPriceModPct = 15;
        return `${rollPrefix}Overpriced! Next Fixed Shop visit costs +15%.`;
      case "WILD_19":
        if (high) {
          sd.pendingModifiers.bonusMoveRollsRemaining = 2;
          sd.pendingModifiers.bonusMoveRollMod = 3;
          return `${rollPrefix}Tailwind! Next 2 board rolls gain +3 tiles!`;
        }
        sd.pendingModifiers.bonusMoveRollsRemaining = 2;
        sd.pendingModifiers.bonusMoveRollMod = -2;
        return `${rollPrefix}Headwind! Next 2 board rolls suffer -2 tiles.`;
      case "WILD_20": {
        if (superHigh) {
          const win = 100 * bIdx;
          sd.rubies = (sd.rubies || 0) + win;
          applyPartyLimitDelta(sd, 100);
          return `${rollPrefix}ASCEND! +100 Limit Gauge for all heroes and +${win} Rubies!`;
        }
        if (high) {
          applyPartyLimitDelta(sd, 40);
          return `${rollPrefix}Nexus Surge! +40 Limit Gauge for all heroes!`;
        }
        applyPartyLimitDelta(sd, -25);
        return `${rollPrefix}Nexus Drain! -25 Limit Gauge across the party.`;
      }
      default: {
        const fallbackRubies = 40 * bIdx;
        sd.rubies = (sd.rubies || 0) + fallbackRubies;
        return `Discovered +${fallbackRubies} Rubies!`;
      }
    }
  }

  function trigger(opts = {}) {
    const sd = getSave();
    const bIdx = Number(opts.boardIndex || (sd && sd.boardIndex) || 1);
    const tId = Number(opts.tileId || (sd && sd.tileIndex) || 1);
    onCompleteCallback = typeof opts.onComplete === "function" ? opts.onComplete : null;

    const finishEvent = () => {
      if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
      if (typeof window.updateBoardHud === "function") window.updateBoardHud();
      if (typeof onCompleteCallback === "function") {
        const cb = onCompleteCallback;
        onCompleteCallback = null;
        cb();
      }
    };

    const deck = (getTables().events || []).filter(c => {
      const bMin = Number(c.board_min || 1);
      const bMax = Number(c.board_max || 5);
      return bIdx >= bMin && bIdx <= bMax;
    });

    const fallbackDeck = [
      {
        card_id: "BLESS_08",
        card_name: "Master Blacksmith",
        category: "Blessing",
        trigger_type: "Auto",
        effect_summary: "The Spectral Blacksmith strikes a free rune: grants +1 Permanent Slot Temper Rank (up to +5 Sovereign cap) on your chosen hero's Weapon Slot in the Persistent Armory."
      },
      {
        card_id: "WILD_08",
        card_name: "Cursed Reforge",
        category: "Wild Magic",
        trigger_type: "1d20",
        effect_summary: "The Spectral Blacksmith strikes the anvil: on 11-20, grants +1 Permanent Slot Temper Rank (up to +5 Sovereign cap) on a random equipped slot; on 1-10, deals 15% Max HP damage."
      }
    ];

    const pool = deck.length > 0 ? deck : fallbackDeck;
    const card = pool[Math.floor(Math.random() * pool.length)];

    const outcome = resolveCardEffect(card, bIdx, tId, finishEvent);
    if (outcome === "__DEFERRED__") return;

    const modal = document.getElementById("modal-event");
    const badgeEl = document.getElementById("event-deck-badge");
    const titleEl = document.getElementById("event-card-title");
    const descEl = document.getElementById("event-card-desc");
    const effectEl = document.getElementById("event-card-effect");
    const contBtn = document.getElementById("btn-event-continue");

    if (!modal || !contBtn) {
      if (typeof window.showToast === "function") window.showToast(outcome);
      finishEvent();
      return;
    }

    const catUpper = String(card.category || "EVENT").toUpperCase();
    if (badgeEl) badgeEl.textContent = `✨ ${catUpper} CARD • ${card.card_id || ""}`;
    if (titleEl) titleEl.textContent = card.card_name || card.card_title || "Astral Event";
    if (descEl) descEl.textContent = card.effect_summary || "";
    if (effectEl) effectEl.textContent = outcome;

    contBtn.onclick = () => {
      modal.classList.add("hidden");
      modal.style.display = "none";
      finishEvent();
    };

    modal.classList.remove("hidden");
    modal.style.display = "flex";
  }

  return { trigger };
})();

window.EventSystem = EventSystem;
