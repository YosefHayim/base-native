import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/context-menu.json'

import { StillMenu, StillRow } from '@/docs/card-pictures/still-parts'

export function ContextMenuCardPicture() {
  return (
    <View style={styles.stack}>
      <View style={styles.pressedRow}>
        <Text style={styles.rowLabel}>{copy.rowLabel}</Text>
      </View>
      <View style={styles.menu}>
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

const styles = StyleSheet.create({
  stack: {
    alignSelf: 'stretch',
  },
  pressedRow: {
    justifyContent: 'center',
    minHeight: design.controlHeightLarge,
    paddingHorizontal: design.buttonPaddingSmall,
    borderWidth: 1,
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
