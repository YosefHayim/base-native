import { useEffect } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { CheckIcon } from '../../icons/single/check-glyph'
import { Text } from '../../words-and-labels/text/text'

interface CommentMarkProps {
  number: number
  label: string
  // Where its tip points, as shares of the picture it lies on. Without it the
  // mark stands in the row like any other thing.
  place?: { across: number; down: number }
  selected?: boolean
  resolved?: boolean
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

// The number of a thread, on the thing the thread is about.
export function CommentMark({
  number,
  label,
  place,
  selected = false,
  resolved = false,
  onPress,
  style,
}: CommentMarkProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()

  const growth = useAnimatedValue(pickSize(selected))

  useEffect(
    function growWhenSelected() {
      const nextSize = pickSize(selected)

      if (isMotionReduced) {
        growth.setValue(nextSize)
        return
      }

      const growing = Animated.spring(growth, {
        toValue: nextSize,
        speed: 22,
        bounciness: 6,
        useNativeDriver: canUseNativeDriver(),
      })

      growing.start()

      return function stopGrowing() {
        growing.stop()
      }
    },
    [growth, isMotionReduced, selected],
  )

  // A picture isn't mirrored for people who read from right to left, so its
  // marks count from its left there too.
  function pickPlace(): ViewStyle | null {
    if (place == null) {
      return null
    }

    const across = `${place.across * 100}%` as const
    const down = `${place.down * 100}%` as const
    const placedLook = {
      position: 'absolute',
      top: down,
      marginTop: TOUCH_MARGIN - TOUCH_SIDE,
    } as const

    if (isRightToLeft) {
      return { ...placedLook, end: across, marginEnd: -TOUCH_MARGIN }
    }

    return { ...placedLook, start: across, marginStart: -TOUCH_MARGIN }
  }

  function pickTip() {
    if (isRightToLeft) {
      return styles.tipAtEnd
    }

    return styles.tipAtStart
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-selected={selected}
      aria-pressed={selected}
      onPress={onPress}
      style={[styles.touchArea, pickPlace(), selected && styles.above, style]}
    >
      <Animated.View
        style={[
          styles.pin,
          pickTip(),
          resolved && styles.resolvedPin,
          { transform: [{ scale: growth }] },
        ]}
      >
        {resolved && (
          <CheckIcon
            color={design.mutedForeground}
            height={14}
            strokeWidth={2.2}
            width={14}
          />
        )}
        {resolved == false && <Text style={styles.number}>{number}</Text>}
      </Animated.View>
    </Pressable>
  )
}

const PIN_SIDE = 28
const TOUCH_MARGIN = (TOUCH_SIDE - PIN_SIDE) / 2

function pickSize(isSelected: boolean): number {
  if (isSelected) {
    return 1.18
  }

  return 1
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    touchArea: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    above: {
      zIndex: 1,
    },
    pin: {
      width: PIN_SIDE,
      height: PIN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: design.background,
      borderRadius: PIN_SIDE / 2,
      backgroundColor: design.primary,
      // It grows from its tip, so it never points at something else.
      transformOrigin: 'bottom left',
      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.2), 0 4px 10px rgba(0, 0, 0, 0.18)',
    },
    tipAtStart: {
      borderBottomStartRadius: 4,
    },
    tipAtEnd: {
      borderBottomEndRadius: 4,
    },
    resolvedPin: {
      backgroundColor: design.secondary,
    },
    number: {
      color: design.primaryForeground,
      fontSize: 12,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
