import { VoiceOrb } from 'base-native/voice-orb'

import copy from '@/copy/voice-orb.json'
import { VoiceDrawingBoard } from '@/docs/voice-drawing-board'

export function VoiceOrbPreview() {
  return <VoiceDrawingBoard Drawing={VoiceOrb} copy={copy} />
}
