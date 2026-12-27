import { useState } from 'react'
import {
  Image,
  type ImageResizeMode,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button, type ButtonVariant } from './button'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Slider } from './slider'
import { Text } from './text'

type ImageFillMode = (typeof fillModes)[number]

type AdjustmentKey = (typeof adjustmentOrder)[number]

interface ImageAdjustments {
  exposure: number
  contrast: number
  saturation: number
  temperature: number
  tint: number
  highlights: number
  shadows: number
}

interface ImagePickerLabels {
  choose: string
  sampleUrl: string
  photoLabel: string
  fill: string
  fit: string
  crop: string
  tile: string
  rotate: string
  degreeMark: string
  exposure: string
  contrast: string
  saturation: string
  temperature: string
  tint: string
  highlights: string
  shadows: string
}

interface ImagePickerProps {
  labels: ImagePickerLabels
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FillModeButtonProps {
  mode: ImageFillMode
  label: string
  isChosen: boolean
  onChoose: (mode: ImageFillMode) => void
}

interface ImageAdjustmentProps {
  adjustmentKey: AdjustmentKey
  adjustmentName: string
  amount: number
  onAmountChange: (adjustmentKey: AdjustmentKey, amount: number) => void
}

type TurnLook =
  | Looks['turnUpright']
  | Looks['turnRight']
  | Looks['turnHalf']
  | Looks['turnThreeQuarter']

function FillModeButton({
  mode,
  label,
  isChosen,
  onChoose,
}: FillModeButtonProps) {
  function handleFillPress() {
    onChoose(mode)
  }

  const variant = pickModeVariant(isChosen)

  return (
    <Button
      label={label}
      onPress={handleFillPress}
      size="sm"
      variant={variant}
    />
  )
}

function ImageAdjustment({
  adjustmentKey,
  adjustmentName,
  amount,
  onAmountChange,
}: ImageAdjustmentProps) {
  const looks = useLooks(describeLooks)
  const lowestAdjustment = -100
  const highestAdjustment = 100

  function handleSliderChange(nextThumbs: readonly number[]) {
    const nextAmount = nextThumbs[0]
    const isMissing = nextAmount == null

    if (isMissing) {
      return
    }

    onAmountChange(adjustmentKey, nextAmount)
  }

  const shownAmount = String(amount)
  const thumbs = [amount]

  return (
    <View style={looks.adjustment}>
      <View style={looks.adjustmentHeading}>
        <Text style={looks.adjustmentName}>{adjustmentName}</Text>
        <Text style={looks.adjustmentAmount}>{shownAmount}</Text>
      </View>

      <Slider
        label={adjustmentName}
        max={highestAdjustment}
        min={lowestAdjustment}
        onValueChange={handleSliderChange}
        value={thumbs}
      />
    </View>
  )
}

export function ImagePicker({ labels, style, entrance }: ImagePickerProps) {
  const looks = useLooks(describeLooks)
  const neutralAdjustments = createNeutralAdjustments()
  const [pictureUri, setPictureUri] = useState(labels.sampleUrl)
  const [quarterTurn, setQuarterTurn] = useState<QuarterTurn>(uprightDegrees)
  const [fillMode, setFillMode] = useState<ImageFillMode>('fill')
  const [adjustments, setAdjustments] = useState(neutralAdjustments)

  function handleChoosePress() {
    setPictureUri(labels.sampleUrl)
  }

  function handleRotatePress() {
    const turned = nextQuarterTurn(quarterTurn)

    setQuarterTurn(turned)
  }

  function chooseFillMode(mode: ImageFillMode) {
    setFillMode(mode)
  }

  function changeAdjustment(adjustmentKey: AdjustmentKey, amount: number) {
    function replaceAmount(previous: ImageAdjustments): ImageAdjustments {
      return replaceAdjustment(previous, adjustmentKey, amount)
    }

    setAdjustments(replaceAmount)
  }

  function showFillMode(mode: ImageFillMode) {
    const modeLabel = readFillLabel(mode, labels)
    const isChosen = mode == fillMode

    return (
      <FillModeButton
        isChosen={isChosen}
        key={mode}
        label={modeLabel}
        mode={mode}
        onChoose={chooseFillMode}
      />
    )
  }

  function showAdjustment(adjustmentKey: AdjustmentKey) {
    const adjustmentName = labels[adjustmentKey]
    const amount = adjustments[adjustmentKey]

    return (
      <ImageAdjustment
        adjustmentKey={adjustmentKey}
        adjustmentName={adjustmentName}
        amount={amount}
        key={adjustmentKey}
        onAmountChange={changeAdjustment}
      />
    )
  }

  const picture = { uri: pictureUri }
  const resizeMode = readResizeMode(fillMode)
  const turnLook = pickTurnLook(quarterTurn, looks)
  const degreeText = `${quarterTurn}${labels.degreeMark}`
  const fillModeButtons = fillModes.map(showFillMode)
  const shownAdjustments = adjustmentOrder.map(showAdjustment)

  return (
    <Entrance preset={entrance} style={[looks.picker, style]}>
      <View style={looks.picker}>
        <View style={looks.preview}>
          <Image
            accessibilityLabel={labels.photoLabel}
            resizeMode={resizeMode}
            source={picture}
            style={[looks.previewImage, turnLook]}
          />
        </View>

        <Button
          label={labels.choose}
          onPress={handleChoosePress}
          variant="outline"
        />

        <View style={looks.controls}>
          {fillModeButtons}

          <View style={looks.turn}>
            <Button
              label={labels.rotate}
              onPress={handleRotatePress}
              size="sm"
              variant="outline"
            />

            <Text style={looks.degrees}>{degreeText}</Text>
          </View>
        </View>

        <View style={looks.adjustments}>{shownAdjustments}</View>
      </View>
    </Entrance>
  )
}

const previewBorderWidth = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    picker: {
      width: '100%',
      maxWidth: design.dialogMaxWidth,
      gap: design.dialogGap,
    },
    preview: {
      width: '100%',
      aspectRatio: 1,
      overflow: 'hidden',
      borderWidth: previewBorderWidth,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    previewImage: {
      width: '100%',
      height: '100%',
    },
    turnUpright: {
      transform: [{ rotate: '0deg' }],
    },
    turnRight: {
      transform: [{ rotate: '90deg' }],
    },
    turnHalf: {
      transform: [{ rotate: '180deg' }],
    },
    turnThreeQuarter: {
      transform: [{ rotate: '270deg' }],
    },
    controls: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.actionGap,
    },
    turn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    degrees: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    adjustments: {
      gap: design.actionGap,
    },
    adjustment: {
      gap: design.captionGap,
    },
    adjustmentHeading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    adjustmentName: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    adjustmentAmount: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function readResizeMode(fillMode: ImageFillMode): ImageResizeMode {
  switch (fillMode) {
    case 'fill':
      return 'stretch'

    case 'fit':
      return 'contain'

    case 'crop':
      return 'cover'

    case 'tile':
      return 'repeat'
  }
}

function readFillLabel(mode: ImageFillMode, labels: ImagePickerLabels): string {
  switch (mode) {
    case 'fill':
      return labels.fill

    case 'fit':
      return labels.fit

    case 'crop':
      return labels.crop

    case 'tile':
      return labels.tile
  }
}

function pickModeVariant(isChosen: boolean): ButtonVariant {
  if (isChosen) {
    return 'primary'
  }

  return 'outline'
}

function pickTurnLook(quarterTurn: QuarterTurn, looks: Looks): TurnLook {
  switch (quarterTurn) {
    case uprightDegrees:
      return looks.turnUpright

    case rightAngleDegrees:
      return looks.turnRight

    case halfTurnDegrees:
      return looks.turnHalf

    case threeQuarterDegrees:
      return looks.turnThreeQuarter
  }
}

function createNeutralAdjustments(): ImageAdjustments {
  return {
    exposure: NEUTRAL_ADJUSTMENT,
    contrast: NEUTRAL_ADJUSTMENT,
    saturation: NEUTRAL_ADJUSTMENT,
    temperature: NEUTRAL_ADJUSTMENT,
    tint: NEUTRAL_ADJUSTMENT,
    highlights: NEUTRAL_ADJUSTMENT,
    shadows: NEUTRAL_ADJUSTMENT,
  }
}

function replaceAdjustment(
  previous: ImageAdjustments,
  adjustmentKey: AdjustmentKey,
  amount: number,
): ImageAdjustments {
  switch (adjustmentKey) {
    case 'exposure':
      return { ...previous, exposure: amount }

    case 'contrast':
      return { ...previous, contrast: amount }

    case 'saturation':
      return { ...previous, saturation: amount }

    case 'temperature':
      return { ...previous, temperature: amount }

    case 'tint':
      return { ...previous, tint: amount }

    case 'highlights':
      return { ...previous, highlights: amount }

    case 'shadows':
      return { ...previous, shadows: amount }
  }
}
const NEUTRAL_ADJUSTMENT = 0

const fillModes = ['fill', 'fit', 'crop', 'tile'] as const

const adjustmentOrder = [
  'exposure',
  'contrast',
  'saturation',
  'temperature',
  'tint',
  'highlights',
  'shadows',
] as const

const uprightDegrees: 0 = 0
const rightAngleDegrees: 90 = 90
const halfTurnDegrees: 180 = 180
const threeQuarterDegrees: 270 = 270

type QuarterTurn =
  | typeof uprightDegrees
  | typeof rightAngleDegrees
  | typeof halfTurnDegrees
  | typeof threeQuarterDegrees

export function nextQuarterTurn(degrees: QuarterTurn): QuarterTurn {
  switch (degrees) {
    case uprightDegrees:
      return rightAngleDegrees

    case rightAngleDegrees:
      return halfTurnDegrees

    case halfTurnDegrees:
      return threeQuarterDegrees

    case threeQuarterDegrees:
      return uprightDegrees
  }
}

prepareLooks(describeLooks)
