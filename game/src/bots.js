// Pick a fraction of the available markup, reserving more capacity when scarce.
function adaptive(base, pressure) {
  return (s) => {
    const ratio = s.capacity / s.ordersLeft
    return Math.min(1, base + pressure * Math.max(0, 1 - ratio))
  }
}

function strategy(fraction) {
  return (state, random) => {
    const minimum = 3 * state.size + 1
    if (state.capacity < state.size || minimum > state.ceiling) return null
    const range = state.ceiling - minimum
    return minimum + Math.round(range * fraction(state, random))
  }
}

export const bots = {
  Sprint: strategy(() => 0),
  Marge: strategy(() => 0.94),
  Taktik: strategy(adaptive(0.28, 0.68)),
  'Taktik-2': strategy(adaptive(0.49, 0.48)),
  'Zufall-fix': strategy((state, random) => random())
}
