// How a coin gets into the jar. The drawing is 340 wide, the jar stands on a
// shelf, and down is positive. Every flight goes from 0 to 1.

export interface Place {
  x: number
  y: number
}

export interface CoinPose extends Place {
  degrees: number
  // How tall the round face looks: 1 from the front, near 0 from its edge.
  faceHeight: number
}

export const COIN_RADIUS = 17
export const SHELF = 190
export const JAR_MIDDLE = 126

const JAR_MOUTH: Place = { x: JAR_MIDDLE, y: 34 }
const LYING_FACE_HEIGHT = 0.34
const THINNEST_FACE_HEIGHT = 0.12
const HEIGHT_OVER_MOUTH = 46
const REACH_AROUND_JAR = 78

const OVER_MOUTH_AT = 0.46
const LANDED_AT = 0.68

// On the shelf, beside the jar.
export const restingPlace: Place = { x: 262, y: SHELF - COIN_RADIUS }

const outside: Place = { x: 380, y: SHELF - COIN_RADIUS }

// The coin turns exactly as far as it rolls.
export function readRoll(rolled: number): CoinPose {
  const slowed = 1 - (1 - rolled) ** 3
  const x = outside.x + (restingPlace.x - outside.x) * slowed
  const leftToRoll = x - restingPlace.x

  return {
    x,
    y: restingPlace.y,
    degrees: (leftToRoll / COIN_RADIUS) * (180 / Math.PI),
    faceHeight: 1,
  }
}

interface Throw {
  from: Place
  landing: CoinPose
  flown: number
}

// Up over the mouth of the jar, down through it, and two small hops.
export function readThrow({ from, landing, flown }: Throw): CoinPose {
  if (flown < OVER_MOUTH_AT) {
    const share = flown / OVER_MOUTH_AT
    const lift = 4 * HEIGHT_OVER_MOUTH * share * (1 - share)

    return {
      x: from.x + (JAR_MOUTH.x - from.x) * share,
      y: from.y + (JAR_MOUTH.y - from.y) * share - lift,
      degrees: 0,
      faceHeight: readTossedFace(share),
    }
  }

  if (flown < LANDED_AT) {
    const share = (flown - OVER_MOUTH_AT) / (LANDED_AT - OVER_MOUTH_AT)
    const fallen = 0.45 * share + 0.55 * share ** 2

    return {
      x: JAR_MOUTH.x + (landing.x - JAR_MOUTH.x) * share,
      y: JAR_MOUTH.y + (landing.y - JAR_MOUTH.y) * fallen,
      degrees: landing.degrees * share,
      faceHeight: 1 - (1 - landing.faceHeight) * share,
    }
  }

  const share = (flown - LANDED_AT) / (1 - LANDED_AT)

  return { ...landing, y: landing.y - readHop(share) * 13 }
}

// The other coins and the jar feel it when a coin lands.
export function readImpact(flown: number): number {
  if (flown < LANDED_AT) {
    return 0
  }

  return readHop((flown - LANDED_AT) / (1 - LANDED_AT))
}

// Two hops, the second one lower. 0 at the start, between them and at the end.
function readHop(share: number): number {
  return Math.abs(Math.sin(share * Math.PI * 2)) * (1 - share) ** 2
}

// A tossed coin shows its face, its edge, and its face again.
function readTossedFace(share: number): number {
  const face = Math.abs(Math.cos(share * Math.PI * 2))

  return Math.max(face, THINNEST_FACE_HEIGHT)
}

export function isOverJar(place: Place): boolean {
  return Math.abs(place.x - JAR_MIDDLE) < REACH_AROUND_JAR
}

function lie(x: number, y: number, degrees: number): CoinPose {
  return { x, y, degrees, faceHeight: LYING_FACE_HEIGHT }
}

// From the bottom up, as they are drawn.
export const lyingCoins: readonly CoinPose[] = [
  lie(98, 175, 4),
  lie(152, 176, -3),
  lie(125, 173, 0),
  lie(107, 164, -9),
  lie(144, 163, 8),
]

export const firstLanding = lie(124, 153, -4)
export const secondLanding = lie(140, 143, 11)
