import { VoiceOrb } from 'base-native/voice-orb'

import copy from '@/copy/voice-orb.json'
import { VoiceConversation } from '@/docs/voice-conversation'

export function VoiceOrbShowcase() {
  return <VoiceConversation Drawing={VoiceOrb} copy={copy} />
}
