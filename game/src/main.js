// Boot: size the canvas to the window, create the game, and if the URL names a shot, apply it and
// freeze the frame for the screenshot tool. Without ?shot= the game runs live.
import { TABLE } from './config.js';
import { createGame } from './game.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = TABLE.width;
canvas.height = TABLE.height;

const game = createGame(canvas);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

if (shot) {
  const frozen = applyShot(game, shot);
  game.time = frozen;
  game.draw();
  // a smoke shot paints its own result: steps in white, any exception in red over the table
  if (shot === 'smoke') {
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.fillStyle = 'rgba(7,10,22,0.92)';
    ctx.fillRect(0, 0, 1024, 64);
    ctx.font = '700 18px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = game.smokeResults.some((r) => r.startsWith('EXCEPTION')) ? '#ff5d6c' : '#45d97a';
    ctx.fillText(game.smokeResults.join('  |  ').slice(0, 140), 12, 32);
    ctx.restore();
  }
  // signal the shot is painted: the tool waits for this attribute
  document.documentElement.dataset.shotReady = '1';
  document.title = shot === 'smoke' ? document.title : `BELLFALL \u00b7 shot ${shot}`;
} else {
  game.start();
  document.title = 'BELLFALL';
}

// expose for the dev console and the shot tool's eye-check
window.bellfall = game;
