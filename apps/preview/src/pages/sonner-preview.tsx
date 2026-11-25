import { Toaster, type ToastPosition, toast } from 'base-native/sonner'
import { theme } from 'base-native/theme'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/sonner.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const CORNER_END: ToastPosition = 'bottom-right'

const TOAST_ACTIONS = [
  {
    id: 'plain',
    kind: 'plain',
    label: copy.plainLabel,
    message: copy.plainMessage,
  },
  {
    id: 'success',
    kind: 'success',
    label: copy.successLabel,
    message: copy.successMessage,
  },
  {
    id: 'warning',
    kind: 'warning',
    label: copy.warningLabel,
    message: copy.warningMessage,
  },
  {
    id: 'error',
    kind: 'error',
    label: copy.errorLabel,
    message: copy.errorMessage,
  },
  {
    id: 'destructive',
    kind: 'destructive',
    label: copy.destructiveLabel,
    message: copy.destructiveMessage,
  },
] as const

type ToastActionKind = (typeof TOAST_ACTIONS)[number]['kind']

interface ToastActionProps {
  kind: ToastActionKind
  label: string
  message: string
}

function showActionToast(kind: ToastActionKind, message: string): void {
  switch (kind) {
    case 'plain':
      toast(message)
      return

    case 'success':
      toast.success(message)
      return

    case 'warning':
      toast.warning(message)
      return

    case 'error':
      toast.error(message)
      return

    case 'destructive':
      toast.destructive(message)
      return
  }
}

function ToastAction({ kind, label, message }: ToastActionProps) {
  function handleActionPress() {
    showActionToast(kind, message)
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handleActionPress}
      style={looks.action}
    >
      <Text style={looks.actionLabel}>{label}</Text>
    </Pressable>
  )
}

function showToastAction(action: (typeof TOAST_ACTIONS)[number]) {
  return (
    <ToastAction
      key={action.id}
      kind={action.kind}
      label={action.label}
      message={action.message}
    />
  )
}

interface ConfirmedLineProps {
  confirmedLine: string | null
}

function ConfirmedLine({ confirmedLine }: ConfirmedLineProps) {
  const isUnconfirmed = confirmedLine == null

  if (isUnconfirmed) {
    return null
  }

  return <Text style={looks.confirmed}>{confirmedLine}</Text>
}

const actionToastStayMilliseconds = 60000

export function SonnerActionPreview() {
  const [confirmedLine, setConfirmedLine] = useState<string | null>(null)

  useEffect(function presentActionToast() {
    toast.dismiss()

    function confirmAction() {
      setConfirmedLine(copy.confirmedLine)
    }

    const toastId = toast(copy.actionMessage, {
      actionLabel: copy.actionLabel,
      onActionPress: confirmAction,
    })

    function dismissPresentedToast() {
      toast.dismiss(toastId)
    }

    return dismissPresentedToast
  }, [])

  return (
    <View style={looks.stage}>
      <ConfirmedLine confirmedLine={confirmedLine} />
      <Toaster
        duration={actionToastStayMilliseconds}
        entrance="none"
        position={CORNER_END}
      />
    </View>
  )
}

interface SonnerPreviewProps {
  position?: ToastPosition
}

function ToastTriggers() {
  return <View style={looks.actions}>{TOAST_ACTIONS.map(showToastAction)}</View>
}

export function SonnerPreview({ position = CORNER_END }: SonnerPreviewProps) {
  return (
    <SampleBoard>
      <SampleGroup note={copy.cornerNote} title={copy.cornerTitle}>
        <SampleCase api={copy.triggersApi} name={copy.triggersName} span="full">
          <View style={looks.stage}>
            <ToastTriggers />
            <Toaster entrance="none" position={position} />
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  stage: {
    alignSelf: 'stretch',
    justifyContent: 'center',
    width: '100%',
    minHeight: theme.dialogMaxWidth,
    position: 'relative',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  action: {
    alignItems: 'center',
    justifyContent: 'center',
    height: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.primary,
  },
  actionLabel: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  confirmed: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})
