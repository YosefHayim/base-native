interface FingerPlace {
  // From the upper edge of the letters.
  down: number
  height: number
  letterCount: number
}

interface NextLetter {
  letters: readonly string[]
  usedLetters: readonly string[]
  letter: string | null
  step: 1 | -1
}

const SMALLEST_LETTER_HEIGHT = 14

export function readLetterPlace({
  down,
  height,
  letterCount,
}: FingerPlace): number {
  if (height <= 0 || letterCount == 0) {
    return 0
  }

  const place = Math.floor((down / height) * letterCount)
  const lastPlace = letterCount - 1

  return Math.min(Math.max(place, 0), lastPlace)
}

// A letter that nobody uses leads to the next one that has something. After the
// last one it leads back to the last.
export function findUsedLetter(
  letters: readonly string[],
  usedLetters: readonly string[],
  place: number,
): string | null {
  function isUsed(letter: string) {
    return usedLetters.includes(letter)
  }

  const nextUsed = letters.slice(place).find(isUsed)

  if (nextUsed != null) {
    return nextUsed
  }

  return letters.findLast(isUsed) ?? null
}

export function findNeighborLetter({
  letters,
  usedLetters,
  letter,
  step,
}: NextLetter): string | null {
  const reachableLetters = letters.filter(function isUsed(candidate) {
    return usedLetters.includes(candidate)
  })

  if (letter == null) {
    return reachableLetters[0] ?? null
  }

  const place = reachableLetters.indexOf(letter)

  return reachableLetters[place + step] ?? null
}

// A short list has no room for the whole alphabet, so it shows every second or
// third letter. The finger still reaches all of them.
export function readLetterStep(height: number, letterCount: number): number {
  if (height <= 0) {
    return 1
  }

  const neededHeight = letterCount * SMALLEST_LETTER_HEIGHT

  return Math.max(Math.ceil(neededHeight / height), 1)
}
