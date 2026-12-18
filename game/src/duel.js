// The duel: the state machine one fight runs. Each round both sides build a chain on the shared
// Bell; the higher total wins the round and deals the difference. The rival's move is telegraphed
// as NEXT (bait) then THEN (hit) with exact numbers. Every action is a pure function on the state,
// so the bot, the renderer and the shots all drive the same code.

import { DUEL, ENERGY, HAND, VITALS } from './config.js';
import { makeBell, toll, canSnap, snap, overburn, bellPot } from './bell-clock.js';
import { canChain, chainTotal, isChain } from './chain-rules.js';
import { flipCard, livePip } from './card.js';
import { baitIntent, hitIntent } from './intent.js';
import { makeRng, shuffle } from './random.js';
import { chooseRivalMove } from './rival-ai.js';

/** Build a duel between the player and a rival for a campaign run. */
export function makeDuel(campaign, rival, deck, seed = campaign.seed) {
  const rng = makeRng(seed + campaign.rung * 31);
  const shuffled = shuffle([...deck], rng);
  const rivalDeck = shuffled.slice(0, 20);
  const playerDeck = shuffled.slice(20);
  const hand = playerDeck.splice(0, HAND.playerMax);
  const duel = {
    rival,
    rng,
    round: 1,
    phase: 'player', // 'player' | 'rival' | 'over'
    bell: makeBell(),
    campaignRelics: campaign.relics.map((r) => r.id),
    player: { life: VITALS.playerStart, ward: 0, energy: ENERGY.perRound, deck: playerDeck, hand, discard: [] },
    rivalState: { life: VITALS.rivalStart, ward: 0, hand: rivalDeck.splice(0, HAND.rivalMax), deck: rivalDeck, discard: [] },
    chain: [],
    rivalChain: [],
    intent: baitIntent(rival, 1),
    roundFlips: 0,
    roundWards: 0,
    roundResults: [],
    log: [],
    stats: {
      bestChain: 0, bestBlow: 0, flips: 0, wardsUsed: 0, played: 0, roundsLost: 0, roundsWon: 0,
      exactOne: false, wheelChain: false, pipChain: false, tookBait: false, dodgedBait: false,
      wared: 0, bellZero: false, snapped: false, overburned: false, bestCard: 0, handFull: false,
    },
    won: false,
    margin: 0,
    over: false,
  };
  if (duel.campaignRelics.includes('tally')) duel.bell.value = Math.max(1, duel.bell.value - 2);
  return duel;
}

function pushLog(duel, text) {
  duel.log.push(text);
  if (duel.log.length > 40) duel.log.shift();
}

/** Play a card from the hand into the chain: tolls the Bell, adds the card. */
export function playCard(duel, index) {
  if (duel.phase !== 'player') return duel;
  const card = duel.player.hand[index];
  if (!card || !canChain(duel.chain, card) || duel.player.energy <= 0) return duel;
  duel.player.hand.splice(index, 1);
  duel.player.energy -= 1;
  duel.chain.push(card);
  duel.bell = toll(duel.bell);
  duel.stats.played += 1;
  const last = duel.chain[duel.chain.length - 2];
  if (last) {
    if (livePip(card) === livePip(last) + 1) duel.stats.pipChain = true;
    else duel.stats.wheelChain = true;
  }
  duel.stats.bestChain = Math.max(duel.stats.bestChain, duel.chain.length);
  duel.stats.bestCard = Math.max(duel.stats.bestCard, livePip(card));
  pushLog(duel, `You play ${card.name.origin} (${livePip(card)}).`);
  return duel;
}

