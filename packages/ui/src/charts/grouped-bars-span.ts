import type { ChartWindow } from './chart-window'

// The first and the last place that is shown, counted from 0.
export interface BarsSpan {
  first: number
  last: number
}

export type SpanPart = 'first' | 'last' | 'both'

interface SpanMove {
  span: BarsSpan
  part: SpanPart
  // How many places the finger has gone. It may stand between two.
  moved: number
  slotCount: number
}

interface GrabbedPlace {
  touched: number
  startEdge: number
  endEdge: number
}

const GRIP_REACH = 26

export function keepSpan(
  span: BarsSpan | undefined,
  slotCount: number,
): BarsSpan {
  const lastSlot = Math.max(0, slotCount - 1)

  if (span == null) {
    return { first: 0, last: lastSlot }
  }

  const first = keepBetween(span.first, 0, lastSlot)
  const last = keepBetween(span.last, first, lastSlot)

  return { first, last }
}

export function toWindow({ first, last }: BarsSpan): ChartWindow {
  return { first, count: last - first + 1 }
}

// An end stops at the other end, so at least one place stays. The whole span
// keeps its length and stops at the ends of the chart.
export function moveSpan({ span, part, moved, slotCount }: SpanMove): BarsSpan {
  const lastSlot = slotCount - 1

  switch (part) {
    case 'first':
      return { ...span, first: keepBetween(span.first + moved, 0, span.last) }

    case 'last':
      return {
        ...span,
        last: keepBetween(span.last + moved, span.first, lastSlot),
      }

    case 'both': {
      const kept = keepBetween(moved, -span.first, lastSlot - span.last)

      return { first: span.first + kept, last: span.last + kept }
    }
  }
}

export function roundSpan({ first, last }: BarsSpan): BarsSpan {
  return { first: Math.round(first), last: Math.round(last) }
}

// The nearest end when the finger is close to one, otherwise the whole span.
export function pickGrabbedPart({
  touched,
  startEdge,
  endEdge,
}: GrabbedPlace): SpanPart {
  const toStart = Math.abs(touched - startEdge)
  const toEnd = Math.abs(touched - endEdge)
  const isInside = touched > startEdge && touched < endEdge

  // A short span keeps a middle that can be held.
  const inwardReach = Math.min(GRIP_REACH, (endEdge - startEdge) / 3)
  let reach = GRIP_REACH

  if (isInside) {
    reach = inwardReach
  }

  if (Math.min(toStart, toEnd) > reach) {
    return 'both'
  }

  if (toStart < toEnd) {
    return 'first'
  }

  return 'last'
}

export function readKeyMove(key: string, isRightToLeft: boolean) {
  let stepRight = 1

  if (isRightToLeft) {
    stepRight = -1
  }

  switch (key) {
    case 'ArrowRight':
      return stepRight

    case 'ArrowLeft':
      return -stepRight

    case 'ArrowUp':
      return 1

    case 'ArrowDown':
      return -1

    case 'Home':
      return Number.NEGATIVE_INFINITY

    case 'End':
      return Number.POSITIVE_INFINITY
  }

  return null
}

function keepBetween(place: number, least: number, most: number): number {
  return Math.min(most, Math.max(least, place))
}
