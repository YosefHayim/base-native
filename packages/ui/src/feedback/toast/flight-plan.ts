import {
  drawNeck,
  drawRoundTip,
  findNeckToDrop,
  LIQUID_FEEL,
  putDownward,
  putUpward,
  readFade,
} from '../../motion/liquid-body'
import { isSpringStill, moveSpring } from '../../motion/moving-marker-shape'

// How a toast opens at its place. An even one opens to both sides at once. An
// uneven one opens one side after the other and sways. A heavy one falls flat
// and gathers itself.
export type ToastOpening = 'even' | 'uneven' | 'heavy'

interface Frame {
  left: number
  top: number
  width: number
  height: number
}

// Everything is measured from the upper left corner of the toast at its place.
export interface FlightRoute {
  button: Frame & { radius: number }
  toast: { width: number; height: number; radius: number }
  opening: ToastOpening
}

export interface FlightFrame {
  milliseconds: number
  left: number
  right: number
  top: number
  bottom: number
  corner: number
  sway: number
  // How much of the words is seen, and how much of the sign is drawn.
  words: number
  sign: number
  // The shadow of the toast, which has its last size from the start.
  shadow: number
  // The neck to the button, or what is left of it on the drop. Drawn in a small
  // picture of its own, whose upper left corner is told here.
  neck: string | null
  neckLeft: number
  neckTop: number
  // Whether the neck still joins the drop to the button.
  isHeld: boolean
}

export interface FlightPlan {
  frames: readonly FlightFrame[]
  milliseconds: number
  // How much of the toast's color covers the one of the button, and when that
  // changes.
  toastColor: { startsAt: number; endsAt: number; from: number; to: number }
  // Nothing is drawn past this line, so the words of the button stay clear.
  buttonLine: number
  isButtonBelow: boolean
}

interface Pull {
  stiffness: number
  damping: number
}

interface GoalSpring extends Pull {
  at: number
  speed: number
  goal: number
}

interface FlightSprings {
  left: GoalSpring
  right: GoalSpring
  top: GoalSpring
  bottom: GoalSpring
  corner: GoalSpring
  words: GoalSpring
  sign: GoalSpring
  sway: GoalSpring
  tail: GoalSpring
}

interface FlightStep {
  milliseconds: number
  run: (springs: FlightSprings) => void
}

interface FlightStory {
  route: FlightRoute
  buttonEdge: number
  springs: FlightSprings
  steps: readonly FlightStep[]
  // Until then, or from then on, it is a drop and not yet, or no longer, a toast.
  isDrop: (milliseconds: number, width: number) => boolean
  isButtonBelow: boolean
  shortest: number
  isReturning: boolean
}

export const DROP_RADIUS = 13
export const NECK_PICTURE = { width: 64, height: 48 }

// The drop meets the toasts at its place, and opens there.
export const MEET_MILLISECONDS = 160
export const OPEN_MILLISECONDS = 215
// The drop is back in its button.
export const RETURN_MILLISECONDS = 290

const HEAD_MILLISECONDS = 86
const TEAR_MILLISECONDS = 128
// From here it turns from the color of the button into the one of the toast.
const COLOR_MILLISECONDS = 200
const HOLLOW = 11
const LEAST_WAY = 8
const FRAME_MILLISECONDS = 1000 / 120
const LONGEST_MILLISECONDS = 1000
const SHORTEST_ARRIVAL = OPEN_MILLISECONDS + 200
const SHORTEST_RETURN = 420

// Where the edge of the button lies in the picture of the neck, and where the
// back end of the drop does.
const NECK_FOOT = 42
const DROP_FOOT = 30

const FLY: Pull = { stiffness: 1300, damping: 1 }

