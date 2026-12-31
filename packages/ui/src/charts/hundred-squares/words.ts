// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    hundredSquares: HundredSquaresWords
  }
}

export interface HundredSquaresWords {
  eachSquare: string
  tooSmall: string
  belowZero: string
  empty: string
  others: (count: number) => string
  // Only heard, with a screen reader.
  squares: (count: number) => string
}

export const englishWords = {
  eachSquare: 'Each square is 1%',
  tooSmall: 'Too small for a square',
  belowZero: 'Below zero, so not part of the whole',
  empty: 'Nothing to share yet',
  others(count: number) {
    return `${count} others`
  },
  // Only heard, with a screen reader.
  squares(count: number) {
    if (count == 1) {
      return '1 square'
    }

    return `${count} squares`
  },
}
