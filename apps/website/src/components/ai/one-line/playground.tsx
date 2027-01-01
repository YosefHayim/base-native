import { OneLine } from 'touchmade/one-line'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

export const oneLinePlayground = createPlayground({
  control: OneLine,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/one-line': { OneLine },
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
