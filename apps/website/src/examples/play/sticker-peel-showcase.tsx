import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  type PlacedSticker,
  StickerPeel,
  type StickerPlace,
} from 'touchmade/sticker-peel'

import copy from '@/copy/sticker-peel.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { portoStickers } from '@/examples/play/sticker-peel-art'

const pageStickers = portoStickers.slice(0, 5)

const firstPlaced: PlacedSticker[] = [
  { id: 'bridge', x: 0.83, y: 0.17, angle: 7 },
]

// The words fill the upper left of the page.
const placesBesideWords: StickerPlace[] = [
  'topRight',
  'right',
  'bottomLeft',
  'bottom',
  'bottomRight',
]

export function StickerPeelShowcase() {
  const [placed, setPlaced] = useState(firstPlaced)

  function clearPage() {
    setPlaced([])
  }

  return (
    <ShowcaseSheet>
      <StickerPeel
        freePlaces={placesBesideWords}
        onPlacedChange={setPlaced}
        placed={placed}
        stickers={pageStickers}
      >
        <View style={styles.page}>
          <View>
            <Text style={styles.title}>{copy.showcaseTitle}</Text>
            <Text style={styles.dates}>{copy.showcaseDates}</Text>
          </View>

          {copy.showcaseDays.map(function drawDay({ day, words }) {
            return (
              <View key={day} style={styles.day}>
                <Text style={styles.dayName}>{day}</Text>
                <Text style={styles.dayWords}>{words}</Text>
              </View>
            )
          })}
        </View>
      </StickerPeel>

      <View style={styles.footer}>
        <Text style={styles.count}>{writeCount(placed.length)}</Text>

        <Button
          disabled={placed.length == 0}
          entrance="none"
          label={copy.showcaseClear}
          onPress={clearPage}
          size="sm"
          variant="outline"
        />
      </View>
    </ShowcaseSheet>
  )
}

function writeCount(count: number) {
  if (count == 0) {
    return copy.showcaseHint
  }

  return `${count} ${copy.showcaseOf} ${pageStickers.length} ${copy.showcaseUsed}`
}

const styles = StyleSheet.create({
  page: {
    minHeight: 330,
    gap: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: design.sidebar,
  },
  title: {
    color: design.foreground,
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  dates: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 20,
  },
  day: {
    maxWidth: '62%',
    gap: 2,
  },
  dayName: {
    color: design.mutedForeground,
    fontSize: 12,
    fontWeight: '600',
  },
  dayWords: {
    color: design.foreground,
    fontSize: 14,
    lineHeight: 20,
  },
  footer: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  count: {
    flex: 1,
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
