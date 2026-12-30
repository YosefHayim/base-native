import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { PhotoPile } from 'touchmade/photo-pile'

import copy from '@/copy/photo-pile.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { MADEIRA_PHOTOS } from '@/examples/play/photo-pile-showcase'

const walkPhotos = MADEIRA_PHOTOS.slice(0, 3)
const coastPhotos = MADEIRA_PHOTOS.slice(1, 6)
const eveningPhotos = MADEIRA_PHOTOS.slice(4)

export function PhotoPileExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.fanNote} title={copy.fanTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <PhotoPile items={walkPhotos} label={copy.smallLabel} size="sm" />
        </ExampleCase>

        <ExampleCase api={copy.fanApi} name={copy.fanName} span="half">
          <PhotoPile
            defaultSpread
            items={coastPhotos}
            label={copy.fanLabel}
            size="sm"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.openNote} title={copy.openTitle}>
        <ExampleCase api={copy.appApi} name={copy.appName} span="half">
          <EveningPile />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function EveningPile() {
  const [photoId, setPhotoId] = useState<string | null>(null)

  function showHarbour() {
    setPhotoId('harbour')
  }

  return (
    <View style={styles.stack}>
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

const styles = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: 12,
  },
})
