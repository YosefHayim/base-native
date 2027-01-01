import { Listener } from 'touchmade/listener'

import copy from '@/copy/listener.json'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'

export function ListenerExamples() {
  return <VoiceDrawingBoard Drawing={Listener} copy={copy} />
}
