import { StickerPeel } from 'base-native/sticker-peel'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import { portoStickers } from '@/pages/sticker-peel-art'

const sampleStickers = portoStickers.slice(1, 4)
const samplePlaced = [{ id: 'boat', x: 0.68, y: 0.52, angle: 6 }]

export function StickerPeelSample() {
  return (
    <StickerPeel
      defaultPlaced={samplePlaced}
      size="sm"
      stickers={sampleStickers}
      style={looks.sample}
    >
      <View style={looks.page}>
        <View style={looks.title} />
        <View style={looks.line} />
        <View style={looks.line} />
      </View>
    </StickerPeel>
  )
}

const looks = StyleSheet.create({
  sample: {
    width: 212,
    alignSelf: 'center',
    gap: 10,
  },
  page: {
    height: 84,
    gap: 8,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: theme.background,
  },
  title: {
    width: 64,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.foreground,
  },
  line: {
    width: 88,
    height: 5,
    borderRadius: 3,
    backgroundColor: theme.border,
  },
})
