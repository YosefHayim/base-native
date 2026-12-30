import { StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'

interface CallShadeProps {
  edge: 'top' | 'bottom'
}

// Keeps white words readable over a bright picture.
export function CallShade({ edge }: CallShadeProps) {
  if (edge == 'top') {
    return (
      <View style={[styles.shade, styles.top]}>
        <Svg height="100%" width="100%">
          <Defs>
            <LinearGradient id="call-shade-top" x1="0" x2="0" y1="0" y2="1">
              <Stop offset="0" stopColor={SHADE_COLOR} stopOpacity={0.6} />
              <Stop offset="1" stopColor={SHADE_COLOR} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect fill="url(#call-shade-top)" height="100%" width="100%" />
        </Svg>
      </View>
    )
  }

  return (
    <View style={[styles.shade, styles.bottom]}>
      <Svg height="100%" width="100%">
        <Defs>
          <LinearGradient id="call-shade-bottom" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={SHADE_COLOR} stopOpacity={0} />
            <Stop offset="1" stopColor={SHADE_COLOR} stopOpacity={0.7} />
          </LinearGradient>
        </Defs>
        <Rect fill="url(#call-shade-bottom)" height="100%" width="100%" />
      </Svg>
    </View>
  )
}

const SHADE_COLOR = '#000000'

const styles = StyleSheet.create({
  shade: {
    position: 'absolute',
    start: 0,
    end: 0,
    pointerEvents: 'none',
  },
  top: {
    top: 0,
    height: 190,
  },
  bottom: {
    bottom: 0,
    height: 260,
  },
})
