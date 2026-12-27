import { Eclipse } from 'base-native/eclipse'

import copy from '@/copy/eclipse.json'
import { VoiceDrawingBoard } from '@/docs/voice-drawing-board'

export function EclipsePreview() {
  return <VoiceDrawingBoard Drawing={Eclipse} copy={copy} />
}
