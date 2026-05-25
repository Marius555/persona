export function rollSlot<T extends { oddsPercent: number }>(slots: T[]): {
  slot: T
  index: number
} {
  const total = slots.reduce((s, x) => s + x.oddsPercent, 0)
  if (total <= 0) {
    return { slot: slots[0], index: 0 }
  }
  const roll = Math.random() * total
  let cum = 0
  for (let i = 0; i < slots.length; i++) {
    cum += slots[i].oddsPercent
    if (roll < cum) return { slot: slots[i], index: i }
  }
  return { slot: slots[slots.length - 1], index: slots.length - 1 }
}
