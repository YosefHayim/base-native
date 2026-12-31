import { keepBetween } from '../../device/keep-between'

export interface Point {
  x: number
  y: number
}

interface ScreenSize {
  width: number
  height: number
}

// Something on the screen, counted from the left side.
export interface ScreenPlace {
  left: number
  width: number
  screenWidth: number
}

interface ArcRequest {
  finger: Point
  screen: ScreenSize
  count: number
}

export interface Arc {
  angles: number[]
  radius: number
  places: Point[]
}

export const DISC_SIZE = 52
const SMALLEST_RADIUS = 96
const RADII = [SMALLEST_RADIUS, 128, 164, 204]
// Half the room one disc needs along the ring, the gap included.
const HALF_DISC_ROOM = 30
const EDGE_ROOM = 8
const UP = -90
const LEAN_FROM_THE_HAND = 30
const TURNS_TO_TRY = [0, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180]
const DEAD_MIDDLE = 40
const REACH_PAST_RING = 80
const SIDE_SLACK_DEGREES = 10

export function placeArc({ finger, screen, count }: ArcRequest): Arc {
  // A finger on the right half is likely the right hand, so lean to the left.
  let preferred = UP + LEAN_FROM_THE_HAND

  if (finger.x > screen.width / 2) {
    preferred = UP - LEAN_FROM_THE_HAND
  }

  for (const radius of RADII) {
    for (const turn of TURNS_TO_TRY) {
      for (const middle of [preferred - turn, preferred + turn]) {
        const arc = drawArc({ finger, count, radius, middle })

        if (fitsOnScreen(arc.places, screen)) {
          return arc
        }
      }
    }
  }

  const tightArc = drawArc({
    finger,
    count,
    radius: SMALLEST_RADIUS,
    middle: preferred,
  })
  const places = tightArc.places.map(function keepOnScreen(place) {
    return {
      x: clamp(place.x, screen.width),
      y: clamp(place.y, screen.height),
    }
  })

  return { ...tightArc, places }
}

interface ArcShape {
  finger: Point
  count: number
  radius: number
  middle: number
}

function drawArc({ finger, count, radius, middle }: ArcShape): Arc {
  const step = readStepDegrees(radius)
  const first = middle - (step * (count - 1)) / 2
  const angles = Array.from({ length: count }, function readAngle(_, index) {
    return first + step * index
  })
  const places = angles.map(function readPlace(angle) {
    const radians = (angle * Math.PI) / 180

    return {
      x: finger.x + Math.cos(radians) * radius,
      y: finger.y + Math.sin(radians) * radius,
    }
  })

  return { angles, radius, places }
}

function readStepDegrees(radius: number) {
  return (2 * Math.asin(HALF_DISC_ROOM / radius) * 180) / Math.PI
}

function fitsOnScreen(places: Point[], screen: ScreenSize) {
  const room = DISC_SIZE / 2 + EDGE_ROOM

  return places.every(function isInside(place) {
    const isInsideAcross = place.x >= room && place.x <= screen.width - room
    const isInsideDown = place.y >= room && place.y <= screen.height - room

    return isInsideAcross && isInsideDown
  })
}

function clamp(position: number, length: number) {
  const room = DISC_SIZE / 2 + EDGE_ROOM

  return keepBetween(position, room, length - room)
}

export const NAME_WIDTH = 160
export const NAME_HEIGHT = 28
// A disc that comes forward grows, so the name keeps clear of the grown one.
const NAME_GAP = DISC_SIZE / 2 + 14
const NAME_SHIFT = 40

interface NameRequest {
  finger: Point
  arc: Arc
  screenWidth: number
}

// Outside the ring: above its highest disc, or under its lowest one when the
// top of the screen leaves no room. It leans away from the hand.
export function placeName({ finger, arc, screenWidth }: NameRequest) {
  const heights = arc.places.map(function readHeight(place) {
    return place.y
  })
  let top = Math.min(finger.y, ...heights) - NAME_GAP - NAME_HEIGHT

  if (top < EDGE_ROOM) {
    top = Math.max(finger.y, ...heights) + NAME_GAP
  }

  let shift = NAME_SHIFT

  if (finger.x > screenWidth / 2) {
    shift = -NAME_SHIFT
  }

  const centred = finger.x + shift - NAME_WIDTH / 2
  const furthest = screenWidth - NAME_WIDTH - EDGE_ROOM
  const left = Math.max(EDGE_ROOM, Math.min(centred, furthest))

  return { left, top }
}

// Which disc the finger is heading for. Null in the middle or far from all.
export function pickSlot(arc: Arc, finger: Point, moved: Point) {
  const across = moved.x - finger.x
  const down = moved.y - finger.y
  const distance = Math.hypot(across, down)

  if (distance < DEAD_MIDDLE || distance > arc.radius + REACH_PAST_RING) {
    return null
  }

  const heading = (Math.atan2(down, across) * 180) / Math.PI
  const gaps = arc.angles.map(function readGap(angle) {
    const turned = Math.abs(heading - angle) % 360

    return Math.min(turned, 360 - turned)
  })
  const smallestGap = Math.min(...gaps)
  const allowedGap = readStepDegrees(arc.radius) / 2 + SIDE_SLACK_DEGREES

  if (smallestGap > allowedGap) {
    return null
  }

  return gaps.indexOf(smallestGap)
}
