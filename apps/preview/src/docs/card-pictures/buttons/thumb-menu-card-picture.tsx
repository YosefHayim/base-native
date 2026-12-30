import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, G, Path, Rect } from 'react-native-svg'
import { design } from 'touchmade/design'

import copy from '@/copy/thumb-menu.json'

const DISCS = [
  { x: 39, y: 66, icon: 'M12 15V3M8 7l4-4 4 4M5 11v10h14V11' },
  { x: 128, y: 30, icon: 'M4 12h15m-6-6 6 6-6 6' },
  { x: 167, y: 70, icon: 'M4 7h16M10 7V4h4v3M6 7l1 14h10l1-14' },
]

// The fan in the middle of a slide, standing still.
export function ThumbMenuCardPicture() {
  return (
    <View style={styles.stage}>
      <Svg height={140} viewBox="0 0 200 140" width={200}>
        <Rect
          fill={design.secondary}
          height={56}
          rx={14}
          width={140}
          x={30}
          y={80}
        />
        <Circle
          cx={100}
          cy={108}
          fill="none"
          r={7}
          stroke={design.mutedForeground}
          strokeWidth={2}
        />

        {DISCS.map(function drawDisc(disc) {
          return (
            <G key={disc.icon} x={disc.x} y={disc.y}>
              <Circle fill={design.background} r={18} stroke={design.border} />
              <Path
                d={disc.icon}
                fill="none"
                stroke={design.foreground}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                transform="translate(-9 -9) scale(0.75)"
              />
            </G>
          )
        })}

        <G x={72} y={28}>
          <Circle fill={design.primary} r={23} />
          <Path
            d="M6 4h12v17l-6-4-6 4Z"
            fill="none"
            stroke={design.primaryForeground}
            strokeLinejoin="round"
            strokeWidth={1.5}
            transform="translate(-12 -12)"
          />
        </G>
      </Svg>

      <Text style={styles.name}>{copy.sampleName}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    width: 200,
    alignSelf: 'center',
    alignItems: 'center',
  },
  name: {
    position: 'absolute',
    top: 62,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: design.foreground,
    color: design.background,
    fontSize: 12,
    fontWeight: '600',
  },
})
