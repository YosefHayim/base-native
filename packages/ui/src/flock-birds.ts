import {
  listCloudSeats,
  listFanSeats,
  listRibbonSeats,
  listWireSeats,
  type Place,
  readBankWave,
  readCloudPlace,
  readFanPlace,
  readFixedRandom,
  readRibbonPlace,
  readWireY,
  type WireSeat,
} from './flock-places'
import type { SceneMoment } from './use-living-picture'
import type { VoiceOrbState } from './voice-orb-motion'

// How the birds move: every one is pulled to its own place, and hears of a new
// state a moment after its neighbor in the middle.

export interface Bird extends Place {
  speedX: number
  speedY: number
  speedZ: number
  // Where the beak points.
  aheadX: number
  aheadY: number
  aheadZ: number
  // 0 with folded wings on the wire, 1 in the air.
  openness: number
  beat: number
  lean: number
  // How dark it is drawn, from 0 to 1.
  strength: number
  chance: number
  state: VoiceOrbState
  secondsUntilNext: number
  seat: WireSeat
}

export interface FlockOfBirds {
  birds: Bird[]
  state: VoiceOrbState
  sag: number
  sagSpeed: number
  secondsUntilHop: number
  hops: number
  // The voice of the last seconds, the newest first.
  heardLevels: number[]
  secondsUnheard: number
}

interface Wish {
  place: Place
  // Where it looks when it hardly moves.
  ahead: Place
  strength: number
}

const HEARING_STEP = 1 / 60
const HEARD_STEPS = 90

const PULL = { idle: 46, listening: 70, thinking: 40, speaking: 110 }
const DRAG = { idle: 10.5, listening: 11, thinking: 8.5, speaking: 15 }
const HIGHEST_FORCE = 16

export const SAG_ALONE = 0.03
const SAG_WITH_BIRDS = 0.055
const SECONDS_BETWEEN_HOPS = 2.6
const STILL_SECONDS = 3.2

const FAN_SEATS = listFanSeats()
const CLOUD_SEATS = listCloudSeats()
const RIBBON_SEATS = listRibbonSeats()
const WIRE_SEATS = listWireSeats()

// The one bird in the brand color, and the free places it hops between.
export const LEADER = 42

const LEADER_SEATS: readonly WireSeat[] = [
  { wire: 1, x: 0.93 },
  { wire: 0, x: 0.93 },
  { wire: 1, x: -0.94 },
  { wire: 0, x: -0.94 },
]

export function createFlock(state: VoiceOrbState): FlockOfBirds {
  const flock: FlockOfBirds = {
    birds: WIRE_SEATS.map(sitDown),
    state,
    sag: SAG_ALONE + SAG_WITH_BIRDS,
    sagSpeed: 0,
    secondsUntilHop: 1.2,
    hops: 0,
    heardLevels: Array<number>(HEARD_STEPS).fill(0),
    secondsUnheard: 0,
  }

  if (state != 'idle') {
    takeOffAtOnce(flock)
  }

  return flock
}

function sitDown(seat: WireSeat, index: number): Bird {
  return {
    x: seat.x,
    y: readWireY(seat.wire, seat.x, SAG_ALONE + SAG_WITH_BIRDS),
    z: 0,
    speedX: 0,
    speedY: 0,
    speedZ: 0,
    aheadX: 0.2,
    aheadY: -1,
    aheadZ: 0,
    openness: 0,
    beat: readFixedRandom(index + 40) * 6,
    lean: (readFixedRandom(index + 80) - 0.5) * 0.4,
    strength: 0.75,
    chance: readFixedRandom(index + 120),
    state: 'idle',
    secondsUntilNext: 0,
    seat,
  }
}

