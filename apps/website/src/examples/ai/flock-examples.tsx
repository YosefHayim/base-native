import { Flock } from 'touchmade/flock'

import copy from '@/copy/flock.json'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'

export function FlockExamples() {
  return <VoiceDrawingBoard Drawing={Flock} copy={copy} />
}
