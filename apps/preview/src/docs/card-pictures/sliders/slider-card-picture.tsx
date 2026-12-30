import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Slider } from 'touchmade/slider'

import copy from '@/copy/slider.json'

export function SliderCardPicture() {
  return (
    <View style={styles.plate}>
      <Text style={styles.caption}>{copy.caption}</Text>
      <Slider
        defaultValue={sliderThumbs}
        entrance="none"
        label={copy.volumeName}
      />
    </View>
  )
}

const sliderThumb = 40

const styles = StyleSheet.create({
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
