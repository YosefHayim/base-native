// How a color picker works. How it looks is in color-picker.tsx.
import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../../design/design-provider'
import { nameWithChoice } from '../../design/spoken-name'
import { useOwnValue } from '../../hooks/use-own-value'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import {
  type ColorChannels,
  type ColorFormat,
  formatColor,
  readRgbFromHsl,
} from './math'

export {
  type ColorChannels,
  formatColor,
  readRgbFromHsl,
} from './math'

export interface ColorSwatch extends ColorChannels {
  name: string
  hex: string
}

export interface ColorPickerProps {
  children: ReactNode
  // The chosen color, when the app keeps it.
  value?: ColorChannels
  // Name of the swatch it starts with. Without it, the first one.
  defaultValue?: string
  onValueChange?: (color: ColorChannels) => void
  swatches: readonly ColorSwatch[]
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface ColorFormatLabels {
  hex: string
  rgb: string
  hsl: string
}

interface ColorPickerShare {
  swatches: readonly ColorSwatch[]
  channels: ColorChannels
  colorFormat: ColorFormat
  chooseSwatch: (swatch: ColorSwatch) => void
  chooseFormat: (nextFormat: ColorFormat) => void
  chooseHue: (hue: number) => void
  chooseAlpha: (alpha: number) => void
}

interface FormatChoice {
  id: ColorFormat
  label: string
}

interface FormatLooks {
  style: StyleProp<ViewStyle>
  selectedStyle: StyleProp<ViewStyle>
  restingStyle: StyleProp<ViewStyle>
  textStyle: StyleProp<TextStyle>
  selectedTextStyle: StyleProp<TextStyle>
}

interface FormatButtonsProps extends FormatLooks {
  labels: ColorFormatLabels
}

interface FormatButtonProps extends FormatLooks {
  choice: FormatChoice
}

interface SwatchLooks {
  style: StyleProp<ViewStyle>
  chosenStyle: StyleProp<ViewStyle>
}

interface SwatchButtonProps extends SwatchLooks {
  swatch: ColorSwatch
}

interface ColorTextProps {
  label: string
  style: StyleProp<TextStyle>
}

const HUE_TOP = 360
const ALPHA_TOP = 100

const SharedColorPicker = createContext<ColorPickerShare | null>(null)

export function ColorPickerBox({
  children,
  value,
  defaultValue,
  onValueChange,
  swatches,
  style,
  entrance,
}: ColorPickerProps) {
  function createStartingChannels(): ColorChannels {
    if (value != null) {
      return value
    }

    const starting = readStartingSwatch(swatches, defaultValue)

    return readChannelsFromSwatch(starting)
  }

  const [channels, changeChannels] = useOwnValue(
    value,
    createStartingChannels,
    onValueChange,
  )
  const [colorFormat, setColorFormat] = useState<ColorFormat>('hex')

  function chooseSwatch(swatch: ColorSwatch) {
    changeChannels(readChannelsFromSwatch(swatch))
  }

  function chooseFormat(nextFormat: ColorFormat) {
    setColorFormat(nextFormat)
  }

  function chooseHue(hue: number) {
    const { saturation, lightness, alpha } = channels
    const { red, green, blue } = readRgbFromHsl(hue, saturation, lightness)

    changeChannels({ red, green, blue, hue, saturation, lightness, alpha })
  }

  function chooseAlpha(alpha: number) {
    changeChannels({ ...channels, alpha })
  }

  const share: ColorPickerShare = {
    swatches,
    channels,
    colorFormat,
    chooseSwatch,
    chooseFormat,
    chooseHue,
    chooseAlpha,
  }

  return (
    <Entrance preset={entrance} style={style}>
      <SharedColorPicker value={share}>{children}</SharedColorPicker>
    </Entrance>
  )
}

export function ColorPreview({ style }: { style: StyleProp<ViewStyle> }) {
  const share = useColorPicker()
  const chosenColor = formatColor(share.channels, 'hex')

  if (chosenColor == null) {
    throw new Error('hex color is missing')
  }

  return <View style={[{ backgroundColor: chosenColor }, style]} />
}

export function useHueSlider() {
  const share = useColorPicker()

  function handleHueChange(nextThumbs: readonly number[]) {
    const nextHue = nextThumbs[0]

    if (nextHue == null) {
      return
    }

    share.chooseHue(nextHue)
  }

  return {
    max: HUE_TOP,
    value: [share.channels.hue],
    onValueChange: handleHueChange,
  }
}

export function useAlphaSlider() {
  const share = useColorPicker()
  const alphaPercent = Math.round(share.channels.alpha * ALPHA_TOP)

  function handleAlphaChange(nextThumbs: readonly number[]) {
    const nextPercent = nextThumbs[0]

    if (nextPercent == null) {
      return
    }

    share.chooseAlpha(nextPercent / ALPHA_TOP)
  }

  return {
    max: ALPHA_TOP,
    value: [alphaPercent],
    onValueChange: handleAlphaChange,
  }
}

export function FormatButtons({ labels, ...looks }: FormatButtonsProps) {
  const choices: readonly FormatChoice[] = [
    { id: 'hex', label: labels.hex },
    { id: 'rgb', label: labels.rgb },
    { id: 'hsl', label: labels.hsl },
  ]

  return choices.map(function showFormatChoice(choice) {
    return <FormatButton {...looks} key={choice.id} choice={choice} />
  })
}

function FormatButton({
  choice,
  style,
  selectedStyle,
  restingStyle,
  textStyle,
  selectedTextStyle,
}: FormatButtonProps) {
  const share = useColorPicker()
  const isSelected = share.colorFormat == choice.id
  let fill = restingStyle
  let words = textStyle

  if (isSelected) {
    fill = selectedStyle
    words = selectedTextStyle
  }

  function handleFormatPress() {
    share.chooseFormat(choice.id)
  }

  return (
    <Pressable
      accessibilityLabel={choice.label}
      accessibilityRole="button"
      aria-selected={isSelected}
      onPress={handleFormatPress}
      style={[style, fill]}
    >
      <Text style={words}>{choice.label}</Text>
    </Pressable>
  )
}

export function ColorText({ label, style }: ColorTextProps) {
  const share = useColorPicker()
  const colorText = formatColor(share.channels, share.colorFormat)

  if (colorText == null) {
    throw new Error('color text is missing')
  }

  return (
    <Text accessibilityLabel={nameWithChoice(label, colorText)} style={style}>
      {colorText}
    </Text>
  )
}

export function SwatchButtons(looks: SwatchLooks) {
  const share = useColorPicker()

  return share.swatches.map(function showSwatch(swatch) {
    return <SwatchButton {...looks} key={swatch.name} swatch={swatch} />
  })
}

function SwatchButton({ swatch, style, chosenStyle }: SwatchButtonProps) {
  const design = useDesign()
  const share = useColorPicker()
  const isChosen = isSameColor(swatch, share.channels)

  function handleSwatchPress() {
    share.chooseSwatch(swatch)
  }

  return (
    <Pressable
      accessibilityLabel={swatch.name}
      accessibilityRole="button"
      aria-selected={isChosen}
      hitSlop={design.actionGap / 2}
      onPress={handleSwatchPress}
      style={[style, isChosen && chosenStyle, { backgroundColor: swatch.hex }]}
    />
  )
}

function useColorPicker(): ColorPickerShare {
  const share = useContext(SharedColorPicker)

  if (share == null) {
    throw new Error('color picker parts must sit inside ColorPicker')
  }

  return share
}

function readStartingSwatch(
  swatches: readonly ColorSwatch[],
  startingName = swatches[0]?.name,
): ColorSwatch {
  function hasStartingName(swatch: ColorSwatch) {
    return swatch.name == startingName
  }

  const starting = swatches.find(hasStartingName)

  if (starting == null) {
    throw new Error('color picker is missing its starting swatch')
  }

  return starting
}

function readChannelsFromSwatch(swatch: ColorSwatch): ColorChannels {
  return {
    red: swatch.red,
    green: swatch.green,
    blue: swatch.blue,
    hue: swatch.hue,
    saturation: swatch.saturation,
    lightness: swatch.lightness,
    alpha: swatch.alpha,
  }
}

function isSameColor(swatch: ColorSwatch, channels: ColorChannels) {
  return (
    swatch.red == channels.red &&
    swatch.green == channels.green &&
    swatch.blue == channels.blue &&
    swatch.alpha == channels.alpha
  )
}
