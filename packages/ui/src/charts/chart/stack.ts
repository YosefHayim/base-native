import type { SeriesAmounts } from './chart-scale'

export interface AmountRange {
  lowest: number
  highest: number
}

interface Stack {
  above: number
  below: number
}

// What was earned stacks up from zero, what was lost stacks down from it.
export function sumStack(amounts: SeriesAmounts, slot: number): Stack {
  let above = 0
  let below = 0

  for (const seriesAmounts of amounts) {
    const amount = seriesAmounts[slot] ?? 0

    // One amount that nobody knows doesn't spoil the rest of its stack.
    if (Number.isFinite(amount)) {
      above += Math.max(0, amount)
      below += Math.min(0, amount)
    }
  }

  return { above, below }
}

export function listStacks(amounts: SeriesAmounts, slotCount: number): Stack[] {
  const slots = Array.from({ length: slotCount }).keys()

  return Array.from(slots, function sumSlot(slot) {
    return sumStack(amounts, slot)
  })
}

export function readStackStart(
  seriesBelow: SeriesAmounts,
  slot: number,
  amount: number,
): number {
  const { above, below } = sumStack(seriesBelow, slot)

  if (amount < 0) {
    return below
  }

  return above
}

// From the lowest to the highest end of what is drawn. Zero is always in it.
export function readDrawnRange(
  amounts: SeriesAmounts,
  isStacked: boolean,
): AmountRange {
  const [firstAmounts = []] = amounts
  let ends = amounts.flat()

  if (isStacked) {
    ends = listStacks(amounts, firstAmounts.length).flatMap(
      function readStackEnds({ above, below }) {
        return [above, below]
      },
    )
  }

  let lowest = 0
  let highest = 0

  // Math.min(...ends) fails with a very long list.
  for (const end of ends) {
    if (Number.isFinite(end)) {
      lowest = Math.min(lowest, end)
      highest = Math.max(highest, end)
    }
  }

  return { lowest, highest }
}
