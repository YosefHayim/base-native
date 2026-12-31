import { sumAmounts } from '../chart/amounts'

export interface FlowPart {
  name: string
  amount: number
  // Instead of the color of its side.
  color?: string | undefined
}

export type FlowSide = 'in' | 'out'

// "turned" was below zero, so it belongs to the other side. "joined" holds the
// smallest parts together. "unknown" came without a number, so it has a name
// and no band. "balance" makes both sides equal.
export type FlowKind = 'plain' | 'turned' | 'joined' | 'unknown' | 'balance'

export interface FlowEntry {
  key: string
  side: FlowSide
  kind: FlowKind
  name: string
  amount: number
  color: string | undefined
  // The names behind a joined entry.
  joinedNames: readonly string[]
}

export interface Flow {
  entriesIn: readonly FlowEntry[]
  entriesOut: readonly FlowEntry[]
  moneyIn: number
  moneyOut: number
  // Both sides add up to it.
  total: number
}

export interface FlowNames {
  leftOver: string
  missing: string
  others: (count: number) => string
}

interface FlowRequest {
  sources: readonly FlowPart[]
  uses: readonly FlowPart[]
  // How many bands one side has at most.
  mostBands: number
  names: FlowNames
}

export interface PlacedBand {
  entry: FlowEntry
  // The room for its name, which is never too low for a finger.
  slotTop: number
  slotHeight: number
  // Where the band starts at its name.
  top: number
  thickness: number
  // Where it enters the whole in the middle.
  middleTop: number
}

interface BandRoom {
  total: number
  height: number
}

interface BandShape {
  nameEdge: number
  middleEdge: number
  top: number
  middleTop: number
  thickness: number
}

// How thick all the money together is.
export const WHOLE_THICKNESS = 160
const LOWEST_SLOT = 44
const SLOT_GAP = 8

export function describeFlow({
  sources,
  uses,
  mostBands,
  names,
}: FlowRequest): Flow {
  const entriesIn = [
    ...listPlainParts(sources, 'in'),
    ...listTurnedParts(uses, 'in'),
  ]
  const entriesOut = [
    ...listPlainParts(uses, 'out'),
    ...listTurnedParts(sources, 'out'),
  ]

  const moneyIn = sumEntries(entriesIn)
  const moneyOut = sumEntries(entriesOut)
  const total = Math.max(moneyIn, moneyOut)
  const difference = sumAmounts([moneyIn, -moneyOut])

  const shownIn = [
    ...joinSmallestEntries(entriesIn, mostBands, names),
    ...listUnknownParts(sources, 'in'),
  ]
  const shownOut = [
    ...joinSmallestEntries(entriesOut, mostBands, names),
    ...listUnknownParts(uses, 'out'),
  ]

  if (difference > 0) {
    shownOut.push(createBalance('out', names.leftOver, difference))
  }

  if (difference < 0) {
    shownIn.push(createBalance('in', names.missing, -difference))
  }

  return {
    entriesIn: shownIn,
    entriesOut: shownOut,
    moneyIn,
    moneyOut,
    total,
  }
}

function listPlainParts(
  parts: readonly FlowPart[],
  side: FlowSide,
): FlowEntry[] {
  const plainParts = parts.filter(function isNotBelowZero({ amount }) {
    return Number.isFinite(amount) && amount >= 0
  })

  return plainParts.map(function createPlainEntry({ name, amount, color }) {
    return {
      key: `${side}-plain-${name}`,
      side,
      kind: 'plain',
      name,
      amount,
      color,
      joinedNames: [],
    }
  })
}

// A cost below zero is money that came back, so it is drawn as money in.
function listTurnedParts(
  parts: readonly FlowPart[],
  side: FlowSide,
): FlowEntry[] {
  const partsBelowZero = parts.filter(function isBelowZero({ amount }) {
    return Number.isFinite(amount) && amount < 0
  })

  return partsBelowZero.map(function createTurnedEntry({
    name,
    amount,
    color,
  }) {
    return {
      key: `${side}-turned-${name}`,
      side,
      kind: 'turned',
      name,
      amount: Math.abs(amount),
      color,
      joinedNames: [],
    }
  })
}

function listUnknownParts(
  parts: readonly FlowPart[],
  side: FlowSide,
): FlowEntry[] {
  const partsWithoutNumber = parts.filter(function hasNoNumber({ amount }) {
    return Number.isFinite(amount) == false
  })

  return partsWithoutNumber.map(function createUnknownEntry({ name, color }) {
    return {
      key: `${side}-unknown-${name}`,
      side,
      kind: 'unknown',
      name,
      amount: 0,
      color,
      joinedNames: [],
    }
  })
}

