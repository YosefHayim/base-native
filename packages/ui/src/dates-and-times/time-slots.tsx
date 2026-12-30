import { StyleSheet } from 'react-native'

import { Button } from '../buttons/button'
import { drawInsideRing } from '../design/inside-ring'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { SharedTimeSlotsLooks } from './time-slots-looks'
import {
  type TimeSlotsButton,
  type TimeSlotsProps,
  TimeSlotsRoot,
} from './time-slots-parts'
import { DAY_GAP } from './time-slots-rules'

export type { TimeSlot } from './time-slots-rules'
export type { SlotTimeZone } from './time-slots-zone'

export function TimeSlots(settings: TimeSlotsProps) {
  const styles = useStyles(createStyles)

  return (
    <SharedTimeSlotsLooks.Provider value={styles}>
      {/* The days in a row, the times of one day, and the time zone below. */}
      <TimeSlotsRoot {...settings} showButton={showButton} />
    </SharedTimeSlotsLooks.Provider>
  )
}

function showButton(button: TimeSlotsButton) {
  return <Button {...button} entrance="none" variant="outline" />
}

// The space between two times.
const HALF_GAP = 4

// The pieces of the picker read these looks by their names.
/* eslint-disable react-native/no-unused-styles */
export function createStyles(design: Design) {
  const timeHeight = Math.max(design.controlHeight, 44)

  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      gap: design.dialogGap,
    },

    // The month and its two arrows above the days.
    daysFrame: {
      gap: design.captionGap,
    },
    // Holds the room of the days while they are not known yet.
    daysRoom: {
      height: 128,
    },
    header: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    month: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    arrows: {
      flexDirection: 'row',
      // The marks stand at the edge, and their touch room goes past it.
      marginEnd: -12,
    },
    arrow: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    restingArrow: {
      opacity: design.disabledOpacity,
    },
    arrowSign: {
      color: design.foreground,
    },
    restingArrowSign: {
      color: design.mutedForeground,
    },

    // The days.
    scroller: {
      flexGrow: 0,
    },
    row: {
      flexDirection: 'row',
      gap: DAY_GAP,
    },
    // Slides behind the open day.
    marker: {
      backgroundColor: design.secondary,
    },
    cell: {
      alignItems: 'center',
      gap: 3,
      paddingTop: 9,
      paddingBottom: 10,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      ...drawInsideRing(design.radiusLarge, 3),
    },
    shownCell: {
      backgroundColor: design.secondary,
    },
    chosenCell: {
      borderColor: design.ring,
    },
    weekday: {
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 16,
    },
    number: {
      color: design.foreground,
      fontSize: 17,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 22,
    },
    quietNumber: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    // The three marks under a day: morning, afternoon and evening.
    marks: {
      flexDirection: 'row',
      gap: 2,
      paddingTop: 3,
    },
    roomMark: {
      width: 7,
      height: 3,
      borderRadius: 1.5,
    },
    freeMark: {
      backgroundColor: design.primaryInk,
    },
    fullMark: {
      backgroundColor: design.switchTrack,
      opacity: 0.6,
    },

    // The times of one day, under Morning, Afternoon and Evening.
    parts: {
      gap: design.dialogGap,
    },
    part: {
      gap: design.actionGap,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    headingWords: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
    },
    sign: {
      flexDirection: 'row',
      gap: 2,
    },
    headingMark: {
      width: 7,
      height: 3,
      borderRadius: 1.5,
      backgroundColor: design.switchTrack,
      opacity: 0.6,
    },
    ownHeadingMark: {
      backgroundColor: design.primaryInk,
      opacity: 1,
    },
    times: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      margin: -HALF_GAP,
    },
    timePlace: {
      padding: HALF_GAP,
    },
    time: {
      height: timeHeight,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    takenTime: {
      borderColor: design.transparent,
      backgroundColor: design.accent,
      opacity: 0.6,
    },
    chosenTime: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    clock: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    takenClock: {
      color: design.mutedForeground,
      fontWeight: '400',
      textDecorationLine: 'line-through',
    },
    chosenClock: {
      color: design.primaryForeground,
    },
    // "2 left", inside a time.
    left: {
      color: design.mutedForeground,
      fontSize: 11,
      lineHeight: 13,
    },
    chosenLeft: {
      color: design.primaryForeground,
      opacity: 0.8,
    },
    waitingHeading: {
      width: 72,
      height: 14,
      marginVertical: 2,
    },
    waitingPlace: {
      width: '33.333%',
    },
    waitingTime: {
      height: timeHeight,
    },

    // A day without a free time, or times that failed to load.
    message: {
      minHeight: 132,
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.dialogGap,
    },
    messageTitle: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
      textAlign: 'center',
    },
    messageLine: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
      textAlign: 'center',
    },
    nextButton: {
      maxWidth: '100%',
      minHeight: 44,
    },

    // The time zone below the times.
    zonePlace: {
      alignItems: 'flex-start',
    },
    zoneLine: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      borderRadius: design.radiusMedium,
    },
    zoneWords: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    zoneSign: {
      color: design.mutedForeground,
    },
    zoneName: {
      flex: 1,
    },
    zoneTime: {
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
