import { ContextMenu, ContextMenuTrigger } from 'base-native/context-menu'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/context-menu.json'

export function ContextMenuSample() {
  return (
    <View style={looks.plate}>
      <ContextMenu entrance="none">
        <ContextMenuTrigger style={looks.row}>
          <Text style={looks.rowLabel}>{copy.rowLabel}</Text>
        </ContextMenuTrigger>
      </ContextMenu>
    </View>
  )
}

const rowBorderWidth = 1

const looks = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
  row: {
    width: '100%',
    justifyContent: 'center',
    minHeight: theme.controlHeightLarge,
    paddingHorizontal: theme.buttonPaddingSmall,
    borderWidth: rowBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  rowLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})
