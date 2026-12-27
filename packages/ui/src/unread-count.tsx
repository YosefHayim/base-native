import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import { canUseNativeDriver } from './native-driver'
import { AnimatedText } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import {
  pickUnreadMark,
  type UnreadMark,
  writeUnreadCount,
} from './unread-count-words'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export type UnreadCountVariant = 'alert' | 'quiet'

interface UnreadCountProps {
  count?: number | null
  hasDot?: boolean
  // Alert is red, for an icon. Quiet is grey, for a place inside a line.
  variant?: UnreadCountVariant
  // Where it stands. Without it, the count takes its place in the row.
  style?: StyleProp<ViewStyle>
  // What is different for the smaller dot.
  dotStyle?: StyleProp<ViewStyle>
}

interface MovingCountProps {
  count: number
  variant: UnreadCountVariant
}

interface CountChange {
  count: number
  countBefore: number | null
}

interface ShownMark {
  mark: UnreadMark
  count: number
}

// A screen reader hears the words from `describeUnread` on the control itself,
// so this drawing stays silent.
export function UnreadCount({
  count = null,
  hasDot = false,
  variant = 'alert',
  style,
  dotStyle,
}: UnreadCountProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const mark = pickUnreadMark(count, hasDot)
  const isVisible = mark != 'plain'
  const countNow = count ?? 0

  // The last mark stays while it shrinks away.
  const [shownMark, setShownMark] = useState<ShownMark>({
    mark,
    count: countNow,
  })
  const [scale] = useState(function createScale() {
    return new Animated.Value(readScale(isVisible))
  })

  const hasNewMark = shownMark.mark != mark || shownMark.count != countNow

  if (isVisible && hasNewMark) {
    setShownMark({ mark, count: countNow })
  }

  useEffect(
    function growOrShrink() {
      const resize = Animated.timing(scale, {
        toValue: readScale(isVisible),
        duration: pickMotionMilliseconds(isMotionReduced, RESIZE_MILLISECONDS),
        easing: Easing.bezier(0.3, 1.4, 0.5, 1),
        useNativeDriver: canUseNativeDriver(),
      })

      resize.start(function removeMark({ finished }) {
        if (finished && isVisible == false) {
          setShownMark({ mark: 'plain', count: 0 })
        }
      })

      return function stopResize() {
        resize.stop()
      }
    },
    [isMotionReduced, isVisible, scale],
  )

  if (shownMark.mark == 'plain') {
    return null
  }

  const motion = { transform: [{ scale }] }

  if (shownMark.mark == 'dot') {
    return (
      <Animated.View
        aria-hidden={true}
        style={[
          looks.dot,
          pickPlateColor(variant, looks),
          style,
          dotStyle,
          motion,
        ]}
      />
    )
  }

  const countText = writeUnreadCount(shownMark.count)

  return (
    <Animated.View
      aria-hidden={true}
      style={[
        looks.plate,
        countText.length > 1 && looks.longPlate,
        pickPlateColor(variant, looks),
        style,
        motion,
      ]}
    >
      <MovingCount count={shownMark.count} variant={variant} />
    </Animated.View>
  )
}

// A higher number comes up from below, a lower one comes down from above.
function MovingCount({ count, variant }: MovingCountProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const isMotionReduced = useReducedMotion()
  const [change, setChange] = useState<CountChange>({
    count,
    countBefore: null,
  })
  const [progress] = useState(function createProgress() {
    return new Animated.Value(1)
  })

  if (change.count != count) {
    setChange({ count, countBefore: change.count })
  }

  const text = writeUnreadCount(change.count)
  const { countBefore } = change

  useEffect(
    function moveToNewCount() {
      if (countBefore == null) {
        return
      }

      progress.setValue(0)

      const move = Animated.timing(progress, {
        toValue: 1,
        duration: pickMotionMilliseconds(isMotionReduced, MOVE_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      move.start()

      return function stopMove() {
        move.stop()
      }
    },
    [countBefore, isMotionReduced, progress],
  )

  const labelLook = [looks.label, pickLabelColor(variant, looks)]

  // 120 and 121 are both written 99+, so nothing has to move.
  if (countBefore == null || writeUnreadCount(countBefore) == text) {
    return (
      <AnimatedText allowFontScaling={false} style={labelLook}>
        {text}
      </AnimatedText>
    )
  }

  let firstPlace = theme.switchHeight

  if (countBefore > count) {
    firstPlace = -theme.switchHeight
  }

  const arriving = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [firstPlace, 0],
  })
  const leaving = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -firstPlace],
  })

  return (
    <>
      <AnimatedText
        allowFontScaling={false}
        style={[labelLook, { transform: [{ translateY: arriving }] }]}
      >
        {text}
      </AnimatedText>
      <AnimatedText
        allowFontScaling={false}
        numberOfLines={1}
        style={[
          labelLook,
          looks.leavingLabel,
          { transform: [{ translateY: leaving }] },
        ]}
      >
        {writeUnreadCount(countBefore)}
      </AnimatedText>
    </>
  )
}

function readScale(isVisible: boolean): number {
  if (isVisible) {
    return 1
  }

  return 0
}

const RESIZE_MILLISECONDS = 240
const MOVE_MILLISECONDS = 260

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    plate: {
      alignItems: 'center',
      borderRadius: theme.switchHeight,
      height: theme.switchHeight,
      justifyContent: 'center',
      minWidth: theme.switchHeight,
      overflow: 'hidden',
      paddingHorizontal: theme.switchInset,
      pointerEvents: 'none',
    },
    longPlate: {
      paddingHorizontal: 5,
    },
    dot: {
      borderRadius: theme.actionGap,
      height: theme.actionGap,
      pointerEvents: 'none',
      width: theme.actionGap,
    },
    alertPlate: {
      backgroundColor: theme.destructive,
    },
    quietPlate: {
      backgroundColor: theme.secondaryPressed,
    },
    label: {
      fontSize: theme.labelSize,
      fontWeight: '600',
      lineHeight: theme.switchHeight,
      textAlign: 'center',
      // Without it, 99+ reads +99 on a page from right to left.
      writingDirection: 'ltr',
    },
    leavingLabel: {
      end: 0,
      position: 'absolute',
      start: 0,
      top: 0,
    },
    alertLabel: {
      color: theme.destructiveForeground,
    },
    quietLabel: {
      color: theme.secondaryForeground,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickPlateColor(variant: UnreadCountVariant, looks: Looks) {
  if (variant == 'quiet') {
    return looks.quietPlate
  }

  return looks.alertPlate
}

function pickLabelColor(variant: UnreadCountVariant, looks: Looks) {
  if (variant == 'quiet') {
    return looks.quietLabel
  }

  return looks.alertLabel
}

prepareLooks(describeLooks)
