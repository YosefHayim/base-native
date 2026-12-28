interface Letter {
  d: string
  width: number
}

const LETTER_HEIGHT = 8
const LETTER_THICKNESS = 1.8
const LETTER_GAP = 3

// Every letter is one even line, 8 high, like the icons of the kit.
const letters: Readonly<Record<string, Letter>> = {
  A: { width: 4.6, d: 'M0 8L2.3 0l2.3 8M.8 5.5h3' },
  B: {
    width: 4.2,
    d: 'M0 3.9h2.2a2.05 2.05 0 0 1 0 4.1H0V0h1.9a1.95 1.95 0 0 1 0 3.9',
  },
  C: { width: 4.2, d: 'M4.2 2.1a2.1 2.1 0 0 0-4.2 0v3.8a2.1 2.1 0 0 0 4.2 0' },
  D: {
    width: 4.3,
    d: 'M0 0v8h1.6a2.7 2.7 0 0 0 2.7-2.7V2.7A2.7 2.7 0 0 0 1.6 0z',
  },
  E: { width: 3.6, d: 'M3.6 0H0v8h3.6M0 4h3' },
  F: { width: 3.5, d: 'M3.5 0H0v8M0 4h3' },
  G: {
    width: 4.3,
    d: 'M4.3 2.1A2.15 2.1 0 0 0 0 2.1v3.8a2.15 2.1 0 0 0 4.3 0V4.5H2.6',
  },
  H: { width: 4.2, d: 'M0 0v8M4.2 0v8M0 4h4.2' },
  I: { width: 0, d: 'M0 0v8' },
  J: { width: 3.3, d: 'M3.3 0v6.1A1.7 1.8 0 0 1 0 6.3' },
  K: { width: 4.2, d: 'M0 0v8M4 0L0 4.9M1.6 3.1L4.2 8' },
  L: { width: 3.4, d: 'M0 0v8h3.4' },
  M: { width: 5.2, d: 'M0 8V0l2.6 5L5.2 0v8' },
  N: { width: 4.2, d: 'M0 8V0l4.2 8V0' },
  O: { width: 4.4, d: 'M0 2.2a2.2 2.2 0 0 1 4.4 0v3.6a2.2 2.2 0 0 1-4.4 0z' },
  P: { width: 4.1, d: 'M0 8V0h1.8a2.3 2.3 0 0 1 0 4.6H0' },
  Q: {
    width: 4.4,
    d: 'M0 2.2a2.2 2.2 0 0 1 4.4 0v3.6a2.2 2.2 0 0 1-4.4 0zM2.9 6.4l1.7 2',
  },
  R: { width: 4.2, d: 'M0 8V0h1.8a2.25 2.25 0 0 1 0 4.5H0M2.2 4.5l2 3.5' },
  S: {
    width: 4.1,
    d: 'M4 1.9C3.9.7 3.2 0 2.05 0S.1.7.1 1.95c0 2.7 4 1.4 4 4.1C4.1 7.3 3.3 8 2.05 8S.1 7.3 0 6.1',
  },
  T: { width: 4.4, d: 'M0 0h4.4M2.2 0v8' },
  V: { width: 4.6, d: 'M0 0l2.3 8 2.3-8' },
  W: { width: 6.2, d: 'M0 0l1.55 8L3.1 2.2 4.65 8 6.2 0' },
  X: { width: 4.3, d: 'M0 0l4.3 8M4.3 0L0 8' },
  Z: { width: 4, d: 'M0 0h4L0 8h4' },
  3: {
    width: 4.1,
    d: 'M.1 0h3.7L1.8 3.3c1.5 0 2.3.9 2.3 2.3C4.1 7.1 3.3 8 2 8 .9 8 .2 7.4 0 6.4',
  },
  4: { width: 4.4, d: 'M3.3 8V0L0 5.7h4.4' },
}

interface WordPlace {
  centerX: number
  centerY: number
  color: string
  maxWidth: number
}

export function drawWord(word: string, place: WordPlace): string {
  const wordWidth = measureWord(word)
  const scale = Math.min(place.maxWidth / wordWidth, 1)
  const startX = place.centerX - ((wordWidth - LETTER_THICKNESS) * scale) / 2
  const startY = place.centerY - (LETTER_HEIGHT * scale) / 2
  const lines = placeLetters(word).join('')

  return `<g transform="translate(${startX} ${startY}) scale(${scale})" fill="none" stroke="${place.color}" stroke-width="${LETTER_THICKNESS}" stroke-linecap="round" stroke-linejoin="round">${lines}</g>`
}

function measureWord(word: string): number {
  let wordWidth = LETTER_THICKNESS - LETTER_GAP

  for (const sign of word) {
    wordWidth += readLetter(sign).width + LETTER_GAP
  }

  return wordWidth
}

function placeLetters(word: string): string[] {
  const placedLetters: string[] = []
  let left = 0

  for (const sign of word) {
    const letter = readLetter(sign)

    placedLetters.push(
      `<path transform="translate(${left} 0)" d="${letter.d}"/>`,
    )
    left += letter.width + LETTER_GAP
  }

  return placedLetters
}

function readLetter(sign: string): Letter {
  const letter = letters[sign]

  if (letter == null) {
    throw new Error(`There is no drawn letter for "${sign}"`)
  }

  return letter
}
