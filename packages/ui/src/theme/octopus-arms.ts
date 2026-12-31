import { keepBetween } from '../device/keep-between'
import { drawTaperedLimb, FIGURE_LINE } from './figure-parts'
import { findGripPlace } from './octopus-cloth'
import { drawOval, mix, mixPoints, smoothen } from './scene-motion'
import type { Point } from './spread-outlines'
import type { SceneScreen, SceneShape } from './theme-scene/theme-scene'

export interface OctopusArm {
  position: number
  // How far it reaches from the button to the edge of the screen, from 0 to 1.
  reach: number
  // 1 hangs in a wide bow, 0 is tight.
  slack: number
  // 1 is a tip that is curled around the hem.
  grip: number
}

export interface OctopusBody extends Point {
  size: number
  // 0 is all arms straight in, 1 is all of them curled around the button.
  curled: number
}

// Without a hem to hold, the eight arms hang evenly around the button.
const RESTING_ANGLES = [208, -28, 6, 40, 73, 107, 140, 174]

const WIDTH_AT_BODY = 15
const WIDTH_AT_TIP = 4.5
const SHORTEST_ARM = 14
export const STEPS_TO_HEM = 22
const STEPS_IN_CURL = 12
const SUCKER_DISTANCE = 17

// The middle line of an arm: a soft wave from the body to the hem, and then the
// tip that curls around it.
export function findArmLine(
  arm: OctopusArm,
  body: OctopusBody,
  screen: SceneScreen,
): Point[] {
  const { button } = screen
  const isFree = keepBetween(1 - arm.reach * 6, 0, 1)
  const held = mixPoints(
    findGripPlace(arm.position, arm.reach, screen),
    { x: body.x, y: body.y + 9 },
    isFree,
  )
  const restingAngle = ((RESTING_ANGLES[arm.position] ?? 0) * Math.PI) / 180
  const hangingOut = body.curled * isFree * body.size
  const side = pickSide(arm.position)

  const towardsGrip = Math.atan2(held.y - body.y, held.x - body.x)
  const besideBody = mix(
    Math.cos(towardsGrip) * 8,
    Math.cos(restingAngle) * 10,
    isFree,
  )
  const root = { x: body.x + besideBody * body.size, y: body.y }

  const hem = {
    x: held.x + Math.cos(restingAngle) * 30 * hangingOut,
    y: held.y + Math.sin(restingAngle) * 27 * hangingOut,
  }

  const along = { x: hem.x - root.x, y: hem.y - root.y }
  const length = Math.hypot(along.x, along.y)

  if (length < SHORTEST_ARM) {
    return []
  }

  const bow = side * mix(0.05, 0.2, arm.slack)
  const wave = -side * 0.045

  const lineToHem = [...Array(STEPS_TO_HEM + 1).keys()].map(
    function placeStep(step) {
      const share = step / STEPS_TO_HEM
      const aside =
        bow * Math.sin(share * Math.PI) + wave * Math.sin(share * Math.PI * 2)

      return {
        x: root.x + along.x * share - along.y * aside,
        y: root.y + along.y * share + along.x * aside,
      }
    },
  )

  // A short arm has hardly any curl, so that eight small tips can be told apart.
  const curlSize = keepBetween((length - 12) / 40, 0.12, 1) * body.size
  const lastStep = lineToHem.at(-2) ?? button
  const direction = Math.atan2(hem.y - lastStep.y, hem.x - lastStep.x)
  const curl = curlTip({
    start: hem,
    direction,
    turn: -side * mix(200, 320, arm.grip),
    size: curlSize,
  })

  return [...lineToHem, ...curl]
}

function pickSide(position: number): number {
  if (position % 2 == 0) {
    return 1
  }

  return -1
}

// A spiral: every step turns by the same angle and is a little shorter.
function curlTip({
  start,
  direction,
  turn,
  size,
}: {
  start: Point
  direction: number
  // In degrees, over the whole curl.
  turn: number
  size: number
}): Point[] {
  const turnInStep = (turn * Math.PI) / 180 / STEPS_IN_CURL
  const curl: Point[] = []
  let place = start
  let angle = direction

  for (const step of Array(STEPS_IN_CURL).keys()) {
    const stepLength = mix(5.6, 2.2, step / STEPS_IN_CURL) * size

    angle += turnInStep
    place = {
      x: place.x + Math.cos(angle) * stepLength,
      y: place.y + Math.sin(angle) * stepLength,
    }
    curl.push(place)
  }

  return curl
}

export function drawOctopusArm(
  arm: OctopusArm,
  body: OctopusBody,
  screen: SceneScreen,
): SceneShape[] {
  const middleLine = findArmLine(arm, body, screen)

  if (middleLine.length == 0) {
    return []
  }

  return [
    {
      path: drawTaperedLimb({
        middleLine,
        startWidth: WIDTH_AT_BODY * body.size,
        endWidth: WIDTH_AT_TIP * body.size,
      }),
      fill: 'page',
      stroke: 'ink',
      strokeWidth: FIGURE_LINE * body.size,
    },
    ...drawSuckers(middleLine, body),
  ]
}

// The suckers sit in one row and get smaller towards the tip.
function drawSuckers(
  middleLine: readonly Point[],
  { size }: OctopusBody,
): SceneShape[] {
  const [root] = middleLine
  const hem = middleLine[STEPS_TO_HEM]

  if (root == null || hem == null) {
    return []
  }

  const length = Math.hypot(hem.x - root.x, hem.y - root.y)
  const isLongEnough = smoothen(keepBetween((length - 60) / 30, 0, 1))

  if (isLongEnough == 0) {
    return []
  }

  const suckerCount = Math.floor((length - 34) / SUCKER_DISTANCE)

  const row = [...Array(suckerCount).keys()].map(function drawSucker(sucker) {
    const share = 1 - (sucker * SUCKER_DISTANCE + 6) / length
    const place = readLine(middleLine, share * STEPS_TO_HEM)
    const radius = mix(2.7, 1.1, share) * size

    return drawOval(place, radius, radius)
  })

  return [{ path: row.join(''), fill: 'ink', opacity: 0.22 * isLongEnough }]
}

function readLine(line: readonly Point[], step: number): Point {
  const before = line[Math.floor(step)] ?? { x: 0, y: 0 }
  const after = line[Math.floor(step) + 1] ?? before

  return mixPoints(before, after, step % 1)
}
