import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ChatInput } from 'touchmade/chat-input'
import { SwipeReply } from 'touchmade/swipe-reply'

import copy from '@/copy/swipe-reply.json'

import { createPlayground } from '@/docs/playground-section/playground'

const messageWidth = { width: 300 }

export const swipeReplyPlayground = createPlayground({
  control: SwipeReply,
  apiRows: copy.api,
  otherKitParts: [ChatInput],
  importsByPath: {
    'touchmade/bubble': { Bubble, BubbleContent },
    'touchmade/swipe-reply': { SwipeReply },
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