// The whole flock in the air, as after a few seconds of that state.
function takeOffAtOnce(flock: FlockOfBirds) {
  flock.sag = SAG_ALONE
  flock.heardLevels = flock.heardLevels.map(function speakWords(_, stepsAgo) {
    return 0.45 + 0.35 * Math.cos(stepsAgo * 0.12)
  })

  for (const [index, bird] of flock.birds.entries()) {
    bird.state = flock.state

    const wish = readWish(flock, index, STILL_SECONDS)
    const nextWish = readWish(flock, index, STILL_SECONDS + 0.05)

    bird.x = wish.place.x
    bird.y = wish.place.y
    bird.z = wish.place.z
    bird.strength = wish.strength
    bird.openness = 1

    lookAhead(bird, {
      x: (nextWish.place.x - wish.place.x) * 48 + wish.ahead.x,
      y: (nextWish.place.y - wish.place.y) * 48 + wish.ahead.y,
      z: (nextWish.place.z - wish.place.z) * 48 + wish.ahead.z,
    })
  }
}

export function moveFlock(flock: FlockOfBirds, moment: SceneMoment) {
  if (flock.state != moment.state) {
    tellBirds(flock, moment.state)
  }

  hearVoice(flock, moment)
  moveWires(flock, moment.step)

  if (moment.state == 'idle') {
    hopLeader(flock, moment.step)
  }

  for (const [index, bird] of flock.birds.entries()) {
    bird.secondsUntilNext -= moment.step

    if (bird.secondsUntilNext <= 0) {
      bird.state = flock.state
    }

    if (bird.state == 'idle') {
      shiftWeight(bird, moment.seconds)
    }

    flyBird(bird, readWish(flock, index, moment.seconds), moment.step)
  }
}

function tellBirds(flock: FlockOfBirds, state: VoiceOrbState) {
  flock.state = state

  for (const [index, bird] of flock.birds.entries()) {
    const fromMiddle = Math.abs(index / flock.birds.length - 0.5)

    bird.secondsUntilNext = fromMiddle * 0.45 + bird.chance * 0.18
  }
}

function hearVoice(flock: FlockOfBirds, { level, step }: SceneMoment) {
  flock.secondsUnheard += step

  while (flock.secondsUnheard >= HEARING_STEP) {
    flock.heardLevels.unshift(level)
    flock.heardLevels.pop()
    flock.secondsUnheard -= HEARING_STEP
  }
}

function readHeardLevel(flock: FlockOfBirds, secondsAgo: number): number {
  return flock.heardLevels[Math.round(secondsAgo / HEARING_STEP)] ?? 0
}

// The wires swing up when the birds leave, and down when they come back.
function moveWires(flock: FlockOfBirds, step: number) {
  const sittingBirds = flock.birds.filter(function isSitting(bird) {
    return bird.openness < 0.5
  })
  const sittingShare = sittingBirds.length / flock.birds.length
  const restingSag = SAG_ALONE + SAG_WITH_BIRDS * sittingShare
  const pull = (restingSag - flock.sag) * 190

  flock.sagSpeed += (pull - flock.sagSpeed * 4.5) * step
  flock.sag += flock.sagSpeed * step
}

function hopLeader(flock: FlockOfBirds, step: number) {
  flock.secondsUntilHop -= step

  if (flock.secondsUntilHop > 0) {
    return
  }

  const leader = flock.birds[LEADER]
  const nextSeat = LEADER_SEATS[flock.hops % LEADER_SEATS.length]

  if (leader != null && nextSeat != null) {
    leader.seat = nextSeat
  }

  flock.hops += 1
  flock.secondsUntilHop = SECONDS_BETWEEN_HOPS
}

// Now and then a sitting bird leans to its other side.
function shiftWeight(bird: Bird, seconds: number) {
  const restlessness = Math.sin(seconds * 0.8 + bird.chance * 60)

  if (restlessness > 0.985) {
    bird.lean = Math.sin(seconds * 3 + bird.chance * 90) * 0.45
  }
}

