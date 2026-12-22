# Escape the Alchemist's Study

A point-and-click escape room game. Pure HTML, CSS and JavaScript, no
libraries, no network requests — open `game/index.html` in a desktop browser
and play offline.

## The story

You wake in the study of E. Aurelius, an alchemist who vanished at a quarter
past three. The door is locked behind you. Find your way out.

## How to play

Click around the single room. Click an inventory item to select it, then click
the part of the room you want to use it on. The Hint button gives five
progressive hints. The timer starts on your first click; your steps are
counted. Escape, and the win screen shows your time and step count.

## The seven-step chain

1. Lift the rug by the desk — a brass key glints underneath.
2. Use the brass key on the desk drawer and read the folded note inside.
3. The note says the clock stopped at a quarter past three. Set the wall
   clock to 3:15.
4. The portrait hangs crooked now. Slide it aside to reveal the wall safe.
5. Open the safe with the code 0315 and take the iron key.
6. Find the book *Aurum* on the shelf: the door's plate reads AURUM, and the
   word lock wants the word for gold.
7. Use the iron key on the door's bolt, then type GOLD on the word lock.

## The room

One room in a single frame: a bookshelf, a writing desk with a locked drawer,
a stopped wall clock, a portrait, a worn rug, and the locked door. Three
locks (drawer, safe, door), a clue hidden in plain sight (the portrait), a
keypad on the safe, a word lock on the door, and an inventory bar.

## Files

- `game/index.html` — the room and its panels
- `game/styles.css` — the candle-lit study, drawn entirely in CSS
- `game/puzzles.js` — the puzzle state and the seven-step chain
- `game/ui.js` — inventory, hints, timer, messages and panels
- `game/game.js` — the click wiring between the room and the rules
- `main.ts` — the hand-in program; writes `dossier.json` with
  `vendor/makefun-game.ts`
- `screenshots/` — real renders of the game in a desktop browser

## Run it

Serve `game/` with any static server, or open `game/index.html` directly.
