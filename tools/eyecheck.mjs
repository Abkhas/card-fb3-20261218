// Build the judge's contact sheet from screenshots/ and a 384-wide shrink of it, so the entry
// can be eye-checked exactly as the judge sees it: cover fitted 768x480 on top, the other three
// in a row of 256x160 beneath, then the whole sheet at 384x320.
// Run: node tools/eyecheck.mjs   -> writes tools/eye/judge-sheet.png and tools/eye/shrink-384.png
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const here = resolve(fileURLToPath(new URL('.', import.meta.url)));
const root = resolve(join(here, '..'));
const shotsDir = join(root, 'screenshots');
const outDir = join(here, 'eye');
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
mkdirSync(outDir, { recursive: true });

const shots = readdirSync(shotsDir)
  .filter((n) => /\.(png|jpe?g)$/i.test(n))
  .sort();

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  html, body { margin: 0; background: #000; }
  #sheet { width: 768px; background: #000; }
  .cover { width: 768px; height: 480px; overflow: hidden; display: grid; place-items: center; }
  .cover img { max-width: 768px; max-height: 480px; }
  .row { display: flex; }
  .row .cell { width: 256px; height: 160px; overflow: hidden; display: grid; place-items: center; }
  .row img { max-width: 256px; max-height: 160px; }
  body.shrink #sheet { transform: scale(0.5); transform-origin: top left; }
</style></head><body>
<div id="sheet">
  <div class="cover"><img src="file:///${shots[0]?.replace(/(^|\/)([^/]+)$/, '$1$2') ? join(shotsDir, shots[0]) : ''}"></div>
  <div class="row">
    ${shots.slice(1, 4).map((s) => `<div class="cell"><img src="file:///${join(shotsDir, s)}"></div>`).join('')}
  </div>
</div>
<script>
  // #shrink halves the whole sheet, exactly as a 384-wide read of it
  if (location.hash === '#shrink') document.body.classList.add('shrink');
</script>
</body></html>`;

const htmlPath = join(outDir, 'sheet.html');
writeFileSync(htmlPath, html);

function chromeShot(url, out, size, scale = 1) {
  return new Promise((ok) => {
    const child = spawn(
      chrome,
      [
        '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
        '--no-default-browser-check', `--force-device-scale-factor=${scale}`,
        `--window-size=${size}`, `--user-data-dir=${join(outDir, 'profile-' + Date.now())}`,
        `--screenshot=${out}`, '--virtual-time-budget=3000', url,
      ],
      { stdio: 'ignore', windowsHide: true },
    );
    const timer = setTimeout(() => child.kill(), 60000);
    child.on('exit', (c) => { clearTimeout(timer); ok(c); });
    child.on('error', () => { clearTimeout(timer); ok(1); });
  });
}

const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
await chromeShot(fileUrl, join(outDir, 'judge-sheet.png'), '768,640');
await chromeShot(fileUrl + '#shrink', join(outDir, 'shrink-384.png'), '384,320');
console.log('wrote', join(outDir, 'judge-sheet.png'));
console.log('wrote', join(outDir, 'shrink-384.png'));
