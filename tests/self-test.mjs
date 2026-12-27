import assert from 'node:assert/strict'
import { bots } from '../game/src/bots.js'
import { duel, valid } from '../game/src/engine.js'
import { hash } from '../game/src/hash.js'

const names = Object.keys(bots)
for (let seed = 0; seed < 100; seed++) {
  for (const name of names) {
    const log = duel(seed, name, 'Zufall-fix')
    const repeat = duel(seed, name, 'Zufall-fix')
    assert.deepEqual(log, repeat)
    assert.equal(hash(log), hash(repeat))
    assert.equal(log.rounds.length, 60)
    const totals = [0, 0]
    let remaining
    for (const [i, r] of log.rounds.entries()) {
      if (i % 30 === 0) remaining = [24, 24]
      assert.equal(r.size, log.rounds[i % 30].size)
      assert.equal(r.ceiling, log.rounds[i % 30].ceiling)
      let best = Infinity, winner = null
      r.seats.forEach(({ bid, capacity, valid }, seat) => {
        assert.equal(valid, bid !== null)
        if (valid) {
          assert(Number.isInteger(bid) && bid > 3*r.size && bid <= r.ceiling && remaining[seat] >= r.size)
          if (bid < best) { best = bid; winner = seat }
        }
        if (seat === r.winner) remaining[seat] -= r.size
        assert(capacity >= 0 && capacity === remaining[seat])
      })
      assert.equal(r.winner, winner)
      if (winner !== null) totals[winner ^ r.leg] += best - 3*r.size
    }
    assert.deepEqual(log.totals, totals)
  }
}
for (const bid of [null, 6, 6.5, 9, '7']) assert(!valid(bid, { size: 2, ceiling: 8, capacity: 2 }))
console.log('500 deterministic duels passed')
