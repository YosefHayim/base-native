import type { Meta, StoryObj } from '@storybook/react-native'
import { Alert, AlertDescription, AlertTitle } from 'base-native/alert'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/alert.json'

interface AlertCopyProps {
  title: string
  message: string
}

function AlertCopy({ title, message }: AlertCopyProps) {
  return (
    <>
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </>
  )
}

interface AlertStoryProps {
  title: string
  message: string
  variant: 'default' | 'destructive'
}

function AlertStory({ title, message, variant }: AlertStoryProps) {
  const isDefaultLook = variant == 'default'

  if (isDefaultLook) {
    return (
      <View style={looks.frame}>
        <Alert>
          <AlertCopy message={message} title={title} />
        </Alert>
      </View>
    )
  }

  return (
    <View style={looks.frame}>
      <Alert variant={variant}>
        <AlertCopy message={message} title={title} />
      </Alert>
    </View>
  )
}

interface ActionAlertProps {
  layout: 'floating' | 'banner'
  message: string
  title: string
}

function ActionAlert({ layout, message, title }: ActionAlertProps) {
  const [isShown, setIsShown] = useState(true)

  function hideAlert() {
    setIsShown(false)
  }

  const isHidden = isShown == false

  if (isHidden) {
    return null
  }

  const isBanner = layout == 'banner'
  const frame = isBanner ? looks.bannerFrame : looks.frame

  return (
    <View style={frame}>
      <Alert
        confirmLabel={copy.confirm}
        dismissLabel={copy.dismiss}
        layout={layout}
        onDismiss={hideAlert}
      >
        <AlertCopy message={message} title={title} />
      </Alert>
    </View>
  )
}

function FloatingAlert() {
  return (
    <ActionAlert
      layout="floating"
      message={copy.floatingMessage}
      title={copy.floatingTitle}
    />
  )
}

function BannerAlert() {
  return (
    <ActionAlert
      layout="banner"
      message={copy.bannerMessage}
      title={copy.bannerTitle}
    />
  )
}

const looks = StyleSheet.create({
  frame: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
  bannerFrame: {
    width: '100%',
  },
})

const meta = {
  title: 'Alert',
  component: AlertStory,
  args: {
    title: copy.defaultTitle,
    message: copy.defaultMessage,
    variant: 'default',
  },
} satisfies Meta<typeof AlertStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function dismissTheFloatingAlert({ canvas, userEvent }: PlayStep) {
  const title = canvas.getByText(copy.floatingTitle)

  await expect(title).toBeVisible()

  const dismissButton = canvas.getByRole('button', { name: copy.dismiss })

  await userEvent.click(dismissButton)

  const goneTitle = canvas.queryByText(copy.floatingTitle)

  await expect(goneTitle).toBeNull()
}

export const Default: Story = {}

export const Destructive: Story = {
  args: {
    title: copy.destructiveTitle,
    message: copy.destructiveMessage,
    variant: 'destructive',
  },
}

export const Floating: Story = {
  render: FloatingAlert,
  play: dismissTheFloatingAlert,
}

export const Banner: Story = {
  render: BannerAlert,
}
