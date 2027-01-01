import { OneLine } from 'touchmade/one-line'

import copy from '@/copy/one-line.json'
import { VoiceConversation } from '@/docs/stages/voice-conversation'

export function OneLineShowcase() {
  return <VoiceConversation Drawing={OneLine} copy={copy} />
}
