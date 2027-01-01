import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { CroppedImage, ImageCropper } from 'touchmade/image-cropper'

import copy from '@/copy/image-cropper.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import {
  RIDGE_PHOTO_RATIO,
  RidgePhoto,
} from '@/examples/media/image-cropper-photo'

export function ImageCropperShowcase() {
  const [crop, setCrop] = useState(copy.showcaseCrop)
  const [isSaved, setIsSaved] = useState(false)

  function savePhoto() {
    setIsSaved(true)
  }

  function editAgain() {
    setIsSaved(false)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.person}>
        <CroppedImage
          label={copy.showcasePreview}
          photoRatio={RIDGE_PHOTO_RATIO}
          picture={<RidgePhoto />}
          shape="circle"
          style={styles.face}
          value={crop}
        />
        <View style={styles.words}>
          <Text style={styles.name}>{copy.showcaseName}</Text>
          <Text accessibilityLiveRegion="polite" style={styles.line}>
            {pickLine(isSaved)}
          </Text>
        </View>
      </View>

      <ImageCropper
        disabled={isSaved}
        words={{ photo: copy.showcasePhoto }}
        onValueChange={setCrop}
        photoRatio={RIDGE_PHOTO_RATIO}
        picture={<RidgePhoto />}
        shape="circle"
        value={crop}
      />

      <SaveButton isSaved={isSaved} onEdit={editAgain} onSave={savePhoto} />
    </ShowcaseSheet>
  )
}

interface SaveButtonProps {
  isSaved: boolean
  onSave: () => void
  onEdit: () => void
}

function SaveButton({ isSaved, onSave, onEdit }: SaveButtonProps) {
  if (isSaved) {
    return (
      <Button
        entrance="none"
        label={copy.showcaseEdit}
        onPress={onEdit}
        variant="outline"
      />
    )
  }

  return <Button entrance="none" label={copy.showcaseSave} onPress={onSave} />
}

function pickLine(isSaved: boolean) {
  if (isSaved) {
    return copy.showcaseSaved
  }

  return copy.showcaseLine
}

const styles = StyleSheet.create({
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  face: {
    width: 56,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
})
