import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { PhotoGrid } from 'base-native/photo-grid'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/photo-grid.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcase.title}</Text>
        <Text style={looks.line}>{pickLine(addedCount)}</Text>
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

const looks = StyleSheet.create({
  heading: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
