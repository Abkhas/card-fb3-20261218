// Shot states: real duel states for the screenshots, reached by letting the greedy bot play the
// game itself. Nothing is painted by hand: a shot is wherever the bot's real play stopped.
import { buildDeck } from './deck.js';
import { makeCampaign, currentRival, draftChoices, takeDraft } from './campaign.js';
import { makeDuel } from './duel.js';
import { botDraft, botMove } from './bot.js';
import { RELICS } from './relics.js';

/** A duel at a chosen rung, with the relics a run would hold by then. */
export function buildDuelForShot(seed = 7, rung = 0) {
  const campaign = makeCampaign(seed);
  campaign.rung = rung;
  // the relics and shards a bot run holds at this rung
  for (let i = 0; i < rung; i++) {
    const choices = draftChoices(campaign);
    takeDraft(campaign, botDraft(choices));
  }
  campaign.rung = rung;
  const deck = buildDeck(seed);
  const rival = currentRival(campaign);
  const duel = makeDuel(campaign, rival, deck);
  duel.chipRelics = RELICS.slice(rung % 12, (rung % 12) + 4);
  return { duel, campaign };
}

/**
 * Let the bot play until a target round, then part-way through that round (fraction of its
 * energy spent), so the shot is a genuine mid-round state.
 */
export function runBotToRound(duel, targetRound = 3, { fraction = 0.5 } = {}) {
  let guard = 0;
  while (!duel.over && duel.round < targetRound && guard < 300) {
    botMove(duel);
    guard += 1;
  }
  if (duel.over) return duel;
  const movesThisRound = Math.max(1, Math.round(fraction * 4));
  for (let i = 0; i < movesThisRound && duel.phase === 'player' && !duel.over; i++) {
    const move = botMove(duel);
    if (move === 'end') break;
  }
  // make the cover's mid-round moment rich: fill the chain to three links whenever the hand allows
  guard = 0;
  while (duel.chain.length < 3 && duel.phase === 'player' && !duel.over && guard < 20) {
    const before = duel.chain.length;
    botMove(duel);
    if (duel.chain.length === before) break;
    guard += 1;
  }
  return duel;
}
