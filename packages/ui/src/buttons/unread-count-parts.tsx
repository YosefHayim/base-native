import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { AnimatedText } from '../words-and-labels/text'
import {
  pickUnreadMark,
  type UnreadMark,
  writeUnreadCount,
} from './unread-count-words'

export type UnreadCountVariant = 'alert' | 'quiet'

export interface UnreadCountProps {
  count?: number | null
  hasDot?: boolean
  // Alert is red, for an icon. Quiet is grey, for a place inside a line.
  variant?: UnreadCountVariant
  // Where it stands. Without it, the count takes its place in the row.
  style?: StyleProp<ViewStyle>
  // What is different for the smaller dot.
  dotStyle?: StyleProp<ViewStyle>
}

interface UnreadCountMarkProps extends UnreadCountProps {
  plateStyle: StyleProp<ViewStyle>
  longPlateStyle: StyleProp<ViewStyle>
  dotLookStyle: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
  leavingLabelStyle: StyleProp<TextStyle>
  // How far a number travels when the count changes.
  travel: number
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
export function UnreadCountMark({
  count = null,
  hasDot = false,
  style,
  dotStyle,
  plateStyle,
  longPlateStyle,
  dotLookStyle,
  labelStyle,
  leavingLabelStyle,
  travel,
}: UnreadCountMarkProps) {
  const timeScale = useTimeScale()
  const mark = pickUnreadMark(count, hasDot)
  const isVisible = mark != 'plain'
  const countNow = count ?? 0

  // The last mark stays while it shrinks away.
  const [shownMark, setShownMark] = useState<ShownMark>({
    mark,
    count: countNow,
  })
  const scale = useAnimatedValue(readScale(isVisible))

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
        style={[dotLookStyle, style, dotStyle, motion]}
      />
    )
  }

  const countText = writeUnreadCount(shownMark.count)

  return (
    <Animated.View
      aria-hidden={true}
      style={[
        plateStyle,
        countText.length > 1 && longPlateStyle,
        style,
        motion,
      ]}
    >
      <MovingCount
        count={shownMark.count}
        labelStyle={labelStyle}
        leavingLabelStyle={leavingLabelStyle}
        travel={travel}
      />
    </Animated.View>
  )
}

interface MovingCountProps {
  count: number
  labelStyle: StyleProp<TextStyle>
  leavingLabelStyle: StyleProp<TextStyle>
  travel: number
}

// A higher number comes up from below, a lower one comes down from above.
function MovingCount({
  count,
  labelStyle,
  leavingLabelStyle,
  travel,
}: MovingCountProps) {
  const timeScale = useTimeScale()
  const [change, setChange] = useState<CountChange>({
    count,
    countBefore: null,
  })
  const progress = useAnimatedValue(1)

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

  // 120 and 121 are both written 99+, so nothing has to move.
  if (countBefore == null || writeUnreadCount(countBefore) == text) {
    return (
      <AnimatedText allowFontScaling={false} style={labelStyle}>
        {text}
      </AnimatedText>
    )
  }

  let firstPlace = travel

  if (countBefore > count) {
    firstPlace = -travel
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
        style={[labelStyle, { transform: [{ translateY: arriving }] }]}
      >
        {text}
      </AnimatedText>
      <AnimatedText
        allowFontScaling={false}
        numberOfLines={1}
        style={[
          labelStyle,
          leavingLabelStyle,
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
