import { Mercury } from 'touchmade/mercury'

import copy from '@/copy/mercury.json'
import { VoiceDrawingBoard } from '@/docs/voice-drawing-board'

export function MercuryPreview() {
  return <VoiceDrawingBoard Drawing={Mercury} copy={copy} />
}
