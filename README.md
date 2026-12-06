# The Last Light of Tanjung Senja

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/praturhap/makefun-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/praturhap/makefun-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point and click adventure for the [make.fun "best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

You are **Nara**, keeper of the Tanjung Senja light, on the last night before a machine takes her post.
The Authority men have drained the lamp and locked the tower. Out in the fog a fishing boat, the
*Kenanga*, is looking for the shore. Light the lamp before the fog closes, and old **Pak Darma**, who
remembers everything you do, may help.

Everything is original and drawn from code: a painted dusk headland, a brass lamp room, a fog-bound
jetty, the characters, the cursor and every sound (WebAudio). No libraries, no assets, no network.

## Play

Open `game/index.html` in desktop Chrome, or serve it:

```
node serve.ts        # http://localhost:8080
```

| Input | Does |
| --- | --- |
| Click the ground | Nara walks there |
| Click a glinting hotspot | examine, take, talk or leave (the cursor shows which: eye, hand, bubble, arrow) |
| Click a satchel item, then a hotspot | use the item there |
| Right-click | examine a hotspot, or put the held item away |
| Tab / Shift+Tab, arrows | move between hotspots; Enter uses the focused one |
| I | keyboard satchel: arrows choose, Enter holds an item |
| 1-4 | pick a conversation line |
| H | show every hotspot's name |
| M | sound on / off |
| Esc | menu (R restarts) |

The puzzle is a story, not a pile: the lamp wants **oil, then flame, then clean glass**; Pak Darma's
lantern wants **oil, then fire**; and the tower door wants the spare key only a grateful old man will give.
Wrong combinations get an answer in Nara's voice instead of a shrug.

## How it is built

```
main.ts              hands the game in: copies game/ + screenshots/, writes dossier.json
vendor/              make.fun's dossier library, unchanged
serve.ts             static server for local play
shots.json           the ?shot= pages the screenshots were taken from
game/index.html      the canvas page
game/src/
  main.js            boot + frame loop, draws each phase
  controller.js      pointer and keyboard verbs, walking, per-frame updates
  input.js           DOM events -> 1280x720 game coordinates
  state.js           the one mutable state: flags, items, solved steps, story memory
  puzzles.js         every hotspot's answers and the oil -> flame -> glass chain
  darma_talk.js      Pak Darma's conversation tree; greetings change with what you did
  dialogue.js        typewriter dialogue box and numbered choices
  inventory.js       the always-visible satchel strip
  items.js           item names and painted icons
  hotspots.js        visibility, hit tests, verbs and colours
  hud.js             glints, labels, tooltip
  cursor.js          eye / hand / bubble / arrow cursors drawn on the canvas
  walker.js          click-to-walk and the step cycle
  scenes.js          scene registry, cached painting, fades
  scene_cliff.js     scene 1: the headland at dusk
  scene_lamp.js      scene 2: the lamp room
  scene_dock.js      scene 3: the jetty
  screens.js         title, ending and pause menu
  score.js           puzzles + stories + calm-night bonus
  nara_art.js        Nara
  darma_art.js       Pak Darma
  lighthouse_art.js  the tower, its glow and sweeping beam
  sky.js             sky, sea, fog, gulls, fireflies
  paint.js           procedural brush toolkit
  audio.js           synthesised sound
  rng.js, config.js  seeded random, shared constants
  shots.js           deterministic screenshot staging
```

## Hand-in check

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed.
