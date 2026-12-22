/* puzzles.js — the escape room's puzzle state: one object, one job.
   It knows the seven steps of the chain and nothing about the DOM. */

'use strict';

/** The seven-step chain, in the order the room expects them. */
const PUZZLE_STEPS = [
  'brassKey',
  'drawerNote',
  'clockSet',
  'portraitMoved',
  'safeOpened',
  'bookRead',
  'escaped',
];

/** The answers the room hides. */
const CLOCK_TARGET_HOUR = 3;
const CLOCK_TARGET_MINUTE = 15;
const SAFE_CODE = '0315';
const DOOR_WORD = 'GOLD';

/** Fresh puzzle state: nothing found, nothing opened. */
function createPuzzleState() {
  return {
    rugLifted: false,
    brassKeyTaken: false,
    drawerUnlocked: false,
    drawerOpen: false,
    noteRead: false,
    clockHour: 12,
    clockMinute: 0,
    clockSet: false,
    portraitMoved: false,
    safeOpen: false,
    ironKeyTaken: false,
    bookRead: false,
    doorUnbolted: false,
    escaped: false,
  };
}

/** How many of the seven steps are done. */
function solvedStepCount(state) {
  let count = 0;
  if (state.brassKeyTaken) count++;
  if (state.noteRead) count++;
  if (state.clockSet) count++;
  if (state.portraitMoved) count++;
  if (state.safeOpen) count++;
  if (state.bookRead) count++;
  if (state.escaped) count++;
  return count;
}

/** Step names, for the progress label and the win screen. */
function solvedStepNames(state) {
  const names = [];
  if (state.brassKeyTaken) names.push('brass key');
  if (state.noteRead) names.push('the note');
  if (state.clockSet) names.push('the clock');
  if (state.portraitMoved) names.push('the portrait');
  if (state.safeOpen) names.push('the safe');
  if (state.bookRead) names.push('Aurum');
  if (state.escaped) names.push('the door');
  return names;
}

/** Step 1: lift the rug. Returns true only the first time. */
function liftRug(state) {
  if (state.rugLifted) return false;
  state.rugLifted = true;
  return true;
}

/** Step 1 (continued): pick up the brass key under the rug. */
function takeBrassKey(state) {
  if (!state.rugLifted || state.brassKeyTaken) return false;
  state.brassKeyTaken = true;
  return true;
}

/** Step 2: the brass key fits the desk drawer. */
function unlockDrawerWithBrassKey(state, hasBrassKey) {
  if (!hasBrassKey || state.drawerUnlocked) return false;
  state.drawerUnlocked = true;
  state.drawerOpen = true;
  return true;
}

/** Step 2 (continued): read the note in the open drawer. */
function readDrawerNote(state) {
  if (!state.drawerOpen || state.noteRead) return false;
  state.noteRead = true;
  return true;
}

/** Step 3: turn the clock hands. Hour wraps 1–12, minutes step by 5. */
function turnClockHand(state, hand, delta) {
  if (hand === 'hour') {
    state.clockHour = ((state.clockHour - 1 + delta + 12) % 12) + 1;
  } else {
    state.clockMinute = (state.clockMinute + delta + 60) % 60;
  }
  return clockDisplay(state);
}

/** "3:15" as the player sees it on the dial. */
function clockDisplay(state) {
  const minute = String(state.clockMinute).padStart(2, '0');
  return state.clockHour + ':' + minute;
}

/** Step 3 (continued): the clock is right only at 3:15. */
function setClock(state) {
  if (state.clockSet) return 'already';
  if (state.clockHour === CLOCK_TARGET_HOUR && state.clockMinute === CLOCK_TARGET_MINUTE) {
    state.clockSet = true;
    return 'correct';
  }
  return 'wrong';
}

/** Step 4: the portrait slides aside once the clock has chimed 3:15. */
function movePortrait(state) {
  if (!state.clockSet || state.portraitMoved) return false;
  state.portraitMoved = true;
  return true;
}

/** Step 5: the safe opens only on 0315. */
function trySafeCode(state, code) {
  if (state.safeOpen) return 'already';
  if (code === SAFE_CODE) {
    state.safeOpen = true;
    return 'correct';
  }
  return 'wrong';
}

/** Step 5 (continued): take the iron key from the open safe. */
function takeIronKey(state) {
  if (!state.safeOpen || state.ironKeyTaken) return false;
  state.ironKeyTaken = true;
  return true;
}

/** Step 6: the gold book on the shelf says what the door wants. */
function readAurumBook(state) {
  if (state.bookRead) return false;
  state.bookRead = true;
  return true;
}

/** Step 7 (first half): the iron key draws the door's bolt. */
function unboltDoorWithIronKey(state, hasIronKey) {
  if (!hasIronKey || state.doorUnbolted) return false;
  state.doorUnbolted = true;
  return true;
}

/** Step 7 (second half): the word lock answers only to GOLD. */
function tryDoorWord(state, word) {
  if (state.escaped) return 'already';
  if (!state.doorUnbolted) return 'bolted';
  if (word.toUpperCase() === DOOR_WORD) {
    state.escaped = true;
    return 'correct';
  }
  return 'wrong';
}

/** What the room should whisper when the player pokes something too early. */
function blockedReason(state, objectName) {
  if (objectName === 'desk' && !state.drawerUnlocked) return 'locked';
  if (objectName === 'portrait' && !state.clockSet) return 'stuck';
  if (objectName === 'safe' && !state.portraitMoved) return 'hidden';
  if (objectName === 'door' && !state.doorUnbolted) return 'bolted';
  return 'free';
}
