import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/scroll-fade.json'

// Scrolled a little, so both edges have more behind them.
const SEEN = [0.16, 0.72, 1, 0.72, 0.16]

export function ScrollFadeCardPicture() {
  return (
    <View aria-hidden style={styles.frame}>
      {copy.sampleRows.map(function drawRow(bread, place) {
        return (
          <View key={bread} style={[styles.row, { opacity: SEEN[place] ?? 1 }]}>
            <Text numberOfLines={1} style={styles.words}>
              {bread}
            </Text>
            <View style={styles.dot} />
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  frame: {
    width: 184,
  },
  row: {
    height: 27,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  words: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
  dot: {
    width: 26,
    height: 5,
    borderRadius: 3,
    backgroundColor: design.switchTrack,
  },
})
