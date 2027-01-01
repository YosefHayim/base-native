import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { PhotoGrid } from 'touchmade/photo-grid'

import copy from '@/copy/photo-grid.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

import { drawAlbumPhoto, HOLIDAY_ALBUM } from './photo-grid-album'

export function PhotoGridShowcase() {
  const [chosenIds, setChosenIds] = useState<string[]>([])
  const [isSelecting, setIsSelecting] = useState(false)
  const [addedCount, setAddedCount] = useState(0)

  function addToBook() {
    setAddedCount(addedCount + chosenIds.length)
    setChosenIds([])
    setIsSelecting(false)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcase.title}</ShowcaseTitle>
        <Text style={styles.line}>{pickLine(addedCount)}</Text>
      </View>

      <PhotoGrid
        height={400}
        label={copy.sampleLabel}
        onSelectingChange={setIsSelecting}
        onValueChange={setChosenIds}
        photos={HOLIDAY_ALBUM}
        renderPhoto={drawAlbumPhoto}
        selecting={isSelecting}
        value={chosenIds}
      />

      <Button
        disabled={chosenIds.length == 0}
        entrance="none"
        label={copy.showcase.add}
        onPress={addToBook}
      />
    </ShowcaseSheet>
  )
}

function pickLine(addedCount: number) {
  if (addedCount == 0) {
    return copy.showcase.hint
  }

  return `${copy.showcase.added}: ${addedCount}`
}

const styles = StyleSheet.create({
  heading: {
    gap: 4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
