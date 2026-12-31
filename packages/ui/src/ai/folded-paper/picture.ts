import { keepBetween } from '../device/keep-between'
import { layPanels, type SeenPoint } from './folded-paper-layers'
import { type Paper, turnInRoom } from './folded-paper-motion'
import { drawPlaneEdges } from './folded-paper-outline'
import type { Corner, Panel, Place } from './folded-paper-sheet'

export interface PaintedLayer {
  // 0 is the brightest tone of its side.
  tone: number
  outline: string
}

export interface PaperPicture {
  layers: PaintedLayer[]
  shadow: PaperShadow
}

// A soft oval on the table.
interface PaperShadow {
  x: number
  y: number
  halfWidth: number
  halfHeight: number
}

interface SeenCorner extends SeenPoint {
  corner: Corner
  room: Place
  shadow: { x: number; y: number }
}

interface PaperPanel {
  points: SeenCorner[]
  tone: number
}

export const PAPER_SHEET_SIDE = 2600
// Two more shapes are the shadow and the light on the table.
export const MOST_LAYERS = 18
// The front of the paper has the first tones, the back the ones after them.
export const FRONT_TONES = 7
export const BACK_TONES = 3

// The shadow fades out before its edge, so it is wider than the paper.
const SHADOW_SPREAD = 1.3
const LINED_FROM = 0.03
const EYE_DISTANCE = 7.5
const EYE_TILT = 0.5
const EYE_COS = Math.cos(EYE_TILT)
const EYE_SIN = Math.sin(EYE_TILT)
// From above and a little from the left, so the sides of a fold differ.
const LIGHT: Place = { x: -0.45, y: 0.85, z: 0.27 }

export function drawPaper(paper: Paper): PaperPicture {
  const seenCorners = seeCorners(paper)

  const panels = paper.sheet.panels.map(function seePanel(panel) {
    return seePaperPanel(panel, seenCorners)
  })

  // The four points of a slim form are lined: two sheets, back to back. So only
  // the front of the paper can be seen there.
  const isLined = paper.springs.slim.value > LINED_FROM
  const seenPanels = panels.filter(function canBeSeen(panel) {
    return isLined == false || panel.tone < FRONT_TONES
  })

  const layers = layPanels(seenPanels, MOST_LAYERS).map(function paint(layer) {
    const planes = layer.panels.map(function readPoints(panel) {
      return panel.points
    })

    return { tone: layer.tone, outline: drawPlaneEdges(planes) }
  })

  return { layers, shadow: placeShadow([...seenCorners.values()]) }
}

function placeShadow(seenCorners: readonly SeenCorner[]): PaperShadow {
  const acrossPlaces = seenCorners.map(function readAcross(seen) {
    return seen.shadow.x
  })
  const downPlaces = seenCorners.map(function readDown(seen) {
    return seen.shadow.y
  })
  const left = Math.min(...acrossPlaces)
  const right = Math.max(...acrossPlaces)
  const top = Math.min(...downPlaces)
  const bottom = Math.max(...downPlaces)
  const x = (left + right) / 2
  const halfWidth = ((right - left) / 2) * SHADOW_SPREAD

  return {
    x,
    y: (top + bottom) / 2,
    // The picture must not cut the shadow at its side.
    halfWidth: Math.min(halfWidth, x, PAPER_SHEET_SIDE - x),
    halfHeight: ((bottom - top) / 2) * SHADOW_SPREAD,
  }
}

function seeCorners(paper: Paper): Map<Corner, SeenCorner> {
  const scale = PAPER_SHEET_SIDE * paper.springs.zoom.value
  const seenCorners = new Map<Corner, SeenCorner>()
  let lowest = Number.POSITIVE_INFINITY

  function see({ x, y, z }: Place): SeenPoint {
    const height = y - paper.sight
    const depth = height * EYE_SIN + z * EYE_COS
    const closeness = EYE_DISTANCE / (EYE_DISTANCE - depth)
    const up = height * EYE_COS - z * EYE_SIN

    return {
      x: PAPER_SHEET_SIDE / 2 + x * scale * closeness,
      y: PAPER_SHEET_SIDE * 0.475 - up * scale * closeness,
      closeness,
    }
  }

  const places = paper.sheet.corners.map(function turn(corner) {
    const room = turnInRoom(corner, paper.springs)

    lowest = Math.min(lowest, room.y)

    return { corner, room }
  })

  for (const { corner, room } of places) {
    room.x += paper.springs.aside.value
    room.y += paper.springs.height.value - lowest

    // The shadow falls on the table, away from the light.
    const shadow = see({
      x: room.x + room.y * 0.2,
      y: 0,
      z: room.z - room.y * 0.3,
    })

    seenCorners.set(corner, { ...see(room), corner, room, shadow })
  }

  return seenCorners
}

function seePaperPanel(
  panel: Panel,
  seenCorners: Map<Corner, SeenCorner>,
): PaperPanel {
  const points: SeenCorner[] = []

  for (const corner of panel.corners) {
    const seen = seenCorners.get(corner)

    if (seen != null) {
      points.push(seen)
    }
  }

  return { points, tone: pickTone(points) }
}

function pickTone(points: readonly SeenCorner[]): number {
  const [first, second, third] = points

  if (first == null || second == null || third == null) {
    return 0
  }

  const brightness = measureBrightness(first.room, second.room, third.room)

  if (measureTurn(first, second, third) > 0) {
    return Math.floor(pickShade(-brightness) * FRONT_TONES)
  }

  return FRONT_TONES + Math.floor(pickShade(brightness) * BACK_TONES)
}

// 0 is full light and just under 1 is the darkest.
function pickShade(brightness: number): number {
  return keepBetween(0.96 - brightness, 0, 0.999)
}

function measureTurn(
  first: { x: number; y: number },
  second: { x: number; y: number },
  third: { x: number; y: number },
): number {
  return (
    (second.x - first.x) * (third.y - first.y) -
    (second.y - first.y) * (third.x - first.x)
  )
}

function measureBrightness(first: Place, second: Place, third: Place): number {
  const secondX = second.x - first.x
  const secondY = second.y - first.y
  const secondZ = second.z - first.z
  const thirdX = third.x - first.x
  const thirdY = third.y - first.y
  const thirdZ = third.z - first.z
  const x = secondY * thirdZ - secondZ * thirdY
  const y = secondZ * thirdX - secondX * thirdZ
  const z = secondX * thirdY - secondY * thirdX
  const length = Math.sqrt(x * x + y * y + z * z) + 0.00001

  return (x * LIGHT.x + y * LIGHT.y + z * LIGHT.z) / length
}
