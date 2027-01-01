import { VoiceOrb } from 'touchmade/voice-orb'
import { VoiceConversation } from '@/docs/stages/voice-conversation'
import copy from './words.json'

export function VoiceOrbShowcase() {
  return <VoiceConversation Drawing={VoiceOrb} copy={copy} />
}
