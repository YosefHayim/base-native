import { Flock } from 'touchmade/flock'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'
import copy from './words.json'

export function FlockExamples() {
  return <VoiceDrawingBoard Drawing={Flock} copy={copy} />
}
