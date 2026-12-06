// Pak Darma, the old fisherman: a straw hat, a white beard and a pipe. Sits on his crate, stands when the boat is home.

import { glow } from './paint.js';

const SKIN = '#a8693f';
const SHIRT = '#5b7396';
const SARONG = '#7a2f46';
const STRAW = '#dcb768';

function hat(g, cx, cy, spread, height) {
  g.fillStyle = STRAW;
  g.beginPath();
  g.moveTo(cx - spread, cy);
  g.lineTo(cx, cy - height);
  g.lineTo(cx + spread, cy);
  g.quadraticCurveTo(cx, cy + 9, cx - spread, cy);
  g.fill();
  g.strokeStyle = '#a07a38';
  g.lineWidth = 1.4;
  for (let i = -3; i <= 3; i++) {
    g.beginPath();
    g.moveTo(cx, cy - height);
    g.lineTo(cx + i * (spread / 3.2), cy + 2);
    g.stroke();
  }
  g.strokeStyle = 'rgba(30,14,40,0.6)';
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(cx - spread, cy);
  g.lineTo(cx, cy - height);
  g.lineTo(cx + spread, cy);
  g.stroke();
}

/**
 * Feet at (x, y). face = 1 looks right, -1 looks left. pose = 'sit' or 'stand'. talking moves the jaw.
 * Seated, he is about 120 units tall; standing about 150.
 */
export function drawDarma(g, x, y, s, face, pose, talking, t) {
  g.save();
  g.translate(x, y);
  g.scale(s * face, s);
  g.fillStyle = 'rgba(10,5,30,0.35)';
  g.beginPath();
  g.ellipse(4, 1, 40, 8, 0, 0, Math.PI * 2);
  g.fill();
  const breathe = Math.sin(t * 1.6) * 1.2;
  const jaw = talking ? Math.abs(Math.sin(t * 13)) * 3 : 0;

  if (pose === 'sit') {
    // lap and legs (sarong)
    g.fillStyle = SARONG;
    g.beginPath();
    g.moveTo(-22, -44);
    g.lineTo(36, -46);
    g.lineTo(40, -2);
    g.lineTo(26, -2);
    g.lineTo(24, -26);
    g.lineTo(-22, -26);
    g.closePath();
    g.fill();
    g.fillStyle = '#2d2a3a';
    g.fillRect(26, -6, 22, 7);
    // hunched torso
    g.fillStyle = SHIRT;
    g.beginPath();
    g.moveTo(-24, -44);
    g.quadraticCurveTo(-30, -92 + breathe, 2, -100 + breathe);
    g.quadraticCurveTo(20, -98 + breathe, 22, -70);
    g.lineTo(24, -44);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(30,14,40,0.6)';
    g.lineWidth = 1.8;
    g.stroke();
    g.fillStyle = '#e0a04a'; // waistcoat patch
    g.fillRect(-12, -78, 14, 16);
    // arm and hand with the pipe
    g.strokeStyle = SHIRT;
    g.lineWidth = 11;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(8, -88 + breathe);
    g.lineTo(26, -66);
    g.lineTo(30, -92 + breathe);
    g.stroke();
    g.fillStyle = SKIN;
    g.beginPath();
    g.arc(30, -95 + breathe, 5.5, 0, Math.PI * 2);
    g.fill();
    // head
    const hy = -113 + breathe;
    g.fillStyle = SKIN;
    g.beginPath();
    g.arc(14, hy, 15, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f2efe6'; // beard
    g.beginPath();
    g.moveTo(5, hy + 4);
    g.quadraticCurveTo(14, hy + 26 + jaw, 27, hy + 6);
    g.quadraticCurveTo(16, hy + 10 + jaw, 5, hy + 4);
    g.fill();
    g.fillStyle = '#1b1020';
    g.beginPath();
    g.arc(21, hy - 2, 1.8, 0, Math.PI * 2);
    g.fill();
    // pipe
    g.strokeStyle = '#4a2e1a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(26, hy + 6);
    g.lineTo(38, hy + 10);
    g.stroke();
    glow(g, 39, hy + 8, 12, '#ff9a4a', 0.6 + 0.3 * Math.sin(t * 2.2));
    // pipe smoke curling up past the hat brim
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.35 + i / 4) % 1;
      g.fillStyle = `rgba(230,225,240,${0.3 * (1 - k)})`;
      g.beginPath();
      g.arc(40 + Math.sin(t * 2 + i * 2) * 4 + k * 8, hy + 4 - k * 40, 3 + k * 6, 0, Math.PI * 2);
      g.fill();
    }
    hat(g, 12, hy - 10, 38, 30);
  } else {
    // standing, one arm up in a wave
    const wave = Math.sin(t * 5) * 0.25;
    g.fillStyle = SARONG;
    g.beginPath();
    g.moveTo(-18, -62);
    g.lineTo(20, -62);
    g.lineTo(24, -4);
    g.lineTo(-22, -4);
    g.closePath();
    g.fill();
    g.fillStyle = SHIRT;
    g.beginPath();
    g.moveTo(-18, -62);
    g.quadraticCurveTo(-20, -112 + breathe, 0, -116 + breathe);
    g.quadraticCurveTo(20, -112 + breathe, 20, -62);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(30,14,40,0.6)';
    g.lineWidth = 1.8;
    g.stroke();
    g.strokeStyle = SHIRT;
    g.lineWidth = 11;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(14, -108);
    g.lineTo(34 + wave * 10, -140);
    g.stroke();
    g.fillStyle = SKIN;
    g.beginPath();
    g.arc(35 + wave * 10, -146, 6, 0, Math.PI * 2);
    g.fill();
    const hy = -132 + breathe;
    g.fillStyle = SKIN;
    g.beginPath();
    g.arc(2, hy, 15, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f2efe6';
    g.beginPath();
    g.moveTo(-8, hy + 4);
    g.quadraticCurveTo(2, hy + 26 + jaw, 15, hy + 6);
    g.quadraticCurveTo(4, hy + 10 + jaw, -8, hy + 4);
    g.fill();
    g.fillStyle = '#1b1020';
    g.beginPath();
    g.arc(9, hy - 2, 1.8, 0, Math.PI * 2);
    g.fill();
    hat(g, 0, hy - 10, 38, 30);
  }
  g.restore();
}
