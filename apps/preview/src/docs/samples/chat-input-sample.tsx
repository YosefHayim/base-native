import { ChatInput } from 'base-native/chat-input'

import copy from '@/copy/chat-input.json'

function ignorePress() {}

export function ChatInputSample() {
  return (
    <ChatInput
      defaultValue={copy.sampleMessage}
      entrance="none"
      onAttach={ignorePress}
      onSend={ignorePress}
    />
  )
}
