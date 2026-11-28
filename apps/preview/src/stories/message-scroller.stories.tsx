import type { Meta, StoryObj } from '@storybook/react-native'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from 'base-native/message-scroller'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/message-scroller.json'

const storyHeight = 176
const storyWidth = 280
const frameBorderWidth = 1

const looks = StyleSheet.create({
  frame: {
    height: storyHeight,
    width: storyWidth,
    borderWidth: frameBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  lines: {
    padding: theme.dialogGap,
  },
  line: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
})

function showScrollerLine(line: string) {
  return (
    <MessageScrollerItem key={line}>
      <Text style={looks.line}>{line}</Text>
    </MessageScrollerItem>
  )
}

function MessageScrollerStory() {
  return (
    <MessageScrollerProvider>
      <MessageScroller style={looks.frame}>
        <MessageScrollerViewport>
          <MessageScrollerContent style={looks.lines}>
            {copy.lines.map(showScrollerLine)}
          </MessageScrollerContent>
        </MessageScrollerViewport>

        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}

const meta = {
  title: 'Message scroller',
  component: MessageScrollerStory,
} satisfies Meta<typeof MessageScrollerStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheColumn({ canvas }: PlayStep) {
  const [firstLine] = copy.lines

  if (firstLine == null) {
    throw new Error('first line missing')
  }

  await expect(canvas.getByRole('button')).toBeVisible()
  await expect(canvas.getByText(firstLine)).toBeVisible()
}

export const Scrolling: Story = {
  play: showTheColumn,
}
