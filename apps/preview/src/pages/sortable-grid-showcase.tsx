import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { SortableGrid } from 'touchmade/sortable-grid'

import copy from '@/copy/sortable-grid.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

import { CABIN_PHOTOS, drawCabinPhoto } from './sortable-grid-photos'

export function SortableGridShowcase() {
  const [photos, setPhotos] = useState(CABIN_PHOTOS.slice(0, 6))

  function addPhoto() {
    const nextPhoto = CABIN_PHOTOS.find(function isMissing(photo) {
      return photos.includes(photo) == false
    })

    if (nextPhoto != null) {
      setPhotos([...photos, nextPhoto])
    }
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <SortableGrid
        entrance="none"
        items={photos}
        label={copy.sampleLabel}
        maxItems={9}
        onAdd={addPhoto}
        onItemsChange={setPhotos}
        removable
        renderItem={drawCabinPhoto}
      />
    </ShowcaseSheet>
  )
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
