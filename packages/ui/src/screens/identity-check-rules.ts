export type IdentityShot = 'front' | 'back' | 'selfie'

export interface IdentityDocument {
  id: string
  // "Driving licence", "Passport".
  name: string
  line?: string
  // A card has two sides. Of a passport only the page with the photo counts.
  kind: 'card' | 'page'
}

export interface IdentityProblem {
  // With document, another document is needed.
  step: IdentityShot | 'document'
  // Exactly what was wrong: "The top right corner is cut off".
  reason: string
}

// What the people or the service that look at the pictures say.
export type IdentityReview =
  | { status: 'waiting'; line?: string }
  | { status: 'accepted'; line?: string }
  // Without problems there is nothing the person can take again.
  | {
      status: 'rejected'
      // Another one for every answer, such as the id on your server. A second
      // no with the same words is only new by its id.
      id: string
      line?: string
      problems: readonly IdentityProblem[]
    }

export type PieceShape = 'front' | 'back' | 'page' | 'face'

export interface Size {
  width: number
  height: number
}

// The left edge is counted from the left in every language, like in a picture.
export interface Place extends Size {
  left: number
  top: number
}

interface ShotsQuestion {
  document: IdentityDocument
  review: IdentityReview | undefined
}

interface NextShotQuestion {
  shots: readonly IdentityShot[]
  shot: IdentityShot
  takenShots: readonly IdentityShot[]
}

interface SlotsQuestion {
  room: Place
  shapes: readonly PieceShape[]
  isRightToLeft: boolean
}

export const WIDTH_PER_HEIGHT: Readonly<Record<PieceShape, number>> = {
  // The sizes of a bank card and of a passport page, by their ISO norm.
  front: 85.6 / 54,
  back: 85.6 / 54,
  page: 125 / 88,
  face: 0.76,
}

export const SLOT_HEIGHT = 30
export const SLOT_GAP = 8

const FRAME_MARGIN = 22
const WIDEST_FRAME: Readonly<Record<PieceShape, number>> = {
  front: 400,
  back: 400,
  page: 400,
  face: 240,
}

export function pickShape(
  document: IdentityDocument,
  shot: IdentityShot,
): PieceShape {
  if (shot == 'selfie') {
    return 'face'
  }

  if (document.kind == 'page') {
    return 'page'
  }

  return shot
}

export function listShots(document: IdentityDocument): IdentityShot[] {
  if (document.kind == 'page') {
    return ['front', 'selfie']
  }

  return ['front', 'back', 'selfie']
}

// After a no, only what was wrong is asked for again.
export function listShotsToTake({
  document,
  review,
}: ShotsQuestion): IdentityShot[] {
  const shots = listShots(document)

  if (review?.status != 'rejected') {
    return shots
  }

  const wrongSteps = review.problems.map(function readStep({ step }) {
    return step
  })
  const needsNewDocument = wrongSteps.includes('document')

  const shotsAgain = shots.filter(function isNeededAgain(shot) {
    if (wrongSteps.includes(shot)) {
      return true
    }

    return needsNewDocument && shot != 'selfie'
  })

  // The problem is about a side that this document doesn't have.
  if (shotsAgain.length == 0) {
    return shots
  }

  return shotsAgain
}

// Undefined means that every picture is there.
export function findNextShot({
  shots,
  shot,
  takenShots,
}: NextShotQuestion): IdentityShot | undefined {
  const missingShots = shots.filter(function isMissing(neededShot) {
    return takenShots.includes(neededShot) == false
  })

  const laterShot = missingShots.find(function isLater(missingShot) {
    return shots.indexOf(missingShot) > shots.indexOf(shot)
  })

  // One that was thrown away before is needed too.
  return laterShot ?? missingShots[0]
}

export function findReason(
  review: IdentityReview | undefined,
  step: IdentityProblem['step'],
): string | undefined {
  if (review?.status != 'rejected') {
    return undefined
  }

  const problem = review.problems.find(function isAboutStep(problem) {
    return problem.step == step
  })

  return problem?.reason
}

// The same answer stays the same one, even when the app writes it anew each time
// it draws.
export function writeReviewKey(review: IdentityReview | undefined): string {
  if (review == null) {
    return ''
  }

  return JSON.stringify(review)
}

// The largest frame that fits into the camera's picture, in its middle.
export function placeFrame(room: Size, shape: PieceShape): Place {
  const ratio = WIDTH_PER_HEIGHT[shape]
  const freeWidth = room.width - 2 * FRAME_MARGIN
  const freeHeight = room.height - 2 * FRAME_MARGIN
  const width = Math.max(
    0,
    Math.min(freeWidth, freeHeight * ratio, WIDEST_FRAME[shape]),
  )
  const height = width / ratio

  return {
    left: (room.width - width) / 2,
    top: (room.height - height) / 2,
    width,
    height,
  }
}

export function pickCorner(shape: PieceShape, width: number): number {
  if (shape == 'face') {
    return width / 2
  }

  return width * 0.045
}

// The small places for the pictures, side by side in the middle of the bar. The
// first one stands where reading starts.
export function placeSlots({
  room,
  shapes,
  isRightToLeft,
}: SlotsQuestion): Place[] {
  const widths = shapes.map(function measureSlot(shape) {
    return SLOT_HEIGHT * WIDTH_PER_HEIGHT[shape]
  })
  let slotsWidth = SLOT_GAP * (shapes.length - 1)

  for (const width of widths) {
    slotsWidth += width
  }

  let distanceFromStart = (room.width - slotsWidth) / 2
  const slots: Place[] = []

  for (const width of widths) {
    let left = room.left + distanceFromStart

    if (isRightToLeft) {
      left = room.left + room.width - distanceFromStart - width
    }

    slots.push({
      left,
      top: room.top + (room.height - SLOT_HEIGHT) / 2,
      width,
      height: SLOT_HEIGHT,
    })
    distanceFromStart += width + SLOT_GAP
  }

  return slots
}

// How far a picture moves, and how small it gets, to lie on another place.
export function measureFlight(from: Place, to: Place) {
  return {
    moveX: to.left + to.width / 2 - (from.left + from.width / 2),
    moveY: to.top + to.height / 2 - (from.top + from.height / 2),
    scale: to.width / from.width,
  }
}
