import { useId } from 'react'
import { Platform, StyleSheet } from 'react-native'
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

import { readDeviceColor } from '@/docs/theme/docs-colors'

export interface ColorStop {
  at: number
  color: string
}

interface MetalProps {
  width: number
  height: number
  radius: number
  stops: readonly ColorStop[]
}

interface GlassProps {
  width: number
  height: number
}

// A piece of metal, lighter where the light falls on it.
export function Metal({ width, height, radius, stops }: MetalProps) {
  const paintId = useId()

  return (
    <Svg aria-hidden height={height} style={styles.fill} width={width}>
      <Defs>
        <LinearGradient id={paintId} x1="0" x2="0" y1="0" y2="1">
          {stops.map(function showStop(stop) {
            return (
              <Stop key={stop.at} offset={stop.at} stopColor={stop.color} />
            )
          })}
        </LinearGradient>
      </Defs>
      <Rect
        fill={`url(#${paintId})`}
        height={height}
        rx={radius}
        width={width}
      />
    </Svg>
  )
}

// A slanted reflection over the upper corner of a screen, with a sharp end.
export function Glass({ width, height }: GlassProps) {
  const paintId = useId()
  const glass = readDeviceColor('glass')
  const reflectionEnd = (width + height / 2) / 4

  return (
    <Svg
      aria-hidden
      height={height}
      pointerEvents="none"
      style={styles.glass}
      width={width}
    >
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={paintId}
          x1="0"
          x2={reflectionEnd}
          y1="0"
          y2={reflectionEnd / 2}
        >
          <Stop offset="0" stopColor={glass} />
          <Stop offset="0.99" stopColor={glass} stopOpacity={0.25} />
          <Stop offset="1" stopColor={glass} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect fill={`url(#${paintId})`} height={height} width={width} />
    </Svg>
  )
}

// The shadow a device leaves on the ground.
export function GroundShadow() {
  const paintId = useId()

  return (
    <Svg
      aria-hidden
      height={GROUND_HEIGHT}
      pointerEvents="none"
      preserveAspectRatio="none"
      style={styles.ground}
      viewBox="0 0 100 10"
      width="92%"
    >
      <Defs>
        <RadialGradient id={paintId}>
          <Stop offset="0" stopColor={SHADOW} stopOpacity={0.36} />
          <Stop offset="0.5" stopColor={SHADOW} stopOpacity={0.16} />
          <Stop offset="1" stopColor={SHADOW} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect fill={`url(#${paintId})`} height="10" width="100" />
    </Svg>
  )
}

// On a dark page the devices stand in a soft light, so their edges show.
export function StageGlow() {
  const paintId = useId()
  const glow = readDeviceColor('glow')

  return (
    <Svg
      aria-hidden
      height="100%"
      pointerEvents="none"
      style={styles.fill}
      width="100%"
    >
      <Defs>
        <RadialGradient id={paintId}>
          <Stop offset="0" stopColor={glow} />
          <Stop offset="1" stopColor={glow} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect fill={`url(#${paintId})`} height="100%" width="100%" />
    </Svg>
  )
}

const SHADOW = '#0a0c14'
const GROUND_HEIGHT = 60

const styles = StyleSheet.create({
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  glass: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 3,
    // In a gradient, Android ignores how see-through a color is, so the whole
    // reflection is made as weak as its color.
    opacity: Platform.select({ android: 0.2, default: 1 }),
  },
  ground: {
    position: 'absolute',
    bottom: -30,
    left: '4%',
  },
})
