// Scene 2, the lamp room at the top of the tower: brass burner, a great salted lens, the keeper's desk and the stairs down.

import { W, H } from './config.js';
import { state, flag } from './state.js';
import { makeRng } from './rng.js';
import { paintPoly, tracePoly, linear, radial, glow, brushStroke, vignette, alpha } from './paint.js';
import { paintSky, paintSea, makeShimmer, makeFogLayer, drawFog, makeGulls, drawGulls } from './sky.js';
import { drawBeam } from './lighthouse_art.js';

const LENS = { x: 640, top: 160, bottom: 430 };
const BRASS = '#c8963e';
let shimmer;
let fog;
let gulls;
let crust = [];

/** Half-width of the barrel-shaped lens at height y. */
const lensHalf = (y) => {
  const k = (y - (LENS.top + LENS.bottom) / 2) / ((LENS.bottom - LENS.top) / 2);
  return 128 * Math.sqrt(Math.max(0, 1 - k * k * 0.97));
};

function lensPath(g) {
  g.beginPath();
  for (let y = LENS.top; y <= LENS.bottom; y += 6) g.lineTo(LENS.x - lensHalf(y), y);
  for (let y = LENS.bottom; y >= LENS.top; y -= 6) g.lineTo(LENS.x + lensHalf(y), y);
  g.closePath();
}

