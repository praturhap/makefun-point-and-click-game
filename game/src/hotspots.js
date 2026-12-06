// Hotspot lookup: which are visible, what the pointer is over, what verb and colour each one has.

import { currentScene } from './scenes.js';

export function visibleHotspots() {
  return currentScene().hotspots.filter((h) => !h.visible || h.visible());
}

export const kindOf = (h) => (typeof h.kind === 'function' ? h.kind() : h.kind);

export const rectsOf = (h) => [h.rect, ...(h.extra || [])];

export function centerOf(h) {
  if (h.glint) return h.glint;
  const [x, y, w, hh] = h.rect;
  return { x: x + w / 2, y: y + hh / 2 };
}

/** Topmost hotspot under (x, y); later entries in a scene's list win. */
export function hotspotAt(x, y) {
  const list = visibleHotspots();
  for (let i = list.length - 1; i >= 0; i--) {
    for (const [rx, ry, rw, rh] of rectsOf(list[i])) {
      if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return list[i];
    }
  }
  return null;
}

/** Visible hotspots from left to right: the order Tab and the arrow keys walk through. */
export const hotspotsByX = () => visibleHotspots().slice().sort((a, b) => centerOf(a).x - centerOf(b).x);

export const KIND_COLOR = { look: '#9ee8ff', use: '#ffd070', talk: '#ff9ab8', exit: '#8affc8' };

export const KIND_VERB = { look: 'Examine', use: 'Use', talk: 'Talk to', exit: 'Go to' };
