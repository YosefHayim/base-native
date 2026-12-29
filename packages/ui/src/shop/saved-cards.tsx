import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useStillRows } from '../hooks/use-still-rows'
import { useUndoSeconds } from '../hooks/use-undo-hold'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { SavedCardsRemovedRow, UndoTime } from './saved-cards-removed-row'
import {
  type CardRowElement,
  SavedCardsAddRow,
  SavedCardsRow,
  type SavedCardsRowLabels,
} from './saved-cards-row'
import {
  keepLastDigits,
  readCardExpiry,
  readNeighborCard,
  type SavedCard,
} from './saved-cards-rules'

export type { SavedCard } from './saved-cards-rules'

export interface SavedCardsLabels extends SavedCardsRowLabels {
  // Over the cards, unless they have their own label.
  payWith: string
  add: string
  edit: string
  done: string
  undo: string
  notRemoved: string
  empty: string
  removed: (card: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    savedCards: SavedCardsLabels
  }
}

interface SavedCardsProps {
  cards: readonly SavedCard[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (cardId: string | null) => void
  onAddPress?: () => void
  // Runs when the time to undo is over, or when the screen is left before.
  onRemove?: (cardId: string) => Promise<void> | void
  onRenewPress?: (cardId: string) => void
  undoSeconds?: number
  // The device decides without it.
  today?: Date
  label?: string
  labels?: Partial<SavedCardsLabels>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type Removal = 'waiting' | 'gone'

export function SavedCards({
  cards,
  value,
  defaultValue = null,
  onValueChange,
  onAddPress,
  onRemove,
  onRenewPress,
  undoSeconds = 8,
  today,
  label,
  labels: ownLabels,
  style,
  entrance,
}: SavedCardsProps) {
  const looks = useLooks(describeLooks)
  const labels = useWords('savedCards', englishWords, ownLabels)
  const title = label ?? labels.payWith
  const shownDay = useToday(today)
  const rows = useRef(new Map<string, CardRowElement>())

  const [storedCardId, setStoredCardId] = useState(defaultValue)
  const [isEditing, setIsEditing] = useState(false)
  const [removals, setRemovals] = useState<Record<string, Removal>>({})
  // Removed cards with somebody on their row. Their time to undo stands still.
  const [heldIds, setHeldIds] = useState<readonly string[]>([])
  const undoMilliseconds = useUndoSeconds(undoSeconds) * 1000
  // The chosen card that was removed. Undo chooses it again.
  const [unchosenCardId, setUnchosenCardId] = useState<string | null>(null)
  // The chosen card that expired or is not among the cards any more.
  const [lostCardId, setLostCardId] = useState<string | null>(null)
  const [failedCardId, setFailedCardId] = useState<string | null>(null)
  const [spokenWords, setSpokenWords] = useState('')

  let chosenCardId = storedCardId

  if (value !== undefined) {
    chosenCardId = value
  }

  const shownCards = cards.filter(function isStillThere(card) {
    return removals[card.id] != 'gone'
  })
  const shownIds = shownCards.map(function readId(card) {
    return card.id
  })
  const { areRowsStill, pressParts } = useStillRows(shownIds.join(' '))
  const usableCards = shownCards.filter(function isUsable(card) {
    const isRemoved = removals[card.id] == 'waiting'

    return isRemoved == false && readCardExpiry(card, shownDay) != 'expired'
  })
  const usableIds = usableCards.map(function readId(card) {
    return card.id
  })
  let tabStopId = usableIds[0]

  if (chosenCardId != null && usableIds.includes(chosenCardId)) {
    tabStopId = chosenCardId
  }

  const isChoiceLost =
    chosenCardId != null && usableIds.includes(chosenCardId) == false

  if (isChoiceLost && lostCardId != chosenCardId) {
    setLostCardId(chosenCardId)
    setStoredCardId(null)
  }

  // The same card can be chosen and lost once more.
  if (usableIds.includes(chosenCardId ?? '') && lostCardId != null) {
    setLostCardId(null)
  }

  const waitingIds = Object.keys(removals).filter(function isWaiting(cardId) {
    return removals[cardId] == 'waiting'
  })

  const canEdit = onRemove != null && shownCards.length > 0
  const isEditingNow = canEdit && isEditing

  function chooseCard(cardId: string | null) {
    setStoredCardId(cardId)
    onValueChange?.(cardId)
  }

  function choosePressedCard(cardId: string) {
    setUnchosenCardId(null)

    if (cardId != chosenCardId) {
      chooseCard(cardId)
    }
  }

  function moveChoice(fromId: string, step: 1 | -1) {
    const nextId = readNeighborCard(usableIds, fromId, step)

    if (nextId != null) {
      choosePressedCard(nextId)
      rows.current.get(nextId)?.focus()
    }
  }

  function keepRow(cardId: string, row: CardRowElement | null) {
    if (row == null) {
      rows.current.delete(cardId)
      return
    }

    rows.current.set(cardId, row)
  }

  function changeRemoval(cardId: string, removal: Removal | null) {
    setRemovals(function writeRemoval(removalsBefore) {
      const { [cardId]: _before, ...otherRemovals } = removalsBefore

      if (removal == null) {
        return otherRemovals
      }

      return { ...otherRemovals, [cardId]: removal }
    })
  }

  // Money never moves to another card by itself: after this nothing is chosen.
  function startRemoving(card: SavedCard) {
    changeRemoval(card.id, 'waiting')
    setFailedCardId(null)
    setSpokenWords(labels.removed(nameCard(card)))

    if (card.id == chosenCardId) {
      setUnchosenCardId(card.id)
      chooseCard(null)
    }
  }

  function bringBack(cardId: string) {
    changeRemoval(cardId, null)
    setSpokenWords('')

    // The app may have chosen another card meanwhile, such as a new one.
    if (cardId == unchosenCardId && chosenCardId == null) {
      setUnchosenCardId(null)
      chooseCard(cardId)
    }
  }

  async function removeForGood(cardId: string) {
    changeRemoval(cardId, 'gone')

    try {
      await onRemove?.(cardId)
    } catch {
      changeRemoval(cardId, null)
      setFailedCardId(cardId)
      setSpokenWords(labels.notRemoved)
    }
  }

  const removeWhatWaits = useEffectEvent(function removeWhatWaits() {
    for (const cardId of waitingIds) {
      removeForGood(cardId)
    }
  })

  // Otherwise the app would go on and pay with a card that nobody sees chosen.
  const tellAppNothingIsChosen = useEffectEvent(
    function tellAppNothingIsChosen() {
      onValueChange?.(null)
    },
  )

  useEffect(
    function tellAppAboutLostChoice() {
      if (lostCardId != null) {
        tellAppNothingIsChosen()
      }
    },
    [lostCardId],
  )

  useEffect(function finishWhenLeaving() {
    return function leave() {
      removeWhatWaits()
    }
  }, [])

  function toggleEditing() {
    setIsEditing(isEditingNow == false)
  }

  function changeHold(cardId: string, isHeld: boolean) {
    setHeldIds(function writeHold(idsBefore) {
      const otherIds = idsBefore.filter(function isOther(heldId) {
        return heldId != cardId
      })

      if (isHeld) {
        return [...otherIds, cardId]
      }

      return otherIds
    })
  }

  function renewCard(cardId: string) {
    if (areRowsStill()) {
      onRenewPress?.(cardId)
    }
  }

  function addCard() {
    if (areRowsStill()) {
      onAddPress?.()
    }
  }

  function showRow(card: SavedCard) {
    if (removals[card.id] == 'waiting') {
      return (
        <SavedCardsRemovedRow
          milliseconds={undoMilliseconds}
          undoLabel={labels.undo}
          words={labels.removed(nameCard(card))}
          onHoldChange={function hold(isHeld) {
            changeHold(card.id, isHeld)
          }}
          onUndo={function undo() {
            if (areRowsStill()) {
              bringBack(card.id)
            }
          }}
        />
      )
    }

    return (
      <SavedCardsRow
        card={card}
        expiry={readCardExpiry(card, shownDay)}
        isChosen={card.id == chosenCardId && usableIds.includes(card.id)}
        isEditing={isEditingNow}
        isTabStop={card.id == tabStopId}
        labels={labels}
        onChoose={function choose() {
          if (areRowsStill()) {
            choosePressedCard(card.id)
          }
        }}
        onKeep={keepRow}
        onMove={moveChoice}
        onRemove={function remove() {
          if (areRowsStill()) {
            startRemoving(card)
          }
        }}
        onRenewPress={onRenewPress && renewCard}
      />
    )
  }

  return (
    <Entrance preset={entrance} style={[looks.whole, style]}>
      <View style={looks.heading}>
        <Text style={looks.title}>{title}</Text>

        {canEdit && (
          <Button
            entrance="none"
            label={pickEditLabel(isEditingNow, labels)}
            size="sm"
            style={looks.edit}
            variant="ghost"
            onPress={toggleEditing}
          />
        )}
      </View>

      <View {...pressParts} style={looks.list}>
        <View accessibilityLabel={title} role="radiogroup">
          {shownCards.map(function showCard(card, cardIndex) {
            const rowName = removals[card.id] ?? 'card'

            return (
              <View key={card.id} style={cardIndex > 0 && looks.ruled}>
                <CrossFade name={rowName}>{showRow(card)}</CrossFade>

                {card.id == failedCardId && (
                  <Text style={looks.failed}>{labels.notRemoved}</Text>
                )}
              </View>
            )
          })}
        </View>

        {shownCards.length == 0 && (
          <Text style={looks.empty}>{labels.empty}</Text>
        )}

        {onAddPress != null && (
          <SavedCardsAddRow label={labels.add} onPress={addCard} />
        )}
      </View>

      {waitingIds.map(function countUndoTime(cardId) {
        return (
          <UndoTime
            key={cardId}
            isHeld={heldIds.includes(cardId)}
            milliseconds={undoMilliseconds}
            onEnd={function end() {
              removeForGood(cardId)
            }}
          />
        )
      })}

      <Announcement words={spokenWords} />
    </Entrance>
  )
}

const englishWords = {
  payWith: 'Pay with',
  add: 'Add a card',
  edit: 'Edit',
  remove: 'Remove',
  renew: 'Update',
  notRemoved: 'This card could not be removed. Try again.',
  empty: 'No saved cards yet',
  removed(card: string) {
    return `${card} removed`
  },
  expires(expiry: string) {
    return `Expires ${expiry}`
  },
  expiresSoon(expiry: string) {
    return `Expires soon, ${expiry}`
  },
  expired(expiry: string) {
    return `Expired ${expiry}`
  },
  // Only heard, with a screen reader.
  endingIn(lastDigits: string) {
    return `ending in ${lastDigits}`
  },
}

function pickEditLabel(isEditing: boolean, labels: SavedCardsLabels): string {
  if (isEditing) {
    return labels.done
  }

  return labels.edit
}

function nameCard({ brand, lastDigits }: SavedCard): string {
  return `${brand} ${keepLastDigits(lastDigits)}`
}

// The server has no today, so the first picture never reads the clock.
function useToday(givenDay: Date | undefined): Date | null {
  const deviceDay = useSyncExternalStore(watchNothing, readToday, readNoDay)

  if (givenDay != null) {
    return givenDay
  }

  if (deviceDay == null) {
    return null
  }

  return new Date(deviceDay)
}

function watchNothing() {
  return function stopWatching() {}
}

function readToday(): number | null {
  return new Date().setHours(0, 0, 0, 0)
}

function readNoDay(): number | null {
  return null
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    whole: {
      alignSelf: 'stretch',
    },
    heading: {
      minHeight: 40,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    // Its word, not its plate, ends where the list ends.
    edit: {
      marginEnd: -design.buttonPaddingSmall,
    },
    list: {
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    ruled: {
      borderTopWidth: 1,
      borderColor: design.border,
    },
    empty: {
      paddingHorizontal: 12,
      paddingVertical: 18,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    failed: {
      paddingHorizontal: 12,
      paddingBottom: 12,
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return looks
}

prepareLooks(describeLooks)
