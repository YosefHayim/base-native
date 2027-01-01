import { OneLine } from 'touchmade/one-line'
import { VoiceConversation } from '@/docs/stages/voice-conversation'
import copy from './words.json'

export function OneLineShowcase() {
  return <VoiceConversation Drawing={OneLine} copy={copy} />
}
