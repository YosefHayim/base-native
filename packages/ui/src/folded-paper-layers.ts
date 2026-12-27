// Decides which panels are painted together, so that near paper covers far
// paper and a phone gets only a few paths.

export interface SeenPoint {
  x: number
  y: number
  // Bigger is closer to the eye. It changes evenly across a flat panel.
  closeness: number
}

export interface SeenPanel {
  points: readonly SeenPoint[]
  // Panels with the same tone look the same and may share one path.
  tone: number
}

export interface Layer<Panel> {
  tone: number
  panels: Panel[]
}

interface MeasuredPanel<Panel> {
  panel: Panel
  tone: number
  points: readonly SeenPoint[]
  first: SeenPoint
  left: number
  right: number
  top: number
  bottom: number
  // How closeness changes to the right and down.
  slopeX: number
  slopeY: number
  // The panels that must be painted before this one.
  behind: MeasuredPanel<Panel>[]
  inFront: MeasuredPanel<Panel>[]
  isPainted: boolean
}

// Paper that lies closer together than this may be painted in any order.
const SAME_CLOSENESS = 0.0004
const EDGE_MARGIN = 0.02
// Too thin on the screen to see, in sheet units.
const THINNEST_AREA = 60

export function layPanels<Panel extends SeenPanel>(
  panels: readonly Panel[],
  mostLayers: number,
): Layer<Panel>[] {
  const measuredPanels = measurePanels(panels)

  findPanelsBehind(measuredPanels)

  const layers: Layer<Panel>[] = []
  let waiting = measuredPanels.filter(isSeen)

  for (const covered of measuredPanels) {
    covered.isPainted = waiting.includes(covered) == false
  }

  while (waiting.length > 0) {
    const nextLayer = pickLargestLayer(waiting)

    for (const measured of nextLayer) {
      measured.isPainted = true
    }

    addLayer(layers, nextLayer, mostLayers)

    waiting = waiting.filter(function isStillWaiting(measured) {
      return measured.isPainted == false
    })
  }

  return layers
}

// In a folded form most of the paper is under other paper. Paint only what a few
// points of the panel can still see.
function isSeen<Panel>(measured: MeasuredPanel<Panel>): boolean {
  const { points, inFront } = measured
  let middleX = 0
  let middleY = 0

  for (const point of points) {
    middleX += point.x / points.length
    middleY += point.y / points.length
  }

  function isOpen(x: number, y: number): boolean {
    const isCovered = inFront.some(function covers(panel) {
      return isInside(panel, x, y)
    })

    return isCovered == false
  }

  const hasOpenCorner = points.some(function isCornerOpen(point) {
    const wayX = point.x - middleX
    const wayY = point.y - middleY

    return (
      isOpen(middleX + wayX * 0.85, middleY + wayY * 0.85) ||
      isOpen(middleX + wayX * 0.4, middleY + wayY * 0.4)
    )
  })

  return hasOpenCorner || isOpen(middleX, middleY)
}

function addLayer<Panel extends SeenPanel>(
  layers: Layer<Panel>[],
  measuredPanels: readonly MeasuredPanel<Panel>[],
  mostLayers: number,
) {
  const tone = measuredPanels[0]?.tone ?? 0

  const panels = measuredPanels.map(function readPanel(measured) {
    return measured.panel
  })

  const lastLayer = layers.at(-1)

  // Out of paths: the last few panels share the top one.
  if (lastLayer != null && layers.length == mostLayers) {
    lastLayer.panels.push(...panels)

    return
  }

  layers.push({ tone, panels })
}

// Of all panels with nothing left behind them, the most that look the same.
function pickLargestLayer<Panel extends SeenPanel>(
  waiting: readonly MeasuredPanel<Panel>[],
): MeasuredPanel<Panel>[] {
  const readyByTone = new Map<number, MeasuredPanel<Panel>[]>()
  let largest: MeasuredPanel<Panel>[] = []

  for (const measured of waiting) {
    const isReady = measured.behind.every(function isDone(panelBehind) {
      return panelBehind.isPainted
    })

    if (isReady) {
      const sameTone = readyByTone.get(measured.tone) ?? []

      sameTone.push(measured)
      readyByTone.set(measured.tone, sameTone)

      if (sameTone.length > largest.length) {
        largest = sameTone
      }
    }
  }

  // Three panels can each cover a bit of the next. Then the first one starts.
  if (largest.length == 0) {
    return waiting.slice(0, 1)
  }

  return largest
}

