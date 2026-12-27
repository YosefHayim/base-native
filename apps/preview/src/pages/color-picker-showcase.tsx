import {
  ColorPicker,
  ColorPickerField,
  ColorPickerFormats,
  ColorPickerHueSlider,
  ColorPickerReadout,
  ColorPickerSwatches,
} from 'base-native/color-picker'
import { design } from 'base-native/design'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/color-picker.json'

const formatLabels = {
  hex: copy.hexFormat,
  rgb: copy.rgbFormat,
  hsl: copy.hslFormat,
}

export function ColorPickerShowcase() {
  return (
    <View style={looks.stage}>
      <ColorPicker
        entrance="none"
        defaultValue={copy.showcaseStartingName}
        swatches={copy.showcaseSwatches}
      >
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <ColorPickerField />
        <ColorPickerSwatches
          caption={copy.showcaseCaption}
          layout="strip"
          size="md"
        />
        <ColorPickerHueSlider label={copy.hueLabel} />
        <ColorPickerFormats labels={formatLabels} />
        <ColorPickerReadout label={copy.colorLabel} />
      </ColorPicker>
    </View>
  )
}

const looks = StyleSheet.create({
  stage: {
    width: '100%',
    maxWidth: 320,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
})
