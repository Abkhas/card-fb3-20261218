// Bot proof: the greedy bot climbs the whole campaign against all twelve rivals. Prints each
// rival's result, the final deck counts and the score. Run: node tools/verify.mjs
import { buildDeck } from '../game/src/deck.js';
import { makeCampaign, currentRival, draftChoices, gradeFor, recordWin, recordLoss, takeDraft } from '../game/src/campaign.js';
import { makeDuel } from '../game/src/duel.js';
import { botDraft, botPlayDuel } from '../game/src/bot.js';
import { RELICS } from '../game/src/relics.js';
import { CONTRACTS } from '../game/src/contracts.js';
import { RIVALS } from '../game/src/rivals.js';

const deck = buildDeck(7);
const campaign = makeCampaign(7);
const lines = [];
let wins = 0;
let losses = 0;

for (let rung = 0; rung < RIVALS.length; rung++) {
  const rival = currentRival(campaign);
  const duel = makeDuel(campaign, rival, deck);
  duel.campaignRelics = campaign.relics.map((r) => r.id);
  botPlayDuel(duel);
  const margin = duel.won ? duel.player.life - duel.rivalState.life : -(duel.rivalState.life - duel.player.life);
  if (duel.won) {
    wins++;
    const grade = gradeFor(Math.max(0, margin));
    recordWin(campaign, grade, duel.player.life);
    const choices = draftChoices(campaign);
    takeDraft(campaign, botDraft(choices));
    lines.push(`rung ${String(rung + 1).padStart(2)} ${rival.name.padEnd(14)} WON  ${grade}  life ${duel.player.life} vs ${duel.rivalState.life}  round ${duel.round}`);
  } else {
    losses++;
    recordLoss(campaign);
    lines.push(`rung ${String(rung + 1).padStart(2)} ${rival.name.padEnd(14)} LOST      life ${duel.player.life} vs ${duel.rivalState.life}  round ${duel.round}`);
  }
}

console.log(lines.join('\n'));
console.log('');
console.log(`BOT ${wins}/${RIVALS.length} rivals  (losses ${losses})`);
console.log(`final deck: ${deck.length} cards · ${RELICS.length} relics · ${RIVALS.length} rivals · ${CONTRACTS.length} contracts · 5 tones`);
console.log(`relics drafted: ${campaign.relics.length}  score ${campaign.score}  shards ${campaign.shards}`);
process.exitCode = wins === RIVALS.length ? 0 : 1;
