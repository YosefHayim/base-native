import { drawStickerEdge } from './figure-parts'
import { makePlayable } from './playable-scene'
import {
  clamp,
  drawLine,
  drawOval,
  mix,
  moveAlongAngle,
  readTrack,
  round,
  writePoint,
} from './scene-motion'
import { drawKid, findNeck, findShoulder, type KidPose } from './skeleton-kid'
import {
  DAY_STORY,
  findPelvisInButton,
  findPlaces,
  findRims,
  NIGHT_STORY,
  pickStory,
  poseSkeleton,
  ROPE_HIDDEN_Y,
  type SkeletonPose,
  turnSign,
  wave,
} from './skeleton-story'
import type { Point } from './spread-outlines'
import { drawSunAndMoon } from './sun-and-moon'
import {
  layPages,
  type PlacedSceneMoment,
  type SceneMoment,
  type ScenePicture,
  type SceneShape,
  type UpperPage,
} from './theme-scene'

// A skeleton kid climbs out of the button, takes a rope and pulls the new page
// down over the old one.
export const skeletonScene = makePlayable({
  name: 'skeleton',
  secondsToDark: NIGHT_STORY.end,
  secondsToLight: DAY_STORY.end,
  secondPress: 'waits',
  draw: drawSkeleton,
  rope: {
    findEnd: findRopeEnd,
    readSecondsToFinish,
    secondsToRollUp: 0.4,
  },
})

const LINE = 1.5
const BUTTON_RADIUS = 18
const CLOSED_EDGE_Y = -20.5
const OPEN_EDGE_Y = 0.4
const ROPE_TAIL = 13
const ROPE_LOWEST_HIDDEN_Y = -30
const BOUNCE_SECONDS = 0.18
const WIDEST_SAG = 420

function drawSkeleton(moment: PlacedSceneMoment): ScenePicture {
  const pose = poseMoment(moment)
  const shapes = drawPose(pose, moment)
  const upperPage = hangNewPage(pose, moment)
  const isDarkOnTop = moment.isGettingDark

  return {
    pieces: layPages('new', upperPage),
    art: [
      {
        place: 'on-old-page',
        theme: pickTheme(isDarkOnTop == false),
        shapes,
      },
      { place: 'on-new-page', theme: pickTheme(isDarkOnTop), shapes },
    ],
  }
}

function pickTheme(isDark: boolean) {
  if (isDark) {
    return 'dark'
  }

  return 'light'
}

function poseMoment(moment: SceneMoment): SkeletonPose {
  const { action, promise } = moment

  if (action.kind == 'pressed') {
    return poseSkeleton({
      ...moment,
      seconds: action.time * pickStory(moment.isGettingDark).end,
      startPeek: promise.spring,
      startRopeOut: promise.heavySpring,
    })
  }

  const rope = poseLooseRope(moment)
  const turned = clamp(rope.edge / moment.height, 0, 1)

  return {
    ...rope,
    ropeBow: promise.heavySpeed * 0.7,
    tailAngle: Math.sin(promise.clockSeconds * 3.1) * -0.09,
    kid: poseWatchingKid(moment),
    open: clamp(promise.spring, 0, 1.15),
    drop: clamp(promise.springSpeed * 0.45, -3, 4),
    turned: turnSign(moment.isGettingDark, turned),
  }
}

// Without a press

function readRestingRope({ promise, ...screen }: SceneMoment): Point {
  const { ropeX, grabY } = findPlaces(screen)
  const swing = Math.sin(promise.clockSeconds * 3.1) * 3

  return {
    x: ropeX + swing + promise.heavySpeed * 0.8,
    y: mix(ROPE_HIDDEN_Y, grabY, promise.heavySpring),
  }
}

function findRopeEnd(moment: SceneMoment): Point | null {
  const { action, promise } = moment

  if (action.kind == 'pulled') {
    return { x: action.x, y: action.y }
  }

  if (action.kind == 'resting' && promise.heavySpring > 0.4) {
    return readRestingRope(moment)
  }

  return null
}

