// The non-duel screens: TITLE with the campaign ladder, the reward DRAFT, and the split
// VICTORY / DEFEAT screen. Each is a full 1024x640 frame drawn by the same renderer as the table.

import { FONT, FONT_DISPLAY, PALETTE, TABLE } from './config.js';
import { drawCard, drawGlyph, roundRect } from './render-cards.js';
import { drawBackdrop, label, pill } from './render-table.js';
import { drawPortrait } from './render-portrait.js';
import { RIVALS } from './rivals.js';
import { TONE_INFO } from './tones.js';

/** The title screen: the game's name, the ladder, the counts, and how to play in one line. */
export function drawTitle(ctx, { time = 0, campaign, counts, verbs }) {
  drawBackdrop(ctx, time);
  const { width } = TABLE;

  // marquee
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 84px ${FONT_DISPLAY}`;
  ctx.shadowColor = PALETTE.gold;
  ctx.shadowBlur = 30;
  const g = ctx.createLinearGradient(0, 70, 0, 150);
  g.addColorStop(0, '#fff3c4');
  g.addColorStop(0.5, PALETTE.gold);
  g.addColorStop(1, '#a8720d');
  ctx.fillStyle = g;
  ctx.fillText('BELLFALL', width / 2, 112);
  ctx.restore();

  label(ctx, 'a two-ended duel of the shared Bell', width / 2, 170, { size: 20, weight: 600, colour: PALETTE.muted, align: 'center', font: FONT_DISPLAY });

  // the counts in large numerals
  const items = [
    [counts.cards, 'CARDS'],
    [counts.rivals, 'RIVALS'],
    [counts.contracts, 'CONTRACTS'],
    [counts.relics, 'RELICS'],
    [counts.tones, 'TONES'],
  ];
  const rowY = 232;
  items.forEach(([n, t], i) => {
    const x = width / 2 + (i - 2) * 150;
    label(ctx, String(n), x, rowY, { size: 40, weight: 900, colour: PALETTE.ink, align: 'center' });
    label(ctx, t, x, rowY + 30, { size: 12, weight: 800, colour: PALETTE.muted, align: 'center' });
  });

  // how to play, one line
  label(ctx, 'FLIP a card to make its other end live \u00b7 CHAIN the same or next tone and the Bell TOLLS', width / 2, 300, { size: 16, weight: 700, colour: PALETTE.ink, align: 'center' });

  // the verbs: each verb + number + consequence
  const vx = 34;
  verbs.forEach((v, i) => {
    const y = 330 + i * 32;
    pill(ctx, v.verb, vx, y, { h: 26, size: 13, colour: PALETTE.gold, edge: PALETTE.gold });
    label(ctx, v.number, vx + 122, y + 8, { size: 14, weight: 800, colour: PALETTE.ink });
    label(ctx, v.consequence, vx + 122, y + 20, { size: 11, weight: 500, colour: PALETTE.muted });
  });

  // the campaign ladder: twelve named rivals in two columns of six with progress marks
  label(ctx, 'THE LADDER', 470, 322, { size: 14, weight: 800, colour: PALETTE.muted });
  RIVALS.forEach((r, i) => {
    const col = i < 6 ? 0 : 1;
    const row = i % 6;
    const x = 470 + col * 262;
    const y = 338 + row * 36;
    const reached = i <= campaign.rung;
    const current = i === campaign.rung;
    roundRect(ctx, x, y, 250, 30, 8);
    ctx.fillStyle = current ? 'rgba(255,203,69,0.16)' : 'rgba(18,26,51,0.85)';
    ctx.fill();
    ctx.strokeStyle = current ? PALETTE.gold : reached ? r.accent : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = current ? 2 : 1;
    ctx.stroke();
    drawPortraitMini(ctx, r, x + 6, y + 4, 22);
    label(ctx, r.name, x + 36, y + 15, { size: 14, weight: 700, colour: reached ? PALETTE.ink : PALETTE.muted });
    if (reached && i < campaign.rung) {
      drawGlyph(ctx, 'sun', x + 234, y + 15, 7, PALETTE.gold);
    } else if (current) {
      label(ctx, '\u25b8', x + 232, y + 15, { size: 14, weight: 900, colour: PALETTE.gold });
    }
  });

  // five tones, colour + shape legend at the bottom
  const tones = Object.entries(TONE_INFO);
  tones.forEach(([tone, info], i) => {
    const x = 140 + i * 150;
    drawGlyph(ctx, info.shape, x, 588, 10, info.colour);
    label(ctx, info.label.toUpperCase(), x + 18, 588, { size: 13, weight: 800, colour: info.colour });
  });

  label(ctx, 'MOVE \u2190 \u2192  \u00b7  PLAY ENTER  \u00b7  FLIP F  \u00b7  WARD W  \u00b7  END SPACE', width / 2, 622, { size: 12, weight: 700, colour: PALETTE.muted, align: 'center' });
}

function drawPortraitMini(ctx, rival, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, rival.hair);
  g.addColorStop(1, '#0d1428');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = rival.accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#e8c9a8';
  ctx.beginPath();
  ctx.ellipse(size / 2, size * 0.56, size * 0.2, size * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rival.hair;
  ctx.beginPath();
  ctx.ellipse(size / 2, size * 0.38, size * 0.26, size * 0.16, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = rival.accent;
  ctx.fillRect(size * 0.32, size * 0.78, size * 0.36, size * 0.12);
  ctx.restore();
}

/** The reward draft: pick one of three big cards. */
export function drawDraft(ctx, { choices, handView, time = 0 }) {
  drawBackdrop(ctx, time);
  const { width } = TABLE;
  label(ctx, 'THE DUEL IS WON', width / 2, 64, { size: 16, weight: 800, colour: PALETTE.muted, align: 'center' });
  label(ctx, 'DRAFT A REWARD', width / 2, 108, { size: 46, weight: 900, colour: PALETTE.gold, align: 'center', font: FONT_DISPLAY });
  label(ctx, 'choose 1 of 3 \u00b7 it joins your deck for the rest of the run', width / 2, 148, { size: 16, weight: 600, colour: PALETTE.ink, align: 'center' });

  const cw = 220;
  const ch = 300;
  const gap = 40;
  const x0 = (width - (cw * 3 + gap * 2)) / 2;
  choices.forEach((relic, i) => {
    const x = x0 + i * (cw + gap);
    const y = 190;
    roundRect(ctx, x, y, cw, ch, 14);
    const g = ctx.createLinearGradient(x, y, x, y + ch);
    g.addColorStop(0, '#1a2547');
    g.addColorStop(1, '#0c1226');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = relic.colour;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    drawGlyph(ctx, 'sun', x + cw / 2, y + 72, 34, relic.colour);
    label(ctx, relic.name, x + cw / 2, y + 140, { size: 22, weight: 800, colour: PALETTE.ink, align: 'center' });
    label(ctx, `${relic.price} shards`, x + cw / 2, y + 170, { size: 15, weight: 700, colour: relic.colour, align: 'center' });
    wrapCentred(ctx, relic.effect, x + cw / 2, y + 210, cw - 36, 20, 14, PALETTE.muted);
    pill(ctx, `TAKE ${i + 1}`, x + cw / 2 - 44, y + ch - 52, { h: 32, size: 15, colour: PALETTE.gold, edge: PALETTE.gold });
  });

  // your hand, small, under the draft
  if (handView && handView.length > 0) {
    label(ctx, 'YOUR HAND', 60, 540, { size: 12, weight: 800, colour: PALETTE.muted });
    handView.slice(0, 5).forEach((card, i) => {
      drawCard(ctx, card, 60 + i * 92, 552, 72, 80, { glow: 0 });
    });
  }
  label(ctx, 'press 1, 2 or 3 to take', width / 2 + 180, 620, { size: 13, weight: 700, colour: PALETTE.muted });
}

function wrapCentred(ctx, text, cx, cy, maxW, lineH, size, colour) {
  ctx.font = `600 ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * lineH));
}

