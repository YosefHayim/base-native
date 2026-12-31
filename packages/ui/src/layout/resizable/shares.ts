// The sums of a resizable group: how much of the row each panel gets.
import type { SplitReach } from './resizable-steps'

export interface PanelAsk {
  defaultSize: number | null
  minSize: number
}

export interface PanelSize {
  percent: number
  minSize: number
}

export interface GroupLayout {
  panelKeys: readonly string[]
  panelSizes: readonly PanelSize[]
}

export interface HandlePlace {
  leadingIndex: number
  trailingIndex: number
}

interface SplitPair {
  leadingPercent: number
  trailingPercent: number
}

interface SplitDrag extends HandlePlace {
  panelSizes: readonly PanelSize[]
  deltaPercent: number
}

interface SplitClamp extends SplitPair {
  leadingMin: number
  trailingMin: number
  pairSum: number
}

const FULL_PERCENT = 100

export function readDeltaPercent(
  pixelDelta: number,
  freeLength: number,
): number {
  if (freeLength == 0) {
    return 0
  }

  return (pixelDelta / freeLength) * FULL_PERCENT
}

function addNumber(total: number, amount: number): number {
  return total + amount
}

function sumNumbers(amounts: readonly number[]): number {
  return amounts.reduce(addNumber, 0)
}

function addMissingDefault(total: number, ask: PanelAsk): number {
  if (ask.defaultSize == null) {
    return total + 1
  }

  return total
}

function countMissingDefaults(asks: readonly PanelAsk[]): number {
  return asks.reduce(addMissingDefault, 0)
}

function addExplicitSize(total: number, ask: PanelAsk): number {
  const defaultSize = ask.defaultSize

  if (defaultSize == null) {
    return total
  }

  return total + defaultSize
}

function sumExplicitSizes(asks: readonly PanelAsk[]): number {
  return asks.reduce(addExplicitSize, 0)
}

function shareEvenPercents(panelCount: number): readonly number[] {
  if (panelCount == 0) {
    return []
  }

  const evenPercent = FULL_PERCENT / panelCount

  function readEvenPercent(): number {
    return evenPercent
  }

  return Array.from({ length: panelCount }, readEvenPercent)
}

function scaleToFullPercent(asks: readonly PanelAsk[]): readonly number[] {
  const explicitSum = sumExplicitSizes(asks)

  if (explicitSum == 0) {
    return shareEvenPercents(asks.length)
  }

  function scaleAsk(ask: PanelAsk): number {
    const defaultSize = ask.defaultSize

    if (defaultSize == null) {
      return 0
    }

    return (defaultSize / explicitSum) * FULL_PERCENT
  }

  return asks.map(scaleAsk)
}

function shareLeftoverPercents(
  asks: readonly PanelAsk[],
  explicitSum: number,
  missingCount: number,
): readonly number[] {
  const leftover = FULL_PERCENT - explicitSum
  const eachMissing = leftover / missingCount

  function readPercent(ask: PanelAsk): number {
    const defaultSize = ask.defaultSize

    if (defaultSize == null) {
      return eachMissing
    }

    return defaultSize
  }

  return asks.map(readPercent)
}

function assignRawPercents(asks: readonly PanelAsk[]): readonly number[] {
  const missingCount = countMissingDefaults(asks)

  if (missingCount == 0) {
    return scaleToFullPercent(asks)
  }

  const explicitSum = sumExplicitSizes(asks)

  if (explicitSum > FULL_PERCENT) {
    return scaleToFullPercent(asks)
  }

  return shareLeftoverPercents(asks, explicitSum, missingCount)
}

function listDeficits(
  percents: readonly number[],
  asks: readonly PanelAsk[],
): readonly number[] {
  function readDeficit(percent: number, panelIndex: number): number {
    const ask = asks[panelIndex]

    if (ask == null) {
      return 0
    }

    const gap = ask.minSize - percent

    const isAboveMin = gap <= 0

    if (isAboveMin) {
      return 0
    }

    return gap
  }

  return percents.map(readDeficit)
}

function listSlacks(
  percents: readonly number[],
  asks: readonly PanelAsk[],
): readonly number[] {
  function readSlack(percent: number, panelIndex: number): number {
    const ask = asks[panelIndex]

    if (ask == null) {
      return 0
    }

    const room = percent - ask.minSize

    const isAtMin = room <= 0

    if (isAtMin) {
      return 0
    }

    return room
  }

  return percents.map(readSlack)
}

