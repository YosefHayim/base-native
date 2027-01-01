import { VoiceOrb } from 'touchmade/voice-orb'

import copy from '@/copy/voice-orb.json'
import { VoiceConversation } from '@/docs/stages/voice-conversation'

export function VoiceOrbShowcase() {
  return <VoiceConversation Drawing={VoiceOrb} copy={copy} />
}
