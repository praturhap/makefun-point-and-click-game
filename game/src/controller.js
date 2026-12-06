// The player's verbs: pointer and keyboard in, walking, interactions and per-frame updates out.

import { STRIP_TOP } from './config.js';
import { state, resetState } from './state.js';
import { initAudio, sfx, toggleMute } from './audio.js';
import { walkTo, faceToward, updateWalker } from './walker.js';
import { updateFade, currentScene } from './scenes.js';
import { hotspotAt, visibleHotspots, hotspotsByX, centerOf, kindOf } from './hotspots.js';
import { slotAt, toggleSelect } from './inventory.js';
import {
  say, dialogueActive, choosing, advanceDialogue, pickChoice, choiceAt, hoverChoice, updateDialogue, resetDialogue,
} from './dialogue.js';
import { interact } from './puzzles.js';
import { beginEnding } from './screens.js';

const OPENING = [
  'Last night at Tanjung Senja Light. By dawn a machine takes my place.',
  'The lamp is dry, the door is locked, and out in the fog a boat is looking for the shore.',
  'Let me see what the Authority men left behind.',
];

export function startGame() {
  initAudio();
  state.phase = 'play';
  sfx.click();
  say(OPENING);
}

export function restartGame() {
  resetState();
  resetDialogue();
  state.phase = 'play';
  say(OPENING);
}

// ---------------------------------------------------------------- hover and click

function refreshHover() {
  const { x, y } = state.mouse;
  if (state.phase !== 'play') return (state.hover = null);
  if (dialogueActive()) {
    hoverChoice(choosing() ? choiceAt(x, y) : -1);
    return (state.hover = null);
  }
  const slot = slotAt(x, y);
  if (slot >= 0) return (state.hover = { type: 'slot', index: slot });
  if (y >= STRIP_TOP || state.fade.dir !== 0) return (state.hover = null);
  const hs = hotspotAt(x, y);
  state.hover = hs ? { type: 'hotspot', hotspot: hs } : null;
}

export function pointerMove(x, y) {
  state.mouse.x = x;
  state.mouse.y = y;
  state.mouse.inside = true;
  state.focus = -1;
  refreshHover();
}

export function pointerLeave() {
  state.mouse.inside = false;
}

/** Walk to a hotspot's standing spot, face it, then answer. */
function useHotspot(hs, mode) {
  const item = mode === 'item' ? state.selected : null;
  state.pending = { hs, mode, item };
  const arrive = () => {
    const p = state.pending;
    if (!p) return;
    state.pending = null;
    const c = centerOf(p.hs);
    faceToward(c.x);
    if (p.mode === 'item') state.selected = null; // the hand empties once the item has been tried
    interact(p.hs, p.mode, p.item);
  };
  if (hs.stand) walkTo(hs.stand.x, hs.stand.y, arrive);
  else arrive();
}

export function pointerDown(x, y, button) {
  initAudio();
  state.mouse.x = x;
  state.mouse.y = y;
  if (state.phase === 'title') return startGame();
  if (state.phase !== 'play') return;
  if (state.menu) {
    state.menu = false;
    return;
  }
  if (dialogueActive()) {
    if (choosing()) pickChoice(choiceAt(x, y));
    else advanceDialogue();
    return;
  }
  if (state.fade.dir !== 0) return;
  refreshHover();
  const hs = state.hover && state.hover.type === 'hotspot' ? state.hover.hotspot : null;
  if (button === 2) {
    if (hs) useHotspot(hs, 'look');
    else if (state.selected) {
      state.selected = null;
      sfx.click();
    }
    return;
  }
  const slot = slotAt(x, y);
  if (slot >= 0) {
    toggleSelect(slot);
    sfx.select();
    return;
  }
  if (y >= STRIP_TOP) return;
  if (hs) return useHotspot(hs, state.selected ? 'item' : 'act');
  state.pending = null;
  state.clickFx = { x, y, age: 0 };
  sfx.click();
  walkTo(x, y);
}

