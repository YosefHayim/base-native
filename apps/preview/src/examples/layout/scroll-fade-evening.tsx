import { StyleSheet, View } from 'react-native'
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg'

// The colors at both ends, for the fade on a phone.
export const eveningColors = { start: '#d98f74', end: '#3f4468' }

export const eveningInk = '#ffffff'

// Stands in for a photo: a lake after sunset, so the background is different
// everywhere.
export function EveningPicture() {
  return (
    <View aria-hidden style={styles.picture}>
      <Svg
        height="100%"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 320 320"
        width="100%"
      >
        <Defs>
          <LinearGradient id="scroll-fade-sky" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={eveningColors.start} />
            <Stop offset="0.45" stopColor="#b96f78" />
            <Stop offset="0.72" stopColor="#8d6f94" />
            <Stop offset="1" stopColor={eveningColors.end} />
          </LinearGradient>
        </Defs>
        <Rect fill="url(#scroll-fade-sky)" height="320" width="320" />
        <Circle cx="222" cy="42" fill="#ffe3bd" opacity="0.9" r="18" />
        <Path
          d="M0 176 C46 140 78 150 118 164 S208 128 250 144 S302 152 320 140 V320 H0 Z"
          fill="#7d6489"
          opacity="0.75"
        />
        <Path
          d="M0 214 C58 184 96 206 148 200 S248 176 320 206 V320 H0 Z"
          fill="#574f78"
        />
        <Path d="M0 254 H320 V320 H0 Z" fill={eveningColors.end} />
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create({
  picture: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
})
