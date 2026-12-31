import { mix, round, writePoint } from './scene-motion'
import { type Point, placeOnCircle } from './spread-outlines'
import type { SceneColor, SceneShape } from './theme-scene/theme-scene'

// Everything on the moon is measured from its middle, and moves along with it.
export interface MoonPlace {
  middle: Point
  scale: number
  // How far it rocks to the right, in degrees.
  rock: number
}

export interface MoonLook {
  // 0 is the moon, 1 the sun.
  sunny: number
  // How far the rays have come out. They swing a little past 1.
  rays: number
  // 0 sleeps, 1 is awake, more is surprised.
  eyesOpen: number
  color: SceneColor
}

// How large the moon is next to the kid on it.
const MOON_SIZE = 0.85

const MOON_RADIUS = 30
const BITE_RADIUS = 26

// The two tips where the bite cuts the disc. The lower one carries the knees.
const KNEE_TIP = { x: 30, y: 0.4 }
const PILLOW_TIP = { x: -14.4, y: -26.3 }

// The middle of the thick part, where the disc of the sun grows from.
const THICK_PART = { x: -8.6, y: 15.4 }

const RAY_COUNT = 12
const RAY_START = 34.5
const RAY_LENGTH = 6.5

const SUN_COLOR = '#ffd766'
const RAY_COLOR = '#f0a92b'
const FACE_COLOR = '#6b4410'
const CHEEK_COLOR = '#e88a4c'
const GLINT = '#fff6dc'
const LINE = 0.85

export function placeOnMoon(
  { middle, scale, rock }: MoonPlace,
  { x, y }: Point,
): Point {
  const turn = (rock * Math.PI) / 180

  return {
    x: middle.x + (Math.cos(turn) * x - Math.sin(turn) * y) * scale,
    y: middle.y + (Math.sin(turn) * x + Math.cos(turn) * y) * scale,
  }
}

export function drawMoonBed(place: MoonPlace, look: MoonLook): SceneShape[] {
  const transform = writePlace(place)

  const shapes: SceneShape[] = [
    ...drawSun(look),
    { path: CRESCENT, fill: look.color, stroke: 'ink', strokeWidth: LINE },
    ...CRATERS,
    ...drawFace(look.eyesOpen),
  ]

  return shapes.map(function placeShape(shape) {
    return { ...shape, transform }
  })
}

function writePlace({ middle, scale, rock }: MoonPlace): string {
  const size = round(scale * MOON_SIZE)

  return `translate(${writePoint(middle)}) rotate(${round(rock)}) scale(${size})`
}

// The disc grows out of the crescent and fills its hollow.
function drawSun({ sunny, rays }: MoonLook): SceneShape[] {
  if (sunny < 0.02) {
    return []
  }

  const radius = MOON_RADIUS * mix(0.4, 1, sunny)
  const middle = {
    x: mix(THICK_PART.x, 0, sunny),
    y: mix(THICK_PART.y, 0, sunny),
  }
  const disc = drawCircle(middle, radius)
  const sun: SceneShape = {
    path: disc,
    fill: SUN_COLOR,
    stroke: 'ink',
    strokeWidth: LINE,
  }

  if (rays < 0.05) {
    return [sun]
  }

  return [
    {
      path: drawRays(rays),
      stroke: RAY_COLOR,
      strokeWidth: 2.4 * Math.min(rays, 1),
    },
    sun,
  ]
}

function drawCircle({ x, y }: Point, radius: number): string {
  const size = `${round(radius)} ${round(radius)}`
  const left = writePoint({ x: x - radius, y })
  const right = writePoint({ x: x + radius, y })

  return `M${left}A${size} 0 1 1 ${right}A${size} 0 1 1 ${left}Z`
}

function drawRays(shownPart: number): string {
  const rays = [...Array(RAY_COUNT).keys()].map(function drawRay(ray) {
    const turn = ray / RAY_COUNT
    const isLong = ray % 2 == 0
    const length = RAY_LENGTH * shownPart * (0.6 + 0.4 * Number(isLong))
    const start = placeOnCircle({ x: 0, y: 0, radius: RAY_START }, turn)
    const end = placeOnCircle({ x: 0, y: 0, radius: RAY_START + length }, turn)

    return `M${writePoint(start)}L${writePoint(end)}`
  })

  return rays.join('')
}

function drawFace(eyesOpen: number): SceneShape[] {
  const line = { stroke: FACE_COLOR, strokeWidth: 1 } as const

  return [
    ...drawMoonEye(-14.4, eyesOpen),
    ...drawMoonEye(-4.6, eyesOpen),
    { path: 'M-11.6 20.4Q-9.5 22.6 -7.4 20.4', ...line },
    { path: drawCircle({ x: -17.4, y: 18.6 }, 1.7), fill: CHEEK_COLOR },
    { path: drawCircle({ x: -1.6, y: 18.6 }, 1.7), fill: CHEEK_COLOR },
  ]
}

// Asleep, the lashes hang down.
function drawMoonEye(x: number, eyesOpen: number): SceneShape[] {
  const line = { stroke: FACE_COLOR, strokeWidth: 1 } as const

  if (eyesOpen < 0.4) {
    return [
      {
        path: `M${round(x - 2.6)} 15.4Q${x} 18 ${round(x + 2.6)} 15.4`,
        ...line,
      },
    ]
  }

  return [
    { path: drawCircle({ x, y: 15.4 }, 1.8 * eyesOpen), fill: FACE_COLOR },
    { path: drawCircle({ x: x + 0.5, y: 14.7 }, 0.6 * eyesOpen), fill: GLINT },
  ]
}

const CRESCENT = [
  `M${writePoint(KNEE_TIP)}`,
  `A${MOON_RADIUS} ${MOON_RADIUS} 0 1 1 ${writePoint(PILLOW_TIP)}`,
  `A${BITE_RADIUS} ${BITE_RADIUS} 0 0 0 ${writePoint(KNEE_TIP)}Z`,
].join('')

const CRATERS: SceneShape[] = [
  {
    path: drawCircle({ x: 9.5, y: 20.6 }, 2.8),
    fill: FACE_COLOR,
    opacity: 0.14,
  },
  {
    path: drawCircle({ x: 15.6, y: 16.8 }, 1.4),
    fill: FACE_COLOR,
    opacity: 0.14,
  },
  { path: drawCircle({ x: -23, y: 6 }, 2), fill: FACE_COLOR, opacity: 0.14 },
]
