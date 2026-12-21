# The Unfaithful Glass

[![bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/aditisstillalive/mkfn-escape_room_1221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/aditisstillalive/mkfn-escape_room_1221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An escape room split down the middle by a tall mirror. The reflection lies: what it shows differs from the real room, and every lock opens by comparing the two halves.

Entry for the make.fun bounty "Make the best escape room game".

![cover](screenshots/1-cover-study.jpg)

## Play

Serve `game/` with any static server (`node serve.ts`, then open http://localhost:8080). No build step, no network.

- Click things in **the room** (left half) to look, take and use; click things in **the glass** (right half) to compare.
  Every disagreement you find gets a numbered badge on both halves and a line in the journal.
- Click an inventory item to hold it, then click the room to use it, or click a second item to combine them.
- Keypads take digits and Enter; dials turn with the arrow keys or the buttons and Enter sets a number.
- Wrong codes crack the glass (+30 s); three in a row seize the device for 15 s.
- The hint lamp lights only after 70 s without progress (H).

## Source map

| Folder / file | Job |
| --- | --- |
| `game/src/game.js` | rules: rooms, inventory, glass clues, clock, hints (no drawing) |
| `game/src/lock-input.js` | device input: keypad, dial (left, right, left, checked on the third set), wheels, lever; wrong answers crack and seize |
| `game/src/rooms/*.js` | the three rooms as data: objects, glass clues, locks, hint steps |
| `game/src/locks.js`, `items.js`, `hints.js` | lock kinds, item catalogue and combine recipes, stall-gated hints |
| `game/src/mirror.js`, `clue-links.js` | the reflected half, the gilt frame, cracks; badges linking real and reflected objects |
| `game/src/art/*.js` | each room's canvas art, shared fixtures, item icons, paint helpers |
| `game/src/devices/*.js` | keypad, dial, wheels and lever close-ups |
| `game/src/hud.js`, `inventory-tray.js`, `journal.js`, `ui-kit.js`, `overlays.js`, `effects.js`, `stamps.js` | interface and feedback (stamps: big words for cracks, seizures, whispers, dial sets) |
| `game/src/audio.js` | every sound, synthesised with WebAudio |
| `game/src/walkthrough.js`, `shots.js` | the scripted solution; the screenshot scenes built from it |
| `tests/walkthrough.test.mjs` | `node --test tests/*.test.mjs`: escapes all rooms headless, checks penalties and hint gating |
| `tools/capture-shots.sh` | regenerates `screenshots/` from the game's own `?shot=` scenes |
