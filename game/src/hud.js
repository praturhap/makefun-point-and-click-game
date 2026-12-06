// On-canvas hints over the scene: glinting hotspot markers, name labels, the hover tooltip and the scene title.

import { FONT_SANS, FONT_SERIF } from './config.js';
import { state } from './state.js';
import { currentScene } from './scenes.js';
import { visibleHotspots, kindOf, centerOf, rectsOf, KIND_COLOR, KIND_VERB } from './hotspots.js';
import { ITEMS } from './items.js';
import { glow, alpha } from './paint.js';

function pill(g, text, wantX, wantY, color) {
  g.font = `700 16px ${FONT_SANS}`;
  const w = g.measureText(text).width + 24;
  const cx = Math.min(1280 - w / 2 - 8, Math.max(w / 2 + 8, wantX));
  const cy = Math.max(66, wantY);
  g.fillStyle = 'rgba(21,15,42,0.88)';
  g.beginPath();
  g.roundRect(cx - w / 2, cy - 15, w, 30, 15);
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = color;
  g.stroke();
  g.fillStyle = '#fff3d6';
  g.textAlign = 'center';
  g.fillText(text, cx, cy + 6);
  g.textAlign = 'left';
}

function marker(g, h, t, strong) {
  const c = centerOf(h);
  const col = KIND_COLOR[kindOf(h)];
  const pulse = 0.5 + 0.5 * Math.sin(t * 3 + c.x * 0.01);
  glow(g, c.x, c.y, 26 + pulse * 8, col, 0.45 + (strong ? 0.25 : 0));
  g.save();
  g.strokeStyle = alpha(col, 0.55 + pulse * 0.4);
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(c.x, c.y, 9 + pulse * 3, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = col;
  g.beginPath();
  g.arc(c.x, c.y, 3.4, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export function tooltipText(h) {
  const base = h.label;
  if (state.selected) return `Use ${ITEMS[state.selected].name} on ${base}`;
  return `${KIND_VERB[kindOf(h)]} ${base}`;
}

export function drawHud(g, t, dialogueUp) {
  const spots = visibleHotspots();
  const focused = state.focus >= 0 ? spots[state.focus] : null;
  for (const h of spots) {
    const hovered = state.hover && state.hover.type === 'hotspot' && state.hover.hotspot === h;
    if (!dialogueUp || state.shot) marker(g, h, t, hovered || h === focused);
    if (state.showLabels && !hovered) {
      const [rx, ry, rw] = h.rect;
      pill(g, h.label, Math.min(1180, Math.max(100, rx + rw / 2)), ry - 14, KIND_COLOR[kindOf(h)]);
    }
  }
  const hot = state.hover && state.hover.type === 'hotspot' ? state.hover.hotspot : focused;
  if (hot && (!dialogueUp || state.shot)) {
    const rects = rectsOf(hot)[0];
    pill(g, tooltipText(hot), Math.min(1100, Math.max(190, rects[0] + rects[2] / 2)), Math.max(30, rects[1] - 16), KIND_COLOR[kindOf(hot)]);
  } else if (state.hover && state.hover.type === 'slot' && !dialogueUp) {
    const id = state.items[state.hover.index];
    if (id) pill(g, `${ITEMS[id].name}: ${ITEMS[id].blurb}`, Math.min(1000, 168 + state.hover.index * 78 + 120), 614, '#ffd070');
  }
  g.font = `italic 600 20px ${FONT_SERIF}`;
  g.fillStyle = 'rgba(255,243,214,0.8)';
  g.shadowColor = 'rgba(10,5,30,0.9)';
  g.shadowBlur = 6;
  g.fillText(currentScene().name, 26, 36);
  g.shadowBlur = 0;
}
