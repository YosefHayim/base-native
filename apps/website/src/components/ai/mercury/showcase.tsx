import { Mercury } from 'touchmade/mercury'
import { VoiceConversation } from '@/docs/stages/voice-conversation'
import copy from './words.json'

export function MercuryShowcase() {
  return <VoiceConversation Drawing={Mercury} copy={copy} />
}
