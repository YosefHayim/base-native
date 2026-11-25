import { Avatar, AvatarFallback } from 'base-native/avatar'
import { theme } from 'base-native/theme'
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastIcon,
  ToastProvider,
  ToastTitle,
  type ToastVariant,
} from 'base-native/toast'
import { Image, StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/toast.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const SAMPLE_IMAGE_SIDE = 72

function ignorePress() {}

type ToastKind = 'success' | 'image'

interface ToastSample {
  kind: ToastKind
  name: string
  api: string
}

interface IconToastPlateProps {
  title: string
  description: string
  variant: ToastVariant
  onClose: () => void
}

interface ProgressToastPlateProps {
  portion: number
}

const TOAST_SAMPLES: readonly ToastSample[] = [
  {
    kind: 'success',
    name: copy.successCaption,
    api: copy.successApi,
  },
  {
    kind: 'image',
    name: copy.imageCaption,
    api: copy.imageApi,
  },
]

function showToastAction(actionLabel: string) {
  return (
    <ToastAction key={actionLabel} onPress={ignorePress}>
      {actionLabel}
    </ToastAction>
  )
}

export function IconToastPlate({
  title,
  description,
  variant,
  onClose,
}: IconToastPlateProps) {
  const actionLabels = [copy.action, copy.secondAction]

  return (
    <Toast variant={variant}>
      <View style={looks.withIcon}>
        <ToastIcon />

        <View style={looks.lines}>
          <ToastTitle>{title}</ToastTitle>

          <ToastDescription>{description}</ToastDescription>

          <View style={looks.actions}>{actionLabels.map(showToastAction)}</View>
        </View>
      </View>

      <ToastClose label={copy.closeLabel} onPress={onClose} />
    </Toast>
  )
}

export function ProgressToastPlate({ portion }: ProgressToastPlateProps) {
  return (
    <Toast progressLabel={copy.uploadedLine} progressPortion={portion}>
      <View style={looks.withIcon}>
        <ToastIcon />

        <View style={looks.lines}>
          <ToastTitle>{copy.progressTitle}</ToastTitle>
          <ToastDescription>{copy.progressDescription}</ToastDescription>
        </View>
      </View>

      <ToastClose label={copy.closeLabel} onPress={ignorePress} />
    </Toast>
  )
}

export function ImageToastPlate() {
  const picture = { uri: copy.sampleImageAddress }

  return (
    <Toast>
      <View style={looks.withIcon}>
        <Image
          accessibilityLabel={copy.imageLabel}
          height={SAMPLE_IMAGE_SIDE}
          source={picture}
          style={looks.thumbnail}
          width={SAMPLE_IMAGE_SIDE}
        />

        <View style={looks.lines}>
          <ToastTitle>{copy.imageTitle}</ToastTitle>
          <ToastDescription>{copy.imageDescription}</ToastDescription>
        </View>
      </View>

      <ToastClose label={copy.closeLabel} onPress={ignorePress} />
    </Toast>
  )
}

export function AvatarToastPlate() {
  return (
    <Toast>
      <View style={looks.withIcon}>
        <Avatar entrance="none" size="lg">
          <AvatarFallback>{copy.personInitials}</AvatarFallback>
        </Avatar>

        <View style={looks.lines}>
          <View style={looks.nameLine}>
            <ToastTitle>{copy.personName}</ToastTitle>
            <Text style={looks.time}>{copy.sentTime}</Text>
          </View>

          <ToastDescription>{copy.avatarMessage}</ToastDescription>
        </View>
      </View>

      <ToastClose label={copy.closeLabel} onPress={ignorePress} />
    </Toast>
  )
}

function showToastPlate(kind: ToastKind) {
  const isSuccess = kind == 'success'

  if (isSuccess) {
    return (
      <IconToastPlate
        description={copy.successDescription}
        onClose={ignorePress}
        title={copy.successTitle}
        variant="success"
      />
    )
  }

  return <ImageToastPlate />
}

function showToastSample(sample: ToastSample) {
  const plate = showToastPlate(sample.kind)

  return (
    <SampleCase
      key={sample.kind}
      api={sample.api}
      name={sample.name}
      span="half"
    >
      <View style={looks.fill}>{plate}</View>
    </SampleCase>
  )
}

export function ToastPreview() {
  return (
    <ToastProvider style={looks.host}>
      <SampleBoard>
        <SampleGroup note={copy.looksNote} title={copy.looksTitle}>
          {TOAST_SAMPLES.map(showToastSample)}
        </SampleGroup>
      </SampleBoard>
    </ToastProvider>
  )
}

const looks = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
    width: '100%',
  },
  fill: {
    alignSelf: 'stretch',
    width: '100%',
  },
  withIcon: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.actionGap,
  },
  lines: {
    flexShrink: 1,
    gap: theme.captionGap,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  nameLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: theme.actionGap,
  },
  time: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  thumbnail: {
    width: SAMPLE_IMAGE_SIDE,
    height: SAMPLE_IMAGE_SIDE,
    overflow: 'hidden',
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
})
