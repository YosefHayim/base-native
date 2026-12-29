import { writeLine } from '../words-and-labels/path-text'
import type { PlatePlace } from './sand-plate-figures'
import { readRimSwing, type Sand } from './sand-plate-grains'

interface SandPicture {
  rim: string
  underside: string
  // Where the rim swings to, up and down. Empty while it is still.
  swings: string
  shadows: string
  fine: string
  coarse: string
  airborne: string
  grainWidth: number
  lineWidth: number
  // 1 while the plate sounds: the resting sand steps back.
  softness: number
}

interface SpotOverPlate extends PlatePlace {
  height: number
}

interface SheetPoint {
  x: number
  y: number
}

type Camera = (spot: SpotOverPlate) => SheetPoint

interface RimPart {
  stepsPerSide: number
  height: number
  swingShare: number
}

export const SHEET_SIDE = 2600

const MIDDLE = SHEET_SIDE / 2
const PLATE_REACH = 1105
const RIM_REACH = 1.03
const CAMERA_DISTANCE = 6
const PLATE_THICKNESS = 0.05
const AIRBORNE_HEIGHT = 0.06
const SMALLEST_SWING = 0.004

const GRAINS_FOR_ONE_SHADOW = 6

const GRAIN_WIDTH = 21
const RIM_LINE = 0.6

const CORNERS: readonly PlatePlace[] = [
  { across: -RIM_REACH, deep: -RIM_REACH },
  { across: RIM_REACH, deep: -RIM_REACH },
  { across: RIM_REACH, deep: RIM_REACH },
  { across: -RIM_REACH, deep: RIM_REACH },
]

export function drawSand(sand: Sand, side: number): SandPicture {
  const camera = createCamera(sand.cameraAngle)
  const fine = createDots()
  const coarse = createDots()
  const airborne = createDots()
  const shadows = createDots()

  for (const [index, grain] of sand.grains.entries()) {
    const spot = camera(grain)

    if (grain.height > AIRBORNE_HEIGHT) {
      addDot(airborne, spot)

      // A few shadows are enough to see how high the sand flies.
      if (index % GRAINS_FOR_ONE_SHADOW == 0) {
        addDot(
          shadows,
          camera({ across: grain.across, deep: grain.deep, height: 0 }),
        )
      }
    } else if (grain.rhythm < 0.4) {
      addDot(fine, spot)
    } else {
      addDot(coarse, spot)
    }
  }

  return {
    rim: drawRim(sand, camera, { stepsPerSide: 1, height: 0, swingShare: 0 }),
    underside: drawRim(sand, camera, {
      stepsPerSide: 1,
      height: -PLATE_THICKNESS,
      swingShare: 0,
    }),
    swings: drawSwings(sand, camera),
    shadows: shadows.text,
    fine: fine.text,
    coarse: coarse.text,
    airborne: airborne.text,
    // A small drawing needs coarser sand to stay readable.
    grainWidth: GRAIN_WIDTH * (224 / side) ** 0.45,
    lineWidth: (RIM_LINE * SHEET_SIDE) / side,
    softness: Math.max(sand.speech, Math.min(1, sand.hearing * 4)),
  }
}

// Where a spot over the plate lands on the sheet, seen by the tilted camera.
function createCamera(angle: number): Camera {
  const upright = Math.sin(angle)
  const flat = Math.cos(angle)

  return function placeOnSheet({ across, deep, height }) {
    const nearness = deep * flat + height * upright
    const scale = (PLATE_REACH * CAMERA_DISTANCE) / (CAMERA_DISTANCE - nearness)

    return {
      x: Math.round(MIDDLE + across * scale),
      y: Math.round(MIDDLE + (deep * upright - height * flat) * scale),
    }
  }
}

function drawSwings(sand: Sand, camera: Camera): string {
  const cornerSwing = readRimSwing(sand, { across: 1, deep: 1 })

  if (Math.abs(cornerSwing) < SMALLEST_SWING) {
    return ''
  }

  const up = { stepsPerSide: 12, height: 0, swingShare: 1 }
  const down = { stepsPerSide: 12, height: 0, swingShare: -1 }

  return drawRim(sand, camera, up) + drawRim(sand, camera, down)
}

function drawRim(sand: Sand, camera: Camera, part: RimPart): string {
  const points: SheetPoint[] = []

  for (const [index, corner] of CORNERS.entries()) {
    const nextCorner = CORNERS[(index + 1) % CORNERS.length] ?? corner

    for (const sideStep of Array(part.stepsPerSide).keys()) {
      const share = sideStep / part.stepsPerSide
      const place = {
        across: corner.across + (nextCorner.across - corner.across) * share,
        deep: corner.deep + (nextCorner.deep - corner.deep) * share,
      }
      const swing = readRimSwing(sand, place) * part.swingShare

      points.push(camera({ ...place, height: part.height + swing }))
    }
  }

  return `${writeLine(points)}z`
}

interface Dots {
  text: string
  // Where the pen stands after the last dot.
  penX: number
  penY: number
}

function createDots(): Dots {
  return { text: '', penX: 0, penY: 0 }
}

// A dot is a line of one unit with round ends. It is written as the step from
// the dot before, and a minus also parts two numbers, to save letters.
function addDot(dots: Dots, { x, y }: SheetPoint) {
  const stepX = x - dots.penX
  const stepY = y - dots.penY

  if (stepY < 0) {
    dots.text += `m${stepX}${stepY}h1`
  } else {
    dots.text += `m${stepX} ${stepY}h1`
  }

  dots.penX = x + 1
  dots.penY = y
}
