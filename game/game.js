/* game.js — the wiring: clicks on the room call the puzzle rules in
   puzzles.js and the screen updates in ui.js. No puzzle rule lives here. */

'use strict';

const puzzle = createPuzzleState();
const ui = createUiState();
let safeCodeEntry = '';
let doorWordEntry = '';

/** Refresh the wall clock hands and caption from the puzzle state. */
function paintWallClock() {
  const hourAngle = ((puzzle.clockHour % 12) * 30) + (puzzle.clockMinute * 0.5);
  const minuteAngle = puzzle.clockMinute * 6;
  document.getElementById('clock-hour-hand').style.transform = 'rotate(' + hourAngle + 'deg)';
  document.getElementById('clock-minute-hand').style.transform = 'rotate(' + minuteAngle + 'deg)';
  document.getElementById('clock-caption').textContent = puzzle.clockSet
    ? 'Stopped at 3:15 — it chimed!'
    : 'Stopped at ' + clockDisplay(puzzle);
}

/** Refresh the escape-progress bar from the puzzle state. */
function paintProgress() {
  renderProgress(solvedStepCount(puzzle), PUZZLE_STEPS.length);
}

/** One meaningful player action: start the timer and count the step. */
function noteAction() {
  startTimerIfNeeded(ui);
  countStep(ui);
}

/** The safe keypad display: entered digits, blanks for the rest. */
function paintSafeCode() {
  const shown = (safeCodeEntry + '____').slice(0, 4).split('').join(' ');
  document.getElementById('safe-code-display').textContent = shown;
}

/** The door word display: entered letters, blanks for the rest. */
function paintDoorWord() {
  const shown = (doorWordEntry + '____').slice(0, 4).split('').join(' ');
  document.getElementById('door-word-display').textContent = shown;
}

/* ---------------- room hotspots ---------------- */

function onRugClicked() {
  noteAction();
  if (liftRug(puzzle)) {
    document.getElementById('rug').classList.add('lifted');
    document.getElementById('brass-key').classList.add('visible');
    showMessage('You lift the corner of the rug. A brass key glints underneath.');
  } else if (!puzzle.brassKeyTaken) {
    showMessage('The rug is lifted. The brass key is still there — take it.');
  } else {
    showMessage('Nothing else hides under the rug.');
  }
  paintProgress();
}

function onBrassKeyClicked(event) {
  event.stopPropagation();
  noteAction();
  if (takeBrassKey(puzzle)) {
    document.getElementById('brass-key').classList.remove('visible');
    addToInventory(ui, 'brassKey');
    showMessage('Brass key taken. Small, old, and warm from the floorboards.');
  }
  paintProgress();
}

function onDeskClicked() {
  noteAction();
  const reason = blockedReason(puzzle, 'desk');
  if (reason === 'locked') {
    if (selectedItem(ui) && selectedItem(ui).id === 'brassKey') {
      unlockDrawerWithBrassKey(puzzle, true);
      document.getElementById('desk-drawer').classList.add('unlocked', 'open');
      document.getElementById('drawer-note').classList.add('visible');
      showMessage('The brass key turns. The drawer slides open — a folded note lies inside.');
    } else {
      showMessage('The desk drawer is locked. It needs a small key.');
    }
  } else if (puzzle.drawerOpen && !puzzle.noteRead) {
    showMessage('The open drawer holds a folded note. Read it.');
  } else {
    showMessage('The drawer stands open and empty now.');
  }
  paintProgress();
}

function onNoteClicked(event) {
  event.stopPropagation();
  noteAction();
  if (readDrawerNote(puzzle)) {
    addToInventory(ui, 'note');
    openPanel('note-modal');
  } else {
    openPanel('note-modal');
  }
  paintProgress();
}

function onClockClicked() {
  noteAction();
  document.getElementById('clock-set-display').textContent = clockDisplay(puzzle);
  openPanel('clock-panel');
}

function onPortraitClicked() {
  noteAction();
  const reason = blockedReason(puzzle, 'portrait');
  if (reason === 'stuck') {
    showMessage('The portrait hangs crooked but will not move. Something holds it fast.');
    return;
  }
  if (movePortrait(puzzle)) {
    document.getElementById('portrait').classList.add('slid-aside');
    document.getElementById('safe').classList.add('revealed');
    showMessage('The portrait swings aside on a hidden hinge. A wall safe!');
  } else {
    showMessage('Behind the portrait: a wall safe with four brass wheels.');
  }
  paintProgress();
}

