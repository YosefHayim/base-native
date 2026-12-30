import { StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { design } from 'touchmade/design'

import copy from '@/copy/menu-button.json'

const THREAD = [
  'M189.5 19.5L202.5 32.5C213.2 43.2 218 48.9 218 64',
  'V120C218 133.2 207.2 144 194 144H46C32.8 144 22 133.2 22 120',
  'V80C22 66.8 32.8 56 46 56H105.5C140 56 165.1 56.9 189.5 32.5L202.5 19.5',
].join('')

// The open menu, standing still.
export function MenuButtonCardPicture() {
  return (
    <View style={styles.stage}>
      <Svg height={156} viewBox="0 0 240 156" width={240}>
        <Path
          d={THREAD}
          fill="none"
          stroke={design.foreground}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
      </Svg>

      <Text style={styles.brand}>{copy.brand}</Text>

      <View style={styles.rows}>
        <Text style={styles.row}>{copy.treatments}</Text>
        <Text style={styles.row}>{copy.team}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    width: 240,
    alignSelf: 'center',
  },
  brand: {
    position: 'absolute',
    top: 16,
    start: 24,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '600',
  },
  rows: {
    position: 'absolute',
    top: 70,
    start: 40,
    gap: 12,
  },
  row: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '500',
    letterSpacing: -0.3,
  },
})
