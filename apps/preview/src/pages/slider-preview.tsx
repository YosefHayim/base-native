import { Slider } from 'base-native/slider'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/slider.json'

const sampleWidth = 240
const sampleThumb = 40

const looks = StyleSheet.create({
  sample: {
    width: sampleWidth,
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

function createStartingThumbs(): readonly number[] {
  return [sampleThumb]
}

export function SliderPreview() {
  const [thumbs, setThumbs] = useState(createStartingThumbs)

  function handleSliderChange(nextThumbs: readonly number[]) {
    setThumbs(nextThumbs)
  }

  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{copy.caption}</Text>
      <Slider onValueChange={handleSliderChange} value={thumbs} />
    </View>
  )
}
