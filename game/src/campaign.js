// The campaign: a ladder of twelve named rivals, a run's shards, relics and drafted deck, and
// the score. One run climbs the ladder; a lost duel ends the run.
import { DRAFT, GRADE } from './config.js';
import { RIVALS, rivalAt } from './rivals.js';
import { RELICS } from './relics.js';
import { makeRng } from './random.js';

export function makeCampaign(seed = 7) {
  return {
    seed,
    rung: 0,
    shards: 4,
    relics: [],
    deckAdds: [],
    wins: 0,
    streak: 0,
    livesLost: 0,
    score: 0,
    over: false,
  };
}

/** The rival on the current rung. */
export function currentRival(campaign) {
  return rivalAt(campaign.rung);
}

/** The grade for a won duel by the margin of life left. */
export function gradeFor(margin) {
  if (margin >= GRADE.s) return 'S';
  if (margin >= GRADE.a) return 'A';
  if (margin >= GRADE.b) return 'B';
  return 'C';
}

/** The reward draft's three choices for a won duel: relics not yet owned. */
export function draftChoices(campaign, rng = makeRng(campaign.seed + campaign.rung)) {
  const owned = new Set(campaign.relics.map((r) => r.id));
  const pool = RELICS.filter((r) => !owned.has(r.id));
  const picks = [];
  const used = new Set();
  while (picks.length < DRAFT.choices && picks.length < pool.length) {
    const r = pool[Math.floor(rng() * pool.length)];
    if (used.has(r.id)) continue;
    used.add(r.id);
    picks.push(r);
  }
  return picks;
}

/** Take a drafted relic and open the next rung. */
export function takeDraft(campaign, relic) {
  if (relic) campaign.relics.push(relic);
  campaign.rung += 1;
  return campaign;
}

/** Record a won duel: mark the ladder, add the score. */
export function recordWin(campaign, grade, lifeLeft) {
  campaign.wins += 1;
  campaign.streak += 1;
  const g = { S: 4, A: 3, B: 2, C: 1 }[grade] ?? 1;
  campaign.score += 100 * g + lifeLeft * 5 + campaign.rung * 25;
  campaign.shards += grade === 'S' ? 6 : grade === 'A' ? 4 : 2;
  return campaign;
}

/** Record a lost duel: the run ends. */
export function recordLoss(campaign) {
  campaign.streak = 0;
  campaign.over = true;
  return campaign;
}

export const CAMPAIGN_SIZE = { rivals: RIVALS.length };
