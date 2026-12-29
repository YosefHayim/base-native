// A net of evenly spaced points on the sheet, with one number at each point.
export interface Net {
  left: number
  top: number
  columns: number
  rows: number
  spacing: number
}

export const MOST_NET_POINTS = 1700

const TOP = 0
const RIGHT = 1
const BOTTOM = 2
const LEFT = 3

// Which sides of a cell the outline enters and leaves by, for each choice of
// corners that lie inside. The inside is always on the right hand.
const WAYS_THROUGH_CELL: readonly (readonly number[])[] = [
  [],
  [TOP, LEFT],
  [RIGHT, TOP],
  [RIGHT, LEFT],
  [BOTTOM, RIGHT],
  [TOP, LEFT, BOTTOM, RIGHT],
  [BOTTOM, TOP],
  [BOTTOM, LEFT],
  [LEFT, BOTTOM],
  [TOP, BOTTOM],
  [RIGHT, TOP, LEFT, BOTTOM],
  [RIGHT, BOTTOM],
  [LEFT, RIGHT],
  [TOP, RIGHT],
  [LEFT, TOP],
  [],
]

const SIDES = [TOP, RIGHT, BOTTOM, LEFT]
const NOWHERE = -1
const nextCrossing = new Int32Array(MOST_NET_POINTS * 2).fill(NOWHERE)

// A curve needs no point where it runs almost straight on.
const CLEAR_TURN = 0.34
const SHORTEST_SHARE = 0.46
const CLOSING_SHARE = 0.5

interface OutlineWish {
  // Low to high. Each level gets its own outline.
  levels: readonly number[]
  // The longest way between two points of a curve, in units of the sheet.
  longestStep: number
}

// Draws closed smooth lines around everything that is higher than each level.
export function drawOutlines(
  net: Net,
  heights: Float32Array,
  { levels, longestStep }: OutlineWish,
): string[] {
  const cellsByLevel = findCrossedCells(net, heights, levels)

  return levels.map(function drawLevel(level, levelIndex) {
    const crossedCells = cellsByLevel[levelIndex] ?? []

    linkCrossings(net, heights, { level, crossedCells })

    return followOutlines(net, heights, { level, crossedCells, longestStep })
  })
}

// Sorts the cells by the levels that run through them, in one pass.
function findCrossedCells(
  { columns, rows }: Net,
  heights: Float32Array,
  levels: readonly number[],
): number[][] {
  const cellsByLevel = levels.map(function startList(): number[] {
    return []
  })
  const lastRowStart = (rows - 1) * columns
  let corner = 0

  while (corner < lastRowStart) {
    const isLastColumn = corner % columns == columns - 1

    if (isLastColumn == false) {
      const topLeft = heights[corner] ?? 0
      const topRight = heights[corner + 1] ?? 0
      const bottomLeft = heights[corner + columns] ?? 0
      const bottomRight = heights[corner + columns + 1] ?? 0
      const lowest = Math.min(topLeft, topRight, bottomLeft, bottomRight)
      const highest = Math.max(topLeft, topRight, bottomLeft, bottomRight)

      for (const [levelIndex, level] of levels.entries()) {
        if (level >= highest) {
          break
        }

        if (level >= lowest) {
          cellsByLevel[levelIndex]?.push(corner)
        }
      }
    }

    corner += 1
  }

  return cellsByLevel
}

interface CrossedLevel {
  level: number
  crossedCells: readonly number[]
}

function linkCrossings(
  net: Net,
  heights: Float32Array,
  { level, crossedCells }: CrossedLevel,
) {
  const { columns } = net

  for (const corner of crossedCells) {
    let cornersInside = 0

    if ((heights[corner] ?? 0) > level) {
      cornersInside += 1
    }

    if ((heights[corner + 1] ?? 0) > level) {
      cornersInside += 2
    }

    if ((heights[corner + columns + 1] ?? 0) > level) {
      cornersInside += 4
    }

    if ((heights[corner + columns] ?? 0) > level) {
      cornersInside += 8
    }

    const [enter, leave, secondEnter, secondLeave] =
      WAYS_THROUGH_CELL[cornersInside] ?? []

    if (enter != null && leave != null) {
      nextCrossing[findSide(net, corner, enter)] = findSide(net, corner, leave)
    }

    if (secondEnter != null && secondLeave != null) {
      nextCrossing[findSide(net, corner, secondEnter)] = findSide(
        net,
        corner,
        secondLeave,
      )
    }
  }
}

