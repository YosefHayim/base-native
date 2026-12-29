import { Bubble, BubbleContent } from 'touchmade/bubble'
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from 'touchmade/message-scroller'

import copy from '@/copy/message-scroller.json'

import { createPlayground } from '@/docs/playground-section/playground'

const frameSize = { width: 280, height: 200, maxWidth: '100%' } as const

export const messageScrollerPlayground = createPlayground({
  control: MessageScroller,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/bubble': { Bubble, BubbleContent },
    'touchmade/message-scroller': {
      MessageScroller,
      MessageScrollerButton,
      MessageScrollerContent,
      MessageScrollerItem,
      MessageScrollerProvider,
      MessageScrollerViewport,
    },
  },
  start: (
    <MessageScrollerProvider>
      <MessageScroller style={frameSize}>
        <MessageScrollerViewport>
          <MessageScrollerContent>
            <MessageScrollerItem>
              <Bubble variant="muted">
                <BubbleContent>{copy.showcaseUpdates[0]}</BubbleContent>
              </Bubble>
            </MessageScrollerItem>
            <MessageScrollerItem>
              <Bubble variant="muted">
                <BubbleContent>{copy.showcaseUpdates[1]}</BubbleContent>
              </Bubble>
            </MessageScrollerItem>
            <MessageScrollerItem>
              <Bubble variant="muted">
                <BubbleContent>{copy.showcaseUpdates[4]}</BubbleContent>
              </Bubble>
            </MessageScrollerItem>
            <MessageScrollerItem>
              <Bubble variant="muted">
                <BubbleContent>{copy.showcaseArrival}</BubbleContent>
              </Bubble>
            </MessageScrollerItem>
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  ),
  alsoTries: ['MessageScrollerButton direction'],
})
