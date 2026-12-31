// How a sort deck works. How it looks is in sort-deck.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  type KeyDownEvent,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useVibration } from '../../design/design-provider'
import type { Direction } from '../../design/direction'
import type { SomeWords } from '../../design/language'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import {
  MovingNumber,
  type NumberEffect,
} from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import { isFlippedByPhone, SortDeckCard } from './card'
import {
  findLastUndoable,
  listWaitingItems,
  type SortDeckDecision,
  type SortDeckSide,
  type SortDeckSides,
} from './rules'
import { englishWords, type SortDeckWords } from './words'

export interface SortDeckItem {
  id: string
  // Everything the card shows, in words, for a screen reader.
  label: string
  content: ReactNode
}

export interface SortDeckProps {
  items: SortDeckItem[]
  sides: SortDeckSides
  value?: SortDeckDecision[]
  defaultValue?: SortDeckDecision[]
  onValueChange?: (decisions: SortDeckDecision[]) => void
  onDecide?: (id: string, side: SortDeckSide) => void
  onUndo?: (id: string, side: SortDeckSide) => void
  empty?: ReactNode
  cardHeight?: number
  label?: string
  words?: SomeWords<SortDeckWords>
  numberEffect?: NumberEffect
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface SortDeckRootProps extends SortDeckProps {
  outsideStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface SortDeckStageProps {
  style: StyleProp<ViewStyle>
  emptyStyle: StyleProp<ViewStyle>
}

interface SortDeckCountProps {
  style: StyleProp<TextStyle>
}

interface SortDeckUndoProps {
  style: StyleProp<ViewStyle>
  unusableStyle: StyleProp<ViewStyle>
  textStyle: StyleProp<TextStyle>
}

interface SortDeckButtonsProps {
  style: StyleProp<ViewStyle>
  unflippedStyle: StyleProp<ViewStyle>
  buttonStyle: StyleProp<ViewStyle>
  // For the button of the right side.
  mainButtonStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  unusableStyle: StyleProp<ViewStyle>
  textStyle: StyleProp<TextStyle>
  mainTextStyle: StyleProp<TextStyle>
}

interface SharedDeckState {
  items: SortDeckItem[]
  sides: SortDeckSides
  decisions: SortDeckDecision[]
  waitingItems: SortDeckItem[]
  flights: SortDeckDecision[]
  returning: SortDeckDecision | undefined
  words: SortDeckWords
  count: string
  numberEffect: NumberEffect | undefined
  empty: ReactNode
  cardHeight: number
  disabled: boolean
  canUndo: boolean
  canDecide: boolean
  decide: (side: SortDeckSide) => void
  undo: () => void
  endFlight: (id: string) => void
}

const SharedSortDeck = createContext<SharedDeckState | null>(null)

function useSortDeck() {
  const deck = useContext(SharedSortDeck)

  if (deck == null) {
    throw new Error('A part of a sort deck has to lie inside SortDeckRoot.')
  }

  return deck
}

const BUTTONS_DIRECTION: Direction = 'ltr'
const SIDE_ORDER: SortDeckSide[] = ['left', 'up', 'right']
const DRAWN_CARDS = 3

export function SortDeckRoot({
  items,
  sides,
  value,
  defaultValue = [],
  onValueChange,
  onDecide,
  onUndo,
  empty,
  cardHeight = 220,
  label,
  words: passedWords,
  numberEffect,
  disabled = false,
  style,
  outsideStyle,
  children,
}: SortDeckRootProps) {
  const vibrate = useVibration()
  const words = useWords('sortDeck', englishWords, {
    ...passedWords,
    cardsToSort: label ?? passedWords?.cardsToSort,
  })

  const [decisions, changeDecisions] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [flights, setFlights] = useState<SortDeckDecision[]>([])
  const [returning, setReturning] = useState<SortDeckDecision>()

  const waitingItems = listWaitingItems(items, decisions)
  const topItem = waitingItems[0]
  const lastDecision = findLastUndoable(items, decisions)
  const canUndo = lastDecision != null && disabled == false
  const canDecide = topItem != null && disabled == false
  const count = words.cardsLeft(waitingItems.length)

  // A busy phone can hand over two throws before the first one is drawn. The
  // second would decide the same card again, so it waits for the new picture.
  const hasActed = useRef(false)

  useEffect(function acceptTheNextAction() {
    hasActed.current = false
  })

  function decide(side: SortDeckSide) {
    if (canDecide == false || hasActed.current || sides[side] == null) {
      return
    }

    hasActed.current = true
    vibrate('tick')

    const decision = { id: topItem.id, side }

    setReturning(undefined)
    setFlights([
      ...flights.filter(function isAnother(flight) {
        return flight.id != decision.id
      }),
      decision,
    ])
    changeDecisions([...decisions, decision])
    onDecide?.(topItem.id, side)
  }

  function undo() {
    if (canUndo == false || hasActed.current) {
      return
    }

    hasActed.current = true

    const keptDecisions = decisions.filter(function isAnother(decision) {
      return decision.id != lastDecision.id
    })

    setReturning(lastDecision)
    changeDecisions(keptDecisions)
    onUndo?.(lastDecision.id, lastDecision.side)
  }

  function endFlight(id: string) {
    setFlights(function dropLanded(current) {
      return current.filter(function isAnother(flight) {
        return flight.id != id
      })
    })
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat, altKey, ctrlKey, metaKey } = event.nativeEvent
    const isUndoKey = key == 'Backspace'
    const side = readKeySide(key, sides)

    // With one of these held down it is a shortcut, such as going back.
    if (altKey || ctrlKey || metaKey) {
      return
    }

    if (isUndoKey == false && side == null) {
      return
    }

    // The arrows would also scroll the page.
    event.preventDefault()

    if (repeat == true) {
      return
    }

    if (side == null) {
      undo()
      return
    }

    decide(side)
  }

  const deck = {
    items,
    sides,
    decisions,
    waitingItems,
    flights,
    returning,
    words,
    count,
    numberEffect,
    empty,
    cardHeight,
    disabled,
    canUndo,
    canDecide,
    decide,
    undo,
    endFlight,
  }

  return (
    <View onKeyDown={handleKeyDown} style={[outsideStyle, style]}>
      <SharedSortDeck value={deck}>{children}</SharedSortDeck>
    </View>
  )
}

// Where the cards lie.
export function SortDeckStage({ style, emptyStyle }: SortDeckStageProps) {
  const deck = useSortDeck()
  const { sides, waitingItems, words, cardHeight } = deck
  const [width, setWidth] = useState(0)
  const topItem = waitingItems[0]

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const leaving = deck.flights.filter(function isStillDecided(flight) {
    return deck.decisions.some(function isSame(decision) {
      return decision.id == flight.id
    })
  })

  const shownItems = deck.items.filter(function isDrawn(card) {
    const isNearTop = waitingItems.slice(0, DRAWN_CARDS).includes(card)
    const isLeaving = leaving.some(function hasSameId(flight) {
      return flight.id == card.id
    })

    return isNearTop || isLeaving
  })

  let stageLabel = `${words.cardsToSort}, ${deck.count}`

  if (topItem != null) {
    stageLabel = `${words.cardsToSort}. ${topItem.label}`
  }

  return (
    <View
      accessibilityActions={listActions(sides, words.undo)}
      accessibilityLabel={stageLabel}
      accessible={true}
      aria-live="polite"
      onAccessibilityAction={function runAction(event) {
        const { actionName } = event.nativeEvent

        if (actionName == 'undo') {
          deck.undo()
          return
        }

        const side = SIDE_ORDER.find(function isNamed(candidate) {
          return candidate == actionName
        })

        if (side != null) {
          deck.decide(side)
        }
      }}
      onLayout={rememberWidth}
      role="group"
      style={[style, { height: cardHeight }]}
      tabIndex={0}
    >
      {topItem == null && <View style={emptyStyle}>{deck.empty}</View>}

      {width > 0 &&
        shownItems.map(function drawCard(card) {
          const flight = leaving.find(function hasSameId(candidate) {
            return candidate.id == card.id
          })

          let arrivingSide: SortDeckSide | undefined

          if (deck.returning?.id == card.id) {
            arrivingSide = deck.returning.side
          }

          return (
            <SortDeckCard
              arrivingSide={arrivingSide}
              content={card.content}
              depth={Math.max(waitingItems.indexOf(card), 0)}
              disabled={deck.disabled}
              height={cardHeight}
              key={card.id}
              leavingSide={flight?.side}
              onGone={function land() {
                deck.endFlight(card.id)
              }}
              onThrow={function throwCard(side) {
                // A card buried under a new one mid-drag decides nothing.
                if (card.id == topItem?.id) {
                  deck.decide(side)
                }
              }}
              seenAs={`${card.id} ${card.label} ${Object.values(sides).join()}`}
              sides={sides}
              width={width}
            />
          )
        })}
    </View>
  )
}

// How many cards are left.
export function SortDeckCount({ style }: SortDeckCountProps) {
  const { count, numberEffect } = useSortDeck()

  return (
    <MovingNumber effect={numberEffect} style={style}>
      {count}
    </MovingNumber>
  )
}

export function SortDeckUndo({
  style,
  unusableStyle,
  textStyle,
}: SortDeckUndoProps) {
  const { canUndo, undo, words } = useSortDeck()

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={canUndo == false}
      disabled={canUndo == false}
      onPress={undo}
      style={[style, canUndo == false && unusableStyle]}
    >
      <Text style={textStyle}>{`↺ ${words.undo}`}</Text>
    </Pressable>
  )
}

