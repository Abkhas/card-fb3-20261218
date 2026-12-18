// Chain rules: cards combine in two distinct ways.
//  1. TONE chain: same tone as the last link, or the next tone on the wheel, extends the chain.
//  2. PIP sequence: a live pip within one of the last link's pip also extends it.
// Every link past the first adds CHAIN.perLink to the chain's total, and the arithmetic is
// printed on the table as one line: "8 + 3 + 6 + CHAIN +6 = 23".

import { CHAIN } from './config.js';
import { livePip } from './card.js';
import { nextTone } from './tones.js';

/** Whether `card` can extend `chain` (a list of played links). */
export function canChain(chain, card) {
  if (chain.length === 0) return true;
  const last = chain[chain.length - 1];
  if (card.tone === last.tone || card.tone === nextTone(last.tone)) return true;
  return Math.abs(livePip(card) - livePip(last)) <= 1;
}

/** The chain bonus for a chain of n links: +perLink for each link past the first. */
export function chainBonus(links) {
  return Math.max(0, links - 1) * CHAIN.perLink;
}

/** Total blow of a chain: the sum of live pips plus the chain bonus. */
export function chainTotal(chain) {
  const sum = chain.reduce((s, c) => s + livePip(c), 0);
  return sum + chainBonus(chain.length);
}

/** The one-line arithmetic the table prints, e.g. "8 + 3 + 6 + CHAIN +6 = 23". */
export function chainLine(chain) {
  if (chain.length === 0) return '';
  const pips = chain.map((c) => String(livePip(c)));
  const bonus = chainBonus(chain.length);
  const parts = [pips.join(' + ')];
  if (bonus > 0) parts.push(`CHAIN +${bonus}`);
  return `${parts.join(' + ')} = ${chainTotal(chain)}`;
}

/** Whether a chain is long enough to count as a chain (not just a single card). */
export function isChain(chain) {
  return chain.length >= CHAIN.minLinks;
}
