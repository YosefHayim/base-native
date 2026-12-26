import type { Meta, StoryObj } from '@storybook/react-native'
import { theme } from 'base-native/theme'
import {
  Toaster,
  ToastProvider,
  type ToastVariant,
  toast,
} from 'base-native/toast'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, screen, waitFor } from 'storybook/test'

import copy from '@/copy/toast.json'
import {
  AvatarToastPlate,
  IconToastPlate,
  ImageToastPlate,
  ProgressToastPlate,
} from '@/pages/toast-preview'
import { dragSlowly, waitMilliseconds } from '@/stories/drag'

const triggerBorderWidth = 1
const hostMinHeight = 280

function ignorePress() {}

interface ToastStoryProps {
  title: string
  description: string
  variant: ToastVariant
  showLabel: string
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
        <IconToastPlate
          description={description}
          onClose={ignorePress}
          title={title}
          variant={variant}
        />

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

function SuccessToastStory() {
  const [isShown, setIsShown] = useState(true)

  function handleClosePress() {
    setIsShown(false)
  }

  const isHidden = isShown == false

  if (isHidden) {
    return <View style={looks.host} />
  }

  return (
    <ToastProvider style={looks.host}>
      <View style={looks.stage}>
        <IconToastPlate
          description={copy.successDescription}
          onClose={handleClosePress}
          title={copy.successTitle}
          variant="success"
        />
      </View>
    </ToastProvider>
  )
}

function ProgressToastStory() {
  const uploadedPortion = 0.75

  return (
    <ToastProvider style={looks.host}>
      <View style={looks.stage}>
        <ProgressToastPlate portion={uploadedPortion} />
      </View>
    </ToastProvider>
  )
}

function ImageToastStory() {
  return (
    <ToastProvider style={looks.host}>
      <View style={looks.stage}>
        <ImageToastPlate />
      </View>
    </ToastProvider>
  )
}

function AvatarToastStory() {
  return (
    <ToastProvider style={looks.host}>
      <View style={looks.stage}>
        <AvatarToastPlate />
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

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function dismissTheSuccessToast({ userEvent }: PlayStep) {
  async function showTheTitle() {
    const title = screen.getByText(copy.successTitle)

    await expect(title).toBeVisible()
  }

  await waitFor(showTheTitle)

  const closeButton = screen.getByRole('button', { name: copy.closeLabel })

  await userEvent.click(closeButton)

  await expect(screen.queryByText(copy.successTitle)).toBeNull()
}

export const Default: Story = {}

export const Gray: Story = {
  args: {
    title: copy.grayTitle,
    description: copy.grayDescription,
    variant: 'gray',
    showLabel: copy.showGray,
  },
}

export const Brand: Story = {
  args: {
    title: copy.brandTitle,
    description: copy.brandDescription,
    variant: 'brand',
    showLabel: copy.showBrand,
  },
}

export const Destructive: Story = {
  args: {
    title: copy.destructiveTitle,
    description: copy.destructiveDescription,
    variant: 'destructive',
    showLabel: copy.showDestructive,
  },
}

export const Warning: Story = {
  args: {
    title: copy.warningTitle,
    description: copy.warningDescription,
    variant: 'warning',
    showLabel: copy.showWarning,
  },
}

export const Success: Story = {
  render: SuccessToastStory,
  play: dismissTheSuccessToast,
}

export const Progress: Story = {
  render: ProgressToastStory,
}

export const Image: Story = {
  render: ImageToastStory,
}

export const Avatar: Story = {
  render: AvatarToastStory,
}

async function swipeShortThenFar({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText(copy.showDefault))

  await waitFor(async function hasNewToast() {
    await expect(canvas.getAllByRole('alert')).toHaveLength(2)
  })

  const [fixedToast, newToast] = canvas.getAllByRole('alert')

  if (fixedToast == null || newToast == null) {
    throw new Error('Expected the fixed toast and the new one')
  }

  await dragSlowly(newToast, 40)
  await expect(canvas.getAllByRole('alert')).toHaveLength(2)

  await dragSlowly(newToast, 100)

  await waitFor(async function isGone() {
    await expect(canvas.getAllByRole('alert')).toHaveLength(1)
  })

  await dragSlowly(fixedToast, 100)
  await expect(fixedToast).toBeVisible()
}

async function keepAFingerOnIt({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText(copy.showDefault))

  await waitFor(async function hasNewToast() {
    await expect(canvas.getAllByRole('alert')).toHaveLength(2)
  })

  const newToast = canvas.getAllByRole('alert')[1]

  if (newToast == null) {
    throw new Error('Expected a new toast')
  }

  // A toast normally leaves after 4 seconds.
  fireEvent.touchStart(newToast)
  await waitMilliseconds(4500)
  await expect(newToast).toBeVisible()

  fireEvent.touchEnd(newToast)

  await waitFor(
    async function isGone() {
      await expect(canvas.getAllByRole('alert')).toHaveLength(1)
    },
    { timeout: 4500 },
  )
}

export const TimeWaitsUnderAFinger: Story = {
  play: keepAFingerOnIt,
}

export const FarSwipeDismissesOnlyAToastThatCanLeave: Story = {
  play: swipeShortThenFar,
}
