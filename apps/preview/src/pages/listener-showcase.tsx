import { Listener } from 'base-native/listener'

import copy from '@/copy/listener.json'
import { VoiceConversation } from '@/docs/voice-conversation'

export function ListenerShowcase() {
  return <VoiceConversation Drawing={Listener} copy={copy} />
}
