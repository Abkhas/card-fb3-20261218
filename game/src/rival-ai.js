// The rival AI: it reads the board and acts by its style. Every style shares the same rules as
// the player (chain, flip, ward, snap), it just weighs them differently.
//   bait   - leans on NEXT bait, holds cards for the halve
//   chain  - always extends its chain, drafts links over raw pips
//   clock  - tolls the Bell fast, races the snap
//   snap   - waits for 0 then snaps
//   ward   - wards before it strikes
//   burn   - overburns early
//   rush   - plays its biggest pip first
//   boss   - best of every style

import { canChain, chainTotal } from './chain-rules.js';
import { livePip } from './card.js';

/** How strongly a style values each lever, 0..1. */
const WEIGHTS = {
  bait: { chain: 0.4, flip: 0.2, ward: 0.3, snap: 0.5, burn: 0.1 },
  chain: { chain: 1.0, flip: 0.2, ward: 0.1, snap: 0.3, burn: 0.0 },
  clock: { chain: 0.6, flip: 0.2, ward: 0.2, snap: 0.9, burn: 0.2 },
  snap: { chain: 0.5, flip: 0.1, ward: 0.2, snap: 1.0, burn: 0.4 },
  ward: { chain: 0.5, flip: 0.3, ward: 0.9, snap: 0.4, burn: 0.0 },
  burn: { chain: 0.5, flip: 0.2, ward: 0.1, snap: 0.4, burn: 1.0 },
  rush: { chain: 0.7, flip: 0.1, ward: 0.1, snap: 0.5, burn: 0.2 },
  boss: { chain: 0.9, flip: 0.4, ward: 0.5, snap: 0.9, burn: 0.5 },
};

/** The AI's chosen move for its turn: { kind, index } with kind play|flip|ward|snap|burn|end. */
export function chooseRivalMove(duel) {
  const w = WEIGHTS[duel.rival.style] ?? WEIGHTS.chain;
  const hand = duel.rivalState.hand;

  // 1. Snap when the Bell is at 0 and the style cares about it.
  if (duel.bell.value <= 0 && !duel.bell.snapped) {
    if (duel.rng() < w.snap) return { kind: 'snap' };
    if (duel.rng() < w.burn) return { kind: 'burn' };
  }

  // 2. Ward if its ward lever is high and it has no ward yet.
  if (duel.rivalState.ward === 0 && duel.rng() < w.ward * 0.5) return { kind: 'ward' };

  // 3. Extend the chain with the best chaining card.
  let best = -1;
  let bestScore = -1;
  for (let i = 0; i < hand.length; i++) {
    if (!canChain(duel.rivalChain, hand[i])) continue;
    const score = livePip(hand[i]) + duel.rivalChain.length * w.chain * 3;
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  }
  if (best >= 0) {
    // A bait style sometimes flips a held card instead of playing it.
    if (duel.rng() < w.flip * 0.3) return { kind: 'flip', index: best };
    return { kind: 'play', index: best };
  }
  return { kind: 'end' };
}

/** The rival's projected blow if the duel ended now: used by the intent banner. */
export function projectedRivalBlow(duel) {
  return chainTotal(duel.rivalChain) + (duel.intent?.then?.amount ?? 0);
}
