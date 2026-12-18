// The deck: 144 cards, built deterministically from the name pools and five tones. Each tone has
// its own pip curve so a chain of one tone feels different from a chain of another. Seeded, so
// every run and every screenshot is reproducible.

import { CAMPAIGN } from './config.js';
import { ASPECTS, ORIGINS } from './card-names.js';
import { makeCard, makeEnd } from './card.js';
import { TONES } from './config.js';
import { makeRng } from './random.js';

/** A tone's pip curve: light end and shadow end ranges. */
const CURVE = {
  ember: { light: [5, 9], shadow: [3, 6], ward: 0 },
  frost: { light: [3, 6], shadow: [4, 7], ward: 2 },
  verdant: { light: [4, 7], shadow: [3, 7], ward: 1 },
  brass: { light: [4, 8], shadow: [2, 5], ward: 0 },
  violet: { light: [2, 6], shadow: [5, 9], ward: 1 },
};

function between(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

/** Build the full 144-card deck for a seed. */
export function buildDeck(seed = 7) {
  const rng = makeRng(seed);
  const deck = [];
  for (let i = 0; i < CAMPAIGN.cards; i++) {
    const tone = TONES[i % TONES.length];
    const origin = ORIGINS[i % ORIGINS.length];
    const aspect = ASPECTS[(i * 7 + 3) % ASPECTS.length];
    const curve = CURVE[tone];
    const lightPip = between(rng, ...curve.light);
    const shadowPip = between(rng, ...curve.shadow);
    deck.push(
      makeCard({
        tone,
        name: { origin, aspect },
        light: makeEnd(lightPip, curve.ward),
        shadow: makeEnd(shadowPip, curve.ward > 0 ? 1 : 0),
        live: i % 2 === 0 ? 'light' : 'shadow',
      }),
    );
  }
  return deck;
}
