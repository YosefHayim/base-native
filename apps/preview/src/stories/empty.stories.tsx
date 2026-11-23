import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'base-native/empty'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/empty.json'

function EmptyStory() {
  return (
    <Empty style={looks.empty}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Text style={looks.mediaMark}>{copy.mediaMark}</Text>
        </EmptyMedia>
        <EmptyTitle>{copy.emptyTitle}</EmptyTitle>
        <EmptyDescription>{copy.emptyDescription}</EmptyDescription>
      </EmptyHeader>

      <EmptyContent>
        <Button label={copy.emptyAction} variant="outline" />
      </EmptyContent>
    </Empty>
  )
}

const meta = {
  title: 'Empty',
  component: EmptyStory,
} satisfies Meta<typeof EmptyStory>

export default meta

type Story = StoryObj<typeof meta>

export const Composed: Story = {}

const looks = StyleSheet.create({
  empty: {
    maxWidth: theme.dialogMaxWidth,
  },
  mediaMark: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
  },
})
