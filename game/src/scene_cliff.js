// Scene 1, the headland at dusk: tower, cottage, oil shed, clothesline, telescope and the path down to the jetty.

import { W } from './config.js';
import { state, flag } from './state.js';
import { makeRng } from './rng.js';
import {
  paintPoly, tracePoly, linear, glow, softShadow, vignette, darken, lighten, alpha,
} from './paint.js';
import {
  paintSky, paintIslands, paintSea, makeShimmer, makeFogLayer, drawFog, makeGulls, drawGulls,
  makeFireflies, drawFireflies, paintTufts,
} from './sky.js';
import { paintLighthouse, drawLanternGlass, drawBeam } from './lighthouse_art.js';

const TOWER = { x: 330, baseY: 482, h: 340, baseW: 140, topW: 66 };
let lantern = null; // where the lantern room ended up, filled by paintFront
let shimmer;
let fog;
let gulls;
let flies;

function paintPlateau(g, rng) {
  const edge = [[0, 480], [140, 476], [330, 484], [560, 478], [900, 484], [1280, 478]];
  paintPoly(g, rng, [...edge, [1280, 720], [0, 720]], '#2c5a45', {
    count: 520, len: [18, 60], thick: [3, 9], angle: [-0.35, 0.35], colors: ['#3f7a52', '#1c3d33', '#5a8a4a', '#2a4f56'],
  });
  g.fillStyle = linear(g, 0, 476, 0, 720, [[0, 'rgba(255,160,90,0.38)'], [0.18, 'rgba(255,140,100,0.08)'], [1, 'rgba(10,5,30,0.6)']]);
  g.fillRect(0, 470, W, 250);
  // rocky lip along the drop
  for (let x = -10; x < W + 20; x += 24) {
    const y = 478 + rng.range(-3, 5);
    paintPoly(g, rng, [[x, y + 12], [x + 6, y - 4], [x + 18, y - 6], [x + 28, y + 12]], rng() < 0.5 ? '#4a3a5a' : '#3a2c4e', { count: 6, len: [6, 14], thick: [2, 5] });
  }
  // flagstone path from the tower door, curling to the steps
  for (let i = 0; i < 30; i++) {
    const x = 330 + i * 31 + rng.range(-5, 5);
    const y = 512 + Math.sin(i * 0.3) * 14 + (i / 30) * 44 + rng.range(-4, 4);
    g.fillStyle = alpha(rng() < 0.5 ? '#b09aa8' : '#8f7f98', 0.55);
    g.beginPath();
    g.ellipse(x, y, rng.range(14, 22), rng.range(5, 8), 0, 0, Math.PI * 2);
    g.fill();
  }
}

function paintTower(g, rng) {
  // long shadows, cast away from the sun
  g.fillStyle = 'rgba(12,6,36,0.3)';
  tracePoly(g, [[260, 484], [400, 484], [20, 540], [-60, 520]]);
  g.fill();
  lantern = paintLighthouse(g, rng, TOWER);
  // the door
  g.fillStyle = '#4a2a22';
  g.beginPath();
  g.moveTo(304, 482);
  g.lineTo(304, 388);
  g.quadraticCurveTo(330, 346, 356, 388);
  g.lineTo(356, 482);
  g.closePath();
  g.fill();
  g.strokeStyle = '#2a1418';
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = 'rgba(20,8,16,0.7)';
  for (const x of [313, 322, 331, 340, 349]) {
    g.beginPath();
    g.moveTo(x, 482);
    g.lineTo(x, 372);
    g.stroke();
  }
  g.fillStyle = '#1a1020';
  g.fillRect(304, 410, 52, 6);
  g.fillRect(304, 452, 52, 6);
  g.fillStyle = '#e0aa44';
  g.beginPath();
  g.arc(346, 436, 4.5, 0, Math.PI * 2);
  g.fill();
  // doorstep
  paintPoly(g, rng, [[292, 482], [368, 482], [374, 492], [286, 492]], '#9a8aa0', { count: 8 });
}

