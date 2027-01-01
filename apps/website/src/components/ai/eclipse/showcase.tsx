import { Eclipse } from 'touchmade/eclipse'
import { VoiceConversation } from '@/docs/stages/voice-conversation'
import copy from './words.json'

export function EclipseShowcase() {
  return <VoiceConversation Drawing={Eclipse} copy={copy} />
}
