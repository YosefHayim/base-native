import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import type { SomeWords } from '../design/language'
import { useMovedRowGuard } from '../hooks/use-moved-row-guard'
import { useOwnValue } from '../hooks/use-own-value'
import { useUndoSeconds } from '../hooks/use-undo-hold'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import { UndoTime } from './saved-cards-removed-row'
import type { CardRowElement, SavedCardsRowWords } from './saved-cards-row'
import {
  keepLastDigits,
  readCardExpiry,
  readNeighborCard,
  type SavedCard,
} from './saved-cards-rules'
import { useToday } from './use-today'

export interface SavedCardsWords extends SavedCardsRowWords {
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
    savedCards: SavedCardsWords
  }
}

export interface SavedCardsProps {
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
  words?: SomeWords<SavedCardsWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type Removal = 'waiting' | 'gone'

// Which card is chosen, which ones are being removed, and what a press does.
export function useSavedCards({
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
  words: passedWords,
}: SavedCardsProps) {
  const words = useWords('savedCards', englishWords, passedWords)
  const title = label ?? words.payWith
  const shownDay = useToday(today)
  const rows = useRef(new Map<string, CardRowElement>())

  const [chosenCardId, setChosenCardId] = useOwnValue(value, defaultValue)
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

  const shownCards = cards.filter(function isStillThere(card) {
    return removals[card.id] != 'gone'
  })
  const shownIds = shownCards.map(function readId(card) {
    return card.id
  })
  const { areRowsStill, pressParts } = useMovedRowGuard(shownIds.join(' '))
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
    setChosenCardId(null)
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
    setChosenCardId(cardId)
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
    setSpokenWords(words.removed(nameCard(card)))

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
      setSpokenWords(words.notRemoved)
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

  function readRemovedRow(card: SavedCard) {
    return {
      milliseconds: undoMilliseconds,
      undoLabel: words.undo,
      words: words.removed(nameCard(card)),
      onHoldChange: function hold(isHeld: boolean) {
        changeHold(card.id, isHeld)
      },
      onUndo: function undo() {
        if (areRowsStill()) {
          bringBack(card.id)
        }
      },
    }
  }

  function readRow(card: SavedCard) {
    return {
      card,
      expiry: readCardExpiry(card, shownDay),
      isChosen: card.id == chosenCardId && usableIds.includes(card.id),
      isEditing: isEditingNow,
      isTabStop: card.id == tabStopId,
      words,
      onChoose: function choose() {
        if (areRowsStill()) {
          choosePressedCard(card.id)
        }
      },
      onKeep: keepRow,
      onMove: moveChoice,
      onRemove: function remove() {
        if (areRowsStill()) {
          startRemoving(card)
        }
      },
      onRenewPress: onRenewPress && renewCard,
    }
  }

  return {
    words,
    title,
    shownCards,
    canEdit,
    editLabel: pickEditLabel(isEditingNow, words),
    toggleEditing,
    pressParts,
    failedCardId,
    addCard,
    spokenWords,
    isWaitingForUndo: function isWaitingForUndo(cardId: string) {
      return removals[cardId] == 'waiting'
    },
    readRow,
    readRemovedRow,
    waiting: {
      cardIds: waitingIds,
      heldIds,
      milliseconds: undoMilliseconds,
      onEnd: removeForGood,
    },
  }
}

interface SavedCardsUndoTimesProps {
  cardIds: readonly string[]
  heldIds: readonly string[]
  milliseconds: number
  onEnd: (cardId: string) => void
}

// The clocks run out of sight, so a row that changes does not restart them.
export function SavedCardsUndoTimes({
  cardIds,
  heldIds,
  milliseconds,
  onEnd,
}: SavedCardsUndoTimesProps) {
  return cardIds.map(function countUndoTime(cardId) {
    return (
      <UndoTime
        key={cardId}
        isHeld={heldIds.includes(cardId)}
        milliseconds={milliseconds}
        onEnd={function end() {
          onEnd(cardId)
        }}
      />
    )
  })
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

function pickEditLabel(isEditing: boolean, words: SavedCardsWords): string {
  if (isEditing) {
    return words.done
  }

  return words.edit
}

function nameCard({ brand, lastDigits }: SavedCard): string {
  return `${brand} ${keepLastDigits(lastDigits)}`
}
