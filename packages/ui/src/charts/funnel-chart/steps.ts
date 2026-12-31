import { MISSING_AMOUNT } from '../chart/amounts'

export interface FunnelStep {
  name: string
  amount: number
}

export interface MeasuredStep extends FunnelStep {
  // Of everybody who came in at the first step.
  shareOfFirst: number
  // Of those who reached the step before. The first step has none.
  shareOfBefore: number | null
  lostBefore: number
}

interface FunnelNeck {
  center: number
  top: number
  bottom: number
  topWidth: number
  bottomWidth: number
}

export function measureSteps(steps: readonly FunnelStep[]): MeasuredStep[] {
  const firstKnownStep = steps.find(hasKnownAmount)

  return steps.map(function measureStep(step, index) {
    const stepBefore = steps[index - 1]
    const shareOfFirst = divide(step.amount, firstKnownStep?.amount ?? 0)

    if (
      stepBefore == null ||
      hasKnownAmount(stepBefore) == false ||
      hasKnownAmount(step) == false
    ) {
      return { ...step, shareOfFirst, shareOfBefore: null, lostBefore: 0 }
    }

    return {
      ...step,
      shareOfFirst,
      shareOfBefore: divide(step.amount, stepBefore.amount),
      lostBefore: Math.max(0, stepBefore.amount - step.amount),
    }
  })
}

function hasKnownAmount({ amount }: FunnelStep): boolean {
  return Number.isFinite(amount)
}

function divide(part: number, whole: number): number {
  if (whole <= 0) {
    return 0
  }

  return part / whole
}

// The step that keeps the smallest share of the people who reached it.
export function findBiggestDrop(
  steps: readonly MeasuredStep[],
): MeasuredStep | null {
  let biggestDrop: MeasuredStep | null = null
  let smallestShare = 1

  for (const step of steps) {
    const losesMore =
      step.lostBefore > 0 &&
      step.shareOfBefore != null &&
      step.shareOfBefore < smallestShare

    if (losesMore) {
      biggestDrop = step
      smallestShare = step.shareOfBefore ?? 1
    }
  }

  return biggestDrop
}

export function writeShare(share: number): string {
  const percent = share * 100

  if (Number.isFinite(percent) == false) {
    return MISSING_AMOUNT
  }

  if (percent > 0 && percent < 1) {
    return '<1%'
  }

  // Almost everybody is not everybody.
  if (percent < 100 && percent > 99) {
    return '>99%'
  }

  return `${Math.round(percent)}%`
}

export function writeNeckPath(neck: FunnelNeck): string {
  const { center, top, bottom } = neck
  const middle = (top + bottom) / 2
  const topHalf = neck.topWidth / 2
  const bottomHalf = neck.bottomWidth / 2
  const startTop = center - topHalf
  const startBottom = center - bottomHalf
  const endTop = center + topHalf
  const endBottom = center + bottomHalf

  return [
    `M ${startTop} ${top}`,
    `C ${startTop} ${middle} ${startBottom} ${middle} ${startBottom} ${bottom}`,
    `L ${endBottom} ${bottom}`,
    `C ${endBottom} ${middle} ${endTop} ${middle} ${endTop} ${top}`,
    'Z',
  ].join(' ')
}
