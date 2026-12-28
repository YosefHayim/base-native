export type ResizableOrientation = 'horizontal' | 'vertical'

// The share of the panel before the handle, and how far it can go, in percent.
export interface SplitReach {
  percent: number
  smallest: number
  largest: number
}

interface SplitDirection {
  orientation: ResizableOrientation
  isRightToLeft: boolean
}

interface SplitKeyPress extends SplitDirection {
  key: string
  reach: SplitReach
}

export const STEP_PERCENT = 10

// Null for a key that does not move the split.
export function readKeyPercent({
  key,
  reach,
  orientation,
  isRightToLeft,
}: SplitKeyPress): number | null {
  const arrows = pickArrowKeys({ orientation, isRightToLeft })

  switch (key) {
    case arrows.smaller:
      return reach.percent - STEP_PERCENT

    case arrows.larger:
      return reach.percent + STEP_PERCENT

    case 'Home':
      return reach.smallest

    case 'End':
      return reach.largest

    default:
      return null
  }
}

// An iPhone says a number as its share of the way from the smallest to the
// largest, so a phone gets the size as words.
export function describeSplitSize(reach: SplitReach, platform: string) {
  const percent = Math.round(reach.percent)

  if (platform != 'web') {
    return { 'aria-valuetext': `${percent}%` }
  }

  return {
    'aria-valuemax': Math.round(reach.largest),
    'aria-valuemin': Math.round(reach.smallest),
    'aria-valuenow': percent,
  }
}

// Every press makes the panel one step larger. After the largest size it starts
// again at the smallest, so presses alone reach every step.
export function readPressPercent(reach: SplitReach): number {
  if (Math.round(reach.percent) >= Math.round(reach.largest)) {
    return reach.smallest
  }

  return reach.percent + STEP_PERCENT
}

// The arrows follow the line on the screen.
function pickArrowKeys({ orientation, isRightToLeft }: SplitDirection) {
  if (orientation == 'vertical') {
    return { smaller: 'ArrowUp', larger: 'ArrowDown' }
  }

  if (isRightToLeft) {
    return { smaller: 'ArrowRight', larger: 'ArrowLeft' }
  }

  return { smaller: 'ArrowLeft', larger: 'ArrowRight' }
}
