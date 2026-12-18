// The interactive game: it owns the current screen (title, duel, draft, outcome), routes input,
// advances the animations and draws the frame. main.js boots it; shots.js drives it for shots.
import { ENERGY, TABLE } from './config.js';
import { buildDeck } from './deck.js';
import { makeCampaign, currentRival, draftChoices, gradeFor, recordWin, recordLoss, takeDraft } from './campaign.js';
import { makeDuel, endTurn, flipHandCard, playCard, ward, snapBell, overburnBell } from './duel.js';
import { chainTotal } from './chain-rules.js';
import { CONTRACTS } from './contracts.js';
import { RELICS } from './relics.js';
import { RIVALS } from './rivals.js';
import { TONES } from './config.js';
import { ANIM } from './config.js';
import { advanceTween, makeTween } from './animations.js';
import { advanceFx, fxChain, fxDeal, fxFlip, fxWin, makeFx } from './fx.js';
import { drawDraft, drawOutcome, drawTitle } from './render-screens.js';
import { drawTable } from './render-table.js';

export const VERBS = [
  { verb: 'PLAY', number: '1 energy', consequence: 'add a card to the chain, the Bell tolls 1' },
  { verb: 'FLIP', number: '1 energy', consequence: 'swap the live end, dodge the NEXT bait' },
  { verb: 'WARD', number: '3 ward', consequence: 'absorb the THEN hit exactly' },
  { verb: 'SNAP', number: 'at Bell 0', consequence: 'steal the pot for a big blow' },
  { verb: 'OVERBURN', number: 'past 0', consequence: '+8 blow, lose life' },
  { verb: 'END', number: '0 energy', consequence: 'the rival answers, the round scores' },
];

export const COUNTS = { cards: 144, rivals: RIVALS.length, contracts: CONTRACTS.length, relics: RELICS.length, tones: TONES.length };

