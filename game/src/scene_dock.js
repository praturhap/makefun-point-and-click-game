// Scene 3, the fog-bound jetty: Pak Darma on his crate, his cold lantern, the skiff, the bell and the steps back up.

import { W, H } from './config.js';
import { state, flag } from './state.js';
import { makeRng } from './rng.js';
import { makeLayer, paintPoly, tracePoly, linear, glow, vignette, darken } from './paint.js';
import { paintSky, paintIslands, paintSea, makeShimmer, makeFogLayer, drawFog } from './sky.js';
import { paintLighthouse, drawLanternGlass, drawBeam } from './lighthouse_art.js';
import { drawDarma } from './darma_art.js';

export const DARMA_SPOT = { x: 560, y: 564 };
let shimmer;
let fog;
let farTower = null;

function paintFarHeadland(g, rng) {
  g.fillStyle = '#1e1240';
  tracePoly(g, [[0, 130], [70, 172], [150, 190], [230, 204], [300, 252], [380, 318], [440, 338], [0, 338]]);
  g.fill();
  // paint the tower on its own layer so the dusk tint only touches the tower, not the sky around it
  const own = makeLayer();
  farTower = paintLighthouse(own.g, rng, { x: 138, baseY: 190, h: 120, baseW: 36, topW: 18 });
  own.g.globalCompositeOperation = 'source-atop';
  own.g.fillStyle = 'rgba(36,18,84,0.45)';
  own.g.fillRect(0, 0, W, 260);
  g.drawImage(own.c, 0, 0);
  paintPoly(g, rng, [[0, 200], [260, 214], [440, 338], [0, 338]], '#150c30', { count: 60, colors: ['#2a1a52', '#0e0822'] });
}

function paintDeck(g, rng) {
  paintPoly(g, rng, [[0, 504], [1170, 504], [1190, 640], [0, 640]], '#6e4c3a', {
    count: 480, len: [24, 80], thick: [3, 8], angle: [-0.04, 0.04], colors: ['#8a6448', '#4a2e26', '#7a5640'],
  });
  g.strokeStyle = 'rgba(20,8,16,0.55)';
  g.lineWidth = 2;
  for (let x = 0; x <= 1200; x += 70) {
    g.beginPath();
    g.moveTo(x, 504);
    g.lineTo(x + (x - 640) * 0.04, 640);
    g.stroke();
  }
  g.fillStyle = linear(g, 0, 504, 0, 640, [[0, 'rgba(240,140,110,0.22)'], [1, 'rgba(8,4,24,0.5)']]);
  g.fillRect(0, 504, W, 140);
  paintPoly(g, rng, [[0, 640], [1190, 640], [1190, 676], [0, 676]], '#3a2a30', { count: 80, colors: ['#4a3a40', '#22161c'] });
  // pilings
  g.fillStyle = '#22161c';
  for (const x of [90, 330, 560, 800, 1040]) g.fillRect(x, 676, 22, 60);
  // back-edge posts and rope
  g.fillStyle = '#4a3024';
  for (const x of [210, 410, 700, 900, 1100]) {
    const tall = x === 410 ? 134 : x === 700 ? 114 : 52;
    g.fillRect(x - 6, 504 - tall, 12, tall + 6);
  }
  g.strokeStyle = '#c8b898';
  g.lineWidth = 3;
  for (const [a, b] of [[210, 410], [410, 700], [700, 900], [900, 1100]]) {
    const ya = a === 410 || a === 700 ? 410 : 458;
    g.beginPath();
    g.moveTo(a, a === 410 ? 424 : 458);
    g.quadraticCurveTo((a + b) / 2, 492, b, b === 700 ? 400 : 458);
    g.stroke();
    void ya;
  }
  // lantern arm
  g.strokeStyle = '#4a3024';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(410, 384);
  g.lineTo(446, 392);
  g.stroke();
  // Darma's crate
  paintPoly(g, rng, [[518, 564], [606, 564], [606, 520], [518, 520]], '#8a5a34', { count: 40, angle: [1.4, 1.7] });
  g.strokeStyle = '#3a2216';
  g.lineWidth = 3;
  g.strokeRect(518, 520, 88, 44);
  g.beginPath();
  g.moveTo(518, 520);
  g.lineTo(606, 564);
  g.stroke();
  // nets and crates
  paintPoly(g, rng, [[196, 576], [196, 528], [250, 528], [250, 576]], '#7a5030', { count: 30, angle: [1.4, 1.7] });
  g.strokeStyle = '#3a2216';
  g.lineWidth = 3;
  g.strokeRect(196, 528, 54, 48);
  paintPoly(g, rng, [[240, 580], [270, 516], [330, 500], [368, 548], [356, 584]], '#1f5560', { count: 80, colors: ['#2a8c8c', '#12343e'] });
  g.strokeStyle = 'rgba(180,240,230,0.35)';
  g.lineWidth = 1.2;
  for (let i = 0; i < 12; i++) {
    g.beginPath();
    g.moveTo(246 + i * 10, 576);
    g.lineTo(272 + i * 8, 510);
    g.stroke();
    g.beginPath();
    g.moveTo(244, 572 - i * 5);
    g.lineTo(364, 572 - i * 5 - 14);
    g.stroke();
  }
  g.fillStyle = '#d8b878';
  for (const [x, y] of [[262, 526], [300, 514], [340, 536]]) {
    g.beginPath();
    g.arc(x, y, 6, 0, Math.PI * 2);
    g.fill();
  }
  // stone steps up to the headland
  for (let i = 0; i < 8; i++) {
    const y = 640 - i * 38;
    paintPoly(g, rng, [[0, y], [180 - i * 12, y], [176 - i * 12, y - 38], [0, y - 38]], darken('#6a5a7a', i * 0.04), { count: 14, len: [10, 26] });
    g.fillStyle = 'rgba(255,200,170,0.28)';
    g.fillRect(0, y - 38, 178 - i * 12, 4);
  }
  g.strokeStyle = '#c8b898';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(184, 640);
  g.lineTo(100, 330);
  g.stroke();
}

