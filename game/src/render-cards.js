// Card drawing: every card has two ends. The light end is drawn upright, the shadow end
// inverted beneath it. The live end wears the gold frame; the dead end is dimmed. A tone band
// with a white glyph runs across each end, so a tone reads by colour AND shape, never by text.

import { FONT, PALETTE } from './config.js';
import { toneColour, toneShape } from './tones.js';
import { livePip } from './card.js';

/** Rounded rectangle path. */
export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** One tone glyph, as a filled silhouette. Shape ids: blade, moon, leaf, sun, eye. */
export function drawGlyph(ctx, shape, cx, cy, r, colour, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.strokeStyle = colour;
  ctx.lineWidth = Math.max(1.5, r * 0.22);
  ctx.beginPath();
  switch (shape) {
    case 'blade': // ember: an upward flame-blade
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx + r * 0.9, cy - r * 0.1, cx, cy + r);
      ctx.quadraticCurveTo(cx - r * 0.9, cy - r * 0.1, cx, cy - r);
      ctx.closePath();
      ctx.fill();
      break;
    case 'moon': // frost: a crescent
      ctx.arc(cx, cy, r, 0.5, Math.PI * 2 - 0.5, false);
      ctx.arc(cx + r * 0.42, cy, r * 0.78, Math.PI * 1.9, Math.PI * 0.55, true);
      ctx.closePath();
      ctx.fill();
      break;
    case 'leaf': // verdant: a leaf with a vein
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx + r, cy, cx, cy + r);
      ctx.quadraticCurveTo(cx - r, cy, cx, cy - r);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.7);
      ctx.lineTo(cx, cy + r * 0.7);
      ctx.stroke();
      break;
    case 'sun': // brass: a sun with rays
      ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }
      break;
    case 'eye': // violet: an eye
      ctx.moveTo(cx - r, cy);
      ctx.quadraticCurveTo(cx, cy - r * 0.85, cx + r, cy);
      ctx.quadraticCurveTo(cx, cy + r * 0.85, cx - r, cy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(8,10,22,0.9)';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    default:
      ctx.arc(cx, cy, r * 0.6, 0, Math.PI * 2);
      ctx.fill();
  }
  ctx.restore();
}

/**
 * One end of a card, drawn in local space (0,0)-(w,h) with its band at the top. The shadow end
 * is drawn under a y-mirror, so this same code serves both ends.
 */
