// Take the four screenshots: real Chrome renders of real game states at 1024x640.
// It serves game/ on a local port, opens each ?shot= URL in headless Chrome, waits for the
// page to signal it painted, captures the canvas at 1024x640, and writes screenshots/*.png.
// Run: node tools/shoot.mjs
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = resolve(fileURLToPath(new URL('.', import.meta.url)));
const root = resolve(join(here, '..'));
const gameDir = join(root, 'game');
const outDir = join(root, 'screenshots');
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json' };

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  let pathname = decodeURIComponent(url.pathname);
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = resolve(join(gameDir, normalize(pathname)));
  if (!file.startsWith(gameDir + sep) && file !== gameDir) {
    res.writeHead(403).end('forbidden');
    return;
  }
  if (!existsSync(file)) {
    res.writeHead(404).end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(file));
});

const port = await new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server.address().port)));
mkdirSync(outDir, { recursive: true });

const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8').replace(/\/\/.*$/gm, ''));
const only = process.argv[2];

for (const shot of shots) {
  if (only && !shot.name.includes(only)) continue;
  const url = `http://127.0.0.1:${port}/${shot.query}`;
  const png = join(outDir, shot.name);
  const profile = mkdtempSync(join(tmpdir(), 'bellfall-chrome-'));
  const code = await new Promise((ok) => {
    const child = spawn(
      chrome,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--no-first-run',
        '--no-default-browser-check',
        '--force-device-scale-factor=1',
        '--window-size=1024,640',
        `--user-data-dir=${profile}`,
        `--screenshot=${png}`,
        '--virtual-time-budget=4000',
        url,
      ],
      { stdio: 'ignore', windowsHide: true },
    );
    const timer = setTimeout(() => child.kill(), 90000);
    child.on('exit', (c) => {
      clearTimeout(timer);
      ok(c ?? 1);
    });
    child.on('error', () => {
      clearTimeout(timer);
      ok(1);
    });
  });
  if (code !== 0 || !existsSync(png)) {
    console.error(`shot ${shot.name} FAILED (exit ${code})`);
    process.exitCode = 1;
  } else {
    console.log(`shot ${shot.name} -> ${png}`);
  }
}
server.close();
