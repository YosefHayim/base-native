import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native'
import { Button } from '../../buttons/button/button'
import { isScreenReaderClick } from '../../buttons/confirm-slider/confirm-slider'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Announcement } from '../../device/announcement'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import {
  DEEPEST,
  EDGES_HEIGHT,
  type Flashcard,
  FlashcardsCard,
  type FlashcardThrow,
} from './card'
import {
  countMisses,
  type FlashcardAnswer,
  joinSentences,
  listCardsLeft,
  readKnewFromSide,
} from './rules'
import type { FlashcardsWords } from './words'

interface FlashcardsDeckProps {
  cards: readonly Flashcard[]
  answers: readonly FlashcardAnswer[]
  // The answer that was just taken back. Its card returns from that side.
  returning: FlashcardAnswer | undefined
  words: FlashcardsWords
  cardHeight: number
  disabled: boolean
  onAnswer: (id: string, knew: boolean) => void
  onTurn: () => void
  onUndo: () => void
}

// A missed card comes back as a new one, so it can still be on its way out while
// it is already waiting again.
interface CardOnTable {
  key: string
  card: Flashcard
}

interface Flight {
  key: string
  id: string
  thrown: FlashcardThrow
  isTurned: boolean
}

export function FlashcardsDeck({
  cards,
  answers,
  returning,
  words,
  cardHeight,
  disabled,
  onAnswer,
  onTurn,
  onUndo,
}: FlashcardsDeckProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  // Only a movement needs the real width, so the cards don't wait for it.
  const [width, setWidth] = useState(USUAL_WIDTH)
  const [turnedKey, setTurnedKey] = useState<string | null>(null)
  const [flights, setFlights] = useState<readonly Flight[]>([])
  const [news, setNews] = useState('')

  const cardIds = cards.map(function readId(card) {
    return card.id
  })
  const waiting = listCardsLeft(cardIds, answers).slice(0, DEEPEST + 1)
  const shownCards = findCards(waiting)
  const topCard = shownCards[0]
  const isTurned = topCard != null && topCard.key == turnedKey
  const canAct = topCard != null && disabled == false

  // The next card always starts with its question.
  if (turnedKey != null && isTurned == false) {
    setTurnedKey(null)
  }

  const leavingCards = flights.flatMap(function findLeavingCard(flight) {
    const card = cards.find(function hasSameId(candidate) {
      return candidate.id == flight.id
    })

    const isWaitingAgain = shownCards.some(function isSameCard(shown) {
      return shown.key == flight.key
    })

    if (card == null || isWaitingAgain) {
      return []
    }

    return [{ key: flight.key, card }]
  })

  // A busy phone can hand over two throws before the first one is drawn. The
  // second would answer the same card again, so it waits for the new picture.
  const hasActed = useRef(false)

  useEffect(function acceptTheNextAction() {
    hasActed.current = false
  })

  function findCards(ids: readonly string[]): CardOnTable[] {
    return ids.flatMap(function findCard(id) {
      const card = cards.find(function hasSameId(candidate) {
        return candidate.id == id
      })

      if (card == null) {
        return []
      }

      return [{ key: `${id} ${countMisses(id, answers)}`, card }]
    })
  }

  function turn() {
    if (canAct == false) {
      return
    }

    onTurn()

    if (isTurned) {
      setTurnedKey(null)
      setNews(topCard.card.front)
      return
    }

    setTurnedKey(topCard.key)
    setNews(sayAnswer(topCard.card))
  }

  function answer(knew: boolean) {
    if (canAct == false || hasActed.current) {
      return
    }

    hasActed.current = true

    const { key, card } = topCard
    const flight = { key, id: card.id, thrown: nameThrow(knew), isTurned }

    setFlights([...flights, flight])
    setNews(shownCards[1]?.card.front ?? '')
    onAnswer(card.id, knew)
  }

  function undo() {
    if (disabled == false) {
      onUndo()
    }
  }

  function endFlight(key: string) {
    setFlights(function dropLanded(current) {
      return current.filter(function isStillFlying(flight) {
        return flight.key != key
      })
    })
  }

  function throwToSide(side: 'left' | 'right') {
    answer(readKnewFromSide(side, isRightToLeft))
  }

  function turnWithKey(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key != 'Enter' && key != ' ') {
      return
    }

    // The space bar would also scroll the page.
    event.preventDefault()

    if (repeat != true) {
      turn()
    }
  }

  // These also work while a button below the card has the focus.
  function answerWithKey(event: KeyDownEvent) {
    const { key, repeat, altKey, ctrlKey, metaKey } = event.nativeEvent

    // With one of these held down it is a shortcut, such as going back.
    if (altKey || ctrlKey || metaKey || repeat == true) {
      return
    }

    switch (key) {
      case 'ArrowLeft':
        event.preventDefault()
        throwToSide('left')
        break

      case 'ArrowRight':
        event.preventDefault()
        throwToSide('right')
        break

      case 'Backspace':
        event.preventDefault()
        undo()
        break
    }
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'activate':
        turn()
        break

      case 'again':
        answer(false)
        break

      case 'knew':
        answer(true)
        break

      case 'undo':
        undo()
        break
    }
  }

  function handleWebClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      turn()
    }
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function readFlight(key: string) {
    return flights.find(function hasSameKey(flight) {
      return flight.key == key
    })
  }

  function describeMisses(id: string) {
    const misses = countMisses(id, answers)

    if (misses == 0) {
      return null
    }

    return words.missed(misses)
  }

  function drawCard({ key, card }: CardOnTable) {
    const flight = readFlight(key)
    const depth = Math.max(
      shownCards.findIndex(function hasSameKey(shown) {
        return shown.key == key
      }),
      0,
    )

    const isLeaving = leavingCards.some(function hasSameKey(leavingCard) {
      return leavingCard.key == key
    })

    return (
      <FlashcardsCard
        againWord={words.again}
        arriving={pickArriving(card.id, returning)}
        card={card}
        depth={depth}
        disabled={disabled}
        height={cardHeight}
        isTurned={key == turnedKey || (isLeaving && flight?.isTurned == true)}
        key={key}
        knewWord={words.knewIt}
        leaving={pickLeaving(isLeaving, flight)}
        missedWords={describeMisses(card.id)}
        onGone={function land() {
          endFlight(key)
        }}
        onPress={turn}
        onThrow={throwToSide}
        width={width}
      />
    )
  }

  const webClicks = { onClick: handleWebClick }
  let turnWord = words.showAnswer
  let mainWord = words.showAnswer
  let spokenSide = topCard?.card.front ?? ''

  if (isTurned) {
    turnWord = words.showQuestion
    mainWord = words.knewIt
    spokenSide = sayAnswer(topCard.card)
  }

  function pressMain() {
    if (isTurned) {
      answer(true)
      return
    }

    turn()
  }

  return (
    <View onKeyDown={answerWithKey} style={styles.outside}>
      <View
        accessibilityActions={[
          { name: 'activate', label: turnWord },
          { name: 'again', label: words.again },
          { name: 'knew', label: words.knewIt },
          { name: 'undo', label: words.undo },
        ]}
        accessibilityLabel={joinSentences([words.deck, spokenSide, turnWord])}
        accessibilityRole="button"
        accessible={true}
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={turnWithKey}
        onLayout={rememberWidth}
        style={[styles.stage, { height: cardHeight + EDGES_HEIGHT }]}
        tabIndex={0}
        {...(Platform.OS == 'web' && webClicks)}
      >
        <View aria-hidden={true} style={styles.table}>
          {[...leavingCards, ...shownCards].map(drawCard)}
        </View>
      </View>

      {/* The main button stays the same one, so the keyboard keeps its place. */}
      <View style={styles.buttons}>
        {isTurned && (
          <Button
            disabled={disabled}
            entrance="none"
            key="again"
            label={words.again}
            onPress={function miss() {
              answer(false)
            }}
            size="lg"
            style={styles.button}
            variant="outline"
          />
        )}

        <Button
          disabled={disabled}
          entrance="none"
          key="main"
          label={mainWord}
          onPress={pressMain}
          size="lg"
          style={styles.button}
        />
      </View>

      <Announcement words={news} />
    </View>
  )
}

const USUAL_WIDTH = 320

function sayAnswer({ back, note }: Flashcard) {
  if (note == null) {
    return back
  }

  return joinSentences([back, note])
}

function nameThrow(knew: boolean): FlashcardThrow {
  if (knew) {
    return 'knew'
  }

  return 'again'
}

function pickArriving(id: string, returning: FlashcardAnswer | undefined) {
  if (returning?.id == id) {
    return nameThrow(returning.knew)
  }

  return undefined
}

function pickLeaving(isLeaving: boolean, flight: Flight | undefined) {
  if (isLeaving) {
    return flight?.thrown
  }

  return undefined
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      gap: 12,
    },
    stage: {
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    table: {
      flex: 1,
    },
    buttons: {
      flexDirection: 'row',
      gap: design.actionGap,
    },
    button: {
      flex: 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
