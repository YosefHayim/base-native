import { StyleSheet, Text, View } from 'react-native'
import {
  ColorPicker,
  ColorPickerAlphaSlider,
  ColorPickerField,
  ColorPickerFormats,
  ColorPickerHueSlider,
  ColorPickerReadout,
  ColorPickerSwatches,
} from 'touchmade/color-picker'
import { design } from 'touchmade/design'

import copy from '@/copy/color-picker.json'

const formatLabels = {
  hex: copy.hexFormat,
  rgb: copy.rgbFormat,
  hsl: copy.hslFormat,
}

export function CalendarColor() {
  return (
    <ColorPicker
      defaultValue="Plum"
      entrance="none"
      style={styles.picker}
      swatches={copy.showcaseSwatches}
    >
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.calendarTitle}</Text>
        <Text style={styles.line}>{copy.calendarLine}</Text>
      </View>
      <ColorPickerSwatches caption={copy.calendarCaption} />
    </ColorPicker>
  )
}

export function MarkerColor() {
  return (
    <ColorPicker
      defaultValue="Lemon"
      entrance="none"
      style={styles.picker}
      swatches={copy.markerSwatches}
    >
      <Text style={styles.title}>{copy.markerTitle}</Text>
      <ColorPickerField style={styles.markerField} />
      <ColorPickerSwatches />
      <ColorPickerAlphaSlider label={copy.markerStrengthLabel} />
    </ColorPicker>
  )
}

export function LampColor() {
  return (
    <ColorPicker
      defaultValue={copy.lampSwatch.name}
      entrance="none"
      style={styles.picker}
      swatches={[copy.lampSwatch]}
    >
      <Text style={styles.title}>{copy.lampTitle}</Text>
      <ColorPickerField />
      <ColorPickerHueSlider label={copy.lampHueLabel} />
      <ColorPickerFormats labels={formatLabels} />
      <ColorPickerReadout label={copy.colorLabel} />
    </ColorPicker>
  )
}

const styles = StyleSheet.create({
  picker: {
    alignSelf: 'center',
  },
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
  markerField: {
    height: 44,
  },
})
