import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/context-menu.json'

import { StillMenu, StillRow } from '@/docs/card-pictures/still-parts'

export function ContextMenuCardPicture() {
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
    minHeight: design.controlHeightLarge,
    paddingHorizontal: design.buttonPaddingSmall,
    borderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.background,
  },
  rowLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
  menu: {
    alignSelf: 'flex-end',
    width: menuWidth,
    marginTop: menuOverlap,
  },
})
