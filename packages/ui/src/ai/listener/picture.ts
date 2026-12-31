import { keepBetween } from '../../device/keep-between'
import { FULL_TURN } from '../../motion/angles'
import { writeLine } from '../../words-and-labels/path-text'
import { type Mind, measureBlink, type Place } from './mind'

interface Direction extends Place {
  z: number
}

// The three directions of the head: where it faces, its right and its top.
interface HeadTurn {
  front: Direction
  right: Direction
  top: Direction
}

interface EyePicture {
  ball: string
  iris: string
  irisLines: string
  pupil: string
  shine: string
  lids: string
  lidLines: string
}

export interface ListenerPicture {
  body: string
  quietRings: string
  loudRings: string
  balls: string
  irises: string
  irisLines: string
  pupils: string
  shines: string
  lids: string
  lidLines: string
  // The path of the thought: the newest part first.
  trail: string[]
  thought: string
  shadow: string
}

export const LISTENER_SHEET_SIDE = 2600
export const TRAIL_PARTS = 3
// The place between the eyes, as a share of the drawing.
export const EYES_CENTER: Place = { x: 0.47, y: 0.57 }
export const BODY_SHARE = 0.315

const BODY_SIZE = LISTENER_SHEET_SIDE * BODY_SHARE
const FLOOR = LISTENER_SHEET_SIDE * 0.89
const MIDDLE = LISTENER_SHEET_SIDE * EYES_CENTER.x
const FOOT_HEIGHT = 0.12

const FIRST_RING = 0.92
const RING_STEP = 0.105
const RING_COUNT = 17
const RING_WAVE = 0.14
const LOUD_RING = 0.22

const EYE_ANGLE = 0.42
const EYE_HEIGHT = 0.08
const EYE_SIZE = 0.31
// The eye is a long almond. In its own measure it is 1 wide to each side.
const TALLEST_LID = 0.68
const IRIS_SIZE = 0.63
const LID_COVER = 1.12

const OUTLINE_TURNS = listTurns(84)
const RING_TURNS = listTurns(60)
const CIRCLE_TURNS = listTurns(28)
const IRIS_LINE_TURNS = listTurns(28).slice(1)
const LID_PLACES = listTurns(32)
  .slice(0, 17)
  .map(function toLidPlace(turn) {
    return -Math.cos(turn)
  })

export function drawListener(mind: Mind): ListenerPicture {
  const { springs } = mind
  const head = turnHead(springs.headRight.value, springs.headUp.value)
  const placeOnBody = shapeBody(mind)
  const leftEye = drawEye(mind, { head, placeOnBody, side: -1 })
  const rightEye = drawEye(mind, { head, placeOnBody, side: 1 })

  const outline = OUTLINE_TURNS.map(function placeOutline(turn) {
    return placeOnBody({ x: Math.cos(turn), y: Math.sin(turn) })
  })

  return {
    body: writeLine(outline),
    ...drawRings(mind, head, placeOnBody),
    balls: leftEye.ball + rightEye.ball,
    irises: leftEye.iris + rightEye.iris,
    irisLines: leftEye.irisLines + rightEye.irisLines,
    pupils: leftEye.pupil + rightEye.pupil,
    shines: leftEye.shine + rightEye.shine,
    lids: leftEye.lids + rightEye.lids,
    lidLines: leftEye.lidLines + rightEye.lidLines,
    ...drawThought(mind),
    shadow: drawShadow(mind),
  }
}

function listTurns(amount: number): number[] {
  return Array.from(Array(amount + 1).keys(), function toTurn(number) {
    return (number / amount) * FULL_TURN
  })
}

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}

function turnHead(right: number, up: number): HeadTurn {
  return {
    front: {
      x: Math.sin(right) * Math.cos(up),
      y: -Math.sin(up),
      z: Math.cos(right) * Math.cos(up),
    },
    right: { x: Math.cos(right), y: 0, z: -Math.sin(right) },
    top: {
      x: -Math.sin(right) * Math.sin(up),
      y: -Math.cos(up),
      z: -Math.cos(right) * Math.sin(up),
    },
  }
}

// So much to the front, so much to the right and so much to the top.
function reach(head: HeadTurn, parts: Direction): Direction {
  const { front, right, top } = head

  return {
    x: front.x * parts.z + right.x * parts.x + top.x * parts.y,
    y: front.y * parts.z + right.y * parts.x + top.y * parts.y,
    z: front.z * parts.z + right.z * parts.x + top.z * parts.y,
  }
}

