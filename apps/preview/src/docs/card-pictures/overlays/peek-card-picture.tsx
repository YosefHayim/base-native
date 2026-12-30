import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Peek } from 'touchmade/peek'

import copy from '@/copy/peek.json'

// Nobody points at a thumbnail, so this one draws the lens where it would be.
export function PeekCardPicture() {
  return (
    <View style={styles.frame}>
      <Peek label={copy.sampleLabel} textStyle={styles.words}>
        {copy.sampleWords}
      </Peek>

      <View style={styles.lens}>
        <Text style={styles.lensWords}>{copy.sampleLensWords}</Text>
      </View>
    </View>
  )
}

const LENS_SIDE = 84

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: {
    fontSize: 34,
    fontWeight: '600',
    letterSpacing: -1,
  },
  lens: {
    position: 'absolute',
    width: LENS_SIDE,
    height: LENS_SIDE,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: LENS_SIDE / 2,
    backgroundColor: design.card,
    boxShadow: design.panelShadow,
    pointerEvents: 'none',
  },
  lensWords: {
    color: design.foreground,
    fontSize: 38,
    fontWeight: '600',
    letterSpacing: -1,
  },
})
