import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Slider } from './slider'
import { Text } from './text'

export interface ColorSwatch extends ColorChannels {
  name: string
  hex: string
}

type SwatchLayout = 'grid' | 'strip'

type SwatchSize = 'sm' | 'md'

interface ColorPickerShare {
  swatches: readonly ColorSwatch[]
  channels: ColorChannels
  colorFormat: ColorFormat
  chosenName: string | null
  chooseSwatch: (swatch: ColorSwatch) => void
  chooseFormat: (nextFormat: ColorFormat) => void
  chooseHue: (hue: number) => void
  chooseAlpha: (alpha: number) => void
}

interface ColorPickerProps {
  children: ReactNode
  defaultValue: string
  swatches: readonly ColorSwatch[]
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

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

interface FormatChoice {
  id: ColorFormat
  label: string
}

interface ColorFormatLabels {
  hex: string
  rgb: string
  hsl: string
}

interface ColorPickerFormatsProps {
  labels: ColorFormatLabels
  style?: StyleProp<ViewStyle>
}

interface FormatChoiceButtonProps {
  choice: FormatChoice
}

interface ColorPickerReadoutProps {
  label: string
  style?: StyleProp<TextStyle>
}

interface ColorSwatchButtonProps {
  side: number
  swatch: ColorSwatch
}

interface SwatchCaptionProps {
  caption: string | null
}

interface ColorPickerSwatchesProps {
  caption: string | null
  layout: SwatchLayout
  size: SwatchSize
  style?: StyleProp<ViewStyle>
}

export function ColorPicker({
  children,
  defaultValue,
  swatches,
  style,
  entrance,
}: ColorPickerProps) {
  const looks = useLooks(describeLooks)

  function createStartingChannels(): ColorChannels {
    const starting = readStartingSwatch(swatches, defaultValue)

    return readChannelsFromSwatch(starting)
  }

  const [channels, setChannels] = useState(createStartingChannels)
  const [colorFormat, setColorFormat] = useState<ColorFormat>('hex')
  const [chosenName, setChosenName] = useState<string | null>(defaultValue)

  function chooseSwatch(swatch: ColorSwatch) {
    setChosenName(swatch.name)
    setChannels(readChannelsFromSwatch(swatch))
  }

  function chooseFormat(nextFormat: ColorFormat) {
    setColorFormat(nextFormat)
  }

  function chooseHue(hue: number) {
    function replaceHue(current: ColorChannels): ColorChannels {
      const rgb = readRgbFromHsl(hue, current.saturation, current.lightness)

      return {
        red: rgb.red,
        green: rgb.green,
        blue: rgb.blue,
        hue,
        saturation: current.saturation,
        lightness: current.lightness,
        alpha: current.alpha,
      }
    }

    setChosenName(null)
    setChannels(replaceHue)
  }

  function chooseAlpha(alpha: number) {
    function replaceAlpha(current: ColorChannels): ColorChannels {
      return {
        red: current.red,
        green: current.green,
        blue: current.blue,
        hue: current.hue,
        saturation: current.saturation,
        lightness: current.lightness,
        alpha,
      }
    }

    setChosenName(null)
    setChannels(replaceAlpha)
  }

  const share: ColorPickerShare = {
    swatches,
    channels,
    colorFormat,
    chosenName,
    chooseSwatch,
    chooseFormat,
    chooseHue,
    chooseAlpha,
  }

  return (
    <Entrance preset={entrance} style={[looks.picker, style]}>
      <sharedColorPicker.Provider value={share}>
        {children}
      </sharedColorPicker.Provider>
    </Entrance>
  )
}

export function ColorPickerField({ style }: ColorPickerFieldProps) {
  const looks = useLooks(describeLooks)
  const share = useColorPicker()
  const swatchColor = readFieldColor(share.channels)

  return <View style={[looks.field, { backgroundColor: swatchColor }, style]} />
}

export function ColorPickerHueSlider({
  label,
  style,
}: ColorPickerHueSliderProps) {
  const looks = useLooks(describeLooks)
  const share = useColorPicker()
  const hueTop = 360
  const hueThumbs = [share.channels.hue]

  function handleHueChange(nextThumbs: readonly number[]) {
    const nextHue = nextThumbs[0]

    const isHueMissing = nextHue == null

    if (isHueMissing) {
      return
    }

    share.chooseHue(nextHue)
  }

  return (
    <View style={[looks.sliderBlock, style]}>
      <Text style={looks.sliderLabel}>{label}</Text>
      <Slider
        label={label}
        max={hueTop}
        onValueChange={handleHueChange}
        value={hueThumbs}
      />
    </View>
  )
}

export function ColorPickerAlphaSlider({
  label,
  style,
}: ColorPickerAlphaSliderProps) {
  const looks = useLooks(describeLooks)
  const share = useColorPicker()
  const alphaTop = 100
  const alphaPercent = Math.round(share.channels.alpha * alphaTop)
  const alphaThumbs = [alphaPercent]

  function handleAlphaChange(nextThumbs: readonly number[]) {
    const nextPercent = nextThumbs[0]

    const isPercentMissing = nextPercent == null

    if (isPercentMissing) {
      return
    }

    const nextAlpha = nextPercent / alphaTop

    share.chooseAlpha(nextAlpha)
  }

  return (
    <View style={[looks.sliderBlock, style]}>
      <Text style={looks.sliderLabel}>{label}</Text>
      <Slider
        label={label}
        max={alphaTop}
        onValueChange={handleAlphaChange}
        value={alphaThumbs}
      />
    </View>
  )
}

function FormatChoiceButton({ choice }: FormatChoiceButtonProps) {
  const looks = useLooks(describeLooks)
  const share = useColorPicker()

  function handleFormatPress() {
    share.chooseFormat(choice.id)
  }

  const isSelected = share.colorFormat == choice.id
  const formatLook = pickFormatLook(isSelected, looks)
  const formatText = pickFormatText(isSelected, looks)

  return (
    <Pressable
      accessibilityLabel={choice.label}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      onPress={handleFormatPress}
      style={[looks.formatChoice, formatLook]}
    >
      <Text style={formatText}>{choice.label}</Text>
    </Pressable>
  )
}

export function ColorPickerFormats({ labels, style }: ColorPickerFormatsProps) {
  const looks = useLooks(describeLooks)
  const choices: readonly FormatChoice[] = [
    { id: 'hex', label: labels.hex },
    { id: 'rgb', label: labels.rgb },
    { id: 'hsl', label: labels.hsl },
  ]

  function showFormatChoice(choice: FormatChoice) {
    return <FormatChoiceButton key={choice.id} choice={choice} />
  }

  return (
    <View style={[looks.formatRow, style]}>
      {choices.map(showFormatChoice)}
    </View>
  )
}

export function ColorPickerReadout({ label, style }: ColorPickerReadoutProps) {
  const looks = useLooks(describeLooks)
  const share = useColorPicker()
  const colorText = formatColor(share.channels, share.colorFormat)

  const isMissingText = colorText == null

  if (isMissingText) {
    throw new Error('color text is missing')
  }

  return (
    <Text accessibilityLabel={label} style={[looks.readout, style]}>
      {colorText}
    </Text>
  )
}

function ColorSwatchButton({ side, swatch }: ColorSwatchButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const share = useColorPicker()

  function handleSwatchPress() {
    share.chooseSwatch(swatch)
  }

  const isChosen = share.chosenName == swatch.name
  const swatchColor = swatch.hex
  const frame = pickSwatchFrame(isChosen, design)

  return (
    <Pressable
      accessibilityLabel={swatch.name}
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen }}
      onPress={handleSwatchPress}
      style={[
        looks.swatch,
        frame,
        {
          width: side,
          height: side,
          backgroundColor: swatchColor,
        },
      ]}
    />
  )
}