export function SortDeckButtons({
  style,
  unflippedStyle,
  buttonStyle,
  mainButtonStyle,
  pressedStyle,
  unusableStyle,
  textStyle,
  mainTextStyle,
}: SortDeckButtonsProps) {
  const { sides, waitingItems, canDecide, decide } = useSortDeck()

  // A finished deck offers no throws, only Undo.
  let shownSides = SIDE_ORDER

  if (waitingItems.length == 0) {
    shownSides = []
  }

  // A throw to the right stays on the right in every language.
  return (
    <View
      dir={BUTTONS_DIRECTION}
      style={[style, isFlippedByPhone() && unflippedStyle]}
    >
      {shownSides.map(function drawButton(side) {
        const word = sides[side]

        if (word == null) {
          return null
        }

        const isMain = side == 'right'

        return (
          <Pressable
            accessibilityLabel={word}
            accessibilityRole="button"
            aria-disabled={canDecide == false}
            disabled={canDecide == false}
            key={side}
            onPress={function throwCard() {
              decide(side)
            }}
            style={function pickStyle({ pressed }) {
              return [
                buttonStyle,
                isMain && mainButtonStyle,
                pressed && pressedStyle,
                canDecide == false && unusableStyle,
              ]
            }}
          >
            <Text
              numberOfLines={1}
              style={[textStyle, isMain && mainTextStyle]}
            >
              {writeButtonText(side, word)}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function writeButtonText(side: SortDeckSide, word: string) {
  switch (side) {
    case 'left':
      return `← ${word}`

    case 'up':
      return `↑ ${word}`

    case 'right':
      return `${word} →`
  }
}

function readKeySide(
  key: string,
  sides: SortDeckSides,
): SortDeckSide | undefined {
  switch (key) {
    case 'ArrowLeft':
      return 'left'

    case 'ArrowUp':
      if (sides.up == null) {
        return undefined
      }

      return 'up'

    case 'ArrowRight':
      return 'right'

    default:
      return undefined
  }
}

function listActions(sides: SortDeckSides, undoLabel: string) {
  const offeredSides = SIDE_ORDER.filter(function hasWord(side) {
    return sides[side] != null
  })

  const sideActions = offeredSides.map(function toAction(side) {
    return { name: side, label: sides[side] }
  })

  return [...sideActions, { name: 'undo', label: undoLabel }]
}
