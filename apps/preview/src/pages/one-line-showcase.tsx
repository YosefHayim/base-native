import { OneLine } from 'base-native/one-line'

import copy from '@/copy/one-line.json'
import { VoiceConversation } from '@/docs/voice-conversation'

export function OneLineShowcase() {
  return <VoiceConversation Drawing={OneLine} copy={copy} />
}
