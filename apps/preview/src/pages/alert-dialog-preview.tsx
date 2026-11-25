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
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const triggerBorderWidth = 1

type AlertDialogContentSize = 'default' | 'sm'
type AlertDialogLayout = 'stacked' | 'horizontal'
type AlertDialogActionVariant =
  | 'default'
  | 'destructive'
  | 'outline'
  | 'secondary'
  | 'ghost'
  | 'link'

interface AlertDialogPreviewProps {
  defaultOpen?: boolean
  size?: AlertDialogContentSize
  actionVariant?: AlertDialogActionVariant
  layout?: AlertDialogLayout
  dialogTitle?: string
  dialogDescription?: string
  actionLabel?: string
}

const ALERT_DIALOG_CHOICES = [
  { variant: 'secondary', label: copy.secondary },
  { variant: 'ghost', label: copy.ghost },
  { variant: 'link', label: copy.link },
] as const

function showAlertDialogChoice(choice: (typeof ALERT_DIALOG_CHOICES)[number]) {
  return (
    <AlertDialogAction key={choice.variant} variant={choice.variant}>
      {choice.label}
    </AlertDialogAction>
  )
}

export function AlertDialogPreview({
  defaultOpen = false,
  size = 'default',
  actionVariant = 'default',
  layout = 'horizontal',
  dialogTitle = copy.dialogTitle,
  dialogDescription = copy.dialogDescription,
  actionLabel = copy.action,
}: AlertDialogPreviewProps) {
  return (
    <SampleBoard>
      <SampleGroup note={copy.dialogNote} title={copy.dialogCasesTitle}>
        <SampleCase api={copy.dialogApi} name={copy.dialogName} span="third">
          <AlertDialog defaultOpen={defaultOpen} entrance="none">
            <AlertDialogTrigger style={looks.trigger}>
              <Text style={looks.triggerLabel}>{copy.trigger}</Text>
            </AlertDialogTrigger>

            <AlertDialogContent layout={layout} size={size}>
              <AlertDialogHeader>
                <AlertDialogMedia>
                  <Text style={looks.mediaMark}>{copy.mediaMark}</Text>
                </AlertDialogMedia>

                <AlertDialogTitle>{dialogTitle}</AlertDialogTitle>

                <AlertDialogDescription>
                  {dialogDescription}
                </AlertDialogDescription>
              </AlertDialogHeader>

              <AlertDialogFooter>
                <AlertDialogCancel>{copy.cancel}</AlertDialogCancel>

                {ALERT_DIALOG_CHOICES.map(showAlertDialogChoice)}

                <AlertDialogAction variant={actionVariant}>
                  {actionLabel}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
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
