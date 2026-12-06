// The painted mouse cursor: an eye to examine, a hand to take or use, a bubble to talk, an arrow to leave.

import { drawItemIcon } from './items.js';

const INK = '#1a0f2a';
const BONE = '#fff3d0';

function arrow(g) {
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, 20);
  g.lineTo(5, 15);
  g.lineTo(9, 24);
  g.lineTo(13, 22);
  g.lineTo(9, 13.5);
  g.lineTo(16, 13);
  g.closePath();
  g.fillStyle = BONE;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.stroke();
}

function eye(g) {
  g.translate(0, 8);
  g.beginPath();
  g.moveTo(-14, 0);
  g.quadraticCurveTo(0, -14, 14, 0);
  g.quadraticCurveTo(0, 14, -14, 0);
  g.fillStyle = BONE;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2.4;
  g.stroke();
  g.fillStyle = '#2a8c8c';
  g.beginPath();
  g.arc(0, 0, 5.5, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = INK;
  g.beginPath();
  g.arc(0, 0, 2.4, 0, Math.PI * 2);
  g.fill();
}

function hand(g) {
  g.translate(-2, 0);
  g.fillStyle = BONE;
  g.strokeStyle = INK;
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(2, 22);
  g.lineTo(-4, 12);
  g.quadraticCurveTo(-8, 8, -3, 8);
  g.lineTo(1, 13);
  g.lineTo(1, -2);
  g.quadraticCurveTo(1, -6, 4.5, -2);
  g.lineTo(5, 8);
  g.lineTo(6, 3);
  g.quadraticCurveTo(7, 0, 10, 3);
  g.lineTo(10, 9);
  g.lineTo(12, 5);
  g.quadraticCurveTo(14, 3, 16, 6);
  g.lineTo(16, 15);
  g.quadraticCurveTo(15, 24, 8, 25);
  g.closePath();
  g.fill();
  g.stroke();
}

function bubble(g) {
  g.translate(0, 2);
  g.beginPath();
  g.moveTo(-14, 0);
  g.quadraticCurveTo(-14, -9, 0, -9);
  g.quadraticCurveTo(14, -9, 14, 3);
  g.quadraticCurveTo(14, 14, 0, 14);
  g.lineTo(-6, 14);
  g.lineTo(-12, 22);
  g.lineTo(-10, 13);
  g.quadraticCurveTo(-14, 10, -14, 0);
  g.closePath();
  g.fillStyle = BONE;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2.2;
  g.stroke();
  g.fillStyle = INK;
  for (const dx of [-6, 0, 6]) {
    g.beginPath();
    g.arc(dx, 2.5, 1.7, 0, Math.PI * 2);
    g.fill();
  }
}

function door(g) {
  g.translate(0, 4);
  g.beginPath();
  g.moveTo(-14, 0);
  g.lineTo(2, 0);
  g.lineTo(2, -7);
  g.lineTo(16, 5);
  g.lineTo(2, 17);
  g.lineTo(2, 10);
  g.lineTo(-14, 10);
  g.closePath();
  g.fillStyle = BONE;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2.2;
  g.stroke();
}

const KINDS = { arrow, eye, hand, speech: bubble, exit: door };

/** Draw the cursor of a given kind at (x, y); holdItem adds the carried item beside it. */
export function drawCursor(g, x, y, kind, holdItem, t) {
  g.save();
  g.translate(x, y);
  if (holdItem) {
    g.save();
    g.globalAlpha = 0.95;
    g.fillStyle = 'rgba(21,15,42,0.75)';
    g.beginPath();
    g.arc(18, 18, 25, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#ffb347';
    g.lineWidth = 2;
    g.stroke();
    drawItemIcon(g, holdItem, -6, -6, 48);
    g.restore();
    g.translate(0, 0);
    g.beginPath();
    g.arc(0, 0, 4 + Math.sin(t * 6) * 0.8, 0, Math.PI * 2);
    g.fillStyle = '#ffb347';
    g.fill();
  } else {
    (KINDS[kind] || arrow)(g);
  }
  g.restore();
}

