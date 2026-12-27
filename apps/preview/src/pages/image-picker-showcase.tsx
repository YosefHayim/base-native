import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { ImagePicker } from 'base-native/image-picker'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/image-picker.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function ImagePickerShowcase() {
  const [isPublished, setIsPublished] = useState(false)

  function handlePublishPress() {
    setIsPublished(isPublished == false)
  }

  const publishLabel = pickPublishLabel(isPublished)

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcaseLine}</Text>
      </View>

      <ImagePicker entrance="none" labels={copy.labels} />

      <Button
        entrance="none"
        label={publishLabel}
        onPress={handlePublishPress}
      />
    </ShowcaseSheet>
  )
}

function pickPublishLabel(isPublished: boolean) {
  if (isPublished) {
    return copy.showcaseUnpublish
  }

  return copy.showcasePublish
}

const looks = StyleSheet.create({
  heading: {
    gap: 2,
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
  },
})
