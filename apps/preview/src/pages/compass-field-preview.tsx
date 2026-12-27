import { CompassField } from 'base-native/compass-field'

import copy from '@/copy/compass-field.json'
import { VoiceDrawingBoard } from '@/docs/voice-drawing-board'

export function CompassFieldPreview() {
  return <VoiceDrawingBoard Drawing={CompassField} copy={copy} />
}
