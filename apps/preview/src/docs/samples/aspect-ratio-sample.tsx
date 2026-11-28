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

const looks = StyleSheet.create({
  frame: {
    width: 180,
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
})
