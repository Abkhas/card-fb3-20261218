// The card type and its two ends. Every card has a LIGHT end (upright) and a SHADOW end (printed
// inverted beneath it). Exactly one end is live, marked by the gold frame; FLIP swaps which.

import { CARD } from './config.js';

let nextId = 0;

/** One end of a card: its pip value, the ward it grants, and the cost to use it. */
export function makeEnd(pip, ward = 0) {
  return { pip, ward };
}

/**
 * A card: id, tone, name, light end (upright), shadow end (inverted), and which end is live.
 * `live` is 'light' or 'shadow'.
 */
export function makeCard({ tone, name, light, shadow, live = 'light', relic = null }) {
  return { id: ++nextId, tone, name, light, shadow, live, relic };
}

/** The end that is currently live on this card. */
export function liveEnd(card) {
  return card.live === 'light' ? card.light : card.shadow;
}

/** The end that is currently dead on this card. */
export function deadEnd(card) {
  return card.live === 'light' ? card.shadow : card.light;
}

/** FLIP swaps which end is live. Returns a new card object (cards are treated as immutable). */
export function flipCard(card) {
  return { ...card, live: card.live === 'light' ? 'shadow' : 'light' };
}

/** A card's live pip, clamped to the tuned range. */
export function livePip(card) {
  const pip = liveEnd(card).pip;
  return Math.max(CARD.minPip, Math.min(CARD.maxPip, pip));
}

/** Short two-line label for a card's live end, e.g. "Guttering Lantern-Keeper". */
export function cardTitle(card) {
  return card.live === 'light' ? card.name.origin : `${card.name.aspect} ${card.name.origin}`;
}