function paintRoom(g, rng) {
  // ceiling with brass rafters
  paintPoly(g, rng, [[0, 0], [W, 0], [W, 78], [0, 78]], '#1d1530', { count: 120, colors: ['#2a2040', '#120c22'] });
  g.strokeStyle = BRASS;
  g.lineWidth = 5;
  for (let x = 40; x < W; x += 150) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(640 + (x - 640) * 0.9, 78);
    g.stroke();
  }
  // wall piers beside the glass
  paintPoly(g, rng, [[0, 78], [44, 78], [44, 440], [0, 440]], '#241a3a', { count: 40 });
  paintPoly(g, rng, [[W - 44, 78], [W, 78], [W, 440], [W - 44, 440]], '#241a3a', { count: 40 });
  // knee wall under the windows
  paintPoly(g, rng, [[0, 436], [W, 436], [W, 536], [0, 536]], '#1f4a55', { count: 260, colors: ['#2a6a70', '#12343e', '#1f4a55'], angle: [-0.05, 0.05] });
  g.strokeStyle = 'rgba(8,24,30,0.7)';
  g.lineWidth = 3;
  for (let x = 120; x < W; x += 200) {
    g.strokeRect(x, 456, 150, 64);
  }
  g.fillStyle = BRASS;
  g.fillRect(0, 428, W, 12);
  g.fillStyle = 'rgba(255,230,160,0.5)';
  g.fillRect(0, 428, W, 3);
  // window mullions and top bar
  g.fillStyle = '#17102a';
  for (const x of [46, 346, 946, 1234]) g.fillRect(x - 7, 70, 14, 362);
  g.fillRect(0, 70, W, 12);
  // wooden floor with converging seams
  paintPoly(g, rng, [[0, 536], [W, 536], [W, H], [0, H]], '#6a3f2c', { count: 420, colors: ['#8a5a3a', '#4a2a20', '#7a4a30'], angle: [-0.03, 0.03], len: [30, 90] });
  g.strokeStyle = 'rgba(20,8,16,0.55)';
  g.lineWidth = 2;
  for (let i = -8; i <= 8; i++) {
    g.beginPath();
    g.moveTo(640 + i * 90, 536);
    g.lineTo(640 + i * 180, H);
    g.stroke();
  }
  g.fillStyle = linear(g, 0, 536, 0, H, [[0, 'rgba(255,170,90,0.18)'], [1, 'rgba(8,4,24,0.55)']]);
  g.fillRect(0, 536, W, H - 536);
  // lamp pedestal
  paintPoly(g, rng, [[520, 534], [760, 534], [748, 428], [532, 428]], '#a77a34', { count: 100, colors: ['#e0b060', '#6a4a22'], angle: [1.4, 1.75] });
  g.fillStyle = '#6a4a22';
  g.fillRect(520, 524, 240, 14);
  g.fillRect(528, 428, 224, 10);
  g.strokeStyle = 'rgba(40,20,10,0.6)';
  g.lineWidth = 2;
  g.strokeRect(556, 450, 168, 62);
  // keeper's desk with the open logbook
  paintPoly(g, rng, [[64, 540], [310, 540], [310, 482], [64, 482]], '#5a3622', { count: 80, angle: [1.4, 1.7] });
  paintPoly(g, rng, [[50, 484], [326, 484], [316, 470], [60, 470]], '#8a5a38', { count: 40, angle: [-0.03, 0.03] });
  g.fillStyle = '#f2e6c4';
  tracePoly(g, [[110, 470], [186, 464], [190, 484], [112, 488]]);
  g.fill();
  tracePoly(g, [[188, 464], [262, 470], [262, 488], [190, 484]]);
  g.fill();
  g.strokeStyle = '#8a7a6a';
  g.lineWidth = 1.3;
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.moveTo(122, 472 + i * 3.4);
    g.lineTo(178, 470 + i * 3.4);
    g.moveTo(198, 470 + i * 3.4);
    g.lineTo(250, 474 + i * 3.4);
    g.stroke();
  }
  g.fillStyle = '#e8e0d0';
  g.fillRect(276, 448, 12, 24);
  // barometer
  g.fillStyle = BRASS;
  g.beginPath();
  g.arc(930, 488, 32, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#f2e6c4';
  g.beginPath();
  g.arc(930, 488, 25, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#3a2a22';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(930, 488);
  g.lineTo(916, 502);
  g.stroke();
  g.fillStyle = '#9a2f3a';
  g.font = 'bold 8px Georgia';
  g.textAlign = 'center';
  g.fillText('STORM', 930, 476);
  // the stairs hole
  g.fillStyle = '#0e0818';
  g.beginPath();
  g.ellipse(1130, 598, 98, 22, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = BRASS;
  g.lineWidth = 5;
  g.stroke();
  g.strokeStyle = '#3a2a4a';
  g.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.ellipse(1130 - i * 3, 600 + i * 2, 80 - i * 12, 17 - i * 2.4, 0, 0.2, Math.PI - 0.2);
    g.stroke();
  }
  g.strokeStyle = BRASS;
  g.lineWidth = 3;
  for (const x of [1050, 1090, 1130, 1170, 1206]) {
    g.beginPath();
    g.moveTo(x, 584 + Math.abs(x - 1130) * 0.02);
    g.lineTo(x, 548);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(1040, 548);
  g.quadraticCurveTo(1130, 540, 1216, 548);
  g.stroke();
}

function drawLens(g, t) {
  const lit = flag('lampLit');
  const clean = flag('lensClean');
  g.save();
  lensPath(g);
  g.fillStyle = radial(g, LENS.x, 300, 10, 150, [[0, 'rgba(190,240,236,0.34)'], [1, 'rgba(70,150,160,0.5)']]);
  g.fill();
  g.clip();
  if (lit) {
    const k = (clean ? 1 : 0.5) * (0.9 + 0.1 * Math.sin(t * 8));
    g.fillStyle = radial(g, LENS.x, 360, 6, 170, [[0, alpha('#fff3c4', 0.95 * k)], [0.55, alpha('#ffc060', 0.7 * k)], [1, alpha('#ff9a40', 0.25 * k)]]);
    g.fillRect(LENS.x - 140, LENS.top, 280, LENS.bottom - LENS.top);
  }
  // prism rings and ribs
  g.lineWidth = 2;
  for (let y = LENS.top + 8; y < LENS.bottom; y += 13) {
    g.strokeStyle = lit && clean ? 'rgba(255,255,230,0.85)' : 'rgba(220,255,250,0.55)';
    g.beginPath();
    g.ellipse(LENS.x, y, lensHalf(y), lensHalf(y) * 0.12, 0, 0.05, Math.PI - 0.05);
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  for (const f of [-0.7, -0.35, 0, 0.35, 0.7]) {
    g.beginPath();
    for (let y = LENS.top; y <= LENS.bottom; y += 8) g.lineTo(LENS.x + lensHalf(y) * f, y);
    g.stroke();
  }
  if (clean) {
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.fillRect(LENS.x - 100, LENS.top + 24, 16, 200);
    for (let i = 0; i < 4; i++) {
      const sx = LENS.x + 30 + i * 22 + Math.sin(t + i) * 4;
      g.fillStyle = alpha(['#ff7a9a', '#ffd86a', '#7aeaff', '#b69aff'][i], 0.25);
      g.fillRect(sx, LENS.top + 40, 6, 180);
    }
  }
  // salt crust, wiped away by the rag
  const crustAmount = clean ? 0.7 * (1 - state.anim.lensWipe) : 0.7;
  if (crustAmount > 0.01) {
    for (const c of crust) brushStroke(g, c.x, c.y, c.len, c.th, c.a, c.col, c.al * crustAmount);
  }
  g.restore();
  // brass caps
  g.fillStyle = BRASS;
  g.beginPath();
  g.ellipse(LENS.x, LENS.top - 2, 70, 14, 0, 0, Math.PI * 2);
  g.fill();
  g.fillRect(LENS.x - 8, LENS.top - 30, 16, 20);
  g.beginPath();
  g.ellipse(LENS.x, LENS.bottom + 2, 124, 11, 0, 0, Math.PI * 2);
  g.fill();
  // the rag mid-wipe
  const w = state.anim.lensWipe;
  if (clean && w < 1) {
    const rx = LENS.x + Math.sin(w * Math.PI * 5) * 90;
    const ry = LENS.top + 30 + w * 230;
    g.save();
    g.translate(rx, ry);
    g.rotate(Math.sin(w * 30) * 0.3);
    g.fillStyle = '#6f93b8';
    tracePoly(g, [[-22, -14], [10, -18], [24, -2], [16, 16], [-16, 18]]);
    g.fill();
    g.strokeStyle = '#d6e4f2';
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }
}

function drawBurner(g, t) {
  const cx = LENS.x;
  // glass chimney
  g.fillStyle = 'rgba(210,245,250,0.22)';
  g.fillRect(cx - 20, 330, 40, 60);
  g.strokeStyle = 'rgba(230,255,255,0.6)';
  g.lineWidth = 2;
  g.strokeRect(cx - 20, 330, 40, 60);
  // brass bowl
  g.fillStyle = BRASS;
  g.beginPath();
  g.ellipse(cx, 396, 36, 13, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#6a4a22';
  g.fillRect(cx - 14, 400, 28, 20);
  if (flag('lampOiled')) {
    g.fillStyle = 'rgba(255,200,90,0.85)';
    g.beginPath();
    g.ellipse(cx, 392, 26, 7, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = flag('lampOiled') ? '#3a2a1a' : '#8a7a62';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(cx, 392);
  g.quadraticCurveTo(cx + (flag('lampOiled') ? 0 : 6), 378, cx + (flag('lampOiled') ? 0 : 9), 372);
  g.stroke();
  if (flag('lampLit')) {
    const f = 1 + 0.12 * Math.sin(t * 11) + 0.06 * Math.sin(t * 17);
    const flare = state.anim.flare;
    const h = (34 + flare * 26) * f;
    g.fillStyle = '#ff9a3a';
    g.beginPath();
    g.moveTo(cx - 10, 374);
    g.quadraticCurveTo(cx - 12, 374 - h * 0.6, cx, 374 - h);
    g.quadraticCurveTo(cx + 12, 374 - h * 0.6, cx + 10, 374);
    g.closePath();
    g.fill();
    g.fillStyle = '#fff3b0';
    g.beginPath();
    g.moveTo(cx - 5, 374);
    g.quadraticCurveTo(cx - 6, 374 - h * 0.4, cx, 374 - h * 0.62);
    g.quadraticCurveTo(cx + 6, 374 - h * 0.4, cx + 5, 374);
    g.closePath();
    g.fill();
    glow(g, cx, 360, 120 + flare * 120, '#ffc060', 0.8);
  }
}

export const lamp = {
  id: 'lamp',
  name: 'The Lamp Room',
  walk: { minX: 80, maxX: 1030, minY: 534, maxY: 618 },
  scaleAt: (y) => 0.8 + ((y - 534) / 84) * 0.16,
  spawns: { fromCliff: { x: 1000, y: 590 } },

  init() {
    const rng = makeRng(23);
    shimmer = makeShimmer(rng, { top: 268, bottom: 428, color: '#ffe2a0' });
    fog = makeFogLayer(rng, 220, '#d8c4e8');
    gulls = makeGulls(rng, 3, 120, 230);
    crust = [];
    for (let i = 0; i < 150; i++) {
      const y = rng.range(LENS.top, LENS.bottom);
      crust.push({
        x: LENS.x + rng.range(-1, 1) * lensHalf(y), y, len: rng.range(14, 46), th: rng.range(4, 12),
        a: rng.range(-0.5, 0.5), col: rng.pick(['#d8d2b8', '#b8b49c', '#ece6d0']), al: rng.range(0.3, 0.7),
      });
    }
  },

  paintBack(g, rng) {
    paintSky(g, rng, {
      horizon: 268,
      stops: [[0, '#1b1740'], [0.4, '#3a2468'], [0.75, '#b0406a'], [1, '#ff9a5c']],
      sun: { x: 1010, y: 262, r: 44 },
      clouds: ['#ff9a7a', '#c4476b', '#6a3a8a', '#ffc48a'],
    });
    paintSea(g, rng, {
      top: 268, bottom: 440,
      stops: [[0, '#e08a70'], [0.2, '#6a3a78'], [1, '#0d1a3c']],
      light: '#ffb08a', dark: '#0b1636', sun: { x: 1010 },
    });
  },

  paintFront(g, rng) {
    paintRoom(g, rng);
  },

  hotspots: [
    { id: 'window', label: 'Sea window', kind: 'look', rect: [56, 86, 440, 338], extra: [[790, 86, 440, 338]], stand: { x: 300, y: 568 }, glint: { x: 250, y: 250 } },
    { id: 'barometer', label: 'Barometer', kind: 'look', rect: [896, 452, 68, 68], stand: { x: 930, y: 566 } },
    { id: 'logbook', label: "Keeper's logbook", kind: 'look', rect: [66, 440, 250, 100], stand: { x: 200, y: 562 }, glint: { x: 190, y: 468 } },
    { id: 'stairs', label: 'Stairs down', kind: 'exit', rect: [1032, 540, 188, 90], stand: { x: 1000, y: 590 }, to: 'cliff', glint: { x: 1130, y: 590 } },
    { id: 'lens', label: 'Great lens', kind: 'use', rect: [520, 150, 240, 190], stand: { x: 640, y: 566 }, glint: { x: 640, y: 250 } },
    { id: 'lamp', label: 'Brass lamp', kind: 'use', rect: [596, 326, 88, 98], stand: { x: 640, y: 566 }, glint: { x: 640, y: 380 } },
  ],

  drawBack(g, t) {
    shimmer(g, t);
    drawGulls(g, gulls, t);
    if (!flag('boatHome')) {
      const blink = 0.5 + 0.5 * Math.sin(t * 2.3);
      glow(g, 1040, 300, 24, '#ffd85a', blink);
    }
    // the beam, seen through the glass
    if (flag('lampLit')) {
      g.save();
      g.beginPath();
      g.rect(46, 82, 1188, 350);
      g.clip();
      drawBeam(g, { x: LENS.x, y: 290 }, t, flag('lensClean') ? 1 : 0.28);
      g.restore();
    }
  },

  drawProps(g, t) {
    drawLens(g, t);
    drawBurner(g, t);
    // candle by the logbook
    const f = 1 + 0.15 * Math.sin(t * 9);
    g.fillStyle = '#ffb347';
    g.beginPath();
    g.ellipse(282, 442, 3.6, 8 * f, 0, 0, Math.PI * 2);
    g.fill();
    glow(g, 282, 442, 56, '#ffb347', 0.55);
    if (flag('lampLit')) {
      glow(g, 640, 520, 330, '#ffb347', flag('lensClean') ? 0.45 : 0.25);
    }
  },

  drawFront(g, t) {
    drawFog(g, fog, t, 250, 8, 0.2);
    vignette(g, 0.5);
  },
};
