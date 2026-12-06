// Entry program for "The Last Light of Tanjung Senja" (Node 22, standard library only, no install).
//
// It hands the game in: game/ and screenshots/ are copied into the output folder, then dossier.json is
// written there with make.fun's own buildDossier. The output folder is /output in the grader and
// $MAKEFUN_OUTPUT_DIR anywhere else, e.g.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Two runs write byte-identical files: nothing here reads the clock, the network or a random number.
//
// To play: `node serve.ts` and open http://localhost:8080 (or open game/index.html directly).

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's limits, so a local run refuses what the grader would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(root, name);
  const to = join(outDir, name);
  rmSync(to, { recursive: true, force: true }); // never leave a stale file from an earlier run
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`dossier written to ${join(outDir, 'dossier.json')} (${dossier.byteLength} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: buildDossier refused this entry: ${err.message}`);
  process.exitCode = 1;
}
