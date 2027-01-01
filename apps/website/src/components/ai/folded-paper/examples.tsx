import { FoldedPaper } from 'touchmade/folded-paper'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'
import copy from './words.json'

export function FoldedPaperExamples() {
  return <VoiceDrawingBoard Drawing={FoldedPaper} copy={copy} />
}
