// The five tones: each one's colour and its glyph shape. Shape is drawn as a distinct silhouette
// (not a letter), so a tone reads by colour AND shape at thumbnail size, never by text alone.
import { PALETTE } from './config.js';

export const TONE_INFO = {
  ember: { colour: PALETTE.ember, shape: 'blade', label: 'Ember' },
  frost: { colour: PALETTE.frost, shape: 'moon', label: 'Frost' },
  verdant: { colour: PALETTE.verdant, shape: 'leaf', label: 'Verdant' },
  brass: { colour: PALETTE.brass, shape: 'sun', label: 'Brass' },
  violet: { colour: PALETTE.violet, shape: 'eye', label: 'Violet' },
};

/** The tone's band colour. */
export function toneColour(tone) {
  return TONE_INFO[tone]?.colour ?? PALETTE.muted;
}

/** The tone's glyph shape id, drawn by render-cards. */
export function toneShape(tone) {
  return TONE_INFO[tone]?.shape ?? 'dot';
}

/** The tone after this one in the wheel: a chain can follow the wheel or match exactly. */
export function nextTone(tone) {
  const i = ['ember', 'frost', 'verdant', 'brass', 'violet'].indexOf(tone);
  return ['ember', 'frost', 'verdant', 'brass', 'violet'][(i + 1) % 5];
}
