import { FoldedPaper } from 'touchmade/folded-paper'

import copy from '@/copy/folded-paper.json'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'

export function FoldedPaperExamples() {
  return <VoiceDrawingBoard Drawing={FoldedPaper} copy={copy} />
}
