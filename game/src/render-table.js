// The table: the backdrop, the felt, and every zone of the duel laid out at fixed coordinates
// for a 1024x640 logical canvas. Layout is designed for the 384x320 shrink first: the judge sees
// the cover small, so the biggest things are the ones that must read.
//
//  y 0-92    HUD band: rival portrait+life left, BELL count centre, intent banner right
//  y 92-250  rival hand fan, the Bell object centre-stage, priced relic chips row
//  y 250-430 the chain row, with the arithmetic line printed under it
//  y 430-640 player hand fan, life/energy/deck baseline, one action button

import { FONT, FONT_DISPLAY, PALETTE, TABLE } from './config.js';
import { drawCard, drawCardBack, drawGlyph, roundRect } from './render-cards.js';
import { chainLine, chainTotal } from './chain-rules.js';
import { bellPot } from './bell-clock.js';
import { drawPortrait } from './render-portrait.js';
import { toneColour } from './tones.js';
import { livePip } from './card.js';
import { cardFx } from './fx.js';

export const LAYOUT = {
  hud: { h: 92, portrait: { x: 16, y: 10, w: 66, h: 66 }, bell: { cx: 512, cy: 44 }, intent: { x: 676, y: 8, w: 336, h: 76 } },
  rivalHand: { x: 40, y: 100, w: 58, h: 84, gap: 14 },
  bellObject: { cx: 512, cy: 154, r: 36 },
  chips: { y: 206, x0: 210, h: 30, gap: 10 },
  chain: { y: 248, cardW: 112, cardH: 158, gap: 10, max: 7 },
  arithmetic: { y: 428 },
  hand: { y: 438, cardW: 112, cardH: 162, overlap: 34 },
  baseline: { y: 632 },
  action: { x: 702, y: 438, w: 308, h: 52 },
};

/** The backdrop: deep navy, a faint starfield, and a vignette. Seeded, so it never changes. */
export function drawBackdrop(ctx, time = 0) {
  const { width, height } = TABLE;
  const g = ctx.createRadialGradient(width / 2, height * 0.42, 60, width / 2, height * 0.42, width * 0.85);
  g.addColorStop(0, PALETTE.tableFelt);
  g.addColorStop(0.55, PALETTE.backdrop);
  g.addColorStop(1, PALETTE.backdropDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  // starfield: fixed pseudo-random dots
  let s = 1234567;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < 90; i++) {
    const x = rnd() * width;
    const y = rnd() * height * 0.85;
    const r = rnd() * 1.4 + 0.3;
    const tw = 0.35 + 0.3 * Math.sin(time * 1.5 + i);
    ctx.globalAlpha = tw;
    ctx.fillStyle = i % 7 === 0 ? PALETTE.gold : '#cfe0ff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // felt table: an ellipse under the play area
  ctx.save();
  const felt = ctx.createRadialGradient(width / 2, height * 0.56, 80, width / 2, height * 0.56, 560);
  felt.addColorStop(0, 'rgba(38,54,96,0.85)');
  felt.addColorStop(0.7, 'rgba(24,34,64,0.6)');
  felt.addColorStop(1, 'rgba(10,14,28,0)');
  ctx.fillStyle = felt;
  ctx.beginPath();
  ctx.ellipse(width / 2, height * 0.56, 560, 300, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // rail at the bottom edge
  const rail = ctx.createLinearGradient(0, height - 26, 0, height);
  rail.addColorStop(0, PALETTE.rail);
  rail.addColorStop(1, PALETTE.backdropDeep);
  ctx.fillStyle = rail;
  ctx.fillRect(0, height - 26, width, 26);
}

/** Text with a soft shadow, for numbers over the table. */
export function label(ctx, text, x, y, { size = 16, weight = 600, colour = PALETTE.ink, align = 'left', font = FONT, shadow = true } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (shadow) {
    ctx.fillStyle = 'rgba(4,6,14,0.8)';
    ctx.fillText(text, x + 1.5, y + 1.5);
  }
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
}

/** A pill with text inside; returns its width. */
export function pill(ctx, text, x, y, { h = 26, size = 15, colour = PALETTE.ink, bg = 'rgba(20,29,56,0.92)', edge = PALETTE.panelEdge, weight = 700, pad = 12 } = {}) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  const w = ctx.measureText(text).width + pad * 2;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + pad, y + h / 2 + 0.5);
  return w;
}

