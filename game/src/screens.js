// Full-screen moments: the painted title card, the ending with the boat coming home, and the pause menu.

import { W, H, FONT_SERIF, FONT_SANS } from './config.js';
import { state } from './state.js';
import { makeRng } from './rng.js';
import { makeLayer, paintPoly, tracePoly, linear, glow, vignette, grain } from './paint.js';
import { paintSky, paintSea, makeShimmer, makeGulls, drawGulls } from './sky.js';
import { paintLighthouse, drawLanternGlass, drawBeam } from './lighthouse_art.js';
import { drawNara } from './nara_art.js';
import { computeScore, formatTime, PUZZLE_TOTAL, STORY_TOTAL } from './score.js';
import { sfx } from './audio.js';

let title = null;
let ending = null;

function paintStars(g, rng, count, yMax) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = `rgba(255,244,214,${rng.range(0.25, 0.95)})`;
    const s = rng() < 0.12 ? 2.4 : 1.4;
    g.fillRect(rng() * W, rng() * yMax, s, s);
  }
}

function paintCliff(g, rng, pts, base) {
  paintPoly(g, rng, pts, base, { count: 400, colors: ['#2a1a4a', '#120a28', '#3a2a5a'], angle: [-0.3, 0.3] });
}

function prepareTitle() {
  const rng = makeRng(501);
  const { c, g } = makeLayer();
  paintSky(g, rng, {
    horizon: 480,
    stops: [[0, '#0e0a26'], [0.35, '#2c1a58'], [0.7, '#b0406a'], [0.92, '#ff8a4c'], [1, '#ffd27a']],
    sun: { x: 360, y: 476, r: 90 },
    clouds: ['#ff9a7a', '#c4476b', '#6a3a8a', '#ffc48a'],
  });
  paintStars(g, rng, 160, 220);
  paintSea(g, rng, { top: 480, bottom: 720, stops: [[0, '#e08a70'], [0.2, '#6a3a78'], [1, '#0a1230']], light: '#ffb08a', dark: '#080f28', sun: { x: 360 } });
  paintCliff(g, rng, [[620, 720], [660, 590], [780, 566], [900, 570], [1060, 552], [1280, 540], [1280, 720]], '#1c1038');
  const lantern = paintLighthouse(g, rng, { x: 930, baseY: 570, h: 400, baseW: 170, topW: 76 });
  paintCliff(g, rng, [[0, 720], [0, 660], [200, 650], [500, 690], [700, 720]], '#120a28');
  g.fillStyle = linear(g, 0, 0, 760, 0, [[0, 'rgba(10,5,30,0.5)'], [1, 'rgba(10,5,30,0)']]);
  g.fillRect(0, 0, 760, H);
  title = { c, lantern, shimmer: makeShimmer(rng, { top: 486, bottom: 700, color: '#ffe2a0' }), gulls: makeGulls(rng, 6, 110, 300) };
}

function prepareEnding() {
  const rng = makeRng(777);
  const { c, g } = makeLayer();
  g.fillStyle = linear(g, 0, 0, 0, 470, [[0, '#070520'], [0.6, '#1a1448'], [1, '#6a3a78']]);
  g.fillRect(0, 0, W, 480);
  paintStars(g, rng, 260, 330);
  glow(g, 1040, 110, 160, '#cfd8ff', 0.5);
  g.fillStyle = '#f4f0e0';
  g.beginPath();
  g.arc(1040, 110, 34, 0, Math.PI * 2);
  g.fill();
  paintSea(g, rng, { top: 470, bottom: 720, stops: [[0, '#5a4a88'], [0.3, '#1d2e68'], [1, '#080f28']], light: '#8a9ae0', dark: '#050a1c', sun: { x: 1040 } });
  paintCliff(g, rng, [[0, 720], [0, 560], [160, 548], [420, 560], [560, 640], [700, 720]], '#1c1038');
  const lantern = paintLighthouse(g, rng, { x: 250, baseY: 556, h: 380, baseW: 160, topW: 72 });
  paintCliff(g, rng, [[0, 720], [0, 680], [260, 672], [420, 720]], '#120a28');
  ending = { c, lantern, shimmer: makeShimmer(rng, { top: 480, bottom: 700, color: '#b8c8ff' }), gulls: makeGulls(rng, 4, 100, 260) };
}

export function prepareScreens() {
  prepareTitle();
  prepareEnding();
}

function glowText(g, text, x, y, size, color, font = FONT_SERIF, weight = '700') {
  g.font = `${weight} ${size}px ${font}`;
  g.shadowColor = color;
  g.shadowBlur = 24;
  g.fillStyle = color;
  g.fillText(text, x, y);
  g.shadowBlur = 0;
  g.fillText(text, x, y);
}

export function drawTitle(g, t) {
  g.drawImage(title.c, 0, 0);
  title.shimmer(g, t);
  drawGulls(g, title.gulls, t);
  const lit = 0.85 + 0.15 * Math.sin(t * 2);
  drawLanternGlass(g, title.lantern, lit, t);
  drawBeam(g, title.lantern, t, 1, 0.42);
  drawNara(g, 720, 598, 0.9, 1, 0, false, false, t);
  vignette(g, 0.4);
  g.save();
  g.textAlign = 'left';
  g.font = `italic 600 24px ${FONT_SERIF}`;
  g.fillStyle = '#ffd98a';
  g.fillText('a point and click story', 78, 138);
  glowText(g, 'THE LAST LIGHT', 74, 232, 92, '#fff0c8');
  glowText(g, 'OF TANJUNG SENJA', 78, 292, 48, '#ffb347');
  g.font = `italic 26px ${FONT_SERIF}`;
  g.fillStyle = '#f6e8c8';
  g.fillText('One night. One lamp. One boat lost in the fog.', 80, 352);
  const blink = 0.55 + 0.45 * Math.sin(t * 3.2);
  g.globalAlpha = blink;
  g.font = `700 28px ${FONT_SANS}`;
  g.fillStyle = '#fff3d6';
  g.fillText('Click to begin', 82, 440);
  g.globalAlpha = 1;
  g.font = `600 15px ${FONT_SANS}`;
  g.fillStyle = '#f0e6ff';
  g.shadowColor = 'rgba(10,5,30,0.95)';
  g.shadowBlur = 8;
  g.fillText('Mouse: walk, examine, use   |   Tab / Enter: keyboard play   |   M: sound', 80, 472);
  g.shadowBlur = 0;
  g.restore();
}

