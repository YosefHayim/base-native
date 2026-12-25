import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/context-menu.json'

import { StillMenu, StillRow } from './still-parts'

export function ContextMenuSample() {
  return (
    <View style={looks.stack}>
      <View style={looks.pressedRow}>
        <Text style={looks.rowLabel}>{copy.rowLabel}</Text>
      </View>
      <View style={looks.menu}>
        <StillMenu>
          <StillRow isHighlighted label={open} />
          <StillRow label={copyLink} />
          <StillRow isDestructive label={remove} />
        </StillMenu>
      </View>
    </View>
  )
}

const open = 'Open'
const copyLink = 'Copy link'
const remove = 'Delete'
const menuWidth = 180
const menuOverlap = -8
const borderWidth = 1

const looks = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
  },
  pressedRow: {
    justifyContent: 'center',
    minHeight: theme.controlHeightLarge,
    paddingHorizontal: theme.buttonPaddingSmall,
    borderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  rowLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  menu: {
    alignSelf: 'flex-end',
    width: menuWidth,
    marginTop: menuOverlap,
  },
})
