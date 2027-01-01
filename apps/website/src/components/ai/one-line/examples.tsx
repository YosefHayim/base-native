import { OneLine } from 'touchmade/one-line'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'
import copy from './words.json'

export function OneLineExamples() {
  return <VoiceDrawingBoard Drawing={OneLine} copy={copy} />
}