// Null where the toast lies over its button or beside it, so that there is no way
// from one to the other. Then it arrives without a drop.
export function planToastArrival(route: FlightRoute): FlightPlan | null {
  const way = readWay(route)

  if (way == null) {
    return null
  }

  const { button, toast, opening } = route
  const { buttonEdge, isButtonBelow } = way
  const buttonCenter = button.left + button.width / 2
  const startMiddle = readStartMiddle(route, buttonEdge)
  const toastMiddle = toast.height / 2
  const toastCenter = toast.width / 2
  let highest = toastMiddle

  // It swings past its place, so it can fall into it.
  if (opening == 'heavy') {
    highest = toastMiddle - 14
  }

  const steps: FlightStep[] = [
    // First it only swells out of the button, so its neck can be seen.
    {
      milliseconds: 0,
      run(springs) {
        aim(springs.top, buttonEdge - 41, LIQUID_FEEL.quick)
        aim(springs.bottom, buttonEdge - 11, LIQUID_FEEL.quick)
      },
    },
    {
      milliseconds: HEAD_MILLISECONDS,
      run(springs) {
        aim(springs.top, buttonEdge - 62, LIQUID_FEEL.back)
      },
    },
    // Its back holds on a little longer, and that is what draws out the neck.
    {
      milliseconds: TEAR_MILLISECONDS,
      run(springs) {
        aim(springs.top, highest - DROP_RADIUS, FLY)
        aim(springs.bottom, highest + DROP_RADIUS, FLY)
        aim(springs.left, toastCenter - DROP_RADIUS, LIQUID_FEEL.back)
        aim(springs.right, toastCenter + DROP_RADIUS, LIQUID_FEEL.back)
      },
    },
    {
      milliseconds: OPEN_MILLISECONDS,
      run(springs) {
        aim(springs.corner, toast.radius, LIQUID_FEEL.following)
        aim(springs.words, 1, LIQUID_FEEL.back)
        aim(springs.top, 0, LIQUID_FEEL.following)
        aim(springs.bottom, toast.height, LIQUID_FEEL.following)
      },
    },
    ...listOpeningSteps(route),
  ]

  return drawFlight({
    route,
    buttonEdge,
    isButtonBelow,
    springs: createSprings({
      left: buttonCenter - DROP_RADIUS,
      right: buttonCenter + DROP_RADIUS,
      top: startMiddle - DROP_RADIUS,
      bottom: startMiddle + DROP_RADIUS,
      corner: DROP_RADIUS,
      words: 0,
      sign: pickFirstSign(opening),
    }),
    steps,
    isDrop: function isStillDrop(milliseconds) {
      return milliseconds < OPEN_MILLISECONDS
    },
    shortest: SHORTEST_ARRIVAL,
    isReturning: false,
  })
}

// "Undo" gathers the toast into a drop again, which falls back into its button.
export function planToastReturn(route: FlightRoute): FlightPlan | null {
  const way = readWay(route)

  if (way == null) {
    return null
  }

  const { button, toast } = route
  const { buttonEdge, isButtonBelow } = way
  const buttonCenter = button.left + button.width / 2
  const endMiddle = readStartMiddle(route, buttonEdge)
  const toastMiddle = toast.height / 2

  const steps: FlightStep[] = [
    {
      milliseconds: 0,
      run(springs) {
        aim(springs.words, 0, LIQUID_FEEL.quick)
        aim(springs.corner, DROP_RADIUS, LIQUID_FEEL.back)
        aim(springs.left, buttonCenter - DROP_RADIUS, LIQUID_FEEL.back)
        aim(springs.right, buttonCenter + DROP_RADIUS, LIQUID_FEEL.back)
        aim(springs.top, toastMiddle - DROP_RADIUS, LIQUID_FEEL.back)
        aim(springs.bottom, toastMiddle + DROP_RADIUS, LIQUID_FEEL.back)
      },
    },
    {
      milliseconds: 110,
      run(springs) {
        aim(springs.bottom, endMiddle + DROP_RADIUS, {
          stiffness: 620,
          damping: 1,
        })
        aim(springs.top, endMiddle - DROP_RADIUS, {
          stiffness: 480,
          damping: 1,
        })
      },
    },
  ]

  return drawFlight({
    route,
    buttonEdge,
    isButtonBelow,
    springs: createSprings({
      left: 0,
      right: toast.width,
      top: 0,
      bottom: toast.height,
      corner: toast.radius,
      words: 1,
      sign: 1,
    }),
    steps,
    isDrop: function isDropAgain(_milliseconds, width) {
      return width < 60
    },
    shortest: SHORTEST_RETURN,
    isReturning: true,
  })
}

// The way is always told as if the button were below. For a button above, the
// finished pictures are turned over.
function readWay({ button, toast }: FlightRoute) {
  const buttonMiddle = button.top + button.height / 2
  const isButtonBelow = buttonMiddle > toast.height / 2
  let buttonEdge = button.top

  if (isButtonBelow == false) {
    buttonEdge = toast.height - (button.top + button.height)
  }

  const lowestDrop = toast.height / 2 + DROP_RADIUS

  if (buttonEdge < lowestDrop + LEAST_WAY) {
    return null
  }

  return { buttonEdge, isButtonBelow }
}

function readStartMiddle({ button }: FlightRoute, buttonEdge: number): number {
  return buttonEdge + Math.min(18, button.height / 2)
}

// Only the check of a success is drawn. Every other sign is there at once.
function pickFirstSign(opening: ToastOpening): number {
  if (opening == 'even') {
    return 0
  }

  return 1
}