function poseLooseRope(moment: SceneMoment) {
  const { action, height } = moment

  switch (action.kind) {
    case 'pressed':
    case 'resting':
      return { edge: 0, sag: 0, ropeEnd: readRestingRope(moment) }

    case 'pulled': {
      const deepestSag = Math.min(26, action.y * 0.6)

      return {
        edge: action.y,
        sag: clamp(8 + action.speed * 0.02, 0, deepestSag),
        ropeEnd: { x: action.x, y: action.y },
      }
    }

    case 'finishing': {
      const { seconds, y } = action
      const fallSeconds = readFallSeconds(y, height)

      const edge = readTrack(
        [
          [0, y],
          [fallSeconds, height, 'speed-up'],
          [fallSeconds + 0.08, height - 12, 'slow-down'],
          [fallSeconds + BOUNCE_SECONDS, height, 'speed-up'],
        ],
        seconds,
      )

      return {
        edge,
        sag: 26 * clamp(1 - seconds / fallSeconds, 0, 1),
        ropeEnd: { x: returnRope(moment), y: rollUp(y, 0.34, seconds) },
      }
    }

    case 'rolling-up': {
      const { seconds, y } = action

      const edge = readTrack(
        [
          [0, y],
          [0.34, 0],
        ],
        seconds,
      )

      return {
        edge,
        sag: 0,
        ropeEnd: { x: returnRope(moment), y: rollUp(y, 0.38, seconds) },
      }
    }
  }
}

function rollUp(from: number, length: number, seconds: number): number {
  return readTrack(
    [
      [0, from],
      [length, ROPE_HIDDEN_Y],
    ],
    seconds,
  )
}

function returnRope({ action, ...screen }: SceneMoment): number {
  const { ropeX } = findPlaces(screen)

  if (action.kind == 'finishing' || action.kind == 'rolling-up') {
    return mix(action.x, ropeX, clamp(action.seconds * 4, 0, 1))
  }

  return ropeX
}

function readFallSeconds(letGoAt: number, height: number): number {
  return mix(0.16, 0.4, 1 - letGoAt / height)
}

function readSecondsToFinish(letGoAt: number, height: number): number {
  return readFallSeconds(letGoAt, height) + BOUNCE_SECONDS + 0.02
}

// The kid only looks out of the button, breathes and blinks.
function poseWatchingKid(moment: SceneMoment): KidPose | null {
  const { button, promise, isGettingDark } = moment
  const { spring: peek, look, clockSeconds, isCheering } = promise

  if (peek <= 0.02) {
    return null
  }

  const breath = Math.sin(clockSeconds * 2.6) * 0.5 * peek
  const inButton = findPelvisInButton(button, peek)
  const pelvis = { x: inButton.x + look.x * 1.2, y: inButton.y + breath }
  const body = { lean: -look.x * 0.06, scale: 1, torsoShare: 1 }
  const neck = findNeck(pelvis, body)
  const rims = findRims(button)
  const isWaving = isCheering && peek > 0.6

  return {
    ...body,
    pelvis,
    neck,
    headTilt: look.x * 0.12,
    leftShoulder: findShoulder(neck, body, -1),
    rightShoulder: findShoulder(neck, body, 1),
    leftHand: rims.left,
    rightHand: pickWatchingHand(moment, rims.right),
    leftFoot: { x: pelvis.x - 4, y: pelvis.y + 9, toeAngle: -1 },
    rightFoot: { x: pelvis.x + 4, y: pelvis.y + 9, toeAngle: 1 },
    lowestY: button.y + 11,
    clipHalfWidth: 17 + 28 * Number(isWaving),
    isInTheAir: false,
    look,
    eyesOpen: blink(clockSeconds, isGettingDark),
    mouthOpen: 0.5 * Number(isCheering),
    hairLift: 0,
    isHandOpen: isCheering,
    handSize: clamp(peek * 2 - 0.4, 0, 1),
  }
}

function pickWatchingHand({ button, promise }: SceneMoment, rim: Point) {
  if (promise.isCheering) {
    return wave(button, promise.clockSeconds)
  }

  return rim
}

