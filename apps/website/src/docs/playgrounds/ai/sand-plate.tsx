import { SandPlate } from 'touchmade/sand-plate'

import copy from '@/copy/sand-plate.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const sandPlatePlayground = createPlayground({
  control: SandPlate,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/sand-plate': { SandPlate },
  },
  start: (
    <SandPlate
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
