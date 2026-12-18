# BELLFALL

![bot 12/12 rivals](https://img.shields.io/badge/bot-12%2F12%20rivals-45d97a)
![cards 144](https://img.shields.io/badge/cards-144-ffcb45)
![screens 4](https://img.shields.io/badge/screens-4-3cc8ff)

BELLFALL is a two-ended card duel against the Bell. Every card has a light end and a shadow
end printed inverted beneath it; exactly one end is live, marked by a gold frame, and one
FLIP swaps which. The rival telegraphs every move as NEXT (a bait with an exact number) then
THEN (the real hit), so each hand is a read: take the bait, flip to dodge it, ward to eat it,
or chain past it.

The Bell is one shared counter both duelists race. Each played card tolls it down; at zero
you SNAP to steal the pot, or OVERBURN for a huge blow at a cost to your own life.

- 144 cards, 12 named rivals, 36 contracts, 24 relics, 5 tones, a 12-rung campaign.
- Tones are told apart by colour AND shape, never by text alone.
- A greedy bot climbs the whole ladder: `node tools/verify.mjs`.

## Run

    node serve.ts            # http://localhost:8080
    node tools/verify.mjs    # the bot plays all twelve rivals
    node tools/shoot.mjs     # re-take the four screenshots (Chrome)

## Layout

- `game/index.html` – the page
- `game/src/main.js` – boot
- `game/src/game.js` – screen flow and input
- `game/src/duel.js` – the duel state machine
- `game/src/chain-rules.js` – how cards combine
- `game/src/bell-clock.js` – the shared clock
- `game/src/intent.js` – the NEXT/THEN telegraph
- `game/src/rival-ai.js` – the rival's choices
- `game/src/bot.js` – the greedy bot
- `game/src/render-*.js` – the table, cards, portraits, screens
- `main.ts` – hands the entry in

MIT licensed.
