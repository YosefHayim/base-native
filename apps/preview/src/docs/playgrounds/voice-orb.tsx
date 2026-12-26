import { VoiceOrb } from 'base-native/voice-orb'

import copy from '@/copy/voice-orb.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const voiceOrbPlayground = createPlayground({
  control: VoiceOrb,
  apiRows: copy.api,
  importsByPath: {
    'base-native/voice-orb': { VoiceOrb },
  },
  start: (
    <VoiceOrb
      level={0.6}
      size="lg"
      state="listening"
      onStateChange={changesSetting('state')}
    />
  ),
  kinds: {
    level: { type: 'number', least: 0, most: 1, step: 0.05 },
  },
  dataTypes: { state: 'VoiceOrbState' },
  leavesOut: ['defaultState'],
})
