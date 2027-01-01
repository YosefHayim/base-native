import { VoiceOrb } from 'touchmade/voice-orb'
import { VoiceDrawingBoard } from '@/docs/stages/voice-drawing-board'
import copy from './words.json'

export function VoiceOrbExamples() {
  return <VoiceDrawingBoard Drawing={VoiceOrb} copy={copy} />
}
