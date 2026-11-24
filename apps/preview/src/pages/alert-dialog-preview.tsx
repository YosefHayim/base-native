import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from 'base-native/alert-dialog'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/alert-dialog.json'

const triggerBorderWidth = 1

type AlertDialogContentSize = 'default' | 'sm'
type AlertDialogActionVariant = 'default' | 'destructive' | 'outline'

interface AlertDialogPreviewProps {
  defaultOpen?: boolean
  size?: AlertDialogContentSize
  actionVariant?: AlertDialogActionVariant
}

const looks = StyleSheet.create({
  trigger: {
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: triggerBorderWidth,
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.captionGap,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  mediaMark: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
})

export function AlertDialogPreview({
  defaultOpen = false,
  size = 'default',
  actionVariant = 'default',
}: AlertDialogPreviewProps) {
  return (
    <AlertDialog defaultOpen={defaultOpen}>
      <AlertDialogTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.trigger}</Text>
      </AlertDialogTrigger>

      <AlertDialogContent size={size}>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Text style={looks.mediaMark}>{copy.mediaMark}</Text>
          </AlertDialogMedia>

          <AlertDialogTitle>{copy.dialogTitle}</AlertDialogTitle>

          <AlertDialogDescription>
            {copy.dialogDescription}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel>{copy.cancel}</AlertDialogCancel>
          <AlertDialogAction variant={actionVariant}>
            {copy.action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
