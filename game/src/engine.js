import { bots } from './bots.js'

function generator(seed) {
  let x = 2166136261
  for (const c of String(seed)) x = Math.imul(x ^ c.codePointAt(0), 16777619)
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    return x / 4294967296
  }
}

export function valid(bid, { size, ceiling, capacity }) {
  return Number.isInteger(bid) && bid > 3 * size && bid <= ceiling && capacity >= size
}

export function duel(seed, first, second) {
  seed = String(seed)
  const random = generator(seed)
  const players = [first, second]
  const orders = Array.from({ length: 30 }, () => ({
    size: 1 + Math.floor(random() * 5),
    ceiling: 8 + Math.floor(random() * 21)
  }))
  const totals = [0, 0]
  const rounds = [0, 1].flatMap(leg => {
    const capacity = [24, 24], score = [0, 0]
    return orders.map((order, index) => {
      const seats = [0, 1].map(i => {
        const state = { ...order, capacity: capacity[i], score: score[i], index, ordersLeft: 30 - index }
        const name = players[i ^ leg]
        const bid = bots[name](Object.freeze(state), random)
        return { name, bid, valid: valid(bid, state) }
      })
      const [a, b] = seats
      const winner = a.valid && (!b.valid || a.bid <= b.bid) ? 0 : b.valid ? 1 : null
      const rule = winner === null ? 'No valid bid' : !a.valid || !b.valid ? 'Only valid bid'
        : a.bid === b.bid ? 'Equal bids · Seat A priority' : 'Lowest valid bid'
      const profit = winner === null ? 0 : seats[winner].bid - 3 * order.size
      if (winner !== null) {
        capacity[winner] -= order.size
        score[winner] += profit
        totals[winner ^ leg] += profit
      }
      seats.forEach((s, i) => Object.assign(s, { capacity: capacity[i], score: score[i] }))
      return { leg, index, ...order, seats, winner, rule, profit }
    })
  })
  return { seed, players, rounds, totals, winner: totals[0] === totals[1] ? null : Number(totals[1] > totals[0]) }
}
