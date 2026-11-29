// main.ts — entrypoint: copies game/ and screenshots/ into the output
// directory and writes dossier.json via the kit's buildDossier.
// Node 22, standard library only. Never deletes /output: it only creates
// it. MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR override the defaults;
// the default input directory is this file's own folder (never ".").
// Output is deterministic: the same input tree always yields the same
// dossier.json bytes, so the grader's two runs match byte for byte.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const inputDir = process.env.MAKEFUN_INPUT_DIR
  ? resolve(process.env.MAKEFUN_INPUT_DIR)
  : here;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(inputDir, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(inputDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
