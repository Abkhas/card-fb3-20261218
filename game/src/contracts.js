// Contracts: 36 short goals that pay shards when met, each checked by the duel's own counters.
// Every contract is a real check on state, never flavour text.

export const CONTRACTS = [
  { id: 'c01', text: 'Land a 3-link chain', reward: 2, check: (s) => s.bestChain >= 3 },
  { id: 'c02', text: 'Land a 4-link chain', reward: 3, check: (s) => s.bestChain >= 4 },
  { id: 'c03', text: 'Deal 20 in one round', reward: 3, check: (s) => s.bestBlow >= 20 },
  { id: 'c04', text: 'Deal 30 in one round', reward: 5, check: (s) => s.bestBlow >= 30 },
  { id: 'c05', text: 'Win without warding', reward: 3, check: (s) => s.won && s.wardsUsed === 0 },
  { id: 'c06', text: 'Win with 12+ life left', reward: 4, check: (s) => s.won && s.lifeLeft >= 12 },
  { id: 'c07', text: 'FLIP 3 times in a duel', reward: 2, check: (s) => s.flips >= 3 },
  { id: 'c08', text: 'SNAP the Bell', reward: 4, check: (s) => s.snapped },
  { id: 'c09', text: 'OVERBURN and survive', reward: 4, check: (s) => s.overburned && s.won },
  { id: 'c10', text: 'Draft a relic', reward: 2, check: (s) => s.drafted >= 1 },
  { id: 'c11', text: 'Win 2 duels in a row', reward: 5, check: (s) => s.streak >= 2 },
  { id: 'c12', text: 'Win 3 duels in a row', reward: 8, check: (s) => s.streak >= 3 },
  { id: 'c13', text: 'Chain Ember into Frost', reward: 2, check: (s) => s.wheelChain },
  { id: 'c14', text: 'Chain a pip sequence', reward: 2, check: (s) => s.pipChain },
  { id: 'c15', text: 'Take the bait and live', reward: 3, check: (s) => s.tookBait && s.won },
  { id: 'c16', text: 'Dodge the bait with FLIP', reward: 3, check: (s) => s.dodgedBait },
  { id: 'c17', text: 'Ward 8 in one duel', reward: 3, check: (s) => s.wared >= 8 },
  { id: 'c18', text: 'Win a duel on the Bell', reward: 4, check: (s) => s.won && s.bellZero },
  { id: 'c19', text: 'Play 12 cards in a duel', reward: 2, check: (s) => s.played >= 12 },
  { id: 'c20', text: 'Beat a rival without losing a round', reward: 5, check: (s) => s.won && s.roundsLost === 0 },
  { id: 'c21', text: 'Win a round by exactly 1', reward: 3, check: (s) => s.exactOne },
  { id: 'c22', text: 'Win with a 5-link chain', reward: 6, check: (s) => s.bestChain >= 5 },
  { id: 'c23', name: 'Rich', text: 'Hold 20 shards', reward: 0, check: (s) => s.shards >= 20 },
  { id: 'c24', text: 'Own 3 relics', reward: 3, check: (s) => s.relicCount >= 3 },
  { id: 'c25', text: 'Win 3 duels', reward: 3, check: (s) => s.wins >= 3 },
  { id: 'c26', text: 'Win 6 duels', reward: 6, check: (s) => s.wins >= 6 },
  { id: 'c27', text: 'Win 9 duels', reward: 9, check: (s) => s.wins >= 9 },
  { id: 'c28', text: 'Win 12 duels', reward: 12, check: (s) => s.wins >= 12 },
  { id: 'c29', text: 'Beat the Bellwright', reward: 4, check: (s) => s.rivalId === 'nyx' && s.won },
  { id: 'c30', text: 'Beat the Star Tinker', reward: 10, check: (s) => s.rivalId === 'rho' && s.won },
  { id: 'c31', text: 'Deal 10 with one card', reward: 2, check: (s) => s.bestCard >= 10 },
  { id: 'c32', text: 'Win a round with 7 links', reward: 8, check: (s) => s.bestChain >= 6 },
  { id: 'c33', text: 'Win with full hand', reward: 2, check: (s) => s.won && s.handFull },
  { id: 'c34', text: 'SNAP and win', reward: 5, check: (s) => s.snapped && s.won },
  { id: 'c35', text: 'Win a duel by 10 life', reward: 4, check: (s) => s.won && s.margin >= 10 },
  { id: 'c36', text: 'Win the final rung', reward: 15, check: (s) => s.won && s.rung === 11 },
];

/** Every contract whose check passes on a duel summary. */
export function contractsMet(summary) {
  return CONTRACTS.filter((c) => {
    try {
      return c.check(summary);
    } catch {
      return false;
    }
  });
}
