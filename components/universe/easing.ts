export function mix(from: number, to: number, amount: number): number {
  return from + (to - from) * amount
}

export function between(value: number, start = 0, end = 1): number {
  return Math.min(1, Math.max(0, (value - start) / (end - start)))
}

export function smooth(amount: number): number {
  return amount * amount * (3 - 2 * amount)
}
