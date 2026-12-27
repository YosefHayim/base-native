import { Eclipse } from 'base-native/eclipse'

import copy from '@/copy/eclipse.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const eclipsePlayground = createPlayground({
  control: Eclipse,
  apiRows: copy.api,
  importsByPath: {
    'base-native/eclipse': { Eclipse },
  },
  start: (
    <Eclipse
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
