import { Flock } from 'touchmade/flock'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

export const flockPlayground = createPlayground({
  control: Flock,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/flock': { Flock },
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
