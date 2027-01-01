import { Listener } from 'touchmade/listener'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'
import copy from './words.json'

export function ListenerExamples() {
  return <VoiceDrawingBoard Drawing={Listener} copy={copy} />
}
