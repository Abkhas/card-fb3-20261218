// Every tuning number, colour and layout constant in one place. The table is a fixed 1024x640
// logical area; the canvas scales it to the window, so no rule depends on the screen size.

export const TABLE = { width: 1024, height: 640 };

/** The simulation's fixed step, in seconds. */
export const STEP = 1 / 60;

/** The shared Bell: both duelists race the same counter, counted down from 12. */
export const BELL = { start: 12, tollCost: 1, snapAt: 0 };

/** Player and rival vitals. */
export const VITALS = { playerStart: 30, rivalStart: 30, maxWard: 12 };

/** Chain arithmetic: each link past the first adds CHAIN_PER_LINK. */
export const CHAIN = { perLink: 3, minLinks: 2 };

/** Intent: the rival telegraphs NEXT (bait) then THEN (the real hit). */
export const INTENT = { baitTurnEvery: 2, wardGain: 3 };

/** Hand and deck size. */
export const HAND = { playerMax: 6, rivalMax: 4, deckSize: 42, drawPerTurn: 2 };

/** One duel lasts at most this many rounds before the Bell decides it. */
export const DUEL = { maxRounds: 9 };

/** Victory grades by margin of life left. */
export const GRADE = { s: 12, a: 7, b: 3 };

/** Reward draft after a won duel: pick one of three. */
export const DRAFT = { choices: 3, perDuel: 1 };

/** Five tones, told apart by colour AND glyph shape, never by text alone. */
export const TONES = ['ember', 'frost', 'verdant', 'brass', 'violet'];

/** Base damage of a card's two ends, tuned per pip value. */
export const CARD = { minPip: 2, maxPip: 9, flipCost: 1, playCost: 0 };

/** Energy pips a player spends to act in a round. */
export const ENERGY = { perRound: 4, flipCost: 1, echoCost: 2 };

/** The campaign ladder: one rival per rung, each with an intent style and a deck flavour. */
export const CAMPAIGN = { rungs: 12, contracts: 36, relics: 24, cards: 144 };

/** Animation timings, in seconds: deal weight, flip rotation, chain snap, win flourish. */
export const ANIM = {
  dealStagger: 0.07,
  dealDrop: 0.22,
  flipTurn: 0.34,
  chainSnap: 0.16,
  chainStagger: 0.08,
  winStamp: 0.6,
  scoreCountUp: 0.9,
};

/** Deep navy backdrop with five saturated tone bands; white glyphs on the bands. */
export const PALETTE = {
  backdrop: '#0b1022',
  backdropDeep: '#070a16',
  tableFelt: '#121a33',
  tableEdge: '#1d2848',
  rail: '#232f55',
  panel: '#141d38',
  panelEdge: '#2b3963',
  ink: '#eef2ff',
  muted: '#8e9bc4',
  gold: '#ffcb45',
  goldDeep: '#c99317',
  live: '#ffd968',
  danger: '#ff5d6c',
  ward: '#7fd6ff',
  ember: '#ff5a3c',
  frost: '#3cc8ff',
  verdant: '#45d97a',
  brass: '#ffb52e',
  violet: '#b06bff',
  rivalHp: '#ff5d6c',
  playerHp: '#45d97a',
  bell: '#ffcb45',
};

export const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

/** Where a run's best score is kept between visits (this browser only). */
export const BEST_KEY = 'bellfall.best';
