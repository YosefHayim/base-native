import { SandPlate } from 'touchmade/sand-plate'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'
import copy from './words.json'

export function SandPlateExamples() {
  return <VoiceDrawingBoard Drawing={SandPlate} copy={copy} />
}
