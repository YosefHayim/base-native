import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  AdjustedPhoto,
  ImagePicker,
  type PhotoAmounts,
} from 'touchmade/image-picker'

import copy from '@/copy/image-picker.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

const UNTOUCHED: PhotoAmounts = { light: 0, contrast: 0, color: 0, warmth: 0 }
const PHOTOS_OF_THE_PHONE = [copy.forest, copy.valley, copy.shore]

export function ImagePickerShowcase() {
  const [photoNumber, setPhotoNumber] = useState(0)
  const [amounts, setAmounts] = useState(UNTOUCHED)
  const [isSaved, setIsSaved] = useState(false)
  const photo = PHOTOS_OF_THE_PHONE[photoNumber % PHOTOS_OF_THE_PHONE.length]

  if (photo == null) {
    return null
  }

  function chooseAnother() {
    setPhotoNumber(photoNumber + 1)
    setAmounts(UNTOUCHED)
  }

  function savePhoto() {
    setIsSaved(true)
  }

  function editAgain() {
    setIsSaved(false)
  }

  if (isSaved) {
    return (
      <ShowcaseSheet view="saved">
        <AdjustedPhoto
          label={photo.label}
          source={{ uri: photo.uri }}
          style={styles.savedPhoto}
          value={amounts}
        />
        <EntryHeading line={copy.showcaseSaved} />
        <Button
          entrance="none"
          label={copy.showcaseEdit}
          onPress={editAgain}
          variant="outline"
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet view="edited">
      <EntryHeading line={copy.showcaseLine} />
      <ImagePicker
        defaultTool="light"
        entrance="none"
        key={photo.uri}
        label={photo.label}
        onChoosePhoto={chooseAnother}
        onValueChange={setAmounts}
        source={{ uri: photo.uri }}
        value={amounts}
      />
      <Button
        entrance="none"
        label={copy.showcaseSave}
        onPress={savePhoto}
        size="lg"
      />
    </ShowcaseSheet>
  )
}

interface EntryHeadingProps {
  line: string
}

function EntryHeading({ line }: EntryHeadingProps) {
  return (
    <View style={styles.heading}>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
      <Text style={styles.line}>{line}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  savedPhoto: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: design.radiusLarge,
  },
})
