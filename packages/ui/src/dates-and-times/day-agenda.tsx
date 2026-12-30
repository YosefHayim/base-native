import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { BLOCK_GAP } from './day-agenda-block'
import { SharedDayAgendaLooks } from './day-agenda-looks'
import {
  type DayAgendaProps,
  DayAgendaRoot,
  LABEL_HEIGHT,
} from './day-agenda-parts'
import { agendaFirstLineTop } from './day-agenda-places'

export type { DayAgendaSize } from './day-agenda-parts'
export type { AgendaEvent, AgendaVariant } from './day-agenda-places'
export type { AgendaWords } from './day-agenda-words'

export function DayAgenda(settings: DayAgendaProps) {
  const styles = useStyles(createStyles)

  return (
    <SharedDayAgendaLooks.Provider value={styles}>
      {/* The hours, and the events in lanes beside them. */}
      <DayAgendaRoot {...settings} />
    </SharedDayAgendaLooks.Provider>
  )
}

// Between two events side by side.
const LANE_GAP = 3

// The pieces of the agenda read these looks by their names.
/* eslint-disable react-native/no-unused-styles */
export function createStyles(design: Design) {
  const radius = Math.min(design.radiusMedium, 8)

  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    // Heard, or kept for later, but not seen.
    unseen: {
      display: 'none',
    },

    // The hours and their lines.
    hour: {
      position: 'absolute',
      start: 0,
      end: 0,
      flexDirection: 'row',
      alignItems: 'center',
      height: LABEL_HEIGHT,
      marginTop: agendaFirstLineTop - LABEL_HEIGHT / 2,
    },
    hourLabel: {
      paddingEnd: 11,
      color: design.mutedForeground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      lineHeight: LABEL_HEIGHT,
      textAlign: 'right',
    },
    coveredLabel: {
      color: design.transparent,
    },
    hourLine: {
      flex: 1,
      height: 1,
      backgroundColor: design.border,
    },
    // The time of now, or of the event in your hand.
    mark: {
      alignSelf: 'flex-end',
      marginEnd: 5,
      paddingHorizontal: 5,
      borderRadius: LABEL_HEIGHT / 2,
      overflow: 'hidden',
      backgroundColor: design.primary,
      color: design.primaryForeground,
      fontSize: 11,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: LABEL_HEIGHT,
    },
    heldMark: {
      backgroundColor: design.background,
      color: design.foreground,
    },
    nowLine: {
      flex: 1,
      height: 2,
      marginStart: -5,
      backgroundColor: design.primary,
    },

    // The free time, and the slot a new event would take.
    lanes: {
      position: 'absolute',
      top: agendaFirstLineTop + 1,
      bottom: LABEL_HEIGHT / 2,
      end: 0,
    },
    emptyTime: {
      ...StyleSheet.absoluteFill,
      cursor: 'pointer',
    },
    slot: {
      position: 'absolute',
      start: 0,
      end: 0,
      justifyContent: 'center',
      paddingHorizontal: 9,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: radius,
      borderCurve: 'continuous',
    },
    shownSlot: {
      borderColor: design.border,
      backgroundColor: design.accent,
    },
    // Events fill the lanes from the start, so the end is the free side.
    slotWords: {
      alignSelf: 'flex-end',
      color: design.mutedForeground,
      fontSize: 12.5,
      fontWeight: '500',
    },

    // One event.
    place: {
      position: 'absolute',
      paddingBottom: BLOCK_GAP,
    },
    placeBesideOther: {
      paddingEnd: LANE_GAP,
    },
    heldPlace: {
      zIndex: 2,
    },
    block: {
      flex: 1,
      flexDirection: 'row',
      overflow: 'hidden',
      borderRadius: radius,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    touchable: {
      cursor: 'pointer',
      userSelect: 'none',
    },
    heldBlock: {
      boxShadow: `0 0 0 1px ${design.border}, ${design.panelShadow}`,
    },
    // A place cut into the day, waiting for the event that is in a hand.
    gapBlock: {
      alignItems: 'center',
      justifyContent: 'flex-end',
      borderWidth: 0,
      backgroundColor: design.accent,
      boxShadow: `inset 0 0 0 1.5px ${design.input}, inset 0 3px 6px rgba(0, 0, 0, 0.14)`,
    },
    gapTime: {
      paddingHorizontal: 10,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    // variant="primary" and variant="outline".
    primaryBlock: {
      backgroundColor: design.primary,
    },
    outlineBlock: {
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    bar: {
      width: 3,
      marginVertical: 3,
      marginStart: 3,
      borderRadius: 1.5,
      backgroundColor: design.primary,
    },
    pastBar: {
      backgroundColor: design.switchTrack,
    },
    noBar: {
      width: 0,
    },
    words: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: 6,
    },
    wordsWithRoom: {
      justifyContent: 'flex-start',
      paddingTop: 5,
    },
    wordsInOneLine: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
      gap: 6,
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 12.5,
      fontWeight: '600',
      letterSpacing: -0.1,
      lineHeight: 16,
    },
    pastTitle: {
      color: design.mutedForeground,
      fontWeight: '500',
    },
    primaryTitle: {
      color: design.primaryForeground,
    },
    detail: {
      color: design.mutedForeground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      lineHeight: 15,
    },
    primaryDetail: {
      color: design.primarySoftForeground,
    },
    // The end of an event, to drag it longer.
    grip: {
      position: 'absolute',
      bottom: BLOCK_GAP,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingBottom: 3,
      borderRadius: radius,
      cursor: 'pointer',
      userSelect: 'none',
    },
    gripSign: {
      width: 18,
      height: 3,
      borderRadius: 1.5,
      backgroundColor: design.switchTrack,
    },
    primaryGripSign: {
      backgroundColor: design.primarySoftForeground,
      opacity: 0.5,
    },
  })

  return styles
}

prepareStyles(createStyles)