/** FLIP a hand card: swaps its live end, costs energy, and dodges the NEXT bait this round. */
export function flipHandCard(duel, index) {
  if (duel.phase !== 'player') return duel;
  const card = duel.player.hand[index];
  if (!card) return duel;
  const free = duel.campaignRelics.includes('spur') || (duel.campaignRelics.includes('mirror') && duel.stats.flips === 0);
  if (!free && duel.player.energy < ENERGY.flipCost) return duel;
  if (!free) duel.player.energy -= ENERGY.flipCost;
  duel.player.hand[index] = flipCard(card);
  duel.stats.flips += 1;
  duel.roundFlips += 1;
  if (duel.campaignRelics.includes('needle')) duel.rivalState.life = Math.max(0, duel.rivalState.life - 2);
  pushLog(duel, `You FLIP ${card.name.origin}.`);
  return duel;
}

/** WARD: spend one energy for ward; it absorbs the rival's THEN hit. */
export function ward(duel) {
  if (duel.phase !== 'player' || duel.player.energy <= 0) return duel;
  duel.player.energy -= 1;
  const gain = 3 + (duel.campaignRelics.includes('sump') ? 2 : 0);
  duel.player.ward += gain;
  duel.stats.wardsUsed += 1;
  duel.stats.wared += gain;
  duel.roundWards += 1;
  pushLog(duel, `You WARD ${gain}.`);
  return duel;
}

/** SNAP the Bell at 0: steal the pot for a big blow. */
export function snapBell(duel) {
  if (duel.phase !== 'player' || !canSnap(duel.bell)) return duel;
  const bonus = duel.campaignRelics.includes('coin') ? 3 : 0;
  const pot = bellPot(duel.bell) + bonus;
  duel.bell = snap(duel.bell);
  duel.stats.snapped = true;
  duel.stats.bellZero = true;
  duel.rivalState.life = Math.max(0, duel.rivalState.life - pot);
  duel.stats.bestBlow = Math.max(duel.stats.bestBlow, pot);
  pushLog(duel, `You SNAP the Bell for ${pot}.`);
  return duel;
}

/** OVERBURN: push past 0 for a huge blow at a cost to yourself. */
export function overburnBell(duel) {
  if (duel.phase !== 'player' || duel.bell.value > 0) return duel;
  const anchor = duel.campaignRelics.includes('anchor');
  const ash = duel.campaignRelics.includes('ash');
  const { bell, selfDamage } = overburn(duel.bell, 1);
  duel.bell = bell;
  const hit = 8 + bell.tolled;
  duel.rivalState.life = Math.max(0, duel.rivalState.life - hit);
  if (!anchor) duel.player.life = Math.max(0, duel.player.life - (ash ? selfDamage - 1 : selfDamage));
  duel.stats.overburned = true;
  duel.stats.bestBlow = Math.max(duel.stats.bestBlow, hit);
  pushLog(duel, `You OVERBURN for ${hit}.`);
  return duel;
}

/** End the player's go: the rival answers, the round is scored, the next round opens. */
export function endTurn(duel) {
  if (duel.phase !== 'player') return duel;
  const playerBlow = chainTotal(duel.chain);
  if (duel.chain.length > 0) {
    duel.stats.bestBlow = Math.max(duel.stats.bestBlow, playerBlow);
    if (isChain(duel.chain)) duel.stats.bestChain = Math.max(duel.stats.bestChain, duel.chain.length);
  }
  duel.player.discard.push(...duel.chain);
  duel.chain = [];
  duel.phase = 'rival';
  resolveRival(duel, playerBlow);
  return duel;
}

