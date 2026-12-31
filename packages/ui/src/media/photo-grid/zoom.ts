import type { GridLayout, PhotoGridPhoto } from './photo-grid-places'

export type ZoomStep = 'closer' | 'further'

interface ZoomPlace {
  x: number
  y: number
}

// How one of the two grids moves while the other takes over. Scale and shift
// run evenly from their first to their second amount.
export interface LayerMove {
  origin: ZoomPlace
  scale: [number, number]
  across: [number, number]
  down: [number, number]
}

export interface GridZoom {
  step: ZoomStep
  fromColumns: number
  fromSide: number
  toColumns: number
  toSide: number
  leaving: LayerMove
  arriving: LayerMove
  // Where the list has to be scrolled once the new grid has arrived.
  scrolledBy: number
}

interface ZoomQuestion<Photo extends PhotoGridPhoto> {
  from: GridLayout<Photo>
  to: GridLayout<Photo>
  anchorIndex: number
  scrolledBy: number
  windowHeight: number
}

// Fewer columns are closer.
export function pickNextColumns(
  columns: number,
  choices: readonly number[],
  step: ZoomStep,
): number | undefined {
  if (step == 'closer') {
    const fewer = choices.filter(function isFewer(choice) {
      return choice < columns
    })

    if (fewer.length == 0) {
      return undefined
    }

    return Math.max(...fewer)
  }

  const more = choices.filter(function isMore(choice) {
    return choice > columns
  })

  if (more.length == 0) {
    return undefined
  }

  return Math.min(...more)
}

// The photo under the fingers is the anchor. In both grids it is on the same
// spot and equally large all the time, so the two read as one that breathes.
export function planZoom<Photo extends PhotoGridPhoto>({
  from,
  to,
  anchorIndex,
  scrolledBy,
  windowHeight,
}: ZoomQuestion<Photo>): GridZoom {
  const start = readMiddle(from, anchorIndex)
  const goal = readMiddle(to, anchorIndex)

  const wantedScroll = goal.y - (start.y - scrolledBy)
  const furthestScroll = Math.max(to.height - windowHeight, 0)
  const nextScroll = Math.min(Math.max(wantedScroll, 0), furthestScroll)

  // The list itself scrolls only at the end, so until then the new grid is
  // moved by what is still missing.
  const missingScroll = scrolledBy - nextScroll
  const wayAcross = goal.x - start.x
  const wayDown = goal.y + missingScroll - start.y

  return {
    step: readStep(from.columns, to.columns),
    fromColumns: from.columns,
    fromSide: from.side,
    toColumns: to.columns,
    toSide: to.side,
    leaving: {
      origin: start,
      scale: [1, to.side / from.side],
      across: [0, wayAcross],
      down: [0, wayDown],
    },
    arriving: {
      origin: goal,
      scale: [from.side / to.side, 1],
      across: [-wayAcross, 0],
      down: [start.y - goal.y, missingScroll],
    },
    scrolledBy: nextScroll,
  }
}

// How far a pinch has come from one grid to the next, from 0 to 1.
export function readZoomShare(
  growth: number,
  fromSide: number,
  toSide: number,
): number {
  const share = (fromSide * growth - fromSide) / (toSide - fromSide)

  return Math.min(Math.max(share, 0), 1)
}

// Past the last choice the grid still gives a little and then springs back.
export function resistGrowth(growth: number): number {
  return growth ** 0.16
}

function readStep(fromColumns: number, toColumns: number): ZoomStep {
  if (toColumns < fromColumns) {
    return 'closer'
  }

  return 'further'
}

function readMiddle<Photo extends PhotoGridPhoto>(
  layout: GridLayout<Photo>,
  index: number,
): ZoomPlace {
  const placed = layout.photos[index]

  if (placed == null) {
    return { x: 0, y: 0 }
  }

  return {
    x: placed.left + layout.side / 2,
    y: placed.top + layout.side / 2,
  }
}
