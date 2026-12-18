// Intent: every rival move is telegraphed as NEXT (the bait) then THEN (the real hit), both with
// exact numbers, so the player can read and counter it. The bait punishes the obvious play; the
// counter is printed with it: FLIP to avoid the bait, WARD to eat it, CHAIN past it.

/** One telegraphed intent: the rival, the bait, the hit, and the counter. */
export function makeIntent({ rival, next, then, counter }) {
  return { rival, next, then, counter };
}

/** The bait move: punishes the obvious play with an exact number. */
export function baitIntent(rival, turn) {
  const bait = 2 + (turn % 2);
  const hit = 3 + (turn % 3);
  return makeIntent({
    rival: rival.name,
    next: { kind: 'halve', amount: bait, text: `NEXT bait: your blow halved, +${bait} ward` },
    then: { kind: 'hit', amount: hit, text: `THEN hits ${hit}` },
    counter: `FLIP to dodge the bait or WARD ${bait} to eat it`,
  });
}

/** A plain hit intent, no bait: the rival just winds up. */
export function hitIntent(rival, turn) {
  const hit = 3 + (turn % 3);
  return makeIntent({
    rival: rivenName(rival),
    next: { kind: 'hit', amount: hit, text: `NEXT hits ${hit}` },
    then: { kind: 'hit', amount: hit + 2, text: `THEN hits ${hit + 2}` },
    counter: `WARD ${hit} or CHAIN past it`,
  });
}

function rivenName(rival) {
  return rival.name;
}

/** The one-line banner text for an intent, as drawn on the cover. */
export function intentBanner(intent) {
  return `${intent.rival}: ${intent.next.text} \u2014 ${intent.then.text}`;
}
