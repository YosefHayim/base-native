import { Listener } from 'touchmade/listener'
import { VoiceConversation } from '@/docs/stages/voice-conversation'
import copy from './words.json'

export function ListenerShowcase() {
  return <VoiceConversation Drawing={Listener} copy={copy} />
}
