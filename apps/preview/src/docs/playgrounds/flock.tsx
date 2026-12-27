import { Flock } from 'base-native/flock'

import copy from '@/copy/flock.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const flockPlayground = createPlayground({
  control: Flock,
  apiRows: copy.api,
  importsByPath: {
    'base-native/flock': { Flock },
  },
  start: (
    <Flock
      level={0.6}
      size="lg"
      state="speaking"
      onStateChange={changesSetting('state')}
    />
  ),
  kinds: {
    level: { type: 'number', least: 0, most: 1, step: 0.05 },
  },
  dataTypes: { state: 'VoiceOrbState' },
  leavesOut: ['defaultState'],
})
