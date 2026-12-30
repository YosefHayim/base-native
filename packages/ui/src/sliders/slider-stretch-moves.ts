// The longest the track gets, and how much thinner it is then.
export const LONGEST_STRETCH = 12
export const THINNING = 3

// The finger has to go this far past the end for half of the stretch.
const HALF_STRETCH_PULL = 60

// Less and less the further the finger goes, and never longer than the longest.
export function readStretch(pulledPast: number): number {
  const distance = Math.abs(pulledPast)
  const stretch = (LONGEST_STRETCH * distance) / (distance + HALF_STRETCH_PULL)

  return Math.sign(pulledPast) * stretch
}

interface PulledFinger {
  along: number
  length: number
  fromEnd: boolean
}

// How far the finger is past an end. Above zero is past the maximum, below zero
// past the minimum, and zero is on the track.
export function readPulledPast({ along, length, fromEnd }: PulledFinger) {
  let pastFarSide = 0

  if (along > length) {
    pastFarSide = along - length
  }

  if (along < 0) {
    pastFarSide = along
  }

  if (fromEnd) {
    return -pastFarSide
  }

  return pastFarSide
}
