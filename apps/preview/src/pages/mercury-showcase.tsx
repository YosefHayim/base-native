import { Mercury } from 'touchmade/mercury'

import copy from '@/copy/mercury.json'
import { VoiceConversation } from '@/docs/voice-conversation'

export function MercuryShowcase() {
  return <VoiceConversation Drawing={Mercury} copy={copy} />
}
