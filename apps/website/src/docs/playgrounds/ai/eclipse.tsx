import { Eclipse } from 'touchmade/eclipse'

import copy from '@/copy/eclipse.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const eclipsePlayground = createPlayground({
  control: Eclipse,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/eclipse': { Eclipse },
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
