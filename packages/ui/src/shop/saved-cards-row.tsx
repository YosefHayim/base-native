import type { ComponentRef } from 'react'
import {
  type NativeSyntheticEvent,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useLooks, useVibration } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { Text } from '../design/text'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Icon } from '../icons/icon'
import {
  PICTURE_HEIGHT,
  PICTURE_WIDTH,
  SavedCardPicture,
} from './saved-cards-picture'
import {
  type CardExpiry,
  keepLastDigits,
  type SavedCard,
  writeExpiry,
} from './saved-cards-rules'

export type CardRowElement = ComponentRef<typeof Pressable>

export interface SavedCardsRowLabels {
  remove: string
  renew: string
  endingIn: (lastDigits: string) => string
  expires: (expiry: string) => string
  expiresSoon: (expiry: string) => string
  expired: (expiry: string) => string
}

interface SavedCardsRowProps {
  card: SavedCard
  labels: SavedCardsRowLabels
  expiry: CardExpiry
  isChosen: boolean
  isEditing: boolean
  isTabStop: boolean
  onChoose: (cardId: string) => void
  onMove: (fromId: string, step: 1 | -1) => void
  onKeep: (cardId: string, row: CardRowElement | null) => void
  onRemove: () => void
  onRenewPress: ((cardId: string) => void) | undefined
}

interface SavedCardsAddRowProps {
  label: string
  onPress: () => void
}

export function SavedCardsRow({
  card,
  labels,
  expiry,
  isChosen,
  isEditing,
  isTabStop,
  onChoose,
  onMove,
  onKeep,
  onRemove,
  onRenewPress,
}: SavedCardsRowProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const lastDigits = keepLastDigits(card.lastDigits)
  const isExpired = expiry == 'expired'
  const canRenew = isEditing == false && isExpired && onRenewPress != null
  const hasAction = isEditing || canRenew
  const expiryWords = describeExpiry(card, expiry, labels)
  const cardName = `${card.brand}, ${labels.endingIn(lastDigits)}`

  function choose() {
    if (isChosen == false) {
      vibrate('tick')
    }

    onChoose(card.id)
  }

  function renew() {
    onRenewPress?.(card.id)
  }

  function keep(row: CardRowElement | null) {
    onKeep(card.id, row)
  }

  function handleKeyDown(event: NativeSyntheticEvent<{ key: string }>) {
    const { key } = event.nativeEvent
    let nextKey = 'ArrowRight'
    let previousKey = 'ArrowLeft'

    if (isRightToLeft) {
      nextKey = 'ArrowLeft'
      previousKey = 'ArrowRight'
    }

    if (key == 'ArrowDown' || key == nextKey) {
      event.preventDefault()
      onMove(card.id, 1)
    }

    if (key == 'ArrowUp' || key == previousKey) {
      event.preventDefault()
      onMove(card.id, -1)
    }
  }

  function pickChoiceLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.row,
      looks.choice,
      hasAction && looks.choiceBeforeAction,
      pressed && looks.pressed,
    ]
  }

  function pickRemoveLook({ pressed }: PressableStateCallbackType) {
    return [looks.remove, pressed && looks.pressed]
  }

  let tabIndex: 0 | -1 = -1

  if (isTabStop) {
    tabIndex = 0
  }

  return (
    <View style={[looks.rowAndAction, canRenew && looks.wrapped]}>
      <Pressable
        accessibilityLabel={`${cardName}, ${expiryWords}`}
        accessibilityRole="radio"
        accessibilityState={{ checked: isChosen, disabled: isExpired }}
        aria-checked={isChosen}
        disabled={isExpired}
        ref={keep}
        style={pickChoiceLook}
        tabIndex={tabIndex}
        onKeyDown={handleKeyDown}
        onPress={choose}
      >
        <SavedCardPicture
          color={card.color}
          isChosen={isChosen}
          isFaded={isExpired}
        />

        <View style={looks.words}>
          <View style={looks.nameLine}>
            <Text numberOfLines={2} style={looks.brand}>
              {card.brand}
            </Text>
            <Text style={looks.digits}>{`•••• ${lastDigits}`}</Text>
          </View>

          <Text style={[looks.expiry, isExpired && looks.expired]}>
            {expiryWords}
          </Text>
        </View>

        {isEditing == false && isExpired == false && (
          <View style={[looks.ring, isChosen && looks.ringChosen]}>
            {isChosen && <View style={looks.dot} />}
          </View>
        )}
      </Pressable>

      {isEditing && (
        <Pressable
          accessibilityLabel={`${labels.remove}: ${cardName}`}
          accessibilityRole="button"
          style={pickRemoveLook}
          onPress={onRemove}
        >
          <Icon color="destructive" height={18} name="delete" width={18} />
        </Pressable>
      )}

      {canRenew && (
        <Button
          entrance="none"
          label={labels.renew}
          size="sm"
          style={looks.action}
          variant="outline"
          onPress={renew}
        />
      )}
    </View>
  )
}

export function SavedCardsAddRow({ label, onPress }: SavedCardsAddRowProps) {
  const looks = useLooks(describeLooks)

  function pickAddLook({ pressed }: PressableStateCallbackType) {
    return [looks.row, looks.add, pressed && looks.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickAddLook}
      onPress={onPress}
    >
      <View style={looks.newCard}>
        <Icon color="mutedForeground" height={16} name="plus" width={16} />
      </View>
      <Text style={looks.addWords}>{label}</Text>
    </Pressable>
  )
}

function describeExpiry(
  card: SavedCard,
  expiry: CardExpiry,
  labels: SavedCardsRowLabels,
): string {
  const expiryDate = writeExpiry(card)

  switch (expiry) {
    case 'valid':
      return labels.expires(expiryDate)

    case 'soon':
      return labels.expiresSoon(expiryDate)

    case 'expired':
      return labels.expired(expiryDate)
  }
}

const RING_SIDE = 20
const DOT_SIDE = 10
const ROW_HEIGHT = 68

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    rowAndAction: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    // On a narrow place the button goes under the words.
    wrapped: {
      flexWrap: 'wrap',
    },
    row: {
      minHeight: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 12,
      paddingVertical: 12,
      // Inside, because the list cuts off what stands out of it.
      ...drawInsideRing(design.radiusMedium, 3),
    },
    choice: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 160,
    },
    choiceBeforeAction: {
      paddingEnd: 0,
    },
    // Lower than the row, so nothing moves when it comes.
    remove: {
      width: 44,
      height: 48,
      // Its empty edge gives a long name such as Mastercard room for one line.
      marginStart: -6,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      ...drawInsideRing(design.radiusMedium, 3),
    },
    add: {
      borderTopWidth: 1,
      borderColor: design.border,
    },
    pressed: {
      backgroundColor: design.accent,
    },
    words: {
      flex: 1,
      gap: 1,
    },
    nameLine: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 8,
    },
    brand: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
    digits: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    expiry: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    expired: {
      color: design.destructiveInk,
    },
    ring: {
      width: RING_SIDE,
      height: RING_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.emptyControl,
      borderRadius: RING_SIDE / 2,
    },
    ringChosen: {
      borderColor: design.primaryInk,
    },
    dot: {
      width: DOT_SIDE,
      height: DOT_SIDE,
      borderRadius: DOT_SIDE / 2,
      backgroundColor: design.primaryInk,
    },
    action: {
      marginStart: 'auto',
      marginEnd: 12,
      marginVertical: 10,
    },
    newCard: {
      width: PICTURE_WIDTH,
      height: PICTURE_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: design.ring,
      borderRadius: Math.min(6, design.radiusMedium),
    },
    addWords: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)