function listOpeningSteps({ toast, opening }: FlightRoute): FlightStep[] {
  switch (opening) {
    case 'even':
      return [
        {
          milliseconds: OPEN_MILLISECONDS,
          run(springs) {
            aim(springs.left, 0, LIQUID_FEEL.leading)
            aim(springs.right, toast.width, LIQUID_FEEL.leading)
          },
        },
        {
          milliseconds: OPEN_MILLISECONDS + 80,
          run(springs) {
            aim(springs.sign, 1, LIQUID_FEEL.following)
          },
        },
      ]

    case 'uneven':
      return [
        {
          milliseconds: OPEN_MILLISECONDS,
          run(springs) {
            aim(springs.left, 0, LIQUID_FEEL.leading)
          },
        },
        {
          milliseconds: OPEN_MILLISECONDS + 70,
          run(springs) {
            aim(springs.right, toast.width, LIQUID_FEEL.leading)
            springs.sway.speed += 190
          },
        },
      ]

    case 'heavy':
      return [
        {
          milliseconds: OPEN_MILLISECONDS,
          run(springs) {
            aim(springs.left, -5, LIQUID_FEEL.leading)
            aim(springs.right, toast.width + 5, LIQUID_FEEL.leading)
            aim(springs.top, 7, LIQUID_FEEL.leading)
            aim(springs.bottom, toast.height + 2, {
              stiffness: 1100,
              damping: 1,
            })
          },
        },
        {
          milliseconds: OPEN_MILLISECONDS + 125,
          run(springs) {
            aim(springs.left, 0, LIQUID_FEEL.following)
            aim(springs.right, toast.width, LIQUID_FEEL.following)
            aim(springs.top, 0, LIQUID_FEEL.leading)
            aim(springs.bottom, toast.height, LIQUID_FEEL.following)
          },
        },
      ]
  }
}

interface FirstPlaces {
  left: number
  right: number
  top: number
  bottom: number
  corner: number
  words: number
  sign: number
}

function createSprings(first: FirstPlaces): FlightSprings {
  return {
    left: createSpring(first.left, LIQUID_FEEL.back),
    right: createSpring(first.right, LIQUID_FEEL.back),
    top: createSpring(first.top, LIQUID_FEEL.back),
    bottom: createSpring(first.bottom, LIQUID_FEEL.back),
    corner: createSpring(first.corner, LIQUID_FEEL.back),
    words: createSpring(first.words, LIQUID_FEEL.back),
    sign: createSpring(first.sign, LIQUID_FEEL.following),
    sway: createSpring(0, LIQUID_FEEL.sway),
    // Drawn in before the color changes, because the new color covers only the
    // body.
    tail: createSpring(0, LIQUID_FEEL.gone),
  }
}

function createSpring(at: number, pull: Pull): GoalSpring {
  return { at, speed: 0, goal: at, ...pull }
}

function aim(spring: GoalSpring, goal: number, pull: Pull) {
  spring.goal = goal
  spring.stiffness = pull.stiffness
  spring.damping = pull.damping
}

// The whole way is worked out before it starts. So a phone can play it by itself,
// also while the app is busy.
function drawFlight(story: FlightStory): FlightPlan {
  const { route, buttonEdge, springs, steps, shortest, isReturning } = story
  const frames: FlightFrame[] = []
  const waitingSteps = [...steps]
  let isJoined = isReturning == false
  let deepestFoot = 0
  let milliseconds = 0
  let isOver = false

  while (isOver == false) {
    while (hasDueStep(waitingSteps, milliseconds)) {
      waitingSteps.shift()?.run(springs)
    }

    const width = springs.right.at - springs.left.at
    const isDrop = story.isDrop(milliseconds, width)
    const body = readBody(springs, isDrop)
    const drop = {
      start: buttonEdge - body.bottom,
      end: buttonEdge - body.top,
      thin: (body.right - body.left) / 2,
    }

    let neck: string | null = null
    // Without a hold on the button, the picture goes with the drop.
    let neckTop = body.bottom - DROP_FOOT
    let hold = null

    if (isDrop && (isJoined || isReturning)) {
      hold = findNeckToDrop({
        near: readNeckStart(route),
        drop,
        hollow: HOLLOW,
      })
    }

    if (hold != null) {
      neck = drawNeck(hold, putFromButton(story.isButtonBelow))
      neckTop = buttonEdge - NECK_FOOT
      deepestFoot = Math.max(deepestFoot, -hold.nearTouch.along)
    }

    // The neck has torn. What is left of it draws back into the drop.
    if (hold == null && isJoined && body.bottom < buttonEdge) {
      isJoined = false
      springs.tail.at = Math.min(Math.max(drop.start - 9, 0), 11)
      springs.tail.goal = 0
    }

    const hasTail = springs.tail.at > 0.2 && milliseconds < COLOR_MILLISECONDS

    if (hold == null && isDrop && hasTail) {
      neck = drawRoundTip(
        {
          center: DROP_FOOT - drop.thin,
          radius: drop.thin,
          length: springs.tail.at,
          toward: 1,
        },
        putFromDrop(story.isButtonBelow),
      )
    }

    frames.push(
      turnOver(
        {
          milliseconds,
          ...body,
          sway: springs.sway.at,
          words: readWords(springs, width / route.toast.width),
          sign: springs.sign.at,
          shadow: readFade(width / route.toast.width, 0.98, 0.998),
          neck,
          neckLeft: (body.left + body.right) / 2 - NECK_PICTURE.width / 2,
          neckTop,
          isHeld: hold != null,
        },
        story,
      ),
    )

    isOver =
      milliseconds >= LONGEST_MILLISECONDS ||
      (milliseconds >= shortest &&
        waitingSteps.length == 0 &&
        (isReturning || isFlightStill(springs)))

    moveForOneFrame(springs)
    milliseconds += FRAME_MILLISECONDS
  }

  let buttonLine = buttonEdge + deepestFoot + 1

  if (story.isButtonBelow == false) {
    buttonLine = route.toast.height - buttonLine
  }

  return {
    frames,
    milliseconds: milliseconds - FRAME_MILLISECONDS,
    toastColor: pickToastColor(isReturning),
    buttonLine,
    isButtonBelow: story.isButtonBelow,
  }
}

