# Twin Harbor — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/li199802-leo/twin-harbor/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/li199802-leo/twin-harbor/reward.svg)

<!-- Before submitting: replace li199802-leo/twin-harbor above with this repository's GitHub owner and name. -->

A complete, original spot-the-difference game that plays offline in a desktop
browser. Open `game/index.html` — no network requests, no dependencies, all
artwork hand-drawn as inline SVG.

Three cozy places, each painted twice with **7 little differences** hiding
between the twins:

1. **Harbor Dawn** — gulls, sails and one very smug cat.
2. **Market Lane** — fresh bread, bright flowers, sneaky details.
3. **Moonvale Station** — the last train, one owl, and a changing moon.

## How to play
- Click **either picture** where the two differ. Found differences are ringed
  in green on **both** pictures, and the red counter tracks how many remain.
- **3 mistakes** (hearts) end the level. Wrong guesses flash a red ✗.
- **💡 Hint** (or **H**) rings one hiding difference in gold — 3 per level,
  −30 points each.
- Score 100 per find, plus a speed bonus for beating the level's par time.
  Finish a level for a 1–3 star rating; clear all three to win.
- Keyboard: **arrow keys** move the targeting ring (it crosses between
  pictures), **Enter**/**Space** marks, **R** restarts, **M** mutes.
- Chimes are synthesized live with WebAudio — no audio files.

## Entry notes (make.fun — "Make the best spot the difference game", ends 2026-12-16 04:00 UTC)
- `game/` — playable static game: `game/index.html` plus classic scripts in
  `game/src/` (`scenes.js` the SVG scenes and differences, `main.js` the game
  logic, `audio.js` the synthesized sound), so it plays straight from
  `file://`. No network requests.
- `screenshots/` — 4 real renders (Harbor Dawn mid-game with 3 found and 4
  left, title screen, Market Lane with a hint ring, Moonvale win screen),
  taken from the game's `?shot=` scenes, which play the real rules forward to
  fixed frames.
- `main.ts` — Node 22 entry: copies `game/` and `screenshots/` to `/output`
  (`MAKEFUN_OUTPUT_DIR` outside the grader) and writes `dossier.json` via
  `vendor/makefun-game.ts`, copied unchanged from this competition's kit.
- MIT licensed.
