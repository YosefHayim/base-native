// Where every bird wants to be. The room goes from -1 to 1 in each direction,
// y grows downwards and z grows towards the viewer.

export interface Place {
  x: number
  y: number
  z: number
}

export interface WireSeat {
  wire: number
  x: number
}

interface CloudSeat {
  reach: number
  around: number
}

interface RibbonSeat {
  x: number
  row: number
}

export const BIRD_COUNT = 96

const WIRE_END = 0.9
// The groups on each wire have half of the birds together.
const WIRES = [
  { left: -0.26, right: -0.02, groups: [3, 8, 2, 11, 5, 9, 1, 6, 3] },
  { left: 0.2, right: 0.26, groups: [6, 2, 9, 4, 1, 8, 10, 2, 6] },
]

const RIBBON_ROWS = 4
const RIBBON_COLUMNS = BIRD_COUNT / RIBBON_ROWS

const CLOUD_TURN_SPEED = 0.5
// This turn after each seed spreads them evenly, as in a sunflower.
const SUNFLOWER_TURN = 2.39996

// The same number for the same seed, so every drawing looks alike.
export function readFixedRandom(seed: number): number {
  const wide = Math.sin(seed * 127.1 + 311.7) * 43758.5453

  return wide - Math.floor(wide)
}

// Two rows of birds in loose groups, from left to right.
export function listWireSeats(): WireSeat[] {
  const seats: WireSeat[] = []

  for (const [wire, { groups }] of WIRES.entries()) {
    const steps: number[] = []
    let reached = 0

    for (const [group, groupSize] of groups.entries()) {
      for (const bird of Array(groupSize).keys()) {
        steps.push(reached)
        reached += 0.86 + readFixedRandom(group * 30 + bird + wire * 700) * 0.28
      }

      reached += 0.9 + readFixedRandom(group + wire * 50) * 1.3
    }

    for (const step of steps) {
      seats.push({ wire, x: (step / reached) * WIRE_END * 2 - WIRE_END })
    }
  }

  return seats.sort(function fromLeft(first, second) {
    return first.x - second.x
  })
}

export function readWireY(wire: number, x: number, sag: number): number {
  const ends = WIRES[wire] ?? { left: 0, right: 0 }
  const straight = ends.left + (ends.right - ends.left) * (x * 0.5 + 0.5)

  return straight + sag * (1 - x * x)
}

// How far the voice travels to a bird of the listening cloud, from 0 to 1.
export function readWayFromVoice(seat: CloudSeat): number {
  return (1 - Math.sin(seat.around) * seat.reach) / 2
}

// One loose cloud in front of the voice, which comes from below. Every bird
// drifts a little on its own, and a loud word pulls the cloud together and down.
export function readListeningPlace(
  seat: CloudSeat,
  loudness: number,
  seconds: number,
): Place {
  const own = readFixedRandom(seat.reach * 90 + 7) * 6.3
  // More birds in the middle, a few loose ones outside.
  const reach = seat.reach ** 1.25
  const across = Math.cos(seat.around) * reach
  const down = Math.sin(seat.around) * reach
  const width = 0.88 - 0.14 * down
  const together = 1 - loudness * 0.2

  return {
    x: across * width * together + Math.sin(seconds * 0.9 + own) * 0.06,
    y:
      -0.18 +
      down * 0.56 * together +
      Math.sin(across * 3.4 - seconds * 0.8) * 0.12 +
      Math.cos(seconds * 1.1 + own) * 0.05 +
      loudness * 0.3,
    z: 0.3 * down + 0.3 * loudness + 0.25 * Math.sin(own),
  }
}

// The cloud is a round sheet of birds.
export function listCloudSeats(): CloudSeat[] {
  const seats = Array.from({ length: BIRD_COUNT }, function placeSeed(_, bird) {
    return {
      reach: Math.sqrt((bird + 0.5) / BIRD_COUNT),
      around: bird * SUNFLOWER_TURN,
    }
  })

  return seats.sort(function fromLeft(first, second) {
    const firstX = Math.cos(first.around) * first.reach
    const secondX = Math.cos(second.around) * second.reach

    return firstX - secondX
  })
}

// The sheet bends and folds in the air while the birds fly round in it. Where
// it folds, the birds stand close and the cloud gets dark.
export function readCloudPlace(seat: CloudSeat, seconds: number): Place {
  const around = seat.around + seconds * CLOUD_TURN_SPEED
  const across = Math.cos(around) * seat.reach
  const down = Math.sin(around) * seat.reach

  const pinch = 0.62 + 0.38 * Math.sin(across * 2.4 - seconds * 0.9)
  const flatX = across * 0.76
  const flatY =
    down * 0.5 * pinch + Math.sin(across * 2.6 - seconds * 1.25) * 0.24
  const flatZ = Math.sin(across * 2.2 + down * 1.5 + seconds * 1.05) * 0.46

  const turn = Math.sin(seconds * 0.42) * 0.85
  const roll = Math.sin(seconds * 0.55 + 1) * 0.3
  const turnedX = flatX * Math.cos(turn) + flatZ * Math.sin(turn)

  return {
    x: turnedX * Math.cos(roll) - flatY * Math.sin(roll),
    y: turnedX * Math.sin(roll) + flatY * Math.cos(roll) - 0.02,
    z: flatZ * Math.cos(turn) - flatX * Math.sin(turn),
  }
}

// How strongly a bird banks: dark waves that roll through the cloud, faster
// than any bird flies.
export function readBankWave(seat: CloudSeat, seconds: number): number {
  const around = seat.around + seconds * CLOUD_TURN_SPEED
  const across = Math.cos(around) * seat.reach
  const down = Math.sin(around) * seat.reach

  return 0.5 + 0.5 * Math.sin(across * 5.5 + down * 2.2 - seconds * 3.8)
}

export function listRibbonSeats(): RibbonSeat[] {
  const seats: RibbonSeat[] = []

  for (const column of Array(RIBBON_COLUMNS).keys()) {
    for (const row of Array(RIBBON_ROWS).keys()) {
      const shift = (row % 2) * 0.5

      seats.push({
        x: ((column + shift + 0.25) / RIBBON_COLUMNS) * 2 - 1,
        row: (row / (RIBBON_ROWS - 1)) * 2 - 1,
      })
    }
  }

  return seats
}

export function readRibbonPlace(
  seat: RibbonSeat,
  loudness: number,
  seconds: number,
): Place {
  const taper = 1 - seat.x ** 4
  const height = (0.05 + loudness * 0.62) * (0.35 + 0.65 * taper)
  const wave = Math.sin(seat.x * 5.2 - seconds * 6.4) * height
  const twist = seat.x * 2.6 - seconds * 1.5
  const width = seat.row * (0.05 + 0.13 * taper)

  return {
    x: seat.x * 0.88 + Math.sin(twist) * width * 0.25,
    y: wave - 0.04 + Math.cos(twist) * width,
    z: Math.sin(twist) * width * 3,
  }
}
