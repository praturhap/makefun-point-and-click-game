// Deterministic screenshot staging: ?shot=title|cliff|lamp|dock|ending sets up a fixed, good-looking moment.

import { state, resetState, setFlag, solve, discover } from './state.js';
import { showLineNow } from './dialogue.js';

function common(sceneId, items, clock) {
  resetState();
  state.phase = 'play';
  state.scene = sceneId;
  state.items = items;
  state.clock = clock;
  state.shot = true;
  state.mouse.inside = true;
}

const STAGES = {
  title() {
    resetState();
    state.clock = 1.4;
    state.shot = true;
  },

  cliff() {
    common('cliff', ['oil', 'matches'], 3.2);
    for (const f of ['took_oil', 'took_matches', 'readNotice']) setFlag(f);
    state.nara.x = 400;
    state.nara.y = 508;
    state.nara.face = 1;
    state.showLabels = true;
    state.mouse.x = 726;
    state.mouse.y = 434;
    state.hoverName = 'window'; // main resolves the name to a hotspot once scenes exist
    showLineNow('Nara', 'The lamp is thirsty. It needs oil before it can burn.');
  },

  lamp() {
    common('lamp', ['oil', 'matches', 'rag', 'key'], 0.55);
    for (const f of ['doorOpen', 'lampOiled', 'lampLit', 'lensClean', 'lampComplete', 'took_oil', 'took_matches', 'took_rag']) setFlag(f);
    state.nara.x = 450;
    state.nara.y = 538;
    state.nara.face = 1;
    state.anim.flare = 0.35;
    state.mouse.x = 640;
    state.mouse.y = 250;
    state.hoverName = 'lens';
    showLineNow('Nara', 'The beam leaps out across the water, clean and gold.');
  },

  dock() {
    common('dock', ['oil', 'matches', 'rag', 'key'], 2.4);
    for (const f of ['lanternOiled', 'lanternLit', 'keyGiven', 'took_oil', 'took_matches', 'took_rag']) setFlag(f);
    state.nara.x = 700;
    state.nara.y = 536;
    state.nara.face = -1;
    state.showLabels = true;
    state.mouse.x = 560;
    state.mouse.y = 500;
    state.hoverName = 'darma';
    showLineNow('Pak Darma', 'You lit my lantern before you asked me for a thing, keeper. Fair is fair.');
    state.talking = 'Pak Darma';
  },

  ending() {
    common('lamp', ['oil', 'matches', 'rag', 'key'], 7.5);
    state.phase = 'ending';
    state.ending.t = 7.5;
    state.time = 612;
    for (const s of ['matches', 'oil', 'rag', 'lanternOiled', 'lantern', 'key', 'door', 'lampOiled', 'lampLit', 'lensClean', 'boatHome']) solve(s);
    for (const d of ['telescope', 'notice', 'bell', 'gull', 'logbook', 'darma_boat', 'darma_lantern', 'darma_wirya', 'darma_home', 'bima']) discover(d);
  },
};

/** Returns true if `name` is a known shot and the state has been staged. */
export function stageShot(name) {
  const stage = STAGES[name];
  if (!stage) return false;
  stage();
  return true;
}
