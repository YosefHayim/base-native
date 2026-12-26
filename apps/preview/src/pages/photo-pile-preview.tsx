import { Button } from 'base-native/button'
import { PhotoPile } from 'base-native/photo-pile'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/photo-pile.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { MADEIRA_PHOTOS } from '@/pages/photo-pile-showcase'

const walkPhotos = MADEIRA_PHOTOS.slice(0, 3)
const coastPhotos = MADEIRA_PHOTOS.slice(1, 6)
const eveningPhotos = MADEIRA_PHOTOS.slice(4)

export function PhotoPilePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.fanNote} title={copy.fanTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <PhotoPile items={walkPhotos} label={copy.smallLabel} size="sm" />
        </SampleCase>

        <SampleCase api={copy.fanApi} name={copy.fanName} span="half">
          <PhotoPile
            defaultSpread
            items={coastPhotos}
            label={copy.fanLabel}
            size="sm"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.openNote} title={copy.openTitle}>
        <SampleCase api={copy.appApi} name={copy.appName} span="half">
          <EveningPile />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function EveningPile() {
  const [photoId, setPhotoId] = useState<string | null>(null)

  function showHarbour() {
    setPhotoId('harbour')
  }

  return (
    <View style={looks.stack}>
      <PhotoPile
        items={eveningPhotos}
        label={copy.appLabel}
        onValueChange={setPhotoId}
        size="sm"
        value={photoId}
      />
      <Button
        entrance="none"
        label={copy.appButton}
        onPress={showHarbour}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: 12,
  },
})
