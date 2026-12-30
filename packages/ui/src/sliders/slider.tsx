import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  type SliderProps,
  SliderRange,
  SliderRoot,
  SliderThumbs,
  SliderTrack,
} from './slider-parts'

export {
  clampThumb,
  isCountedFromEnd,
  readSliderThumbs,
  readThumbAfterAction,
  readThumbAfterKey,
  readThumbDrag,
  replaceThumb,
} from './slider-values'

export function Slider(settings: SliderProps) {
  const styles = useStyles(createStyles)
  const isVertical = settings.orientation == 'vertical'
  const isHorizontal = isVertical == false
  const standing = [
    styles.root,
    isHorizontal && styles.rootHorizontal,
    isVertical && styles.rootVertical,
  ]

  return (
    <SliderRoot
      {...settings}
      entranceStyle={standing}
      rootStyle={[standing, settings.disabled && styles.disabled]}
      thumbSize={styles.thumb.width}
      trackThickness={TRACK_THICKNESS}
    >
      <SliderTrack
        style={[
          styles.track,
          isHorizontal && styles.trackHorizontal,
          isVertical && styles.trackVertical,
        ]}
      >
        <SliderRange
          style={[
            styles.range,
            isHorizontal && styles.rangeHorizontal,
            isVertical && styles.rangeVertical,
          ]}
        />
      </SliderTrack>

      <SliderThumbs
        style={[
          styles.thumb,
          isHorizontal && styles.thumbHorizontal,
          isVertical && styles.thumbVertical,
        ]}
      />
    </SliderRoot>
  )
}

const TRACK_THICKNESS = 6
const VERTICAL_TRACK_MIN_HEIGHT = 176

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      position: 'relative',
    },
    rootHorizontal: {
      width: '100%',
      height: design.switchThumb,
      justifyContent: 'center',
    },
    rootVertical: {
      width: design.switchThumb,
      minHeight: VERTICAL_TRACK_MIN_HEIGHT,
      alignItems: 'center',
    },
    track: {
      position: 'relative',
      borderRadius: TRACK_THICKNESS / 2,
      backgroundColor: design.secondary,
      overflow: 'hidden',
    },
    trackHorizontal: {
      width: '100%',
      height: TRACK_THICKNESS,
    },
    trackVertical: {
      width: TRACK_THICKNESS,
      minHeight: VERTICAL_TRACK_MIN_HEIGHT,
      flexGrow: 1,
    },
    // The filled part of the track.
    range: {
      position: 'absolute',
      backgroundColor: design.primary,
    },
    rangeHorizontal: {
      top: 0,
      height: TRACK_THICKNESS,
    },
    rangeVertical: {
      left: 0,
      width: TRACK_THICKNESS,
    },
    thumb: {
      position: 'absolute',
      width: design.switchThumb,
      height: design.switchThumb,
      borderRadius: design.switchThumb / 2,
      backgroundColor: design.background,
      borderColor: design.chosenControl,
      borderWidth: 1,
    },
    thumbHorizontal: {
      top: 0,
    },
    thumbVertical: {
      left: 0,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
