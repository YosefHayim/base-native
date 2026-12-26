export type BreathPhase = 'in' | 'holdFull' | 'out' | 'holdEmpty'

export interface BreathPattern {
  in: number
  holdFull?: number
  out: number
  holdEmpty?: number
}

// One part of a round, with its place in the round in milliseconds.
export interface BreathPart {
  phase: BreathPhase
  start: number
  end: number
}

export type BreathParts = [BreathPart, ...BreathPart[]]

interface PlaceMove {
  place: number
  oldParts: BreathParts
  newParts: BreathParts
}

const SHORTEST_MOVE_SECONDS = 1
const CURVE_STEPS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]
const WORD_COMES_MILLISECONDS = 420
const WORD_GOES_MILLISECONDS = 260
const LETTERS_IN_MIDDLE = 7
const SMALLEST_WORD = 9

// Without time to open or close, the shape would jump.
export function listBreathParts({
  in: inSeconds,
  holdFull = 0,
  out: outSeconds,
  holdEmpty = 0,
}: BreathPattern): BreathParts {
  const inEnd = Math.max(inSeconds, SHORTEST_MOVE_SECONDS) * 1000
  const outLength = Math.max(outSeconds, SHORTEST_MOVE_SECONDS) * 1000
  const parts: BreathParts = [{ phase: 'in', start: 0, end: inEnd }]
  let outStart = inEnd

  if (holdFull > 0) {
    outStart = inEnd + holdFull * 1000
    parts.push({ phase: 'holdFull', start: inEnd, end: outStart })
  }

  const outEnd = outStart + outLength

  parts.push({ phase: 'out', start: outStart, end: outEnd })

  if (holdEmpty > 0) {
    const roundEnd = outEnd + holdEmpty * 1000

    parts.push({ phase: 'holdEmpty', start: outEnd, end: roundEnd })
  }

  return parts
}

export function readRoundLength(parts: BreathParts): number {
  let roundLength = 0

  for (const part of parts) {
    roundLength = part.end
  }

  return roundLength
}

export function findPart(parts: BreathParts, place: number): BreathPart {
  let lastBegunPart = parts[0]

  for (const part of parts) {
    if (part.start <= place) {
      lastBegunPart = part
    }
  }

  return lastBegunPart
}

// A new pattern in the middle of a breath keeps the part and how far it has come.
export function carryPlace({ place, oldParts, newParts }: PlaceMove): number {
  const oldPart = findPart(oldParts, place)
  const share = (place - oldPart.start) / (oldPart.end - oldPart.start)

  const newPart = newParts.find(function isSamePhase(part) {
    return part.phase == oldPart.phase
  })

  if (newPart != null) {
    return newPart.start + share * (newPart.end - newPart.start)
  }

  // Only a hold can be missing. It goes on with the breath that follows it.
  if (oldPart.phase == 'holdEmpty') {
    return readRoundLength(newParts)
  }

  return newParts[0].end
}

// How open the shape is at each moment of a round: 0 is closed, 1 is open.
export function describeOpenness(parts: BreathParts) {
  const inputRange = [0]
  const outputRange = [0]

  for (const part of parts) {
    for (const step of CURVE_STEPS) {
      inputRange.push(part.start + step * (part.end - part.start))
      outputRange.push(readOpenness(part.phase, step))
    }
  }

  return { inputRange, outputRange }
}

function readOpenness(phase: BreathPhase, share: number): number {
  const softShare = (1 - Math.cos(Math.PI * share)) / 2

  switch (phase) {
    case 'in':
      return softShare

    case 'holdFull':
      return 1

    case 'out':
      return 1 - softShare

    case 'holdEmpty':
      return 0
  }
}

// One size for all words of a breath, so none breaks and none jumps.
export function fitWordSize(labels: readonly string[], fullSize: number) {
  let mostLetters = LETTERS_IN_MIDDLE

  for (const word of labels.join(' ').split(' ')) {
    mostLetters = Math.max(mostLetters, word.length)
  }

  const fittingSize = (fullSize * LETTERS_IN_MIDDLE) / mostLetters

  return Math.max(fittingSize, SMALLEST_WORD)
}

// Each word goes just before its part ends, so the next one never lands on it.
export function describeWordLight(parts: BreathParts) {
  const inputRange: number[] = []
  const outputRange: number[] = []

  for (const part of parts) {
    const length = part.end - part.start
    const comes = Math.min(WORD_COMES_MILLISECONDS, length * 0.4)
    const goes = Math.min(WORD_GOES_MILLISECONDS, length * 0.4)

    inputRange.push(part.start, part.start + comes, part.end - goes)
    outputRange.push(0, 1, 1)
  }

  inputRange.push(readRoundLength(parts))
  outputRange.push(0)

  return { inputRange, outputRange }
}
