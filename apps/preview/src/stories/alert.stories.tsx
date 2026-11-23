import type { Meta, StoryObj } from '@storybook/react-native'
import { Alert, AlertDescription, AlertTitle } from 'base-native/alert'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '../copy/alert.json'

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

const looks = StyleSheet.create({
  frame: {
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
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

export const Default: Story = {}

export const Destructive: Story = {
  args: {
    title: copy.destructiveTitle,
    message: copy.destructiveMessage,
    variant: 'destructive',
  },
}
