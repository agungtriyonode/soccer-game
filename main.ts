// LAST PASS: THE BREAKTHROUGH — a make.fun best-soccer-game entry.
// Node 22, standard library only. Copies game/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json with the vendored
// make.fun library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail fast with a plain message instead of a stack trace when the entry
// is incomplete: no index.html, or no screenshots at all (a dossier with
// no images is a refused entry, so say so here rather than at the grader).
const entry = join(here, 'game', 'index.html');
if (!existsSync(entry)) {
  console.error(`main.ts: ${entry} missing — nothing to copy`);
  process.exitCode = 1;
  process.exit(1);
}
const shotDir = join(here, 'screenshots');
let shotCount = 0;
if (existsSync(shotDir)) {
  shotCount = readdirSync(shotDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).length;
}
if (shotCount === 0) {
  console.error('main.ts: screenshots/ has no PNG/JPEG — an entry needs 1-4 shots');
  process.exitCode = 1;
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the rest
// refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// One summary line on stdout (never into /output, so runs stay byte-identical).
if (process.exitCode !== 1) {
  console.log(`main.ts: wrote ${out} — ${shotCount} screenshot(s), dossier.json ${statSync(join(out, 'dossier.json')).size} bytes`);
}
