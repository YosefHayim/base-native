import { drawOutlines, MOST_NET_POINTS, type Net } from './mercury-outline'

// One drop as the eye sees it, on a sheet of 2,600 units.
export interface Drop {
  x: number
  y: number
  radius: number
  // 1 for a drop on its own, less for one that shares its place with others.
  share: number
  // Height against width: 1 is a ball, less is a puddle.
  roundness: number
  // How far the edge bends into a six-pointed star, and how steep the standing
  // rings on the surface are.
  star: number
  ripple: number
}

export interface MetalPicture {
  shadow: string
  outline: string
  // One path for each of SHADES, from the rim to the top.
  shades: string[]
  panes: string
}

// How far above the table the eye is: 0 is flat on it, 1 is straight above.
export const EYE_HEIGHT = 0.68
const EYE_LOW = Math.sqrt(1 - EYE_HEIGHT * EYE_HEIGHT)

// What the metal mirrors, from the table below to the wall above: the bright
// table, the dark line where the two meet, and the wall that grows lighter.
export const SHADES = [
  { height: -0.6, metal: 'light', opacity: 0.3 },
  { height: -0.44, metal: 'light', opacity: 0.45 },
  { height: -0.27, metal: 'light', opacity: 0.75 },
  { height: 0, metal: 'dark', opacity: 1 },
  { height: 0.12, metal: 'light', opacity: 0.08 },
  { height: 0.22, metal: 'light', opacity: 0.09 },
  { height: 0.36, metal: 'light', opacity: 0.17 },
  { height: 0.56, metal: 'light', opacity: 0.21 },
  { height: 0.8, metal: 'light', opacity: 0.21 },
] as const

// A drop no larger than this mirrors the same few ovals as every other one.
const SMALL_RADIUS = 190

// The ovals of a small ball, in shares of its radius.
const SMALL_DROP_OVALS = [
  { shade: 2, x: 0, y: -0.11, width: 0.86, height: 0.75 },
  { shade: 3, x: 0, y: -0.28, width: 0.78, height: 0.62 },
  { shade: 6, x: 0, y: -0.33, width: 0.72, height: 0.54 },
  { shade: 7, x: 0, y: -0.38, width: 0.62, height: 0.44 },
  { shade: 8, x: 0, y: -0.43, width: 0.48, height: 0.33 },
]

interface MirroredShade {
  // The place in SHADES.
  shade: number
  mirroredHeight: number
}

const allShades = SHADES.map(function placeShade({ height }, shade) {
  return { shade, mirroredHeight: height }
})

// The strongest shades, spread over the same heights. Together they are almost
// as light as all of them.
const fewShades = [
  { shade: 2, mirroredHeight: -0.36 },
  { shade: 3, mirroredHeight: 0 },
  { shade: 6, mirroredHeight: 0.17 },
  { shade: 7, mirroredHeight: 0.38 },
  { shade: 8, mirroredHeight: 0.6 },
]

const SMALL_DROP_PANE = { x: -0.32, y: -0.46, width: 0.2, height: 0.13 }

// Higher keeps drops apart for longer before a neck forms between them.
const NECK_SHARPNESS = 4.2
const RINGS_PER_DROP = 15
const FARTHEST_HEIGHT = -1.1
const NOTHING = -2
const LOWEST_MIRRORED_EDGE = -0.32
// The far rim mirrors the wall and not the table behind the drops.
const FAR_SIDE_LIFT = 1.8

const WIDEST_SPACING = 44
const TOUCHING_SHARE = 1.06
const MOST_SHADE_LETTERS = 9000
const WIDEST_STEP = 700
// Too wide for the flecks on the smallest drops, so those stay out.
const PANE_STEP = 120

// The window stands to the left behind the drops: its middle, its sideways
// and its upward direction. The eye looks along -z.
const WINDOW = {
  middle: { x: -0.56, y: 0.7, z: 0.44 },
  sideways: { x: 0.78, y: 0.62 },
  upward: { x: -0.27, y: 0.34, z: -0.9 },
}
const NEAREST_PANE_EDGE = 0.055
const FARTHEST_PANE_EDGE = 0.68

