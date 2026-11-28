import { useState } from 'react'
import {
  Image,
  type ImageResizeMode,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import { Button, type ButtonVariant } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { Slider } from './slider'
import { theme } from './theme'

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
  | typeof looks.turnUpright
  | typeof looks.turnRight
  | typeof looks.turnHalf
  | typeof looks.turnThreeQuarter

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
      size="small"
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
        max={highestAdjustment}
        min={lowestAdjustment}
        onValueChange={handleSliderChange}
        value={thumbs}
      />
    </View>
  )
}

export function ImagePicker({ labels, entrance = 'rise' }: ImagePickerProps) {
  const neutralAdjustments = createNeutralAdjustments()
  const [pictureUri, setPictureUri] = useState(labels.sampleUrl)
  const [quarterTurn, setQuarterTurn] = useState<QuarterTurn>(UPRIGHT_DEGREES)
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
  const turnLook = pickTurnLook(quarterTurn)
  const degreeText = `${quarterTurn}${labels.degreeMark}`
  const fillModeButtons = fillModes.map(showFillMode)
  const shownAdjustments = adjustmentOrder.map(showAdjustment)

  return (
    <Entrance preset={entrance} style={looks.picker}>
      <View style={looks.picker}>
        <View style={looks.preview}>
          <Image
            accessibilityLabel={labels.photoLabel}
            height={PREVIEW_SIDE}
            resizeMode={resizeMode}
            source={picture}
            style={[looks.previewImage, turnLook]}
            width={PREVIEW_SIDE}
          />
        </View>

        <Button
          label={labels.choose}
          onPress={handleChoosePress}
          variant="outline"
        />

        <View style={looks.controls}>
          {fillModeButtons}

          <Button
            label={labels.rotate}
            onPress={handleRotatePress}
            size="small"
            variant="outline"
          />

          <Text style={looks.degrees}>{degreeText}</Text>
        </View>

        <View style={looks.adjustments}>{shownAdjustments}</View>
      </View>
    </Entrance>
  )
}

const PREVIEW_SIDE = 240

const looks = StyleSheet.create({
  picker: {
    width: theme.dialogMaxWidth,
    gap: theme.dialogGap,
  },
  preview: {
    width: PREVIEW_SIDE,
    height: PREVIEW_SIDE,
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.foreground,
  },
  previewImage: {
    width: PREVIEW_SIDE,
    height: PREVIEW_SIDE,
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
    gap: theme.actionGap,
  },
  degrees: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  adjustments: {
    gap: theme.actionGap,
  },
  adjustment: {
    gap: theme.captionGap,
  },
  adjustmentHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  adjustmentName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  adjustmentAmount: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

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

function pickTurnLook(quarterTurn: QuarterTurn): TurnLook {
  switch (quarterTurn) {
    case UPRIGHT_DEGREES:
      return looks.turnUpright

    case RIGHT_ANGLE_DEGREES:
      return looks.turnRight

    case HALF_TURN_DEGREES:
      return looks.turnHalf

    case THREE_QUARTER_DEGREES:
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

const UPRIGHT_DEGREES: 0 = 0
const RIGHT_ANGLE_DEGREES: 90 = 90
const HALF_TURN_DEGREES: 180 = 180
const THREE_QUARTER_DEGREES: 270 = 270

type QuarterTurn =
  | typeof UPRIGHT_DEGREES
  | typeof RIGHT_ANGLE_DEGREES
  | typeof HALF_TURN_DEGREES
  | typeof THREE_QUARTER_DEGREES

export function nextQuarterTurn(degrees: QuarterTurn): QuarterTurn {
  switch (degrees) {
    case UPRIGHT_DEGREES:
      return RIGHT_ANGLE_DEGREES

    case RIGHT_ANGLE_DEGREES:
      return HALF_TURN_DEGREES

    case HALF_TURN_DEGREES:
      return THREE_QUARTER_DEGREES

    case THREE_QUARTER_DEGREES:
      return UPRIGHT_DEGREES
  }
}
