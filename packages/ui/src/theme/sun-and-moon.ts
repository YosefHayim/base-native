import { type Disc, type Point, placeOnCircle } from './spread-outlines'

interface SunAndMoon {
  disc: string
  rays: string
  rayWidth: number
}

const SUN = { x: 8, y: 8, radius: 2.6 }
const MOON = { x: 9.35, y: 6.89, radius: 4.8 }

// The bite waits at the upper right of the sun and ends as the inside of the moon.
const FAR_BITE = { x: 14.8, y: 2.2, radius: 4.22 }
const MOON_BITE = { x: 11.3, y: 5.7, radius: 4.22 }

const RAY_COUNT = 8
const RAY_START = 4.9
const RAY_LENGTH = 1.7
const RAY_WIDTH = 1.5
const RAYS_GONE_AT = 0.42

// One drawing in a square of 16: 0 is the sun, 1 the moon, and between them the
// rays draw in and the disc is bitten into a crescent.
export function drawSunAndMoon(turned: number): SunAndMoon {
  const disc = moveBetween(SUN, MOON, turned)
  const bite = moveBetween(FAR_BITE, MOON_BITE, turned)
  const shownPart = Math.max(1 - turned / RAYS_GONE_AT, 0)

  return {
    disc: drawBittenDisc(disc, bite),
    rays: drawRays(shownPart),
    rayWidth: RAY_WIDTH * Math.min(shownPart * 2, 1),
  }
}

function drawRays(shownPart: number): string {
  const rayEnd = RAY_START + RAY_LENGTH * shownPart

  return [...Array(RAY_COUNT).keys()]
    .map(function drawRay(ray) {
      const turn = ray / RAY_COUNT
      const start = placeOnCircle({ ...SUN, radius: RAY_START }, turn)
      const end = placeOnCircle({ ...SUN, radius: rayEnd }, turn)

      return `M${writePoint(start)}L${writePoint(end)}`
    })
    .join('')
}

function drawBittenDisc(disc: Disc, bite: Disc): string {
  const distance = Math.hypot(bite.x - disc.x, bite.y - disc.y)

  if (distance >= disc.radius + bite.radius) {
    return drawWholeDisc(disc)
  }

  // The two circles cross at two points. The straight line between those stands
  // upright on the line between the middles.
  const alongLine =
    (distance ** 2 + disc.radius ** 2 - bite.radius ** 2) / (2 * distance)
  const fromLine = Math.sqrt(Math.max(disc.radius ** 2 - alongLine ** 2, 0))
  const acrossX = (bite.x - disc.x) / distance
  const acrossY = (bite.y - disc.y) / distance
  const middleX = disc.x + acrossX * alongLine
  const middleY = disc.y + acrossY * alongLine

  const firstCrossing = writePoint({
    x: middleX + acrossY * fromLine,
    y: middleY - acrossX * fromLine,
  })

  const secondCrossing = writePoint({
    x: middleX - acrossY * fromLine,
    y: middleY + acrossX * fromLine,
  })

  // An arc says with 1 that it takes the long way round.
  const discWay = Number(alongLine > 0)
  const biteWay = Number(alongLine > distance)
  const discSize = writePoint({ x: disc.radius, y: disc.radius })
  const biteSize = writePoint({ x: bite.radius, y: bite.radius })

  return [
    `M${firstCrossing}`,
    `A${discSize} 0 ${discWay} 0 ${secondCrossing}`,
    `A${biteSize} 0 ${biteWay} 1 ${firstCrossing}Z`,
  ].join('')
}

function drawWholeDisc({ x, y, radius }: Disc): string {
  const top = writePoint({ x, y: y - radius })
  const bottom = writePoint({ x, y: y + radius })
  const size = writePoint({ x: radius, y: radius })

  return `M${top}A${size} 0 0 0 ${bottom}A${size} 0 0 0 ${top}Z`
}

function moveBetween(start: Disc, end: Disc, turned: number): Disc {
  return {
    x: start.x + (end.x - start.x) * turned,
    y: start.y + (end.y - start.y) * turned,
    radius: start.radius + (end.radius - start.radius) * turned,
  }
}

// Rounded, so that a server and every browser write the same drawing.
function writePoint({ x, y }: Point): string {
  return `${roundToHundredth(x)} ${roundToHundredth(y)}`
}

function roundToHundredth(length: number): number {
  return Math.round(length * 100) / 100
}
