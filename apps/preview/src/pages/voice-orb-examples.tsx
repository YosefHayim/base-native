import { VoiceOrb } from 'touchmade/voice-orb'

import copy from '@/copy/voice-orb.json'
import { VoiceDrawingBoard } from '@/docs/voice-drawing-board'

export function VoiceOrbExamples() {
  return <VoiceDrawingBoard Drawing={VoiceOrb} copy={copy} />
}
