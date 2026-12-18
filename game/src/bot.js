// The greedy bot: it plays the duel like a strong player and must beat every rival.
// It reads the bait, flips to dodge it, wards when the hit is bigger than its chain, chains the
// best link it can, snaps the Bell at 0 and drafts the strongest reward. It drives the same duel
// code the player does, so a bot win is a real win.

import { canChain, chainTotal } from './chain-rules.js';
import { livePip } from './card.js';
import { endTurn, flipHandCard, overburnBell, playCard, snapBell, ward } from './duel.js';

/** One bot move on the current duel state. Returns the move name for logging. */
export function botMove(duel) {
  if (duel.phase !== 'player' || duel.over) return 'none';
  const hand = duel.player.hand;

  // 1. The Bell at 0: snap (or overburn if a snap is gone and the rival is close).
  if (duel.bell.value <= 0 && !duel.bell.snapped) {
    snapBell(duel);
    return 'snap';
  }

  // 2. Read the bait: a halve NEXT is dodged by flipping once this round. Flip the weakest card.
  const bait = duel.intent?.next?.kind === 'halve';
  const thenHit = duel.intent?.then?.amount ?? 0;
  if (bait && duel.roundFlips === 0 && duel.player.energy > 0 && hand.length > 0) {
    let weakest = 0;
    for (let i = 1; i < hand.length; i++) if (livePip(hand[i]) < livePip(hand[weakest])) weakest = i;
    flipHandCard(duel, weakest);
    return 'flip';
  }

  // 3. Chain the highest-value legal card.
  let best = -1;
  let bestScore = -1;
  for (let i = 0; i < hand.length; i++) {
    if (!canChain(duel.chain, hand[i])) continue;
    const score = livePip(hand[i]) + duel.chain.length * 2;
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  }

  // 4. Ward only when the incoming hit is big, the chain is thin and this round has no ward yet.
  const chainNow = chainTotal(duel.chain);
  if (duel.roundWards === 0 && duel.player.energy > 1 && thenHit > chainNow + 4) {
    ward(duel);
    return 'ward';
  }

  // 5. A two-ended card whose dead end is better: flip it when it is cheap.
  if (best >= 0 && duel.player.energy > 1) {
    const card = hand[best];
    const dead = card.live === 'light' ? card.shadow : card.light;
    const live = card.live === 'light' ? card.light : card.shadow;
    if (dead.pip > live.pip + 2) {
      flipHandCard(duel, best);
      return 'flip';
    }
  }

  // 6. Play the best link, or end the go.
  if (best >= 0 && duel.player.energy > 0) {
    playCard(duel, best);
    return 'play';
  }
  if (bait && duel.player.energy > 0 && duel.roundWards === 0) {
    ward(duel);
    return 'ward';
  }
  endTurn(duel);
  return 'end';
}

/** Play a whole duel out with the bot on the player's side. Returns the finished duel. */
export function botPlayDuel(duel, maxSteps = 400) {
  let steps = 0;
  while (!duel.over && steps < maxSteps) {
    if (duel.phase === 'player') botMove(duel);
    steps += 1;
  }
  return duel;
}

/** Draft the strongest reward: the one whose price is highest. */
export function botDraft(choices) {
  if (choices.length === 0) return null;
  return [...choices].sort((a, b) => b.price - a.price)[0];
}
