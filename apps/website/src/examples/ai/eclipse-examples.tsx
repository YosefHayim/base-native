import { Eclipse } from 'touchmade/eclipse'

import copy from '@/copy/eclipse.json'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'

export function EclipseExamples() {
  return <VoiceDrawingBoard Drawing={Eclipse} copy={copy} />
}
