# Mock judge: self-assessment against the five criteria

Scored 1-5 by the builder after a real mouse-driven playthrough (title, three scenes, all 11 puzzle
steps, ending, restart) and a keyboard pass, at 60 fps in headless Chromium with no console errors and no
network request.

| # | Criterion | Self-score | Evidence | Weakness |
| --- | --- | --- | --- | --- |
| 1 | Complete game visible in screenshots | 5 | Cover shows a painted dusk headland, Nara in her yellow sou'wester, eight glinting hotspots with labels, a dialogue line ("The lamp is thirsty...") and a satchel strip holding two items. Shots 2-4 add the lamp room, Pak Darma talking, and the ending card. | Labels are on in the cover only to sell the hotspots; in play they appear on hover or with H. |
| 2 | Fun and depth | 4 | The chain is told by the story: oil, then flame, then glass (Wirya's logbook says so), and a grateful act (lighting Darma's lantern) earns the key. Wrong uses answer in Nara's voice. Pak Darma's greeting and topics change with what you did (lantern lit, door open, lamp smudged, boat home) and the ending depends on talking to him. 16 findable stories feed the score. | Three scenes and one NPC: short (about 8 minutes). No dead ends, which also means little risk. |
| 3 | Feel and polish | 4 | Click-to-walk with a step cycle and a jog on long walks, ground ripple, hover tooltips ("Use Oil Can on Darma's lantern"), cursor shapes drawn on canvas (eye, hand, bubble, door arrow, held item), typewriter text that completes on click, fades, WebAudio for every action plus waves, pad and gulls. Keyboard: Tab, arrows, Enter, I, H, M, Esc. | No pathfinding: walking is a straight line inside a band. Sound is synthesised and plain. |
| 4 | Look and originality | 4 | One art voice: indigo, coral and amber dusk, brush-stroke sky and sea, banded teal and cream tower, animated sea glints, fog banks, fireflies, a sweeping beam. Nara and Darma read by silhouette (yellow hat and coat; conical straw hat). All names and art are original. | Figures are simple shapes next to the backgrounds; the dock deck is mostly hidden by the dialogue box while someone is speaking. |
| 5 | Structure | 5 | About 25 modules, each with one job and a name that says it (puzzles.js, darma_talk.js, scene_lamp.js, hotspots.js, inventory.js, dialogue.js...). No library, no vendored code beyond make.fun's dossier file. | `puzzles.js` is the longest file because every hotspot's answers live in one table. |

## What I would fix with more time

1. A fourth scene (the cottage interior) so the satchel fills past four items.
2. Real path-finding around props instead of a straight walk.
3. A short hint button that nudges the next step after a few idle minutes.