function onSafeClicked() {
  noteAction();
  if (!puzzle.portraitMoved) return;
  if (puzzle.safeOpen) {
    showMessage('The safe stands open. The iron key is inside — take it.');
    return;
  }
  safeCodeEntry = '';
  paintSafeCode();
  openPanel('safe-panel');
}

function onIronKeyClicked(event) {
  event.stopPropagation();
  noteAction();
  if (takeIronKey(puzzle)) {
    document.getElementById('iron-key-on-shelf').style.visibility = 'hidden';
    addToInventory(ui, 'ironKey');
    showMessage('Iron key taken. Heavy, cold — the key to the door’s bolt.');
  }
  paintProgress();
}

function onBookshelfClicked() {
  noteAction();
  document.getElementById('book-readout').textContent = '';
  openPanel('books-panel');
}

function onDoorClicked() {
  noteAction();
  const reason = blockedReason(puzzle, 'door');
  if (reason === 'bolted') {
    if (selectedItem(ui) && selectedItem(ui).id === 'ironKey') {
      unboltDoorWithIronKey(puzzle, true);
      document.getElementById('door').classList.add('unbolted');
      showMessage('The iron key draws the bolt back with a heavy clunk. Now the word lock.');
    } else {
      showMessage('The door is bolted. The bolt needs a heavy iron key — and the plate reads AURUM.');
    }
    return;
  }
  doorWordEntry = '';
  paintDoorWord();
  openPanel('door-panel');
}

/* ---------------- panel buttons ---------------- */

function onClockDialButton(button) {
  noteAction();
  const action = button.getAttribute('data-clock');
  if (action === 'hour-up') turnClockHand(puzzle, 'hour', 1);
  if (action === 'hour-down') turnClockHand(puzzle, 'hour', -1);
  if (action === 'minute-up') turnClockHand(puzzle, 'minute', 5);
  if (action === 'minute-down') turnClockHand(puzzle, 'minute', -5);
  document.getElementById('clock-set-display').textContent = clockDisplay(puzzle);
}

function onClockSetButton() {
  noteAction();
  const result = setClock(puzzle);
  if (result === 'correct') {
    paintWallClock();
    closeAllPanels();
    showMessage('The clock chimes — three, then a quarter past. Somewhere, a hinge sighs loose.');
  } else if (result === 'already') {
    closeAllPanels();
  } else {
    showMessage('You set the clock, but nothing happens. That is not the hour the master vanished.');
  }
  paintProgress();
}

function onSafeDigitButton(button) {
  noteAction();
  if (safeCodeEntry.length >= 4) return;
  safeCodeEntry += button.getAttribute('data-digit');
  paintSafeCode();
}

function onSafeOpenButton() {
  noteAction();
  if (safeCodeEntry.length < 4) {
    showMessage('The safe wants four digits.');
    return;
  }
  const result = trySafeCode(puzzle, safeCodeEntry);
  if (result === 'correct') {
    document.getElementById('safe').classList.add('open');
    closeAllPanels();
    showMessage('The safe clicks open. An iron key rests on the velvet shelf.');
  } else {
    safeCodeEntry = '';
    paintSafeCode();
    showMessage('The wheels spin back. Wrong code — the note knew the time.');
  }
  paintProgress();
}

const BOOK_FLAVOUR = {
  Herbs: 'Herbs: a pressed sprig falls out. Nothing but dust and old leaves.',
  Salts: 'Salts: page after page of white crystals. No secret here.',
  Stars: 'Stars: charts of a sky no one has seen in three hundred years.',
  Elixirs: 'Elixirs: the recipes all end with the same warning — do not drink.',
  Tides: 'Tides: timetables of a sea that never reaches this room.',
  Ores: 'Ores: sketches of veins of metal, none of them gold.',
  Ashes: 'Ashes: the last page is burnt away. Someone did not want it read.',
};

