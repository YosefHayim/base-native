import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { CheckIcon } from '../../icons/single/check-glyph'
import { EndlessMove } from '../../motion/endless-move/endless-move'
import type { MoveStop } from '../../motion/endless-move/stops'
import { Text } from '../../words-and-labels/text/text'
import { type BubblePlace, SWAY_DISTANCE } from './places'

interface BubbleProps {
  label: string
  place: BubblePlace
  fontSize: number
  // At most. One word alone is never broken into two lines.
  lineCount: number
  isPicked: boolean
  // The limit is reached, so this one can't be added now.
  isMuted: boolean
  isDisabled: boolean
  swayNumber: number
  onPress: () => void
}

export function Bubble({
  label,
  place,
  fontSize,
  lineCount,
  isPicked,
  isMuted,
  isDisabled,
  swayNumber,
  onPress,
}: BubbleProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const [isPressed, setIsPressed] = useState(false)
  const side = place.radius * 2

  function sinkIn() {
    setIsPressed(true)
  }

  function comeBack() {
    setIsPressed(false)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="checkbox"
      aria-checked={isPicked}
      aria-disabled={isDisabled}
      disabled={isDisabled}
      onPress={onPress}
      onPressIn={sinkIn}
      onPressOut={comeBack}
      style={[
        styles.touchArea,
        {
          start: place.x - place.radius,
          top: place.y - place.radius,
          width: side,
          height: side,
          borderRadius: place.radius,
        },
        isDisabled && styles.disabled,
      ]}
    >
      <EndlessMove
        stops={pickSway(swayNumber, isMotionReduced)}
        style={styles.sway}
      >
        <View
          style={[
            styles.skin,
            { borderRadius: place.radius },
            isMuted && styles.skinMuted,
            isPressed && styles.skinPressed,
            isPicked && styles.skinPicked,
          ]}
        >
          {isPicked && (
            <CheckIcon
              color={design.primaryForeground}
              height={CHECK_SIZE}
              strokeWidth={2}
              width={CHECK_SIZE}
            />
          )}

          <Text
            numberOfLines={lineCount}
            style={[
              styles.words,
              { fontSize, lineHeight: Math.round(fontSize * 1.25) },
              isMuted && styles.wordsMuted,
              isPicked && styles.wordsPicked,
            ]}
          >
            {label}
          </Text>
        </View>
      </EndlessMove>
    </Pressable>
  )
}

const CHECK_SIZE = 14

const stillSway: readonly MoveStop[] = [{ translateX: 0 }]

// Neighbors sway at another pace, so they never move like one plate.
const sways: readonly (readonly MoveStop[])[] = [5200, 6100, 7300, 8300].map(
  function planSway(milliseconds, swayNumber) {
    let firstSide = SWAY_DISTANCE

    if (swayNumber % 2 == 1) {
      firstSide = -SWAY_DISTANCE
    }

    return [
      { translateX: 0 },
      {
        translateX: firstSide,
        milliseconds: milliseconds / 4,
        curve: 'sineOut',
      },
      {
        translateX: -firstSide,
        milliseconds: milliseconds / 2,
        curve: 'sineInOut',
      },
      { translateX: 0, milliseconds: milliseconds / 4, curve: 'sineIn' },
    ]
  },
)

function pickSway(
  swayNumber: number,
  isMotionReduced: boolean,
): readonly MoveStop[] {
  if (isMotionReduced) {
    return stillSway
  }

  return sways[swayNumber % sways.length] ?? stillSway
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    touchArea: {
      position: 'absolute',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    sway: {
      flex: 1,
    },
    // Light from above: the lower edge of a bubble is a little darker.
    skin: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 1,
      paddingHorizontal: 5,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
      boxShadow: `inset 0 -7px 14px ${design.secondary}`,
    },
    skinMuted: {
      borderStyle: 'dashed',
      boxShadow: 'none',
    },
    skinPressed: {
      backgroundColor: design.secondary,
    },
    skinPicked: {
      borderColor: design.primary,
      backgroundColor: design.primary,
      boxShadow: 'none',
    },
    words: {
      maxWidth: '100%',
      color: design.foreground,
      fontWeight: '500',
      textAlign: 'center',
    },
    wordsMuted: {
      color: design.mutedForeground,
    },
    wordsPicked: {
      color: design.primaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
