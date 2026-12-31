import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    flashcards: FlashcardsWords
  }
}

export interface FlashcardsWords extends Pick<SharedWords, 'undo'> {
  showAnswer: string
  again: string
  knewIt: string
  known: (known: number, total: number) => string
  missed: (times: number) => string
  finished: (total: number) => string
  knownAtOnce: (count: number) => string
  practiceHard: (count: number) => string
  startOver: string
  deck: string
  showQuestion: string
}

export const englishFlashcardsWords = {
  showAnswer: 'Show answer',
  // The two answers of a person who learns: not yet, and yes.
  again: 'Again',
  knewIt: 'Knew it',
  known(known: number, total: number) {
    return `${known} of ${total} known`
  },
  missed(times: number) {
    if (times == 1) {
      return 'Missed once'
    }

    return `Missed ${times} times`
  },
  finished(total: number) {
    if (total == 1) {
      return 'You know this card'
    }

    return `You know all ${total} cards`
  },
  knownAtOnce(count: number) {
    return `${count} at the first try`
  },
  practiceHard(count: number) {
    if (count == 1) {
      return 'Practice it again'
    }

    return `Practice ${count} again`
  },
  startOver: 'Start over',
  // Only heard, with a screen reader.
  deck: 'Flashcards',
  showQuestion: 'Show the question',
}
