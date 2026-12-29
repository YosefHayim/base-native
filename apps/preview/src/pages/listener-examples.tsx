import { Listener } from 'touchmade/listener'

import copy from '@/copy/listener.json'
import { VoiceDrawingBoard } from '@/docs/voice-drawing-board'

export function ListenerExamples() {
  return <VoiceDrawingBoard Drawing={Listener} copy={copy} />
}
