import { Bubble, BubbleContent } from 'touchmade/bubble'
import { ChatInput } from 'touchmade/chat-input'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from 'touchmade/message'

import copy from '@/copy/message.json'

import { createPlayground } from '@/docs/playground-section/playground'

export const messagePlayground = createPlayground({
  control: Message,
  apiRows: copy.api,
  otherKitParts: [ChatInput],
  importsByPath: {
    'touchmade/bubble': { Bubble, BubbleContent },
    'touchmade/message': {
      Message,
      MessageAvatar,
      MessageContent,
      MessageFooter,
      MessageHeader,
    },
  },
  start: (
    <Message>
      <MessageAvatar>{copy.showcaseInitials}</MessageAvatar>
      <MessageContent>
        <MessageHeader>{copy.showcaseSender}</MessageHeader>
        <Bubble variant="muted">
          <BubbleContent>{copy.showcaseNote}</BubbleContent>
        </Bubble>
        <MessageFooter>{copy.showcaseSent}</MessageFooter>
      </MessageContent>
    </Message>
  ),
})
