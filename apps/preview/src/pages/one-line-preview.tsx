import { OneLine } from 'base-native/one-line'

import copy from '@/copy/one-line.json'
import { VoiceDrawingBoard } from '@/docs/voice-drawing-board'

export function OneLinePreview() {
  return <VoiceDrawingBoard Drawing={OneLine} copy={copy} />
}
