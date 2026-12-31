interface Strip {
  id: string
  left: number
  width: number
  // How far it stands away from its neighbours once it is cut.
  drift: number
  degrees: number
  // When it falls, once the paper is through. 0 is at once.
  fallsAt: number
}

// From here on, letting go shreds the document. Before, it comes back whole.
export const POINT_OF_NO_RETURN = 0.6
const GRIP_WAY = 18
const GRIP_SHARE = 0.4
const STRIP_COUNT = 12
const TICK_COUNT = 14
const MOST_FALL_DELAY = 0.35

// The blades hold the paper back a little until they have a grip on it.
export function readFedLength(
  movedDown: number,
  documentHeight: number,
): number {
  if (movedDown <= 0) {
    return 0
  }

  if (movedDown < GRIP_WAY) {
    return movedDown * GRIP_SHARE
  }

  const fedLength = GRIP_WAY * GRIP_SHARE + movedDown - GRIP_WAY

  return Math.min(fedLength, documentHeight)
}

// The other way around, for a paper that is half way in and is taken again.
export function readPulledWay(fedLength: number): number {
  if (fedLength < GRIP_WAY * GRIP_SHARE) {
    return fedLength / GRIP_SHARE
  }

  return fedLength + GRIP_WAY - GRIP_WAY * GRIP_SHARE
}

export function isShreddedWhenReleased(
  fedLength: number,
  documentHeight: number,
): boolean {
  if (documentHeight == 0) {
    return false
  }

  return fedLength / documentHeight >= POINT_OF_NO_RETURN
}

// The machine is felt once for every little piece that goes through.
export function countTicks(fedLength: number, documentHeight: number): number {
  if (documentHeight == 0) {
    return 0
  }

  return Math.floor((fedLength / documentHeight) * TICK_COUNT)
}

export function cutStrips(documentWidth: number): Strip[] {
  const width = documentWidth / STRIP_COUNT

  return Array.from({ length: STRIP_COUNT }).map(
    function cutStrip(_emptyStrip, stripNumber) {
      const fromMiddle = stripNumber - (STRIP_COUNT - 1) / 2
      const uneven = ((stripNumber * 37) % 11) / 10 - 0.5

      return {
        id: `strip-${stripNumber}`,
        left: stripNumber * width,
        width,
        drift: fromMiddle * 1.1 + uneven * 4,
        degrees: -fromMiddle * 0.25 + uneven * 3.4,
        fallsAt:
          (((stripNumber * 5) % STRIP_COUNT) / STRIP_COUNT) * MOST_FALL_DELAY,
      }
    },
  )
}
