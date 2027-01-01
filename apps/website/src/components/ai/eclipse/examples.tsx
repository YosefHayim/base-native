import { Eclipse } from 'touchmade/eclipse'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'
import copy from './words.json'

export function EclipseExamples() {
  return <VoiceDrawingBoard Drawing={Eclipse} copy={copy} />
}