function onBookButton(button) {
  noteAction();
  const title = button.getAttribute('data-book');
  const readout = document.getElementById('book-readout');
  if (title === 'Aurum') {
    if (readAurumBook(puzzle)) {
      addToInventory(ui, 'aurum');
    }
    readout.textContent = '“Aurum — the old word for gold. The door’s plate reads AURUM, and its lock wants the word: GOLD.”';
    showMessage('Aurum: gold. The door’s word lock wants GOLD.');
  } else {
    readout.textContent = BOOK_FLAVOUR[title] || '';
  }
  paintProgress();
}

function onDoorLetterButton(button) {
  noteAction();
  if (doorWordEntry.length >= 4) return;
  doorWordEntry += button.getAttribute('data-letter');
  paintDoorWord();
}

function onDoorTryButton() {
  noteAction();
  if (doorWordEntry.length < 4) {
    showMessage('The word lock wants four letters.');
    return;
  }
  const result = tryDoorWord(puzzle, doorWordEntry);
  if (result === 'correct') {
    document.getElementById('door').classList.add('open');
    closeAllPanels();
    showMessage('G-O-L-D. The lock turns. The door swings open.');
    paintProgress();
    setTimeout(function () { showWinScreen(ui); }, 900);
  } else {
    doorWordEntry = '';
    paintDoorWord();
    showMessage('The lock does not move. The word is not that one — what does AURUM mean?');
  }
}

/* ---------------- wiring ---------------- */

function bindHotspot(id, handler) {
  const element = document.getElementById(id);
  element.addEventListener('click', handler);
  element.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handler(event);
    }
  });
}

function bindAll() {
  bindHotspot('rug', onRugClicked);
  bindHotspot('brass-key', onBrassKeyClicked);
  bindHotspot('desk', onDeskClicked);
  bindHotspot('drawer-note', onNoteClicked);
  bindHotspot('wall-clock', onClockClicked);
  bindHotspot('portrait', onPortraitClicked);
  document.getElementById('safe').addEventListener('click', onSafeClicked);
  bindHotspot('iron-key-on-shelf', onIronKeyClicked);
  bindHotspot('bookshelf', onBookshelfClicked);
  bindHotspot('door', onDoorClicked);

  document.querySelectorAll('#inventory-slots .slot').forEach(function (slot) {
    slot.addEventListener('click', function () {
      toggleInventorySelection(ui, Number(slot.getAttribute('data-slot')));
    });
  });

  document.querySelectorAll('[data-clock]').forEach(function (button) {
    button.addEventListener('click', function () { onClockDialButton(button); });
  });
  document.getElementById('clock-set-button').addEventListener('click', onClockSetButton);

  document.querySelectorAll('#safe-keypad [data-digit]').forEach(function (button) {
    button.addEventListener('click', function () { onSafeDigitButton(button); });
  });
  document.getElementById('safe-clear').addEventListener('click', function () {
    noteAction();
    safeCodeEntry = '';
    paintSafeCode();
  });
  document.getElementById('safe-open').addEventListener('click', onSafeOpenButton);

  document.querySelectorAll('.panel-book').forEach(function (button) {
    button.addEventListener('click', function () { onBookButton(button); });
  });

  document.querySelectorAll('#door-keyboard [data-letter]').forEach(function (button) {
    button.addEventListener('click', function () { onDoorLetterButton(button); });
  });
  document.getElementById('door-backspace').addEventListener('click', function () {
    noteAction();
    doorWordEntry = doorWordEntry.slice(0, -1);
    paintDoorWord();
  });
  document.getElementById('door-try-button').addEventListener('click', onDoorTryButton);

  document.querySelectorAll('.close-panel').forEach(function (button) {
    button.addEventListener('click', closeAllPanels);
  });
  document.getElementById('hint-button').addEventListener('click', function () {
    noteAction();
    showNextHint(ui);
  });
  document.getElementById('restart-button').addEventListener('click', function () {
    window.location.reload();
  });
  document.getElementById('play-again-button').addEventListener('click', function () {
    window.location.reload();
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeAllPanels();
  });
}

/* ---------------- boot ---------------- */

paintWallClock();
paintProgress();
renderInventory(ui);
bindAll();
showMessage('The door is locked behind you. Start by looking around the room.');

/* A small handle for automated play-testing: state only, no cheats. */
window.__escape = {
  puzzle: puzzle,
  ui: ui,
  solvedSteps: function () { return solvedStepCount(puzzle); },
  isEscaped: function () { return puzzle.escaped; },
};
