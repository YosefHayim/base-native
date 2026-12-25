import { AspectRatio } from 'base-native/aspect-ratio'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

export function AspectRatioSample() {
  return (
    <AspectRatio entrance="none" ratio={wideFrameRatio} style={looks.frame}>
      <Text style={looks.words}>16:9</Text>
    </AspectRatio>
  )
}

const wideFrameRatio = 16 / 9
const aspectFrameWidth = 220

const looks = StyleSheet.create({
  frame: {
    width: aspectFrameWidth,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusMedium,
  },
  words: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
  },
})
