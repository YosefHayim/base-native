import { theme } from 'base-native/theme'
import { Pressable, StyleSheet, Text } from 'react-native'

import copy from '@/copy/command.json'

export function CommandSample() {
  return (
    <Pressable accessibilityRole="button" style={looks.trigger}>
      <Text style={looks.triggerLabel}>{copy.openLabel}</Text>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  trigger: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingSmall,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
