// BELLFALL entrypoint: hand the game in.
// Copies game/ and screenshots/ from this repository to the output directory (the grader's
// /output, or MAKEFUN_OUTPUT_DIR outside it) and writes dossier.json there with the kit's
// buildDossier, under the caps this bounty's gate takes.
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The four caps this entry is written against (reference/gate.json for this bounty).
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy a directory tree with node's own cpSync, refusing a missing source. */
function copyTree(from: string, to: string): void {
  if (!existsSync(from)) throw new Error(`main.ts: ${from} is missing`);
  cpSync(from, to, { recursive: true });
}

/** Every file under a directory, by relative path, for the refusal report. */
function walk(dir: string, prefix = ''): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...walk(join(dir, entry.name), rel));
    else found.push(rel);
  }
  return found;
}

/** Print every reason the gate would refuse this output, not only the first. */
function refuse(err: DossierError): void {
  const lines: string[] = [`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`];
  const gameFiles = existsSync(join(out, 'game')) ? walk(join(out, 'game')) : [];
  const gameBytes = gameFiles.reduce((n, rel) => n + statSync(join(out, 'game', rel)).size, 0);
  if (gameFiles.length > limits.game_max_files!) lines.push(`  game/ has ${gameFiles.length} files (max ${limits.game_max_files})`);
  if (gameBytes > limits.game_max_bytes!) lines.push(`  game/ holds ${gameBytes} bytes (max ${limits.game_max_bytes})`);
  for (const rel of gameFiles) {
    if (Buffer.byteLength(rel) > (limits.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) lines.push(`  game/${rel} is a path over ${limits.game_path_max_bytes} bytes`);
  }
  if (existsSync(join(out, 'screenshots'))) {
    for (const name of readdirSync(join(out, 'screenshots'))) {
      const size = statSync(join(out, 'screenshots', name)).size;
      if (size > (limits.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES)) lines.push(`  screenshots/${name} is ${size} bytes (max ${limits.screenshots?.max_bytes})`);
    }
    const shots = readdirSync(join(out, 'screenshots')).length;
    if (shots > (limits.screenshots?.max ?? DOSSIER_MAX_IMAGES)) lines.push(`  screenshots/ holds ${shots} files (max ${limits.screenshots?.max})`);
  }
  if (!existsSync(join(out, 'game', 'index.html'))) lines.push('  game/index.html is missing');
  else if (statSync(join(out, 'game', 'index.html')).size > INDEX_HTML_MAX_BYTES) lines.push(`  game/index.html is over ${INDEX_HTML_MAX_BYTES} bytes`);
  console.error(lines.join('\n'));
}

mkdirSync(out, { recursive: true });
copyTree(join(repo, 'game'), join(out, 'game'));
if (existsSync(join(repo, 'screenshots'))) {
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  for (const name of readdirSync(join(repo, 'screenshots'))) {
    copyFileSync(join(repo, 'screenshots', name), join(out, 'screenshots', name));
  }
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, limits));
  console.log(`main.ts: wrote ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  refuse(err);
  process.exitCode = 1;
}
