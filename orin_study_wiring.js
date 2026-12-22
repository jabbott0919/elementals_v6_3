// Elementals v7.4 — Orin's Study Menu & Couch Defeat Recovery Wiring
// Drop into other_realm.js (or your Orin's Study UI handler)

// 1. Top-level 3-option menu in Orin's Study
const ORIN_MENU_ROOT = [
  { id: 'banter', label: '1. Basic Banter', action: () => playRandomOrinLine('Basic Banter') },
  { id: 'sovereigns', label: '2. Tell us about the Sovereigns.', action: () => openOrinTab('Sovereign Lore') },
  { id: 'questions', label: '3. Can we ask you some questions?', action: () => openOrinTab('General Lore & Questions') }
];

// Filter rows directly from your parsed elementals_master_dialogue_final.csv
function getOrinMenuRows(tabName) {
  return masterDialogue.filter(row => row.menu_tab === tabName);
}

// Random idle banter picker (ORIN_BANTER_01 – ORIN_BANTER_05)
function playRandomOrinLine(tabName) {
  const pool = getOrinMenuRows(tabName);
  if (!pool.length) return;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  showOrinDialogue(pick.dialogue_text);
}

// Populates the clickable sub-menu using short menu_label buttons
function openOrinTab(tabName) {
  const rows = getOrinMenuRows(tabName);
  // For 'Sovereign Lore', filter out Sealed/Cleared rows that don't match the player's unlock state
  renderOrinButtons(rows.map(row => ({
    label: row.menu_label,
    onClick: () => showOrinDialogue(row.dialogue_text)
  })));
}

// 2. Couch Defeat Recovery Screen (pair with assets/videos/orin_defeat_loop.mp4)
function showPartyDefeatRecovery() {
  const wipeIds = ['ORIN_WIPE_01', 'ORIN_WIPE_02'];
  const lineId = wipeIds[Math.floor(Math.random() * wipeIds.length)];
  const row = masterDialogue.find(r => r.line_id === lineId);

  playLoopingBackground('assets/videos/orin_defeat_loop.mp4', { dissolveSeconds: 0.5 });
  showBanner('HP/MP Fully Restored!');
  if (row) showOrinDialogue(row.dialogue_text);
}
