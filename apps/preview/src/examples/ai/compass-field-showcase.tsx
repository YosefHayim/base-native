import { CompassField } from 'touchmade/compass-field'

import copy from '@/copy/compass-field.json'
import { VoiceConversation } from '@/docs/stages/voice-conversation'

export function CompassFieldShowcase() {
  return <VoiceConversation Drawing={CompassField} copy={copy} />
}
