import { Mercury } from 'touchmade/mercury'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'
import copy from './words.json'

export function MercuryExamples() {
  return <VoiceDrawingBoard Drawing={Mercury} copy={copy} />
}
