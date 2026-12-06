// Nara, the keeper: a yellow sou'wester and long oilskin coat that read as a silhouette at any size.

const COAT = '#f0a823';
const COAT_DARK = '#c9791a';
const SKIN = '#c98a5e';
const TROUSERS = '#2b2347';
const BOOT = '#3a2418';

function limb(g, x0, y0, x1, y1, w, color) {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
}

/**
 * Draw Nara with her feet at (x, y). s = scale, face = 1 (right) or -1 (left),
 * phase = walk cycle angle, moving = in motion, talking = mouth moves, t = clock seconds.
 */
export function drawNara(g, x, y, s, face, phase, moving, talking, t) {
  g.save();
  g.translate(x, y);
  g.scale(s * face, s);

  g.fillStyle = 'rgba(10,5,30,0.38)';
  g.beginPath();
  g.ellipse(0, 1, 36, 8, 0, 0, Math.PI * 2);
  g.fill();

  const swing = moving ? Math.sin(phase) : 0;
  const lift = moving ? Math.cos(phase) : 0;
  const bob = moving ? -Math.abs(lift) * 4 : Math.sin(t * 2) * 0.9;

  // legs and boots
  for (const side of [-1, 1]) {
    const fx = swing * 20 * side;
    const fy = -Math.max(0, lift * side) * 9;
    limb(g, side * 6, -58 + bob, fx, -8 + fy, 13, TROUSERS);
    g.fillStyle = BOOT;
    g.beginPath();
    g.ellipse(fx + 5, -5 + fy, 14, 7, 0, 0, Math.PI * 2);
    g.fill();
  }

  g.translate(0, bob);

  // far arm
  limb(g, -14, -112, -14 - swing * 16, -72, 11, COAT_DARK);

  // hood bunched behind the neck
  g.fillStyle = COAT_DARK;
  g.beginPath();
  g.ellipse(-16, -122, 13, 11, 0.4, 0, Math.PI * 2);
  g.fill();

  // coat
  const coat = g.createLinearGradient(-30, 0, 30, 0);
  coat.addColorStop(0, COAT_DARK);
  coat.addColorStop(0.55, COAT);
  coat.addColorStop(1, '#ffd05a');
  g.fillStyle = coat;
  g.beginPath();
  g.moveTo(-18, -118);
  g.quadraticCurveTo(0, -126, 20, -118);
  g.lineTo(32, -46);
  g.quadraticCurveTo(0, -38, -32, -46);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(28,14,40,0.65)';
  g.lineWidth = 2;
  g.stroke();
  // belt, buttons, fold
  g.fillStyle = '#5a3418';
  g.fillRect(-23, -82, 46, 6);
  g.fillStyle = '#5a3418';
  for (const by of [-104, -94]) {
    g.beginPath();
    g.arc(10, by, 2.2, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = COAT_DARK;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-6, -76);
  g.quadraticCurveTo(-8, -60, -6, -44);
  g.stroke();

  // near arm
  limb(g, 15, -112, 15 + swing * 16, -72, 12, COAT);
  g.fillStyle = SKIN;
  g.beginPath();
  g.arc(15 + swing * 16, -68, 5.5, 0, Math.PI * 2);
  g.fill();

  // braid
  g.fillStyle = '#2b1b2e';
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.ellipse(-13 - i * 1.5 - swing * 2, -128 + i * 7, 4.5 - i * 0.4, 4.4, 0, 0, Math.PI * 2);
    g.fill();
  }

  // head
  g.fillStyle = SKIN;
  g.beginPath();
  g.arc(4, -137, 15, 0, Math.PI * 2);
  g.fill();
  // a blink every few seconds keeps her alive while the player thinks
  const blinking = t % 4.3 > 4.18;
  g.fillStyle = '#1b1020';
  if (blinking) g.fillRect(8.5, -139.6, 5, 1.6);
  else {
    g.beginPath();
    g.arc(11, -139, 2, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = '#7a3f2a';
  g.lineWidth = 1.6;
  g.beginPath();
  if (talking) g.ellipse(11, -130, 3, 1.5 + Math.abs(Math.sin(t * 14)) * 2, 0, 0, Math.PI * 2);
  else {
    g.moveTo(8, -130);
    g.lineTo(13, -130.5);
  }
  g.stroke();

  // sou'wester hat
  g.fillStyle = COAT_DARK;
  g.beginPath();
  g.ellipse(2, -148, 28, 7, -0.05, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = COAT;
  g.beginPath();
  g.moveTo(-14, -148);
  g.quadraticCurveTo(-12, -172, 4, -172);
  g.quadraticCurveTo(20, -172, 19, -148);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(28,14,40,0.6)';
  g.lineWidth = 1.6;
  g.stroke();
  g.fillStyle = '#26204a';
  g.fillRect(-13, -154, 31, 5);

  g.restore();
}
