import { AspectRatio } from 'base-native/aspect-ratio'
import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'

const frameWidth = 240

const looks = StyleSheet.create({
  frame: {
    width: frameWidth,
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusMedium,
  },
})

export function AspectRatioPreview() {
  const wideFrameRatio = 16 / 9

  return <AspectRatio ratio={wideFrameRatio} style={looks.frame} />
}
