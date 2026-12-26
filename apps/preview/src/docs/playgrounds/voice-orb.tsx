import { VoiceOrb } from 'base-native/voice-orb'

import copy from '@/copy/voice-orb.json'

import { createPlayground } from '../playground-section/playground'

export const voiceOrbPlayground = createPlayground({
  control: VoiceOrb,
  apiRows: copy.api,
  importsByPath: {
    'base-native/voice-orb': { VoiceOrb },
  },
  start: <VoiceOrb />,
})