function blink(clockSeconds: number, isLightNow: boolean): number {
  const sinceBlink = clockSeconds % 2.9
  let eyesOpen = 0.75

  if (isLightNow) {
    eyesOpen = 1
  }

  if (sinceBlink > 2.7) {
    return eyesOpen * Math.abs(sinceBlink - 2.8) * 10
  }

  return eyesOpen
}

// The new page hangs from the top, and its edge gives way towards the hand.
function hangNewPage(
  { edge, sag, ropeEnd }: SkeletonPose,
  { width, height }: SceneMoment,
): UpperPage {
  if (edge <= 0) {
    return { kind: 'gone' }
  }

  if (edge >= height && sag == 0) {
    return { kind: 'whole' }
  }

  const straightEdge = Math.max(edge - sag, 0)
  const tipX = clamp(ropeEnd.x, 0, width)

  return {
    kind: 'cut',
    outline: [
      { x: 0, y: 0 },
      { x: width, y: 0 },
      { x: width, y: straightEdge },
      ...listHangingEdge({ straightEdge, sag, tipX, width }),
      { x: 0, y: straightEdge },
    ],
    phoneCut: {
      kind: 'line',
      through: { x: 0, y: straightEdge },
      arrow: { x: 0, y: -1 },
    },
  }
}

function listHangingEdge({
  straightEdge,
  sag,
  tipX,
  width,
}: {
  straightEdge: number
  sag: number
  tipX: number
  width: number
}): Point[] {
  if (sag < 0.5) {
    return []
  }

  const tip = { x: tipX, y: straightEdge + sag }
  const rightSpan = Math.min(width - tipX, WIDEST_SAG)
  const leftSpan = Math.min(tipX, WIDEST_SAG)

  const right = {
    start: { x: tipX + rightSpan, y: straightEdge },
    firstBend: { x: tipX + rightSpan * 0.45, y: straightEdge },
    secondBend: { x: tipX + rightSpan * 0.35, y: tip.y },
    end: tip,
  }
  const left = {
    start: tip,
    firstBend: { x: tipX - leftSpan * 0.25, y: tip.y },
    secondBend: { x: tipX - leftSpan * 0.45, y: straightEdge },
    end: { x: tipX - leftSpan, y: straightEdge },
  }

  return [...listCurve(right), ...listCurve(left)]
}

interface Curve {
  start: Point
  firstBend: Point
  secondBend: Point
  end: Point
}

function listCurve({ start, firstBend, secondBend, end }: Curve): Point[] {
  return [...Array(CURVE_STEPS + 1).keys()].map(function placeStep(step) {
    const share = step / CURVE_STEPS
    const left = 1 - share
    const weights = [
      left ** 3,
      3 * left ** 2 * share,
      3 * left * share ** 2,
      share ** 3,
    ] as const

    return {
      x:
        start.x * weights[0] +
        firstBend.x * weights[1] +
        secondBend.x * weights[2] +
        end.x * weights[3],
      y:
        start.y * weights[0] +
        firstBend.y * weights[1] +
        secondBend.y * weights[2] +
        end.y * weights[3],
    }
  })
}

const CURVE_STEPS = 20

// Drawing

function drawPose(pose: SkeletonPose, moment: PlacedSceneMoment): SceneShape[] {
  const { button, width, height, isMirrored } = moment
  const rope = drawRope(pose, moment)
  const buttonBack = drawButtonBack(pose, button)
  const buttonFront = drawButtonFront(pose, button, isMirrored)

  if (pose.kid == null) {
    return [...rope, ...buttonBack, ...buttonFront]
  }

  const { kid } = pose
  const { body, hands } = drawKid(kid)
  const seenPart = {
    left: button.x - kid.clipHalfWidth,
    top: -50,
    width: kid.clipHalfWidth * 2,
    height: Math.min(kid.lowestY, height) + 50,
  }
  const isCutOff = kid.clipHalfWidth < width || kid.lowestY < height

  const seenBody = body.map(function cutAtTheButton(shape) {
    if (isCutOff) {
      return { ...shape, clip: seenPart }
    }

    return shape
  })

  if (kid.isInTheAir) {
    return [...rope, ...buttonBack, ...seenBody, ...hands, ...buttonFront]
  }

  return [...rope, ...buttonBack, ...seenBody, ...buttonFront, ...hands]
}

