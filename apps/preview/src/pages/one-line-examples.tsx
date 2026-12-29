import { OneLine } from 'touchmade/one-line'

import copy from '@/copy/one-line.json'
import { VoiceDrawingBoard } from '@/docs/voice-drawing-board'

export function OneLineExamples() {
  return <VoiceDrawingBoard Drawing={OneLine} copy={copy} />
}
