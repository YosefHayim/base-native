import { CompassField } from 'touchmade/compass-field'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

export const compassFieldPlayground = createPlayground({
  control: CompassField,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/compass-field': { CompassField },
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
    pointsTo: { type: 'number', least: 0, most: 360, step: 15 },
  },
  dataTypes: { state: 'VoiceOrbState' },
  leavesOut: ['defaultState'],
})