/**
 * The split VICTORY / DEFEAT screen. Both halves are always drawn at full weight, each with its
 * own heading, grade and evidence; the half this run reached gets the thick border and a tag.
 * A loss is never buried: the DEFEAT heading is as large and as bright as VICTORY.
 */
export function drawOutcome(ctx, { won, winGrade, lossGrade, score, margin, rival, keyCards, reward, kept, time = 0 }) {
  drawBackdrop(ctx, time);
  const { width, height } = TABLE;
  const halfW = width / 2;

  const panels = [
    { x: 0, colour: PALETTE.gold, title: 'VICTORY', active: won, tag: won ? 'THIS RUN' : '' },
    { x: halfW, colour: PALETTE.danger, title: 'DEFEAT', active: !won, tag: won ? '' : 'THIS RUN' },
  ];

  for (const p of panels) {
    // panel: both halves share one weight; the reached one only gets a thicker edge + tag
    ctx.save();
    roundRect(ctx, p.x + 10, 10, halfW - 20, height - 34, 16);
    const g = ctx.createLinearGradient(0, 0, 0, height);
    if (p.title === 'VICTORY') {
      g.addColorStop(0, 'rgba(52,40,10,0.96)');
      g.addColorStop(1, 'rgba(12,16,30,0.96)');
    } else {
      g.addColorStop(0, 'rgba(58,16,26,0.96)');
      g.addColorStop(1, 'rgba(12,16,30,0.96)');
    }
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = p.colour;
    ctx.lineWidth = p.active ? 4 : 2;
    ctx.stroke();
    ctx.restore();

    const cx = p.x + halfW / 2;

    // heading: always full colour, always 56px, both of them
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 56px ${FONT_DISPLAY}`;
    ctx.shadowColor = p.colour;
    ctx.shadowBlur = 24;
    ctx.fillStyle = p.colour;
    ctx.fillText(p.title, cx, 68);
    ctx.restore();

    if (p.tag) {
      pill(ctx, p.tag, cx - 66, 100, { h: 22, size: 11, colour: PALETTE.backdropDeep, bg: p.colour, edge: p.colour, weight: 900 });
    }

    if (p.title === 'VICTORY') {
      stamp(ctx, cx, 182, winGrade, true, PALETTE.gold);
      label(ctx, `SCORE ${score.toLocaleString('en-US')}`, cx, 268, { size: 26, weight: 800, colour: PALETTE.ink, align: 'center' });
      label(ctx, `+${margin} life \u00b7 ${rival.name} falls`, cx, 302, { size: 16, weight: 600, colour: PALETTE.muted, align: 'center' });
      label(ctx, 'REWARD', cx, 352, { size: 12, weight: 800, colour: PALETTE.muted, align: 'center' });
      if (reward) {
        drawGlyph(ctx, 'sun', cx - 64, 382, 13, reward.colour);
        label(ctx, reward.name, cx - 40, 382, { size: 18, weight: 800, colour: PALETTE.ink });
      }
      label(ctx, 'the ladder opens a rung', cx, 430, { size: 14, weight: 600, colour: PALETTE.muted, align: 'center' });
    } else {
      stamp(ctx, cx, 182, lossGrade, true, PALETTE.danger);
      label(ctx, 'THE RUN ENDS HERE', cx, 268, { size: 22, weight: 900, colour: PALETTE.danger, align: 'center' });
      label(ctx, `${rival.name} holds the Bell`, cx, 300, { size: 16, weight: 600, colour: PALETTE.muted, align: 'center' });
      label(ctx, 'THE CARDS THAT BEAT YOU', cx, 336, { size: 12, weight: 800, colour: PALETTE.muted, align: 'center' });
      keyCards.slice(0, 3).forEach((card, i) => {
        drawCard(ctx, card, cx - 150 + i * 105, 352, 96, 132, { glow: 0 });
      });
      label(ctx, `you keep ${kept} shards`, cx, 512, { size: 16, weight: 800, colour: PALETTE.ink, align: 'center' });
    }
  }

  label(ctx, 'press R to run it again', width / 2, height - 8, { size: 13, weight: 700, colour: PALETTE.muted, align: 'center' });
}

/** The grade stamp: a rotated seal with the letter, in the panel's own colour. */
function stamp(ctx, cx, cy, grade, active, colour) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.12);
  const r = 44;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = colour === PALETTE.gold ? 'rgba(255,203,69,0.12)' : 'rgba(255,93,108,0.1)';
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r - 7, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.font = `900 52px ${FONT_DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  ctx.fillText(grade, 0, 3);
  ctx.restore();
}
