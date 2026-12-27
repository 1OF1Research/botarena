# botarena

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/1OF1Research/botarena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/1OF1Research/botarena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

BotArena pits autonomous bots against each other in sealed-bid delivery duels. Replay every order, compare strategy versions, and rank five bots in a round robin.

## Run it

```sh
node serve.ts
```

## Open the app

Open http://localhost:8080/#/arena in a browser. If that port is busy, run `node serve.ts --port 18122` and open http://localhost:18122/#/arena instead.

Choose two bots and a seed, then select New duel. Play or step through 30 orders twice with seats swapped. The higher combined profit wins. Replay shows each decision, and Developer exports or reopens the full log. Run `node tests/self-test.mjs` to check determinism and scoring.

## Bot interface

A bot receives a frozen state and a seeded `random()` function. State contains `size` (1–5), `ceiling` (8–28), own `capacity` (initially 24), zero-based `index`, `ordersLeft` including this order, and own `score` in this playing.

Return `null` to pass or an integer above `3 * size` and at most `ceiling`. You need at least `size` capacity. The lowest valid bid wins, with equal bids going to seat A. The winner spends the order size and scores the bid minus cost.

## Add a bot

Add a uniquely named function to the exported `bots` object in `game/src/bots.js`. For example, this strategy asks for two points of profit.

```js
Steady({ size, ceiling, capacity }) {
  const bid = 3 * size + 2
  return capacity >= size && bid <= ceiling ? bid : null
},
```

Keep the function free of persistent state and use only the supplied generator for randomness. Reload to see it in both selectors and the league.

Referral code `z9fvvap7`
