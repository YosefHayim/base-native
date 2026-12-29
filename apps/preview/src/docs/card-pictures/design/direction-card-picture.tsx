import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/direction.json'

export function DirectionCardPicture() {
  return (
    <View style={looks.plate}>
      <DirectionProvider entrance="none" style={looks.frame}>
        <Text style={looks.line}>{copy.sampleLine}</Text>
      </DirectionProvider>
    </View>
  )
}

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
  frame: {
    width: '100%',
    paddingVertical: design.buttonPaddingSmall,
    borderWidth: 1,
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
