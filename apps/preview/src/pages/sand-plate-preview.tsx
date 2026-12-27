import { SandPlate } from 'base-native/sand-plate'

import copy from '@/copy/sand-plate.json'
import { VoiceDrawingBoard } from '@/docs/voice-drawing-board'

export function SandPlatePreview() {
  return <VoiceDrawingBoard Drawing={SandPlate} copy={copy} />
}
