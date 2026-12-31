import {
  type AccessibilityActionEvent,
  Animated,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import type { WelcomeTurns } from '../welcome-pages/parts'

interface PageLineTrackProps {
  label: string
  pageCount: number
  turns: WelcomeTurns
  style: StyleProp<ViewStyle>
  fillStyle: StyleProp<ViewStyle>
  rightToLeftFillStyle: StyleProp<ViewStyle>
}

// Fills with the finger. A screen reader turns the pages with it too.
export function PageLineTrack({
  label,
  pageCount,
  turns,
  style,
  fillStyle,
  rightToLeftFillStyle,
}: PageLineTrackProps) {
  const isRightToLeft = useRightToLeft()
  const place = turns.shownPlace
  const spokenLabel = label
    .split('{now}')
    .join(String(place + 1))
    .split('{all}')
    .join(String(pageCount))

  // A width can't follow the finger outside JavaScript. A scale can.
  const filledLook = {
    transform: [
      {
        scaleX: turns.turned.interpolate({
          inputRange: [0, pageCount - 1],
          outputRange: [1 / pageCount, 1],
          extrapolate: 'clamp',
        }),
      },
    ],
  }

  function turnWithReader({ nativeEvent }: AccessibilityActionEvent) {
    if (nativeEvent.actionName == 'increment') {
      turns.turnTo(place + 1)
    }

    if (nativeEvent.actionName == 'decrement') {
      turns.turnTo(place - 1)
    }
  }

  return (
    <View
      accessibilityActions={ADJUST_ACTIONS}
      accessibilityLabel={spokenLabel}
      accessibilityRole="adjustable"
      aria-valuemin={1}
      aria-valuemax={pageCount}
      aria-valuenow={place + 1}
      accessible
      style={style}
      onAccessibilityAction={turnWithReader}
    >
      <Animated.View
        style={[fillStyle, isRightToLeft && rightToLeftFillStyle, filledLook]}
      />
    </View>
  )
}
