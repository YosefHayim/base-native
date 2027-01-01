import { SandPlate } from 'touchmade/sand-plate'

import copy from '@/copy/sand-plate.json'
import { VoiceConversation } from '@/docs/stages/voice-conversation'

export function SandPlateShowcase() {
  return <VoiceConversation Drawing={SandPlate} copy={copy} />
}
