import { AspectRatio } from 'base-native/aspect-ratio'
import { theme } from 'base-native/theme'
import { StyleSheet } from 'react-native'

export function AspectRatioSample() {
  return (
    <AspectRatio entrance="none" ratio={wideFrameRatio} style={looks.frame} />
  )
}

const wideFrameRatio = 16 / 9

// Sixteen by nine at the narrow catalogue slot, so the box stays under 168.
const aspectFrameWidth = 180
const frameBorderWidth = 1

const looks = StyleSheet.create({
  frame: {
    width: aspectFrameWidth,
    backgroundColor: theme.background,
    borderWidth: frameBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
})
