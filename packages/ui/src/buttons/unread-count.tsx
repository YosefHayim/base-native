import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { AnimatedText } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import {
  pickUnreadMark,
  type UnreadMark,
  writeUnreadCount,
} from './unread-count-words'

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
  const timeScale = useTimeScale()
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
        duration: RESIZE_MILLISECONDS * timeScale,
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
    [isVisible, scale, timeScale],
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
  const design = useDesign()
  const timeScale = useTimeScale()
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
        duration: MOVE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      move.start()

      return function stopMove() {
        move.stop()
      }
    },
    [countBefore, progress, timeScale],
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

  let firstPlace = design.switchHeight

  if (countBefore > count) {
    firstPlace = -design.switchHeight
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    plate: {
      alignItems: 'center',
      borderRadius: design.switchHeight,
      height: design.switchHeight,
      justifyContent: 'center',
      minWidth: design.switchHeight,
      overflow: 'hidden',
      paddingHorizontal: design.switchInset,
      pointerEvents: 'none',
    },
    longPlate: {
      paddingHorizontal: 5,
    },
    dot: {
      borderRadius: design.actionGap,
      height: design.actionGap,
      pointerEvents: 'none',
      width: design.actionGap,
    },
    alertPlate: {
      backgroundColor: design.destructive,
    },
    quietPlate: {
      backgroundColor: design.secondaryPressed,
    },
    label: {
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: design.switchHeight,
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
      color: design.destructiveForeground,
    },
    quietLabel: {
      color: design.secondaryForeground,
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
