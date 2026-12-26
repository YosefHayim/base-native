import { BreathPacer } from 'base-native/breath-pacer'

import copy from '@/copy/breath-pacer.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const breathPacerPlayground = createPlayground({
  control: BreathPacer,
  apiRows: copy.api,
  importsByPath: {
    'base-native/breath-pacer': { BreathPacer },
  },
  start: (
    <BreathPacer
      pattern={{ in: 4, holdFull: 4, out: 6 }}
      rounds={3}
      running={false}
      size="md"
      onRunningChange={changesSetting('running')}
    />
  ),
  kinds: {
    rounds: { type: 'number', least: 1, most: 10, step: 1 },
  },
  leavesOut: ['defaultRunning'],
})