/** The rival's answer and the round's scoring. */
function resolveRival(duel, playerBlow) {
  const { rivalState, rival, intent } = duel;

  // The rival builds its chain, at most 2 links, by its style.
  let links = 0;
  while (links < 2 && rivalState.hand.length > 0) {
    const move = chooseRivalMove(duel);
    if (move.kind === 'play' && move.index >= 0) {
      const card = rivalState.hand.splice(move.index, 1)[0];
      duel.rivalChain.push(card);
      duel.bell = toll(duel.bell);
      links += 1;
      continue;
    }
    if (move.kind === 'flip' && move.index >= 0) {
      rivalState.hand[move.index] = flipCard(rivalState.hand[move.index]);
      links += 1;
      continue;
    }
    if (move.kind === 'ward' && rivalState.ward < 6) {
      rivalState.ward += 2;
      links += 1;
      continue;
    }
    break;
  }

  // The bait: a halve NEXT cuts the player's chain unless the player flipped this round.
  let mine = playerBlow;
  if (intent?.next?.kind === 'halve' && duel.roundFlips === 0) {
    mine = Math.floor(mine / 2);
    duel.stats.tookBait = true;
    pushLog(duel, `${rival.name}'s bait halves your blow to ${mine}.`);
  } else if (intent?.next?.kind === 'halve') {
    duel.stats.dodgedBait = true;
    pushLog(duel, `You dodge the bait.`);
  }

  // The THEN hit is reduced by the player's ward.
  const thenHit = intent?.then?.amount ?? 0;
  const absorbed = Math.min(duel.player.ward, thenHit);
  const thenDealt = thenHit - absorbed;
  duel.player.ward -= absorbed;

  const rivalBlow = chainTotal(duel.rivalChain) + thenDealt;
  rivalState.discard.push(...duel.rivalChain);
  duel.rivalChain = [];

  // The Bell at 0: the rival may snap the pot.
  if (canSnap(duel.bell) && duel.rng() < 0.55) {
    const pot = bellPot(duel.bell);
    duel.bell = snap(duel.bell);
    duel.player.life = Math.max(0, duel.player.life - pot);
    pushLog(duel, `${rival.name} SNAPS the Bell for ${pot}.`);
  }

  // Score the round: the higher total deals the difference.
  if (mine > rivalBlow) {
    const dmg = mine - rivalBlow;
    rivalState.life = Math.max(0, rivalState.life - dmg);
    duel.stats.roundsWon += 1;
    if (dmg === 1) duel.stats.exactOne = true;
    duel.roundResults.push({ round: duel.round, won: true, mine, theirs: rivalBlow, dmg });
    pushLog(duel, `Round ${duel.round}: you ${mine} vs ${rivalBlow}, deal ${dmg}.`);
  } else if (rivalBlow > mine) {
    const dmg = rivalBlow - mine;
    duel.player.life = Math.max(0, duel.player.life - dmg);
    duel.stats.roundsLost += 1;
    duel.roundResults.push({ round: duel.round, won: false, mine, theirs: rivalBlow, dmg });
    pushLog(duel, `Round ${duel.round}: you ${mine} vs ${rivalBlow}, take ${dmg}.`);
  } else {
    duel.roundResults.push({ round: duel.round, won: null, mine, theirs: rivalBlow, dmg: 0 });
    pushLog(duel, `Round ${duel.round}: tied at ${mine}.`);
  }

  if (duel.player.life <= 0 || rivalState.life <= 0) finish(duel);
  else if (duel.round >= DUEL.maxRounds) finish(duel);
  else nextRound(duel);
}

function nextRound(duel) {
  duel.round += 1;
  duel.player.energy = ENERGY.perRound;
  duel.player.ward = 0;
  duel.roundFlips = 0;
  duel.roundWards = 0;
  drawTo(duel.player, HAND.playerMax);
  drawTo(duel.rivalState, HAND.rivalMax);
  duel.intent = duel.round % 2 === 0 ? baitIntent(duel.rival, duel.round) : hitIntent(duel.rival, duel.round);
  duel.phase = 'player';
}

function drawTo(side, max) {
  while (side.hand.length < max && side.deck.length > 0) side.hand.push(side.deck.shift());
}

/** Close the duel and grade it. */
function finish(duel) {
  duel.over = true;
  duel.phase = 'over';
  duel.won = duel.rivalState.life <= 0 || duel.player.life > duel.rivalState.life;
  duel.margin = duel.won ? duel.player.life : -duel.rivalState.life;
  duel.stats.handFull = duel.player.hand.length >= HAND.playerMax;
}
