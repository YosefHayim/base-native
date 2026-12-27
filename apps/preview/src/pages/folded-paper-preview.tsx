import { FoldedPaper } from 'base-native/folded-paper'

import copy from '@/copy/folded-paper.json'
import { VoiceDrawingBoard } from '@/docs/voice-drawing-board'

export function FoldedPaperPreview() {
  return <VoiceDrawingBoard Drawing={FoldedPaper} copy={copy} />
}
