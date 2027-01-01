import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { StickerPeel } from 'touchmade/sticker-peel'

import copy from '@/copy/sticker-peel.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { portoStickers } from '@/examples/play/sticker-peel-art'

const cutStickers = portoStickers.slice(2, 5)
const seaStickers = portoStickers.slice(2)
const plainStickers = portoStickers.slice(0, 2)

const bottleStickers = [
  { id: 'port', x: 0.24, y: 0.36, angle: -7 },
  { id: 'boat', x: 0.68, y: 0.56, angle: 5 },
]

const suitcaseStickers = [{ id: 'tile', x: 0.7, y: 0.5, angle: 8 }]

export function StickerPeelExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.contentNote} title={copy.contentTitle}>
        <ExampleCase api={copy.lidApi} name={copy.lidName} span="half">
          <StickerPeel defaultPlaced={bottleStickers} stickers={cutStickers}>
            <View style={styles.bottle}>
              <View style={styles.cap} />
              <View style={styles.body}>
                <Text style={styles.refill}>{copy.lidWords}</Text>
              </View>
            </View>
          </StickerPeel>
        </ExampleCase>

        <ExampleCase api={copy.maxApi} name={copy.maxName} span="half">
          <StickerPeel max={2} stickers={cutStickers}>
            <View style={[styles.page, styles.tallPage]}>
              <Text style={styles.title}>{copy.maxTitle}</Text>
              <Text style={styles.note}>{copy.maxNote}</Text>
            </View>
          </StickerPeel>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <StickerPeel size="sm" stickers={seaStickers}>
            <View style={styles.page}>
              <Text style={styles.note}>{copy.smallWords}</Text>
            </View>
          </StickerPeel>
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <StickerPeel
            defaultPlaced={suitcaseStickers}
            size="lg"
            stickers={plainStickers}
          >
            <View style={styles.page}>
              <Text style={styles.note}>{copy.largeWords}</Text>
            </View>
          </StickerPeel>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  page: {
    height: 160,
    gap: 4,
    padding: 16,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: design.sidebar,
  },
  tallPage: {
    height: 260,
  },
  bottle: {
    height: 260,
  },
  cap: {
    width: 96,
    height: 28,
    alignSelf: 'center',
    borderWidth: 9,
    borderBottomWidth: 0,
    borderColor: design.foreground,
    borderTopStartRadius: 16,
    borderTopEndRadius: 16,
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: 14,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 28,
    borderCurve: 'continuous',
    backgroundColor: design.secondary,
  },
  refill: {
    color: design.mutedForeground,
    fontSize: 12,
  },
  title: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  note: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
