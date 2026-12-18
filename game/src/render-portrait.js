// Rival portraits: a real face, not an initial disc. Each rival gets a hat or hood in its hair
// colour, a scarf in its accent colour, a squint, and a jaw: enough character to read at 64px
// and at thumbnail size.

import { PALETTE } from './config.js';
import { roundRect } from './render-cards.js';

/** Draw a rival's portrait in an x,y,w,h frame. */
export function drawPortrait(ctx, rival, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);

  // frame
  roundRect(ctx, 0, 0, w, h, 10);
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#1b2648');
  bg.addColorStop(1, '#0c1226');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = rival.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  roundRect(ctx, 0, 0, w, h, 10);
  ctx.clip();

  const cx = w / 2;
  const skin = '#e8c9a8';
  const skinShade = '#c9a07b';

  // shoulders / coat
  ctx.fillStyle = '#1c2a4c';
  ctx.beginPath();
  ctx.ellipse(cx, h * 1.02, w * 0.48, h * 0.34, 0, Math.PI, 0);
  ctx.fill();

  // scarf in the accent colour
  ctx.fillStyle = rival.accent;
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.86, w * 0.3, h * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(cx + w * 0.08, h * 0.89, w * 0.16, h * 0.06, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // neck
  ctx.fillStyle = skinShade;
  ctx.fillRect(cx - w * 0.1, h * 0.62, w * 0.2, h * 0.2);

  // head
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.47, w * 0.22, h * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  // jaw shade
  ctx.fillStyle = 'rgba(150,100,70,0.18)';
  ctx.beginPath();
  ctx.ellipse(cx + w * 0.06, h * 0.53, w * 0.16, h * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  // hair / hat in the rival's hair colour
  ctx.fillStyle = rival.hair;
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.34, w * 0.26, h * 0.16, 0, Math.PI, 0);
  ctx.fill();
  if (rival.style === 'boss') {
    // a crown-ish peak for the last rival
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.24, h * 0.3);
    ctx.lineTo(cx - w * 0.16, h * 0.12);
    ctx.lineTo(cx - w * 0.06, h * 0.26);
    ctx.lineTo(cx, h * 0.08);
    ctx.lineTo(cx + w * 0.06, h * 0.26);
    ctx.lineTo(cx + w * 0.16, h * 0.12);
    ctx.lineTo(cx + w * 0.24, h * 0.3);
    ctx.closePath();
    ctx.fill();
  } else if (rival.style === 'ward' || rival.style === 'chain') {
    // a hood
    ctx.beginPath();
    ctx.ellipse(cx, h * 0.42, w * 0.3, h * 0.3, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
  }
  // every rival wears the brimmed hat: the silhouette that reads at 22px
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.32, w * 0.36, h * 0.065, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.24, w * 0.18, h * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rival.accent;
  ctx.fillRect(cx - w * 0.18, h * 0.28, w * 0.36, h * 0.028);

  // eyes: a squint, drawn as a slanted dark line with a bright glint under it
  const eyeY = h * 0.46;
  ctx.strokeStyle = '#12121c';
  ctx.lineWidth = Math.max(2, w * 0.035);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * w * 0.14, eyeY - h * 0.012);
    ctx.quadraticCurveTo(cx + side * w * 0.09, eyeY + h * 0.025, cx + side * w * 0.04, eyeY - h * 0.004);
    ctx.stroke();
  }
  // brows
  ctx.strokeStyle = rival.hair;
  ctx.lineWidth = Math.max(1.5, w * 0.03);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + side * w * 0.14, eyeY - h * 0.05);
    ctx.lineTo(cx + side * w * 0.045, eyeY - h * 0.04);
    ctx.stroke();
  }
  // nose + a wry mouth
  ctx.strokeStyle = skinShade;
  ctx.lineWidth = Math.max(1.2, w * 0.022);
  ctx.beginPath();
  ctx.moveTo(cx, eyeY + h * 0.01);
  ctx.lineTo(cx + w * 0.02, eyeY + h * 0.07);
  ctx.stroke();
  ctx.strokeStyle = '#7a4b3a';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.06, eyeY + h * 0.12);
  ctx.quadraticCurveTo(cx, eyeY + h * 0.145, cx + w * 0.07, eyeY + h * 0.11);
  ctx.stroke();

  // a glint in the eye colour
  ctx.fillStyle = rival.accent;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + side * w * 0.1, eyeY - h * 0.004, w * 0.012, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}
