import type { ToastEdge } from '../use-swipe-away'

interface PiledToast {
  id: string
  height: number
  // A toast on its way doesn't cover the others yet, and a leaving one no longer.
  isCovering: boolean
}

interface ToastPile {
  // The newest last.
  toasts: readonly PiledToast[]
  edge: ToastEdge
  width: number
  gap: number
  // Under a mouse or the focus the toasts stand one after the other.
  isSpread: boolean
}

// How a toast stands in the pile, seen from the place where the front one is.
export interface PilePlace {
  id: string
  depth: number
  shift: number
  acrossScale: number
  downScale: number
  wordsShare: number
  isSeen: boolean
}

const MOST_SEEN = 3
const STEP_UP = 8
const STEP_IN = 10
// Not to be seen, but the screen reader of an iPhone skips what isn't there.
const COVERED_WORDS = 0.02

// The newest toast lies in front. Those behind it look out above it, a little
// narrower each time, and are as high as the front one.
export function placeToasts(pile: ToastPile): PilePlace[] {
  const { toasts, edge, width, gap, isSpread } = pile
  const front = findFrontToast(toasts)

  return toasts.map(function placeToast({ id, height }, order) {
    const toastsInFront = toasts.slice(order + 1).filter(isCovering)
    const depth = toastsInFront.length
    const isAlone = depth == 0 || front == null || height == 0

    if (isAlone) {
      return {
        id,
        depth,
        shift: 0,
        acrossScale: 1,
        downScale: 1,
        wordsShare: 1,
        isSeen: true,
      }
    }

    if (isSpread) {
      let way = 0

      for (const { height: heightInFront } of toastsInFront) {
        way += heightInFront + gap
      }

      return {
        id,
        depth,
        shift: turnToEdge(way, edge),
        acrossScale: 1,
        downScale: 1,
        wordsShare: 1,
        isSeen: true,
      }
    }

    // It gets smaller around its middle, so its middle has to move as well.
    const middleToMiddle = turnToEdge((front.height - height) / 2, edge)

    return {
      id,
      depth,
      shift: middleToMiddle - depth * STEP_UP,
      acrossScale:
        Math.max(width - depth * STEP_IN * 2, 1) / Math.max(width, 1),
      downScale: front.height / height,
      wordsShare: COVERED_WORDS,
      isSeen: depth < MOST_SEEN,
    }
  })
}

export function findFrontToast(
  toasts: readonly PiledToast[],
): PiledToast | undefined {
  // Until the first one has arrived, it holds the place open.
  return toasts.findLast(isCovering) ?? toasts.at(-1)
}

export function readSpreadHeight({ toasts, gap }: ToastPile): number {
  const covering = toasts.filter(isCovering)
  let spreadHeight = 0

  for (const { height } of covering) {
    spreadHeight += height
  }

  return spreadHeight + Math.max(covering.length - 1, 0) * gap
}

function isCovering(toast: PiledToast): boolean {
  return toast.isCovering
}

// Away from the edge is down at the top of the screen, and up at the bottom.
function turnToEdge(way: number, edge: ToastEdge): number {
  if (edge == 'top') {
    return way
  }

  return -way
}