function drawEnd(ctx, { tone, pip, ward, live, cost }, w, h) {
  const colour = toneColour(tone);
  const glyph = toneShape(tone);
  const bandH = Math.max(14, Math.round(h * 0.2));

  // half background
  roundRect(ctx, 0, 0, w, h, 7);
  ctx.fillStyle = live ? '#17203d' : '#101a33';
  ctx.fill();

  // tone band
  ctx.save();
  roundRect(ctx, 0, 0, w, h, 7);
  ctx.clip();
  const g = ctx.createLinearGradient(0, 0, w, bandH);
  g.addColorStop(0, colour);
  g.addColorStop(1, shade(colour, -0.25));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, bandH);
  ctx.restore();

  // white glyph on the band
  drawGlyph(ctx, glyph, w * 0.16, bandH / 2, bandH * 0.3, '#ffffff', live ? 1 : 0.75);

  // ward pips on the band's right
  for (let i = 0; i < ward; i++) {
    const cx = w - 12 - i * 13;
    ctx.save();
    ctx.translate(cx, bandH / 2);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = live ? PALETTE.ward : 'rgba(127,214,255,0.35)';
    ctx.fillRect(-4, -4, 8, 8);
    ctx.restore();
  }

  // the big pip value
  const size = Math.round(Math.min(w * 0.4, h * 0.52));
  ctx.font = `800 ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillText(String(pip), w / 2 + 2, bandH + (h - bandH) / 2 + 3);
  ctx.fillStyle = live ? '#ffffff' : 'rgba(238,242,255,0.62)';
  ctx.fillText(String(pip), w / 2, bandH + (h - bandH) / 2);

  // cost dots at the band's left-bottom
  for (let i = 0; i < cost; i++) {
    ctx.beginPath();
    ctx.arc(10 + i * 10, bandH + 9, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = live ? PALETTE.gold : 'rgba(255,203,69,0.35)';
    ctx.fill();
  }
}

/**
 * Draw a whole card at x,y,w,h. opts.flip is 0..1 of a physical half-turn: the card squashes
 * horizontally and comes back showing its other face. opts.glow adds a halo on the live end.
 */
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const { flip = 0, glow = 0, dim = false, showName = false } = opts;
  const face = flip > 0.5 ? { ...card, live: card.live === 'light' ? 'shadow' : 'light' } : card;
  const sx = flip > 0 ? Math.max(0.04, Math.abs(Math.cos(Math.PI * flip))) : 1;
  const live = face.live;
  const half = h / 2;

  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(sx, 1);
  ctx.translate(-w / 2, -h / 2);
  if (dim) ctx.globalAlpha = 0.72;

  // body and edge
  roundRect(ctx, 0, 0, w, h, 8);
  ctx.fillStyle = '#0b1226';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();

  const cost = livePip(face) > 7 ? 2 : 1;

  // light end, upright
  ctx.save();
  drawEnd(ctx, { tone: face.tone, pip: face.light.pip, ward: face.light.ward, live: live === 'light', cost }, w, half);
  ctx.restore();

  // shadow end, inverted
  ctx.save();
  ctx.translate(0, h);
  ctx.scale(1, -1);
  drawEnd(ctx, { tone: face.tone, pip: face.shadow.pip, ward: face.shadow.ward, live: live === 'shadow', cost }, w, half);
  ctx.restore();

  // centre seam with a diamond
  ctx.strokeStyle = 'rgba(255,203,69,0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(6, half);
  ctx.lineTo(w - 6, half);
  ctx.stroke();
  ctx.save();
  ctx.translate(w / 2, half);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(-3, -3, 6, 6);
  ctx.restore();

  // the gold live frame, around exactly one end: generous at hand size, thin at chain size
  const frameY = live === 'light' ? 0 : half;
  const thick = w >= 100 ? 4 : 3;
  if (glow > 0) {
    ctx.save();
    ctx.shadowColor = PALETTE.live;
    ctx.shadowBlur = 16 * glow;
    roundRect(ctx, 2, frameY + 2, w - 4, half - 4, 7);
    ctx.strokeStyle = PALETTE.live;
    ctx.lineWidth = thick + 1;
    ctx.stroke();
    ctx.restore();
  }
  roundRect(ctx, 2, frameY + 2, w - 4, half - 4, 7);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = thick;
  ctx.stroke();

  // name plate, only on big cards
  if (showName) {
    const title = live === 'light' ? face.name.origin : `${face.name.aspect} ${face.name.origin}`;
    ctx.font = `600 ${Math.max(11, Math.round(w * 0.1))}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const plateY = live === 'light' ? half - Math.max(10, w * 0.09) : h - Math.max(10, w * 0.09);
    ctx.fillStyle = 'rgba(7,10,22,0.72)';
    const tw = ctx.measureText(title).width;
    roundRect(ctx, w / 2 - tw / 2 - 6, plateY - 9, tw + 12, 18, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(title, w / 2, plateY);
  }

  ctx.restore();
}

/** A card back: the rival's hidden hand. */
export function drawCardBack(ctx, x, y, w, h) {
  roundRect(ctx, 0, 0, w, h, 7);
  ctx.save();
  ctx.translate(x, y);
  roundRect(ctx, 0, 0, w, h, 7);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#1a2547');
  g.addColorStop(1, '#0d1530');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  // bell motif
  ctx.strokeStyle = 'rgba(255,203,69,0.5)';
  ctx.lineWidth = 2;
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) * 0.22;
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.15, r, Math.PI, 0);
  ctx.lineTo(cx + r * 1.2, cy + r * 0.55);
  ctx.lineTo(cx - r * 1.2, cy + r * 0.55);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.72, r * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,203,69,0.5)';
  ctx.fill();
  ctx.restore();
}

/** Lighten (t>0) or darken (t<0) a hex colour. */
export function shade(hex, t) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const f = (v) => Math.round(t >= 0 ? v + (255 - v) * t : v * (1 + t));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