/** Create the game on a canvas. */
export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = Math.min(TABLE.width / 1024, TABLE.height / 640);
  const game = {
    ctx,
    canvas,
    screen: 'title',
    campaign: makeCampaign(7),
    deck: buildDeck(7),
    duel: null,
    draft: [],
    outcome: null,
    hover: -1,
    time: 0,
    last: 0,
    tweens: {},
    fx: makeFx(),
    chipRelics: RELICS.slice(0, 4),
    scale,
    advance(dt) {
      this.time += dt;
      for (const t of Object.values(this.tweens)) advanceTween(t, dt);
      advanceFx(this.fx, dt);
      if (this.duel) this.duel.fx = this.fx;
    },
    draw() {
      ctx.save();
      const sx = canvas.width / TABLE.width;
      const sy = canvas.height / TABLE.height;
      ctx.scale(sx, sy);
      ctx.clearRect(0, 0, TABLE.width, TABLE.height);
      if (this.screen === 'title') {
        drawTitle(ctx, { time: this.time, campaign: this.campaign, counts: COUNTS, verbs: VERBS });
      } else if (this.screen === 'duel' && this.duel) {
        const d = this.duel;
        d.chipRelics = this.chipRelics;
        const action = d.bell.value <= 0 && !d.bell.snapped
          ? 'SNAP \u2014 steal the pot, +' + (4 + d.bell.tolled) + ' blow'
          : `END TURN \u2014 chain ${chainTotal(d.chain)} lands`;
        drawTable(ctx, d, { time: this.time, hoverIndex: this.hover, actionText: action });
      } else if (this.screen === 'draft') {
        drawDraft(ctx, { choices: this.draft, handView: this.duel?.player.hand, time: this.time });
      } else if (this.screen === 'outcome' && this.outcome) {
        drawOutcome(ctx, { ...this.outcome, time: this.time });
      }
      ctx.restore();
    },
    startRun() {
      this.campaign = makeCampaign(7);
      this.beginDuel();
    },
    beginDuel() {
      const rival = currentRival(this.campaign);
      this.duel = makeDuel(this.campaign, rival, this.deck);
      this.duel.fx = this.fx;
      this.duel.player.hand.forEach((card, i) => fxDeal(this.fx, card, i));
      this.screen = 'duel';
      this.tweens.deal = makeTween(0.6);
    },
    /** Player input on the duel. */
    act(name, arg) {
      const d = this.duel;
      if (!d) return;
      if (name === 'play') {
        const before = d.chain.length;
        playCard(d, this.hover);
        if (d.chain.length > before) fxChain(this.fx, d.chain[d.chain.length - 1]);
      } else if (name === 'flip') {
        const card = d.player.hand[this.hover];
        flipHandCard(d, this.hover);
        if (card) fxFlip(this.fx, card);
      } else if (name === 'ward') ward(d);
      else if (name === 'snap') snapBell(d);
      else if (name === 'overburn') overburnBell(d);
      else if (name === 'end') {
        endTurn(d);
        d.player.hand.forEach((card, i) => fxDeal(this.fx, card, i));
        this.tweens.chain = makeTween(ANIM.chainSnap);
      }
      if (d.over) this.finishDuel();
    },
    finishDuel() {
      const d = this.duel;
      const grade = gradeFor(d.won ? Math.max(0, d.player.life - d.rivalState.life) : 0);
      if (d.won) {
        recordWin(this.campaign, grade, d.player.life);
        this.draft = draftChoices(this.campaign);
        this.screen = 'draft';
      } else {
        recordLoss(this.campaign);
        this.outcome = {
          won: false,
          winGrade: 'A',
          lossGrade: grade,
          score: this.campaign.score,
          margin: 0,
          rival: d.rival,
          keyCards: d.rivalState.discard.slice(-3),
          kept: this.campaign.shards,
        };
        this.screen = 'outcome';
        this.tweens.win = makeTween(1.2);
      }
    },
    takeReward(i) {
      const relic = this.draft[i];
      takeDraft(this.campaign, relic);
      this.chipRelics = [...this.campaign.relics.slice(0, 3), ...RELICS.filter((r) => !this.campaign.relics.includes(r))].slice(0, 4);
      if (this.campaign.rung >= RIVALS.length) {
        this.outcome = {
          won: true,
          winGrade: 'S',
          lossGrade: 'C',
          score: this.campaign.score,
          margin: 20,
          rival: RIVALS[RIVALS.length - 1],
          keyCards: [],
          reward: relic,
          kept: this.campaign.shards,
        };
        this.screen = 'outcome';
        this.tweens.win = makeTween(1.2);
      } else {
        this.beginDuel();
      }
    },
  };

  // keyboard
  window.addEventListener('keydown', (e) => {
    if (game.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) game.startRun();
    else if (game.screen === 'duel') {
      if (e.key === 'ArrowLeft') game.hover = Math.max(0, game.hover - 1);
      else if (e.key === 'ArrowRight') game.hover = Math.min((game.duel?.player.hand.length ?? 1) - 1, game.hover + 1);
      else if (e.key === 'Enter') game.act('play');
      else if (e.key === 'f' || e.key === 'F') game.act('flip');
      else if (e.key === 'w' || e.key === 'W') game.act('ward');
      else if (e.key === 's' || e.key === 'S') game.act('snap');
      else if (e.key === 'o' || e.key === 'O') game.act('overburn');
      else if (e.key === ' ') game.act('end');
    } else if (game.screen === 'draft') {
      const i = Number(e.key) - 1;
      if (i >= 0 && i < game.draft.length) game.takeReward(i);
    } else if (game.screen === 'outcome' && (e.key === 'r' || e.key === 'R')) {
      game.startRun();
    }
  });

  // pointer: hover a hand card, click it to play
  canvas.addEventListener('mousemove', (e) => {
    if (game.screen !== 'duel' || !game.duel) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * TABLE.width;
    const n = game.duel.player.hand.length;
    const step = 112 - 34;
    const totalW = 112 + (n - 1) * step;
    const x0 = Math.max(14, (512 - totalW) / 2 - 60);
    const i = Math.floor((x - x0) / step);
    game.hover = i >= 0 && i < n ? i : -1;
  });
  canvas.addEventListener('click', () => {
    if (game.screen === 'title') game.startRun();
    else if (game.screen === 'duel' && game.hover >= 0) game.act('play');
  });

  // the loop
  let raf = null;
  const frame = (t) => {
    const dt = Math.min(0.05, (t - game.last) / 1000 || 0);
    game.last = t;
    game.advance(dt);
    game.draw();
    raf = requestAnimationFrame(frame);
  };
  game.start = () => {
    if (raf === null) raf = requestAnimationFrame(frame);
  };
  return game;
}
