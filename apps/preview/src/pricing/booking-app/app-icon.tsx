import { StyleSheet } from 'react-native'
import Svg, { Path } from 'react-native-svg'

const BLACK = '#000000'

// Two waves of hair. They stand behind the first screen of the app.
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
  pattern: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
})
