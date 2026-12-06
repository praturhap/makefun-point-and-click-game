// All sound is synthesised with WebAudio: waves, footsteps, creaks, chimes, a distant horn and a slow pad.

import { state } from './state.js';

let ctx = null;
let master = null;
let noiseBuf = null;
let musicTimer = 0;
let gullTimer = 0;

const SCALE = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33]; // D minor pentatonic-ish, calm

export function initAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;
  ctx = new Ctor();
  master = ctx.createGain();
  master.gain.value = state.muted ? 0 : 0.7;
  master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  startWaves();
  startPad();
  startGulls();
}

export function setMuted(m) {
  state.muted = m;
  if (master) master.gain.value = m ? 0 : 0.7;
}

export const toggleMute = () => setMuted(!state.muted);

function startWaves() {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 520;
  const gain = ctx.createGain();
  gain.gain.value = 0.07;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.05;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(lp).connect(gain).connect(master);
  src.start();
  lfo.start();
}

/** A far-off gull now and then, so the cape is never silent between clicks. */
function startGulls() {
  const cry = () => {
    if (!ctx) return;
    sfx.gull();
    gullTimer = setTimeout(cry, 14000 + Math.random() * 16000);
  };
  gullTimer = setTimeout(cry, 7000);
}

function startPad() {
  const note = () => {
    if (!ctx) return;
    const f = SCALE[Math.floor(Math.random() * SCALE.length)];
    tone(f / 2, 5.5, 'sine', 0.035, 0, null, 1.6);
    tone(f, 4.5, 'sine', 0.018, 0.2, null, 1.4);
    musicTimer = setTimeout(note, 2600 + Math.random() * 2600);
  };
  note();
}

/** One enveloped oscillator. slideTo glides the pitch; attack is in seconds. */
function tone(freq, dur, type = 'sine', vol = 0.2, delay = 0, slideTo = null, attack = 0.01) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, freq, q, vol, type = 'bandpass', delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t0, Math.random());
  src.stop(t0 + dur + 0.05);
}

export const sfx = {
  click: () => tone(660, 0.07, 'triangle', 0.12, 0, 440),
  select: () => { tone(520, 0.09, 'triangle', 0.14); tone(780, 0.12, 'triangle', 0.1, 0.06); },
  step: () => noise(0.09, 260 + Math.random() * 120, 1.2, 0.18),
  talk: () => tone(180 + Math.random() * 90, 0.05, 'square', 0.025),
  pickup: () => { tone(520, 0.12, 'sine', 0.18); tone(780, 0.16, 'sine', 0.16, 0.08); tone(1040, 0.2, 'sine', 0.12, 0.16); },
  door: () => { tone(120, 0.9, 'sawtooth', 0.07, 0, 70); noise(0.8, 700, 6, 0.05, 'bandpass', 0.05); },
  match: () => { noise(0.25, 3200, 0.8, 0.22, 'highpass'); noise(0.4, 900, 1, 0.12, 'bandpass', 0.22); },
  pour: () => { noise(0.8, 1200, 3, 0.12, 'bandpass'); tone(300, 0.6, 'sine', 0.05, 0, 520); },
  wipe: () => { noise(0.16, 2400, 1, 0.12, 'bandpass'); noise(0.16, 2800, 1, 0.12, 'bandpass', 0.2); noise(0.16, 2400, 1, 0.12, 'bandpass', 0.4); },
  nope: () => { tone(220, 0.12, 'square', 0.06, 0, 160); },
  chime: () => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 1.6, 'sine', 0.14, i * 0.16)),
  whump: () => { tone(70, 0.5, 'sine', 0.3, 0, 40); noise(0.5, 500, 0.7, 0.15, 'lowpass'); },
  bell: () => { tone(392, 2.4, 'sine', 0.18); tone(784, 1.8, 'sine', 0.08); tone(1180, 1.2, 'sine', 0.04); },
  horn: () => { tone(98, 1.8, 'sawtooth', 0.07, 0, 92, 0.25); tone(147, 1.8, 'triangle', 0.05, 0, 138, 0.25); },
  gull: () => { tone(1500, 0.18, 'sine', 0.05, 0, 1900); tone(1700, 0.2, 'sine', 0.05, 0.22, 1300); },
  end: () => [392, 523.25, 659.25, 784, 1046.5].forEach((f, i) => tone(f, 2.4, 'sine', 0.12, i * 0.22)),
};

export function stopAudio() {
  clearTimeout(musicTimer);
  clearTimeout(gullTimer);
}
