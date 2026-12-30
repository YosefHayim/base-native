import { StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

interface AppIconProps {
  name: string
  color: string
  side: number
}

const CORNER_SHARE = 0.235
const LETTER_SHARE = 0.56
const WHITE = '#ffffff'
const BLACK = '#000000'

// The first letter of the business on its color.
export function AppIcon({ name, color, side }: AppIconProps) {
  const letter = name.trim().slice(0, 1).toUpperCase()

  const iconSize = {
    width: side,
    height: side,
    borderRadius: side * CORNER_SHARE,
    backgroundColor: color,
  }

  const letterSize = { fontSize: side * LETTER_SHARE, lineHeight: side }

  return (
    <View style={[styles.icon, iconSize]}>
      <IconPattern />
      <Text style={[styles.letter, letterSize]}>{letter}</Text>
    </View>
  )
}

// Two waves of hair. They also stand behind the first screens of the app.
export function IconPattern() {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={styles.pattern}
      viewBox="0 0 100 100"
      width="100%"
    >
      <Path
        d="M-10 70C14 40 30 100 58 68S92 40 114 62V110H-10ZM-10 88C18 62 34 116 62 86S96 66 114 82V110H-10Z"
        fill={BLACK}
        fillOpacity={0.13}
      />
    </Svg>
  )
}

const styles = StyleSheet.create({
  icon: {
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
  pattern: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  letter: {
    color: WHITE,
    fontWeight: '700',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
})
