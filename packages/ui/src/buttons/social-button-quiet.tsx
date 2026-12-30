import { StyleSheet, View } from 'react-native'

import { useLoadingClock } from './social-button-clock'
import {
  type LoadingSceneProps,
  PlateCover,
  PlateSurface,
} from './social-button-light'
import { LightRibbon } from './social-button-ribbon'

// One light travels around a fine line that is laid into the button. It stands
// inside the plate, so it shows on a white page as well as on a dark one.
export function QuietEffect({
  width,
  height,
  radius,
  paint,
}: LoadingSceneProps) {
  const clock = useLoadingClock({ milliseconds: 2800, stillAt: 0.3 })
  const lineRadius = Math.max(0, radius - LINE_INSET)

  return (
    <PlateSurface paint={paint} radius={radius}>
      <View style={[styles.line, { borderRadius: lineRadius }]}>
        <View style={[styles.track, { backgroundColor: paint.accent }]} />
        <LightRibbon
          clock={clock}
          height={height - LINE_INSET * 2}
          lights={[paint.accent]}
          width={width - LINE_INSET * 2}
        />
      </View>

      <PlateCover
        color={paint.plate}
        inset={LINE_INSET + LINE_WIDTH}
        radius={radius}
      />
    </PlateSurface>
  )
}

const LINE_INSET = 3
const LINE_WIDTH = 1.5

const styles = StyleSheet.create({
  line: {
    position: 'absolute',
    top: LINE_INSET,
    bottom: LINE_INSET,
    start: LINE_INSET,
    end: LINE_INSET,
    overflow: 'hidden',
  },
  track: {
    ...StyleSheet.absoluteFill,
    opacity: 0.2,
  },
})
