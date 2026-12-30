import { useRef } from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { Avatar, AvatarFallback } from 'touchmade/avatar'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  Toaster,
  ToastIcon,
  ToastTitle,
  type ToastVariant,
  toast,
} from 'touchmade/toast'

import copy from '@/copy/toast.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

// Each example shows only its own toasts.
const KINDS_TOASTER = 'kinds'
const WAITING_TOASTER = 'waiting'
const SENDING_MILLISECONDS = 1400
const EXAMPLE_IMAGE_SIDE = 72

interface ToastCall {
  label: string
  message: string
  variant: ToastVariant
}

interface IconToastPlateProps {
  title: string
  description: string
  variant: ToastVariant
  onClose?: () => void
}

interface ProgressToastPlateProps {
  portion: number
}

const TOAST_CALLS: readonly ToastCall[] = [
  { label: copy.plainLabel, message: copy.plainMessage, variant: 'default' },
  {
    label: copy.successLabel,
    message: copy.successMessage,
    variant: 'success',
  },
  {
    label: copy.warningLabel,
    message: copy.warningMessage,
    variant: 'warning',
  },
  { label: copy.errorLabel, message: copy.errorMessage, variant: 'error' },
  {
    label: copy.destructiveLabel,
    message: copy.destructiveMessage,
    variant: 'destructive',
  },
]

export function ToastExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.callsNote} title={copy.callsTitle}>
        <ExampleCase api={copy.kindsApi} name={copy.kindsName} span="full">
          <KindsExample />
        </ExampleCase>

        <ExampleCase api={copy.waitingApi} name={copy.waitingName} span="full">
          <WaitingExample />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <ExampleCase api={copy.imageApi} name={copy.imageCaption} span="half">
          <ImageToastPlate />
        </ExampleCase>

        <ExampleCase
          api={copy.progressApi}
          name={copy.progressCaption}
          span="half"
        >
          <ProgressToastPlate portion={0.75} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function KindsExample() {
  return (
    <View style={styles.stage}>
      <View style={styles.calls}>
        {TOAST_CALLS.map(function showCall({ label, message, variant }) {
          function callToast() {
            toast(message, { variant, toasterId: KINDS_TOASTER })
          }

          return (
            <Button
              entrance="none"
              key={variant}
              label={label}
              variant="secondary"
              onPress={callToast}
            />
          )
        })}
      </View>

      <Toaster words={{ close: copy.closeLabel }} toasterId={KINDS_TOASTER} />
    </View>
  )
}

export function WaitingExample() {
  const tryCount = useRef(0)

  // The connection comes back after the first try.
  function sendInvoice() {
    tryCount.current += 1

    const isFirstTry = tryCount.current % 2 == 1

    return new Promise<void>(function waitForServer(finish, fail) {
      function answer() {
        if (isFirstTry) {
          fail(new Error(copy.waitingError))
          return
        }

        finish()
      }

      setTimeout(answer, SENDING_MILLISECONDS)
    })
  }

  function callToast() {
    toast.promise(
      sendInvoice,
      {
        loading: copy.waitingLoading,
        success: copy.waitingSuccess,
        error: copy.waitingError,
        retryLabel: copy.waitingRetry,
      },
      { id: 'invoice', toasterId: WAITING_TOASTER },
    )
  }

  return (
    <View style={styles.lowStage}>
      <Button entrance="none" label={copy.waitingTrigger} onPress={callToast} />
      <Toaster words={{ close: copy.closeLabel }} toasterId={WAITING_TOASTER} />
    </View>
  )
}

export function IconToastPlate({
  title,
  description,
  variant,
  onClose,
}: IconToastPlateProps) {
  const content = (
    <View style={styles.withIcon}>
      <ToastIcon />

      <View style={styles.lines}>
        <ToastTitle>{title}</ToastTitle>
        <ToastDescription>{description}</ToastDescription>

        <View style={styles.actions}>
          <ToastAction onPress={ignorePress}>{copy.action}</ToastAction>
          <ToastAction onPress={ignorePress}>{copy.secondAction}</ToastAction>
        </View>
      </View>
    </View>
  )

  if (onClose == null) {
    return <Toast variant={variant}>{content}</Toast>
  }

  return (
    <Toast variant={variant} onClose={onClose}>
      {content}
      <ToastClose label={copy.closeLabel} />
    </Toast>
  )
}

export function ProgressToastPlate({ portion }: ProgressToastPlateProps) {
  return (
    <Toast progressLabel={copy.uploadedLine} progressPortion={portion}>
      <View style={styles.withIcon}>
        <ToastIcon />

        <View style={styles.lines}>
          <ToastTitle>{copy.progressTitle}</ToastTitle>
          <ToastDescription>{copy.progressDescription}</ToastDescription>
        </View>
      </View>
    </Toast>
  )
}

export function ImageToastPlate() {
  return (
    <Toast>
      <View style={styles.withPicture}>
        <Image
          accessibilityLabel={copy.imageLabel}
          source={{ uri: copy.sampleImageAddress }}
          style={styles.thumbnail}
        />

        <View style={styles.lines}>
          <ToastTitle>{copy.imageTitle}</ToastTitle>
          <ToastDescription>{copy.imageDescription}</ToastDescription>
        </View>
      </View>
    </Toast>
  )
}

export function AvatarToastPlate() {
  return (
    <Toast>
      <View style={styles.withPicture}>
        <Avatar entrance="none" size="lg">
          <AvatarFallback>{copy.personInitials}</AvatarFallback>
        </Avatar>

        <View style={styles.lines}>
          <View style={styles.nameLine}>
            <ToastTitle>{copy.personName}</ToastTitle>
            <Text style={styles.time}>{copy.sentTime}</Text>
          </View>

          <ToastDescription>{copy.avatarMessage}</ToastDescription>
        </View>
      </View>
    </Toast>
  )
}

function ignorePress() {}

const styles = StyleSheet.create({
  stage: {
    alignSelf: 'stretch',
    height: 360,
  },
  lowStage: {
    alignSelf: 'stretch',
    alignItems: 'center',
    height: 160,
  },
  calls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: design.actionGap,
  },
  withIcon: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: design.actionGap,
  },
  withPicture: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  lines: {
    flex: 1,
    gap: 2,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: design.actionGap,
    marginTop: 8,
  },
  nameLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: design.actionGap,
  },
  time: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  thumbnail: {
    width: EXAMPLE_IMAGE_SIDE,
    height: EXAMPLE_IMAGE_SIDE,
    borderRadius: design.radiusMedium,
    backgroundColor: design.secondary,
  },
})
