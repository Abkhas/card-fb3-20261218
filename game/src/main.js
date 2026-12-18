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
  // signal the shot is painted: the tool waits for this attribute
  document.documentElement.dataset.shotReady = '1';
  document.title = `BELLFALL \u00b7 shot ${shot}`;
} else {
  game.start();
  document.title = 'BELLFALL';
}

// expose for the dev console and the shot tool's eye-check
window.bellfall = game;
