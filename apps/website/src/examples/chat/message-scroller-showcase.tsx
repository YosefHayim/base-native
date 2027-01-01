import { useState } from 'react'
import { StyleSheet } from 'react-native'
import { Bubble, BubbleContent } from 'touchmade/bubble'
import { Button } from 'touchmade/button'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from 'touchmade/message-scroller'

import copy from '@/copy/message-scroller.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function MessageScrollerShowcase() {
  const [isDelivered, setIsDelivered] = useState(false)

  function handleToggle() {
    const willBeDelivered = isDelivered == false

    setIsDelivered(willBeDelivered)
  }

  function readButtonLabel() {
    if (isDelivered) {
      return copy.showcaseRewind
    }

    return copy.showcaseAdvance
  }

  const buttonLabel = readButtonLabel()

  return (
    <ShowcaseSheet>
      <MessageScrollerProvider>
        <MessageScroller entrance="none" style={styles.frame}>
          <MessageScrollerViewport>
            <MessageScrollerContent style={styles.lines}>
              {copy.showcaseUpdates.map(showUpdate)}
              <Arrival isDelivered={isDelivered} />
            </MessageScrollerContent>
          </MessageScrollerViewport>

          <MessageScrollerButton style={styles.jump} />
        </MessageScroller>
      </MessageScrollerProvider>

      <Button label={buttonLabel} variant="secondary" onPress={handleToggle} />
    </ShowcaseSheet>
  )
}

function showUpdate(update: string) {
  return (
    <MessageScrollerItem key={update}>
      <Bubble entrance="none" variant="secondary">
        <BubbleContent>{update}</BubbleContent>
      </Bubble>
    </MessageScrollerItem>
  )
}

function Arrival({ isDelivered }: { isDelivered: boolean }) {
  if (isDelivered == false) {
    return null
  }

  return (
    <MessageScrollerItem>
      <Bubble entrance="fade">
        <BubbleContent>{copy.showcaseArrival}</BubbleContent>
      </Bubble>
    </MessageScrollerItem>
  )
}

const styles = StyleSheet.create({
  frame: {
    height: 260,
  },
  lines: {
    gap: 8,
  },
  // Bubbles stop short of the end edge, so the button there covers no words.
  jump: {
    alignSelf: 'flex-end',
  },
})
