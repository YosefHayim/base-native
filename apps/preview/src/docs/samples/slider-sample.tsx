import { design } from 'base-native/design'
import { Slider } from 'base-native/slider'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/slider.json'

export function SliderSample() {
  return (
    <View style={looks.plate}>
      <Text style={looks.caption}>{copy.caption}</Text>
      <Slider
        defaultValue={sliderThumbs}
        entrance="none"
        label={copy.volumeName}
      />
    </View>
  )
}

const sliderThumb = 40

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
    gap: design.captionGap,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
})

const sliderThumbs = [sliderThumb]