function readWish(flock: FlockOfBirds, index: number, seconds: number): Wish {
  const bird = flock.birds[index]
  const fanSeat = FAN_SEATS[index]
  const cloudSeat = CLOUD_SEATS[index]
  const ribbonSeat = RIBBON_SEATS[index]

  if (bird?.state == 'listening' && fanSeat != null) {
    const loudness = readHeardLevel(flock, fanSeat.ring * 0.06)
    const place = readFanPlace(fanSeat, loudness)
    const tremble = Math.sin(seconds * 31 + bird.chance * 40) * loudness

    place.x += tremble * 0.008
    place.y += Math.sin(seconds * 2 + bird.chance * 6) * 0.008

    return {
      place,
      ahead: { x: -Math.sin(fanSeat.angle), y: 1, z: 0.1 },
      strength: 0.5 - fanSeat.ring * 0.045 + loudness * 0.8,
    }
  }

  if (bird?.state == 'thinking' && cloudSeat != null) {
    const place = readCloudPlace(cloudSeat, seconds)
    const bank = readBankWave(cloudSeat, seconds)

    return {
      place,
      ahead: { x: 0, y: 0, z: 0 },
      strength: 0.16 + place.z * 0.35 + bank * 0.78,
    }
  }

  if (bird?.state == 'speaking' && ribbonSeat != null) {
    const loudness = readHeardLevel(flock, (ribbonSeat.x + 1) * 0.4)
    const place = readRibbonPlace(ribbonSeat, loudness, seconds)

    return {
      place,
      ahead: { x: 1, y: 0, z: 0 },
      strength: 0.35 + place.z * 0.6 + loudness * 0.55,
    }
  }

  const { seat, lean } = bird ?? { seat: { wire: 0, x: 0 }, lean: 0 }

  return {
    place: { x: seat.x, y: readWireY(seat.wire, seat.x, flock.sag), z: 0 },
    ahead: { x: 0.12 + lean * 0.6, y: -1, z: 0 },
    strength: 0.72,
  }
}

function flyBird(bird: Bird, wish: Wish, step: number) {
  const pull = PULL[bird.state]
  const drag = DRAG[bird.state]
  const missingX = wish.place.x - bird.x
  const missingY = wish.place.y - bird.y - readHover(bird, missingX)
  const missingZ = wish.place.z - bird.z

  bird.speedX += limitForce(missingX * pull - bird.speedX * drag) * step
  bird.speedY += limitForce(missingY * pull - bird.speedY * drag) * step
  bird.speedZ += limitForce(missingZ * pull - bird.speedZ * drag) * step
  bird.x += bird.speedX * step
  bird.y += bird.speedY * step
  bird.z += bird.speedZ * step

  let wantedOpenness = 1

  if (bird.state == 'idle' && Math.abs(missingX) + Math.abs(missingY) < 0.035) {
    wantedOpenness = 0
  }

  bird.openness += (wantedOpenness - bird.openness) * Math.min(1, step * 13)
  bird.strength += (wish.strength - bird.strength) * Math.min(1, step * 14)

  turnBird(bird, wish.ahead, Math.min(1, step * 11))

  // Going up takes more wing beats than gliding down.
  const effort = Math.max(0, -bird.speedY) * 9

  bird.beat += (10 + bird.chance * 3 + effort) * step
}

// It comes down to the wire from above, not through it.
function readHover(bird: Bird, missingX: number): number {
  if (bird.state != 'idle') {
    return 0
  }

  const distance = Math.max(0, Math.abs(missingX) - 0.02)

  return Math.min(0.2, distance * 1.6)
}

function limitForce(force: number): number {
  return Math.max(-HIGHEST_FORCE, Math.min(HIGHEST_FORCE, force))
}

function turnBird(bird: Bird, wishedAhead: Place, share: number) {
  const { aheadX, aheadY, aheadZ } = bird

  lookAhead(bird, {
    x: bird.speedX * 2.4 + wishedAhead.x,
    y: bird.speedY * 2.4 * bird.openness + wishedAhead.y,
    z: bird.speedZ * 2.4 + wishedAhead.z,
  })

  bird.aheadX = aheadX + (bird.aheadX - aheadX) * share
  bird.aheadY = aheadY + (bird.aheadY - aheadY) * share
  bird.aheadZ = aheadZ + (bird.aheadZ - aheadZ) * share
}

function lookAhead(bird: Bird, direction: Place) {
  const length = Math.hypot(direction.x, direction.y, direction.z) + 0.001

  bird.aheadX = direction.x / length
  bird.aheadY = direction.y / length
  bird.aheadZ = direction.z / length
}
