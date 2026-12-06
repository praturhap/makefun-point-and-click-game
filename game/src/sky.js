// Sky, sea, fog, gulls and fireflies: the painted weather every scene borrows.

import { W } from './config.js';
import { makeLayer, linear, radial, alpha, brushStroke, brushArea, glow, tracePoly, lighten, darken } from './paint.js';

/** Layered dusk sky with a half-sunk sun and brushed cloud streaks. o: horizon, stops, sun{x,y,r}, clouds[] */
export function paintSky(g, rng, o) {
  g.fillStyle = linear(g, 0, 0, 0, o.horizon, o.stops);
  g.fillRect(0, 0, W, o.horizon + 4);
  if (o.sun) {
    glow(g, o.sun.x, o.sun.y, 520, '#ff8f55', 0.55);
    glow(g, o.sun.x, o.sun.y, 240, '#ffd27a', 0.7);
    g.fillStyle = radial(g, o.sun.x, o.sun.y, 0, o.sun.r, [[0, '#fff6d0'], [0.7, '#ffd17a'], [1, '#ffab5e']]);
    g.beginPath();
    g.arc(o.sun.x, o.sun.y, o.sun.r, 0, Math.PI * 2);
    g.fill();
  }
  // high, long streaks
  brushArea(g, rng, { x: -60, y: 30, w: W + 120, h: o.horizon * 0.55 }, {
    count: 70, len: [140, 420], thick: [10, 30], colors: o.clouds, alpha: [0.12, 0.38], angle: [-0.04, 0.04],
  });
  // low, warm streaks hugging the horizon
  brushArea(g, rng, { x: -60, y: o.horizon * 0.55, w: W + 120, h: o.horizon * 0.42 }, {
    count: 90, len: [120, 360], thick: [6, 20], colors: o.clouds.map((c) => lighten(c, 0.22)), alpha: [0.18, 0.5], angle: [-0.03, 0.03],
  });
}

/** Distant headlands sitting on the horizon. */
export function paintIslands(g, rng, horizon, color) {
  for (let k = 0; k < 4; k++) {
    const cx = rng.range(80, W - 80);
    const w = rng.range(120, 260);
    const h = rng.range(14, 34);
    const pts = [[cx - w, horizon + 2]];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push([cx - w + t * 2 * w, horizon - Math.sin(t * Math.PI) * h * (0.7 + rng() * 0.5)]);
    }
    pts.push([cx + w, horizon + 2]);
    tracePoly(g, pts);
    g.fillStyle = alpha(color, 0.75);
    g.fill();
  }
}

/** Sea from `top` to `bottom`, with horizontal brush strokes and the sun's reflection column. */
export function paintSea(g, rng, o) {
  g.fillStyle = linear(g, 0, o.top, 0, o.bottom, o.stops);
  g.fillRect(0, o.top, W, o.bottom - o.top);
  const span = o.bottom - o.top;
  for (let i = 0; i < 900; i++) {
    const depth = Math.pow(rng(), 1.4);
    const y = o.top + depth * span;
    const light = rng() < 0.5;
    brushStroke(g, rng() * W, y, 24 + depth * 120, 2 + depth * 6, rng.range(-0.02, 0.02),
      light ? o.light : o.dark, rng.range(0.1, 0.32));
  }
  if (o.sun) {
    for (let i = 0; i < 170; i++) {
      const depth = Math.pow(rng(), 1.2);
      const y = o.top + depth * span;
      const spread = 24 + depth * 170;
      brushStroke(g, o.sun.x + (rng() - 0.5) * spread, y, 20 + depth * 70, 2 + depth * 4, 0, '#ffd88a', rng.range(0.25, 0.7));
    }
  }
}

/** Animated glints on the water; returns draw(g, t). */
export function makeShimmer(rng, o) {
  const dots = [];
  for (let i = 0; i < 110; i++) {
    const depth = Math.pow(rng(), 1.3);
    dots.push({ x: rng() * W, y: o.top + depth * (o.bottom - o.top), d: depth, ph: rng() * 6.28, sp: rng.range(0.4, 1.4) });
  }
  return (g, t) => {
    for (const d of dots) {
      const pulse = 0.5 + 0.5 * Math.sin(t * d.sp * 2 + d.ph);
      const x = (d.x + t * (6 + d.d * 14)) % (W + 80);
      brushStroke(g, x - 40, d.y + Math.sin(t * d.sp + d.ph) * 1.5, 12 + d.d * 40, 1.5 + d.d * 2.5, 0, o.color, pulse * 0.55);
    }
  };
}

