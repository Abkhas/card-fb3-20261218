// Live effects on the table: one record per animated card, plus the win flourish. The game
// creates a record when something happens (a card dealt, flipped, snapped into the chain, a
// duel won), advances it each frame, and the renderer asks for the current value.
import { ANIM } from './config.js';
import { chainSnapScale, dealOffset, flipProgress, flourish } from './animations.js';

export function makeFx() {
  return { cards: new Map(), win: null };
}

/** Start a deal effect for a hand of cards, staggered left to right. */
export function fxDeal(fx, cards, index) {
  fx.cards.set(cards.id, { kind: 'deal', age: 0, index });
}

/** Start a flip effect on one card. */
export function fxFlip(fx, card) {
  fx.cards.set(card.id, { kind: 'flip', age: 0 });
}

/** Start a chain-snap effect on one card. */
export function fxChain(fx, card) {
  fx.cards.set(card.id, { kind: 'chain', age: 0 });
}

/** Start the win flourish. */
export function fxWin(fx) {
  fx.win = { age: 0 };
}

/** Advance every effect by dt seconds; drop the finished ones. */
export function advanceFx(fx, dt) {
  for (const [id, rec] of fx.cards) {
    rec.age += dt;
    const life = rec.kind === 'deal' ? ANIM.dealDrop + rec.index * ANIM.dealStagger : rec.kind === 'flip' ? ANIM.flipTurn : ANIM.chainSnap;
    if (rec.age > life + 0.05) fx.cards.delete(id);
  }
  if (fx.win) {
    fx.win.age += dt;
    if (fx.win.age > Math.max(ANIM.winStamp, ANIM.scoreCountUp) + 0.1) fx.win = null;
  }
}

/** What the renderer needs for one card: deal offset, flip progress, chain scale. */
export function cardFx(fx, card) {
  const rec = fx.cards.get(card.id);
  if (!rec) return { dealY: 0, dealAlpha: 1, flip: 0, scale: 1 };
  if (rec.kind === 'deal') {
    const d = dealOffset(rec.age, rec.index);
    return { dealY: d.y, dealAlpha: d.alpha, flip: 0, scale: 1 };
  }
  if (rec.kind === 'flip') {
    return { dealY: 0, dealAlpha: 1, flip: flipProgress(rec.age), scale: 1 };
  }
  return { dealY: 0, dealAlpha: 1, flip: 0, scale: chainSnapScale(rec.age) };
}

/** The win flourish's current stamp and score values, 0..1. */
export function winFx(fx) {
  if (!fx.win) return { stamp: 1, score: 1 };
  return flourish(fx.win.age);
}
