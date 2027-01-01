import { Eclipse } from 'touchmade/eclipse'

import copy from '@/copy/eclipse.json'
import { VoiceConversation } from '@/docs/stages/voice-conversation'

export function EclipseShowcase() {
  return <VoiceConversation Drawing={Eclipse} copy={copy} />
}