function moveForOneFrame(springs: FlightSprings) {
  for (const spring of Object.values<GoalSpring>({ ...springs })) {
    const { at, speed } = moveSpring({
      spring,
      goal: spring.goal,
      stiffness: spring.stiffness,
      damping: spring.damping,
      seconds: FRAME_MILLISECONDS / 1000,
    })

    spring.at = at
    spring.speed = speed
  }
}

// When the color of the toast covers the one of the button, and how much of it.
function pickToastColor(isReturning: boolean) {
  if (isReturning) {
    return { startsAt: 40, endsAt: 110, from: 1, to: 0 }
  }

  return { startsAt: COLOR_MILLISECONDS, endsAt: 270, from: 0, to: 1 }
}

// On a wide button the neck stands on the straight side, far from the corners.
// A wall without an end draws that without rounding errors.
const WALL = { edge: 0, half: 124, corner: 100 }
const NECK_REACH = DROP_RADIUS + HOLLOW

function readNeckStart({ button }: FlightRoute) {
  const half = button.width / 2
  const corner = Math.min(button.radius, half, button.height / 2)

  if (half - corner >= NECK_REACH) {
    return WALL
  }

  return { edge: 0, half, corner }
}

function hasDueStep(
  waitingSteps: readonly FlightStep[],
  milliseconds: number,
): boolean {
  const nextStep = waitingSteps[0]

  return nextStep != null && nextStep.milliseconds <= milliseconds
}

function readBody(springs: FlightSprings, isDrop: boolean) {
  const { left, right, top, bottom, corner, sway } = springs
  const middle = (left.at + right.at) / 2
  const height = bottom.at - top.at
  let half = (right.at - left.at) / 2
  let roundness = corner.at

  // A long drop is a thin one, so it keeps its volume.
  if (isDrop) {
    half *= Math.min((DROP_RADIUS * 2) / height, 1) ** 0.4
    roundness = Math.max(roundness, half)
  }

  return {
    left: middle - half + sway.at,
    right: middle + half + sway.at * 0.7,
    top: top.at,
    bottom: bottom.at,
    corner: Math.max(Math.min(roundness, half, height / 2), 0),
  }
}

// The words wait until the toast is wide enough for them.
function readWords({ words }: FlightSprings, shareOfWidth: number): number {
  const shown = readFade(words.at, 0, 1)

  return shown * readFade(shareOfWidth, 0.9, 0.99)
}

function isFlightStill(springs: FlightSprings): boolean {
  const places = [springs.left, springs.right, springs.top, springs.bottom]

  function isStill(spring: GoalSpring) {
    return isSpringStill(spring, spring.goal)
  }

  return (
    places.every(isStill) &&
    isStill(springs.sway) &&
    springs.sign.at > 0.99 &&
    springs.words.at > 0.99
  )
}

function putFromButton(isButtonBelow: boolean) {
  const center = NECK_PICTURE.width / 2

  if (isButtonBelow) {
    return putUpward(center, NECK_FOOT)
  }

  return putDownward(center, NECK_PICTURE.height - NECK_FOOT)
}

function putFromDrop(isButtonBelow: boolean) {
  const center = NECK_PICTURE.width / 2

  if (isButtonBelow) {
    return putDownward(center, 0)
  }

  return putUpward(center, NECK_PICTURE.height)
}

function turnOver(
  frame: FlightFrame,
  { route, isButtonBelow }: FlightStory,
): FlightFrame {
  if (isButtonBelow) {
    return frame
  }

  const { height } = route.toast

  return {
    ...frame,
    top: height - frame.bottom,
    bottom: height - frame.top,
    neckTop: height - frame.neckTop - NECK_PICTURE.height,
  }
}
