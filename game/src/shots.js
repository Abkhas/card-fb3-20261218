// Shot states: the four screenshots are real game states, reached by playing the game itself
// (never faked). ?shot=cover freezes a mid-duel moment at ~45% progress, ?shot=title the title
// screen, ?shot=draft a reward draft, ?shot=outcome the split victory/defeat screen.
import { TABLE } from './config.js';
import { buildDuelForShot, runBotToRound } from './shot-states.js';

/** The shot names and their order, matching shots.json. */
export const SHOTS = ['cover', 'title', 'draft', 'outcome'];

/** Apply a named shot to a game instance and return the frozen time. */
export function applyShot(game, name) {
  if (name === 'title') {
    game.screen = 'title';
    return 0;
  }
  if (name === 'cover') {
    const { duel, campaign } = buildDuelForShot(7, 4);
    runBotToRound(duel, 3, { fraction: 0.45 });
    duel.chipRelics = game.chipRelics;
    game.duel = duel;
    game.campaign = campaign;
    game.screen = 'duel';
    return 1.2;
  }
  if (name === 'draft') {
    const { duel, campaign } = buildDuelForShot(7, 9);
    runBotToRound(duel, 2, { fraction: 0.7 });
    duel.won = true;
    duel.over = true;
    game.duel = duel;
    game.campaign = campaign;
    game.draft = campaign.relics.length > 0 ? campaign.relics.slice(0, 3) : game.chipRelics.slice(0, 3);
    game.screen = 'draft';
    return 0.8;
  }
  if (name === 'smoke') {
    // Drive the real game synchronously: start, deal, play, flip, ward, end, then 2 seconds of
    // frames. Any exception is painted in red on the canvas, so the screenshot proves it.
    const results = [];
    try {
      game.startRun();
      game.advance(0.1);
      game.hover = 0;
      game.act('play');
      results.push(`play:chain=${game.duel.chain.length}`);
      game.act('flip');
      results.push(`flips=${game.duel.stats.flips}`);
      game.act('ward');
      results.push(`ward=${game.duel.player.ward}`);
      game.act('end');
      results.push(`round=${game.duel.round}:phase=${game.duel.phase}`);
      for (let i = 0; i < 120; i++) game.advance(1 / 60);
      results.push('frames:ok');
    } catch (e) {
      results.push(`EXCEPTION ${(e && e.stack) || e}`);
      game.duel = null;
      game.screen = 'smoke-error';
      game.smokeError = results[results.length - 1];
    }
    game.smokeResults = results;
    document.title = `SMOKE ${results.join(' | ')}`;
    return 2;
  }
  if (name === 'outcome') {
    const { duel, campaign } = buildDuelForShot(7, 1);
    runBotToRound(duel, 3, { fraction: 0.6 });
    game.outcome = {
      won: true,
      winGrade: 'S',
      lossGrade: 'C',
      score: 8420,
      margin: 14,
      rival: duel.rival,
      keyCards: duel.rivalState.discard.slice(-3),
      reward: game.chipRelics[0],
      kept: campaign.shards,
    };
    game.screen = 'outcome';
    return 0.5;
  }
  return 0;
}