function measurePanels<Panel extends SeenPanel>(
  panels: readonly Panel[],
): MeasuredPanel<Panel>[] {
  const measuredPanels: MeasuredPanel<Panel>[] = []

  for (const panel of panels) {
    const [first, second, third] = panel.points

    if (first == null || second == null || third == null) {
      continue
    }

    const secondX = second.x - first.x
    const secondY = second.y - first.y
    const thirdX = third.x - first.x
    const thirdY = third.y - first.y
    const area = secondX * thirdY - secondY * thirdX

    if (Math.abs(area) < THINNEST_AREA) {
      continue
    }

    const secondRise = second.closeness - first.closeness
    const thirdRise = third.closeness - first.closeness
    let left = first.x
    let right = first.x
    let top = first.y
    let bottom = first.y

    for (const point of panel.points) {
      left = Math.min(left, point.x)
      right = Math.max(right, point.x)
      top = Math.min(top, point.y)
      bottom = Math.max(bottom, point.y)
    }

    measuredPanels.push({
      panel,
      tone: panel.tone,
      points: panel.points,
      first,
      left,
      right,
      top,
      bottom,
      slopeX: (secondRise * thirdY - thirdRise * secondY) / area,
      slopeY: (thirdRise * secondX - secondRise * thirdX) / area,
      behind: [],
      inFront: [],
      isPainted: false,
    })
  }

  return measuredPanels
}

function findPanelsBehind<Panel>(measuredPanels: MeasuredPanel<Panel>[]) {
  const earlierPanels: MeasuredPanel<Panel>[] = []

  for (const panel of measuredPanels) {
    for (const earlier of earlierPanels) {
      if (
        panel.right > earlier.left &&
        earlier.right > panel.left &&
        panel.bottom > earlier.top &&
        earlier.bottom > panel.top
      ) {
        const gap = compareCloseness(panel, earlier)

        if (gap > SAME_CLOSENESS) {
          panel.behind.push(earlier)
          earlier.inFront.push(panel)
        }

        if (gap < -SAME_CLOSENESS) {
          earlier.behind.push(panel)
          panel.inFront.push(earlier)
        }
      }
    }

    earlierPanels.push(panel)
  }
}

type PanelShape = Pick<
  MeasuredPanel<unknown>,
  'points' | 'first' | 'slopeX' | 'slopeY'
>

// Above 0 when the panel lies in front of the other. 0 when they only touch.
function compareCloseness(panel: PanelShape, other: PanelShape): number {
  let biggestGap = 0

  function compareAt(x: number, y: number) {
    const gap = readCloseness(panel, x, y) - readCloseness(other, x, y)

    if (Math.abs(gap) > Math.abs(biggestGap)) {
      biggestGap = gap
    }
  }

  for (const point of panel.points) {
    if (isInside(other, point.x, point.y)) {
      compareAt(point.x, point.y)
    }
  }

  for (const point of other.points) {
    if (isInside(panel, point.x, point.y)) {
      compareAt(point.x, point.y)
    }
  }

  // Two long panels can cross without a corner of one inside the other.
  if (biggestGap == 0) {
    visitCrossings(panel, other, compareAt)
  }

  return biggestGap
}

function readCloseness(panel: PanelShape, x: number, y: number): number {
  return (
    panel.first.closeness +
    (x - panel.first.x) * panel.slopeX +
    (y - panel.first.y) * panel.slopeY
  )
}

function isInside(panel: PanelShape, x: number, y: number): boolean {
  let start = panel.points.at(-1) ?? panel.first
  let hasLeftTurn = false
  let hasRightTurn = false

  for (const end of panel.points) {
    const edgeX = end.x - start.x
    const edgeY = end.y - start.y
    const turn = edgeX * (y - start.y) - edgeY * (x - start.x)
    // About five units, half a point on the screen.
    const margin = 5 * (Math.abs(edgeX) + Math.abs(edgeY))

    if (Math.abs(turn) < margin) {
      return false
    }

    if (turn > 0) {
      hasLeftTurn = true
    } else {
      hasRightTurn = true
    }

    if (hasLeftTurn && hasRightTurn) {
      return false
    }

    start = end
  }

  return true
}

function visitCrossings(
  panel: PanelShape,
  other: PanelShape,
  visit: (x: number, y: number) => void,
) {
  let start = panel.points.at(-1) ?? panel.first

  for (const end of panel.points) {
    const edgeX = end.x - start.x
    const edgeY = end.y - start.y
    let otherStart = other.points.at(-1) ?? other.first

    for (const otherEnd of other.points) {
      const otherX = otherEnd.x - otherStart.x
      const otherY = otherEnd.y - otherStart.y
      const turn = edgeX * otherY - edgeY * otherX

      if (Math.abs(turn) > 1) {
        const betweenX = otherStart.x - start.x
        const betweenY = otherStart.y - start.y
        const share = (betweenX * otherY - betweenY * otherX) / turn
        const otherShare = (betweenX * edgeY - betweenY * edgeX) / turn

        if (isWithinEdge(share) && isWithinEdge(otherShare)) {
          visit(start.x + edgeX * share, start.y + edgeY * share)
        }
      }

      otherStart = otherEnd
    }

    start = end
  }
}

function isWithinEdge(share: number): boolean {
  return share > EDGE_MARGIN && share < 1 - EDGE_MARGIN
}
