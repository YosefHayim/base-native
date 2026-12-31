import { LIQUID_FEEL, type LiquidBox } from '../../motion/liquid-body'
import { moveSpring, type Spring } from '../../motion/moving-marker-shape'
import {
  type ButtonBox,
  isSpringThere,
  kick,
  readCorner,
  readSize,
  showAfter,
  standAt,
} from '../press-movements/liquid/places'

export type ButtonStatus = 'idle' | 'loading' | 'done' | 'failed'

// The plate of a disabled button lies flat, whatever the button was doing. A
// screen reader still hears that it works.
export function pickPlateStatus(
  isDisabled: boolean,
  status: ButtonStatus,
): ButtonStatus {
  if (isDisabled) {
    return 'idle'
  }

  return status
}

// What a status adds to the liquid plate: it draws together to a round body
// while the button works, and opens again for the word of the answer.

const SPRING_NAMES = [
  'drawnIn',
  'roundness',
  'danger',
  'startNod',
  'endNod',
  'ring',
  'line',
  'label',
  'doneWords',
  'failedWords',
] as const

type SpringName = (typeof SPRING_NAMES)[number]

export interface StatusPose {
  springs: Record<SpringName, Spring>
  status: ButtonStatus
  secondsInStatus: number
}

interface StatusFrame {
  pose: StatusPose
  status: ButtonStatus
  height: number
  seconds: number
}

interface SpringAim {
  goal: number
  stiffness: number
  damping: number
}

const SAY_NO_SECONDS = 0.04
const LONGEST_WAIT_SECONDS = 0.16
const LONGEST_FRAME_SECONDS = 1 / 20
const LONG_AGO_SECONDS = 60

export function createStatusPose(status: ButtonStatus): StatusPose {
  const pose: StatusPose = {
    springs: {
      drawnIn: standAt(0),
      roundness: standAt(0),
      danger: standAt(0),
      startNod: standAt(0),
      endNod: standAt(0),
      ring: standAt(0),
      line: standAt(0),
      label: standAt(0),
      doneWords: standAt(0),
      failedWords: standAt(0),
    },
    status,
    secondsInStatus: LONG_AGO_SECONDS,
  }

  for (const name of SPRING_NAMES) {
    pose.springs[name] = standAt(aimSpring(name, pose).goal)
  }

  return pose
}

export function moveStatus({
  pose,
  status,
  height,
  seconds,
}: StatusFrame): StatusPose {
  const frameSeconds = Math.min(seconds, LONGEST_FRAME_SECONDS)
  const started = startStatus(pose, status)
  const secondsBefore = started.secondsInStatus
  const secondsNow = secondsBefore + frameSeconds
  const current = { ...started, secondsInStatus: secondsNow }
  const springs = { ...started.springs }
  const saysNo = secondsBefore < SAY_NO_SECONDS && secondsNow >= SAY_NO_SECONDS

  if (status == 'failed' && saysNo) {
    springs.startNod = kick(springs.startNod, -250 * readSize(height))
    springs.endNod = kick(springs.endNod, -330 * readSize(height))
  }

  for (const name of SPRING_NAMES) {
    springs[name] = moveSpring({
      spring: springs[name],
      ...aimSpring(name, current),
      seconds: frameSeconds,
    })
  }

  return { ...current, springs }
}

export function isStatusStill(pose: StatusPose, status: ButtonStatus): boolean {
  if (pose.status != status || pose.secondsInStatus < LONGEST_WAIT_SECONDS) {
    return false
  }

  return SPRING_NAMES.every(function isThere(name) {
    return isSpringThere(pose.springs[name], aimSpring(name, pose).goal)
  })
}

// The liquid plate with its status: narrower, rounder and shaken.
export function addStatusToBody(
  body: LiquidBox,
  { pose, box }: { pose: StatusPose; box: ButtonBox },
): LiquidBox {
  const { springs } = pose
  const wayToMiddle = Math.max((box.width - box.height) / 2, 0)
  const drawnIn = (wayToMiddle * springs.drawnIn.at) / DRAWN_TOGETHER
  const corner = readCorner(box, springs.roundness.at)

  return {
    ...body,
    left: body.left + drawnIn + springs.startNod.at,
    right: body.right - drawnIn + springs.endNod.at,
    leftCorner: corner,
    rightCorner: corner,
  }
}

function startStatus(pose: StatusPose, status: ButtonStatus): StatusPose {
  if (pose.status == status) {
    return pose
  }

  const springs = { ...pose.springs }

  // The check is drawn from its beginning every time.
  if (status == 'done') {
    springs.line = standAt(0)
  }

  return { springs, status, secondsInStatus: 0 }
}

function aimSpring(name: SpringName, pose: StatusPose): SpringAim {
  const { status, secondsInStatus } = pose

  switch (name) {
    case 'drawnIn':
      if (status == 'loading') {
        return { goal: DRAWN_TOGETHER, ...LIQUID_FEEL.leading }
      }

      return { goal: 0, ...LIQUID_FEEL.leading }

    case 'roundness':
      if (status == 'loading') {
        return { goal: 1, ...LIQUID_FEEL.following }
      }

      return { goal: 0, ...LIQUID_FEEL.following }

    case 'danger':
      if (status == 'failed') {
        return { goal: 1, ...LIQUID_FEEL.held }
      }

      return { goal: 0, ...LIQUID_FEEL.back }

    // The same feel as the nods of the plate they are added to.
    case 'startNod':
      return { goal: 0, stiffness: 620, damping: 0.42 }

    case 'endNod':
      return { goal: 0, stiffness: 950, damping: 0.34 }

    case 'ring':
      if (status == 'loading' && secondsInStatus >= 0.11) {
        return { goal: 1, ...LIQUID_FEEL.back }
      }

      return { goal: 0, ...LIQUID_FEEL.quick }

    case 'line':
      if (status == 'done' && secondsInStatus >= 0.09) {
        return { goal: 1, stiffness: 900, damping: 1 }
      }

      return { goal: 0, ...LIQUID_FEEL.gone }

    case 'label':
      return showDuring('idle', { pose, after: 0.05 })

    case 'doneWords':
      return showDuring('done', { pose, after: 0.05 })

    case 'failedWords':
      return showDuring('failed', { pose, after: 0.06 })
  }
}

interface WordsTurn {
  pose: StatusPose
  after: number
}

// The old words are gone before the new ones come, so they never overlap.
function showDuring(status: ButtonStatus, { pose, after }: WordsTurn) {
  if (pose.status == status) {
    return showAfter(after, pose.secondsInStatus)
  }

  return { goal: 0, ...LIQUID_FEEL.gone }
}

// Counted in hundredths, so a wide button stands still without a last jump.
const DRAWN_TOGETHER = 100
