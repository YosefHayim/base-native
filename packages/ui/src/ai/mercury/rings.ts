import { type Drop, squashDrop, writeOval } from './mercury-metal'

export interface VoiceRing {
  // The lit side of the wave, and the shaded side just below it.
  light: string
  shade: string
  opacity: number
}

interface RingMoment {
  seconds: number
  // From 0, no ring, to 1.
  strength: number
}

export const VOICE_RING_COUNT = 3

const RINGS_PER_SECOND = 0.55
const SMALLEST_RING = 0.08
const SHADE_BELOW = 34

// The voice lands on top of the drop, and its rings run out over the surface to
// the rim. Each one is pale when it starts and when it ends.
export function drawVoiceRings(
  drop: Drop,
  { seconds, strength }: RingMoment,
): VoiceRing[] {
  const squash = squashDrop(drop.roundness)

  return Array.from({ length: VOICE_RING_COUNT }, function drawRing(_, ring) {
    const round = seconds * RINGS_PER_SECOND + ring / VOICE_RING_COUNT
    const way = round - Math.floor(round)
    const width = drop.radius * (SMALLEST_RING + (1 - SMALLEST_RING) * way)
    const oval = {
      x: drop.x,
      // The top of the drop is a little above its middle.
      y: drop.y - drop.radius * squash * 0.34 * (1 - way),
      width,
      height: width * squash * (0.8 + 0.2 * way),
    }

    return {
      light: writeOval(oval),
      shade: writeOval({ ...oval, y: oval.y + SHADE_BELOW }),
      opacity: Math.sin(way * Math.PI) * strength,
    }
  })
}
