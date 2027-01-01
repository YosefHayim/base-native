import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from 'touchmade/message-scroller'

import copy from '@/copy/message-scroller.json'

const storyHeight = 176
const storyWidth = 280
const frameBorderWidth = 1

const styles = StyleSheet.create({
  frame: {
    height: storyHeight,
    width: storyWidth,
    borderWidth: frameBorderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.background,
  },
  lines: {
    padding: design.dialogGap,
  },
  line: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
})

function showScrollerLine(line: string) {
  return (
    <MessageScrollerItem key={line}>
      <Text style={styles.line}>{line}</Text>
    </MessageScrollerItem>
  )
}

function MessageScrollerStory() {
  return (
    <MessageScrollerProvider>
      <MessageScroller style={styles.frame}>
        <MessageScrollerViewport>
          <MessageScrollerContent style={styles.lines}>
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

export const Scrolling: Story = {}
