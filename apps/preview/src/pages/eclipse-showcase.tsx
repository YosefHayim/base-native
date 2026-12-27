import { Eclipse } from 'base-native/eclipse'

import copy from '@/copy/eclipse.json'
import { VoiceConversation } from '@/docs/voice-conversation'

export function EclipseShowcase() {
  return <VoiceConversation Drawing={Eclipse} copy={copy} />
}