// ---------------------------------------------------------------- keyboard

function focusHotspot(step) {
  const spots = hotspotsByX();
  if (!spots.length) return;
  const current = state.focus >= 0 ? visibleHotspots()[state.focus] : null;
  let i = current ? spots.indexOf(current) + step : step > 0 ? 0 : spots.length - 1;
  i = (i + spots.length) % spots.length;
  state.focus = visibleHotspots().indexOf(spots[i]);
  state.focusInventory = false;
  const c = centerOf(spots[i]);
  state.mouse.x = c.x;
  state.mouse.y = c.y;
  state.mouse.inside = true;
  state.hover = { type: 'hotspot', hotspot: spots[i] };
  sfx.click();
}

export function keyDown(e) {
  initAudio();
  const k = e.key;
  if (k === 'm' || k === 'M') return toggleMute();
  if (state.phase === 'title') {
    if (k === 'Enter' || k === ' ') startGame();
    return;
  }
  if (state.phase === 'ending') {
    if (k === 'r' || k === 'R' || k === 'Enter') restartGame();
    return;
  }
  if (k === 'Escape') {
    if (state.focusInventory) state.focusInventory = false;
    else state.menu = !state.menu;
    return;
  }
  if (state.menu) {
    if (k === 'r' || k === 'R') restartGame();
    if (k === 'h' || k === 'H') state.showLabels = !state.showLabels;
    return;
  }
  if (k === 'h' || k === 'H') {
    state.showLabels = !state.showLabels;
    return;
  }
  if (dialogueActive()) {
    if (choosing() && /^[1-9]$/.test(k)) pickChoice(Number(k) - 1);
    else if (k === 'Enter' || k === ' ') {
      e.preventDefault();
      if (!choosing()) advanceDialogue();
    }
    return;
  }
  if (state.fade.dir !== 0) return;
  if (k === 'i' || k === 'I') {
    state.focusInventory = !state.focusInventory && state.items.length > 0;
    state.invCursor = state.items.indexOf(state.selected) >= 0 ? state.items.indexOf(state.selected) : 0;
    return;
  }
  if (k === 'Tab') {
    e.preventDefault();
    focusHotspot(e.shiftKey ? -1 : 1);
    return;
  }
  if (k === 'ArrowRight' || k === 'ArrowLeft') {
    e.preventDefault();
    const step = k === 'ArrowRight' ? 1 : -1;
    if (state.focusInventory) {
      const n = state.items.length;
      state.invCursor = (state.invCursor + step + n) % n;
      sfx.click();
    } else focusHotspot(step);
    return;
  }
  if (k === 'Enter' || k === ' ') {
    e.preventDefault();
    if (state.focusInventory) {
      toggleSelect(state.invCursor);
      sfx.select();
    } else if (state.focus >= 0) {
      const hs = visibleHotspots()[state.focus];
      if (hs) useHotspot(hs, state.selected ? 'item' : 'act');
    }
  }
}

// ---------------------------------------------------------------- per frame

export function update(dt) {
  state.clock += dt;
  if (state.phase === 'ending') {
    state.ending.t += dt;
    return;
  }
  if (state.phase !== 'play' || state.menu) return;
  state.time += dt;
  updateFade(dt);
  updateWalker(dt);
  updateDialogue(dt);
  const a = state.anim;
  a.lensWipe = Math.min(1, a.lensWipe + dt / 1.4);
  a.flare = Math.max(0, a.flare - dt * 0.6);
  a.bell = Math.max(0, a.bell - dt * 0.5);
  if (state.clickFx) {
    state.clickFx.age += dt;
    if (state.clickFx.age > 0.5) state.clickFx = null;
  }
  refreshHover();
}

/** The cursor shape the current hover calls for. */
export function currentCursorKind() {
  if (!state.hover) return 'arrow';
  if (state.hover.type === 'slot') return 'hand';
  return kindOf(state.hover.hotspot);
}

export { beginEnding, currentScene };
