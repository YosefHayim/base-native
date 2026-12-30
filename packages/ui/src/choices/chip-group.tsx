/* eslint-disable react-native/no-unused-styles -- the chips read these by name */
import { StyleSheet, View } from 'react-native'

import { drawInsideRing } from '../design/inside-ring'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { ChipLane, ChipRows } from './chip-group-layouts'
import {
  type ChipGroupProps,
  ChipLimit,
  useChipGroup,
} from './chip-group-parts'

export type { ChipGroupChip, ChipGroupProps } from './chip-group-parts'

export function ChipGroup(groupProps: ChipGroupProps) {
  const {
    label,
    showLabel = true,
    layout = 'wrap',
    visibleCount = Number.POSITIVE_INFINITY,
    fadeColor,
    style,
    entrance,
  } = groupProps
  const styles = useStyles(createStyles)
  const design = useDesign()
  const group = useChipGroup(groupProps)

  const looks = {
    ...styles,
    plateHeights: PLATE_HEIGHTS,
    touchHeights: TOUCH_HEIGHTS,
    iconSize: ICON_SIZE,
    markerCorner: design.radiusExtraLarge,
  }

  return (
    <Entrance preset={entrance} style={[styles.group, style]}>
      <View style={styles.group}>
        {(showLabel || group.limit != null) && (
          <View style={styles.heading}>
            {showLabel && (
              <Text numberOfLines={1} style={styles.label}>
                {label}
              </Text>
            )}

            <ChipLimit
              group={group}
              style={styles.limit}
              refusalStyle={styles.refusal}
            />
          </View>
        )}

        {layout == 'scroll' && (
          <ChipLane
            {...group.layoutProps}
            fadeColor={fadeColor}
            looks={looks}
          />
        )}

        {layout == 'wrap' && (
          <ChipRows
            {...group.layoutProps}
            visibleCount={visibleCount}
            words={group.words}
            looks={looks}
          />
        )}
      </View>
    </Entrance>
  )
}

const PLATE_HEIGHTS = { sm: 30, md: 36, lg: 42 }

// How far a finger reaches, taller than the chip that is seen.
const TOUCH_HEIGHTS = { sm: 44, md: 44, lg: 50 }

// Between the chip and the edge of its touch area stands the ring of the keys.
const RING_ROOM = 4

const ICON_SIZE = 16

function createStyles(design: Design) {
  return StyleSheet.create({
    group: {
      width: '100%',
      gap: design.captionGap,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: design.dialogGap,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    limit: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    refusal: {
      color: design.foreground,
      fontWeight: '500',
    },
    // The chips on several lines.
    rows: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.actionGap,
    },
    // The chips on one line that scrolls.
    line: {
      flexDirection: 'row',
      gap: design.actionGap,
    },
    // Travels to the chosen chip of that line.
    marker: {
      backgroundColor: design.primary,
    },
    place: {
      maxWidth: '100%',
      minWidth: 44,
    },
    touchArea: {
      justifyContent: 'center',
      marginHorizontal: -RING_ROOM,
      paddingHorizontal: RING_ROOM,
      ...drawInsideRing(design.radiusExtraLarge + RING_ROOM, 2),
    },
    disabled: {
      opacity: 0.4,
    },
    plate: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.captionGap,
      paddingHorizontal: 13,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
    },
    // The limit is reached, so this one can't be added.
    plateMuted: {
      borderStyle: 'dashed',
    },
    platePressed: {
      backgroundColor: design.secondary,
    },
    plateMarked: {
      borderColor: design.transparent,
    },
    // The chip that opens the rest.
    foldPlate: {
      borderColor: design.transparent,
      backgroundColor: design.secondary,
    },
    // Fills a chosen chip.
    fill: {
      position: 'absolute',
      top: -1,
      bottom: -1,
      start: -1,
      end: -1,
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.primary,
    },
    words: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    wordsMuted: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    wordsChosen: {
      flexShrink: 1,
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    smallWords: {
      fontSize: 13,
    },
    count: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    countChosen: {
      color: design.primaryForeground,
      opacity: 0.7,
    },
  })
}

prepareStyles(createStyles)
