import { design } from 'base-native/design'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from 'base-native/message-scroller'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/message-scroller.json'

import { FittedSample } from './sample-frame'

export function MessageScrollerSample() {
  return (
    <FittedSample
      sampleHeight={scrollerSampleHeight}
      sampleWidth={scrollerSampleWidth}
    >
      <MessageScrollerProvider>
        <MessageScroller entrance="none" style={looks.frame}>
          <MessageScrollerViewport>
            <MessageScrollerContent style={looks.lines}>
              {copy.lines.map(showScrollerLine)}
            </MessageScrollerContent>
          </MessageScrollerViewport>

          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
    </FittedSample>
  )
}

// The preview draws this control in a 280 by 176 frame.
const scrollerSampleWidth = 280
const scrollerSampleHeight = 176
const scrollerBorderWidth = 1

const looks = StyleSheet.create({
  frame: {
    height: scrollerSampleHeight,
    width: scrollerSampleWidth,
    borderWidth: scrollerBorderWidth,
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
      <Text style={looks.line}>{line}</Text>
    </MessageScrollerItem>
  )
}
