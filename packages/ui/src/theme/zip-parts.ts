import {
  drawLine,
  mixPoints,
  readShare,
  round,
  shake,
  slowDown,
  smoothen,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import type { PlacedSceneMoment, SceneShape } from './theme-scene/theme-scene'
import {
  type ClothHalf,
  measureBeyond,
  mirrorOverFold,
  placeOnSeam,
  readDirection,
  type Seam,
  type Zip,
} from './zip-cloth'

// What of the zip is there at one moment, apart from the cloth.
export interface ZipParts {
  // The teeth, as ways along the seam from the button.
  teethFrom: number
  teethTo: number
  teethWidth: number
  sliderSize: number
  // Where the pull tab hangs, in degrees.
  tabSwing: number
}

const TOOTH_DISTANCE = 6
const STITCH_FROM_EDGE = 11
const STITCH_DISTANCE = 9
const STITCH_LENGTH = 4
const LINE = 1.5

const TEETH = '#8e8e95'
const METAL = '#f1f1f3'
const OUTLINE = '#101012'
const TAB = '#d4683f'
const STITCH = 'rim'

export function readZipParts(
  seconds: number,
  { wayUp, wayDown }: Seam,
  { isGettingDark, promise }: PlacedSceneMoment,
): ZipParts {
  const hover = promise.calm

  if (isGettingDark) {
    const ahead = smoothen(readShare(seconds, 0, 0.2))
    const grown = slowDown(readShare(seconds, 0, 0.12))
    const swinging = shake({
      secondsSince: seconds - 0.1,
      calming: 3.4,
      swingsPerSecond: 2.7,
    })

    return {
      teethFrom: -Math.max(wayUp * ahead, 26 * hover),
      teethTo: Math.max(wayDown * ahead, 52 * hover),
      teethWidth: Math.max(readShare(seconds, 0, 0.1), hover),
      sliderSize: Math.max(grown, 0.62 * hover),
      tabSwing: 34 * swinging + 12 * hover * Math.sin(hover * 5),
    }
  }

  const sinking = smoothen(readShare(seconds, 1.02, 1.3))
  const stuck = shake({
    secondsSince: seconds - 0.47,
    calming: 7,
    swingsPerSecond: 4,
  })
  const fallen = shake({
    secondsSince: seconds - 0.96,
    calming: 6,
    swingsPerSecond: 2.6,
  })
  const pulledUp = 1 - smoothen(readShare(seconds, 0.84, 1))

  return {
    teethFrom: -wayUp * (1 - sinking),
    teethTo: wayDown * (1 - sinking),
    teethWidth: 1 - readShare(seconds, 1.24, 1.32),
    sliderSize: 1 - smoothen(readShare(seconds, 1.06, 1.2)),
    tabSwing: 172 * pulledUp + 26 * stuck + 24 * fallen,
  }
}

// Below the slider the teeth are closed. Above it each half takes its own along.
export function drawTeeth(
  halves: readonly ClothHalf[],
  { seam, zip, parts }: { seam: Seam; zip: Zip; parts: ZipParts },
): SceneShape[] {
  if (zip.opened == 0) {
    return drawClosedTeeth(seam, parts.teethFrom, parts)
  }

  const looseTeeth = halves.flatMap(function drawHalf(half) {
    return listLooseTeeth(half, { seam, zip, parts }).map(drawLine)
  })

  return [
    ...drawClosedTeeth(seam, zip.pulled + 6 * seam.size, parts),
    ...drawToothLines(looseTeeth, parts),
  ]
}

// Both ends of every tooth on the folded cloth of one half.
export function listLooseTeeth(
  half: ClothHalf,
  { seam, zip, parts }: { seam: Seam; zip: Zip; parts: ZipParts },
): [Point, Point][] {
  const from = Math.max(parts.teethFrom, seam.clothStart)
  const to = Math.min(zip.pulled - 12 * seam.size, seam.clothEnd)

  return listTeeth(seam, from, to)
    .filter(function isOnThisSide(tooth) {
      return readToothSide(tooth) == readDirection(half.side)
    })
    .map(function foldOver(tooth) {
      const [from, to] = findToothEnds(seam, tooth)

      return [
        mirrorOverFold(from, zip.slider, half.outward),
        mirrorOverFold(to, zip.slider, half.outward),
      ]
    })
}

export function drawClosedTeeth(
  seam: Seam,
  from: number,
  parts: ZipParts,
): SceneShape[] {
  const teeth = listTeeth(seam, from, parts.teethTo).map(
    function drawTooth(tooth) {
      return drawLine(findToothEnds(seam, tooth))
    },
  )

  return drawToothLines(teeth, parts)
}

function drawToothLines(
  teeth: readonly string[],
  { teethWidth }: ZipParts,
): SceneShape[] {
  if (teeth.length == 0 || teethWidth < 0.04) {
    return []
  }

  const strokeWidth = round(LINE * teethWidth)

  return [{ path: teeth.join(''), stroke: TEETH, strokeWidth }]
}

// Teeth keep their number, counted from the button, so they never slide.
function listTeeth({ size }: Seam, from: number, to: number): number[] {
  const distance = TOOTH_DISTANCE * size
  const first = Math.ceil(from / distance)
  const count = Math.max(Math.floor(to / distance) - first + 1, 0)

  return [...Array(count).keys()].map(function countOn(place) {
    return first + place
  })
}

function readToothSide(tooth: number): 1 | -1 {
  if (tooth % 2 == 0) {
    return 1
  }

  return -1
}

function findToothEnds(seam: Seam, tooth: number): [Point, Point] {
  const { size } = seam
  const below = tooth * TOOTH_DISTANCE * size
  const side = readToothSide(tooth) * size

  return [
    placeOnSeam(seam, below, -1.6 * side),
    placeOnSeam(seam, below, 4.4 * side),
  ]
}

// A dashed line beside the teeth, as far as the cloth is folded over there.
export function drawStitches(
  half: ClothHalf,
  seam: Seam,
  zip: Zip,
): SceneShape[] {
  const { slider, pulled } = zip
  const beside = STITCH_FROM_EDGE * seam.size * readDirection(half.side)
  const start = placeOnSeam(seam, seam.clothStart, beside)
  const end = placeOnSeam(seam, Math.min(pulled, seam.clothEnd), beside)
  const startBeyond = measureBeyond(start, slider, half.outward)
  const endBeyond = measureBeyond(end, slider, half.outward)

  if (startBeyond <= 0) {
    return []
  }

  let foldedShare = 1

  if (endBeyond < 0) {
    foldedShare = startBeyond / (startBeyond - endBeyond)
  }

  const from = mirrorOverFold(start, slider, half.outward)
  const to = mirrorOverFold(
    mixPoints(start, end, foldedShare),
    slider,
    half.outward,
  )
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  const stitches = [...Array(Math.floor(length / STITCH_DISTANCE)).keys()]

  const path = stitches
    .map(function drawStitch(stitch) {
      // Counted from the upper end, which belongs to the cloth.
      const stitchStart = stitch * STITCH_DISTANCE
      const stitchEnd = stitchStart + STITCH_LENGTH

      return drawLine([
        mixPoints(from, to, stitchStart / length),
        mixPoints(from, to, stitchEnd / length),
      ])
    })
    .join('')

  return [{ path, stroke: STITCH, strokeWidth: LINE }]
}

export function drawSlider(
  place: Point,
  seam: Seam,
  { sliderSize, tabSwing }: ZipParts,
): SceneShape[] {
  if (sliderSize < 0.03) {
    return []
  }

  const scale = round(sliderSize * seam.size)
  const turned = `rotate(${round(seam.tilt)}) scale(${scale})`
  const body = `translate(${writePoint(place)}) ${turned}`
  const tab = `${body} translate(0 1) rotate(${round(tabSwing)})`
  const outline = { stroke: OUTLINE, strokeWidth: LINE / seam.size } as const

  return [
    { path: SLIDER_BODY, transform: body, fill: METAL, ...outline },
    { path: PULL_TAB, transform: tab, fill: TAB, ...outline },
    { path: 'M0 13V25', transform: tab, stroke: METAL, strokeWidth: 3 },
    { path: SLIDER_BRIDGE, transform: body, fill: METAL, ...outline },
  ]
}

const SLIDER_BODY =
  'M-10.5 -8C-10.5 -11 -8.5 -12.5 -6 -12.5H6C8.5 -12.5 10.5 -11 10.5 -8C10.5 -2 7.5 1 7.2 9C7.1 11.4 6 12.5 3.8 12.5H-3.8C-6 12.5 -7.1 11.4 -7.2 9C-7.5 1 -10.5 -2 -10.5 -8Z'

const PULL_TAB =
  'M-2.4 -2.5H2.4L4.8 6V27C4.8 30 3 31.5 0 31.5C-3 31.5 -4.8 30 -4.8 27V6Z'

const SLIDER_BRIDGE = 'M-3 -5A3 3 0 0 1 3 -5V1A3 3 0 0 1 -3 1Z'