type PlaceOnBody = (place: Place) => Place

// The body is soft and stands on the floor: its foot is a little flat, and it
// grows wider when it is pressed.
function shapeBody({ springs }: Mind): PlaceOnBody {
  const bodySize = BODY_SIZE * springs.nearness.value
  const squash = springs.squash.value
  const rollCos = Math.cos(springs.headRoll.value)
  const rollSin = Math.sin(springs.headRoll.value)

  return function placeOnBody({ x, y }) {
    const lowness = Math.max(0, y)
    const footHeight = FOOT_HEIGHT * (1 - lowness ** 4)
    const height = (1 - y - footHeight) * (1 - squash)
    const wideX = x * (1 + squash * 0.62 + lowness * 0.05)

    return {
      x: MIDDLE + (wideX * rollCos + height * rollSin) * bodySize,
      y: FLOOR - (height * rollCos - wideX * rollSin * 0.5) * bodySize,
    }
  }
}

// Rings around the face, like the grooves of a turned stone. The voice pushes
// them together: towards the eyes while it listens, away from them while it
// speaks.
function drawRings(mind: Mind, head: HeadTurn, placeOnBody: PlaceOnBody) {
  const lastFrame = mind.heardLevels.length - 1
  let quietRings = ''
  let loudRings = ''

  for (const number of Array(RING_COUNT).keys()) {
    const share = number / RING_COUNT
    let delay = 1 - share

    if (mind.state == 'speaking') {
      delay = share
    }

    const heard = mind.heardLevels[Math.floor(delay * lastFrame)] ?? 0
    const wave = RING_WAVE * heard * Math.sin(share * Math.PI)
    const angle = FIRST_RING + number * RING_STEP - wave
    const ring = drawRing(angle, head, placeOnBody)

    if (heard > LOUD_RING) {
      loudRings += ring
    } else {
      quietRings += ring
    }
  }

  return { quietRings, loudRings }
}

function drawRing(
  angle: number,
  head: HeadTurn,
  placeOnBody: PlaceOnBody,
): string {
  let text = ''
  let visiblePart: Place[] = []

  for (const turn of RING_TURNS) {
    const point = reach(head, {
      x: Math.cos(turn) * Math.sin(angle),
      y: Math.sin(turn) * Math.sin(angle),
      z: Math.cos(angle),
    })

    if (point.z > 0.12) {
      visiblePart.push(placeOnBody(point))
    } else {
      text += writeLine(visiblePart)
      visiblePart = []
    }
  }

  return text + writeLine(visiblePart)
}

interface EyeSetting {
  head: HeadTurn
  placeOnBody: PlaceOnBody
  side: 1 | -1
}

function drawEye(mind: Mind, { head, placeOnBody, side }: EyeSetting) {
  const { springs } = mind
  const angle = EYE_ANGLE * side

  // In the eye, x runs to the right and y runs up.
  function placeInEye(x: number, y: number): Place {
    const across = x * EYE_SIZE
    const place = reach(head, {
      x: Math.sin(angle) + across * Math.cos(angle),
      y: EYE_HEIGHT + y * EYE_SIZE,
      z: Math.cos(angle) - across * Math.sin(angle),
    })

    return placeOnBody(place)
  }

  function drawCircle(center: Place, circleSize: number): string {
    const circle = CIRCLE_TURNS.map(function placeOnCircle(turn) {
      return placeInEye(
        center.x + Math.cos(turn) * circleSize,
        center.y + Math.sin(turn) * circleSize,
      )
    })

    return writeLine(circle)
  }

  const irisPlace = {
    x: limit((springs.eyesRight.value - springs.headRight.value) * 1.5, 0.34),
    y: limit((springs.eyesUp.value - springs.headUp.value) * 1.3, 0.16),
  }
  const pupilSize = IRIS_SIZE * mix(0.36, 0.74, springs.pupil.value)

  const irisLines = IRIS_LINE_TURNS.map(function drawIrisLine(turn) {
    const start = pupilSize + 0.03
    const end = IRIS_SIZE - 0.05

    return writeLine([
      placeInEye(
        irisPlace.x + Math.cos(turn) * start,
        irisPlace.y + Math.sin(turn) * start,
      ),
      placeInEye(
        irisPlace.x + Math.cos(turn) * end,
        irisPlace.y + Math.sin(turn) * end,
      ),
    ])
  })

  const eye: EyePicture = {
    ball: drawCircle({ x: 0, y: 0 }, 1),
    iris: drawCircle(irisPlace, IRIS_SIZE),
    irisLines: irisLines.join(''),
    pupil: drawCircle(irisPlace, pupilSize),
    shine: drawCircle(
      { x: irisPlace.x * 0.6 - 0.16, y: irisPlace.y * 0.6 + 0.2 },
      0.075,
    ),
    ...drawLids(mind, side, placeInEye),
  }

  return eye
}