const weights = new Float32Array(MOST_NET_POINTS)
const slopesX = new Float32Array(MOST_NET_POINTS)
const slopesY = new Float32Array(MOST_NET_POINTS)
const heights = new Float32Array(MOST_NET_POINTS)
const mirroredHeights = new Float32Array(MOST_NET_POINTS)
const windowPanes = [
  { sideways: -1, upward: 1 },
  { sideways: 1, upward: 1 },
  { sideways: -1, upward: -1 },
  { sideways: 1, upward: -1 },
].map(function createPane(corner) {
  return { ...corner, insides: new Float32Array(MOST_NET_POINTS) }
})

export function drawMetal(drops: readonly Drop[]): MetalPicture {
  const picture: MetalPicture = {
    shadow: drops.filter(castsShadow).map(writeShadow).join(''),
    outline: '',
    shades: SHADES.map(function startShade() {
      return ''
    }),
    panes: '',
  }

  const groups = groupTouchingDrops(drops)
  const smallDrops = groups.filter(isSmallDrop).flat()
  const largeGroups = groups.filter(function needsNet(group) {
    return group.length > 0 && isSmallDrop(group) == false
  })
  const mostLetters = MOST_SHADE_LETTERS / largeGroups.length

  for (const group of largeGroups) {
    addMeltedDrops(picture, { drops: group, mostLetters })
  }

  for (const smallDrop of smallDrops) {
    addSmallDrop(picture, smallDrop)
  }

  return picture
}

function isSmallDrop(group: readonly Drop[]): boolean {
  const [firstDrop, secondDrop] = group

  if (firstDrop == null || secondDrop != null) {
    return false
  }

  return firstDrop.radius < SMALL_RADIUS
}

// The first drop is the core. Beads that are still inside it have no shadow of
// their own.
function castsShadow({ share }: Drop, place: number): boolean {
  return place == 0 || share > 0.14
}

function writeShadow({ x, y, radius, roundness }: Drop): string {
  return writeOval({
    x: x + radius * 0.06,
    y: y + radius * 0.2,
    width: radius,
    height: radius * squashDrop(roundness),
  })
}

interface Oval {
  x: number
  y: number
  width: number
  height: number
}

export function writeOval({ x, y, width, height }: Oval): string {
  const halfWidth = Math.round(width)
  const halfHeight = Math.round(height)
  const arc = `a${halfWidth} ${halfHeight} 0 0 1`

  return `M${Math.round(x) - halfWidth} ${Math.round(y)}${arc} ${2 * halfWidth} 0${arc}-${2 * halfWidth} 0z`
}

// A puddle seen from the side is less high than wide.
export function squashDrop(roundness: number): number {
  return Math.sqrt(EYE_HEIGHT ** 2 + (EYE_LOW * roundness) ** 2)
}

function addSmallDrop(picture: MetalPicture, drop: Drop) {
  const { x, y, radius } = drop

  function writeOvalOnDrop(oval: Oval): string {
    return writeOval({
      x: x + oval.x * radius,
      y: y + oval.y * radius,
      width: oval.width * radius,
      height: oval.height * radius,
    })
  }

  picture.outline += writeOvalOnDrop({
    x: 0,
    y: 0,
    width: 1,
    height: squashDrop(drop.roundness),
  })
  picture.panes += writeOvalOnDrop(SMALL_DROP_PANE)

  for (const oval of SMALL_DROP_OVALS) {
    picture.shades[oval.shade] += writeOvalOnDrop(oval)
  }
}

interface MeltedDrops {
  drops: readonly Drop[]
  mostLetters: number
}

function addMeltedDrops(
  picture: MetalPicture,
  { drops, mostLetters }: MeltedDrops,
) {
  const net = stretchNet(drops)
  const netSize = net.columns * net.rows
  const smallestRadius = findSmallestRadius(drops)

  weights.fill(0, 0, netSize)
  slopesX.fill(0, 0, netSize)
  slopesY.fill(0, 0, netSize)

  for (const drop of drops) {
    pourDrop(net, drop)
  }

  mirrorRoom(netSize)
  clearEdge(net, heights)
  clearEdge(net, mirroredHeights)

  const [outline] = drawOutlines(net, heights, {
    levels: [0],
    longestStep: Math.min(180, smallestRadius * 0.8),
  })

  picture.outline += outline ?? ''

  const shades = drawShades(net, { smallestRadius, mostLetters })

  for (const [shadeIndex, shade] of shades) {
    picture.shades[shadeIndex] += shade
  }

  for (const { insides } of windowPanes) {
    clearEdge(net, insides)

    const [pane] = drawOutlines(net, insides, {
      levels: [0],
      longestStep: PANE_STEP,
    })

    picture.panes += pane ?? ''
  }
}