export function beginEnding() {
  state.phase = 'ending';
  state.ending.t = 0;
  state.nara.path = null;
  sfx.end();
}

function drawBoat(g, x, y, t) {
  const bob = Math.sin(t * 1.4) * 3;
  g.save();
  g.translate(x, y + bob);
  g.rotate(Math.sin(t * 1.1) * 0.03);
  g.fillStyle = '#1a1030';
  tracePoly(g, [[-70, -6], [70, -12], [56, 22], [-56, 22]]);
  g.fill();
  g.fillStyle = '#2a7c8c';
  g.fillRect(-56, 2, 112, 5);
  g.fillStyle = '#c8985a';
  g.fillRect(-20, -36, 40, 30);
  g.fillStyle = '#ffd98a';
  g.fillRect(-12, -30, 10, 10);
  g.fillStyle = '#1a1030';
  g.fillRect(34, -58, 4, 48);
  glow(g, 36, -60, 90, '#ffc060', 0.9);
  g.fillStyle = '#ffe6a0';
  g.beginPath();
  g.arc(36, -60, 5, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export function drawEnding(g, t) {
  g.drawImage(ending.c, 0, 0);
  ending.shimmer(g, t);
  drawGulls(g, ending.gulls, t, '#8a9ae0');
  drawLanternGlass(g, ending.lantern, 1, t);
  drawBeam(g, ending.lantern, t, 1, 0.5);
  const k = Math.min(1, state.ending.t / 7);
  const ease = 1 - Math.pow(1 - k, 3);
  drawBoat(g, 1320 - ease * 760, 590 + Math.sin(ease * 3) * 6, t);
  vignette(g, 0.45);

  const s = computeScore();
  const a = Math.min(1, Math.max(0, (state.ending.t - 1.2) / 1.2));
  g.save();
  g.globalAlpha = a;
  g.fillStyle = 'rgba(14,10,36,0.88)';
  g.beginPath();
  g.roundRect(650, 70, 580, 400, 18);
  g.fill();
  g.strokeStyle = '#ffb347';
  g.lineWidth = 2.5;
  g.stroke();
  g.textAlign = 'center';
  glowText(g, 'ALL BOATS HOME', 940, 140, 46, '#fff0c8');
  g.font = `italic 22px ${FONT_SERIF}`;
  g.fillStyle = '#ffd98a';
  g.fillText('The lamp held until the fog let go.', 940, 178);
  g.textAlign = 'left';
  const rows = [
    ['Time on the cape', formatTime(s.time)],
    ['Puzzles solved', `${s.puzzles} / ${PUZZLE_TOTAL}`],
    ['Stories found', `${s.stories} / ${STORY_TOTAL}`],
    ['Calm night bonus', String(s.timeBonus)],
  ];
  g.font = `600 24px ${FONT_SERIF}`;
  rows.forEach(([label, value], i) => {
    const y = 232 + i * 38;
    g.fillStyle = '#d8cce8';
    g.fillText(label, 700, y);
    g.textAlign = 'right';
    g.fillStyle = '#fff3d6';
    g.fillText(value, 1180, y);
    g.textAlign = 'left';
  });
  g.fillStyle = 'rgba(255,179,71,0.5)';
  g.fillRect(700, 394 - 26, 480, 2);
  g.textAlign = 'center';
  g.font = `700 34px ${FONT_SERIF}`;
  g.fillStyle = '#ffb347';
  g.fillText(`${s.total} points: ${s.rank}`, 940, 412);
  g.font = `600 18px ${FONT_SANS}`;
  g.fillStyle = '#b8a8d8';
  g.fillText('Press R to light the lamp again', 940, 448);
  g.restore();
}

export function drawMenu(g) {
  g.fillStyle = 'rgba(8,4,24,0.72)';
  g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(21,15,42,0.96)';
  g.beginPath();
  g.roundRect(440, 190, 400, 300, 18);
  g.fill();
  g.strokeStyle = '#ffb347';
  g.lineWidth = 2.5;
  g.stroke();
  g.textAlign = 'center';
  glowText(g, 'THE LAMP WAITS', 640, 252, 36, '#fff0c8');
  g.font = `600 22px ${FONT_SERIF}`;
  g.fillStyle = '#f6e8c8';
  g.fillText('Esc   Back to the night', 640, 312);
  g.fillText('R   Start over', 640, 350);
  g.fillText(`M   Sound ${state.muted ? 'off' : 'on'}`, 640, 388);
  g.fillText(`H   Hotspot labels ${state.showLabels ? 'on' : 'off'}`, 640, 426);
  g.font = `15px ${FONT_SANS}`;
  g.fillStyle = '#9a88b8';
  g.fillText('Tab / arrows pick a hotspot, Enter uses it, I opens the satchel', 640, 466);
  g.textAlign = 'left';
}
