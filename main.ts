// NEBULA WATCH hand-in (Node 22, standard library only). The game itself
// is the plain static files under game/, and the screenshots are the real
// renders in screenshots/. This program packs them for the judge: it copies
// both folders beside this file into the output directory and writes
// dossier.json there, the summary the judge reads, built by the vendored
// make.fun library from the files it just copied.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader, /output is the destination instead.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(destination, { recursive: true });
cpSync(join(repoRoot, 'game'), join(destination, 'game'), { recursive: true });
mkdirSync(join(destination, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(destination, 'screenshots'), { recursive: true });
}

// The caps the sealed scorer enforces: the dossier text is capped at
// 160 KiB, at most 4 screenshots of at most 256 KiB each, and game/ holds
// at most 993 files totalling 48 MiB with no path over 1000 bytes.
writeFileSync(
  join(destination, 'dossier.json'),
  buildDossier(destination, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
