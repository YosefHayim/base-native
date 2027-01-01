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

import { FittedCardPicture } from '@/docs/card-pictures/card-picture-frame'

export function MessageScrollerCardPicture() {
  return (
    <FittedCardPicture
      cardPictureHeight={scrollerCardPictureHeight}
      cardPictureWidth={scrollerCardPictureWidth}
    >
      <MessageScrollerProvider>
        <MessageScroller entrance="none" style={styles.frame}>
          <MessageScrollerViewport>
            <MessageScrollerContent style={styles.lines}>
              {copy.lines.map(showScrollerLine)}
            </MessageScrollerContent>
          </MessageScrollerViewport>

          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
    </FittedCardPicture>
  )
}

// The card draws this control in a 280 by 176 frame.
const scrollerCardPictureWidth = 280
const scrollerCardPictureHeight = 176
const scrollerBorderWidth = 1

const styles = StyleSheet.create({
  frame: {
    height: scrollerCardPictureHeight,
    width: scrollerCardPictureWidth,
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
      <Text style={styles.line}>{line}</Text>
    </MessageScrollerItem>
  )
}
