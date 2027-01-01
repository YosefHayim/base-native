import { Flock } from 'touchmade/flock'
import { VoiceConversation } from '@/docs/stages/voice-conversation'
import copy from './words.json'

export function FlockShowcase() {
  return <VoiceConversation Drawing={Flock} copy={copy} />
}
