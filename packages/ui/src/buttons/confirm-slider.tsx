import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import {
  ConfirmSliderMark,
  ConfirmSliderPlate,
  ConfirmSliderPlateWords,
  type ConfirmSliderProps,
  ConfirmSliderTrack,
  ConfirmSliderTrackWords,
  type ConfirmSliderVariant,
} from './confirm-slider-parts'

export {
  type ConfirmSliderGesture,
  type ConfirmSliderVariant,
  isFarEnough,
  isScreenReaderClick,
  readSlideProgress,
} from './confirm-slider-parts'

export function ConfirmSlider(settings: ConfirmSliderProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const colors = pickColors(settings.variant ?? 'primary', design)
  const isHold = settings.gesture == 'hold'

  return (
    <ConfirmSliderTrack
      {...settings}
      slidingPlateWidth={readPlateHeight(design) + 8}
      outsideStyle={styles.outside}
      trackStyle={styles.track}
      slideTrackStyle={styles.slideTrack}
      holdTrackStyle={[
        styles.holdTrack,
        isHold && { borderColor: colors.edge },
      ]}
      disabledStyle={styles.disabled}
    >
      <ConfirmSliderTrackWords
        style={styles.words}
        afterPlateStyle={styles.wordsAfterPlate}
        beforeMarkStyle={styles.wordsBeforeMark}
        textStyle={styles.label}
      />

      <ConfirmSliderPlate
        windowStyle={styles.window}
        slideWindowStyle={styles.slideWindow}
        style={styles.plate}
        slideStyle={styles.slidePlate}
        color={colors.plate}
      >
        <ConfirmSliderPlateWords
          style={styles.words}
          afterPlateStyle={styles.wordsAfterPlate}
          beforeMarkStyle={styles.wordsBeforeMark}
          textStyle={[styles.label, { color: colors.ink }]}
        />
        <ConfirmSliderMark
          style={[styles.mark, { backgroundColor: colors.plate }]}
          color={colors.ink}
          side={MARK_SIDE}
        />
      </ConfirmSliderPlate>
    </ConfirmSliderTrack>
  )
}

const MARK_SIDE = 20
const TRACK_INSET = 4
const WORDS_MARGIN = 12

function readPlateHeight(design: Design): number {
  return design.controlHeightLarge + 8
}

function pickColors(variant: ConfirmSliderVariant, design: Design) {
  switch (variant) {
    case 'primary':
      return {
        plate: design.primary,
        ink: design.primaryForeground,
        edge: design.primaryInk,
      }

    case 'destructive':
      return {
        plate: design.destructive,
        ink: design.destructiveForeground,
        edge: design.destructive,
      }
  }
}

function createStyles(design: Design) {
  const plateHeight = readPlateHeight(design)
  const plateRadius = Math.max(design.radiusExtraLarge - TRACK_INSET, 0)
  const markPlace = plateHeight + 8

  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    track: {
      height: plateHeight + TRACK_INSET * 2,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      userSelect: 'none',
    },
    slideTrack: {
      backgroundColor: design.secondary,
    },
    holdTrack: {
      borderWidth: 1.5,
      backgroundColor: design.background,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    words: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
      paddingStart: WORDS_MARGIN,
      paddingEnd: WORDS_MARGIN,
    },
    wordsAfterPlate: {
      paddingStart: markPlace,
    },
    wordsBeforeMark: {
      paddingStart: WORDS_MARGIN,
      paddingEnd: markPlace,
    },
    label: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    window: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
    },
    slideWindow: {
      top: TRACK_INSET,
      bottom: TRACK_INSET,
      start: TRACK_INSET,
      end: TRACK_INSET,
      borderRadius: plateRadius,
      borderCurve: 'continuous',
    },
    plate: {
      height: '100%',
      overflow: 'hidden',
    },
    slidePlate: {
      borderRadius: plateRadius,
      borderCurve: 'continuous',
      cursor: 'pointer',
    },
    mark: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      end: 0,
      width: markPlace,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
