import { keepBetween } from '../device/keep-between'
import { findDrawingSize } from './figure-parts'
import { makePlayable } from './playable-scene'
import { drawRoundButton, SCENE_BUTTON_RADIUS } from './scene-button'
import {
  drawLine,
  drawOval,
  mix,
  mixPoints,
  readShare,
  round,
  settle,
  shake,
  slowDown,
  smoothen,
  toDegrees,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import {
  layPages,
  type PlacedSceneMoment,
  type ScenePicture,
  type SceneScreen,
  type SceneShape,
  type UpperPage,
} from './theme-scene/theme-scene'

interface Balloon {
  radius: number
  wobble: number
  lean: number
}

interface Skin {
  edge: Point[]
  shine: Point[]
  middle: Point
  direction: number
}

interface Jumper {
  lift: number
  crouch: number
  arms: number
  speed: number
  spin: number
}

interface Cushion {
  high: number
  wide: number
}

const SCENE_SECONDS = 2.05
const FIRST_LANDING = 0.32
const SECOND_LANDING = 0.52
const LAST_LANDING = 0.75
const PLUG_OUT = 0.3
const THROWN_UP = 0.42
const LANDED_AGAIN = 1.12

const LINE = 1.5
const CAP_BALL = '#d4683f'
const SKIN_COLOR = '#55555e'
const SHINE_COLOR = '#fafafa'
const SKIN_STEPS = 120
const JUMPER_INSIDE = -35
const JUMPER_HEIGHT = 34
const JUMPER_SIZE_ON_PHONE = 2.5

// Somebody jumps on the button like on an air cushion and blows up the dark page.
// For the light one the plug comes out and the air throws them up.
export const airCushionScene = makePlayable({
  name: 'air-cushion',
  secondsToDark: SCENE_SECONDS,
  secondsToLight: SCENE_SECONDS,
  secondPress: 'turns-back',
  draw: drawAirCushion,
})

function drawAirCushion(moment: PlacedSceneMoment): ScenePicture {
  const { action, button, isGettingDark, isMirrored, promise } = moment
  const hover = promise.calm
  const coveringRadius = findCoveringRadius(moment)
  let seconds = 0

  if (action.kind == 'pressed') {
    seconds = action.time * SCENE_SECONDS
  }

  let balloon = inflate(seconds, coveringRadius)
  let jumper = jumpForNight(seconds, hover)
  let cushion = pressForNight(seconds, hover)
  let turned = smoothen(readShare(seconds, LAST_LANDING, LAST_LANDING + 0.34))
  let darkPlace: 'on-new-page' | 'on-old-page' = 'on-new-page'
  let lightPlace: 'on-new-page' | 'on-old-page' = 'on-old-page'

  if (isGettingDark == false) {
    balloon = deflate(seconds, coveringRadius)
    jumper = jumpForDay(seconds, hover)
    cushion = pressForDay(seconds, hover)
    turned = 1 - smoothen(readShare(seconds, 0.62, 1))
    darkPlace = 'on-old-page'
    lightPlace = 'on-new-page'
  }

  const foot = {
    x: button.x,
    y: button.y + SCENE_BUTTON_RADIUS * (1 - 2 * cushion.high) + 1,
  }

  const figures = [
    ...drawJumper(jumper, foot, pickJumperScale(moment)),
    ...drawRoundButton({ place: button, turned, isMirrored, ...cushion }),
  ]

  const skin = placeSkin(balloon, moment)
  const upperPage = showInflatedPage(balloon, skin, coveringRadius)
  let skinShapes: SceneShape[] = []

  if (upperPage.kind == 'cut') {
    skinShapes = drawSkin(skin, balloon.radius)
  }

  return {
    pieces: layPages(pickPageOnTop(isGettingDark), upperPage),
    art: [
      { place: lightPlace, theme: 'light', shapes: figures },
      { place: darkPlace, theme: 'dark', shapes: [...skinShapes, ...figures] },
    ],
  }
}

function pickPageOnTop(isGettingDark: boolean) {
  if (isGettingDark) {
    return 'new'
  }

  return 'old'
}

// The page inside the balloon

function showInflatedPage(
  { radius, wobble }: Balloon,
  { edge, middle, direction }: Skin,
  coveringRadius: number,
): UpperPage {
  if (radius < 8) {
    return { kind: 'gone' }
  }

  if (radius > coveringRadius - 2) {
    return { kind: 'whole' }
  }

  // An oval inside the skin. Along the balloon it's stretched, across it isn't.
  const room = 1 - Math.abs(wobble) * 0.5

  return {
    kind: 'cut',
    outline: edge,
    phoneCut: {
      kind: 'oval',
      middle,
      radiusAlong: radius * (1 + wobble) * room,
      radiusAcross: radius * (1 - wobble) * room,
      turn: toDegrees(direction),
    },
  }
}

function findNeckOfBalloon({ button }: SceneScreen): Point {
  return { x: button.x, y: button.y + SCENE_BUTTON_RADIUS - 6 }
}

// The balloon lies towards the middle of the page, also from a button far down.
function findDirection({ button, height }: SceneScreen): number {
  if (button.y > height / 2) {
    return -2.2
  }

  return 2.2
}

function findCoveringRadius(screen: SceneScreen): number {
  const { width, height } = screen
  const neck = findNeckOfBalloon(screen)
  const direction = findDirection(screen)
  const middle = {
    x: neck.x + Math.cos(direction) * height * 0.52,
    y: neck.y + Math.sin(direction) * height * 0.52,
  }

  const farthestX = Math.max(middle.x, width - middle.x)
  const farthestY = Math.max(middle.y, height - middle.y)
  const farthest = Math.hypot(farthestX, farthestY)

  return Math.max(height * 0.98, farthest * 1.08)
}

function inflate(seconds: number, coveringRadius: number): Balloon {
  const breath = { calming: 11, swingsPerSecond: 2.6 }
  const tremble = { calming: 7, swingsPerSecond: 5 }
  const sinceFirst = seconds - FIRST_LANDING
  const sinceSecond = seconds - SECOND_LANDING
  const sinceLast = seconds - LAST_LANDING
  const lastBreath = smoothen(
    readShare(seconds, LAST_LANDING, LAST_LANDING + 0.24),
  )

  return {
    radius:
      62 * settle({ ...breath, secondsSince: sinceFirst }) +
      104 * settle({ ...breath, secondsSince: sinceSecond }) +
      (coveringRadius - 166) * lastBreath,
    wobble:
      0.09 * shake({ ...tremble, secondsSince: sinceFirst }) +
      0.08 * shake({ ...tremble, secondsSince: sinceSecond }) +
      0.05 * shake({ secondsSince: sinceLast, calming: 6, swingsPerSecond: 4 }),
    lean:
      0.12 *
      shake({ secondsSince: sinceSecond, calming: 5, swingsPerSecond: 3 }),
  }
}

function deflate(seconds: number, coveringRadius: number): Balloon {
  const emptied = readShare(seconds, PLUG_OUT, 0.98)
  const flutter = emptied * (1 - emptied) * 4

  return {
    radius: coveringRadius * (1 - emptied) ** 1.7,
    wobble: 0.13 * flutter * Math.sin(seconds * 44),
    lean: 0.42 * emptied * flutter * Math.sin(seconds * 21),
  }
}

function placeSkin(balloon: Balloon, screen: SceneScreen): Skin {
  const neck = findNeckOfBalloon(screen)
  const direction = findDirection(screen) + balloon.lean
  const away = Math.min(balloon.radius * 0.93, screen.height * 0.52)
  const middle = {
    x: neck.x + Math.cos(direction) * away,
    y: neck.y + Math.sin(direction) * away,
  }

  const edge = [...Array(SKIN_STEPS).keys()].map(function placeOnSkin(step) {
    const angle = (step / SKIN_STEPS) * Math.PI * 2
    const fromNeck = angle - direction
    const stretch =
      balloon.wobble * Math.cos(fromNeck * 2) +
      balloon.wobble * 0.5 * Math.sin(fromNeck * 3)
    const distance = balloon.radius * (1 + stretch)

    return {
      x: middle.x + Math.cos(angle) * distance,
      y: middle.y + Math.sin(angle) * distance,
    }
  })

  const shine = edge
    .slice(SKIN_STEPS * 0.44, SKIN_STEPS * 0.56)
    .map(function moveInside(point) {
      return mixPoints(point, middle, 13 / Math.max(balloon.radius, 26))
    })

  return { edge, shine, middle, direction }
}

// Half of the line lies outside the page, where it isn't seen.
function drawSkin({ edge, shine }: Skin, radius: number): SceneShape[] {
  return [
    { path: `${drawLine(edge)}Z`, stroke: SKIN_COLOR, strokeWidth: LINE * 2 },
    {
      path: drawLine(shine),
      stroke: SHINE_COLOR,
      strokeWidth: LINE,
      opacity: 0.75 * keepBetween((radius - 14) / 40, 0, 1),
    },
  ]
}

// The jumper

function readJumpHeight(
  seconds: number,
  { start, end, highest }: { start: number; end: number; highest: number },
): number {
  const flown = readShare(seconds, start, end)

  return 4 * flown * (1 - flown) * highest
}

// How deep the knees or the cushion go down in a landing.
function readLanding(seconds: number, landing: number, length: number): number {
  const share = readShare(seconds, landing - 0.02, landing + length)

  return Math.sin(share * Math.PI)
}

function jumpForNight(seconds: number, hover: number): Jumper {
  if (seconds < FIRST_LANDING) {
    const out = readShare(seconds, 0.02, FIRST_LANDING)
    const climbed = slowDown(readShare(out, 0, 0.55))
    const hop = readJumpHeight(out, { start: 0.2, end: 1, highest: 15 })

    return {
      lift: mix(-36, 0, climbed) + 22 * hover * (1 - climbed) + hop,
      crouch: 0.25 * (1 - out),
      arms: mix(-0.2, 1, out),
      speed: mix(-1, 1, out),
      spin: 0,
    }
  }

  const firstJump = readJumpHeight(seconds, {
    start: FIRST_LANDING + 0.06,
    end: SECOND_LANDING,
    highest: 15,
  })
  const secondJump = readJumpHeight(seconds, {
    start: SECOND_LANDING + 0.06,
    end: LAST_LANDING,
    highest: 27,
  })

  const height = firstJump + secondJump
  const sinking = smoothen(readShare(seconds, 1.22, 1.5))
  const crouch = Math.max(
    readLanding(seconds, FIRST_LANDING, 0.1),
    readLanding(seconds, SECOND_LANDING, 0.1),
    readLanding(seconds, LAST_LANDING, 0.24),
    0.4 * sinking,
  )
  const body = { lift: height - 38 * sinking, crouch, spin: 0 }

  if (seconds < LAST_LANDING) {
    const falling = readShare(seconds, SECOND_LANDING, LAST_LANDING)

    return {
      ...body,
      arms: mix(0.1, 1, height / 20),
      speed: Math.cos((falling + 1) * Math.PI),
    }
  }

  const cheering = readShare(seconds, LAST_LANDING + 0.14, 1.06)

  return { ...body, arms: 0.9 * cheering * (1 - sinking), speed: -0.2 }
}

function jumpForDay(seconds: number, hover: number): Jumper {
  if (seconds < THROWN_UP) {
    const climbed = slowDown(readShare(seconds, 0.02, 0.2))
    const stamp = readLanding(seconds, PLUG_OUT, 0.12)
    const hop = readJumpHeight(seconds, {
      start: 0.14,
      end: PLUG_OUT,
      highest: 9,
    })

    return {
      lift: mix(-36, 0, climbed) + 22 * hover * (1 - climbed) + hop,
      crouch: stamp,
      arms: mix(0, 0.7, climbed) * (1 - stamp),
      speed: mix(-0.8, 0.5, climbed),
      spin: 0,
    }
  }

  const flown = readShare(seconds, THROWN_UP, LANDED_AGAIN)
  const tucked = Math.sin(readShare(flown, 0.16, 0.86) * Math.PI)
  const landing = readLanding(seconds, LANDED_AGAIN, 0.22)
  const sinking = smoothen(readShare(seconds, 1.34, 1.6))
  const height = readJumpHeight(seconds, {
    start: THROWN_UP,
    end: LANDED_AGAIN,
    highest: 27,
  })

  return {
    lift: height - 38 * sinking,
    crouch: Math.max(tucked * 0.85, landing, 0.4 * sinking),
    arms: mix(1, 0.2, tucked) * (1 - sinking),
    speed: mix(-1, 1, flown) * (1 - readShare(seconds, LANDED_AGAIN, 1.3)),
    spin: -360 * smoothen(readShare(flown, 0.14, 0.84)),
  }
}

// The cushion

function pressForNight(seconds: number, hover: number): Cushion {
  const pressed =
    0.42 * readLanding(seconds, FIRST_LANDING, 0.12) +
    0.46 * readLanding(seconds, SECOND_LANDING, 0.12) +
    0.6 * readLanding(seconds, LAST_LANDING, 0.2)
  const ringing =
    0.08 *
      shake({
        secondsSince: seconds - LAST_LANDING - 0.2,
        calming: 8,
        swingsPerSecond: 3.4,
      }) +
    0.06 *
      shake({ secondsSince: seconds - 1.48, calming: 9, swingsPerSecond: 3 })

  return {
    high: 1 - pressed + ringing - 0.06 * hover,
    wide: 1 + pressed * 0.32 - ringing * 0.6 + 0.03 * hover,
  }
}

function pressForDay(seconds: number, hover: number): Cushion {
  const pressed =
    0.45 * readLanding(seconds, PLUG_OUT, 0.1) +
    0.42 * readLanding(seconds, LANDED_AGAIN, 0.18)
  const filled = Math.sin(readShare(seconds, PLUG_OUT + 0.08, 1.04) * Math.PI)
  const trembling = 0.04 * filled * Math.sin(seconds * 70)
  const ringing =
    0.08 *
      shake({
        secondsSince: seconds - LANDED_AGAIN - 0.18,
        calming: 8,
        swingsPerSecond: 3.4,
      }) +
    0.06 *
      shake({ secondsSince: seconds - 1.58, calming: 9, swingsPerSecond: 3 })

  return {
    high: 1 - pressed + 0.34 * filled + trembling + ringing - 0.06 * hover,
    wide:
      1 +
      pressed * 0.32 +
      0.24 * filled -
      trembling -
      ringing * 0.6 +
      0.03 * hover,
  }
}

// Under the top of the page the jumper has less room for its highest jump.
function pickJumperScale(screen: SceneScreen): number {
  const room = screen.button.y - SCENE_BUTTON_RADIUS
  const largest = JUMPER_SIZE_ON_PHONE * findDrawingSize(screen)

  return keepBetween(room / (JUMPER_HEIGHT + 12), 1, largest)
}

function drawJumper(
  jumper: Jumper,
  foot: Point,
  largestScale: number,
): SceneShape[] {
  if (jumper.lift < JUMPER_INSIDE) {
    return []
  }

  const { crouch, arms, speed, spin, lift } = jumper

  // It fits behind the button while it's in there, and grows on its way out.
  const scale = mix(1, largestScale, readShare(lift, JUMPER_INSIDE, -8))
  const lineSize = Math.min(scale, JUMPER_SIZE_ON_PHONE)
  const hip = { x: 0, y: -mix(11.5, 5, crouch) }
  const neck = { x: 1.6 * crouch, y: hip.y - mix(9.5, 8, crouch) }
  const head = { x: neck.x + 0.6, y: neck.y - 5.2 }
  const place = writePoint({ x: foot.x, y: foot.y - lift * scale })
  const transform = `translate(${place}) scale(${round(scale)}) rotate(${round(spin)} 0 -14)`
  const line = {
    transform,
    stroke: 'ink',
    strokeWidth: LINE / lineSize,
  } as const
  const capTip = {
    x: head.x - 12 + 3 * Math.abs(speed),
    y: head.y - 3 - 9 * speed,
  }

  const shapes: SceneShape[] = [
    { path: drawLegs(hip, crouch), ...line },
    { path: drawArms(neck, arms), ...line },
    { path: drawShirt(neck, hip, speed), fill: 'page', ...line },
    { path: drawOval(head, 5, 5), fill: 'page', ...line },
    { path: drawCap(head, capTip), fill: 'page', ...line },
    { path: drawOval(capTip, 2.1, 2.1), fill: CAP_BALL, transform },
    {
      path: drawOval({ x: head.x + 2.5, y: head.y + 0.7 }, 0.85, 0.85),
      fill: 'ink',
      transform,
    },
  ]

  if (lift >= 0) {
    return shapes
  }

  // What is still in the button must not come out at its lower side.
  const outside = {
    left: foot.x - 100,
    top: foot.y - 200,
    width: 200,
    height: 200 + SCENE_BUTTON_RADIUS,
  }

  return shapes.map(function hideInButton(shape) {
    return { ...shape, clip: outside }
  })
}

function drawLegs(hip: Point, crouch: number): string {
  const kneeOut = mix(2.6, 6.6, crouch)
  const kneeY = round(hip.y * 0.52)
  const hipY = round(hip.y)

  return [
    `M-1.6 ${hipY}Q${round(-kneeOut)} ${kneeY} -2.8 -0.8H-4.6`,
    `M1.6 ${hipY}Q${round(kneeOut + 1)} ${kneeY} 2.8 -0.8H5`,
  ].join('')
}

function drawArms(neck: Point, arms: number): string {
  const handX = mix(5.4, 8.6, arms)
  const handY = mix(neck.y + 9, neck.y - 7.5, arms)
  const elbowY = mix(neck.y + 5, neck.y + 1.5, arms)
  const shoulder = writePoint({ x: neck.x, y: neck.y + 1.6 })

  return [
    `M${shoulder}Q${writePoint({ x: -handX - 0.5, y: elbowY })}`,
    ` ${writePoint({ x: -handX, y: handY })}`,
    `M${shoulder}Q${writePoint({ x: handX + 1, y: elbowY })}`,
    ` ${writePoint({ x: handX + 1, y: handY })}`,
  ].join('')
}

function drawShirt(neck: Point, hip: Point, speed: number): string {
  const hemWidth = 5 + 0.9 * speed
  const hemY = hip.y + 3 - 1.2 * speed
  const collar = writePoint({ x: neck.x, y: neck.y - 0.6 })

  return [
    `M${collar}C${writePoint({ x: neck.x + 3.6, y: neck.y - 0.2 })}`,
    ` ${writePoint({ x: neck.x + 3, y: hip.y - 3 })}`,
    ` ${writePoint({ x: hemWidth, y: hemY })}`,
    `Q0 ${round(hemY + 2.2)} ${writePoint({ x: -hemWidth, y: hemY })}`,
    `C${writePoint({ x: neck.x - 3, y: hip.y - 3 })}`,
    ` ${writePoint({ x: neck.x - 3.6, y: neck.y - 0.2 })} ${collar}Z`,
  ].join('')
}

function drawCap(head: Point, tip: Point): string {
  const back = writePoint({ x: head.x - 5.4, y: head.y - 1 })

  return [
    `M${back}C${writePoint({ x: head.x - 5.6, y: head.y - 4 })}`,
    ` ${writePoint({ x: mix(head.x - 5, tip.x, 0.6), y: mix(head.y - 5, tip.y, 0.7) })}`,
    ` ${writePoint(tip)}`,
    `C${writePoint({ x: mix(head.x - 3, tip.x, 0.4), y: head.y - 11 })}`,
    ` ${writePoint({ x: head.x + 4.6, y: head.y - 9 })}`,
    ` ${writePoint({ x: head.x + 5.2, y: head.y - 2.4 })}`,
    `Q${writePoint({ x: head.x, y: head.y - 4 })} ${back}Z`,
  ].join('')
}
