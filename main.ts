// FOLDWARD hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ — index.html plus ES modules,
// no build step, no network. This program's only job is to hand it in: copy
// game/ and screenshots/ next to the output directory and write dossier.json
// with the kit's vendored buildDossier, under the same caps the scorer uses
// (160 KiB of source text, at most 4 screenshots of 256 KiB, game/ within
// 993 entries / 48 MiB). The grader runs it twice in a sandbox with /output
// writable; locally, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Play locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ beside main.ts`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

try {
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  const shots = readdirSync(join(outputDir, 'screenshots')).filter((n) => !n.startsWith('.'));
  console.log(`FOLDWARD dossier written to ${join(outputDir, 'dossier.json')} (${dossier.length} bytes, ${shots.length} screenshots: ${shots.sort().join(', ')})`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    console.error('Check screenshot count/size (3-4 images, each <= 256 KiB) and game/ size caps.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