function drawBoatHull(g, x, y, w, h, hull, trim) {
  g.fillStyle = hull;
  tracePoly(g, [[x, y], [x + w, y - 4], [x + w * 0.9, y + h], [x + w * 0.1, y + h]]);
  g.fill();
  g.strokeStyle = 'rgba(28,14,40,0.7)';
  g.lineWidth = 2.5;
  g.stroke();
  g.fillStyle = trim;
  g.fillRect(x + 4, y + h * 0.35, w - 8, 5);
}

function drawMelati(g, t) {
  const bob = Math.sin(t * 1.3) * 3;
  g.save();
  g.translate(0, bob);
  g.strokeStyle = '#3a2216';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(870, 474);
  g.lineTo(870, 396);
  g.stroke();
  g.strokeStyle = '#c8b898';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(872, 400);
  g.lineTo(930, 468);
  g.lineTo(872, 470);
  g.stroke();
  drawBoatHull(g, 780, 470, 180, 40, '#c4476b', '#f6e8c8');
  g.restore();
}

function drawKenanga(g, t) {
  const bob = Math.sin(t * 1.1 + 1) * 3;
  g.save();
  g.translate(0, bob);
  drawBoatHull(g, 1020, 454, 250, 60, '#2a7c8c', '#ffd98a');
  g.fillStyle = '#e8d9b0';
  g.fillRect(1100, 420, 70, 36);
  g.fillStyle = '#3a2216';
  g.fillRect(1180, 380, 6, 76);
  glow(g, 1183, 378, 70, '#ffc060', 0.8);
  g.fillStyle = '#ffe6a0';
  g.beginPath();
  g.arc(1183, 380, 6, 0, Math.PI * 2);
  g.fill();
  // Bima waving from the deck
  g.fillStyle = '#1a1030';
  g.beginPath();
  g.arc(1222, 410, 9, 0, Math.PI * 2);
  g.fill();
  g.fillRect(1214, 418, 16, 38);
  g.strokeStyle = '#1a1030';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(1230, 424);
  g.lineTo(1244, 400 + Math.sin(t * 6) * 8);
  g.stroke();
  g.restore();
}

function drawLantern(g, t) {
  const cx = 446;
  const cy = 428;
  const lit = flag('lanternLit');
  g.strokeStyle = '#2a1a14';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx, 392);
  g.lineTo(cx, cy - 20);
  g.stroke();
  g.fillStyle = lit ? '#ffe0a0' : '#8a7a8a';
  g.globalAlpha = lit ? 0.9 : 0.55;
  g.fillRect(cx - 12, cy - 16, 24, 34);
  g.globalAlpha = 1;
  g.strokeStyle = '#2a1a14';
  g.lineWidth = 3;
  g.strokeRect(cx - 12, cy - 16, 24, 34);
  g.beginPath();
  g.moveTo(cx - 14, cy - 16);
  g.lineTo(cx, cy - 26);
  g.lineTo(cx + 14, cy - 16);
  g.stroke();
  g.fillStyle = '#2a1a14';
  g.fillRect(cx - 14, cy + 18, 28, 5);
  if (flag('lanternOiled') && !lit) {
    g.fillStyle = 'rgba(255,190,80,0.8)';
    g.fillRect(cx - 9, cy + 10, 18, 7);
  }
  if (lit) {
    const f = 1 + 0.12 * Math.sin(t * 10);
    g.fillStyle = '#ff9a3a';
    g.beginPath();
    g.ellipse(cx, cy + 4, 4.5, 10 * f, 0, 0, Math.PI * 2);
    g.fill();
    glow(g, cx, cy, 180, '#ffb347', 0.8);
    glow(g, cx, cy, 60, '#ffe6a0', 0.7);
  }
}

