export type ApprovalValue = 'waiting' | 'approved' | 'declined' | 'expired'
export type ApprovalRisk = 'low' | 'medium' | 'high'

export interface ApprovalChange {
  label: string
  before?: string
  after?: string
}

export interface ApprovalLabels {
  hold: string
  pressAgain: string
  hint: string
  decline: string
  approved: string
  declined: string
  expired: string
  before: string
  after: string
}

export interface FingerPlace {
  pageX: number
  pageY: number
}

// Every row of the card has its mark in the same column.
export const RAIL_WIDTH = 36
export const RAIL_GAP = 12

const SLIDE_AWAY_DISTANCE = 48
const LONGEST_TICK = 0.14

// The more an approval can break, the longer it takes to give it.
export function pickHoldMilliseconds(risk: ApprovalRisk): number {
  switch (risk) {
    case 'low':
      return 800

    case 'medium':
      return 1300

    case 'high':
      return 2200
  }
}

export function countRiskBars(risk: ApprovalRisk): number {
  switch (risk) {
    case 'low':
      return 1

    case 'medium':
      return 2

    case 'high':
      return 3
  }
}

// The hold is shared out evenly: each change has its own part of the line, and
// its circle is ticked at the end of that part.
export function readLinePart(place: number, changeCount: number) {
  return { start: place / changeCount, end: (place + 1) / changeCount }
}

export function readTickPart(place: number, changeCount: number) {
  const { end } = readLinePart(place, changeCount)
  const tickLength = Math.min(LONGEST_TICK, 0.5 / changeCount)

  return { start: end - tickLength, end }
}

// After a no, or no answer at all, everything is still as it was before.
export function isNewValueInForce(value: ApprovalValue): boolean {
  return value == 'waiting' || value == 'approved'
}

export function describeChange(
  { label, before, after }: ApprovalChange,
  labels: ApprovalLabels,
): string {
  const parts = [label]

  if (before != null) {
    parts.push(`${labels.before}: ${before}`)
  }

  if (after != null) {
    parts.push(`${labels.after}: ${after}`)
  }

  return parts.join('. ')
}

export function hasSlidAway(start: FingerPlace, now: FingerPlace): boolean {
  const distance = Math.hypot(now.pageX - start.pageX, now.pageY - start.pageY)

  return distance > SLIDE_AWAY_DISTANCE
}
