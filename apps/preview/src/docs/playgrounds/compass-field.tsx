import { CompassField } from 'base-native/compass-field'

import copy from '@/copy/compass-field.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const compassFieldPlayground = createPlayground({
  control: CompassField,
  apiRows: copy.api,
  importsByPath: {
    'base-native/compass-field': { CompassField },
  },
  start: (
    <CompassField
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