function SwatchCaption({ caption }: SwatchCaptionProps) {
  const looks = useLooks(describeLooks)
  const isCaptionMissing = caption == null

  if (isCaptionMissing) {
    return null
  }

  return <Text style={looks.caption}>{caption}</Text>
}

export function ColorPickerSwatches({
  caption,
  layout,
  size,
  style,
}: ColorPickerSwatchesProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const share = useColorPicker()
  const side = readSwatchSide(size, design)
  const flowLook = pickSwatchFlow(layout, looks)

  function showSwatch(swatch: ColorSwatch) {
    return <ColorSwatchButton key={swatch.name} side={side} swatch={swatch} />
  }

  return (
    <View style={[looks.swatchBlock, style]}>
      <SwatchCaption caption={caption} />
      <View style={flowLook}>{share.swatches.map(showSwatch)}</View>
    </View>
  )
}

const frameBorderWidth = 1
const fieldHeight = 96
const pickerWidth = 320

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    picker: {
      alignSelf: 'flex-start',
      flexDirection: 'column',
      width: '100%',
      maxWidth: pickerWidth,
      gap: design.dialogGap,
      padding: design.dialogPadding,
      backgroundColor: design.background,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderWidth: frameBorderWidth,
    },
    field: {
      alignSelf: 'stretch',
      height: fieldHeight,
      borderRadius: design.radiusLarge,
      borderWidth: frameBorderWidth,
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
      borderWidth: frameBorderWidth,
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
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: design.actionGap,
    },
    strip: {
      flexDirection: 'row',
      gap: design.actionGap,
    },
    swatch: {
      borderRadius: design.radiusMedium,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function useColorPicker(): ColorPickerShare {
  const share = useContext(sharedColorPicker)

  const isMissingShare = share == null

  if (isMissingShare) {
    throw new Error('color picker parts must sit inside ColorPicker')
  }

  return share
}

function readStartingSwatch(
  swatches: readonly ColorSwatch[],
  startingName: string,
): ColorSwatch {
  function hasStartingName(swatch: ColorSwatch) {
    return swatch.name == startingName
  }

  const starting = swatches.find(hasStartingName)

  const isMissing = starting == null

  if (isMissing) {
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

function readFieldColor(channels: ColorChannels): string {
  const filled = formatColor(channels, 'hex')

  const isMissingFill = filled == null

  if (isMissingFill) {
    throw new Error('hex color is missing')
  }

  return filled
}

function readSwatchSide(size: SwatchSize, design: Design): number {
  switch (size) {
    case 'sm':
      return design.controlHeightExtraSmall

    case 'md':
      return design.controlHeight
  }
}

function pickSwatchFlow(
  flow: SwatchLayout,
  looks: Looks,
): StyleProp<ViewStyle> {
  switch (flow) {
    case 'grid':
      return looks.grid

    case 'strip':
      return looks.strip
  }
}

function pickSwatchFrame(isChosen: boolean, design: Design): ViewStyle {
  const chosenRingWidth = 2

  // The ring sits outside the swatch, so it also shows around a black one.
  if (isChosen) {
    return {
      borderWidth: frameBorderWidth,
      borderColor: design.border,
      outlineStyle: 'solid',
      outlineWidth: chosenRingWidth,
      outlineOffset: chosenRingWidth,
      outlineColor: design.primary,
    }
  }

  return {
    borderWidth: frameBorderWidth,
    borderColor: design.border,
  }
}

function pickFormatLook(
  isSelected: boolean,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isMarked = isSelected

  if (isMarked) {
    return looks.formatSelected
  }

  return looks.formatResting
}

function pickFormatText(
  isSelected: boolean,
  looks: Looks,
): StyleProp<TextStyle> {
  const isMarked = isSelected

  if (isMarked) {
    return looks.formatTextSelected
  }

  return looks.formatTextResting
}

const sharedColorPicker = createContext<ColorPickerShare | null>(null)

const CHANNEL_TOP = 255

export interface ColorChannels {
  red: number
  green: number
  blue: number
  hue: number
  saturation: number
  lightness: number
  alpha: number
}

type ColorFormat = 'hex' | 'rgb' | 'hsl'

interface RgbChannels {
  red: number
  green: number
  blue: number
}

function isOpaque(channels: ColorChannels): boolean {
  return channels.alpha == 1
}

function readHexPair(channel: number): string {
  const byte = Math.round(channel)
  const pair = byte.toString(16).toUpperCase()
  const hexPairLength = 2

  const isShort = pair.length < hexPairLength

  if (isShort) {
    return `0${pair}`
  }

  return pair
}

function readHexColor(channels: ColorChannels): string {
  const redPair = readHexPair(channels.red)
  const greenPair = readHexPair(channels.green)
  const bluePair = readHexPair(channels.blue)

  const opaque = isOpaque(channels)

  if (opaque) {
    return `#${redPair}${greenPair}${bluePair}`
  }

  const alphaScale = channels.alpha * CHANNEL_TOP
  const alphaByte = Math.round(alphaScale)
  const alphaPair = readHexPair(alphaByte)

  return `#${redPair}${greenPair}${bluePair}${alphaPair}`
}

function readRgbColor(channels: ColorChannels): string {
  const red = Math.round(channels.red)
  const green = Math.round(channels.green)
  const blue = Math.round(channels.blue)

  const opaque = isOpaque(channels)

  if (opaque) {
    return `rgb(${red}, ${green}, ${blue})`
  }

  return `rgba(${red}, ${green}, ${blue}, ${channels.alpha})`
}

function readHslColor(channels: ColorChannels): string {
  const hue = Math.round(channels.hue)
  const saturation = Math.round(channels.saturation)
  const lightness = Math.round(channels.lightness)

  const opaque = isOpaque(channels)

  if (opaque) {
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`
  }

  return `hsla(${hue}, ${saturation}%, ${lightness}%, ${channels.alpha})`
}

export function formatColor(
  channels: ColorChannels,
  format: string,
): string | null {
  const isHex = format == 'hex'

  if (isHex) {
    return readHexColor(channels)
  }

  const isRgb = format == 'rgb'

  if (isRgb) {
    return readRgbColor(channels)
  }

  const isHsl = format == 'hsl'

  if (isHsl) {
    return readHslColor(channels)
  }

  return null
}

function readWrappedHue(hue: number): number {
  const fullCircle = 360
  const turns = Math.floor(hue / fullCircle)
  const spun = turns * fullCircle

  return hue - spun
}

function readSectorRgb(
  sector: number,
  chroma: number,
  second: number,
): RgbChannels {
  const isSectorZero = sector == 0

  if (isSectorZero) {
    return { red: chroma, green: second, blue: 0 }
  }

  const isSectorOne = sector == 1

  if (isSectorOne) {
    return { red: second, green: chroma, blue: 0 }
  }

  const isSectorTwo = sector == 2

  if (isSectorTwo) {
    return { red: 0, green: chroma, blue: second }
  }

  const isSectorThree = sector == 3

  if (isSectorThree) {
    return { red: 0, green: second, blue: chroma }
  }

  const isSectorFour = sector == 4

  if (isSectorFour) {
    return { red: second, green: 0, blue: chroma }
  }

  return { red: chroma, green: 0, blue: second }
}

function readGrayLevel(lightness: number): number {
  const percentScale = 100
  const lightnessShare = lightness / percentScale

  return Math.round(lightnessShare * CHANNEL_TOP)
}

export function readRgbFromHsl(
  hue: number,
  saturation: number,
  lightness: number,
): RgbChannels {
  const isGray = saturation == 0

  if (isGray) {
    const grayLevel = readGrayLevel(lightness)

    return { red: grayLevel, green: grayLevel, blue: grayLevel }
  }

  const percentScale = 100
  const saturationShare = saturation / percentScale
  const lightnessShare = lightness / percentScale
  const doubledLightness = lightnessShare * 2
  const lightnessDistance = Math.abs(doubledLightness - 1)

  const chroma = (1 - lightnessDistance) * saturationShare
  const wrappedHue = readWrappedHue(hue)
  const degreesPerSector = 60
  const hueInSectors = wrappedHue / degreesPerSector
  const pairedSector = hueInSectors % 2

  const sectorDistance = Math.abs(pairedSector - 1)
  const second = chroma * (1 - sectorDistance)
  const halfChroma = chroma / 2
  const matchLight = lightnessShare - halfChroma
  const sectorCount = 6

  const wholeSectors = Math.floor(hueInSectors)
  const sector = wholeSectors % sectorCount
  const fraction = readSectorRgb(sector, chroma, second)
  const redShare = fraction.red + matchLight
  const greenShare = fraction.green + matchLight

  const blueShare = fraction.blue + matchLight

  return {
    red: Math.round(redShare * CHANNEL_TOP),
    green: Math.round(greenShare * CHANNEL_TOP),
    blue: Math.round(blueShare * CHANNEL_TOP),
  }
}

prepareLooks(describeLooks)
