import { useState } from 'react'
import {
  type ImageSourcePropType,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { PickerButton, ROOM_AROUND_PLATE } from '../choices/picker-button'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  BAND_AMOUNTS,
  fillAmounts,
  findNearestBand,
  type PhotoAmounts,
  type PhotoTool,
  type SomePhotoAmounts,
} from './image-picker-amounts'
import { AdjustedPhoto } from './image-picker-photo'
import { PhotoScale } from './image-picker-scale'
import { PhotoSlideArea } from './image-picker-slide'
import { PhotoStrip, SpreadingBand } from './image-picker-strip'
import { PhotoTools } from './image-picker-tools'

export type { PhotoAmounts, PhotoTool } from './image-picker-amounts'
export { AdjustedPhoto } from './image-picker-photo'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    imagePicker: ImagePickerWords
  }
}

export interface ImagePickerWords {
  choose: string
  chooseAnother: string
  light: string
  contrast: string
  color: string
  warmth: string
  showOriginal: string
  // One line under the photo. It says what can be done next.
  pickTool: string
  pickBand: string
  fineTune: string
  original: string
  failed: string
}

interface ImagePickerProps {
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

interface EmptyFrameProps {
  label: string
  ratio: number
  disabled: boolean
  onPress: (() => void) | undefined
}

const englishWords = {
  choose: 'Choose a photo',
  light: 'Light',
  contrast: 'Contrast',
  color: 'Color',
  warmth: 'Warmth',
  pickTool: 'Pick what to change',
  pickBand: 'Press what looks right',
  fineTune: 'Slide on the photo to tune',
  original: 'The photo as it was',
  failed: "This photo didn't load",
  // Only heard, with a screen reader.
  chooseAnother: 'Choose another photo',
  showOriginal: 'Show the photo as it was',
}

export function ImagePicker({
  source,
  label,
  onChoosePhoto,
  value,
  defaultValue = {},
  onValueChange,
  defaultTool,
  ratio = 4 / 3,
  disabled = false,
  words: passedWords,
  style,
  entrance,
}: ImagePickerProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useWords('imagePicker', englishWords, passedWords)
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

  if (source == null || hasFailed) {
    return (
      <Entrance preset={entrance} style={[styles.picker, style]}>
        <EmptyFrame
          disabled={disabled}
          label={words.choose}
          onPress={onChoosePhoto}
          ratio={ratio}
        />
        {hasFailed && (
          <Text accessibilityLiveRegion="polite" style={styles.line}>
            {words.failed}
          </Text>
        )}
      </Entrance>
    )
  }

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

  const isStripShown = isStripOpen && isOriginalShown == false

  return (
    <Entrance preset={entrance} style={[styles.picker, style]}>
      <View dir="ltr" style={[styles.bench, isPhone && FROM_THE_LEFT]}>
        <View
          onLayout={rememberWidth}
          style={[styles.photo, { aspectRatio: ratio }]}
        >
          {tool != null && toolLabel != null && (
            <PhotoStrip
              amounts={amounts}
              disabled={disabled}
              isOpen={isStripShown}
              isRightToLeft={isRightToLeft}
              onPick={pickBand}
              source={source}
              tool={tool}
              toolLabel={toolLabel}
            />
          )}

          <SpreadingBand
            isSpread={isStripOpen == false}
            photoWidth={photoWidth}
            place={place}
          >
            <AdjustedPhoto
              label={label}
              onError={rememberFailure}
              source={source}
              style={styles.wholePhoto}
              value={amounts}
            />
          </SpreadingBand>

          {isOriginalShown && (
            <AdjustedPhoto
              source={source}
              style={styles.wholePhoto}
              value={{}}
            />
          )}

          {isStripShown == false && (
            <PhotoSlideArea
              amount={amount ?? 0}
              disabled={disabled}
              isRightToLeft={isRightToLeft}
              label={toolLabel}
              onAmountChange={changeAmount}
              onOriginalShownChange={setIsOriginalShown}
              photoWidth={photoWidth}
            />
          )}
        </View>

        <PhotoScale
          amount={amount}
          isRightToLeft={isRightToLeft}
          photoWidth={photoWidth}
        />
      </View>

      <PhotoTools
        amounts={amounts}
        disabled={disabled}
        onToolPress={pressTool}
        tool={tool}
        toolLabels={words}
      />

      <View style={styles.footer}>
        <Text accessibilityLiveRegion="polite" style={styles.line}>
          {readLine()}
        </Text>

        <PickerButton
          disabled={disabled}
          label={words.showOriginal}
          on={isOriginalShown}
          onPress={toggleOriginal}
        >
          <Icon color={design.foreground} height={20} name="eye" width={20} />
        </PickerButton>

        {onChoosePhoto != null && (
          <PickerButton
            disabled={disabled}
            label={words.chooseAnother}
            onPress={onChoosePhoto}
          >
            <Icon
              color={design.foreground}
              height={20}
              name="picture"
              width={20}
            />
          </PickerButton>
        )}
      </View>
    </Entrance>
  )
}

// An empty test strip: the five strengths are there, the photo is still missing.
function EmptyFrame({ label, ratio, disabled, onPress }: EmptyFrameProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.photo,
        { aspectRatio: ratio },
        disabled && styles.disabled,
      ]}
    >
      <View aria-hidden={true} style={styles.emptyBands}>
        {EMPTY_BAND_STRENGTHS.map(function showEmptyBand(strength) {
          return (
            <View
              key={strength}
              style={[styles.emptyBand, { opacity: strength }]}
            />
          )
        })}
      </View>

      <View style={styles.emptyWords}>
        <View style={styles.emptySign}>
          <Icon
            color={design.primaryForeground}
            height={22}
            name="picture"
            width={22}
          />
        </View>
        <Text style={styles.emptyLabel}>{label}</Text>
      </View>
    </Pressable>
  )
}

// Places on the photo are counted from the left, also where reading starts at
// the right. A browser listens to `dir`, a phone to the style.
const FROM_THE_LEFT = { direction: 'ltr' } as const
const isPhone = Platform.OS != 'web'

const EMPTY_BAND_STRENGTHS = [0.14, 0.1, 0.07, 0.04, 0.02]

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    picker: {
      width: '100%',
      maxWidth: design.dialogMaxWidth,
      gap: design.dialogGap,
    },
    bench: {
      gap: 10,
    },
    photo: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    wholePhoto: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginEnd: -ROOM_AROUND_PLATE,
      marginVertical: -6,
    },
    line: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    emptyBands: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      flexDirection: 'row',
    },
    emptyBand: {
      flex: 1,
      backgroundColor: design.foreground,
    },
    emptyWords: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
    },
    emptySign: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 24,
      backgroundColor: design.primary,
    },
    emptyLabel: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
