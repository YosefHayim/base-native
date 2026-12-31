export interface FlashcardAnswer {
  id: string
  knew: boolean
}

export interface FlashcardProgress {
  total: number
  known: number
  // Missed before and still in the deck.
  comingBack: number
  knownAtOnce: number
  // The ids of every card that was missed at least once, the hardest first.
  hardIds: string[]
}

// Late enough to have to remember it, early enough to still learn it.
const CARDS_BEFORE_RETURN = 3

const SENTENCE_ENDS = ['.', '?', '!', '…']

export function listCardsLeft(
  cardIds: readonly string[],
  answers: readonly FlashcardAnswer[],
): string[] {
  let cardsLeft = [...cardIds]

  for (const { id, knew } of answers) {
    if (cardsLeft.includes(id) == false) {
      continue
    }

    cardsLeft = cardsLeft.filter(function isAnotherCard(waitingId) {
      return waitingId != id
    })

    if (knew == false) {
      cardsLeft.splice(CARDS_BEFORE_RETURN, 0, id)
    }
  }

  return cardsLeft
}

export function countMisses(
  id: string,
  answers: readonly FlashcardAnswer[],
): number {
  const misses = answers.filter(function isMissOfThisCard(answer) {
    return answer.id == id && answer.knew == false
  })

  return misses.length
}

export function readProgress(
  cardIds: readonly string[],
  answers: readonly FlashcardAnswer[],
): FlashcardProgress {
  const cardsLeft = listCardsLeft(cardIds, answers)

  const missedIds = cardIds.filter(function wasMissed(id) {
    return countMisses(id, answers) > 0
  })

  const comingBackIds = missedIds.filter(function isStillInDeck(id) {
    return cardsLeft.includes(id)
  })

  const hardIds = [...missedIds].sort(function putHardestFirst(first, second) {
    return countMisses(second, answers) - countMisses(first, answers)
  })

  const known = cardIds.length - cardsLeft.length

  return {
    total: cardIds.length,
    known,
    comingBack: comingBackIds.length,
    knownAtOnce: known - (missedIds.length - comingBackIds.length),
    hardIds,
  }
}

// A card the app has taken away can't come back, so Undo skips it.
export function dropLastAnswer(
  cardIds: readonly string[],
  answers: readonly FlashcardAnswer[],
): FlashcardAnswer[] {
  const lastIndex = answers.findLastIndex(function isStillInDeck({ id }) {
    return cardIds.includes(id)
  })

  return answers.filter(function isKept(_answer, index) {
    return index != lastIndex
  })
}

// A screen reader pauses at a full stop, and a question has its own sign.
export function joinSentences(sentences: readonly string[]): string {
  const endedSentences = sentences.map(function endSentence(sentence) {
    const hasEnd = SENTENCE_ENDS.some(function isItsEnd(sign) {
      return sentence.endsWith(sign)
    })

    if (hasEnd) {
      return sentence
    }

    return `${sentence}.`
  })

  return endedSentences.join(' ')
}

export function readKnewFromSide(
  side: 'left' | 'up' | 'right',
  isRightToLeft: boolean,
): boolean {
  if (isRightToLeft) {
    return side == 'left'
  }

  return side == 'right'
}
