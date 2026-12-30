import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg'

import { readMetalColor } from './device-colors'

interface DeviceShadowProps {
  width: number
  height: number
  radius: number
}

const GROUND_HEIGHT = 80

// What a device leaves on the ground it stands on: dark and narrow where it
// touches, wider around that, and one large soft shadow behind it.
export function DeviceShadow({ width, height, radius }: DeviceShadowProps) {
  const paintId = useId()
  const groundMiddle = GROUND_HEIGHT / 2
  const straightPart = width / 2 - radius * 0.62

  const farLook = {
    left: width * 0.05,
    width: width * 0.9,
    height: height - radius,
    borderRadius: radius,
  }

  return (
    <View aria-hidden style={[styles.shadow, { width, height }]}>
      <View style={[styles.far, farLook]} />

      <Svg
        height={GROUND_HEIGHT}
        style={styles.ground}
        viewBox={`0 0 ${width} ${GROUND_HEIGHT}`}
        width={width}
      >
        <Defs>
          <RadialGradient id={`${paintId}-near`}>
            <Stop offset="0" stopColor={readMetalColor('nearShade')} />
            <Stop
              offset="0.62"
              stopColor={readMetalColor('nearShade')}
              stopOpacity={0.42}
            />
            <Stop
              offset="1"
              stopColor={readMetalColor('nearShade')}
              stopOpacity={0}
            />
          </RadialGradient>
          <RadialGradient id={`${paintId}-touch`}>
            <Stop offset="0" stopColor={readMetalColor('contactShade')} />
            <Stop
              offset="0.8"
              stopColor={readMetalColor('contactShade')}
              stopOpacity={0.7}
            />
            <Stop
              offset="1"
              stopColor={readMetalColor('contactShade')}
              stopOpacity={0}
            />
          </RadialGradient>
        </Defs>
        <Ellipse
          cx={width / 2}
          cy={groundMiddle + 2}
          fill={`url(#${paintId}-near)`}
          rx={width / 2}
          ry={19}
        />
        <Ellipse
          cx={width / 2}
          cy={groundMiddle}
          fill={`url(#${paintId}-touch)`}
          rx={straightPart}
          ry={5}
        />
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create({
  shadow: {
    position: 'absolute',
    top: 0,
    left: 0,
    pointerEvents: 'none',
  },
  // It ends above the lower corners, where the device still hides it.
  far: {
    position: 'absolute',
    top: 0,
    boxShadow: `0px 26px 44px -6px ${readMetalColor('farShade')}`,
  },
  ground: {
    position: 'absolute',
    bottom: -GROUND_HEIGHT / 2,
    left: 0,
  },
})