/** Soft, tileable fog texture; draw it scrolled with drawFog(). */
export function makeFogLayer(rng, h = 260, tint = '#e6d4ee', density = 0.2) {
  const { c, g } = makeLayer(W, h);
  for (let i = 0; i < 44; i++) {
    const x = rng() * W;
    const y = h * (0.3 + rng() * 0.5);
    const r = rng.range(90, 230);
    for (const dx of [-W, 0, W]) {
      g.fillStyle = radial(g, x + dx, y, 0, r, [[0, alpha(tint, density)], [1, alpha(tint, 0)]]);
      g.fillRect(x + dx - r, y - r, r * 2, r * 2);
    }
  }
  return c;
}

export function drawFog(g, layer, t, y, speed, a) {
  const off = (t * speed) % W;
  g.save();
  g.globalAlpha = a;
  g.drawImage(layer, -off, y);
  g.drawImage(layer, W - off, y);
  g.restore();
}

export function makeGulls(rng, n, yMin, yMax) {
  return Array.from({ length: n }, () => ({
    x: rng() * (W + 300), y: rng.range(yMin, yMax), sp: rng.range(14, 34), ph: rng() * 6.28, s: rng.range(0.7, 1.3),
  }));
}

export function drawGulls(g, gulls, t, color = '#2a1840') {
  g.save();
  g.strokeStyle = color;
  g.lineCap = 'round';
  for (const b of gulls) {
    const x = ((b.x + t * b.sp) % (W + 300)) - 150;
    const y = b.y + Math.sin(t * 0.7 + b.ph) * 16;
    const flap = Math.sin(t * 4.5 + b.ph) * 7 * b.s;
    g.lineWidth = 2.4 * b.s;
    g.beginPath();
    g.moveTo(x - 16 * b.s, y + flap * 0.5);
    g.quadraticCurveTo(x - 8 * b.s, y - 5 * b.s - flap, x, y);
    g.quadraticCurveTo(x + 8 * b.s, y - 5 * b.s - flap, x + 16 * b.s, y + flap * 0.5);
    g.stroke();
  }
  g.restore();
}

export function makeFireflies(rng, n, rect) {
  return Array.from({ length: n }, () => ({
    x: rect.x + rng() * rect.w, y: rect.y + rng() * rect.h, ph: rng() * 6.28, sp: rng.range(0.3, 0.9), r: rng.range(14, 26),
  }));
}

export function drawFireflies(g, flies, t) {
  for (const f of flies) {
    const x = f.x + Math.sin(t * f.sp + f.ph) * 26;
    const y = f.y + Math.cos(t * f.sp * 1.3 + f.ph) * 14;
    const a = Math.max(0, Math.sin(t * 1.6 + f.ph * 3)) * 0.9;
    if (a > 0.05) {
      glow(g, x, y, f.r, '#d8ff7a', a);
      g.fillStyle = `rgba(255,255,200,${a})`;
      g.fillRect(x - 1, y - 1, 2.5, 2.5);
    }
  }
}

/** A stone-grey silhouette of rocks and grass tufts along a ground edge; used in foregrounds. */
export function paintTufts(g, rng, y0, y1, color, n) {
  for (let i = 0; i < n; i++) {
    const x = rng() * W;
    const y = rng.range(y0, y1);
    const h = rng.range(10, 30);
    g.strokeStyle = rng() < 0.5 ? color : lighten(color, 0.2);
    g.lineWidth = 2;
    for (let b = 0; b < 4; b++) {
      g.beginPath();
      g.moveTo(x + b * 3, y);
      g.quadraticCurveTo(x + b * 3 + rng.range(-6, 6), y - h * 0.6, x + b * 4 + rng.range(-10, 10), y - h * rng.range(0.7, 1.1));
      g.stroke();
    }
  }
  g.fillStyle = darken(color, 0.4);
}
