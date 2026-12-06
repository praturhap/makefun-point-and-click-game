// Click-to-walk: moves Nara in a straight line inside a scene's walkable band and drives her step cycle.

import { WALK_SPEED } from './config.js';
import { state } from './state.js';
import { sfx } from './audio.js';
import { currentScene } from './scenes.js';

/** Pull a point inside the scene's walkable band. */
export function clampToWalk(scene, x, y) {
  const w = scene.walk;
  return { x: Math.max(w.minX, Math.min(w.maxX, x)), y: Math.max(w.minY, Math.min(w.maxY, y)) };
}

/** Start walking; onArrive runs once she gets there (or at once if already there). */
export function walkTo(x, y, onArrive = null) {
  const n = state.nara;
  const target = clampToWalk(currentScene(), x, y);
  n.path = { x: target.x, y: target.y, onArrive };
  n.moving = true;
  if (Math.abs(target.x - n.x) > 2) n.face = target.x > n.x ? 1 : -1;
}

export function stopWalking() {
  state.nara.path = null;
  state.nara.moving = false;
}

export function faceToward(x) {
  state.nara.face = x >= state.nara.x ? 1 : -1;
}

export function updateWalker(dt) {
  const n = state.nara;
  if (!n.path) {
    n.moving = false;
    return;
  }
  const scene = currentScene();
  const dx = n.path.x - n.x;
  const dy = n.path.y - n.y;
  const dist = Math.hypot(dx, dy);
  // A long trek breaks into a jog, so crossing the headland never keeps the player waiting.
  const jog = dist > 520 ? 1.35 : 1;
  const speed = WALK_SPEED * scene.scaleAt(n.y) * jog;
  const step = speed * dt;
  const before = Math.floor(n.phase / Math.PI);
  if (dist <= step) {
    n.x = n.path.x;
    n.y = n.path.y;
    const done = n.path.onArrive;
    n.path = null;
    n.moving = false;
    if (done) done();
    return;
  }
  n.x += (dx / dist) * step;
  n.y += (dy / dist) * step;
  n.phase += dt * 11 * jog;
  if (Math.floor(n.phase / Math.PI) !== before) sfx.step();
}
