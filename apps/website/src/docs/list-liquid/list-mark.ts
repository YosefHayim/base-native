import {
  createRestingMarker,
  isMarkerStill,
  type MarkerPose,
  type MarkerStrength,
  moveMarker,
  readMarkerBox,
  readRestingGoal,
} from 'touchmade/moving-marker-shape'

export interface RowPlace {
  top: number
  height: number
}

interface MarkMove {
  place: RowPlace
  strength: MarkerStrength
  seconds: number
}

export type ListMark = ReturnType<typeof createListMark>

// Going down makes it narrower, but never by more than this.
const MOST_THINNING = 8

const OPENING_SHARE = 0.4

// When the mouse is several rows ahead, the same movement plays faster.
const HURRY_FOR_A_ROW = 0.45
const MOST_ROWS_BEHIND = 5

// The one highlight of the list. It moves with the same springs as the mark in
// tabs and choice groups, but writes only a transform for each picture.
export function createListMark(node: HTMLElement) {
  // A list that is still hidden has no width yet, so it is read again later.
  let width = node.offsetWidth
  let pose: MarkerPose | null = null

  // Without a place before, it opens out of the middle of its row.
  function appear({ top, height }: RowPlace) {
    const openingHeight = height * OPENING_SHARE
    const openingTop = top + (height - openingHeight) / 2

    pose = createRestingMarker(
      readRestingGoal({ left: openingTop, width: openingHeight }, false),
    )
  }

  function rest(place: RowPlace) {
    pose = createRestingMarker(readGoal(place))
    draw('calm')
  }

  // It answers whether it has arrived.
  function move({ place, strength, seconds }: MarkMove): boolean {
    const { top, height } = place

    if (pose == null) {
      appear(place)
    }

    if (pose == null) {
      return true
    }

    const goal = readGoal(place)

    const wayLeft = Math.abs(readMiddleOf(pose) - (top + height / 2))
    const rowsBehind = Math.min(wayLeft / height, MOST_ROWS_BEHIND)
    const hurry = 1 + Math.max(rowsBehind - 1, 0) * HURRY_FOR_A_ROW

    pose = moveMarker({ pose, goal, strength, seconds: seconds * hurry })

    if (isMarkerStill(pose, goal)) {
      rest(place)

      return true
    }

    draw(strength)

    return false
  }

  // While the list scrolls, it stays under the mouse that doesn't move.
  function stayInPlace(scrolledBy: number) {
    if (pose == null) {
      return
    }

    pose.left.at += scrolledBy
    pose.right.at += scrolledBy
    draw('calm')
  }

  function draw(strength: MarkerStrength) {
    if (width == 0) {
      width = node.offsetWidth
    }

    // Dividing by no width would make the browser refuse the whole place.
    if (pose == null || width == 0) {
      return
    }

    const box = readMarkerBox({ pose, thickness: width, strength })
    const thinnedBy = Math.min(Math.max(width - box.height, 0), MOST_THINNING)
    const widthShare = 1 - thinnedBy / width

    node.style.transform = `translateY(${box.left}px) scaleX(${widthShare})`
    node.style.setProperty('--mark-height', String(box.width))
  }

  function show(isShown: boolean) {
    node.setAttribute('data-shown', String(isShown))

    if (isShown == false) {
      pose = null
    }
  }

  function showCurrent(isOnCurrent: boolean) {
    node.setAttribute('data-current', String(isOnCurrent))
  }

  function readMiddle(): number | null {
    if (pose == null) {
      return null
    }

    return readMiddleOf(pose)
  }

  return { rest, move, stayInPlace, show, showCurrent, readMiddle }
}

function readMiddleOf({ left, right }: MarkerPose): number {
  return (left.at + right.at) / 2
}

function readGoal({ top, height }: RowPlace) {
  return readRestingGoal({ left: top, width: height }, false)
}
