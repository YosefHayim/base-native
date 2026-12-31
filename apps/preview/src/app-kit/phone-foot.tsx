import { StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { useDesign } from 'touchmade/design-provider'

const FADE_ID = 'phone-foot-fade'

// What scrolls below the edge fades out before the home line, so the line never
// cuts through a picture.
export function PhoneFoot() {
  const { background } = useDesign()

  return (
    <View aria-hidden={true} pointerEvents="none" style={styles.foot}>
      <Svg height="100%" width="100%">
        <Defs>
          <LinearGradient id={FADE_ID} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={background} stopOpacity={0} />
            <Stop offset="0.6" stopColor={background} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${FADE_ID})`} height="100%" width="100%" />
      </Svg>
    </View>
  )
}

const styles = StyleSheet.create({
  foot: {
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: 0,
    height: 44,
  },
})
