import { Drawer, DrawerTrigger } from 'base-native/drawer'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/drawer.json'

export function DrawerSample() {
  return (
    <Drawer entrance="none">
      <DrawerTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </DrawerTrigger>
    </Drawer>
  )
}

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: 1,
    paddingHorizontal: theme.buttonPaddingSmall,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
