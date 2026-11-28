import { DirectionProvider } from 'base-native/direction'
import { theme } from 'base-native/theme'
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

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
  frame: {
    width: '100%',
    paddingVertical: theme.buttonPaddingSmall,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  line: {
    width: '100%',
    paddingHorizontal: theme.fieldPaddingHorizontal,
    color: theme.foreground,
    fontSize: theme.bodySize,
    textAlign: 'start',
  },
})
