// Procedural "oil paint" toolkit: colour maths, tapered brush strokes, brushed polygon fills, grain.

import { W, H } from './config.js';

export function makeLayer(w = W, h = H) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, g: c.getContext('2d') };
}

export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mix(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

export const lighten = (hex, t) => mix(hex, '#ffffff', t);
export const darken = (hex, t) => mix(hex, '#000000', t);

export function alpha(hex, a) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a))})`;
}

export function linear(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) gr.addColorStop(p, c);
  return gr;
}

export function radial(g, x, y, r0, r1, stops) {
  const gr = g.createRadialGradient(x, y, r0, x, y, r1);
  for (const [p, c] of stops) gr.addColorStop(p, c);
  return gr;
}

export function tracePoly(g, pts) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}

/** One tapered, lens-shaped dab of paint centred on (x, y). */
export function brushStroke(g, x, y, len, thick, angle, color, a = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.globalAlpha = a;
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(-len / 2, 0);
  g.quadraticCurveTo(0, -thick / 2, len / 2, 0);
  g.quadraticCurveTo(0, thick / 2, -len / 2, 0);
  g.fill();
  g.restore();
}

/** Scatter strokes over a rectangle. o: count, len[a,b], thick[a,b], colors[], alpha[a,b], angle[a,b]. */
export function brushArea(g, rng, rect, o) {
  const { x, y, w, h } = rect;
  for (let i = 0; i < o.count; i++) {
    brushStroke(
      g,
      x + rng() * w,
      y + rng() * h,
      rng.range(...o.len),
      rng.range(...o.thick),
      rng.range(...(o.angle || [-0.1, 0.1])),
      rng.pick(o.colors),
      rng.range(...(o.alpha || [0.2, 0.5])),
    );
  }
}

/** Fill a polygon with a base colour, then paint strokes inside it so it reads as hand-painted. */
export function paintPoly(g, rng, pts, base, o = {}) {
  g.save();
  tracePoly(g, pts);
  g.fillStyle = base;
  g.fill();
  g.clip();
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  const w = Math.max(...xs) - x;
  const h = Math.max(...ys) - y;
  const area = w * h;
  brushArea(g, rng, { x, y, w, h }, {
    count: o.count ?? Math.max(12, Math.min(260, Math.floor(area / 500))),
    len: o.len || [16, 54],
    thick: o.thick || [3, 9],
    colors: o.colors || [lighten(base, 0.18), darken(base, 0.22), base],
    alpha: o.alpha || [0.18, 0.45],
    angle: o.angle || [-0.2, 0.2],
  });
  g.restore();
}

export function grain(g, rng, x, y, w, h, n, a = 0.08) {
  g.save();
  for (let i = 0; i < n; i++) {
    g.globalAlpha = rng.range(a * 0.4, a);
    g.fillStyle = rng() < 0.5 ? '#fff' : '#000';
    g.fillRect(x + rng() * w, y + rng() * h, 1 + (rng() < 0.2 ? 1 : 0), 1);
  }
  g.restore();
}

/** Additive soft light. */
export function glow(g, x, y, r, color, a = 1) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = radial(g, x, y, 0, r, [[0, alpha(color, a)], [1, alpha(color, 0)]]);
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}

export function softShadow(g, x, y, rx, ry, a = 0.35) {
  g.save();
  g.fillStyle = `rgba(10,5,30,${a})`;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export function vignette(g, strength = 0.5) {
  g.save();
  g.fillStyle = radial(g, W / 2, H / 2, H * 0.45, H * 1.0, [[0, 'rgba(8,4,24,0)'], [1, `rgba(8,4,24,${strength})`]]);
  g.fillRect(0, 0, W, H);
  g.restore();
}
