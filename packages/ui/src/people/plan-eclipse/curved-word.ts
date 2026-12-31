// How wide one capital letter is with the room beside it, as a share of the
// letter size. Measured for the usual letters of a phone.
const LETTER_WIDTH = 0.9
const LONGEST_HALF_TURN = 1.05
const ROOM_BESIDE_WORD = 0.07

const FIRST_HEBREW_LETTER = 0x0590
const LAST_ARABIC_LETTER = 0x08ff

interface CurvedWord {
  word: string
  letterSize: number
  curveRadius: number
}

// What stands on the curve, and half of the turn it needs. A word that is too
// long is cut off.
export function fitCurvedWord({ word, letterSize, curveRadius }: CurvedWord) {
  const turnOfOneLetter = (letterSize * LETTER_WIDTH) / curveRadius
  const mostLetters = Math.floor((LONGEST_HALF_TURN * 2) / turnOfOneLetter)
  const letters = Array.from(word)
  let shownWord = word

  if (letters.length > mostLetters) {
    const firstLetters = letters.slice(0, mostLetters - 1).join('')

    shownWord = `${firstLetters.trimEnd()}…`
  }

  const shownLetters = Array.from(shownWord).length
  const halfTurn = (shownLetters * turnOfOneLetter) / 2 + ROOM_BESIDE_WORD

  return { shownWord, halfTurn }
}

// A phone sets each letter on the curve by itself, from left to right. Hebrew
// would read backwards and Arabic letters would lose their joins.
export function canStandOnCurve(word: string) {
  return Array.from(word).every(function isLeftToRight(letter) {
    const code = letter.codePointAt(0) ?? 0

    return code < FIRST_HEBREW_LETTER || code > LAST_ARABIC_LETTER
  })
}
