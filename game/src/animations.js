// Animation state: deal weight, flip rotation, chain snap and the win flourish. Pure easing and
// small tween records; the renderer reads them, the game advances them, a shot can freeze them.

import { ANIM } from './config.js';

/** Ease out cubic. */
export function easeOut(t) {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

/** Ease in-out. */
export function easeInOut(t) {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** A tween: elapsed seconds, duration, and a value getter 0..1. */
export function makeTween(duration = 0.3) {
  return { t: 0, duration, done: false };
}

/** Advance a tween by dt seconds; returns its eased progress 0..1. */
export function advanceTween(tween, dt) {
  tween.t = Math.min(tween.duration, tween.t + dt);
  tween.done = tween.t >= tween.duration;
  return easeOut(tween.t / tween.duration);
}

/** The chain snap: each new link pops in with a slight overshoot. */
export function chainSnapScale(age) {
  const t = Math.max(0, Math.min(1, age / ANIM.chainSnap));
  const overshoot = 1.12;
  return 1 + (overshoot - 1) * Math.sin(Math.PI * t) * (1 - t);
}

/** The deal: a card falls in from the top with weight. */
export function dealOffset(age, index) {
  const start = index * ANIM.dealStagger;
  const t = Math.max(0, Math.min(1, (age - start) / ANIM.dealDrop));
  return { y: -60 * (1 - easeOut(t)), alpha: t };
}

/** The flip: a half-turn of the card, 0..1. */
export function flipProgress(age) {
  return Math.max(0, Math.min(1, age / ANIM.flipTurn));
}

/** The win flourish: the grade stamp slams down and the score counts up. */
export function flourish(age) {
  const stamp = easeOut(age / ANIM.winStamp);
  const score = easeOut(age / ANIM.scoreCountUp);
  return { stamp, score };
}
