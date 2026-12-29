import { Listener } from 'touchmade/listener'

import copy from '@/copy/listener.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const listenerPlayground = createPlayground({
  control: Listener,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/listener': { Listener },
  },
  start: (
    <Listener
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
