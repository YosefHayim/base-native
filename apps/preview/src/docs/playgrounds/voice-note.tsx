import { VoiceNote } from 'base-native/voice-note'

import copy from '@/copy/voice-note.json'

import { createPlayground } from '../playground-section/playground'

export const voiceNotePlayground = createPlayground({
  control: VoiceNote,
  apiRows: copy.api,
  importsByPath: {
    'base-native/voice-note': { VoiceNote },
  },
  start: <VoiceNote />,
})
