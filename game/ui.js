/* ui.js — everything the player sees change: inventory, hints, timer,
   messages and panels. It touches the DOM; it never decides puzzle rules. */

'use strict';

/** The five hints, each one more specific than the last. */
const HINTS = [
  'Something glints under the worn rug by the desk. Lift it and look.',
  'The desk drawer is locked. A small brass key would fit it — check under the rug.',
  'The note says the clock stopped when the master vanished: a quarter past three. Set the clock to 3:15.',
  'Since the clock chimed, the portrait hangs crooked. Slide it aside and look behind it.',
  'The safe wants four digits — the time on the note, 0315. The door wants the word for gold: GOLD.',
];

/** The things the player can carry, in the order they are found. */
const ITEM_CATALOG = {
  brassKey: { id: 'brassKey', icon: '🔑', name: 'Brass key' },
  note: { id: 'note', icon: '✉', name: 'Note' },
  ironKey: { id: 'ironKey', icon: '🗝', name: 'Iron key' },
  aurum: { id: 'aurum', icon: '📖', name: 'Aurum' },
};

/** Fresh interface state. */
function createUiState() {
  return {
    inventory: [],
    selectedItemId: null,
    hintIndex: 0,
    steps: 0,
    secondsElapsed: 0,
    timerStarted: false,
    timerHandle: null,
  };
}

/* ---------------- messages ---------------- */

let messageTimer = null;

/** Show a line in the message bar for a few seconds. */
function showMessage(text) {
  const bar = document.getElementById('message-bar');
  bar.textContent = text;
  bar.classList.add('show');
  if (messageTimer !== null) clearTimeout(messageTimer);
  messageTimer = setTimeout(function () {
    bar.classList.remove('show');
  }, 4200);
}

/* ---------------- inventory ---------------- */

/** Add an item to the first free slot and select it. */
function addToInventory(ui, itemId) {
  const item = ITEM_CATALOG[itemId];
  if (!item) return false;
  if (ui.inventory.some(function (entry) { return entry.id === itemId; })) return false;
  ui.inventory.push(item);
  ui.selectedItemId = itemId;
  renderInventory(ui);
  return true;
}

/** True when the player carries the item. */
function hasItem(ui, itemId) {
  return ui.inventory.some(function (entry) { return entry.id === itemId; });
}

/** The currently selected item, or null. */
function selectedItem(ui) {
  if (!ui.selectedItemId) return null;
  return ITEM_CATALOG[ui.selectedItemId] || null;
}

/** Draw the inventory slots from the ui state. */
function renderInventory(ui) {
  const slots = document.querySelectorAll('#inventory-slots .slot');
  slots.forEach(function (slot, index) {
    const item = ui.inventory[index];
    slot.classList.remove('selected');
    if (item) {
      slot.innerHTML = '';
      const icon = document.createElement('span');
      icon.textContent = item.icon;
      const name = document.createElement('span');
      name.className = 'slot-name';
      name.textContent = item.name;
      slot.appendChild(icon);
      slot.appendChild(name);
      if (ui.selectedItemId === item.id) slot.classList.add('selected');
      slot.setAttribute('aria-label', item.name);
    } else {
      slot.innerHTML = '<span class="slot-empty">—</span>';
      slot.removeAttribute('aria-label');
    }
  });
}

/** Click a slot to select (or deselect) that item. */
function toggleInventorySelection(ui, index) {
  const item = ui.inventory[index];
  if (!item) return;
  ui.selectedItemId = ui.selectedItemId === item.id ? null : item.id;
  renderInventory(ui);
}

/* ---------------- hints ---------------- */

/** Show the next hint; returns false when none are left. */
function showNextHint(ui) {
  if (ui.hintIndex >= HINTS.length) return false;
  const hint = HINTS[ui.hintIndex];
  ui.hintIndex++;
  document.getElementById('hints-left').textContent = String(HINTS.length - ui.hintIndex);
  if (ui.hintIndex >= HINTS.length) {
    document.getElementById('hint-button').disabled = true;
  }
  showMessage('Hint ' + ui.hintIndex + ' of ' + HINTS.length + ': ' + hint);
  return true;
}

/* ---------------- timer and steps ---------------- */

/** Format seconds as mm:ss. */
function formatElapsed(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return String(minutes).padStart(2, '0') + ':' + String(rest).padStart(2, '0');
}

/** Start the clock on the player's first meaningful click. */
function startTimerIfNeeded(ui) {
  if (ui.timerStarted) return;
  ui.timerStarted = true;
  ui.timerHandle = setInterval(function () {
    ui.secondsElapsed++;
    document.getElementById('timer').textContent = formatElapsed(ui.secondsElapsed);
  }, 1000);
}

/** Stop the clock (on escape) and return the final time. */
function stopTimer(ui) {
  if (ui.timerHandle !== null) {
    clearInterval(ui.timerHandle);
    ui.timerHandle = null;
  }
  return formatElapsed(ui.secondsElapsed);
}

/** Count one meaningful action and show it. */
function countStep(ui) {
  ui.steps++;
  document.getElementById('step-count').textContent = String(ui.steps);
}

/* ---------------- progress ---------------- */

/** Move the escape-progress bar to the solved count out of seven. */
function renderProgress(solved, total) {
  const fill = document.getElementById('progress-fill');
  fill.style.width = Math.round((solved / total) * 100) + '%';
  document.getElementById('progress-text').textContent = solved + ' / ' + total + ' clues solved';
}

/* ---------------- panels ---------------- */

/** Open one overlay panel and hide the rest. */
function openPanel(panelId) {
  document.querySelectorAll('.overlay').forEach(function (panel) {
    panel.hidden = true;
  });
  const panel = document.getElementById(panelId);
  if (panel) panel.hidden = false;
}

/** Hide every overlay panel. */
function closeAllPanels() {
  document.querySelectorAll('.overlay').forEach(function (panel) {
    panel.hidden = true;
  });
}

/** Show the win screen with the final time and step count. */
function showWinScreen(ui) {
  const time = stopTimer(ui);
  document.getElementById('win-stats').textContent =
    'Escaped in ' + time + ' · ' + ui.steps + ' steps · all 7 clues solved.';
  openPanel('win-screen');
}