function liftPercentsToMinSize(
  percents: readonly number[],
  asks: readonly PanelAsk[],
): readonly number[] {
  const deficits = listDeficits(percents, asks)
  const slacks = listSlacks(percents, asks)
  const totalDeficit = sumNumbers(deficits)
  const totalSlack = sumNumbers(slacks)

  const isAlreadyFitting = totalDeficit == 0

  if (isAlreadyFitting) {
    return percents
  }

  if (totalSlack == 0) {
    return percents
  }

  const moved = Math.min(totalDeficit, totalSlack)

  function liftOne(percent: number, panelIndex: number): number {
    const deficit = deficits[panelIndex] ?? 0
    const slack = slacks[panelIndex] ?? 0

    if (deficit > 0) {
      const share = (deficit / totalDeficit) * moved

      return percent + share
    }

    if (slack > 0) {
      const share = (slack / totalSlack) * moved

      return percent - share
    }

    return percent
  }

  return percents.map(liftOne)
}

function sharePanelPercents(asks: readonly PanelAsk[]): readonly number[] {
  if (asks.length == 0) {
    return []
  }

  const rawPercents = assignRawPercents(asks)

  return liftPercentsToMinSize(rawPercents, asks)
}

export function createPanelSizes(
  asks: readonly PanelAsk[],
): readonly PanelSize[] {
  const percents = sharePanelPercents(asks)

  function pairSize(ask: PanelAsk, panelIndex: number): PanelSize {
    const percent = percents[panelIndex]

    if (percent == null) {
      return { percent: 0, minSize: ask.minSize }
    }

    return { percent, minSize: ask.minSize }
  }

  return asks.map(pairSize)
}

// Panels that stay keep their shares of each other, and a new one asks for its
// own size or an even share.
export function reshareSizes(
  heldLayout: GroupLayout,
  panelKeys: readonly string[],
  asks: readonly PanelAsk[],
): readonly PanelSize[] {
  const evenPercent = FULL_PERCENT / asks.length

  const nextAsks = asks.map(function keepHeldShare(ask, panelIndex) {
    const panelKey = panelKeys[panelIndex] ?? ''
    const heldIndex = heldLayout.panelKeys.indexOf(panelKey)
    const heldSize = heldLayout.panelSizes[heldIndex]

    if (heldSize != null) {
      return { defaultSize: heldSize.percent, minSize: ask.minSize }
    }

    if (ask.defaultSize == null) {
      return { defaultSize: evenPercent, minSize: ask.minSize }
    }

    return ask
  })

  return createPanelSizes(nextAsks)
}

export function readSplitReach(
  panelSizes: readonly PanelSize[],
  { leadingIndex, trailingIndex }: HandlePlace,
): SplitReach {
  const leading = panelSizes[leadingIndex]
  const trailing = panelSizes[trailingIndex]

  // A handle at the edge has nothing to share.
  if (leading == null || trailing == null) {
    return { percent: 0, smallest: 0, largest: 0 }
  }

  return {
    percent: leading.percent,
    smallest: leading.minSize,
    largest: leading.percent + trailing.percent - trailing.minSize,
  }
}

function clampSplit(clamp: SplitClamp): SplitPair {
  if (clamp.leadingPercent < clamp.leadingMin) {
    return {
      leadingPercent: clamp.leadingMin,
      trailingPercent: clamp.pairSum - clamp.leadingMin,
    }
  }

  if (clamp.trailingPercent < clamp.trailingMin) {
    return {
      leadingPercent: clamp.pairSum - clamp.trailingMin,
      trailingPercent: clamp.trailingMin,
    }
  }

  return {
    leadingPercent: clamp.leadingPercent,
    trailingPercent: clamp.trailingPercent,
  }
}

function replaceSplitPair(
  panelSizes: readonly PanelSize[],
  { leadingIndex, trailingIndex }: HandlePlace,
  pair: SplitPair,
): readonly PanelSize[] {
  function replaceOne(panelSize: PanelSize, panelIndex: number): PanelSize {
    if (panelIndex == leadingIndex) {
      return { percent: pair.leadingPercent, minSize: panelSize.minSize }
    }

    if (panelIndex == trailingIndex) {
      return { percent: pair.trailingPercent, minSize: panelSize.minSize }
    }

    return panelSize
  }

  return panelSizes.map(replaceOne)
}

export function slideSplit(drag: SplitDrag): readonly PanelSize[] {
  if (drag.deltaPercent == 0) {
    return drag.panelSizes
  }

  const leading = drag.panelSizes[drag.leadingIndex]
  const trailing = drag.panelSizes[drag.trailingIndex]

  if (leading == null) {
    return drag.panelSizes
  }

  if (trailing == null) {
    return drag.panelSizes
  }

  const pairSum = leading.percent + trailing.percent
  const minSum = leading.minSize + trailing.minSize

  if (pairSum < minSum) {
    return drag.panelSizes
  }

  const pair = clampSplit({
    leadingPercent: leading.percent + drag.deltaPercent,
    trailingPercent: trailing.percent - drag.deltaPercent,
    leadingMin: leading.minSize,
    trailingMin: trailing.minSize,
    pairSum,
  })

  return replaceSplitPair(drag.panelSizes, drag, pair)
}
