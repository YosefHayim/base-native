import { StyleSheet, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { design } from 'touchmade/design'
import { Text } from 'touchmade/text'

import copy from '@/copy/interval-timer.json'

const SIDE = 156
const LINE_WIDTH = 8
const RADIUS = (SIDE - LINE_WIDTH) / 2
const LENGTH = 2 * Math.PI * RADIUS
const SHARE_LEFT = 0.7

// A still picture of the disc at work.
export function IntervalTimerCardPicture() {
  return (
    <View style={styles.face}>
      <Svg
        fill="none"
        height={SIDE}
        viewBox={`0 0 ${SIDE} ${SIDE}`}
        width={SIDE}
      >
        <Circle
          cx={SIDE / 2}
          cy={SIDE / 2}
          r={RADIUS}
          stroke={design.secondary}
          strokeWidth={LINE_WIDTH}
        />
        <Circle
          cx={SIDE / 2}
          cy={SIDE / 2}
          r={RADIUS}
          stroke={design.primary}
          strokeDasharray={[LENGTH * SHARE_LEFT, LENGTH]}
          strokeLinecap="round"
          strokeWidth={LINE_WIDTH}
          transform={`translate(${SIDE}, 0) scale(-1, 1) rotate(-90, ${SIDE / 2}, ${SIDE / 2})`}
        />
      </Svg>

      <View style={styles.disc}>
        <Text style={styles.name}>{copy.sampleWork}</Text>
        <Text style={styles.time}>28</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  face: {
    width: SIDE,
    height: SIDE,
  },
  disc: {
    position: 'absolute',
    top: 14,
    bottom: 14,
    start: 14,
    end: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 6,
    borderRadius: SIDE / 2,
    backgroundColor: design.primary,
  },
  name: {
    color: design.primaryForeground,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
  },
  time: {
    color: design.primaryForeground,
    fontSize: 56,
    lineHeight: 60,
    fontWeight: '600',
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
  },
})
