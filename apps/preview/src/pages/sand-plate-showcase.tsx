import { SandPlate } from 'base-native/sand-plate'

import copy from '@/copy/sand-plate.json'
import { VoiceConversation } from '@/docs/voice-conversation'

export function SandPlateShowcase() {
  return <VoiceConversation Drawing={SandPlate} copy={copy} />
}
