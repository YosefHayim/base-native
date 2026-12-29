import { keepBetween } from '../device/keep-between'
import { type GlideChange, mixAmounts, mixNumbers } from '../hooks/use-glide'
import type { DrawnBox } from './chart-boxes'
import { readBarGrowth } from './chart-places'
import { describeRangeScale } from './chart-range'
import { type PlotSize, readAmountY, type SeriesAmounts } from './chart-scale'
import {
  type ChartWindow,
  guessWidth,
  isSlotInSight,
  readCenterInWindow,
} from './chart-window'

export interface BarsMoment {
  amounts: SeriesAmounts
  // 0 stands the bars beside each other, 1 puts them on top of each other.
  stacking: number
  growth: number
  // 1 when every bar has its own amount written on it.
  naming: number
}

interface BarsRequest {
  moment: BarsMoment
  shownWindow: ChartWindow
  size: PlotSize
  gap: number
}

interface BarWidths {
  barWidth: number
  // From the start of one bar to the start of the next in its group.
  distance: number
}

interface WidthsRequest {
  slotWidth: number
  seriesCount: number
  stacking: number
  gap: number
}

export interface GroupBar extends DrawnBox {
  seriesIndex: number
  slot: number
}

export interface BarsRange {
  lowest: number
  highest: number
}

interface RangeRequest {
  amounts: SeriesAmounts
  shownWindow: ChartWindow
  isStacked: boolean
}

interface NamesRequest {
  shownWindow: ChartWindow
  plotWidth: number
  gap: number
  isStacked: boolean
  seriesCount: number
  longestAmount: string
}

const WIDEST_BAR = 28
const THINNEST_BAR = 1
const GROUP_SHARE = 0.72
const NAME_GAP = 6
// The highest bar ends below the top, so its number stays in the plot.
const ROOM_FOR_NAME = 1.1

export function readBarsRange({
  amounts,
  shownWindow,
  isStacked,
}: RangeRequest): BarsRange {
  const shownAmounts = amounts.map(function keepShown(seriesAmounts) {
    return seriesAmounts.slice(
      shownWindow.first,
      shownWindow.first + shownWindow.count,
    )
  })

  let ends = shownAmounts.flat()

  if (isStacked) {
    ends = listStacks(shownAmounts, shownWindow.count).flatMap(
      function readStackEnds({ above, below }) {
        return [above, below]
      },
    )
  }

  let lowest = 0
  let highest = 0

  // Math.min(...ends) fails with a very long list.
  for (const end of ends) {
    lowest = Math.min(lowest, end)
    highest = Math.max(highest, end)
  }

  return { lowest, highest }
}

export function describeBarsScale(
  { lowest, highest }: BarsRange,
  isNamed: boolean,
) {
  // A chart full of zeros still needs a scale.
  if (lowest == 0 && highest == 0) {
    return describeRangeScale({ lowest: 0, highest: 1 })
  }

  if (isNamed) {
    return describeRangeScale({
      lowest: lowest * ROOM_FOR_NAME,
      highest: highest * ROOM_FOR_NAME,
    })
  }

  return describeRangeScale({ lowest, highest })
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

    above += Math.max(0, amount)
    below += Math.min(0, amount)
  }

  return { above, below }
}

export function listStacks(amounts: SeriesAmounts, slotCount: number): Stack[] {
  const slots = Array.from({ length: slotCount }).keys()

  return Array.from(slots, function sumSlot(slot) {
    return sumStack(amounts, slot)
  })
}

interface StackSum {
  side: 'above' | 'below'
  amount: number
}

// One number at each end that a stack has. The difference between the two
// would stand on a bar of another height, and nobody could tell why.
export function listStackSums(amounts: SeriesAmounts, slot: number) {
  const { above, below } = sumStack(amounts, slot)
  const sums: StackSum[] = []

  if (above > 0 || below == 0) {
    sums.push({ side: 'above', amount: above })
  }

  if (below < 0) {
    sums.push({ side: 'below', amount: below })
  }

  return sums
}

export function mixBarsMoments({
  from,
  to,
  share,
}: GlideChange<BarsMoment>): BarsMoment {
  const amounts = to.amounts.map(function mixSeries(toAmounts, seriesIndex) {
    const fromAmounts = from.amounts[seriesIndex] ?? []

    return mixAmounts({ from: fromAmounts, to: toAmounts, share })
  })

  return {
    amounts,
    stacking: mixNumbers({ from: from.stacking, to: to.stacking, share }),
    growth: mixNumbers({ from: from.growth, to: to.growth, share }),
    naming: mixNumbers({ from: from.naming, to: to.naming, share }),
  }
}

function readBarWidths({
  slotWidth,
  seriesCount,
  stacking,
  gap,
}: WidthsRequest): BarWidths {
  const groupWidth = slotWidth * GROUP_SHARE

  // Many small bars stand closer together than a few wide ones.
  const barGap = Math.min(gap, groupWidth / seriesCount / 4)
  const roomForBars = groupWidth - barGap * (seriesCount - 1)
  const besideWidth = keepBarWidth(roomForBars / seriesCount)
  const stackedWidth = keepBarWidth(groupWidth)

  const barWidth = mixNumbers({
    from: besideWidth,
    to: stackedWidth,
    share: stacking,
  })

  return { barWidth, distance: (besideWidth + barGap) * (1 - stacking) }
}

function keepBarWidth(barWidth: number): number {
  return keepBetween(barWidth, THINNEST_BAR, WIDEST_BAR)
}

export function placeGroupedBars({
  moment,
  shownWindow,
  size,
  gap,
}: BarsRequest): GroupBar[] {
  const { amounts, stacking } = moment
  const seriesCount = amounts.length
  const { barWidth, distance } = readBarWidths({
    slotWidth: size.width / shownWindow.count,
    seriesCount,
    stacking,
    gap,
  })
  const groupWidth = barWidth + distance * (seriesCount - 1)

  return amounts.flatMap(function placeSeriesBars(seriesAmounts, seriesIndex) {
    const seriesBelow = amounts.slice(0, seriesIndex)
    const bars: GroupBar[] = []

    for (const [slot, amount] of seriesAmounts.entries()) {
      if (isSlotInSight(slot, shownWindow) == false) {
        continue
      }

      const growth = readBarGrowth({
        reach: moment.growth,
        slot: Math.max(0, slot - shownWindow.first),
        slotCount: shownWindow.count,
      })
      const center = readCenterInWindow({
        slot,
        shownWindow,
        plotWidth: size.width,
      })
      const startAmount = readStackStart(seriesBelow, slot, amount) * stacking
      const startY = readAmountY(startAmount * growth, size)
      const endY = readAmountY((startAmount + amount) * growth, size)

      bars.push({
        seriesIndex,
        slot,
        x: center - groupWidth / 2 + distance * seriesIndex,
        y: Math.min(startY, endY),
        width: barWidth,
        height: Math.abs(startY - endY),
      })
    }

    return bars
  })
}

function readStackStart(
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

// Only when the longest amount fits over every bar.
export function hasRoomForNames({
  shownWindow,
  plotWidth,
  gap,
  isStacked,
  seriesCount,
  longestAmount,
}: NamesRequest): boolean {
  const slotWidth = plotWidth / shownWindow.count
  const nameWidth = guessWidth(longestAmount) + NAME_GAP

  if (nameWidth > slotWidth) {
    return false
  }

  if (isStacked || seriesCount == 1) {
    return true
  }

  const { distance } = readBarWidths({
    slotWidth,
    seriesCount,
    stacking: 0,
    gap,
  })

  return nameWidth <= distance
}
