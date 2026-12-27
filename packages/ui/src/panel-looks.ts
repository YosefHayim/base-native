import { StyleSheet } from 'react-native'

import type { Design } from './design'
import { prepareLooks } from './design-provider'

const INSET_PADDING_START = 32

export const LEAST_MENU_WIDTH = 160

// The one look of everything that opens: its surface, its rows and its words.
export function describePanelLooks(design: Design) {
  const looks = StyleSheet.create({
    surface: {
      backgroundColor: design.background,
      borderColor: design.border,
      borderCurve: 'continuous',
      borderRadius: design.radiusPanel,
      borderWidth: 1,
      boxShadow: design.panelShadow,
    },
    // Its corners and the corners of the rows in it turn around one middle.
    rows: {
      padding: design.captionGap,
    },
    group: {
      alignSelf: 'stretch',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'stretch',
      gap: design.actionGap,
      paddingHorizontal: design.actionGap,
      paddingVertical: design.captionGap,
      borderRadius: design.radiusMedium,
      outlineWidth: 0,
    },
    rowPointed: {
      backgroundColor: design.accent,
    },
    rowDisabled: {
      opacity: design.disabledOpacity,
    },
    inset: {
      paddingStart: INSET_PADDING_START,
    },
    words: {
      color: design.foreground,
      flexShrink: 1,
      fontSize: design.labelSize,
    },
    wordsChosen: {
      fontWeight: '500',
    },
    wordsDestructive: {
      color: design.destructive,
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
      paddingHorizontal: design.actionGap,
      paddingVertical: design.captionGap,
    },
    separator: {
      alignSelf: 'stretch',
      height: 1,
      marginVertical: design.captionGap,
      backgroundColor: design.border,
    },
    endNote: {
      marginStart: 'auto',
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    endMark: {
      marginStart: 'auto',
    },
    endMarkOpen: {
      transform: [{ rotate: '90deg' }],
    },
    markSlot: {
      width: design.switchThumb,
      height: design.switchThumb,
      alignItems: 'center',
      justifyContent: 'center',
    },
    submenu: {
      alignSelf: 'stretch',
      marginStart: design.actionGap * 2,
      paddingStart: design.captionGap,
      borderStartWidth: 1,
      borderColor: design.border,
    },
  })

  return looks
}

prepareLooks(describePanelLooks)
