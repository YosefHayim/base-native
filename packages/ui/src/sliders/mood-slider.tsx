import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { scrollsUpAndDown } from '../device/web-touches'
import {
  type MoodSliderProps,
  MoodSliderRoot,
  MoodSliderRunway,
  MoodSliderTrack,
  MoodSliderTray,
  MoodSliderWordRow,
} from './mood-slider-parts'

export type { MoodSliderSize, MoodSliderVariant } from './mood-slider-parts'
export {
  listRests,
  moveMood,
  readKeyedMood,
  readWordIndex,
  settleMood,
} from './mood-slider-rules'

export function MoodSlider(settings: MoodSliderProps) {
  const styles = useStyles(createStyles)

  return (
    <MoodSliderRoot
      {...settings}
      ballSides={BALL_SIDES}
      disabledStyle={styles.disabled}
      frameStyle={styles.frame}
    >
      <MoodSliderWordRow
        sizeStyles={{
          sm: styles.wordSmall,
          md: styles.wordMedium,
          lg: styles.wordLarge,
        }}
        slide={WORD_SLIDE}
        style={styles.words}
        wordStyle={styles.word}
      />

      <MoodSliderTrack
        disabledStyle={styles.sliderDisabled}
        frameStyle={styles.sliderFrame}
        style={styles.slider}
      >
        <MoodSliderTray
          depthStyle={styles.trayDepth}
          insetShare={TRAY_INSET_SHARE}
          primaryStyle={styles.primary}
          rainStyle={styles.rain}
          style={styles.tray}
          sunStyle={styles.sun}
        />

        <MoodSliderRunway
          ballStyle={styles.ball}
          restStyle={styles.rest}
          style={styles.runway}
        />
      </MoodSliderTrack>
    </MoodSliderRoot>
  )
}

const BALL_SIDES = { sm: 52, md: 72, lg: 92 }
const TRAY_INSET_SHARE = 0.25
const WORD_SLIDE = 84

// The light in the tray: a rainy window, then a low sun. Both are thin enough
// to lie on a light and on a dark page.
const RAIN = '#5f86b3'
const SUN = '#ff9666'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: design.actionGap + 4,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    words: {
      flexDirection: 'row',
      overflow: 'hidden',
    },
    word: {
      width: '100%',
      flexShrink: 0,
      marginEnd: '-100%',
      color: design.foreground,
      fontWeight: '600',
      textAlign: 'center',
    },
    wordSmall: {
      fontSize: design.titleSize,
      letterSpacing: -0.3,
      lineHeight: design.titleSize + 6,
    },
    wordMedium: {
      fontSize: design.titleSize + 6,
      letterSpacing: -0.6,
      lineHeight: design.titleSize + 14,
    },
    wordLarge: {
      fontSize: design.pageTitleSize,
      letterSpacing: -0.9,
      lineHeight: design.pageTitleSize + 8,
    },
    sliderFrame: {
      width: '100%',
    },
    slider: {
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    sliderDisabled: {
      cursor: 'auto',
    },
    // Nothing in the slider takes a touch, so a tap is measured from its edge.
    tray: {
      position: 'absolute',
      start: 0,
      end: 0,
      overflow: 'hidden',
      backgroundColor: design.secondary,
      pointerEvents: 'none',
    },
    trayDepth: {
      boxShadow:
        'inset 0 1px 3px rgba(0, 0, 0, 0.14), inset 0 0 1px rgba(0, 0, 0, 0.12)',
    },
    rain: {
      backgroundColor: RAIN,
    },
    sun: {
      backgroundColor: SUN,
    },
    primary: {
      backgroundColor: design.primary,
    },
    runway: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      justifyContent: 'center',
      pointerEvents: 'none',
    },
    rest: {
      position: 'absolute',
      width: 4,
      height: 4,
      marginStart: -2,
      borderRadius: 2,
      backgroundColor: design.foreground,
      opacity: 0.22,
    },
    ball: {
      position: 'absolute',
      boxShadow:
        '0 1px 2px rgba(0, 0, 0, 0.16), 0 6px 16px rgba(0, 0, 0, 0.18)',
    },
  })

  return styles
}

prepareStyles(createStyles)
