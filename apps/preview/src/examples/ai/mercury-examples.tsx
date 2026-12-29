import { Mercury } from 'touchmade/mercury'

import copy from '@/copy/mercury.json'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'

export function MercuryExamples() {
  return <VoiceDrawingBoard Drawing={Mercury} copy={copy} />
}
