// Boot and frame loop: wires input to the controller, then draws the current phase each frame.

import { W, H } from './config.js';
import { state } from './state.js';
import { prepareScenes, currentScene, backLayer, frontLayer } from './scenes.js';
import { prepareScreens, drawTitle, drawEnding, drawMenu } from './screens.js';
import { drawNara } from './nara_art.js';
import { drawHud } from './hud.js';
import { drawInventory } from './inventory.js';
import { drawDialogue, dialogueActive, choosing, choiceCount } from './dialogue.js';
import { drawCursor } from './cursor.js';
import { bindInput } from './input.js';
import { pointerMove, pointerDown, pointerLeave, keyDown, update, currentCursorKind } from './controller.js';
import { stageShot } from './shots.js';
import { visibleHotspots } from './hotspots.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const g = canvas.getContext('2d');

function drawWorld(t) {
  const scene = currentScene();
  g.drawImage(backLayer(), 0, 0);
  scene.drawBack(g, t);
  g.drawImage(frontLayer(), 0, 0);
  scene.drawProps(g, t);
  const n = state.nara;
  const hero = () => drawNara(g, n.x, n.y, scene.scaleAt(n.y), n.face, n.phase, n.moving, state.talking === 'Nara' && dialogueActive(), t);
  if (scene.drawActors) scene.drawActors(g, t, hero);
  else hero();
  scene.drawFront(g, t);
  if (state.clickFx) {
    const k = state.clickFx.age / 0.5;
    g.strokeStyle = `rgba(255,230,160,${1 - k})`;
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(state.clickFx.x, state.clickFx.y, 8 + k * 22, (8 + k * 22) * 0.4, 0, 0, Math.PI * 2);
    g.stroke();
  }
}

function render() {
  const t = state.clock;
  if (state.phase === 'title') drawTitle(g, t);
  else if (state.phase === 'ending') drawEnding(g, t);
  else {
    drawWorld(t);
    const talking = dialogueActive();
    drawHud(g, t, talking);
    drawInventory(g, t);
    drawDialogue(g, t);
    if (state.fade.a > 0) {
      g.fillStyle = `rgba(10,5,24,${state.fade.a})`;
      g.fillRect(0, 0, W, H);
    }
    if (state.menu) drawMenu(g);
  }
  if (state.mouse.inside && state.phase !== 'ending') {
    drawCursor(g, state.mouse.x, state.mouse.y, dialogueActive() ? 'arrow' : currentCursorKind(), state.menu ? null : state.selected, t);
  }
}

bindInput(canvas, { move: pointerMove, down: pointerDown, leave: pointerLeave, key: keyDown });

prepareScenes();
prepareScreens();

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

if (shotName && stageShot(shotName)) {
  // A frozen frame for screenshots: staged state, no animation clock, no input.
  if (state.hoverName) {
    const hs = visibleHotspots().find((h) => h.id === state.hoverName);
    state.hover = hs ? { type: 'hotspot', hotspot: hs } : null;
  }
  render();
  window.__shotReady = true;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Handy for automated playtests: read-only peeks at the game's state.
window.__game = { state, dialogueActive, choosing, choiceCount };
