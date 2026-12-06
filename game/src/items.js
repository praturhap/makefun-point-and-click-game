// The four things Nara can carry: how each is named and painted as an inventory icon.

import { tracePoly } from './paint.js';

export const ITEMS = {
  oil: { name: 'Oil Can', blurb: 'Half a can of lamp oil.', hint: 'Feeds a thirsty wick.' },
  matches: { name: 'Matchbox', blurb: 'Three dry matches.', hint: 'Fire, once there is oil.' },
  rag: { name: 'Salt Rag', blurb: 'Soft enough for glass.', hint: 'Wipes salt from glass.' },
  key: { name: 'Brass Key', blurb: "Wirya's spare key.", hint: 'Opens what the Authority locked.' },
};

/** Paint an item icon inside a 64x64 cell whose top-left is (x, y). */
export function drawItemIcon(g, id, x, y, size = 64) {
  g.save();
  g.translate(x + size / 2, y + size / 2);
  g.scale(size / 64, size / 64);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  if (id === 'oil') {
    g.fillStyle = '#b83b2e';
    g.fillRect(-15, -8, 30, 28);
    g.fillStyle = '#d65a44';
    g.fillRect(-15, -8, 8, 28);
    g.fillStyle = '#7a1f1a';
    g.fillRect(-15, 14, 30, 6);
    g.strokeStyle = '#e8c06a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-9, -8);
    g.quadraticCurveTo(0, -26, 9, -8);
    g.stroke();
    g.fillStyle = '#c9a050';
    tracePoly(g, [[13, -2], [26, -16], [29, -13], [16, 2]]);
    g.fill();
    g.fillStyle = '#ffd98a';
    g.beginPath();
    g.arc(0, 5, 4, 0, Math.PI * 2);
    g.fill();
  } else if (id === 'matches') {
    g.fillStyle = '#e8d9b0';
    g.fillRect(-20, -4, 40, 24);
    g.fillStyle = '#9a2f3a';
    g.fillRect(-20, -4, 40, 9);
    g.strokeStyle = '#6a3a22';
    g.lineWidth = 2;
    g.strokeRect(-20, -4, 40, 24);
    g.strokeStyle = '#d8b878';
    g.lineWidth = 3;
    for (const dx of [-9, 0, 9]) {
      g.beginPath();
      g.moveTo(dx, -6);
      g.lineTo(dx + 3, -22);
      g.stroke();
      g.fillStyle = '#ff5a3a';
      g.beginPath();
      g.arc(dx + 3, -23, 3.4, 0, Math.PI * 2);
      g.fill();
    }
  } else if (id === 'rag') {
    g.fillStyle = '#6f93b8';
    tracePoly(g, [[-22, -14], [10, -20], [24, -4], [18, 18], [-14, 22], [-24, 6]]);
    g.fill();
    g.strokeStyle = '#d6e4f2';
    g.lineWidth = 2;
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.7)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-12, -8);
    g.lineTo(8, -12);
    g.moveTo(-14, 4);
    g.lineTo(12, 6);
    g.stroke();
  } else if (id === 'key') {
    g.strokeStyle = '#e0aa44';
    g.lineWidth = 7;
    g.beginPath();
    g.arc(-12, -8, 11, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(-4, 0);
    g.lineTo(20, 24);
    g.moveTo(12, 16);
    g.lineTo(20, 8);
    g.moveTo(18, 22);
    g.lineTo(26, 14);
    g.stroke();
    g.strokeStyle = '#fff0b0';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(-12, -8, 11, 3.6, 5.4);
    g.stroke();
  }
  g.restore();
}
