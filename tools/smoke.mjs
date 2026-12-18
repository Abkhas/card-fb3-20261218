// Smoke test of the live game in real Chrome: load the page without ?shot=, start a run, deal,
// play a card, flip, ward, end the turn, and fail on any console error or uncaught exception.
// Run: node tools/smoke.mjs
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = resolve(fileURLToPath(new URL('.', import.meta.url)));
const root = resolve(join(here, '..'));
const gameDir = join(root, 'game');
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json' };

// The smoke page drives the real game object through window.bellfall.
const smokeJs = `
(async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const errors = [];
  window.addEventListener('error', (e) => errors.push(String(e.message)));
  const g = window.bellfall;
  const steps = [];
  try {
    g.startRun();
    steps.push('start:' + g.screen);
    await wait(400);
    g.hover = 0;
    g.act('play');
    steps.push('play:chain=' + g.duel.chain.length);
    g.act('flip');
    steps.push('flip:' + g.duel.stats.flips);
    g.act('ward');
    steps.push('ward:' + g.duel.player.ward);
    await wait(250);
    g.act('end');
    steps.push('end:round=' + g.duel.round + ':phase=' + g.duel.phase);
    await wait(250);
  } catch (e) {
    errors.push('exception: ' + (e && e.stack || e));
  }
  const text = 'SMOKE ' + JSON.stringify({ steps, errors });
  document.title = text;
  document.getElementById('result').textContent = text;
})();
`;

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (url.pathname === '/smoke.js') {
    res.writeHead(200, { 'content-type': 'text/javascript' });
    res.end(smokeJs);
    return;
  }
  let pathname = decodeURIComponent(url.pathname);
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = resolve(join(gameDir, normalize(pathname)));
  if (!file.startsWith(gameDir + sep) || !existsSync(file)) {
    res.writeHead(404).end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});

const port = await new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server.address().port)));

// Chrome flushes timers and rAF frames before it takes the screenshot, so the async smoke run
// finishes; the page writes its result into the title and the visible text.
const page = `<!doctype html><html><head><meta charset="utf-8"><title>SMOKE pending</title></head><body>
<canvas id="game" width="1024" height="640"></canvas>
<pre id="result" style="position:fixed;left:0;top:0;color:#fff;z-index:9">pending</pre>
<script type="module" src="http://127.0.0.1:${port}/src/main.js"></script>
<script src="/smoke.js"></script>
</body></html>`;
server.on('request', () => {});
// serve the wrapper page at /smoke.html
const original = server.listeners('request')[0];
server.removeAllListeners('request');
server.on('request', (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (url.pathname === '/smoke.html') {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(page);
    return;
  }
  original(req, res);
});

const profile = join(root, 'tools', 'eye', 'profile-smoke-' + Date.now());
const shot = join(root, 'tools', 'eye', 'smoke.png');
await new Promise((ok) => {
  const child = spawn(chrome, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, '--window-size=1024,640', `--screenshot=${shot}`,
    '--virtual-time-budget=8000', `http://127.0.0.1:${port}/smoke.html`,
  ], { stdio: 'ignore', windowsHide: true });
  const timer = setTimeout(() => child.kill(), 90000);
  child.on('exit', () => { clearTimeout(timer); ok(); });
});
server.close();

// The result text is drawn into the page: read it back from the screenshot's sibling HTML via
// a second dump, or simply from the title we also set. Chrome's screenshot mode writes no DOM,
// so the title is read from a dump-dom pass with the same budget.
const dom = await new Promise((ok) => {
  let buf = '';
  const child = spawn(chrome, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}-dom`, '--virtual-time-budget=8000', '--dump-dom',
    `http://127.0.0.1:${port}/smoke.html`,
  ], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
  child.stdout.on('data', (d) => { buf += d; });
  const timer = setTimeout(() => child.kill(), 90000);
  child.on('exit', () => { clearTimeout(timer); ok(buf); });
});

const title = dom.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
console.log(title);
if (!title.startsWith('SMOKE')) {
  console.error('smoke: the page never reported (no title result)');
  process.exitCode = 1;
} else {
  const result = JSON.parse(title.slice(6));
  const bad = result.errors.length > 0 || result.steps.length < 5;
  for (const s of result.steps) console.log('  step', s);
  for (const e of result.errors) console.error('  ERROR', e);
  process.exitCode = bad ? 1 : 0;
  console.log(bad ? 'SMOKE FAILED' : 'SMOKE OK');
}
