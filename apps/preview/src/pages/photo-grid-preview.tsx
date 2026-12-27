import { design } from 'base-native/design'
import { PhotoGrid, type PhotoGridPhoto } from 'base-native/photo-grid'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/photo-grid.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { createAlbum, drawAlbumPhoto, HOLIDAY_ALBUM } from './photo-grid-album'

const YEARS_OF_PHOTOS = createAlbum({
  firstDay: Date.UTC(2027, 0, 4),
  photosEachDay: Array.from({ length: 160 }, function countPhotos(_day, index) {
    return 15 + ((index * 7) % 21)
  }),
})

export function PhotoGridPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.openNote} title={copy.openTitle}>
        <SampleCase api={copy.openApi} name={copy.openName} span="half">
          <OpeningGrid />
        </SampleCase>

        <SampleCase api={copy.pickApi} name={copy.pickName} span="half">
          <PhotoGrid
            defaultColumns={2}
            defaultSelecting
            defaultValue={FIRST_CHOICE}
            height={320}
            label={copy.sampleLabel}
            photos={HOLIDAY_ALBUM}
            renderPhoto={drawAlbumPhoto}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.manyNote} title={copy.manyTitle}>
        <SampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <PhotoGrid
            defaultColumns={8}
            height={420}
            label={copy.sampleLabel}
            photos={YEARS_OF_PHOTOS}
            renderPhoto={drawAlbumPhoto}
          />
        </SampleCase>

        <SampleCase api={copy.bareApi} name={copy.bareName} span="half">
          <PhotoGrid
            columnChoices={BARE_COLUMNS}
            defaultColumns={4}
            height={420}
            label={copy.sampleLabel}
            photos={HOLIDAY_ALBUM}
            renderPhoto={drawAlbumPhoto}
            tools={false}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function OpeningGrid() {
  const [openWords, setOpenWords] = useState(copy.openPrompt)

  function openPhoto(photo: PhotoGridPhoto) {
    setOpenWords(photo.label)
  }

  return (
    <View style={looks.opening}>
      <PhotoGrid
        height={280}
        label={copy.sampleLabel}
        onPhotoPress={openPhoto}
        photos={HOLIDAY_ALBUM}
        renderPhoto={drawAlbumPhoto}
      />
      <Text style={looks.line}>{openWords}</Text>
    </View>
  )
}

const FIRST_CHOICE = ['0-1', '0-2']
const BARE_COLUMNS = [3, 4, 6]

const looks = StyleSheet.create({
  opening: {
    width: '100%',
    gap: 12,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
