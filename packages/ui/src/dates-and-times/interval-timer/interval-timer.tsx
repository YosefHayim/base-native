import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  type IntervalTimerProps,
  IntervalTimerRoot,
} from './interval-timer-parts'

export type { IntervalTimerSize } from './interval-timer-parts'
export type {
  IntervalKind,
  IntervalRun,
  IntervalStep,
} from './interval-timer-plan'
export { listIntervalStarts, planRounds } from './interval-timer-plan'

export function IntervalTimer(settings: IntervalTimerProps) {
  const styles = useStyles(createStyles)

  // The disc, the next step over the workout bar, and three round buttons.
  return <IntervalTimerRoot {...settings} looks={styles} />
}

const MAIN_SIDE = 72
const BUTTON_SIDE = 52

// The pieces of the timer read these looks by their names.
/* eslint-disable react-native/no-unused-styles */
export function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    column: {
      width: '100%',
      alignItems: 'center',
      gap: 24,
    },
    face: {
      borderRadius: 999,
    },

    // The ring around the disc, and the part of it that is left.
    ringTrack: {
      color: design.secondary,
    },
    ring: {
      color: design.primary,
    },
    center: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    // Solid while you work.
    disc: {
      position: 'absolute',
      backgroundColor: design.primary,
    },
    faceWords: {
      alignItems: 'center',
    },
    name: {
      color: design.foreground,
      fontSize: 20,
      lineHeight: 26,
      fontWeight: '600',
      letterSpacing: -0.3,
      textAlign: 'center',
    },
    nameOnDisc: {
      color: design.primaryForeground,
    },
    time: {
      color: design.foreground,
      fontWeight: '600',
      letterSpacing: -3,
      textAlign: 'center',
      fontVariant: ['tabular-nums'],
    },
    line: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 20,
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    lineOnDisc: {
      color: design.primaryForeground,
      opacity: 0.72,
    },

    // What comes next, and the time left.
    whole: {
      width: '100%',
      gap: 10,
    },
    // Empty at the end, and still as high, so the bar below stays in place.
    timerWords: {
      minHeight: 20,
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      columnGap: 12,
    },
    next: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    nearNext: {
      color: design.foreground,
    },
    left: {
      marginStart: 'auto',
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
      fontVariant: ['tabular-nums'],
    },

    // The whole workout in one line.
    bar: {
      height: 10,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    step: {
      height: 4,
      flexBasis: 0,
      overflow: 'hidden',
      borderRadius: 3,
      backgroundColor: design.secondary,
    },
    workStep: {
      height: 10,
    },
    done: {
      height: '100%',
      backgroundColor: design.primary,
    },
    doneRest: {
      opacity: 0.4,
    },

    // The three buttons.
    buttons: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 20,
    },
    button: {
      width: BUTTON_SIDE,
      height: BUTTON_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BUTTON_SIDE / 2,
      backgroundColor: design.secondary,
    },
    mainButton: {
      width: MAIN_SIDE,
      height: MAIN_SIDE,
      borderRadius: MAIN_SIDE / 2,
      backgroundColor: design.primary,
    },
    mainSign: {
      color: design.primaryForeground,
    },
    // A triangle looks centered a little beside its middle.
    playSign: {
      marginLeft: 3,
    },
    pressed: {
      opacity: 0.8,
      transform: [{ scale: 0.97 }],
    },
    faded: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
