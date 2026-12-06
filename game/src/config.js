// Shared numbers: canvas size, layout bands, palette, fonts. Nothing here has behaviour.

export const W = 1280;
export const H = 720;

/** Top edge of the inventory strip; scenes keep their walkable ground above this. */
export const STRIP_TOP = 634;

/** The dialogue box sits just above the inventory strip. */
export const DIALOGUE_BOX = { x: 110, y: 544, w: 1060, h: 84 };

export const WALK_SPEED = 330;

export const PAL = {
  ink: '#150f2a',
  night: '#1b1740',
  plum: '#4a2a6e',
  rose: '#c4476b',
  coral: '#ff7a52',
  amber: '#ffb347',
  gold: '#ffd98a',
  cream: '#f6e8c8',
  teal: '#2a8c8c',
  deepTeal: '#16515c',
  sea: '#1d3668',
  seaDeep: '#0d1a3c',
  grass: '#2f5a46',
  rock: '#4a3a5a',
  wood: '#7a4b2e',
  brass: '#d9a441',
};

export const FONT_SERIF = 'Georgia, "Times New Roman", serif';
export const FONT_SANS = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
