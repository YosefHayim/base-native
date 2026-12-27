import { AspectRatio } from 'base-native/aspect-ratio'
import { design } from 'base-native/design'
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
    backgroundColor: design.secondary,
    borderRadius: design.radiusMedium,
  },
  words: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '500',
  },
})