// Many melted drops have long outlines. Those get fewer shades and wider
// steps, so a phone can read them in time.
function drawShades(
  net: Net,
  { smallestRadius, mostLetters }: ShadeWish,
): Map<number, string> {
  let mirroredShades: readonly MirroredShade[] = allShades

  if (smallestRadius < SMALL_RADIUS) {
    mirroredShades = fewShades
  }

  const levels = mirroredShades.map(function readHeight({ mirroredHeight }) {
    return mirroredHeight
  })
  let longestStep = Math.min(190, smallestRadius * 0.5)
  let shades = drawOutlines(net, mirroredHeights, { levels, longestStep })

  while (shades.join('').length > mostLetters && longestStep < WIDEST_STEP) {
    longestStep *= 1.4
    shades = drawOutlines(net, mirroredHeights, { levels, longestStep })
  }

  return new Map(
    mirroredShades.map(function placeOutline({ shade }, place) {
      return [shade, shades[place] ?? '']
    }),
  )
}

interface ShadeWish {
  smallestRadius: number
  mostLetters: number
}

function findSmallestRadius(drops: readonly Drop[]): number {
  return Math.min(
    ...drops.map(function readRadius(drop) {
      return drop.radius
    }),
  )
}

// Drops that touch melt into one outline, all others are drawn on their own.
function groupTouchingDrops(drops: readonly Drop[]): Drop[][] {
  const groups: Drop[][] = []

  for (const drop of drops) {
    const touchedGroups = groups.filter(function isTouched(group) {
      return group.some(function touchesDrop(other) {
        const reach = (drop.radius + other.radius) * TOUCHING_SHARE
        const across = drop.x - other.x
        const down = (drop.y - other.y) / 0.9

        return across * across + down * down < reach * reach
      })
    })
    const [home] = touchedGroups

    if (home == null) {
      groups.push([drop])
      continue
    }

    home.push(drop)

    for (const joinedGroup of touchedGroups.slice(1)) {
      home.push(...joinedGroup.splice(0))
    }
  }

  return groups
}

function stretchNet(drops: readonly Drop[]): Net {
  let left = Number.POSITIVE_INFINITY
  let right = Number.NEGATIVE_INFINITY
  let top = Number.POSITIVE_INFINITY
  let bottom = Number.NEGATIVE_INFINITY

  for (const drop of drops) {
    const reachAcross = drop.radius * (1.1 + Math.abs(drop.star))
    const reachDown = reachAcross * squashDrop(drop.roundness)

    left = Math.min(left, drop.x - reachAcross)
    right = Math.max(right, drop.x + reachAcross)
    top = Math.min(top, drop.y - reachDown)
    bottom = Math.max(bottom, drop.y + reachDown)
  }

  const width = right - left
  const height = bottom - top
  const finestSpacing = Math.sqrt((width * height) / (MOST_NET_POINTS * 0.8))
  const spacing = Math.max(
    finestSpacing,
    Math.min(WIDEST_SPACING, findSmallestRadius(drops) / 6),
  )

  // One more point on every side, because outlines close outside the drops.
  return {
    left: left - spacing,
    top: top - spacing,
    spacing,
    columns: Math.ceil(width / spacing) + 3,
    rows: Math.ceil(height / spacing) + 3,
  }
}

