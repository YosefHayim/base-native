import { Bubble, BubbleContent } from 'base-native/bubble'
import { SwipeReply } from 'base-native/swipe-reply'

import copy from '@/copy/swipe-reply.json'

import { createPlayground } from '../playground-section/playground'

const messageWidth = { width: 300 }

export const swipeReplyPlayground = createPlayground({
  control: SwipeReply,
  apiRows: copy.api,
  importsByPath: {
    'base-native/bubble': { Bubble, BubbleContent },
    'base-native/swipe-reply': { SwipeReply },
  },
  start: (
    <SwipeReply
      align="start"
      label={copy.replyTo}
      onReply={handleReply}
      style={messageWidth}
    >
      <Bubble variant="muted">
        <BubbleContent>{copy.startText}</BubbleContent>
      </Bubble>
    </SwipeReply>
  ),
})

function handleReply() {}
