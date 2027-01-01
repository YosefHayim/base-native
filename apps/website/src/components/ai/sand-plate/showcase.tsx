import { SandPlate } from 'touchmade/sand-plate'
import { VoiceConversation } from '@/docs/stages/voice-conversation'
import copy from './words.json'

export function SandPlateShowcase() {
  return <VoiceConversation Drawing={SandPlate} copy={copy} />
}
