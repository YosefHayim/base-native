import type { ComponentRef } from 'react'
import {
  type NativeSyntheticEvent,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { Spinner } from '../../feedback/spinner/spinner'
import { Icon, type IconName } from '../../icons/icon/icon'
import { HighlightText } from '../../words-and-labels/highlight-text/highlight-text'
import { Text } from '../../words-and-labels/text/text'

export type AddressRowElement = ComponentRef<typeof Pressable>

interface AddressSearchRowProps {
  title: string
  description?: string | undefined
  distance?: string | undefined
  // The typed letters are marked in the title.
  search: string
  iconName: IconName
  rowIndex: number
  isBusy?: boolean
  // It belongs to words that were changed meanwhile, so it can't be picked.
  isOutdated?: boolean
  onKeep: (rowIndex: number, row: AddressRowElement | null) => void
  onMove: (rowIndex: number, step: 1 | -1) => void
  onLeave: () => void
  onPress: () => void
}

export function AddressSearchRow({
  title,
  description,
  distance,
  search,
  iconName,
  rowIndex,
  isBusy = false,
  isOutdated = false,
  onKeep,
  onMove,
  onLeave,
  onPress,
}: AddressSearchRowProps) {
  const styles = useStyles(createStyles)
  const spokenParts = [title]

  if (description != null) {
    spokenParts.push(description)
  }

  if (distance != null) {
    spokenParts.push(distance)
  }

  function keep(row: AddressRowElement | null) {
    onKeep(rowIndex, row)
  }

  function handleKeyDown(event: NativeSyntheticEvent<{ key: string }>) {
    switch (event.nativeEvent.key) {
      case 'ArrowDown':
        event.preventDefault()
        onMove(rowIndex, 1)
        break

      case 'ArrowUp':
        event.preventDefault()
        onMove(rowIndex, -1)
        break

      case 'Escape':
        onLeave()
        break
    }
  }

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.row,
      rowIndex > 0 && styles.ruled,
      isOutdated && styles.outdated,
      pressed && styles.pressed,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={spokenParts.join(', ')}
      accessibilityRole="button"
      aria-busy={isBusy}
      aria-disabled={isOutdated}
      disabled={isOutdated}
      ref={keep}
      style={pickRowLook}
      onKeyDown={handleKeyDown}
      onPress={onPress}
    >
      <View style={styles.sign}>
        {isBusy && <Spinner entrance="none" size="sm" />}
        {isBusy == false && (
          <Icon
            color="mutedForeground"
            height={18}
            name={iconName}
            width={18}
          />
        )}
      </View>

      <View style={styles.words}>
        <HighlightText
          search={search}
          style={styles.title}
          text={title}
          variant="quiet"
        />

        {description != null && (
          <Text style={styles.description}>{description}</Text>
        )}
      </View>

      {distance != null && <Text style={styles.distance}>{distance}</Text>}
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 14,
      paddingVertical: 9,
      ...drawInsideRing(design.radiusMedium, 3),
    },
    ruled: {
      borderTopWidth: 1,
      borderColor: design.border,
    },
    outdated: {
      opacity: design.disabledOpacity,
    },
    pressed: {
      backgroundColor: design.accent,
    },
    sign: {
      width: 20,
      alignItems: 'center',
    },
    words: {
      flex: 1,
      gap: 1,
    },
    title: {
      fontWeight: '500',
      lineHeight: 20,
    },
    description: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    distance: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 20,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
