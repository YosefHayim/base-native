import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import { useDesign } from 'touchmade/design-provider'
import { TiltLayer } from 'touchmade/tilt-card'

// Three layers of one picture: the sky far away, the houses, and the water in
// front.
export function NightHarbour() {
  return (
    <View style={styles.sky}>
      <TiltLayer depth={-110} style={styles.wholeLayer}>
        <Svg height="100%" viewBox="0 0 260 290" width="100%">
          <Circle cx={186} cy={84} fill="#f6e3b4" r={24} />
          {STARS.map(function drawStar({ x, y, size }) {
            return (
              <Circle
                cx={x}
                cy={y}
                fill="#ffffff"
                key={`${x} ${y}`}
                opacity={0.75}
                r={size}
              />
            )
          })}
        </Svg>
      </TiltLayer>

      <TiltLayer depth={-50} style={styles.wholeLayer}>
        <Svg height="100%" viewBox="0 0 260 290" width="100%">
          <Path d={HOUSES} fill="#1b2a49" />
          {WINDOWS.map(function drawWindow({ x, y }) {
            return (
              <Rect
                fill="#ffd27a"
                height={7}
                key={`${x} ${y}`}
                rx={1}
                width={5}
                x={x}
                y={y}
              />
            )
          })}
        </Svg>
      </TiltLayer>

      <TiltLayer depth={10} style={styles.wholeLayer}>
        <Svg height="100%" viewBox="0 0 260 290" width="100%">
          <Path d={WATER} fill="#0a1226" />
        </Svg>
      </TiltLayer>
    </View>
  )
}

export function RecordGrooves() {
  const design = useDesign()

  return (
    <TiltLayer depth={-40} style={styles.wholeLayer}>
      <Svg height="100%" viewBox="0 0 260 290" width="100%">
        <Circle cx={130} cy={112} fill={design.foreground} r={78} />
        {GROOVES.map(function drawGroove(size) {
          return (
            <Circle
              cx={130}
              cy={112}
              fill="none"
              key={size}
              r={size}
              stroke={design.background}
              strokeOpacity={0.2}
              strokeWidth={1}
            />
          )
        })}
        <Circle cx={130} cy={112} fill={design.secondary} r={26} />
        <Circle cx={130} cy={112} fill={design.foreground} r={3} />
      </Svg>
    </TiltLayer>
  )
}

// It is the same night in light and dark.
const nightSky = '#31456f'

const GROOVES = [34, 41, 48, 55, 62, 69]

const STARS = [
  { x: 40, y: 52, size: 1.2 },
  { x: 76, y: 96, size: 0.9 },
  { x: 112, y: 44, size: 1.4 },
  { x: 62, y: 134, size: 1 },
  { x: 142, y: 118, size: 0.9 },
  { x: 226, y: 134, size: 1.2 },
  { x: 232, y: 40, size: 0.9 },
]

const HOUSES =
  'M0 206V172L18 156L36 172V160H66V148L82 134L98 148V180H124V152H152V168L170 152L188 168V144H214V176L232 160L260 176V240H0Z'

const WINDOWS = [
  { x: 14, y: 178 },
  { x: 46, y: 172 },
  { x: 78, y: 156 },
  { x: 78, y: 172 },
  { x: 134, y: 164 },
  { x: 166, y: 176 },
  { x: 198, y: 158 },
  { x: 230, y: 182 },
]

const WATER = 'M0 204Q32 198 65 204T130 204T195 204T260 204V290H0Z'

const styles = StyleSheet.create({
  sky: {
    ...StyleSheet.absoluteFill,
    backgroundColor: nightSky,
  },
  // Larger than the card, so its edge stays out of sight when it moves.
  wholeLayer: {
    position: 'absolute',
    top: -20,
    bottom: -20,
    start: -20,
    end: -20,
  },
})
