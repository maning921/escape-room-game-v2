# escape-room-game-v2

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/maning921/escape-room-game-v2/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/maning921/escape-room-game-v2/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

Escape the Alchemist's Study — a point-and-click escape room game. Pure HTML, CSS and JavaScript, no libraries, no network requests. One room in a single frame: a bookshelf, a writing desk with a locked drawer, a stopped wall clock, a crooked portrait, a worn rug, and the locked door. Three locks (drawer, safe, door), a clue hidden in plain sight, a keypad on the safe, a word lock on the door, and an inventory of what you have found. The Hint button gives five progressive hints. The timer starts on your first click; your steps are counted. Escape, and the win screen shows your time and step count.

## The seven-step chain

1. Lift the rug by the desk — a brass key glints underneath.
2. Use the brass key on the desk drawer and read the folded note inside.
3. The note says the clock stopped at a quarter past three. Set the wall clock to 3:15.
4. The portrait hangs crooked now. Slide it aside to reveal the wall safe.
5. Open the safe with the code 0315 and take the iron key.
6. Find the book *Aurum* on the shelf: the door's plate reads AURUM, and the word lock wants the word for gold.
7. Use the iron key on the door's bolt, then type GOLD on the word lock.

## Run it

```sh
# Open it directly in a desktop browser:
open game/index.html
# or serve it locally:
python3 -m http.server 8000
# then visit http://localhost:8000/game/
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
