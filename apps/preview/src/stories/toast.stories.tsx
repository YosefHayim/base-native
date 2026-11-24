import type { Meta, StoryObj } from '@storybook/react-native'
import { theme } from 'base-native/theme'
import {
  Toast,
  ToastAction,
  ToastDescription,
  Toaster,
  ToastProvider,
  ToastTitle,
  toast,
} from 'base-native/toast'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/toast.json'

const triggerBorderWidth = 1
const hostMinHeight = 280

interface ToastPlateCopyProps {
  title: string
  description: string
}

interface ToastPlateProps {
  title: string
  description: string
  variant: 'default' | 'destructive'
}

interface ToastStoryProps {
  title: string
  description: string
  variant: 'default' | 'destructive'
  showLabel: string
}

function ignorePress() {}

function ToastPlateCopy({ title, description }: ToastPlateCopyProps) {
  return (
    <>
      <ToastTitle>{title}</ToastTitle>
      <ToastDescription>{description}</ToastDescription>
      <ToastAction onPress={ignorePress}>{copy.action}</ToastAction>
    </>
  )
}

function ToastPlate({ title, description, variant }: ToastPlateProps) {
  const isDefaultLook = variant == 'default'

  if (isDefaultLook) {
    return (
      <Toast>
        <ToastPlateCopy description={description} title={title} />
      </Toast>
    )
  }

  return (
    <Toast variant={variant}>
      <ToastPlateCopy description={description} title={title} />
    </Toast>
  )
}

function ToastStory({
  title,
  description,
  variant,
  showLabel,
}: ToastStoryProps) {
  function handleShowPress() {
    const isDefaultLook = variant == 'default'

    if (isDefaultLook) {
      toast({ title, description })
      return
    }

    toast({ title, description, variant })
  }

  return (
    <ToastProvider style={looks.host}>
      <View style={looks.stage}>
        <ToastPlate description={description} title={title} variant={variant} />

        <Pressable
          accessibilityRole="button"
          onPress={handleShowPress}
          style={looks.trigger}
        >
          <Text style={looks.triggerLabel}>{showLabel}</Text>
        </Pressable>
      </View>

      <Toaster />
    </ToastProvider>
  )
}

const looks = StyleSheet.create({
  host: {
    alignSelf: 'stretch',
    minHeight: hostMinHeight,
    width: '100%',
  },
  stage: {
    flex: 1,
    alignSelf: 'stretch',
    justifyContent: 'center',
    gap: theme.dialogGap,
  },
  trigger: {
    alignSelf: 'flex-start',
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

const meta = {
  title: 'Toast',
  component: ToastStory,
  args: {
    title: copy.defaultTitle,
    description: copy.defaultDescription,
    variant: 'default',
    showLabel: copy.showDefault,
  },
} satisfies Meta<typeof ToastStory>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Destructive: Story = {
  args: {
    title: copy.destructiveTitle,
    description: copy.destructiveDescription,
    variant: 'destructive',
    showLabel: copy.showDestructive,
  },
}