// The rope is straight under weight, and bows to the side when it is free.
function drawRope(
  { ropeEnd, ropeBow, tailAngle }: SkeletonPose,
  screen: SceneMoment,
): SceneShape[] {
  if (ropeEnd.y <= ROPE_LOWEST_HIDDEN_Y) {
    return []
  }

  const { ropeX, size } = findPlaces(screen)
  const knobSize = 2.6 * size
  const top = { x: ropeX, y: -4 }
  const bend = { x: (top.x + ropeEnd.x) / 2 + ropeBow, y: ropeEnd.y / 2 }
  const knob = moveAlongAngle(ropeEnd, tailAngle, ROPE_TAIL * size)
  const tail = moveAlongAngle(ropeEnd, tailAngle, ROPE_TAIL * size - knobSize)
  const rope = `M${writePoint(top)}Q${writePoint(bend)} ${writePoint(ropeEnd)}`
  const line = { stroke: 'ink', strokeWidth: LINE * size } as const

  const shapes: SceneShape[] = [
    { path: `${rope}L${writePoint(tail)}`, ...line },
    { path: drawOval(knob, knobSize, knobSize), fill: 'page', ...line },
  ]

  return [...drawStickerEdge(shapes, LINE * size), ...shapes]
}

function drawButtonBack(
  { open, drop }: SkeletonPose,
  button: Point,
): SceneShape[] {
  if (open < 0.02) {
    return []
  }

  return [
    {
      path: drawPouch(drop, CLOSED_EDGE_Y),
      transform: `translate(${writePoint(button)})`,
      fill: 'fill',
      stroke: 'rim',
      strokeWidth: LINE,
    },
  ]
}

function drawButtonFront(
  { open, drop, turned }: SkeletonPose,
  button: Point,
  isMirrored: boolean,
): SceneShape[] {
  const signScale = 1 - open * 0.2
  const signPlace = { x: button.x, y: button.y + open * 6.6 + drop * 0.4 }

  return [
    {
      path: drawPouch(drop, mix(CLOSED_EDGE_Y, OPEN_EDGE_Y, open)),
      transform: `translate(${writePoint(button)})`,
      fill: 'page',
      stroke: 'rim',
      strokeWidth: LINE,
    },
    ...drawSign({ place: signPlace, scale: signScale, turned, isMirrored }),
  ]
}

function drawSign({
  place,
  scale,
  turned,
  isMirrored,
}: {
  place: Point
  scale: number
  turned: number
  isMirrored: boolean
}): SceneShape[] {
  const { disc, rays, rayWidth } = drawSunAndMoon(turned)
  const across = scale * (1 - 2 * Number(isMirrored))
  const size = `${round(across)} ${round(scale)}`
  const transform = `translate(${writePoint(place)}) scale(${size}) translate(-8 -8)`

  return [
    { path: disc, transform, stroke: 'ink', strokeWidth: LINE / scale },
    { path: rays, transform, stroke: 'ink', strokeWidth: rayWidth / scale },
  ]
}

// The front of the button is a pouch: its upper edge gives way for the kid.
function drawPouch(drop: number, edgeY: number): string {
  const cornerX = BUTTON_RADIUS * 0.82
  const cornerY = -BUTTON_RADIUS * 0.572
  const left = { x: -cornerX, y: cornerY }
  const right = { x: cornerX, y: cornerY }
  const bottom = { x: 0, y: BUTTON_RADIUS + drop }

  return [
    drawLine([left]),
    `C-23 1.5 -14.4 ${round(bottom.y)} ${writePoint(bottom)}`,
    `C14.4 ${round(bottom.y)} 23 1.5 ${writePoint(right)}`,
    `C7.6 ${round(edgeY)} -7.6 ${round(edgeY)} ${writePoint(left)}Z`,
  ].join('')
}
