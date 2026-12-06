// The final tally: puzzles finished, stories found, and a bonus for a calm, quick night.

import { state } from './state.js';

export const PUZZLE_TOTAL = 11; // matches, oil, rag, lantern filled + lit, key, door, lamp oiled + lit, lens, boat home
export const STORY_TOTAL = 16; // notes, sights and conversations worth finding

const RANKS = [
  [2600, 'Keeper of the Cape'],
  [2000, 'Warden of the Fog'],
  [1400, 'Lamplighter'],
  [0, 'Night Watch'],
];

export function formatTime(seconds) {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function computeScore() {
  const puzzles = Math.min(PUZZLE_TOTAL, state.solved.size);
  const stories = Math.min(STORY_TOTAL, state.found.size);
  // A quiet ten minutes costs nothing; every minute past seven drains 90 points.
  const timeBonus = Math.max(0, Math.round(1000 - Math.max(0, state.time - 420) * 1.5));
  const total = puzzles * 100 + stories * 40 + timeBonus;
  const rank = RANKS.find(([min]) => total >= min)[1];
  return { puzzles, stories, timeBonus, total, rank, time: state.time };
}
