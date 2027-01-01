import { StyleSheet, View } from 'react-native'
import {
  ColorPicker,
  ColorPickerField,
  ColorPickerFormats,
  ColorPickerHueSlider,
  ColorPickerReadout,
  ColorPickerSwatches,
} from 'touchmade/color-picker'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import copy from './words.json'

const formatLabels = {
  hex: copy.hexFormat,
  rgb: copy.rgbFormat,
  hsl: copy.hslFormat,
}

export function ColorPickerShowcase() {
  return (
    <View style={styles.stage}>
      <ColorPicker
        entrance="none"
        defaultValue={copy.showcaseStartingName}
        swatches={copy.showcaseSwatches}
      >
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <ColorPickerField />
        <ColorPickerSwatches caption={copy.showcaseCaption} />
        <ColorPickerHueSlider label={copy.hueLabel} />
        <ColorPickerFormats labels={formatLabels} />
        <ColorPickerReadout label={copy.colorLabel} />
      </ColorPicker>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    maxWidth: 320,
  },
})
