import { OneLine } from 'base-native/one-line'

import copy from '@/copy/one-line.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const oneLinePlayground = createPlayground({
  control: OneLine,
  apiRows: copy.api,
  importsByPath: {
    'base-native/one-line': { OneLine },
  },
  start: (
    <OneLine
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
