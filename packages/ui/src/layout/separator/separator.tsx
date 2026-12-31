import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { Text } from '../words-and-labels/text'
import {
  JumpDetail,
  JumpLine,
  JumpName,
  JumpPlaces,
  type JumpSeparatorProps,
  SeparatorLine,
  type SeparatorProps,
} from './separator-parts'

export type {
  JumpPlace,
  SeparatorOrientation,
} from './separator-parts'

export function Separator({
  orientation = 'horizontal',
  style,
  ...settings
}: SeparatorProps) {
  const styles = useStyles(createStyles)

  const lines = { horizontal: styles.horizontal, vertical: styles.vertical }

  return <SeparatorLine {...settings} style={[lines[orientation], style]} />
}

// The line above one part of a long list. Its name opens all the others, so the
// line that stays at the top of the screen is also the way through the list.
export function JumpSeparator({ style, ...settings }: JumpSeparatorProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <JumpLine {...settings} style={[styles.jumpLine, style]}>
      <JumpName style={styles.jumpName}>
        {function showName(label, isHeld) {
          return (
            <View style={[styles.name, isHeld && styles.namePressed]}>
              <Text numberOfLines={1} style={styles.nameWords}>
                {label}
              </Text>
              <ChevronDownIcon
                color={design.mutedForeground}
                width={CHEVRON_SIZE}
              />
            </View>
          )
        }}
      </JumpName>

      <View style={styles.jumpRule} />

      <JumpDetail style={styles.detail} />

      <JumpPlaces
        leastWidth={LEAST_LIST_WIDTH}
        mostWidth={MOST_LIST_WIDTH}
        rowStyle={styles.place}
        nameStyle={styles.placeName}
        detailStyle={styles.detail}
      />
    </JumpLine>
  )
}

const CHEVRON_SIZE = 14
const JUMP_LINE_HEIGHT = 44
const LEAST_LIST_WIDTH = 220
const MOST_LIST_WIDTH = 320

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    horizontal: {
      height: 1,
      width: '100%',
      backgroundColor: design.border,
    },
    vertical: {
      width: 1,
      height: design.controlHeight,
      backgroundColor: design.border,
    },
    // Filled, because the list passes under it while it stays at the top.
    jumpLine: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'stretch',
      gap: design.actionGap,
      backgroundColor: design.background,
    },
    jumpName: {
      flexShrink: 1,
      minHeight: JUMP_LINE_HEIGHT,
      justifyContent: 'center',
      // The words stand at the edge of the list, and the plate reaches out.
      marginStart: -design.actionGap,
      marginEnd: -design.actionGap / 2,
    },
    name: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      minHeight: design.controlHeightSmall,
      paddingHorizontal: design.actionGap,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    namePressed: {
      backgroundColor: design.secondary,
    },
    nameWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    jumpRule: {
      flex: 1,
      minWidth: 16,
      height: 1,
      backgroundColor: design.border,
    },
    detail: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    place: {
      minHeight: JUMP_LINE_HEIGHT,
    },
    placeName: {
      flex: 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