/** A horizontal life bar with its number. */
export function drawLifeBar(ctx, x, y, w, h, value, max, colour, name) {
  label(ctx, name, x, y - 12, { size: 15, weight: 800, colour });
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = 'rgba(8,12,24,0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();
  const frac = Math.max(0, Math.min(1, value / max));
  if (frac > 0) {
    roundRect(ctx, x + 2, y + 2, Math.max(6, (w - 4) * frac), h - 4, (h - 4) / 2);
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, colour);
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fill();
  }
  label(ctx, `${value}`, x + w + 8, y + h / 2, { size: 18, weight: 800, colour });
}

/** The HUD band: rival identity, the Bell counter, the intent banner. */
export function drawHud(ctx, duel, opts = {}) {
  const { intentPulse = 0 } = opts;
  const rival = duel.rival;

  // rival portrait with a face
  drawPortrait(ctx, rival, LAYOUT.hud.portrait.x, LAYOUT.hud.portrait.y, LAYOUT.hud.portrait.w, LAYOUT.hud.portrait.h);

  // rival name + life
  label(ctx, rival.name, 92, 28, { size: 24, weight: 800, colour: PALETTE.ink });
  drawLifeBar(ctx, 92, 52, 160, 18, duel.rivalState.life, 30, PALETTE.rivalHp, '');

  // the Bell counter, top-centre, largest numerals on the sheet
  const b = LAYOUT.hud.bell;
  const bellSize = 52;
  ctx.font = `900 ${bellSize}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glow = duel.bell.value <= 0 ? 1 : 0.55;
  ctx.save();
  ctx.shadowColor = PALETTE.bell;
  ctx.shadowBlur = 18 * glow;
  ctx.fillStyle = duel.bell.value <= 0 ? PALETTE.danger : PALETTE.bell;
  ctx.fillText(String(duel.bell.value), b.cx, b.cy - 2);
  ctx.restore();
  label(ctx, `POT ${bellPot(duel.bell)} \u00b7 ROUND ${duel.round}`, b.cx, b.cy + 36, { size: 18, weight: 800, colour: PALETTE.ink, align: 'center' });

  // intent banner: NEXT then THEN with exact numbers, high contrast
  const it = LAYOUT.hud.intent;
  roundRect(ctx, it.x, it.y, it.w, it.h, 10);
  const bg = ctx.createLinearGradient(it.x, 0, it.x + it.w, 0);
  bg.addColorStop(0, 'rgba(58,20,32,0.95)');
  bg.addColorStop(1, 'rgba(32,16,42,0.95)');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = intentPulse > 0 ? `rgba(255,93,108,${0.5 + 0.5 * intentPulse})` : 'rgba(255,93,108,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const intent = duel.intent;
  if (intent) {
    label(ctx, `\u26a0 ${rival.name.toUpperCase()}`, it.x + 14, it.y + 17, { size: 13, weight: 800, colour: PALETTE.danger });
    label(ctx, intent.next.text, it.x + 14, it.y + 41, { size: 20, weight: 800, colour: PALETTE.ink });
    label(ctx, intent.then.text, it.x + 14, it.y + 64, { size: 20, weight: 800, colour: PALETTE.gold });
  }
}

/** The rival's hidden hand as card backs, fanned at the left. */
export function drawRivalHand(ctx, duel) {
  const z = LAYOUT.rivalHand;
  const n = Math.min(duel.rivalState.hand.length, 4);
  for (let i = 0; i < n; i++) {
    const x = z.x + i * z.gap;
    const y = z.y - i * 3;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((i - (n - 1) / 2) * 0.05);
    drawCardBack(ctx, 0, 0, z.w, z.h);
    ctx.restore();
  }

}

/** The Bell as a physical object centre-stage: a brass bell, its clapper, its ring arc. */
export function drawBellObject(ctx, duel, time = 0) {
  const { cx, cy, r } = LAYOUT.bellObject;
  const atZero = duel.bell.value <= 0;
  const swing = atZero ? Math.sin(time * 12) * 0.18 : Math.sin(time * 2) * 0.04;

  // glow
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.9);
  g.addColorStop(0, atZero ? 'rgba(255,93,108,0.5)' : 'rgba(255,203,69,0.38)');
  g.addColorStop(1, 'rgba(255,203,69,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ring arcs
  ctx.save();
  ctx.strokeStyle = atZero ? 'rgba(255,93,108,0.7)' : 'rgba(255,203,69,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const rr = r + 10 + i * 9;
    ctx.globalAlpha = 0.6 - i * 0.16;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, -0.9 + swing, 0.9 + swing);
    ctx.stroke();
  }
  ctx.restore();

  // the bell body
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(swing);
  const bg = ctx.createLinearGradient(-r, -r, r, r);
  bg.addColorStop(0, '#fff0b8');
  bg.addColorStop(0.35, PALETTE.gold);
  bg.addColorStop(0.7, PALETTE.goldDeep);
  bg.addColorStop(1, '#7a5610');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.92);
  ctx.bezierCurveTo(r * 0.55, -r * 0.9, r * 0.82, -r * 0.1, r * 0.95, r * 0.55);
  ctx.quadraticCurveTo(r * 1.05, r * 0.72, r * 1.15, r * 0.72);
  ctx.lineTo(-r * 1.15, r * 0.72);
  ctx.quadraticCurveTo(-r * 1.05, r * 0.72, -r * 0.95, r * 0.55);
  ctx.bezierCurveTo(-r * 0.82, -r * 0.1, -r * 0.55, -r * 0.9, 0, -r * 0.92);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(122,86,16,0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // handle
  ctx.fillStyle = PALETTE.goldDeep;
  ctx.beginPath();
  ctx.arc(0, -r * 0.98, r * 0.14, Math.PI, 0);
  ctx.fill();
  // clapper
  ctx.fillStyle = '#5b3f0a';
  ctx.beginPath();
  ctx.arc(0, r * 0.82, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  // shine
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-r * 0.3, -r * 0.6);
  ctx.quadraticCurveTo(-r * 0.55, 0, -r * 0.48, r * 0.45);
  ctx.stroke();
  ctx.restore();

  // SNAP callout at 0
  if (atZero && !duel.bell.snapped) {
    label(ctx, 'SNAP!', cx + r + 26, cy - 8, { size: 22, weight: 900, colour: PALETTE.danger, shadow: true });
  }
}

/** The priced relic chips: one row, at most four, each with its exact price. */
export function drawChips(ctx, relics) {
  const z = LAYOUT.chips;
  const shown = relics.slice(0, 4);
  let x = z.x0;
  for (const relic of shown) {
    ctx.font = `800 16px ${FONT}`;
    const labelText = `${relic.name} \u00b7 ${relic.price}\u25c6`;
    const w = ctx.measureText(labelText).width + 40;
    roundRect(ctx, x, z.y, w, z.h, z.h / 2);
    ctx.fillStyle = 'rgba(12,18,38,0.94)';
    ctx.fill();
    ctx.strokeStyle = relic.colour;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawGlyph(ctx, 'sun', x + 16, z.y + z.h / 2, 8, relic.colour);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, x + 28, z.y + z.h / 2 + 1);
    x += w + z.gap;
  }
}

/** The played chain row, with the arithmetic line printed under it. */
export function drawChain(ctx, duel) {
  const z = LAYOUT.chain;
  const chain = duel.chain;
  const n = Math.max(1, chain.length);
  const totalW = n * z.cardW + (n - 1) * z.gap;
  const x0 = Math.max(20, (960 - totalW) / 2);
  for (let i = 0; i < chain.length; i++) {
    const f = duel.fx ? cardFx(duel.fx, chain[i]) : { scale: 1, flip: 0 };
    const cx = x0 + i * (z.cardW + z.gap);
    ctx.save();
    ctx.translate(cx + z.cardW / 2, z.y + z.cardH / 2);
    ctx.scale(f.scale, f.scale);
    ctx.translate(-(cx + z.cardW / 2), -(z.y + z.cardH / 2));
    drawCard(ctx, chain[i], cx, z.y, z.cardW, z.cardH, { showName: false, glow: 0.6, flip: f.flip });
    ctx.restore();
  }
  // empty slots
  for (let i = chain.length; i < 3; i++) {
    roundRect(ctx, x0 + i * (z.cardW + z.gap), z.y, z.cardW, z.cardH, 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const line = chainLine(chain) || 'chain cards to build the blow';
  label(ctx, line, 512, z.y + z.cardH + 22, {
    size: 28,
    weight: 800,
    colour: chain.length > 0 ? PALETTE.gold : PALETTE.muted,
    align: 'center',
  });
}

/** The player's hand, fanned with overlap, every value and glyph kept visible. */
export function drawHand(ctx, duel, opts = {}) {
  const z = LAYOUT.hand;
  const hand = duel.player.hand;
  const n = hand.length;
  if (n === 0) return;
  const step = z.cardW - z.overlap;
  const totalW = z.cardW + (n - 1) * step;
  const x0 = Math.max(14, 470 - totalW);
  const hover = opts.hoverIndex ?? -1;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * step;
    const lift = i === hover ? -14 : 0;
    const f = duel.fx ? cardFx(duel.fx, hand[i]) : { dealY: 0, dealAlpha: 1, flip: 0 };
    ctx.save();
    ctx.globalAlpha *= f.dealAlpha;
    drawCard(ctx, hand[i], x, z.y + lift + f.dealY, z.cardW, z.cardH, { showName: false, glow: i === hover ? 1 : 0.25, flip: f.flip });
    ctx.restore();
  }
}

/** The baseline: player life, energy pips, deck and discard counts, and the one action button. */
export function drawBaseline(ctx, duel, actionText) {
  const y = 630;
  drawLifeBar(ctx, 812, y - 8, 130, 16, duel.player.life, 30, PALETTE.playerHp, 'YOU');
  // energy pips
  for (let i = 0; i < 4; i++) {
    const on = i < duel.player.energy;
    ctx.beginPath();
    ctx.arc(20 + i * 24, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = on ? PALETTE.ward : 'rgba(127,214,255,0.18)';
    ctx.fill();
    if (on) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  // ward
  if (duel.player.ward > 0) {
    label(ctx, `\u25c6 WARD ${duel.player.ward}`, 130, y, { size: 16, weight: 800, colour: PALETTE.ward });
  }
  // deck / discard counts on the same baseline
  label(ctx, `DECK ${duel.player.deck.length}`, 252, y, { size: 15, weight: 700, colour: PALETTE.muted });
  label(ctx, `OUT ${duel.player.discard.length}`, 334, y, { size: 15, weight: 700, colour: PALETTE.muted });

  // the one action button: verb + number + consequence
  const z = LAYOUT.action;
  roundRect(ctx, z.x, z.y, z.w, z.h, 12);
  const g = ctx.createLinearGradient(z.x, z.y, z.x, z.y + z.h);
  g.addColorStop(0, '#4a370c');
  g.addColorStop(0.5, '#2a2110');
  g.addColorStop(1, '#1b1508');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `800 18px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  wrapText(ctx, actionText, z.x + z.w / 2, z.y + z.h / 2, z.w - 20, 19);
}

/** Draw wrapped centred text; returns nothing. */
export function wrapText(ctx, text, cx, cy, maxW, lineH) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  const y0 = cy - ((lines.length - 1) * lineH) / 2;
  lines.forEach((l, i) => ctx.fillText(l, cx, y0 + i * lineH));
}

/** The whole duel table in one call, in draw order. */
export function drawTable(ctx, duel, opts = {}) {
  drawBackdrop(ctx, opts.time ?? 0);
  drawHud(ctx, duel, opts);
  drawRivalHand(ctx, duel);
  drawBellObject(ctx, duel, opts.time ?? 0);
  drawChips(ctx, duel.chipRelics ?? []);
  drawChain(ctx, duel);
  drawHand(ctx, duel, opts);
  drawBaseline(ctx, duel, opts.actionText ?? 'END TURN');
  // round pips: a small rail of won/lost rounds on the left edge
  const results = duel.roundResults ?? [];
  results.forEach((r, i) => {
    const y = 300 + i * 18;
    ctx.beginPath();
    ctx.arc(16, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = r.won === true ? PALETTE.verdant : r.won === false ? PALETTE.danger : PALETTE.muted;
    ctx.fill();
  });
}
