import { StyleSheet } from 'react-native'

import type { Theme } from './theme'
import { prepareLooks } from './theme-provider'

const INSET_PADDING_START = 32

export const LEAST_MENU_WIDTH = 160

// The one look of everything that opens: its surface, its rows and its words.
export function describePanelLooks(theme: Theme) {
  const looks = StyleSheet.create({
    surface: {
      backgroundColor: theme.background,
      borderColor: theme.border,
      borderCurve: 'continuous',
      borderRadius: theme.radiusPanel,
      borderWidth: 1,
      boxShadow: theme.panelShadow,
    },
    // Its corners and the corners of the rows in it turn around one middle.
    rows: {
      padding: theme.captionGap,
    },
    group: {
      alignSelf: 'stretch',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'stretch',
      gap: theme.actionGap,
      paddingHorizontal: theme.actionGap,
      paddingVertical: theme.captionGap,
      borderRadius: theme.radiusMedium,
      outlineWidth: 0,
    },
    rowPointed: {
      backgroundColor: theme.accent,
    },
    rowDisabled: {
      opacity: theme.disabledOpacity,
    },
    inset: {
      paddingStart: INSET_PADDING_START,
    },
    words: {
      color: theme.foreground,
      flexShrink: 1,
      fontSize: theme.labelSize,
    },
    wordsChosen: {
      fontWeight: '500',
    },
    wordsDestructive: {
      color: theme.destructive,
    },
    label: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: '500',
      paddingHorizontal: theme.actionGap,
      paddingVertical: theme.captionGap,
    },
    separator: {
      alignSelf: 'stretch',
      height: 1,
      marginVertical: theme.captionGap,
      backgroundColor: theme.border,
    },
    endNote: {
      marginStart: 'auto',
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    endMark: {
      marginStart: 'auto',
    },
    endMarkOpen: {
      transform: [{ rotate: '90deg' }],
    },
    markSlot: {
      width: theme.switchThumb,
      height: theme.switchThumb,
      alignItems: 'center',
      justifyContent: 'center',
    },
    submenu: {
      alignSelf: 'stretch',
      marginStart: theme.actionGap * 2,
      paddingStart: theme.captionGap,
      borderStartWidth: 1,
      borderColor: theme.border,
    },
  })

  return looks
}

prepareLooks(describePanelLooks)
