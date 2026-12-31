// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    punchCard: PunchCardWords
  }
}

export interface PunchCardWords {
  punchesLeft: (count: number) => string
  cardFull: string
  punchesOf: (count: number, total: number) => string
  howToPunch: string
}

export const englishWords = {
  punchesLeft(count: number) {
    return `${count} to go`
  },
  cardFull: 'Card full',
  // Only heard, with a screen reader.
  punchesOf(count: number, total: number) {
    return `${count} of ${total} punched`
  },
  howToPunch: 'Punches the next hole',
}
