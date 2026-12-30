import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { StickerPeel } from 'touchmade/sticker-peel'

import { portoStickers } from '@/examples/play/sticker-peel-art'

const sampleStickers = portoStickers.slice(1, 4)
const samplePlaced = [{ id: 'boat', x: 0.68, y: 0.52, angle: 6 }]

export function StickerPeelCardPicture() {
  return (
    <StickerPeel
      defaultPlaced={samplePlaced}
      size="sm"
      stickers={sampleStickers}
      style={styles.sample}
    >
      <View style={styles.page}>
        <View style={styles.title} />
        <View style={styles.line} />
        <View style={styles.line} />
      </View>
    </StickerPeel>
  )
}

const styles = StyleSheet.create({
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
    borderColor: design.border,
    borderRadius: 14,
    borderCurve: 'continuous',
    backgroundColor: design.background,
  },
  title: {
    width: 64,
    height: 8,
    borderRadius: 4,
    backgroundColor: design.foreground,
  },
  line: {
    width: 88,
    height: 5,
    borderRadius: 3,
    backgroundColor: design.border,
  },
})
