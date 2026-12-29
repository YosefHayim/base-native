import { ChatInput } from 'touchmade/chat-input'

import copy from '@/copy/chat-input.json'

function ignorePress() {}

export function ChatInputCardPicture() {
  return (
    <ChatInput
      defaultValue={copy.sampleMessage}
      entrance="none"
      onAttach={ignorePress}
      onSend={ignorePress}
    />
  )
}
