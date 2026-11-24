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
import type { ReactNode } from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/toast.json'

const hostMinHeight = 280
const sampleImageSide = 72

function ignorePress() {}

interface IconToastPlateProps {
  title: string
  description: string
  variant: ToastVariant
  onClose: () => void
}

export function IconToastPlate({
  title,
  description,
  variant,
  onClose,
}: IconToastPlateProps) {
  return (
    <Toast variant={variant}>
      <View style={looks.withIcon}>
        <ToastIcon />

        <View style={looks.lines}>
          <ToastTitle>{title}</ToastTitle>

          <ToastDescription>{description}</ToastDescription>

          <View style={looks.actions}>
            <ToastAction onPress={ignorePress}>{copy.action}</ToastAction>
            <ToastAction onPress={ignorePress}>{copy.secondAction}</ToastAction>
          </View>
        </View>
      </View>

      <ToastClose label={copy.closeLabel} onPress={onClose} />
    </Toast>
  )
}

interface ProgressToastPlateProps {
  portion: number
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
          height={sampleImageSide}
          source={picture}
          style={looks.thumbnail}
          width={sampleImageSide}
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
        <Avatar size="lg">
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

interface SampleFrameProps {
  caption: string
  children: ReactNode
}

function SampleFrame({ caption, children }: SampleFrameProps) {
  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{caption}</Text>
      {children}
    </View>
  )
}

export function ToastPreview() {
  return (
    <ToastProvider style={looks.host}>
      <View style={looks.stack}>
        <SampleFrame caption={copy.successCaption}>
          <IconToastPlate
            description={copy.successDescription}
            onClose={ignorePress}
            title={copy.successTitle}
            variant="success"
          />
        </SampleFrame>

        <SampleFrame caption={copy.imageCaption}>
          <ImageToastPlate />
        </SampleFrame>
      </View>
    </ToastProvider>
  )
}

const looks = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
    minHeight: hostMinHeight,
    width: '100%',
  },
  stack: {
    alignSelf: 'stretch',
    maxWidth: theme.dialogMaxWidth,
    gap: theme.dialogGap,
  },
  sample: {
    alignSelf: 'stretch',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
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
    width: sampleImageSide,
    height: sampleImageSide,
    overflow: 'hidden',
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
})
