import { keepKnownAmounts } from '../chart/amounts'

export type TrendDirection = 'up' | 'down' | 'flat'

export type GoodDirection = 'up' | 'down'

export type TrendTone = 'good' | 'bad' | 'neutral'

export interface Trend {
  direction: TrendDirection
  // The change against the first amount: 0.5 is half of it. Null when it
  // started at zero, because nothing can be compared with zero.
  share: number | null
}

export function readTrend(amounts: readonly number[]): Trend {
  const knownAmounts = keepKnownAmounts(amounts)
  const firstAmount = knownAmounts.at(0) ?? 0
  const lastAmount = knownAmounts.at(-1) ?? 0
  const change = lastAmount - firstAmount
  const direction = readDirection(change)

  if (direction == 'flat') {
    return { direction, share: 0 }
  }

  if (firstAmount == 0) {
    return { direction, share: null }
  }

  return { direction, share: change / Math.abs(firstAmount) }
}

function readDirection(change: number): TrendDirection {
  if (change > 0) {
    return 'up'
  }

  if (change < 0) {
    return 'down'
  }

  return 'flat'
}

export function pickTrendTone(
  direction: TrendDirection,
  goodDirection: GoodDirection,
): TrendTone {
  if (direction == 'flat') {
    return 'neutral'
  }

  if (direction == goodDirection) {
    return 'good'
  }

  return 'bad'
}

// The arrow beside it tells the direction, so the number needs no sign.
export function writeTrendShare(share: number | null): string {
  if (share == null) {
    return ''
  }

  const percent = Math.abs(share) * 100

  if (percent == 0 || percent >= 100) {
    return `${Math.round(percent)}%`
  }

  return `${percent.toFixed(1)}%`
}
