// The Bell: one shared counter both duelists race, counted down from BELL.start. Playing a card
// tolls it (each played card costs 1). At 0 a duelist may SNAP to steal the pot (a big blow and a
// life swing), or push past 0 to OVERBURN: a huge blow that also cuts the one who burns. The
// clock is the second readable decision axis beside the chain.

import { BELL } from './config.js';

export function makeBell() {
  return { value: BELL.start, tolled: 0, snapped: false };
}

/** Ring the Bell once: a played card tolls it. Returns the new Bell state. */
export function toll(bell) {
  return { ...bell, value: Math.max(0, bell.value - BELL.tollCost), tolled: bell.tolled + 1 };
}

/** Whether the Bell is at the snap point (0) and the snap is still available. */
export function canSnap(bell) {
  return bell.value <= BELL.snapAt && !bell.snapped;
}

/** SNAP: whoever reaches 0 first steals the pot. One use per duel. */
export function snap(bell) {
  return { ...bell, snapped: true };
}

/**
 * OVERBURN: push the Bell past 0 by tolling it while it is already empty. The blow is huge,
 * but the burner takes a cut of their own life. Returns { bell, selfDamage }.
 */
export function overburn(bell, cost = 1) {
  return { bell: { ...bell, value: 0, tolled: bell.tolled + cost }, selfDamage: cost + 1 };
}

/** The pot at stake: grows with every toll, so a long chain feeds the snap. */
export function bellPot(bell) {
  return 4 + bell.tolled;
}
