// How flashcards work. How the top of them looks is in flashcards.tsx.
import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { mixAmounts, useGlide } from '../hooks/use-glide'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import type { Flashcard } from './flashcards-card'
import { FlashcardsDeck } from './flashcards-deck'
import { FlashcardsFinish } from './flashcards-finish'
import {
  dropLastAnswer,
  type FlashcardAnswer,
  type FlashcardProgress,
  listCardsLeft,
  readProgress,
} from './flashcards-rules'
import {
  englishFlashcardsWords,
  type FlashcardsWords,
} from './flashcards-words'

export interface FlashcardsProps {
  cards: readonly Flashcard[]
  // Every answer so far, in order. The deck follows from it.
  value?: readonly FlashcardAnswer[]
  defaultValue?: readonly FlashcardAnswer[]
  onValueChange?: (answers: readonly FlashcardAnswer[]) => void
  onAnswer?: (id: string, knew: boolean) => void
  onFinish?: (progress: FlashcardProgress) => void
  // In the place of the usual end.
  finish?: ReactNode
  cardHeight?: number
  words?: SomeWords<FlashcardsWords>
  numberEffect?: NumberEffect
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FlashcardsRootProps extends FlashcardsProps {
  outsideStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface FlashcardsCountProps {
  style: StyleProp<TextStyle>
}

interface FlashcardsKnownBarProps {
  trackStyle: StyleProp<ViewStyle>
  knownStyle: StyleProp<ViewStyle>
  comingBackStyle: StyleProp<ViewStyle>
}

interface SharedDeckState {
  progress: FlashcardProgress
  words: FlashcardsWords
  numberEffect: NumberEffect | undefined
  canUndo: boolean
  undo: () => void
}

const SharedFlashcards = createContext<SharedDeckState | null>(null)

function useFlashcards() {
  const flashcards = useContext(SharedFlashcards)

  if (flashcards == null) {
    throw new Error('A part of flashcards has to lie inside FlashcardsRoot.')
  }

  return flashcards
}

const NO_ANSWERS: readonly FlashcardAnswer[] = []

// The children are the top. The cards, or the end, come under them.
export function FlashcardsRoot({
  cards,
  value,
  defaultValue = NO_ANSWERS,
  onValueChange,
  onAnswer,
  onFinish,
  finish,
  cardHeight = 280,
  words: passedWords,
  numberEffect,
  disabled = false,
  style,
  entrance,
  outsideStyle,
  children,
}: FlashcardsRootProps) {
  const vibrate = useVibration()
  const words = useWords('flashcards', englishFlashcardsWords, passedWords)
  const [answers, changeAnswers] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [returning, setReturning] = useState<FlashcardAnswer>()
  // Only the hard cards, after somebody chose to practice them again.
  const [practicedIds, setPracticedIds] = useState<readonly string[] | null>(
    null,
  )

  const practicedCards = cards.filter(function isPracticed(card) {
    return practicedIds == null || practicedIds.includes(card.id)
  })
  const cardIds = practicedCards.map(function readId(card) {
    return card.id
  })

  const progress = readProgress(cardIds, answers)
  const isFinished = progress.known == progress.total
  const canUndo =
    disabled == false &&
    dropLastAnswer(cardIds, answers).length < answers.length

  function answer(id: string, knew: boolean) {
    const nextAnswers = [...answers, { id, knew }]
    const isLastOne = listCardsLeft(cardIds, nextAnswers).length == 0

    setReturning(undefined)
    changeAnswers(nextAnswers)
    onAnswer?.(id, knew)

    if (isLastOne) {
      vibrate('success')
      onFinish?.(readProgress(cardIds, nextAnswers))
      return
    }

    vibrate('tick')
  }

  function undo() {
    const lastAnswer = answers.findLast(function isStillInDeck({ id }) {
      return cardIds.includes(id)
    })

    setReturning(lastAnswer)
    changeAnswers(dropLastAnswer(cardIds, answers))
  }

  function practice(ids: readonly string[]) {
    setPracticedIds(ids)
    setReturning(undefined)
    changeAnswers([])
  }

  function startOver() {
    setPracticedIds(null)
    setReturning(undefined)
    changeAnswers([])
  }

  function turn() {
    vibrate('tick')
  }

  const flashcards = { progress, words, numberEffect, canUndo, undo }

  return (
    <Entrance preset={entrance} style={[outsideStyle, style]}>
      <SharedFlashcards value={flashcards}>{children}</SharedFlashcards>

      <CrossFade name={nameView(isFinished)}>
        {isFinished == false && (
          <FlashcardsDeck
            answers={answers}
            cardHeight={cardHeight}
            cards={practicedCards}
            disabled={disabled}
            onAnswer={answer}
            onTurn={turn}
            onUndo={undo}
            returning={returning}
            words={words}
          />
        )}

        {isFinished &&
          (finish ?? (
            <FlashcardsFinish
              answers={answers}
              cards={practicedCards}
              onPractice={practice}
              onStartOver={startOver}
              words={words}
            />
          ))}
      </CrossFade>
    </Entrance>
  )
}

// How many cards are known.
export function FlashcardsCount({ style }: FlashcardsCountProps) {
  const { progress, words, numberEffect } = useFlashcards()

  return (
    <MovingNumber effect={numberEffect} style={style}>
      {words.known(progress.known, progress.total)}
    </MovingNumber>
  )
}

// The full part is known. The pale part was seen and comes back.
export function FlashcardsKnownBar({
  trackStyle,
  knownStyle,
  comingBackStyle,
}: FlashcardsKnownBarProps) {
  const { progress } = useFlashcards()
  const { known, comingBack, total } = progress
  const amounts = [known, comingBack, total - known - comingBack]
  const shownAmounts = useGlide({
    start: amounts,
    target: amounts,
    mix: mixAmounts,
  })
  const [shownKnown = 0, shownComingBack = 0, shownRest = 0] = shownAmounts

  return (
    <View aria-hidden={true} style={trackStyle}>
      <View style={[knownStyle, { flexGrow: shownKnown }]} />
      <View style={[comingBackStyle, { flexGrow: shownComingBack }]} />
      <View style={{ flexGrow: shownRest }} />
    </View>
  )
}

// For a button that takes the last answer back.
export function useUndoButton() {
  const { words, canUndo, undo } = useFlashcards()

  return { label: words.undo, canPress: canUndo, press: undo }
}

function nameView(isFinished: boolean) {
  if (isFinished) {
    return 'finish'
  }

  return 'deck'
}