function pourDrop({ left, top, columns, rows, spacing }: Net, drop: Drop) {
  const { x, y, radius, share, star, ripple } = drop
  const squash = squashDrop(drop.roundness)
  const areaAcross = radius * radius
  const areaDown = areaAcross * squash * squash
  const depth = radius * drop.roundness
  const isCalm = star == 0 && ripple == 0
  const reach = radius * (1.45 + 1.5 * Math.abs(star))
  const reachDown = reach * squash
  const firstColumn = Math.max(0, Math.ceil((x - reach - left) / spacing))
  const columnEnd = Math.min(columns, (x + reach - left) / spacing)
  const rowEnd = Math.min(rows, (y + reachDown - top) / spacing)
  let row = Math.max(0, Math.ceil((y - reachDown - top) / spacing))

  while (row < rowEnd) {
    const down = top + row * spacing - y
    let column = firstColumn

    while (column < columnEnd) {
      const across = left + column * spacing - x
      let farness = (across * across) / areaAcross + (down * down) / areaDown
      let ringSlope = 0

      if (isCalm == false && farness > 0.0001) {
        // The cosine of six times the angle, without asking for the angle.
        const turn = (2 * across * across) / areaAcross / farness - 1
        const sixfold = turn * (4 * turn * turn - 3)
        const distance = Math.sqrt(farness)
        const starBend = 1 + star * sixfold * Math.min(1, farness)

        farness /= starBend * starBend

        if (farness < 1) {
          ringSlope =
            (ripple *
              Math.sin(distance * RINGS_PER_DROP) *
              (1 - farness) *
              Math.sqrt(1 - farness) *
              (1 + 0.8 * sixfold * farness)) /
            (distance * radius)
        }
      }

      const height = 1 - farness

      if (height > FARTHEST_HEIGHT) {
        const place = row * columns + column
        const weight = share * Math.exp(NECK_SHARPNESS * height)

        weights[place] = (weights[place] ?? 0) + weight
        slopesX[place] =
          (slopesX[place] ?? 0) +
          weight * across * (depth / areaAcross + ringSlope)
        slopesY[place] =
          (slopesY[place] ?? 0) + weight * down * (depth / areaDown + ringSlope)
      }

      column += 1
    }

    row += 1
  }
}

// Finds how high up in the room each point of the metal looks.
function mirrorRoom(netSize: number) {
  heights.fill(NOTHING, 0, netSize)
  mirroredHeights.fill(NOTHING, 0, netSize)

  for (const { insides } of windowPanes) {
    insides.fill(NOTHING, 0, netSize)
  }

  let place = 0

  while (place < netSize) {
    const weight = weights[place] ?? 0

    if (weight > 0) {
      mirrorAt(place, weight)
    }

    place += 1
  }
}

function mirrorAt(place: number, weight: number) {
  const height = Math.log(weight) / NECK_SHARPNESS

  heights[place] = height

  // The surface goes on a little outside, so no shade ends before the rim. But
  // not farther, or it would show on the next drop.
  if (height < LOWEST_MIRRORED_EDGE) {
    return
  }

  const steepness = Math.sqrt(Math.abs(height))
  const leanX = (slopesX[place] ?? 0) / weight
  const leanY = -(slopesY[place] ?? 0) / weight
  const length = Math.sqrt(leanX * leanX + leanY * leanY + steepness ** 2)
  const facesX = leanX / length
  const facesY = leanY / length
  const facesEye = steepness / length

  const mirrorX = 2 * facesEye * facesX
  const mirrorY = 2 * facesEye * facesY
  const mirrorZ = 2 * facesEye * facesEye - 1

  mirroredHeights[place] =
    mirrorY * EYE_LOW +
    mirrorZ * EYE_HEIGHT +
    FAR_SIDE_LIFT * Math.max(0, facesY)

  if (height > 0) {
    lookThroughWindow(place, { x: mirrorX, y: mirrorY, z: mirrorZ })
  }
}

function lookThroughWindow(
  place: number,
  { x, y, z }: { x: number; y: number; z: number },
) {
  const { middle, sideways, upward } = WINDOW
  const ahead = x * middle.x + y * middle.y + z * middle.z

  if (ahead < 0.3) {
    return
  }

  const across = (x * sideways.x + y * sideways.y) / ahead
  const high = (x * upward.x + y * upward.y + z * upward.z) / ahead

  for (const pane of windowPanes) {
    const paneAcross = across * pane.sideways
    const paneHigh = high * pane.upward

    pane.insides[place] = Math.min(
      paneAcross - NEAREST_PANE_EDGE,
      FARTHEST_PANE_EDGE - paneAcross,
      paneHigh - NEAREST_PANE_EDGE,
      FARTHEST_PANE_EDGE - paneHigh,
    )
  }
}

// Outlines close before the end of the net.
function clearEdge({ columns, rows }: Net, field: Float32Array) {
  const netSize = columns * rows
  let place = 0

  field.fill(NOTHING, 0, columns)
  field.fill(NOTHING, netSize - columns, netSize)

  while (place < netSize) {
    field[place] = NOTHING
    field[place + columns - 1] = NOTHING
    place += columns
  }
}
