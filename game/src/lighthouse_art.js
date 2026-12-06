// The Tanjung Senja tower: painted once (paintLighthouse), lit and swept by the beam while the game runs.

import { paintPoly, tracePoly, linear, glow, alpha } from './paint.js';

const CREAM = '#f1dfbd';
const TEAL = '#1d6a76';

/** Paint a banded tower with gallery, lantern room and roof. Returns where the lantern room is. */
export function paintLighthouse(g, rng, { x, baseY, h, baseW, topW }) {
  const topY = baseY - h;
  const widthAt = (y) => baseW + (topW - baseW) * ((baseY - y) / h);
  const bands = 6;
  for (let i = 0; i < bands; i++) {
    const y0 = baseY - (h * i) / bands;
    const y1 = baseY - (h * (i + 1)) / bands;
    const w0 = widthAt(y0) / 2;
    const w1 = widthAt(y1) / 2;
    paintPoly(g, rng, [[x - w0, y0], [x + w0, y0], [x + w1, y1], [x - w1, y1]], i % 2 ? TEAL : CREAM, {
      angle: [1.35, 1.8], len: [18, 50], thick: [4, 10], alpha: [0.16, 0.4],
    });
  }
  // shade the sun-away side, rim-light the sun side
  g.save();
  tracePoly(g, [[x - baseW / 2, baseY], [x + baseW / 2, baseY], [x + topW / 2, topY], [x - topW / 2, topY]]);
  g.clip();
  g.fillStyle = linear(g, x - baseW / 2, 0, x + baseW / 2, 0, [
    [0, 'rgba(22,10,56,0.62)'], [0.55, 'rgba(22,10,56,0.12)'], [0.85, 'rgba(255,170,90,0.16)'], [1, 'rgba(255,190,110,0.42)'],
  ]);
  g.fillRect(x - baseW, topY, baseW * 2, h);
  g.restore();
  // little slit windows
  g.fillStyle = '#2a1840';
  for (const f of [0.28, 0.5, 0.72]) {
    g.fillRect(x - 4, baseY - h * f - 9, 8, 18);
  }
  // gallery
  const gy = topY;
  const gw = topW / 2 + 18;
  g.fillStyle = '#1b1238';
  g.fillRect(x - gw, gy - 5, gw * 2, 9);
  g.strokeStyle = '#1b1238';
  g.lineWidth = 2;
  for (let px = -gw + 3; px <= gw - 2; px += 7) {
    g.beginPath();
    g.moveTo(x + px, gy - 5);
    g.lineTo(x + px, gy - 20);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(x - gw, gy - 20);
  g.lineTo(x + gw, gy - 20);
  g.stroke();
  // lantern room
  const lw = topW * 0.86;
  const lh = h * 0.13;
  const ly = gy - 5 - lh;
  g.fillStyle = '#3a2447';
  g.fillRect(x - lw / 2, ly, lw, lh);
  g.fillStyle = linear(g, 0, ly, 0, ly + lh, [[0, '#6a4a58'], [1, '#3b2b4a']]);
  g.fillRect(x - lw / 2 + 4, ly + 4, lw - 8, lh - 6);
  g.fillStyle = '#1b1238';
  for (const f of [0.33, 0.66]) g.fillRect(x - lw / 2 + lw * f - 1.5, ly + 2, 3, lh - 3);
  // roof and finial
  paintPoly(g, rng, [[x - lw / 2 - 7, ly + 1], [x + lw / 2 + 7, ly + 1], [x + 3, ly - lh * 0.8], [x - 3, ly - lh * 0.8]], '#8a2f3d', { angle: [1.3, 1.8] });
  g.fillStyle = '#e9b24f';
  g.beginPath();
  g.arc(x, ly - lh * 0.8 - 4, 4.5, 0, Math.PI * 2);
  g.fill();
  return { x, y: ly + lh / 2, w: lw - 8, h: lh - 6, top: ly };
}

/** Light inside the lantern room. level 0..1. */
export function drawLanternGlass(g, m, level, t) {
  if (level <= 0) return;
  const flick = 0.9 + 0.1 * Math.sin(t * 9) * Math.sin(t * 3.3);
  g.save();
  g.fillStyle = alpha('#ffd27a', Math.min(1, level * flick));
  g.fillRect(m.x - m.w / 2, m.y - m.h / 2, m.w, m.h);
  g.fillStyle = alpha('#fff6d6', level * 0.7);
  g.fillRect(m.x - m.w / 4, m.y - m.h / 3, m.w / 2, m.h * 0.6);
  g.restore();
  glow(g, m.x, m.y, 90 + level * 110, '#ffc060', level * 0.8 * flick);
}

/** The sweeping beam: points right then left as the lens turns. */
export function drawBeam(g, m, t, strength = 1, speed = 0.55) {
  const c = Math.cos(t * speed);
  const s = c >= 0 ? 1 : -1;
  const len = 1500 * Math.pow(Math.abs(c), 0.55);
  if (len < 40) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = linear(g, m.x, 0, m.x + s * len, 0, [
    [0, `rgba(255,226,150,${0.55 * strength})`], [0.6, `rgba(255,200,120,${0.22 * strength})`], [1, 'rgba(255,190,110,0)'],
  ]);
  g.beginPath();
  g.moveTo(m.x, m.y - 5);
  g.lineTo(m.x + s * len, m.y - 36);
  g.lineTo(m.x + s * len, m.y + 64);
  g.lineTo(m.x, m.y + 5);
  g.closePath();
  g.fill();
  g.restore();
}
