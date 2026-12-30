import { Pressable, StyleSheet, View } from 'react-native'
import { PickerButton, ROOM_AROUND_PLATE } from '../choices/picker-button'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { EyeIcon } from '../icons/single/eye-glyph'
import { PictureIcon } from '../icons/single/picture-glyph'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type ImagePickerProps,
  keepFromTheLeft,
  useImagePicker,
} from './image-picker-parts'
import { AdjustedPhoto } from './image-picker-photo'
import { PhotoScale } from './image-picker-scale'
import { PhotoSlideArea } from './image-picker-slide'
import { PhotoStrip, SpreadingBand } from './image-picker-strip'
import { PhotoTools } from './image-picker-tools'

export type { PhotoAmounts, PhotoTool } from './image-picker-amounts'
export { AdjustedPhoto } from './image-picker-photo'
export type { ImagePickerWords } from './image-picker-words'

interface EmptyFrameProps {
  label: string
  ratio: number
  disabled: boolean
  onPress: (() => void) | undefined
}

export function ImagePicker(settings: ImagePickerProps) {
  const {
    source,
    label,
    onChoosePhoto,
    ratio = 4 / 3,
    disabled = false,
    style,
    entrance,
  } = settings
  const picker = useImagePicker(settings)
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { words, tool, toolLabel, amounts } = picker

  if (source == null || picker.hasFailed) {
    return (
      <Entrance preset={entrance} style={[styles.picker, style]}>
        <EmptyFrame
          disabled={disabled}
          label={words.choose}
          onPress={onChoosePhoto}
          ratio={ratio}
        />
        {picker.hasFailed && (
          <Text accessibilityLiveRegion="polite" style={styles.line}>
            {words.failed}
          </Text>
        )}
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[styles.picker, style]}>
      <View dir="ltr" style={[styles.bench, keepFromTheLeft]}>
        <View
          onLayout={picker.rememberWidth}
          style={[styles.photo, { aspectRatio: ratio }]}
        >
          {tool != null && toolLabel != null && (
            <PhotoStrip
              amounts={amounts}
              disabled={disabled}
              isOpen={picker.isStripShown}
              isRightToLeft={picker.isRightToLeft}
              onPick={picker.pickBand}
              source={source}
              tool={tool}
              toolLabel={toolLabel}
            />
          )}

          <SpreadingBand
            isSpread={picker.isStripOpen == false}
            photoWidth={picker.photoWidth}
            place={picker.place}
          >
            <AdjustedPhoto
              label={label}
              onError={picker.rememberFailure}
              source={source}
              style={styles.wholePhoto}
              value={amounts}
            />
          </SpreadingBand>

          {picker.isOriginalShown && (
            <AdjustedPhoto
              source={source}
              style={styles.wholePhoto}
              value={{}}
            />
          )}

          {picker.isStripShown == false && (
            <PhotoSlideArea
              amount={picker.amount ?? 0}
              disabled={disabled}
              isRightToLeft={picker.isRightToLeft}
              label={toolLabel}
              onAmountChange={picker.changeAmount}
              onOriginalShownChange={picker.setIsOriginalShown}
              photoWidth={picker.photoWidth}
            />
          )}
        </View>

        <PhotoScale
          amount={picker.amount}
          isRightToLeft={picker.isRightToLeft}
          photoWidth={picker.photoWidth}
        />
      </View>

      <PhotoTools
        amounts={amounts}
        disabled={disabled}
        onToolPress={picker.pressTool}
        tool={tool}
        toolLabels={words}
      />

      <View style={styles.footer}>
        <Text accessibilityLiveRegion="polite" style={styles.line}>
          {picker.line}
        </Text>

        <PickerButton
          disabled={disabled}
          label={words.showOriginal}
          on={picker.isOriginalShown}
          onPress={picker.toggleOriginal}
        >
          <EyeIcon color={design.foreground} height={20} width={20} />
        </PickerButton>

        {onChoosePhoto != null && (
          <PickerButton
            disabled={disabled}
            label={words.chooseAnother}
            onPress={onChoosePhoto}
          >
            <PictureIcon color={design.foreground} height={20} width={20} />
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
          <PictureIcon
            color={design.primaryForeground}
            height={22}
            width={22}
          />
        </View>
        <Text style={styles.emptyLabel}>{label}</Text>
      </View>
    </Pressable>
  )
}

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
