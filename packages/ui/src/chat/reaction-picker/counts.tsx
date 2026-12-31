import type { RefObject } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import type { ReactionCount } from './rules'

interface ReactionCountsProps {
  counts: readonly ReactionCount[]
  align: 'start' | 'end'
  disabled: boolean
  mineLabel: string
  // The one that is still on its way to the message, and its empty place.
  flyingEmoji: string | null
  landingPlace: RefObject<ViewInstance | null>
  landedEmoji: string | null
  onPress: (emoji: string) => void
}

export function ReactionCounts({
  counts,
  align,
  disabled,
  mineLabel,
  flyingEmoji,
  landingPlace,
  landedEmoji,
  onPress,
}: ReactionCountsProps) {
  const styles = useStyles(createStyles)

  if (counts.length == 0) {
    return null
  }

  return (
    <View style={[styles.counts, align == 'end' && styles.countsAtEnd]}>
      {counts.map(function showCount(reaction) {
        const { emoji } = reaction

        if (emoji == flyingEmoji) {
          return (
            <View key={emoji} ref={landingPlace} style={styles.onItsWay}>
              <CountPill
                disabled={true}
                mineLabel={mineLabel}
                onPress={onPress}
                reaction={reaction}
              />
            </View>
          )
        }

        return (
          <Entrance
            key={`${emoji}-there`}
            preset={pickPreset(emoji == landedEmoji)}
          >
            <CountPill
              disabled={disabled}
              mineLabel={mineLabel}
              onPress={onPress}
              reaction={reaction}
            />
          </Entrance>
        )
      })}
    </View>
  )
}

interface CountPillProps {
  reaction: ReactionCount
  mineLabel: string
  disabled: boolean
  onPress: (emoji: string) => void
}

function CountPill({ reaction, mineLabel, disabled, onPress }: CountPillProps) {
  const styles = useStyles(createStyles)
  const isMine = reaction.mine == true
  let label = `${reaction.emoji} ${reaction.count}`

  if (isMine) {
    label = `${label}, ${mineLabel}`
  }

  function handlePress() {
    onPress(reaction.emoji)
  }

  function pickPillLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.pill,
      isMine && styles.minePill,
      pressed && styles.pressedPill,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-selected={isMine}
      aria-disabled={disabled}
      disabled={disabled}
      hitSlop={{ top: 6, bottom: 12, left: 3, right: 3 }}
      onPress={handlePress}
      style={pickPillLook}
    >
      <Text style={styles.emoji}>{reaction.emoji}</Text>
      {reaction.count > 1 && (
        <Text style={styles.count}>{String(reaction.count)}</Text>
      )}
    </Pressable>
  )
}

function pickPreset(hasJustLanded: boolean) {
  if (hasJustLanded) {
    return 'stamp'
  }

  return 'none'
}

const PILL_HEIGHT = 28

// How far the counts lie over the lower edge of the message.
const OVERLAP = 8

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    counts: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 2,
      marginTop: -OVERLAP,
      paddingHorizontal: 8,
      pointerEvents: 'box-none',
    },
    countsAtEnd: {
      justifyContent: 'flex-end',
    },
    onItsWay: {
      opacity: 0,
    },
    // The ring in the page's color cuts it out of the message under it.
    pill: {
      minWidth: PILL_HEIGHT + 4,
      height: PILL_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      paddingHorizontal: 7,
      borderWidth: 2,
      borderColor: design.background,
      borderRadius: PILL_HEIGHT / 2,
      backgroundColor: design.secondary,
    },
    minePill: {
      boxShadow: `inset 0 0 0 1.5px ${design.primaryInk}`,
    },
    pressedPill: {
      backgroundColor: design.secondaryPressed,
    },
    emoji: {
      fontSize: 13,
      lineHeight: 18,
    },
    count: {
      color: design.foreground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
