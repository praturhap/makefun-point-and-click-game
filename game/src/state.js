// The one mutable game state: where we are, what we carry, what the world remembers.

export const state = {};

/** Everything a fresh playthrough starts with. Sound preference survives a restart. */
export function resetState() {
  const muted = state.muted ?? false;
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, {
    phase: 'title', // title | play | ending
    scene: 'cliff',
    time: 0, // seconds of play, for the score
    clock: 0, // seconds since load, drives animation
    flags: {}, // story memory: lanternLit, keyGiven, lampComplete, boatHome...
    items: [],
    selected: null, // inventory item id currently held on the cursor
    found: new Set(), // stories, notes and conversations discovered
    solved: new Set(), // puzzle steps finished
    visits: { darma: 0 },
    nara: { x: 560, y: 572, face: 1, phase: 0, moving: false, path: null, talking: false },
    pending: null, // an interaction waiting for Nara to arrive
    mouse: { x: 640, y: 360, inside: false },
    hover: null, // { type: 'hotspot' | 'slot', ... }
    focus: -1, // keyboard focus index into the visible hotspots
    focusInventory: false,
    invCursor: 0, // which satchel slot the keyboard is on
    talking: null, // name of whoever's line is on screen: Nara, Pak Darma, Bima...
    clickFx: null, // the ripple where the player last clicked the ground
    hoverName: null, // screenshots only: hotspot id to hover
    showLabels: false,
    muted,
    menu: false,
    fade: { a: 0, dir: 0, then: null },
    anim: { lensWipe: 1, flare: 0, bell: 0, boatArrive: 0 },
    ending: { t: 0 },
    shot: false,
  });
}
resetState();

export const hasItem = (id) => state.items.includes(id);
export const flag = (key) => Boolean(state.flags[key]);

export function giveItem(id) {
  if (!hasItem(id)) state.items.push(id);
}

export function takeItem(id) {
  state.items = state.items.filter((i) => i !== id);
  if (state.selected === id) state.selected = null;
}

export function setFlag(key, value = true) {
  state.flags[key] = value;
}

export function solve(step) {
  state.solved.add(step);
}

export function discover(topic) {
  state.found.add(topic);
}
