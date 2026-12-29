import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks, useVibration } from '../design/design-provider'
import type { Direction } from '../design/direction'
import type { SharedWords } from '../design/language'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import { isFlippedByPhone, SortDeckCard } from './sort-deck-card'
import {
  findLastUndoable,
  listWaitingItems,
  type SortDeckDecision,
  type SortDeckSide,
  type SortDeckSides,
} from './sort-deck-rules'

export type { SortDeckDecision, SortDeckSide, SortDeckSides }

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    sortDeck: SortDeckWords
  }
}

interface SortDeckWords extends Pick<SharedWords, 'undo'> {
  cardsLeft: (count: number) => string
  cardsToSort: string
}

const englishWords = {
  cardsLeft(count: number) {
    return `${count} left`
  },
  // Only heard, with a screen reader.
  cardsToSort: 'Cards to sort',
}

export interface SortDeckItem {
  id: string
  // Everything the card shows, in words, for a screen reader.
  label: string
  content: ReactNode
}

interface SortDeckProps {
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
  undoLabel?: string
  countLabel?: (count: number) => string
  numberEffect?: NumberEffect
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function SortDeck({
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
  undoLabel,
  countLabel,
  numberEffect,
  disabled = false,
  style,
}: SortDeckProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const words = useWords('sortDeck', englishWords, {
    cardsToSort: label,
    undo: undoLabel,
    cardsLeft: countLabel,
  })

  const [storedDecisions, setStoredDecisions] = useState(defaultValue)
  const [flights, setFlights] = useState<SortDeckDecision[]>([])
  const [returning, setReturning] = useState<SortDeckDecision>()
  const [width, setWidth] = useState(0)

  const decisions = value ?? storedDecisions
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

  function changeDecisions(nextDecisions: SortDeckDecision[]) {
    setStoredDecisions(nextDecisions)
    onValueChange?.(nextDecisions)
  }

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

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const leaving = flights.filter(function isStillDecided(flight) {
    return decisions.some(function isSame(decision) {
      return decision.id == flight.id
    })
  })

  const shownItems = items.filter(function isDrawn(card) {
    const isNearTop = waitingItems.slice(0, DRAWN_CARDS).includes(card)
    const isLeaving = leaving.some(function hasSameId(flight) {
      return flight.id == card.id
    })

    return isNearTop || isLeaving
  })

  let stageLabel = `${words.cardsToSort}, ${count}`

  if (topItem != null) {
    stageLabel = `${words.cardsToSort}. ${topItem.label}`
  }

  const stageSize = { height: cardHeight }

  // A finished deck offers no throws, only Undo.
  let shownSides = SIDE_ORDER

  if (topItem == null) {
    shownSides = []
  }

  return (
    <View onKeyDown={handleKeyDown} style={[looks.outside, style]}>
      <View
        accessibilityActions={listActions(sides, words.undo)}
        accessibilityLabel={stageLabel}
        accessible={true}
        aria-live="polite"
        onAccessibilityAction={function runAction(event) {
          const { actionName } = event.nativeEvent

          if (actionName == 'undo') {
            undo()
            return
          }

          const side = SIDE_ORDER.find(function isNamed(candidate) {
            return candidate == actionName
          })

          if (side != null) {
            decide(side)
          }
        }}
        onLayout={rememberWidth}
        role="group"
        style={[looks.stage, stageSize]}
        tabIndex={0}
      >
        {topItem == null && <View style={looks.empty}>{empty}</View>}

        {width > 0 &&
          shownItems.map(function drawCard(card) {
            const flight = leaving.find(function hasSameId(candidate) {
              return candidate.id == card.id
            })

            let arrivingSide: SortDeckSide | undefined

            if (returning?.id == card.id) {
              arrivingSide = returning.side
            }

            return (
              <SortDeckCard
                arrivingSide={arrivingSide}
                content={card.content}
                depth={Math.max(waitingItems.indexOf(card), 0)}
                disabled={disabled}
                height={cardHeight}
                key={card.id}
                leavingSide={flight?.side}
                onGone={function land() {
                  endFlight(card.id)
                }}
                onThrow={function throwCard(side) {
                  // A card buried under a new one mid-drag decides nothing.
                  if (card.id == topItem?.id) {
                    decide(side)
                  }
                }}
                seenAs={`${card.id} ${card.label} ${Object.values(sides).join()}`}
                sides={sides}
                width={width}
              />
            )
          })}
      </View>

      <View style={looks.status}>
        <MovingNumber effect={numberEffect} style={looks.count}>
          {count}
        </MovingNumber>

        <Pressable
          accessibilityRole="button"
          aria-disabled={canUndo == false}
          disabled={canUndo == false}
          onPress={undo}
          style={[looks.undo, canUndo == false && looks.faded]}
        >
          <Text style={looks.undoText}>{`↺ ${words.undo}`}</Text>
        </Pressable>
      </View>

      {/* A throw to the right stays on the right in every language. */}
      <View
        dir={BUTTONS_DIRECTION}
        style={[looks.buttons, isFlippedByPhone() && looks.unflipped]}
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
                  looks.button,
                  isMain && looks.mainButton,
                  pressed && looks.pressed,
                  canDecide == false && looks.faded,
                ]
              }}
            >
              <Text
                numberOfLines={1}
                style={[looks.buttonText, isMain && looks.mainText]}
              >
                {writeButtonText(side, word)}
              </Text>
            </Pressable>
          )
        })}
      </View>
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

const BUTTONS_DIRECTION: Direction = 'ltr'
const SIDE_ORDER: SortDeckSide[] = ['left', 'up', 'right']
const DRAWN_CARDS = 3
// Room under the top card for the edges of the two below it.
const EDGES_HEIGHT = 18

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
      gap: 10,
    },
    stage: {
      marginBottom: EDGES_HEIGHT,
      borderRadius: design.radiusExtraLarge,
    },
    empty: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.secondary,
    },
    status: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    count: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    undo: {
      minHeight: design.controlHeightSmall,
      justifyContent: 'center',
      paddingHorizontal: 8,
    },
    undoText: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
    },
    buttons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
    },
    unflipped: {
      flexDirection: 'row-reverse',
    },
    button: {
      // Each button is as wide as its word needs, then they share the rest.
      flexGrow: 1,
      height: design.controlHeightLarge,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.background,
    },
    mainButton: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    pressed: {
      opacity: 0.8,
    },
    faded: {
      opacity: design.disabledOpacity,
    },
    buttonText: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    mainText: {
      color: design.primaryForeground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
