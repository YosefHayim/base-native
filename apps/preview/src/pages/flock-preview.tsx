import { Flock } from 'touchmade/flock'

import copy from '@/copy/flock.json'
import { VoiceDrawingBoard } from '@/docs/voice-drawing-board'

export function FlockPreview() {
  return <VoiceDrawingBoard Drawing={Flock} copy={copy} />
}
