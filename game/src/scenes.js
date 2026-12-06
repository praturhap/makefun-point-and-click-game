// Scene registry: paints each scene once into cached layers, and moves Nara between scenes with a fade.

import { state } from './state.js';
import { makeRng } from './rng.js';
import { makeLayer, grain } from './paint.js';
import { cliff } from './scene_cliff.js';
import { lamp } from './scene_lamp.js';
import { dock } from './scene_dock.js';

const SCENES = { cliff, lamp, dock };
const layers = {};

export const currentScene = () => SCENES[state.scene];

/** Paint every scene's static back and front layers. Deterministic: same seeds, same pixels. */
export function prepareScenes() {
  let seed = 101;
  for (const scene of Object.values(SCENES)) {
    scene.init();
    const rng = makeRng(seed++);
    const back = makeLayer();
    const front = makeLayer();
    scene.paintBack(back.g, rng);
    grain(back.g, rng, 0, 0, back.c.width, back.c.height, 5000, 0.07);
    scene.paintFront(front.g, rng);
    grain(front.g, rng, 0, 0, front.c.width, front.c.height, 5000, 0.07);
    layers[scene.id] = { back: back.c, front: front.c };
  }
}

export const backLayer = () => layers[state.scene].back;
export const frontLayer = () => layers[state.scene].front;

/** Fade out, swap scenes, place Nara at the named spawn point, fade in. */
export function goTo(id, spawnKey) {
  if (state.fade.dir !== 0 || !SCENES[id]) return;
  state.pending = null;
  state.nara.path = null;
  state.nara.moving = false;
  state.fade = {
    a: 0,
    dir: 1,
    then: () => {
      state.scene = id;
      const spot = SCENES[id].spawns[spawnKey] || Object.values(SCENES[id].spawns)[0];
      state.nara.x = spot.x;
      state.nara.y = spot.y;
      state.focus = -1;
      state.hover = null;
    },
  };
}

export function updateFade(dt) {
  const f = state.fade;
  if (f.dir === 1) {
    f.a = Math.min(1, f.a + dt / 0.22);
    if (f.a >= 1) {
      if (f.then) f.then();
      f.then = null;
      f.dir = -1;
    }
  } else if (f.dir === -1) {
    f.a = Math.max(0, f.a - dt / 0.28);
    if (f.a <= 0) f.dir = 0;
  }
}
