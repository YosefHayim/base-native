import { useState } from 'react'
import { Image, StyleSheet, View } from 'react-native'
import { AspectRatio } from 'touchmade/aspect-ratio'
import { Button, type ButtonVariant } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/aspect-ratio.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

interface Crop {
  label: string
  ratio: number
}

const CROPS: readonly Crop[] = [
  { label: '1:1', ratio: 1 },
  { label: '4:3', ratio: 4 / 3 },
  { label: '16:9', ratio: 16 / 9 },
]

export function AspectRatioShowcase() {
  const [chosenCrop, setChosenCrop] = useState<Crop>({
    label: '4:3',
    ratio: 4 / 3,
  })

  function showCropButton(crop: Crop) {
    function chooseCrop() {
      setChosenCrop(crop)
    }

    return (
      <Button
        key={crop.label}
        label={crop.label}
        onPress={chooseCrop}
        size="sm"
        variant={pickVariant(crop.label == chosenCrop.label)}
      />
    )
  }

  return (
    <ShowcaseSheet>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <AspectRatio
        entrance="none"
        ratio={chosenCrop.ratio}
        style={styles.photo}
      >
        <Image
          accessibilityLabel={copy.showcasePhotoLabel}
          source={{ uri: copy.showcasePhotoAddress }}
          style={styles.picture}
        />
      </AspectRatio>

      <View style={styles.crops}>{CROPS.map(showCropButton)}</View>
    </ShowcaseSheet>
  )
}

function pickVariant(isChosen: boolean): ButtonVariant {
  if (isChosen) {
    return 'primary'
  }

  return 'outline'
}

const styles = StyleSheet.create({
  photo: {
    borderRadius: design.radiusLarge,
    backgroundColor: design.secondary,
  },
  picture: {
    width: '100%',
    height: '100%',
  },
  crops: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
})
