import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { type SwitchProps, type SwitchSize, SwitchTrack } from './switch-parts'

export type { SwitchSize } from './switch-parts'

export function Switch({ size = 'md', ...settings }: SwitchProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { track, trackWidth, thumbSide } = pickSwitchSize(size, styles, design)

  return (
    <SwitchTrack
      {...settings}
      trackWidth={trackWidth}
      thumbSide={thumbSide}
      sizeStyle={track}
      trackStyle={[styles.track, track, settings.disabled && styles.disabled]}
      trackOnStyle={styles.trackOn}
      thumbStyle={styles.thumb}
    />
  )
}

const TRACK_WIDTH = 36
const TRACK_HEIGHT = 20
const THUMB_SIDE = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    track: {
      overflow: 'hidden',
      backgroundColor: design.emptyControl,
    },
    trackMedium: {
      width: TRACK_WIDTH,
      height: TRACK_HEIGHT,
      borderRadius: TRACK_HEIGHT,
    },
    trackSmall: {
      width: design.switchWidthSmall,
      height: design.switchHeightSmall,
      borderRadius: design.switchHeightSmall,
    },
    // Lies over the track while the switch is on.
    trackOn: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      backgroundColor: design.chosenControl,
    },
    thumb: {
      backgroundColor: design.background,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickSwitchSize(size: SwitchSize, styles: Styles, design: Design) {
  switch (size) {
    case 'sm':
      return {
        track: styles.trackSmall,
        trackWidth: design.switchWidthSmall,
        thumbSide: design.switchThumbSmall,
      }

    case 'md':
      return {
        track: styles.trackMedium,
        trackWidth: TRACK_WIDTH,
        thumbSide: THUMB_SIDE,
      }
  }
}

prepareStyles(createStyles)
