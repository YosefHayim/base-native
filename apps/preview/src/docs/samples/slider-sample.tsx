import { Slider } from 'base-native/slider'
import { theme } from 'base-native/theme'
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
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

const sliderThumbs = [sliderThumb]
