import { CompassField } from 'touchmade/compass-field'
import { VoiceConversation } from '@/docs/stages/voice-conversation'
import copy from './words.json'

export function CompassFieldShowcase() {
  return <VoiceConversation Drawing={CompassField} copy={copy} />
}
