import { useState } from 'react'
import {
  type ImageSourcePropType,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import { useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import {
  BAND_AMOUNTS,
  fillAmounts,
  findNearestBand,
  type PhotoAmounts,
  type PhotoTool,
  type SomePhotoAmounts,
} from './image-picker-amounts'
import {
  englishImagePickerWords,
  type ImagePickerWords,
} from './image-picker-words'

export interface ImagePickerProps {
  // Nothing until the person has chosen a photo.
  source?: ImageSourcePropType | null
  // What is on the photo, for a screen reader.
  label?: string
  // Opens the photos of the phone. Without it the photo can't be changed.
  onChoosePhoto?: () => void
  value?: SomePhotoAmounts
  defaultValue?: SomePhotoAmounts
  onValueChange?: (amounts: PhotoAmounts) => void
  // Starts with the test strip of this tool.
  defaultTool?: PhotoTool
  // Width divided by height.
  ratio?: number
  disabled?: boolean
  words?: SomeWords<ImagePickerWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// Places on the photo are counted from the left, also where reading starts at
// the right. A browser listens to `dir`, a phone to the style.
const FROM_THE_LEFT = { direction: 'ltr' } as const

export const keepFromTheLeft = Platform.OS != 'web' && FROM_THE_LEFT

export function useImagePicker({
  source,
  value,
  defaultValue = {},
  onValueChange,
  defaultTool,
  words: passedWords,
}: ImagePickerProps) {
  const words = useWords('imagePicker', englishImagePickerWords, passedWords)
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()

  const [currentAmounts, changeAmounts] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [tool, setTool] = useState<PhotoTool | null>(defaultTool ?? null)
  const [isStripOpen, setIsStripOpen] = useState(defaultTool != null)
  const [isOriginalShown, setIsOriginalShown] = useState(false)
  const [photoWidth, setPhotoWidth] = useState(0)
  const [failedSource, setFailedSource] = useState<string | null>(null)

  const amounts = fillAmounts(currentAmounts)
  const sourceName = JSON.stringify(source)
  const hasFailed = source != null && failedSource == sourceName

  function changeAmount(amount: number) {
    if (tool == null) {
      return
    }

    const nextAmounts = { ...amounts, [tool]: amount }

    changeAmounts(nextAmounts)
  }

  function pickBand(amount: number) {
    vibrate('tick')
    changeAmount(amount)
    setIsStripOpen(false)
  }

  // The chosen tool opens and closes its strip.
  function pressTool(pressedTool: PhotoTool) {
    setIsOriginalShown(false)
    setTool(pressedTool)
    setIsStripOpen(pressedTool != tool || isStripOpen == false)
  }

  function toggleOriginal() {
    setIsOriginalShown(isOriginalShown == false)
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setPhotoWidth(event.nativeEvent.layout.width)
  }

  function rememberFailure() {
    setFailedSource(sourceName)
  }

  function readLine() {
    if (isOriginalShown) {
      return words.original
    }

    if (tool == null) {
      return words.pickTool
    }

    if (isStripOpen) {
      return words.pickBand
    }

    return words.fineTune
  }

  let amount = null
  let toolLabel = null
  let place = 0

  if (tool != null) {
    amount = amounts[tool]
    toolLabel = words[tool]
    place = findNearestBand(amount)
  }

  if (isRightToLeft) {
    place = BAND_AMOUNTS.length - 1 - place
  }

  return {
    words,
    isRightToLeft,
    amounts,
    amount,
    tool,
    toolLabel,
    place,
    photoWidth,
    hasFailed,
    isStripOpen,
    isStripShown: isStripOpen && isOriginalShown == false,
    isOriginalShown,
    line: readLine(),
    changeAmount,
    pickBand,
    pressTool,
    toggleOriginal,
    setIsOriginalShown,
    rememberWidth,
    rememberFailure,
  }
}
