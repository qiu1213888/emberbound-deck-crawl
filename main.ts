// Emberbound: The Verdigris Court — hand-in program (Node 22+, standard library only).
//
// The game itself is the static site under game/ (open game/index.html in a
// desktop browser, or run `node serve.ts`). This program copies game/ and
// screenshots/ next to itself into the output directory (/output in the
// grader, $MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json there with
// the vendored make.fun library, so the dossier is exactly what the gate
// rebuilds from the same files.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the scorer's: the dossier text budget, at most 4 screenshots of
// at most 256 KiB each, and the game tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Preflight: fail loudly here, where the maker can read it, rather than in the
// grader — the game must have an entry page and 3–4 screenshots within caps.
const problems: string[] = [];
if (!existsSync(join(here, 'game', 'index.html'))) problems.push('game/index.html is missing');
const shots = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((f) => /\.(png|jpe?g)$/i.test(f))
  : [];
if (shots.length < 3 || shots.length > caps.screenshots.max) {
  problems.push(`screenshots/ holds ${shots.length} images, want 3–${caps.screenshots.max}`);
}
for (const shot of shots) {
  const bytes = statSync(join(here, 'screenshots', shot)).size;
  if (bytes > caps.screenshots.max_bytes) {
    problems.push(`screenshots/${shot} is ${bytes} bytes, over the ${caps.screenshots.max_bytes}-byte cap`);
  }
}
if (problems.length) {
  for (const problem of problems) console.error(`preflight: ${problem}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`Emberbound handed in: game/, screenshots/ and dossier.json written to ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused (${err.cap}): ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