// Every side between two points has one number: first all that lie flat, then
// all that stand up.
function findSide({ columns, rows }: Net, corner: number, side: number) {
  if (side == TOP) {
    return corner
  }

  if (side == BOTTOM) {
    return corner + columns
  }

  if (side == RIGHT) {
    return columns * rows + corner + 1
  }

  return columns * rows + corner
}

interface FollowedLevel extends CrossedLevel {
  longestStep: number
}

function followOutlines(
  net: Net,
  heights: Float32Array,
  { level, crossedCells, longestStep }: FollowedLevel,
): string {
  const { columns, spacing } = net
  const netSize = columns * net.rows
  let outlines = ''

  for (const corner of crossedCells) {
    for (const side of SIDES) {
      const crossing = findSide(net, corner, side)

      if (nextCrossing[crossing] != NOWHERE) {
        outlines += followOutline(crossing)
      }
    }
  }

  function followOutline(firstCrossing: number): string {
    const bends: number[] = []
    let crossing = firstCrossing
    let keptX = 0
    let keptY = 0
    let directionX = 0
    let directionY = 0

    while (crossing != NOWHERE) {
      const next = nextCrossing[crossing] ?? NOWHERE

      nextCrossing[crossing] = NOWHERE

      let from = crossing
      let to = crossing + 1

      if (crossing >= netSize) {
        from = crossing - netSize
        to = from + columns
      }

      const height = heights[from] ?? 0
      const share = (level - height) / ((heights[to] ?? 0) - height)
      const row = Math.floor(from / columns)
      let x = net.left + (from - row * columns) * spacing
      let y = net.top + row * spacing

      if (crossing >= netSize) {
        y += share * spacing
      } else {
        x += share * spacing
      }

      const stepX = x - keptX
      const stepY = y - keptY
      const stepLength = Math.sqrt(stepX * stepX + stepY * stepY)
      const turn =
        Math.abs(directionX * stepY - directionY * stepX) / (stepLength + 1)
      const isClearTurn =
        turn > CLEAR_TURN && stepLength > longestStep * SHORTEST_SHARE

      if (bends.length == 0 || isClearTurn || stepLength > longestStep) {
        bends.push(x, y)
        keptX = x
        keptY = y

        if (bends.length > 2) {
          directionX = stepX / stepLength
          directionY = stepY / stepLength
        }
      }

      crossing = next
    }

    // Two bends beside each other would make a corner where the curve closes.
    const wayHome = Math.hypot((bends[0] ?? 0) - keptX, (bends[1] ?? 0) - keptY)

    if (wayHome < longestStep * CLOSING_SHARE) {
      bends.splice(-2)
    }

    return writeClosedCurve(bends)
  }

  return outlines
}

// A curve through the middle between every two bends, written as steps.
function writeClosedCurve(bends: readonly number[]): string {
  if (bends.length < 6) {
    return ''
  }

  let bendX = bends.at(-2) ?? 0
  let bendY = bends.at(-1) ?? 0
  let penX = Math.round((bendX + (bends[0] ?? 0)) / 2)
  let penY = Math.round((bendY + (bends[1] ?? 0)) / 2)
  let curve = `M${penX} ${penY}q`
  let place = 0

  while (place < bends.length) {
    bendX = bends[place] ?? 0
    bendY = bends[place + 1] ?? 0

    const nextX = bends[(place + 2) % bends.length] ?? 0
    const nextY = bends[(place + 3) % bends.length] ?? 0
    const endX = Math.round((bendX + nextX) / 2)
    const endY = Math.round((bendY + nextY) / 2)

    curve += `${Math.round(bendX) - penX} ${Math.round(bendY) - penY} ${endX - penX} ${endY - penY} `
    penX = endX
    penY = endY
    place += 2
  }

  return `${curve}z`
}
