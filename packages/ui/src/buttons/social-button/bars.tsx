import { Animated, StyleSheet, View } from 'react-native'

import { followClock, useLoadingClock } from './social-button-clock'
import { type LoadingSceneProps, PlateSurface } from './social-button-light'
import { swing } from './social-button-path'

// Equaliser bars play a quiet song along the bottom.
export function BarsEffect({
  width,
  height,
  radius,
  paint,
}: LoadingSceneProps) {
  const clock = useLoadingClock({ milliseconds: 5200, stillAt: 0.2 })
  const barCount = Math.floor(width / BAR_STEP)
  const barNumbers = Array.from({ length: barCount }).keys()

  function showBar(barNumber: number) {
    function measureBar(share: number) {
      return measureSound(share, barNumber)
    }

    const barLook = {
      height: height * 0.72,
      backgroundColor: paint.shade,
      transform: [{ scaleY: followClock(clock, measureBar) }],
    }

    return <Animated.View key={barNumber} style={[styles.bar, barLook]} />
  }

  return (
    <PlateSurface paint={paint} radius={radius}>
      <View style={styles.bars}>{[...barNumbers].map(showBar)}</View>
    </PlateSurface>
  )
}

const BAR_WIDTH = 4
const BAR_STEP = 8

// A slow beat that wanders along the bars, and a faster one on top of it.
// Every beat fits a whole number of times, so the song has no seam.
function measureSound(share: number, barNumber: number): number {
  const slowBeat = swing(share + barNumber * 0.045, 2)
  const fastBeat = swing(share + barNumber * 0.37, 5)
  const loudness = swing(barNumber * 0.071, 1)

  return 0.12 + slowBeat * 0.42 + fastBeat * (0.16 + 0.3 * loudness)
}

const styles = StyleSheet.create({
  bars: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-evenly',
    paddingHorizontal: 4,
  },
  bar: {
    width: BAR_WIDTH,
    borderTopStartRadius: 2,
    borderTopEndRadius: 2,
    opacity: 0.22,
    transformOrigin: 'bottom',
  },
})