function limit(value: number, most: number): number {
  return keepBetween(value, -most, most)
}

function drawLids(
  mind: Mind,
  side: 1 | -1,
  placeInEye: (x: number, y: number) => Place,
) {
  const { springs } = mind
  const blink = measureBlink(mind)
  let squint = 0

  if (side == -1) {
    squint = springs.squint.value
  }

  const upperLid = springs.upperLid.value + squint * 0.16
  const closedShare = mix(Math.max(0, Math.min(1, upperLid)), 1, blink)
  const lowerLid = Math.max(0, springs.lowerLid.value + squint * 0.2)

  // An almond: round in the middle, pointed at both corners. A smile lifts the
  // middle of the lower lid.
  function findLowerLid(x: number): number {
    const roundness = 1 - x * x

    return roundness * mix(-TALLEST_LID, 0.02, lowerLid) - 0.04
  }

  function findUpperLid(x: number): number {
    const roundness = (1 - x * x) ** 0.8
    const open = roundness * TALLEST_LID - 0.04

    return mix(open, findLowerLid(x), closedShare)
  }

  const upperEdge = LID_PLACES.map(function placeUpper(x) {
    return placeInEye(x, findUpperLid(x))
  })
  const lowerEdge = LID_PLACES.map(function placeLower(x) {
    return placeInEye(x, findLowerLid(x))
  })
  const above = LID_PLACES.map(function placeAbove(x) {
    return placeInEye(x * LID_COVER, Math.sqrt(1 - x * x) * LID_COVER)
  })
  const below = LID_PLACES.map(function placeBelow(x) {
    return placeInEye(x * LID_COVER, -Math.sqrt(1 - x * x) * LID_COVER)
  })
  const crease = LID_PLACES.slice(2, -2).map(function placeCrease(x) {
    const height = mix(0.92, 0.7, closedShare)

    return placeInEye(x, (1 - x * x) ** 0.8 * height + 0.02)
  })

  return {
    lids:
      writeLine([...upperEdge, ...above.reverse()]) +
      writeLine([...lowerEdge, ...below.reverse()]),
    lidLines: writeLine(upperEdge) + writeLine(lowerEdge) + writeLine(crease),
  }
}

// The thought waits behind the head and comes out from there.
function drawThought({ springs, thoughtTrail }: Mind) {
  const share = springs.thought.value

  if (share < 0.02) {
    return { trail: [], thought: '' }
  }

  const places = thoughtTrail.map(function placeOnSheet(place) {
    return {
      x: MIDDLE + mix(0.35, place.x, share) * BODY_SIZE,
      y: FLOOR + (mix(-0.75, place.y, share) - 0.87) * BODY_SIZE,
    }
  })
  const partLength = Math.floor(places.length / TRAIL_PARTS)

  const trail = Array.from(Array(TRAIL_PARTS).keys(), function drawPart(part) {
    const start = part * partLength

    return writeLine(places.slice(start, start + partLength + 1))
  })

  const [newest = { x: 0, y: 0 }] = places

  return {
    trail,
    thought: drawDisc(newest, { width: 44 * share, height: 44 * share }),
  }
}

function drawShadow({ springs }: Mind): string {
  const bodySize = BODY_SIZE * springs.nearness.value
  const center = {
    x: MIDDLE + Math.sin(springs.headRoll.value) * bodySize * 0.3,
    y: FLOOR,
  }

  return drawDisc(center, {
    width: bodySize * (0.74 + springs.squash.value * 0.7),
    height: 46,
  })
}

function drawDisc(center: Place, size: { width: number; height: number }) {
  const edge = CIRCLE_TURNS.map(function placeOnEdge(turn) {
    return {
      x: center.x + Math.cos(turn) * size.width,
      y: center.y + Math.sin(turn) * size.height,
    }
  })

  return writeLine(edge)
}
