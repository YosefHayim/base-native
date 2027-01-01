import { Eclipse } from 'touchmade/eclipse'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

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
