import { type ReactNode, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useLooks, useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { mixAmounts, useGlide } from '../hooks/use-glide'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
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

export type { Flashcard } from './flashcards-card'
export type { FlashcardAnswer, FlashcardProgress } from './flashcards-rules'
export { listCardsLeft, readProgress } from './flashcards-rules'

interface FlashcardsProps {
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

export function Flashcards({
  cards,
  value,
  defaultValue = NO_ANSWERS,
  onValueChange,
  onAnswer,
  onFinish,
  finish,
  cardHeight = 280,
  words: ownWords,
  numberEffect,
  disabled = false,
  style,
  entrance,
}: FlashcardsProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const words = useWords('flashcards', englishFlashcardsWords, ownWords)
  const [storedAnswers, setStoredAnswers] = useState(defaultValue)
  const [returning, setReturning] = useState<FlashcardAnswer>()
  // Only the hard cards, after somebody chose to practice them again.
  const [practicedIds, setPracticedIds] = useState<readonly string[] | null>(
    null,
  )

  const answers = value ?? storedAnswers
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

  function changeAnswers(nextAnswers: readonly FlashcardAnswer[]) {
    setStoredAnswers(nextAnswers)
    onValueChange?.(nextAnswers)
  }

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

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <View style={looks.heading}>
        <View style={looks.progress}>
          <MovingNumber effect={numberEffect} style={looks.count}>
            {words.known(progress.known, progress.total)}
          </MovingNumber>
          <KnownBar progress={progress} />
        </View>

        <Button
          disabled={canUndo == false}
          entrance="none"
          icon={<Icon height={20} name="undo" width={20} />}
          label={words.undo}
          onPress={undo}
          size="icon"
          variant="ghost"
        />
      </View>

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

interface KnownBarProps {
  progress: FlashcardProgress
}

// The full part is known. The pale part was seen and comes back.
function KnownBar({ progress }: KnownBarProps) {
  const looks = useLooks(describeLooks)
  const { known, comingBack, total } = progress
  const amounts = [known, comingBack, total - known - comingBack]
  const shownAmounts = useGlide({
    start: amounts,
    target: amounts,
    mix: mixAmounts,
  })
  const [shownKnown = 0, shownComingBack = 0, shownRest = 0] = shownAmounts

  return (
    <View aria-hidden={true} style={looks.track}>
      <View style={[looks.known, { flexGrow: shownKnown }]} />
      <View style={[looks.comingBack, { flexGrow: shownComingBack }]} />
      <View style={{ flexGrow: shownRest }} />
    </View>
  )
}

function nameView(isFinished: boolean) {
  if (isFinished) {
    return 'finish'
  }

  return 'deck'
}

const NO_ANSWERS: readonly FlashcardAnswer[] = []

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
      gap: 12,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    progress: {
      flex: 1,
      gap: 8,
    },
    count: {
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    track: {
      height: 6,
      flexDirection: 'row',
      overflow: 'hidden',
      borderRadius: 3,
      backgroundColor: design.secondary,
    },
    known: {
      backgroundColor: design.primary,
    },
    comingBack: {
      backgroundColor: design.primary,
      opacity: 0.32,
    },
  })

  return looks
}

prepareLooks(describeLooks)
