import { DropdownMenu, DropdownMenuTrigger } from 'base-native/dropdown-menu'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/dropdown-menu.json'

export function DropdownMenuSample() {
  return (
    <DropdownMenu entrance="none">
      <DropdownMenuTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </DropdownMenuTrigger>
    </DropdownMenu>
  )
}

const triggerBorderWidth = 1

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: triggerBorderWidth,
    justifyContent: 'center',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingSmall,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
