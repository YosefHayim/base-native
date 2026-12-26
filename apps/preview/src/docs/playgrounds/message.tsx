import { Bubble, BubbleContent } from 'base-native/bubble'
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from 'base-native/message'

import copy from '@/copy/message.json'

import { createPlayground } from '../playground-section/playground'

export const messagePlayground = createPlayground({
  control: Message,
  apiRows: copy.api,
  importsByPath: {
    'base-native/bubble': { Bubble, BubbleContent },
    'base-native/message': {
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