function drawBell(g) {
  const swing = Math.sin(state.clock * 9) * state.anim.bell * 0.3;
  g.save();
  g.translate(700, 396);
  g.rotate(swing);
  g.fillStyle = '#d9a441';
  g.beginPath();
  g.moveTo(-14, 26);
  g.quadraticCurveTo(-14, 4, 0, 0);
  g.quadraticCurveTo(14, 4, 14, 26);
  g.closePath();
  g.fill();
  g.strokeStyle = '#6a4a22';
  g.lineWidth = 2.5;
  g.stroke();
  g.fillStyle = '#6a4a22';
  g.beginPath();
  g.arc(0, 29, 3.4, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export const dock = {
  id: 'dock',
  name: 'The Jetty',
  walk: { minX: 130, maxX: 1200, minY: 534, maxY: 616 },
  scaleAt: (y) => 0.78 + ((y - 534) / 82) * 0.16,
  spawns: { fromCliff: { x: 170, y: 594 } },

  init() {
    const rng = makeRng(37);
    shimmer = makeShimmer(rng, { top: 330, bottom: 500, color: '#ffc8a0' });
    fog = makeFogLayer(rng, 280, '#d6c0e6', 0.36);
  },

  paintBack(g, rng) {
    paintSky(g, rng, {
      horizon: 300,
      stops: [[0, '#120e2e'], [0.42, '#32205e'], [0.76, '#a8406a'], [1, '#f08a5a']],
      sun: null,
      clouds: ['#c4476b', '#6a3a8a', '#ff9a7a', '#3a2468'],
    });
    paintIslands(g, rng, 300, '#2a1858');
    paintSea(g, rng, {
      top: 300, bottom: 520,
      stops: [[0, '#c47a7a'], [0.25, '#5a3a78'], [1, '#0a1432']],
      light: '#e89a9a', dark: '#080f28', sun: null,
    });
    paintFarHeadland(g, rng);
  },

  paintFront(g, rng) {
    paintDeck(g, rng);
  },

  hotspots: [
    { id: 'darma', label: 'Pak Darma', kind: 'talk', rect: [498, 430, 136, 140], stand: { x: 660, y: 590 } },
    { id: 'lantern', label: "Darma's lantern", kind: 'use', rect: [394, 396, 66, 80], stand: { x: 440, y: 556 } },
    { id: 'skiff', label: 'Skiff Melati', kind: 'look', rect: [772, 386, 200, 128], stand: { x: 870, y: 548 } },
    { id: 'nets', label: 'Nets and crates', kind: 'look', rect: [190, 496, 182, 92], stand: { x: 280, y: 606 } },
    { id: 'bell', label: 'Fog bell', kind: 'use', rect: [678, 380, 44, 56], stand: { x: 704, y: 552 } },
    { id: 'far_light', label: 'Distant lighthouse', kind: 'look', rect: [112, 44, 60, 150], stand: null },
    { id: 'steps', label: 'Steps up to the headland', kind: 'exit', rect: [0, 340, 160, 300], stand: { x: 150, y: 594 }, to: 'cliff', glint: { x: 70, y: 540 } },
    { id: 'kenanga', label: "Bima's boat Kenanga", kind: 'talk', visible: () => flag('boatHome'), rect: [1010, 376, 264, 142], stand: { x: 1130, y: 556 } },
  ],

  drawBack(g, t) {
    shimmer(g, t);
    drawFog(g, fog, t, 250, 7, 0.55);
    drawMelati(g, t);
    if (flag('boatHome')) drawKenanga(g, t);
    else {
      const blink = 0.5 + 0.5 * Math.sin(t * 2.3);
      glow(g, 1060, 346, 28, '#ffd85a', blink);
    }
    if (farTower) {
      const lit = flag('lampComplete') ? 1 : flag('lampLit') ? 0.4 : 0;
      drawLanternGlass(g, farTower, lit, t);
      if (flag('lampComplete')) drawBeam(g, farTower, t, 0.85);
    }
  },

  drawProps(g, t) {
    drawLantern(g, t);
    drawBell(g);
  },

  /** Darma sits behind or in front of Nara depending on who stands further down the deck. */
  drawActors(g, t, drawHero) {
    const talking = state.talking === 'Pak Darma';
    const darma = () => {
      const home = flag('boatHome');
      drawDarma(g, DARMA_SPOT.x, DARMA_SPOT.y, home ? 0.9 : 1.0, 1, home ? 'stand' : 'sit', talking, t);
    };
    if (state.nara.y < DARMA_SPOT.y) {
      drawHero();
      darma();
    } else {
      darma();
      drawHero();
    }
  },

  drawFront(g, t) {
    drawFog(g, fog, t + 30, 330, 12, 0.14); // a thin veil over the deck; the thick banks sit behind it
    vignette(g, 0.5);
  },
};
