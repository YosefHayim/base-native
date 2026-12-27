import type { ReactNode } from 'react'

// Every amount here is a whole number of cents, so no cent can get lost.

export interface OrderLine {
  id: string
  title: string
  // A size or a color.
  description?: string
  quantity?: number
  // The cents for one of them.
  price: number
  // A picture before the words.
  media?: ReactNode
}

export interface OrderDiscount {
  id: string
  label: string
  // The cents it takes off, above zero.
  savings: number
  // For a coupon that stopped working: it takes nothing off.
  invalid?: boolean
}

export interface OrderAmounts {
  lines: readonly OrderLine[]
  discounts?: readonly OrderDiscount[] | undefined
  // Zero is free. Null is not known yet, and is not counted.
  delivery?: number | null | undefined
  tax?: number | undefined
  // The prices already hold the tax, so it is not added again.
  taxIncluded?: boolean | undefined
}

export type OrderPartKind = 'lines' | 'discount' | 'delivery' | 'tax'

export interface OrderPart {
  id: string
  kind: OrderPartKind
  // Only a discount has a name of its own.
  label?: string
  // Null is not known yet.
  cents: number | null
}

export interface OrderChange {
  cents: number
  changedParts: readonly OrderPart[]
}

export function readLineCents({ price, quantity = 1 }: OrderLine): number {
  return Math.round(price * quantity)
}

export function countPieces(lines: readonly OrderLine[]): number {
  let pieces = 0

  for (const { quantity = 1 } of lines) {
    pieces += quantity
  }

  return pieces
}

// What stands between the lines and the total. The total is the sum of these
// and of nothing else.
export function listOrderParts({
  lines,
  discounts = [],
  delivery,
  tax,
  taxIncluded = false,
}: OrderAmounts): readonly OrderPart[] {
  let linesCents = 0

  for (const line of lines) {
    linesCents += readLineCents(line)
  }

  const parts: OrderPart[] = [
    { id: 'lines', kind: 'lines', cents: linesCents },
    ...listDiscounts(discounts, linesCents),
  ]

  if (delivery !== undefined) {
    parts.push({
      id: 'delivery',
      kind: 'delivery',
      cents: roundCents(delivery),
    })
  }

  if (tax != null && taxIncluded == false) {
    parts.push({ id: 'tax', kind: 'tax', cents: Math.round(tax) })
  }

  return parts
}

export function readPartsTotal(parts: readonly OrderPart[]): number {
  let total = 0

  for (const { cents } of parts) {
    total += cents ?? 0
  }

  return total
}

// The same total as the order summary shows, for the button that pays it.
export function readOrderTotal(amounts: OrderAmounts): number {
  const parts = listOrderParts(amounts)

  return readPartsTotal(parts)
}

// What a developer should hear about. The sums stay safe either way.
export function listAmountMistakes({
  lines,
  discounts = [],
}: OrderAmounts): readonly string[] {
  const mistakes: string[] = []

  for (const line of lines) {
    if (readLineCents(line) < 0) {
      mistakes.push(`The line "${line.title}" costs less than zero.`)
    }
  }

  for (const { label, savings } of discounts) {
    if (savings < 0) {
      mistakes.push(`"${label}" has savings below zero. Nothing is taken off.`)
    }
  }

  return mistakes
}

// Why the total is another one now, or null when it is the same.
export function explainChange(
  partsBefore: readonly OrderPart[],
  partsNow: readonly OrderPart[],
): OrderChange | null {
  const cents = readPartsTotal(partsNow) - readPartsTotal(partsBefore)

  if (cents == 0) {
    return null
  }

  const goneParts = partsBefore.filter(function isGone(part) {
    return hasPart(partsNow, part.id) == false
  })

  const changedParts = [...partsNow, ...goneParts].filter(
    function hasOtherCents(part) {
      return (
        readPartCents(partsBefore, part.id) != readPartCents(partsNow, part.id)
      )
    },
  )

  return { cents, changedParts }
}

// Discounts take from what the things cost. Together they never take more, so a
// large voucher can't turn an order into money for the customer.
function listDiscounts(
  discounts: readonly OrderDiscount[],
  linesCents: number,
): readonly OrderPart[] {
  const validDiscounts = discounts.filter(function isStillValid(discount) {
    return !discount.invalid
  })
  let centsLeft = Math.max(linesCents, 0)

  return validDiscounts.map(function takeOff({ id, label, savings }) {
    const wantedCents = Math.max(Math.round(savings), 0)
    const takenCents = Math.min(wantedCents, centsLeft)

    centsLeft -= takenCents

    return {
      id: `discount-${id}`,
      kind: 'discount',
      label,
      cents: 0 - takenCents,
    }
  })
}

function roundCents(cents: number | null): number | null {
  if (cents == null) {
    return null
  }

  return Math.round(cents)
}

function hasPart(parts: readonly OrderPart[], partId: string): boolean {
  return parts.some(function isSamePart(part) {
    return part.id == partId
  })
}

function readPartCents(parts: readonly OrderPart[], partId: string): number {
  const foundPart = parts.find(function isSamePart(part) {
    return part.id == partId
  })

  return foundPart?.cents ?? 0
}
