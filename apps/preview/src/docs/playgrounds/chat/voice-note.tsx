import { VoiceNote } from 'touchmade/voice-note'

import copy from '@/copy/voice-note.json'

import { createPlayground } from '@/docs/playground-section/playground'

const noteWidth = { width: 300, maxWidth: '100%' } as const

export const voiceNotePlayground = createPlayground({
  control: VoiceNote,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/voice-note': { VoiceNote },
  },
  start: (
    <VoiceNote
      defaultState="review"
      levels={[0.2, 0.5, 0.8, 0.4, 0.9, 0.6, 0.3, 0.7, 0.5, 0.2]}
      seconds={12}
      style={noteWidth}
    />
  ),
  kinds: {
    seconds: { type: 'number', least: 2, most: 120, step: 1 },
  },
  leavesOut: ['maxSeconds', 'position', 'playing'],
})
