import { Platform, StyleSheet } from 'react-native'

import type { Design } from '../design/design/design'
import { prepareStyles } from '../design/design-provider'

const INSET_PADDING_START = 32

export const LEAST_MENU_WIDTH = 160

// The one look of everything that opens: its surface, its rows and its words.
export function describePanelLooks(design: Design) {
  const styles = StyleSheet.create({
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
      ...drawRowRing(design),
    },
    rowPointed: {
      backgroundColor: design.accent,
    },
    // While the focus stays in a search field, the browser draws no ring here.
    rowMarked: {
      outlineStyle: 'solid',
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
      color: design.destructiveInk,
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

  return styles
}

// The browser shows this line only to a person who uses the keys, together with
// the plate of the row. A phone would draw it around every row, always.
export function drawRowRing(design: Design) {
  if (Platform.OS != 'web') {
    return { outlineWidth: 0 }
  }

  return {
    outlineColor: design.input,
    outlineOffset: -1,
    outlineWidth: 1,
  }
}

prepareStyles(describePanelLooks)
