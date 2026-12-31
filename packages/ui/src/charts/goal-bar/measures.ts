import { type GlideChange, mixAmounts, mixNumbers } from '../../hooks/use-glide'
import { sumAmounts } from '../chart/amounts'
import type { DrawnBox } from '../chart/boxes'
import { type PlotSize, readAmountX } from '../chart/scale'

export interface Goal {
  name: string
  amount: number
  goal: number
  // What the amount was before, such as at the same time last year.
  earlier?: number | undefined
}

export interface MeasuredGoal extends Goal {
  // A goal of zero or less is no goal yet.
  hasGoal: boolean
  // Shares of the goal, where 1 is exactly the goal. Null without a goal, and
  // for something that is no number.
  share: number | null
  earlierShare: number | null
  // Zero once the goal is reached.
  left: number
  // Zero until the goal is passed.
  over: number
}

// Every row is drawn as a share of its own goal, so euros and visitors can
// stand below each other and all goals meet in one line.
export interface GoalMoment {
  shares: readonly number[]
  earlierShares: readonly number[]
  floor: number
  peak: number
}

interface GoalBarRequest {
  share: number
  top: number
  height: number
  size: PlotSize
}

interface PlacedGoalBar extends DrawnBox {
  // The bar is longer than the plot, and the drawing has to say so.
  isCut: boolean
}

// One row at 900% may not press all others flat.
const LONGEST_SHARE = 2
const LOWEST_SHARE = -1

export function measureGoals(goals: readonly Goal[]): MeasuredGoal[] {
  return goals.map(function measureGoal(goal) {
    const distance = sumAmounts([goal.goal, -goal.amount])

    return {
      ...goal,
      hasGoal: isRealGoal(goal.goal),
      share: divideByGoal(goal.amount, goal.goal),
      earlierShare: divideByGoal(goal.earlier, goal.goal),
      left: Math.max(0, distance),
      over: Math.max(0, -distance),
    }
  })
}

function isRealGoal(goal: number): boolean {
  return Number.isFinite(goal) && goal > 0
}

function divideByGoal(amount: number | undefined, goal: number): number | null {
  if (amount == null || Number.isFinite(amount) == false) {
    return null
  }

  if (isRealGoal(goal) == false) {
    return null
  }

  // 0.1 + 0.2 reaches a goal of 0.3, although a computer sees a little more.
  if (sumAmounts([goal, -amount]) == 0) {
    return 1
  }

  return amount / goal
}

export function describeGoalMoment(
  measuredGoals: readonly MeasuredGoal[],
): GoalMoment {
  const shares = measuredGoals.map(function readShare({ share }) {
    return share ?? 0
  })
  const earlierShares = measuredGoals.map(function readEarlier(measuredGoal) {
    return measuredGoal.earlierShare ?? 0
  })
  const lowest = Math.min(0, ...shares, ...earlierShares)
  const highest = Math.max(1, ...shares, ...earlierShares)

  return {
    shares,
    earlierShares,
    floor: Math.max(LOWEST_SHARE, lowest),
    peak: Math.min(LONGEST_SHARE, highest),
  }
}

export function mixGoalMoments({
  from,
  to,
  share,
}: GlideChange<GoalMoment>): GoalMoment {
  return {
    shares: mixAmounts({ from: from.shares, to: to.shares, share }),
    earlierShares: mixAmounts({
      from: from.earlierShares,
      to: to.earlierShares,
      share,
    }),
    floor: mixNumbers({ from: from.floor, to: to.floor, share }),
    peak: mixNumbers({ from: from.peak, to: to.peak, share }),
  }
}

export function placeGoalBar({
  share,
  top,
  height,
  size,
}: GoalBarRequest): PlacedGoalBar {
  const { floor = 0, peak } = size
  const shownShare = Math.min(peak, Math.max(floor, share))
  const zeroLine = readAmountX(0, size)
  const barEnd = readAmountX(shownShare, size)

  return {
    x: Math.min(zeroLine, barEnd),
    y: top,
    width: Math.abs(barEnd - zeroLine),
    height,
    isCut: shownShare != share,
  }
}

// 99.6% is not the whole goal, and 100.4% is more than it.
export function writeGoalShare(share: number): string {
  const percent = share * 100

  if (percent > 99 && percent < 100) {
    return '>99%'
  }

  if (percent > 100 && percent < 101) {
    return '>100%'
  }

  if (percent > 0 && percent < 1) {
    return '<1%'
  }

  if (percent < 0 && percent > -1) {
    return '-<1%'
  }

  return `${Math.round(percent)}%`
}
