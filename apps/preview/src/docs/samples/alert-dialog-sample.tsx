import { AlertDialog, AlertDialogTrigger } from 'base-native/alert-dialog'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/alert-dialog.json'

export function AlertDialogSample() {
  return (
    <AlertDialog entrance="none">
      <AlertDialogTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </AlertDialogTrigger>
    </AlertDialog>
  )
}

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: 1,
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.captionGap,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
