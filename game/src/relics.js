// Relics: 24 priced charms that sit on the table as physical chips. Each has a price in shards,
// a one-line effect and a short verb. A relic is a passive: it changes a number in the duel.
import { PALETTE } from './config.js';

const DEFS = [
  { id: 'spur',    name: 'Flint Spur',     price: 3, verb: 'FLIP', effect: 'A FLIP costs 0 energy.', tone: 'ember' },
  { id: 'prism',   name: 'Prism Lens',     price: 4, verb: 'CHAIN', effect: '+1 to every chain link past 3.', tone: 'violet' },
  { id: 'tally',   name: 'Brass Tally',    price: 2, verb: 'SNAP', effect: 'The Bell starts 2 lower.', tone: 'brass' },
  { id: 'sump',    name: 'Wick Sump',      price: 5, verb: 'WARD', effect: '+2 ward when you ward.', tone: 'verdant' },
  { id: 'locket',  name: 'Salt Locket',    price: 3, verb: 'DRAW', effect: 'Draw 1 extra each turn.', tone: 'frost' },
  { id: 'coin',    name: 'Hollow Coin',    price: 6, verb: 'SNAP', effect: 'SNAP steals +3 pot.', tone: 'brass' },
  { id: 'mirror',  name: 'Dusk Mirror',    price: 5, verb: 'FLIP', effect: 'The first FLIP each duel is free.', tone: 'violet' },
  { id: 'clerk',   name: 'Cinder Clerk',   price: 4, verb: 'CHAIN', effect: '+2 blow on a 4-link chain.', tone: 'ember' },
  { id: 'veil',    name: 'Moth Veil',      price: 3, verb: 'BAIT', effect: 'The rival NEXT bait deals half.', tone: 'violet' },
  { id: 'anchor',  name: 'Iron Anchor',    price: 6, verb: 'WARD', effect: 'Ignore the first overburn.', tone: 'frost' },
  { id: 'bell',    name: 'Pocket Bell',    price: 4, verb: 'SNAP', effect: 'SNAP hits for +2.', tone: 'brass' },
  { id: 'thorn',   name: 'Bramble Thorn',  price: 2, verb: 'HIT',  effect: 'A lost round deals 2 back.', tone: 'verdant' },
  { id: 'glove',   name: 'Gull Glove',     price: 3, verb: 'PLAY', effect: 'The first card each round is free.', tone: 'frost' },
  { id: 'ash',     name: 'Ash Pinch',      price: 5, verb: 'BURN', effect: 'OVERBURN costs 1 less life.', tone: 'ember' },
  { id: 'map',     name: 'Dusk Map',       price: 7, verb: 'DRAFT', effect: 'Draft 2 rewards, keep both.', tone: 'brass' },
  { id: 'quill',   name: 'Wax Quill',      price: 2, verb: 'NAME', effect: '+10 score on a victory.', tone: 'violet' },
  { id: 'scale',   name: 'Copper Scale',   price: 4, verb: 'TIE',  effect: 'Win tied rounds.', tone: 'brass' },
  { id: 'lamp',    name: 'Fog Lamp',       price: 3, verb: 'READ', effect: 'The intent shows the THEN number too.', tone: 'frost' },
  { id: 'needle',  name: 'Star Needle',    price: 6, verb: 'FLIP', effect: 'FLIP also deals 2.', tone: 'violet' },
  { id: 'garden',  name: 'Bone Garden',    price: 8, verb: 'HEAL', effect: 'Heal 4 after each won duel.', tone: 'verdant' },
  { id: 'ember',   name: 'Ember Scribe',   price: 5, verb: 'CHAIN', effect: 'Ember chains add +2.', tone: 'ember' },
  { id: 'notary',  name: 'Storm Notary',   price: 4, verb: 'LOCK', effect: 'The Bell cannot be tolled below 1 by the rival.', tone: 'brass' },
  { id: 'mason',   name: 'Rain Mason',     price: 3, verb: 'BLOCK',effect: 'Block the NEXT bait once.', tone: 'frost' },
  { id: 'oracle',  name: 'Pebble Oracle',  price: 9, verb: 'SEE',  effect: 'See the rival hand.', tone: 'violet' },
];

export const RELICS = DEFS.map((r, i) => ({ ...r, tone: r.tone, colour: PALETTE[r.tone] ?? PALETTE.gold }));

/** The relic with an id. */
export function relicById(id) {
  return RELICS.find((r) => r.id === id) ?? null;
}
