import { design } from 'base-native/design'
import { DirectionProvider } from 'base-native/direction'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/direction.json'

export function DirectionSample() {
  return (
    <View style={looks.plate}>
      <DirectionProvider entrance="none" style={looks.frame}>
        <Text style={looks.line}>{copy.sampleLine}</Text>
      </DirectionProvider>
    </View>
  )
}

const frameBorderWidth = 1

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
  frame: {
    width: '100%',
    paddingVertical: design.buttonPaddingSmall,
    borderWidth: frameBorderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
  line: {
    width: '100%',
    paddingHorizontal: design.fieldPaddingHorizontal,
    color: design.foreground,
    fontSize: design.bodySize,
    textAlign: 'start',
  },
})
