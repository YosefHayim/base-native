import { SandPlate } from 'touchmade/sand-plate'

import copy from '@/copy/sand-plate.json'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'

export function SandPlateExamples() {
  return <VoiceDrawingBoard Drawing={SandPlate} copy={copy} />
}