function createBalance(
  side: FlowSide,
  name: string,
  amount: number,
): FlowEntry {
  return {
    key: `${side}-balance`,
    side,
    kind: 'balance',
    name,
    amount,
    color: undefined,
    joinedNames: [],
  }
}

// The large ones keep the order of the app. The rest is one band at the end.
function joinSmallestEntries(
  entries: readonly FlowEntry[],
  mostBands: number,
  names: FlowNames,
): FlowEntry[] {
  const [firstEntry] = entries

  if (firstEntry == null || entries.length <= mostBands) {
    return [...entries]
  }

  const largestFirst = [...entries].sort(
    function compareAmounts(first, second) {
      return second.amount - first.amount
    },
  )

  const largestEntries = new Set(largestFirst.slice(0, mostBands - 1))

  const ownEntries = entries.filter(function isLarge(entry) {
    return largestEntries.has(entry)
  })

  const smallEntries = entries.filter(function isSmall(entry) {
    return largestEntries.has(entry) == false
  })

  const joinedNames = smallEntries.map(function readName({ name }) {
    return name
  })

  const joinedEntry: FlowEntry = {
    key: `${firstEntry.side}-joined`,
    side: firstEntry.side,
    kind: 'joined',
    name: names.others(smallEntries.length),
    amount: sumEntries(smallEntries),
    color: undefined,
    joinedNames,
  }

  return [...ownEntries, joinedEntry]
}

function sumEntries(entries: readonly FlowEntry[]): number {
  const amounts = entries.map(function readAmount({ amount }) {
    return amount
  })

  return sumAmounts(amounts)
}

export function readShareOfWhole(amount: number, total: number): number {
  if (total <= 0) {
    return 0
  }

  return amount / total
}

function readThickness(entry: FlowEntry, total: number): number {
  return readShareOfWhole(entry.amount, total) * WHOLE_THICKNESS
}

function readSlotHeight(entry: FlowEntry, total: number): number {
  return Math.max(LOWEST_SLOT, readThickness(entry, total))
}

function readSideHeight(entries: readonly FlowEntry[], total: number): number {
  let height = Math.max(0, entries.length - 1) * SLOT_GAP

  for (const entry of entries) {
    height += readSlotHeight(entry, total)
  }

  return height
}

export function readFlowHeight({ entriesIn, entriesOut, total }: Flow): number {
  return Math.max(
    WHOLE_THICKNESS,
    readSideHeight(entriesIn, total),
    readSideHeight(entriesOut, total),
  )
}

// Both sides stand in the middle of the height, so no band is steeper than it
// has to be.
export function placeBands(
  entries: readonly FlowEntry[],
  { total, height }: BandRoom,
): PlacedBand[] {
  const placedBands: PlacedBand[] = []
  let slotTop = (height - readSideHeight(entries, total)) / 2
  let middleTop = (height - WHOLE_THICKNESS) / 2

  for (const entry of entries) {
    const thickness = readThickness(entry, total)
    const slotHeight = readSlotHeight(entry, total)
    const top = slotTop + (slotHeight - thickness) / 2

    placedBands.push({
      entry,
      slotTop,
      slotHeight,
      top,
      thickness,
      middleTop,
    })

    slotTop += slotHeight + SLOT_GAP
    middleTop += thickness
  }

  return placedBands
}

export function writeBandPath({
  nameEdge,
  middleEdge,
  top,
  middleTop,
  thickness,
}: BandShape): string {
  if (thickness <= 0) {
    return ''
  }

  const halfway = (nameEdge + middleEdge) / 2
  const bottom = top + thickness
  const middleBottom = middleTop + thickness

  return [
    `M ${nameEdge} ${top}`,
    `C ${halfway} ${top} ${halfway} ${middleTop} ${middleEdge} ${middleTop}`,
    `L ${middleEdge} ${middleBottom}`,
    `C ${halfway} ${middleBottom} ${halfway} ${bottom} ${nameEdge} ${bottom}`,
    'Z',
  ].join(' ')
}

// What a reader should see first: money that is missing or left over, and
// otherwise the largest thing it was spent on.
export function pickFirstEntry({
  entriesIn,
  entriesOut,
}: Flow): FlowEntry | null {
  const balance = [...entriesIn, ...entriesOut].find(function isBalance({
    kind,
  }) {
    return kind == 'balance'
  })

  if (balance != null) {
    return balance
  }

  let largestEntry: FlowEntry | null = null

  for (const entry of entriesOut) {
    if (largestEntry == null || entry.amount > largestEntry.amount) {
      largestEntry = entry
    }
  }

  return largestEntry
}
