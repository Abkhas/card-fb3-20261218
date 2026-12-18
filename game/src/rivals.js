// The twelve rivals of the campaign ladder: each a named character with a face (portrait detail),
// an intent style, a deck flavour and a line of taunt. Original names and characters.

export const RIVALS = [
  { id: 'mara',   name: 'Mara Venn',       role: 'Harbour Duelist',   hair: '#2b3550', accent: '#3cc8ff', style: 'bait',   tone: 'frost',   taunt: 'The tide reads you before you do.' },
  { id: 'sable',  name: 'Sable Quill',     role: 'Ink Broker',        hair: '#241a2e', accent: '#b06bff', style: 'chain',  tone: 'violet',  taunt: 'Every word I deal has a second meaning.' },
  { id: 'oran',   name: 'Oran Tallow',     role: 'Wax Chandler',      hair: '#3a2a1a', accent: '#ffb52e', style: 'clock',  tone: 'brass',   taunt: 'Watch the flame, not the hand.' },
  { id: 'nyx',    name: 'Nyx Marl',        role: 'Bellwright',        hair: '#1a1a24', accent: '#ffcb45', style: 'snap',   tone: 'brass',   taunt: 'I ring first. That is the whole trick.' },
  { id: 'thistle',name: 'Thistle Rook',    role: 'Hedge Judge',       hair: '#23331f', accent: '#45d97a', style: 'ward',   tone: 'verdant', taunt: 'Grow a thick skin or wither.' },
  { id: 'cass',   name: 'Cass Ilver',      role: 'Salt Widow',        hair: '#2a3040', accent: '#3cc8ff', style: 'burn',   tone: 'frost',   taunt: 'I have drowned better hands than yours.' },
  { id: 'brann',  name: 'Brann Kroft',     role: 'Iron Choir',        hair: '#2b1d16', accent: '#ff5a3c', style: 'rush',   tone: 'ember',   taunt: 'Loud is a strategy.' },
  { id: 'elowen', name: 'Elowen Dree',     role: 'Moth Archivist',    hair: '#302636', accent: '#b06bff', style: 'bait',   tone: 'violet',  taunt: 'I have catalogued your mistakes already.' },
  { id: 'grask',  name: 'Grask Holt',      role: 'Bramble Warden',    hair: '#1f2b1c', accent: '#45d97a', style: 'chain',  tone: 'verdant', taunt: 'Thorns remember who pushed first.' },
  { id: 'mira',   name: 'Mira Sol',        role: 'Amber Cipher',      hair: '#3a2410', accent: '#ffb52e', style: 'clock',  tone: 'brass',   taunt: 'Three moves ahead is still behind me.' },
  { id: 'vale',   name: 'Vale Ordo',       role: 'Dusk Cooper',       hair: '#1c2436', accent: '#ff5a3c', style: 'snap',   tone: 'ember',   taunt: 'When the Bell falls, I am already moving.' },
  { id: 'rho',    name: 'Rho Senn',        role: 'Star Tinker',       hair: '#141a2c', accent: '#ffcb45', style: 'boss',   tone: 'violet',  taunt: 'You climbed the ladder. I built it.' },
];

/** The rival at a campaign rung (0-based), looping the roster if the ladder is longer. */
export function rivalAt(rung) {
  return RIVALS[rung % RIVALS.length];
}

/** The AI's behaviour profile for a rival. */
export function styleOf(rival) {
  return rival.style;
}
