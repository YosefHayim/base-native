import { readTraitShare } from '../people/avatar-traits'
import { writeLine } from '../words-and-labels/path-text'
import type { StampShape } from './passport-stamps-rules'

// Every stamp is drawn on a sheet of 120 by 120, with its middle at 60, 60.
export const STAMP_SHEET = 120

interface PrintedLine {
  // The middle of the capitals.
  y: number
  width: number
  largest: number
}

export interface StampForm {
  outside: string
  inside: string
  region: PrintedLine
  place: PrintedLine
  date: PrintedLine
  // A thin line above and below the date, as in a stamp with loose numbers.
  dateLines: string
}

export const STAMP_FORMS: Record<StampShape, StampForm> = {
  circle: {
    outside: 'M60 4a56 56 0 1 0 0 112a56 56 0 1 0 0-112z',
    inside: 'M60 22a38 38 0 1 0 0 76a38 38 0 1 0 0-76z',
    region: { y: 40, width: 46, largest: 7 },
    place: { y: 60, width: 70, largest: 17 },
    date: { y: 81, width: 46, largest: 8.5 },
    dateLines: 'M34 73.500h52',
  },
  oval: {
    outside: 'M60 18a57 42 0 1 0 0 84a57 42 0 1 0 0-84z',
    inside: 'M60 23a52 37 0 1 0 0 74a52 37 0 1 0 0-74z',
    region: { y: 36, width: 52, largest: 8 },
    place: { y: 59, width: 92, largest: 20 },
    date: { y: 83, width: 58, largest: 9.5 },
    dateLines: 'M24 45.500h72M24 74h72',
  },
  box: {
    outside:
      'M12 24h96a8 8 0 0 1 8 8v56a8 8 0 0 1-8 8h-96a8 8 0 0 1-8-8v-56a8 8 0 0 1 8-8z',
    inside:
      'M13 28.500h94a4.500 4.500 0 0 1 4.500 4.500v54a4.500 4.500 0 0 1-4.500 4.500h-94a4.500 4.500 0 0 1-4.500-4.500v-54a4.500 4.500 0 0 1 4.500-4.500z',
    region: { y: 38, width: 88, largest: 8.5 },
    place: { y: 60, width: 96, largest: 21 },
    date: { y: 82.5, width: 74, largest: 10 },
    dateLines: 'M8.500 46.500h103M8.500 74h103',
  },
  hexagon: {
    outside: 'M31 12h58l27 48l-27 48h-58l-27-48z',
    inside:
      'M33.500 16.500h53l24.400 43.500l-24.400 43.500h-53l-24.400-43.500z',
    region: { y: 30, width: 56, largest: 8.5 },
    place: { y: 59, width: 90, largest: 20 },
    date: { y: 89, width: 54, largest: 9.5 },
    dateLines: 'M19 40.500h82M19 77.500h82',
  },
  triangle: {
    outside:
      'M54.800 9q5.200-8 10.400 0l49.500 86q4 8.500-5 9h-99.400q-9-.5-5-9z',
    inside: 'M60 15.500l47.500 83h-95z',
    region: { y: 52, width: 32, largest: 7 },
    place: { y: 70, width: 54, largest: 15 },
    date: { y: 90, width: 66, largest: 9 },
    dateLines: 'M23.500 81.500h73',
  },
}

const RING_RADIUS = 47
const RING_LETTER_SPACE = 1.1
const DEGREES_BETWEEN_DOTS = 9
const DEGREES_BESIDE_WORDS = 12

export const RING_FONT_SIZE = 9.5

interface RingLetter {
  letter: string
  turn: number
}

// Words along the upper half of a ring: each letter stands upright at the top,
// and is then turned around the middle to its own place.
export function placeRingLetters(
  words: string,
  measureLetter: (letter: string) => number,
): RingLetter[] {
  const letters = [...words]

  const widths = letters.map(function readTurn(letter) {
    const width = measureLetter(letter) * RING_FONT_SIZE + RING_LETTER_SPACE

    return (width / RING_RADIUS) * (180 / Math.PI)
  })

  const wholeTurn = widths.reduce(function add(sum, width) {
    return sum + width
  }, 0)
  let reached = -wholeTurn / 2

  return letters.map(function place(letter, index) {
    const width = widths[index] ?? 0
    const turn = roundToTenth(reached + width / 2)

    reached += width

    return { letter, turn }
  })
}