function paintCottage(g, rng) {
  g.fillStyle = 'rgba(12,6,36,0.28)';
  tracePoly(g, [[640, 484], [900, 484], [610, 528], [420, 520]]);
  g.fill();
  paintPoly(g, rng, [[640, 482], [900, 482], [900, 372], [640, 372]], '#d0a577', { angle: [-0.03, 0.03], len: [30, 80], thick: [3, 6], count: 160 });
  g.fillStyle = linear(g, 640, 0, 900, 0, [[0, 'rgba(30,12,50,0.4)'], [0.6, 'rgba(30,12,50,0)'], [1, 'rgba(255,170,90,0.3)']]);
  g.fillRect(640, 372, 260, 110);
  paintPoly(g, rng, [[618, 378], [770, 290], [922, 378], [900, 382], [640, 382]], '#8a3640', { angle: [-0.5, 0.5], len: [14, 36], thick: [3, 7], count: 140 });
  paintPoly(g, rng, [[840, 306], [864, 306], [864, 352], [840, 340]], '#5a3a48', { count: 14 });
  // window frame, glass glow is animated
  g.fillStyle = '#3a2018';
  g.fillRect(684, 398, 82, 56);
  g.fillStyle = '#ffcf6a';
  g.fillRect(690, 404, 70, 44);
  g.fillStyle = '#3a2018';
  g.fillRect(723, 404, 4, 44);
  g.fillRect(690, 424, 70, 4);
  g.fillStyle = '#6a4a30';
  g.fillRect(678, 454, 94, 9);
  g.fillStyle = '#d65a44';
  for (const x of [686, 746]) {
    g.beginPath();
    g.arc(x, 452, 5, 0, Math.PI * 2);
    g.fill();
  }
  // door
  g.fillStyle = '#4a2a28';
  g.fillRect(820, 378, 48, 104);
  g.fillStyle = '#e0aa44';
  g.beginPath();
  g.arc(858, 432, 3, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#8f7f98';
  g.fillRect(812, 482, 64, 8);
}

function paintShed(g, rng) {
  paintPoly(g, rng, [[972, 482], [1090, 482], [1090, 416], [972, 428]], '#4a3a4a', { angle: [1.4, 1.7], count: 60 });
  paintPoly(g, rng, [[960, 434], [980, 406], [1104, 418], [1104, 430]], '#6a3a40', { count: 30 });
  g.fillStyle = '#1a1228';
  g.fillRect(984, 440, 94, 42);
  g.fillStyle = '#6a4a30';
  g.fillRect(984, 464, 94, 5);
  paintPoly(g, rng, [[994, 482], [1032, 482], [1030, 440], [996, 440]], '#7a4b2e', { angle: [1.4, 1.7], count: 18 });
  g.strokeStyle = '#2a1a14';
  g.lineWidth = 3;
  for (const y of [448, 474]) {
    g.beginPath();
    g.moveTo(994, y);
    g.lineTo(1032, y);
    g.stroke();
  }
}

function paintClothesline(g, rng) {
  g.fillStyle = '#4a3524';
  for (const x of [50, 222]) g.fillRect(x, 372, 8, 112);
  g.strokeStyle = '#d8c8b8';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(54, 380);
  g.quadraticCurveTo(138, 404, 226, 382);
  g.stroke();
  paintPoly(g, rng, [[78, 392], [112, 394], [118, 440], [74, 438]], '#c4476b', { count: 16 }); // shirt
  paintPoly(g, rng, [[188, 394], [214, 392], [212, 450], [190, 452]], '#2a8c8c', { count: 14 }); // sarong
}

function paintTelescope(g) {
  g.strokeStyle = '#3a2a22';
  g.lineWidth = 5;
  g.lineCap = 'round';
  for (const [x, y] of [[446, 484], [494, 484], [470, 490]]) {
    g.beginPath();
    g.moveTo(470, 432);
    g.lineTo(x, y);
    g.stroke();
  }
  g.strokeStyle = '#d9a441';
  g.lineWidth = 14;
  g.beginPath();
  g.moveTo(452, 440);
  g.lineTo(528, 392);
  g.stroke();
  g.strokeStyle = '#8a6a22';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(490, 416);
  g.lineTo(500, 410);
  g.stroke();
  g.strokeStyle = '#fff0b0';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(458, 434);
  g.lineTo(520, 396);
  g.stroke();
  g.fillStyle = '#3a2a22';
  g.beginPath();
  g.arc(470, 432, 6, 0, Math.PI * 2);
  g.fill();
}

function paintFence(g, rng) {
  g.strokeStyle = '#5a4030';
  g.lineWidth = 4;
  for (const y of [466, 480]) {
    g.beginPath();
    g.moveTo(534, y);
    g.lineTo(632, y);
    g.stroke();
  }
  for (const x of [540, 568, 596, 624]) paintPoly(g, rng, [[x - 4, 488], [x + 4, 488], [x + 4, 446], [x - 4, 446]], '#6a4a38', { count: 6, len: [6, 14] });
}

function paintSignpost(g, rng) {
  paintPoly(g, rng, [[1136, 486], [1144, 486], [1144, 392], [1136, 392]], '#5a3a22', { count: 8 });
  paintPoly(g, rng, [[1104, 398], [1178, 402], [1176, 440], [1102, 436]], '#caa070', { count: 26, len: [8, 24] });
  g.strokeStyle = '#5a3a22';
  g.lineWidth = 2.5;
  tracePoly(g, [[1104, 398], [1178, 402], [1176, 440], [1102, 436]]);
  g.stroke();
  g.fillStyle = '#f6e8c8';
  g.save();
  g.translate(1140, 419);
  g.rotate(0.03);
  g.fillRect(-23, -13, 46, 26);
  g.strokeStyle = '#7a6a60';
  g.lineWidth = 1.4;
  for (let i = -8; i <= 8; i += 5) {
    g.beginPath();
    g.moveTo(-17, i);
    g.lineTo(17, i + 0.5);
    g.stroke();
  }
  g.fillStyle = '#c4476b';
  g.fillRect(-17, -11, 14, 3);
  g.restore();
}

function paintSteps(g, rng) {
  for (let i = 0; i < 6; i++) {
    const y = 500 + i * 26;
    const x = 1190 + i * 12;
    paintPoly(g, rng, [[x, y], [1290, y], [1290, y + 26], [x + 6, y + 26]], darken('#8f7f98', i * 0.1), { count: 8, len: [8, 20] });
    g.fillStyle = 'rgba(255,200,150,0.32)';
    g.fillRect(x, y, 1290 - x, 4);
  }
  g.strokeStyle = '#d8c8b8';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(1176, 486);
  g.quadraticCurveTo(1230, 540, 1280, 630);
  g.stroke();
  g.fillStyle = '#5a4030';
  for (const [x, y] of [[1176, 486], [1224, 530]]) g.fillRect(x - 3, y - 4, 6, 40);
}

export const cliff = {
  id: 'cliff',
  name: 'The Headland',
  walk: { minX: 40, maxX: 1240, minY: 502, maxY: 616 },
  scaleAt: (y) => 0.66 + ((y - 502) / 114) * 0.2,
  spawns: { start: { x: 560, y: 574 }, fromDock: { x: 1180, y: 566 }, fromLamp: { x: 330, y: 520 } },

  init() {
    const rng = makeRng(11);
    shimmer = makeShimmer(rng, { top: 336, bottom: 478, color: '#ffe2a0' });
    fog = makeFogLayer(rng, 240);
    gulls = makeGulls(rng, 5, 90, 250);
    flies = makeFireflies(rng, 16, { x: 40, y: 520, w: 1200, h: 96 });
  },

  paintBack(g, rng) {
    paintSky(g, rng, {
      horizon: 330,
      stops: [[0, '#1b1740'], [0.35, '#4a2a6e'], [0.65, '#c4476b'], [0.88, '#ff8a4c'], [1, '#ffd27a']],
      sun: { x: 900, y: 326, r: 66 },
      clouds: ['#ff9a7a', '#c4476b', '#7a3a8a', '#ffc48a'],
    });
    paintIslands(g, rng, 330, '#3a2060');
    paintSea(g, rng, {
      top: 330, bottom: 520,
      stops: [[0, '#e08a70'], [0.18, '#7a3f7a'], [0.6, '#1d3668'], [1, '#0d1a3c']],
      light: '#ffb08a', dark: '#0b1636', sun: { x: 900 },
    });
  },

  paintFront(g, rng) {
    paintPlateau(g, rng);
    paintClothesline(g, rng);
    paintTower(g, rng);
    paintTelescope(g);
    paintFence(g, rng);
    paintCottage(g, rng);
    paintShed(g, rng);
    paintSignpost(g, rng);
    paintSteps(g, rng);
    paintTufts(g, rng, 560, 640, '#3f7a52', 70);
  },

  hotspots: [
    { id: 'door', label: 'Lighthouse door', kind: 'use', rect: [296, 366, 68, 116], stand: { x: 330, y: 520 } },
    { id: 'window', label: 'Cottage window', kind: () => (flag('took_matches') ? 'look' : 'use'), rect: [680, 396, 92, 70], stand: { x: 722, y: 518 } },
    { id: 'shed', label: 'Oil shed', kind: () => (flag('took_oil') ? 'look' : 'use'), rect: [972, 420, 120, 66], stand: { x: 1030, y: 520 } },
    { id: 'clothesline', label: 'Clothesline', kind: () => (flag('took_rag') ? 'look' : 'use'), rect: [48, 372, 184, 118], stand: { x: 150, y: 520 } },
    { id: 'telescope', label: 'Brass telescope', kind: 'look', rect: [440, 384, 94, 104], stand: { x: 480, y: 520 } },
    { id: 'gull', label: 'Gull', kind: 'talk', rect: [566, 408, 60, 54], stand: { x: 600, y: 522 } },
    { id: 'notice', label: 'Notice board', kind: 'look', rect: [1100, 396, 82, 48], stand: { x: 1140, y: 520 } },
    { id: 'steps', label: 'Steps to the jetty', kind: 'exit', rect: [1188, 492, 92, 146], stand: { x: 1196, y: 566 }, to: 'dock', glint: { x: 1236, y: 540 } },
  ],

  drawBack(g, t) {
    shimmer(g, t);
    drawFog(g, fog, t + 40, 300, 15, 0.45); // the thick bank lies out on the water, behind the land
    drawGulls(g, gulls, t);
    if (!flag('boatHome')) {
      const blink = 0.55 + 0.45 * Math.sin(t * 2.3);
      glow(g, 1010, 352, 22, '#ffd85a', blink);
      g.fillStyle = `rgba(255,236,150,${blink})`;
      g.fillRect(1008.5, 350.5, 3, 3);
    }
  },

  drawProps(g, t) {
    const flick = 0.85 + 0.15 * Math.sin(t * 7) * Math.sin(t * 2.1);
    glow(g, 725, 426, 120, '#ffb347', 0.5 * flick);
    glow(g, 725, 426, 50, '#ffe6a0', 0.45 * flick);
    // matchbox on the sill
    if (!flag('took_matches')) {
      g.fillStyle = '#e8d9b0';
      g.fillRect(712, 446, 26, 9);
      g.fillStyle = '#9a2f3a';
      g.fillRect(712, 446, 26, 4);
    }
    // oil can on the shed shelf
    if (!flag('took_oil')) {
      g.fillStyle = '#b83b2e';
      g.fillRect(1052, 438, 26, 26);
      g.fillStyle = '#d65a44';
      g.fillRect(1052, 438, 7, 26);
      g.strokeStyle = '#e8c06a';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(1058, 438);
      g.quadraticCurveTo(1065, 424, 1072, 438);
      g.stroke();
      g.fillStyle = '#c9a050';
      tracePoly(g, [[1076, 442], [1090, 430], [1093, 433], [1080, 446]]);
      g.fill();
    }
    // rag on the line
    if (!flag('took_rag')) {
      const sway = Math.sin(t * 1.4) * 2;
      g.fillStyle = '#6f93b8';
      tracePoly(g, [[146, 388], [176 + sway, 390], [180 + sway, 428], [152 + sway, 432]]);
      g.fill();
      g.strokeStyle = '#d6e4f2';
      g.lineWidth = 1.5;
      g.stroke();
    }
    // chimney smoke
    for (let i = 0; i < 6; i++) {
      const k = ((t * 0.12 + i / 6) % 1);
      g.fillStyle = `rgba(220,200,230,${0.22 * (1 - k)})`;
      g.beginPath();
      g.arc(852 + k * 50 + Math.sin(t + i) * 5, 300 - k * 110, 8 + k * 22, 0, Math.PI * 2);
      g.fill();
    }
    // the gull on its post
    const head = Math.sin(t * 0.8) > 0.6 ? -3 : 0;
    g.fillStyle = '#e8e4ee';
    g.beginPath();
    g.ellipse(596, 434, 13, 9, -0.1, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#9a98ac';
    g.beginPath();
    g.ellipse(591, 435, 10, 5, 0.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#e8e4ee';
    g.beginPath();
    g.arc(606 + head, 424, 6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#e8a030';
    tracePoly(g, [[611 + head, 423], [621 + head, 426], [611 + head, 428]]);
    g.fill();
    g.fillStyle = '#1a1020';
    g.fillRect(607 + head, 422, 2, 2);
    // door ajar
    if (flag('doorOpen')) {
      g.fillStyle = linear(g, 0, 360, 0, 482, [[0, '#ffe6a0'], [1, '#e8903a']]);
      g.beginPath();
      g.moveTo(304, 482);
      g.lineTo(304, 388);
      g.quadraticCurveTo(330, 346, 356, 388);
      g.lineTo(356, 482);
      g.closePath();
      g.fill();
      g.fillStyle = '#4a2a22';
      tracePoly(g, [[304, 482], [304, 388], [292, 396], [290, 490]]);
      g.fill();
      glow(g, 330, 450, 80, '#ffc060', 0.5);
    }
    // the light itself
    if (lantern) {
      const lit = flag('lampComplete') ? 1 : flag('lampLit') ? 0.45 : 0;
      drawLanternGlass(g, lantern, lit, t);
      if (flag('lampComplete')) drawBeam(g, lantern, t, 1);
    }
  },

  drawFront(g, t) {
    drawFog(g, fog, t, 270, 9, 0.34); // kept thin: Nara and the hotspots must stay vivid
    drawFireflies(g, flies, t);
    vignette(g, 0.42);
  },
};
