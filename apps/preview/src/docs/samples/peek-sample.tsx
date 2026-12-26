import { Peek } from 'base-native/peek'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/peek.json'

// Nobody points at a thumbnail, so this one draws the lens where it would be.
export function PeekSample() {
  return (
    <View style={looks.frame}>
      <Peek label={copy.sampleLabel} textStyle={looks.words}>
        {copy.sampleWords}
      </Peek>

      <View style={looks.lens}>
        <Text style={looks.lensWords}>{copy.sampleLensWords}</Text>
      </View>
    </View>
  )
}

const LENS_SIDE = 84

const looks = StyleSheet.create({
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
    borderColor: theme.border,
    borderRadius: LENS_SIDE / 2,
    backgroundColor: theme.card,
    boxShadow: theme.panelShadow,
    pointerEvents: 'none',
  },
  lensWords: {
    color: theme.foreground,
    fontSize: 38,
    fontWeight: '600',
    letterSpacing: -1,
  },
})
