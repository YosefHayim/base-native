import {
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { clampProgress } from './progress-logic'
import { theme } from './theme'

const TRACK_HEIGHT = 8

const looks = StyleSheet.create({
  track: {
    width: '100%',
    height: TRACK_HEIGHT,
    overflow: 'hidden',
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  fill: {
    height: TRACK_HEIGHT,
    backgroundColor: theme.primary,
  },
})

interface ProgressProps {
  value: number | null
  style?: StyleProp<ViewStyle>
}

export function Progress({ value, style }: ProgressProps) {
  const clampedProgress = clampProgress(value)
  const fillWidth = `${clampedProgress}%`
  const progressMinimum = 0
  const progressMaximum = 100

  const fillLook = {
    width: fillWidth,
  }

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: progressMinimum,
        max: progressMaximum,
        now: clampedProgress,
      }}
      style={[looks.track, style]}
    >
      <View style={[looks.fill, fillLook]} />
    </View>
  )
}
