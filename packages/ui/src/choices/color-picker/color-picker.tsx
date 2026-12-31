import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Slider } from '../sliders/slider'
import { Text } from '../words-and-labels/text'
import {
  type ColorFormatLabels,
  ColorPickerBox,
  type ColorPickerProps,
  ColorPreview,
  ColorText,
  FormatButtons,
  SwatchButtons,
  useAlphaSlider,
  useHueSlider,
} from './color-picker-parts'

export {
  type ColorChannels,
  type ColorSwatch,
  formatColor,
  readRgbFromHsl,
} from './color-picker-parts'

interface ColorPickerFieldProps {
  style?: StyleProp<ViewStyle>
}

interface ColorPickerHueSliderProps {
  label: string
  style?: StyleProp<ViewStyle>
}

interface ColorPickerAlphaSliderProps {
  label: string
  style?: StyleProp<ViewStyle>
}

interface ColorPickerFormatsProps {
  labels: ColorFormatLabels
  style?: StyleProp<ViewStyle>
}

interface ColorPickerReadoutProps {
  label: string
  style?: StyleProp<TextStyle>
}

interface ColorPickerSwatchesProps {
  caption?: string | null
  style?: StyleProp<ViewStyle>
}

export function ColorPicker({ style, ...settings }: ColorPickerProps) {
  const styles = useStyles(createStyles)

  return <ColorPickerBox {...settings} style={[styles.picker, style]} />
}

// The big field that is filled with the chosen color.
export function ColorPickerField({ style }: ColorPickerFieldProps) {
  const styles = useStyles(createStyles)

  return <ColorPreview style={[styles.field, style]} />
}

export function ColorPickerHueSlider({
  label,
  style,
}: ColorPickerHueSliderProps) {
  const styles = useStyles(createStyles)
  const hueSlider = useHueSlider()

  return (
    <View style={[styles.sliderBlock, style]}>
      <Text style={styles.sliderLabel}>{label}</Text>
      <Slider {...hueSlider} label={label} />
    </View>
  )
}

export function ColorPickerAlphaSlider({
  label,
  style,
}: ColorPickerAlphaSliderProps) {
  const styles = useStyles(createStyles)
  const alphaSlider = useAlphaSlider()

  return (
    <View style={[styles.sliderBlock, style]}>
      <Text style={styles.sliderLabel}>{label}</Text>
      <Slider {...alphaSlider} label={label} />
    </View>
  )
}

// The buttons that choose between hex, rgb and hsl.
export function ColorPickerFormats({ labels, style }: ColorPickerFormatsProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.formatRow, style]}>
      <FormatButtons
        labels={labels}
        style={styles.formatChoice}
        selectedStyle={styles.formatSelected}
        restingStyle={styles.formatResting}
        textStyle={styles.formatTextResting}
        selectedTextStyle={styles.formatTextSelected}
      />
    </View>
  )
}

export function ColorPickerReadout({ label, style }: ColorPickerReadoutProps) {
  const styles = useStyles(createStyles)

  return <ColorText label={label} style={[styles.readout, style]} />
}

export function ColorPickerSwatches({
  caption,
  style,
}: ColorPickerSwatchesProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.swatchBlock, style]}>
      {caption != null && <Text style={styles.caption}>{caption}</Text>}
      <View style={styles.swatches}>
        <SwatchButtons
          style={styles.swatch}
          chosenStyle={styles.chosenSwatch}
        />
      </View>
    </View>
  )
}

const FIELD_HEIGHT = 96
const PICKER_WIDTH = 320
const CHOSEN_RING_WIDTH = 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    picker: {
      alignSelf: 'flex-start',
      flexDirection: 'column',
      width: '100%',
      maxWidth: PICKER_WIDTH,
      gap: design.dialogGap,
      padding: design.dialogPadding,
      backgroundColor: design.background,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      borderWidth: 1,
    },
    field: {
      alignSelf: 'stretch',
      height: FIELD_HEIGHT,
      borderRadius: design.radiusLarge,
      borderWidth: 1,
      borderColor: design.border,
    },
    sliderBlock: {
      gap: design.captionGap,
    },
    sliderLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    formatRow: {
      flexDirection: 'row',
      gap: design.actionGap,
    },
    formatChoice: {
      paddingHorizontal: design.buttonPaddingSmall,
      paddingVertical: design.captionGap,
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      borderColor: design.border,
    },
    formatSelected: {
      backgroundColor: design.secondary,
    },
    formatResting: {
      backgroundColor: design.background,
    },
    formatTextSelected: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    formatTextResting: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    readout: {
      color: design.foreground,
      fontSize: design.bodySize,
    },
    swatchBlock: {
      gap: design.captionGap,
    },
    caption: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    swatches: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
    },
    swatch: {
      width: design.controlHeight,
      height: design.controlHeight,
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      borderColor: design.border,
    },
    // The ring sits outside the swatch, so it also shows around a black one.
    chosenSwatch: {
      outlineStyle: 'solid',
      outlineWidth: CHOSEN_RING_WIDTH,
      outlineOffset: CHOSEN_RING_WIDTH,
      outlineColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
