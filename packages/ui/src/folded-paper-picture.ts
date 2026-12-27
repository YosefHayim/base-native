import { layPanels, type SeenPoint } from './folded-paper-layers'
import { type Paper, turnInRoom } from './folded-paper-motion'
import { type Corner, mix, type Panel, type Place } from './folded-paper-sheet'
import { writeLine } from './path-text'

export interface PaintedLayer {
  // 0 is the brightest tone of its side.
  tone: number
  outline: string
}

export interface PaperPicture {
  layers: PaintedLayer[]
  shadow: string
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
// One more path is the shadow.
export const MOST_LAYERS = 19
// The front of the paper has the first tones, the back the ones after them.
export const FRONT_TONES = 5
export const BACK_TONES = 3

const LINED_FROM = 0.03
const RING_COUNT = 11
const RING_WAVE = 0.085
const EYE_DISTANCE = 7.5
const EYE_TILT = 0.5
const EYE_COS = Math.cos(EYE_TILT)
const EYE_SIN = Math.sin(EYE_TILT)
const LIGHT: Place = { x: -0.5, y: 0.74, z: 0.45 }

export function drawPaper(paper: Paper): PaperPicture {
  const seenCorners = seeCorners(paper)
  const rings = placeRings(paper)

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
    const outlines = layer.panels.map(function drawPanel(panel) {
      return `${writeLine(panel.points)}z${drawRings(panel, rings)}`
    })

    return { tone: layer.tone, outline: outlines.join('') }
  })

  return { layers, shadow: drawShadow(panels) }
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
  return Math.min(0.999, Math.max(0, 0.62 - 0.62 * brightness))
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

// The voice pushes the printed rings together. It runs to the middle of the
// sheet while the paper listens, and out to the tips while it speaks.
function placeRings(paper: Paper): number[] {
  const lastFrame = paper.heardLevels.length - 1

  return Array.from(Array(RING_COUNT).keys(), function placeRing(number) {
    const ring = (number + 1) / (RING_COUNT + 1)
    let delay = 1 - ring

    if (paper.state == 'speaking') {
      delay = ring
    }

    const heard = paper.heardLevels[Math.floor(delay * lastFrame)] ?? 0

    return ring - RING_WAVE * heard * Math.sin(ring * Math.PI)
  })
}

function drawRings(panel: PaperPanel, rings: readonly number[]): string {
  let text = ''

  for (const ring of rings) {
    const crossings = []
    let start = panel.points.at(-1)

    for (const end of panel.points) {
      if (start != null && start.corner.ring < ring != end.corner.ring < ring) {
        const way = end.corner.ring - start.corner.ring
        const share = (ring - start.corner.ring) / way

        crossings.push({
          x: mix(start.x, end.x, share),
          y: mix(start.y, end.y, share),
        })
      }

      start = end
    }

    text += writeLine(crossings)
  }

  return text
}

function drawShadow(panels: readonly PaperPanel[]): string {
  const pieces = panels.map(function dropShadow(panel) {
    const dropped = panel.points.map(function readShadow(point) {
      return point.shadow
    })
    const [first, second, third] = dropped

    if (first == null || second == null || third == null) {
      return ''
    }

    // All pieces go the same way round, so overlaps don't cut holes.
    if (measureTurn(first, second, third) < 0) {
      dropped.reverse()
    }

    const outline = writeLine(dropped)

    if (outline == '') {
      return ''
    }

    return `${outline}z`
  })

  return pieces.join('')
}
