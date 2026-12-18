// A one-duel trace for tuning: prints each round's numbers. Run: node tools/trace.mjs [rung] [seed]
import { buildDeck } from '../game/src/deck.js';
import { makeCampaign, currentRival } from '../game/src/campaign.js';
import { makeDuel } from '../game/src/duel.js';
import { botPlayDuel } from '../game/src/bot.js';

const rung = Number(process.argv[2] ?? 0);
const seed = Number(process.argv[3] ?? 7);
const deck = buildDeck(seed);
const campaign = makeCampaign(seed);
campaign.rung = rung;
const rival = currentRival(campaign);
const duel = makeDuel(campaign, rival, deck);
botPlayDuel(duel);
console.log(`rival ${rival.name} style ${rival.style}`);
console.log(duel.log.join('\n'));
console.log(`result: ${duel.won ? 'WIN' : 'LOSE'} player ${duel.player.life} rival ${duel.rivalState.life} round ${duel.round}`);
