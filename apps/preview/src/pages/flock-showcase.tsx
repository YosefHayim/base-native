import { Flock } from 'touchmade/flock'

import copy from '@/copy/flock.json'
import { VoiceConversation } from '@/docs/voice-conversation'

export function FlockShowcase() {
  return <VoiceConversation Drawing={Flock} copy={copy} />
}
