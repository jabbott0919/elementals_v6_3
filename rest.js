// rest.js — Elementals v7.0 Campfire Rest Sanctuary (forge_and_economy.csv REST_CAMPFIRE)

const RestModal = (() => {
 let onCloseCallback = null;

 function getSave() {
 return window.saveData || window.GameState;
 }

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

 let revivedAny = false;
 const cpRest = (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function")
  ? (window.AchievementSystem.getEquippedCosmeticPassives(sd).stats || {})
  : {};
 const bonusRestLb = Number(cpRest.campfireBonusLb || 0);

 (sd.party || []).forEach(h => {
 const maxHp = Number(h.maxHp || 100);
 const maxMp = Number(h.maxMp || 50);
 const isKo = (h.hp || 0) <= 0;
 if (isKo) revivedAny = true;

 if (pct >= 1.0) {
 h.hp = maxHp;
 h.mp = maxMp;
 } else if (isKo) {
 h.hp = Math.max(1, Math.round(maxHp * 0.50));
 h.mp = Math.min(maxMp, Math.max(Math.round(maxMp * 0.50), (h.mp || 0) + Math.round(maxMp * pct)));
 } else {
 h.hp = Math.min(maxHp, (h.hp || 0) + Math.round(maxHp * pct));
 h.mp = Math.min(maxMp, (h.mp || 0) + Math.round(maxMp * pct));
 }
 if (bonusRestLb > 0) {
 h.lb = Math.min(300, Number(h.lb || 0) + bonusRestLb);
 }
 h.statuses = [];
 });

 if (window.AchievementSystem) {
   if (revivedAny && typeof window.AchievementSystem.recordCombatEvent === "function") window.AchievementSystem.recordCombatEvent("REVIVE");
   if (typeof window.AchievementSystem.recordCampfireRest === "function") window.AchievementSystem.recordCampfireRest();
 }
 if (typeof window.writeLocalSave === "function") window.writeLocalSave(sd);
 if (typeof window.updateBoardHud === "function") window.updateBoardHud();
 return true;
 }

 function open(opts = {}) {
 const sd = getSave();
 const bIdx = Number(opts.boardIndex || (sd && sd.boardIndex) || 1);
 onCloseCallback = typeof opts.onClose === "function" ? opts.onClose : null;

 const cpRestOpen = (window.AchievementSystem && typeof window.AchievementSystem.getEquippedCosmeticPassives === "function")
  ? (window.AchievementSystem.getEquippedCosmeticPassives(sd).stats || {})
  : {};
 const isFreeFull = bIdx === 1 || Number(cpRestOpen.freeFullCampfire || 0) > 0;
 const bonusLbOpen = Number(cpRestOpen.campfireBonusLb || 0);
 const fullRestCost = isFreeFull ? 0 : (typeof window.getEconParam === "function" ? window.getEconParam("REST_FULL_COST", 50) : 50);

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
 if (typeof window.showToast === "function") window.showToast(`🔥 Campfire Rest: +50% HP/MP, KO revived & statuses cleansed${bonusLbOpen > 0 ? ` (+${bonusLbOpen} LB)` : ""}!`);
 closeRestModal();
 finishRest();
 };
 }

 const btnFull = document.getElementById("btn-rest-full");
 if (btnFull) {
 btnFull.onclick = () => {
 if (performCampfireRest(1.0, fullRestCost)) {
 if (typeof window.showToast === "function") window.showToast(`✨ Full 100% HP & MP restored${bonusLbOpen > 0 ? ` (+${bonusLbOpen} LB)` : ""}!`);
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
