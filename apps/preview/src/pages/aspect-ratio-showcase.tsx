import { AspectRatio } from 'base-native/aspect-ratio'
import { Button, type ButtonVariant } from 'base-native/button'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/aspect-ratio.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
        size="small"
        variant={pickVariant(crop.label == chosenCrop.label)}
      />
    )
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <AspectRatio entrance="none" ratio={chosenCrop.ratio} style={looks.photo}>
        <Image
          accessibilityLabel={copy.showcasePhotoLabel}
          source={{ uri: copy.showcasePhotoAddress }}
          style={looks.picture}
        />
      </AspectRatio>

      <View style={looks.crops}>{CROPS.map(showCropButton)}</View>
    </ShowcaseSheet>
  )
}

function pickVariant(isChosen: boolean): ButtonVariant {
  if (isChosen) {
    return 'primary'
  }

  return 'outline'
}

const looks = StyleSheet.create({
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  photo: {
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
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
