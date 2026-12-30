import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, {
  Defs,
  Line,
  LinearGradient,
  Path,
  Pattern,
  Rect,
  Stop,
} from 'react-native-svg'

import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'

// The metal slats, from the box at the top down to the bar with the grip.
export function ShutterSlats() {
  const design = useDesign()
  const styles = useStyles(createStyles)
  // A paint address breaks on the colons that useId puts in.
  const ownId = useId().replaceAll(':', '')
  const slatId = `waiting-shutter-slat-${ownId}`
  const roundId = `waiting-shutter-round-${ownId}`

  return (
    <View style={styles.shutter}>
      <View style={styles.slats}>
        <Svg height="100%" width="100%">
          <Defs>
            <LinearGradient id={roundId} x1="0" x2="0" y1="0" y2="1">
              <Stop offset="0" stopColor={LIGHT} stopOpacity={0.34} />
              <Stop offset="0.35" stopColor={LIGHT} stopOpacity={0.12} />
              <Stop offset="0.7" stopColor={SHADE} stopOpacity={0.03} />
              <Stop offset="1" stopColor={SHADE} stopOpacity={0.2} />
            </LinearGradient>
            <Pattern
              height={SLAT_HEIGHT}
              id={slatId}
              patternUnits="userSpaceOnUse"
              width={SLAT_HEIGHT}
              x={0}
              y={0}
            >
              <Rect
                fill={design.switchTrack}
                height={SLAT_HEIGHT}
                width={SLAT_HEIGHT}
              />
              <Rect
                fill={`url(#${roundId})`}
                height={SLAT_HEIGHT - 2}
                width={SLAT_HEIGHT}
              />
              <Rect
                fill={SHADE}
                fillOpacity={0.3}
                height={2}
                width={SLAT_HEIGHT}
                y={SLAT_HEIGHT - 2}
              />
            </Pattern>
          </Defs>
          <Rect fill={`url(#${slatId})`} height="100%" width="100%" />
        </Svg>
      </View>

      <View style={styles.bar}>
        <View style={styles.grip}>
          <Svg height={6} viewBox="0 0 14 6" width={14}>
            <Path
              d="M2 1.250l5 3.500 5-3.500"
              fill="none"
              stroke={design.foreground}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.75}
            />
          </Svg>
        </View>
      </View>
    </View>
  )
}

// A chain of small beads that holds the sign.
export function BeadChain() {
  const design = useDesign()

  return (
    <Svg height={CHAIN_LENGTH} width={6}>
      <Line
        stroke={SHADE}
        strokeDasharray="0 5"
        strokeLinecap="round"
        strokeOpacity={0.35}
        strokeWidth={4.5}
        x1={3}
        x2={3}
        y1={2}
        y2={CHAIN_LENGTH}
      />
      <Line
        stroke={design.card}
        strokeDasharray="0 5"
        strokeLinecap="round"
        strokeWidth={3}
        x1={3}
        x2={3}
        y1={2}
        y2={CHAIN_LENGTH}
      />
    </Svg>
  )
}

export const CHAIN_LENGTH = 34
export const BAR_HEIGHT = 20

const SLAT_HEIGHT = 22

// Light and shade are the same in every design: they only make its colors
// lighter or darker.
const LIGHT = '#ffffff'
const SHADE = '#000000'
const BAR_EDGE = 'rgba(0, 0, 0, 0.3)'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    shutter: {
      flexGrow: 1,
      boxShadow: '0 6px 16px rgba(0, 0, 0, 0.28)',
    },
    slats: {
      flexGrow: 1,
      flexBasis: 0,
      overflow: 'hidden',
      backgroundColor: design.switchTrack,
    },
    bar: {
      height: BAR_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      borderTopWidth: 1,
      borderColor: BAR_EDGE,
      backgroundColor: design.switchTrack,
    },
    grip: {
      width: 64,
      height: 12,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 6,
      backgroundColor: design.secondary,
      boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.25)',
    },
  })

  return styles
}

prepareStyles(createStyles)
