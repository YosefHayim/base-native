import { StyleSheet } from 'react-native'

import { drawInsideRing } from '../design/inside-ring'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { type WeekStripProps, WeekStripRoot } from './week-strip-parts'

export type { WeekStripMark } from './week-strip-parts'

export function WeekStrip(settings: WeekStripProps) {
  const styles = useStyles(createStyles)

  // The month and its two arrows, and the seven days that swipe below them.
  return <WeekStripRoot {...settings} looks={styles} />
}

const DAY_HEIGHT = 76
// The room above and below the days, so a focus ring is not cut off.
const WINDOW_ROOM = 5

// The pieces of the strip read these looks by their names.
/* eslint-disable react-native/no-unused-styles */
export function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      gap: design.dialogGap,
    },
    // Until the strip knows which day today is.
    unseen: {
      opacity: 0,
    },

    // The month and its two arrows.
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      paddingStart: design.captionGap,
    },
    month: {
      flex: 1,
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    year: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    arrow: {
      width: design.controlHeight,
      height: design.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    arrowSign: {
      color: design.foreground,
    },
    faded: {
      opacity: 0.3,
    },

    // The weeks that slide under the header.
    window: {
      overflow: 'hidden',
      marginVertical: -WINDOW_ROOM,
      paddingVertical: WINDOW_ROOM,
    },
    pages: {
      flexDirection: 'row',
    },
    page: {
      flexDirection: 'row',
    },

    // One day.
    day: {
      flex: 1,
      height: DAY_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
      borderRadius: design.radiusExtraLarge,
      borderWidth: 1.5,
      borderColor: design.transparent,
      ...drawInsideRing(design.radiusExtraLarge),
    },
    today: {
      borderColor: design.border,
    },
    inkedDay: {
      borderColor: design.transparent,
      outlineColor: design.primaryForeground,
    },
    chosenDay: {
      borderColor: design.primary,
      backgroundColor: design.primary,
      outlineColor: design.primaryForeground,
    },
    weekday: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
    },
    date: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
    },
    // On the chosen day.
    ink: {
      color: design.primaryForeground,
    },
    // The marks of a day.
    dots: {
      height: 5,
      flexDirection: 'row',
      gap: 3,
    },
    dot: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: design.primaryInk,
    },
    inkDot: {
      backgroundColor: design.primaryForeground,
    },

    // The pill that slides to the chosen day.
    pillTrack: {
      position: 'absolute',
      top: 0,
      height: DAY_HEIGHT,
    },
    pill: {
      height: DAY_HEIGHT,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
