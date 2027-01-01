import { Mercury } from 'touchmade/mercury'

import copy from '@/copy/mercury.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const mercuryPlayground = createPlayground({
  control: Mercury,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/mercury': { Mercury },
  },
  start: (
    <Mercury
      level={0.6}
      size="lg"
      state="thinking"
      onStateChange={changesSetting('state')}
    />
  ),
  kinds: {
    level: { type: 'number', least: 0, most: 1, step: 0.05 },
  },
  dataTypes: { state: 'VoiceOrbState' },
  leavesOut: ['defaultState'],
})