// The rest of the ring is filled with dots, evenly on both sides. A ring without
// words has dots all the way around.
export function drawRingDots(ringLetters: readonly RingLetter[]): string {
  const lastTurn = ringLetters.at(-1)?.turn ?? -DEGREES_BESIDE_WORDS
  const emptyTurn = 180 - lastTurn - DEGREES_BESIDE_WORDS
  const dotsOnEachSide = Math.floor(emptyTurn / DEGREES_BETWEEN_DOTS)
  let dots = drawDotInRing(180)

  for (const dot of Array(dotsOnEachSide).keys()) {
    const fromBottom = (dot + 1) * DEGREES_BETWEEN_DOTS

    dots += drawDotInRing(180 - fromBottom) + drawDotInRing(180 + fromBottom)
  }

  return dots
}

function drawDotInRing(turn: number): string {
  const radians = (turn * Math.PI) / 180
  const x = roundToTenth(60 + Math.sin(radians) * RING_RADIUS)
  const y = roundToTenth(60 - Math.cos(radians) * RING_RADIUS)

  return drawSpeck(x, y, 1.1)
}

const SPECKS = 46

// Where the rubber had dust on it, the paper stays bare.
export function drawBareSpecks(id: string): string {
  let specks = ''

  for (const speck of Array(SPECKS).keys()) {
    const x = roundToTenth(readTraitShare(id, `speck ${speck} x`) * 120)
    const y = roundToTenth(readTraitShare(id, `speck ${speck} y`) * 120)
    const size = readTraitShare(id, `speck ${speck} size`)

    // Mostly tiny, and now and then a large one.
    specks += drawSpeck(x, y, roundToTenth(0.4 + size * size * size * 1.7))
  }

  return specks
}

function drawSpeck(x: number, y: number, radius: number): string {
  return `M${x} ${roundToTenth(y - radius)}a${radius} ${radius} 0 1 0 .1 0z`
}

interface ThinInk {
  x: number
  y: number
  radius: number
}

// Soft patches where the stamp was pressed less.
export function listThinInk(id: string): ThinInk[] {
  return [0, 1, 2, 3].map(function placePatch(patch) {
    return {
      x: Math.round(readTraitShare(id, `patch ${patch} x`) * 120),
      y: Math.round(readTraitShare(id, `patch ${patch} y`) * 120),
      radius: Math.round(18 + readTraitShare(id, `patch ${patch} size`) * 26),
    }
  })
}

export const PAPER_WIDTH = 1700
export const PAPER_HEIGHT = 2400

// Three small stars side by side, where a stamp has no region to print.
export function drawStars(middleDown: number): string {
  return [47, 60, 73]
    .map(function drawStar(middleAcross) {
      return `M${middleAcross} ${middleDown - 3.6}l1.100 2.400 2.600.3-1.900 1.800.5 2.600-2.300-1.300-2.300 1.300.5-2.600-1.900-1.800 2.600-.3z`
    })
    .join('')
}

const WAVES = 44
const WAVE_STEP = 34
const WAVE_POINTS = PAPER_WIDTH / WAVE_STEP + 1

// The fine lines on a passport page, which no copier can follow. Each wave is a
// little further than the one above, so together they look like woven cloth.
export function drawPaperWaves(): string {
  let waves = ''

  for (const wave of Array(WAVES).keys()) {
    const middle = -60 + wave * 58
    const points = []

    for (const step of Array(WAVE_POINTS).keys()) {
      const x = step * WAVE_STEP
      const wide = Math.sin(x / 270 + wave * 0.24) * 105
      const narrow = Math.sin(x / 118 - wave * 0.35) * 30

      points.push({ x, y: middle + wide + narrow })
    }

    waves += writeLine(points)
  }

  return waves
}

const ROSETTE_LINES = 18
const ROSETTE_PETALS = 7
const ROSETTE_POINTS = 168

export function drawPaperRosette(): string {
  let rosette = ''

  for (const line of Array(ROSETTE_LINES).keys()) {
    const shift = (line / ROSETTE_LINES) * Math.PI * 2
    const points = []

    for (const point of Array(ROSETTE_POINTS + 1).keys()) {
      const around = (point / ROSETTE_POINTS) * Math.PI * 2
      const petals = Math.sin(around * ROSETTE_PETALS + shift)
      const radius = 430 + petals * 170

      points.push({
        x: PAPER_WIDTH / 2 + Math.cos(around) * radius,
        y: PAPER_HEIGHT / 2 + 60 + Math.sin(around) * radius,
      })
    }

    rosette += writeLine(points)
  }

  return rosette
}

function roundToTenth(number: number): number {
  return Math.round(number * 10) / 10
}
