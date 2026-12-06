// The inventory strip along the bottom: always visible, slots hold the carried items, one can be held on the cursor.

import { W, H, STRIP_TOP, FONT_SANS, FONT_SERIF } from './config.js';
import { state } from './state.js';
import { ITEMS, drawItemIcon } from './items.js';
import { linear, glow } from './paint.js';

const SLOTS = 8;
const SLOT = 66;
const GAP = 12;
const X0 = 168;

export const slotRect = (i) => ({ x: X0 + i * (SLOT + GAP), y: STRIP_TOP + 11, w: SLOT, h: SLOT });

/** Which carried item is under (x, y), or -1. Empty slots answer -1. */
export function slotAt(x, y) {
  if (y < STRIP_TOP) return -1;
  for (let i = 0; i < state.items.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function toggleSelect(i) {
  const id = state.items[i];
  if (!id) return;
  state.selected = state.selected === id ? null : id;
}

export function drawInventory(g, t) {
  g.fillStyle = linear(g, 0, STRIP_TOP, 0, H, [[0, 'rgba(26,18,52,0.97)'], [1, 'rgba(12,8,28,0.99)']]);
  g.fillRect(0, STRIP_TOP, W, H - STRIP_TOP);
  g.fillStyle = '#ffb347';
  g.fillRect(0, STRIP_TOP, W, 3);
  g.fillStyle = 'rgba(255,217,138,0.25)';
  g.fillRect(0, STRIP_TOP + 3, W, 2);

  g.font = `700 15px ${FONT_SANS}`;
  g.fillStyle = '#ffd98a';
  g.fillText('SATCHEL', 30, STRIP_TOP + 36);
  g.font = `italic 14px ${FONT_SERIF}`;
  g.fillStyle = '#9a88b8';
  g.fillText(`${state.items.length} of ${SLOTS}`, 30, STRIP_TOP + 58);

  for (let i = 0; i < SLOTS; i++) {
    const r = slotRect(i);
    const id = state.items[i];
    const selected = id && state.selected === id;
    const hovered = state.hover && state.hover.type === 'slot' && state.hover.index === i;
    const kbd = state.focusInventory && state.invCursor === i;
    g.fillStyle = selected ? 'rgba(255,179,71,0.25)' : 'rgba(255,255,255,0.05)';
    g.beginPath();
    g.roundRect(r.x, r.y, r.w, r.h, 10);
    g.fill();
    g.lineWidth = selected || kbd ? 3 : 1.5;
    g.strokeStyle = selected ? '#ffd070' : kbd ? '#9ee8ff' : hovered ? '#ffe6a0' : 'rgba(255,217,138,0.28)';
    g.stroke();
    if (id) {
      if (selected) glow(g, r.x + r.w / 2, r.y + r.h / 2, 58 + Math.sin(t * 5) * 6, '#ffb347', 0.7);
      drawItemIcon(g, id, r.x + 1, r.y + 1 - (hovered ? 2 : 0), SLOT - 2);
    }
  }

  g.textAlign = 'right';
  g.font = `600 17px ${FONT_SERIF}`;
  g.fillStyle = '#f6e8c8';
  const held = state.selected ? ITEMS[state.selected] : null;
  g.fillText(held ? `Holding: ${held.name}` : 'Click the world to walk, a thing to use it.', W - 30, STRIP_TOP + 36);
  g.font = `14px ${FONT_SANS}`;
  g.fillStyle = '#9a88b8';
  g.fillText(held ? `${held.hint} Click where it belongs; right-click puts it away.` : 'Tab: next hotspot   I: satchel   H: labels   Esc: menu', W - 30, STRIP_TOP + 62);
  g.textAlign = 'left';
}
