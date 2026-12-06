// The dialogue box: typewriter lines with a speaker tag, and numbered choices for conversations.

import { DIALOGUE_BOX, FONT_SERIF, FONT_SANS } from './config.js';
import { state } from './state.js';
import { sfx } from './audio.js';
import { alpha } from './paint.js';

const SPEAKER_COLOR = { Nara: '#ffb347', 'Pak Darma': '#6fd8d0', Bima: '#ff9ab8', Gull: '#d8d4e8' };

const D = {
  active: false,
  queue: [],
  speaker: '',
  text: '',
  shown: 0,
  onDone: null,
  choices: null,
  hoverChoice: -1,
};

export const dialogueActive = () => D.active;

/** Drop any line, queue or choice in flight (a restart must not inherit them). */
export function resetDialogue() {
  D.active = false;
  D.queue = [];
  D.onDone = null;
  D.choices = null;
  D.text = '';
  D.shown = 0;
}
export const choosing = () => Boolean(D.choices);
export const choiceCount = () => (D.choices ? D.choices.length : 0);

const norm = (line) => (Array.isArray(line) ? { who: line[0], text: line[1] } : { who: 'Nara', text: line });

/** Start a run of lines. `lines` is a string or a list of strings / [speaker, text] pairs. */
export function say(lines, onDone = null) {
  D.queue = (Array.isArray(lines) ? lines : [lines]).map(norm);
  D.onDone = onDone;
  D.choices = null;
  D.active = true;
  state.pending = null;
  nextLine();
}

/** Show numbered choices; each option is { text, run }. */
export function ask(options) {
  D.choices = options;
  D.active = true;
  D.hoverChoice = -1;
  state.talking = null;
}

function nextLine() {
  const line = D.queue.shift();
  if (!line) {
    D.active = false;
    state.talking = null;
    const done = D.onDone;
    D.onDone = null;
    if (done) done();
    return;
  }
  D.speaker = line.who;
  D.text = line.text;
  D.shown = 0;
  state.talking = line.who;
}

/** Click / Enter: finish the typing, or move to the next line. */
export function advanceDialogue() {
  if (!D.active || D.choices) return;
  if (D.shown < D.text.length) D.shown = D.text.length;
  else nextLine();
}

export function pickChoice(i) {
  if (!D.choices || !D.choices[i]) return;
  const chosen = D.choices[i];
  D.choices = null;
  D.active = false;
  sfx.click();
  chosen.run();
}

export function choiceAt(x, y) {
  if (!D.choices) return -1;
  const top = choiceTop();
  for (let i = 0; i < D.choices.length; i++) {
    const cy = top + 44 + i * 34;
    if (x >= DIALOGUE_BOX.x && x <= DIALOGUE_BOX.x + DIALOGUE_BOX.w && y >= cy - 22 && y <= cy + 10) return i;
  }
  return -1;
}

export function hoverChoice(i) {
  D.hoverChoice = i;
}

export function updateDialogue(dt) {
  if (!D.active || D.choices) return;
  const before = Math.floor(D.shown / 3);
  D.shown = Math.min(D.text.length, D.shown + dt * 64);
  if (Math.floor(D.shown / 3) !== before && D.shown < D.text.length) sfx.talk();
}

/** Put a finished line in the box at once (used for screenshots). */
export function showLineNow(speaker, text) {
  D.queue = [];
  D.speaker = speaker;
  D.text = text;
  D.shown = text.length;
  D.choices = null;
  D.active = true;
  state.talking = null;
}

const choiceTop = () => DIALOGUE_BOX.y + DIALOGUE_BOX.h - (D.choices ? D.choices.length * 34 + 54 : 0);

function wrap(g, text, maxW) {
  const words = text.split(' ');
  const rows = [];
  let row = '';
  for (const w of words) {
    const test = row ? `${row} ${w}` : w;
    if (g.measureText(test).width > maxW && row) {
      rows.push(row);
      row = w;
    } else row = test;
  }
  if (row) rows.push(row);
  return rows;
}

function panel(g, x, y, w, h) {
  g.save();
  g.fillStyle = 'rgba(21,15,42,0.9)';
  g.beginPath();
  g.roundRect(x, y, w, h, 14);
  g.fill();
  g.strokeStyle = '#ffb347';
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = 'rgba(255,217,138,0.25)';
  g.beginPath();
  g.roundRect(x + 5, y + 5, w - 10, h - 10, 10);
  g.stroke();
  g.restore();
}

export function drawDialogue(g, t) {
  if (!D.active) return;
  const { x, y, w, h } = DIALOGUE_BOX;
  if (D.choices) {
    const top = choiceTop();
    panel(g, x, top, w, y + h - top);
    g.font = `italic 600 20px ${FONT_SERIF}`;
    g.fillStyle = '#6fd8d0';
    g.fillText('Pak Darma listens...', x + 24, top + 28);
    g.font = `600 22px ${FONT_SERIF}`;
    D.choices.forEach((c, i) => {
      const cy = top + 58 + i * 34;
      if (i === D.hoverChoice) {
        g.fillStyle = 'rgba(255,179,71,0.22)';
        g.fillRect(x + 12, cy - 24, w - 24, 32);
      }
      g.fillStyle = i === D.hoverChoice ? '#ffe6a0' : '#f6e8c8';
      g.fillText(`${i + 1}.  ${c.text}`, x + 28, cy);
    });
    return;
  }
  panel(g, x, y, w, h);
  const color = SPEAKER_COLOR[D.speaker] || '#ffb347';
  g.font = `700 18px ${FONT_SANS}`;
  const tag = D.speaker.toUpperCase();
  const tw = g.measureText(tag).width + 28;
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x + 22, y - 16, tw, 30, 8);
  g.fill();
  g.fillStyle = '#150f2a';
  g.fillText(tag, x + 36, y + 6);
  g.font = `600 25px ${FONT_SERIF}`;
  g.fillStyle = '#fff3d6';
  const rows = wrap(g, D.text.slice(0, Math.floor(D.shown)), w - 80);
  const full = wrap(g, D.text, w - 80);
  const lineH = 31;
  const startY = y + h / 2 + 8 - ((full.length - 1) * lineH) / 2;
  rows.forEach((r, i) => g.fillText(r, x + 40, startY + i * lineH));
  if (D.shown >= D.text.length) {
    g.fillStyle = alpha('#ffb347', 0.6 + 0.4 * Math.sin(t * 5));
    g.beginPath();
    g.moveTo(x + w - 44, y + h - 30);
    g.lineTo(x + w - 28, y + h - 30);
    g.lineTo(x + w - 36, y + h - 18);
    g.closePath();
    g.fill();
  }
}
