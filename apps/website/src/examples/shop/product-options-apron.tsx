import { StyleSheet, View } from 'react-native'
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg'

interface ApronPictureProps {
  // Names the parts of the drawing, one name for each color.
  name: string
  cloth: string
  strap: string
}

// Stands in for the shop's own photo of the apron.
export function ApronPicture({ name, cloth, strap }: ApronPictureProps) {
  const foldsId = `apron-folds-${name}`
  const wallId = `apron-wall-${name}`

  return (
    <View style={styles.picture}>
      <Svg height="100%" viewBox="0 0 300 216" width="100%">
        <Defs>
          <LinearGradient id={wallId} x1="0" x2="1" y1="0" y2="1">
            <Stop offset="0" stopColor="#f3f1ec" />
            <Stop offset="1" stopColor="#dedad2" />
          </LinearGradient>
          <LinearGradient id={foldsId} x1="0" x2="1" y1="0" y2="0">
            <Stop offset="0" stopColor="#ffffff" stopOpacity="0.02" />
            <Stop offset="0.16" stopColor="#ffffff" stopOpacity="0.13" />
            <Stop offset="0.34" stopColor="#ffffff" stopOpacity="0.04" />
            <Stop offset="0.5" stopColor="#ffffff" stopOpacity="0.08" />
            <Stop offset="0.7" stopColor="#000000" stopOpacity="0.02" />
            <Stop offset="1" stopColor="#000000" stopOpacity="0.2" />
          </LinearGradient>
        </Defs>

        <Rect fill={`url(#${wallId})`} height="216" width="300" />

        <G fill="#3b342a" opacity="0.045">
          <Path d={APRON_OUTLINE} transform="translate(8 6)" />
          <Path d={APRON_OUTLINE} transform="translate(6 4.500)" />
          <Path d={APRON_OUTLINE} transform="translate(4 3)" />
          <Path d={APRON_OUTLINE} transform="translate(2 1.500)" />
        </G>

        <Path d={LEFT_TIE} {...tie} stroke={strap} />
        <Path d={RIGHT_TIE} {...tie} stroke={strap} />
        <Path d={NECK_LOOP} {...tie} stroke={strap} strokeWidth={5.5} />
        <Circle cx="150" cy="17" fill="#8d6f4c" r="6" />
        <Circle cx="148.4" cy="15.4" fill="#c9a77c" r="2.2" />

        <Path d={APRON_OUTLINE} fill={cloth} />
        <Path d={APRON_OUTLINE} fill={`url(#${foldsId})`} />

        <Path d={POCKET} fill="#000000" opacity="0.07" />
        <Path d={POCKET} {...stitch} />
        <Path d="M150 131v37" {...stitch} />
        <Path d="M124 56h52" {...stitch} />
        <Path d="M91 192h118" {...stitch} />

        <Rect fill="#b98a5a" height="9" rx="1.5" width="18" x="141" y="66" />
        <Path d="M144.500 70.500h11" stroke="#7c5630" strokeWidth="1" />
      </Svg>
    </View>
  )
}

const APRON_OUTLINE =
  'M121 50h58c2 25 12 44 35 52l4 90q0 8-8 8h-120q-8 0-8-8l4-90c23-8 33-27 35-52z'
const POCKET = 'M108 131h84v29q0 8-8 8h-68q-8 0-8-8z'
const NECK_LOOP = 'M124 52c0-20 12-37 26-37s26 17 26 37'
const LEFT_TIE = 'M87 104c-15 8-10 32-18 50'
const RIGHT_TIE = 'M213 104c15 10 8 40 17 58'

const tie = {
  fill: 'none',
  strokeLinecap: 'round',
  strokeWidth: 4,
} as const

const stitch = {
  fill: 'none',
  stroke: '#ffffff',
  strokeDasharray: '3 2.500',
  strokeOpacity: 0.42,
  strokeWidth: 0.9,
}

const styles = StyleSheet.create({
  picture: {
    width: '100%',
    aspectRatio: 300 / 216,
    overflow: 'hidden',
    borderRadius: 16,
    borderCurve: 'continuous',
  },
})
