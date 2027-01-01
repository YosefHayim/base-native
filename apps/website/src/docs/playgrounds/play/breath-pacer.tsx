import { BreathPacer } from 'touchmade/breath-pacer'

import copy from '@/copy/breath-pacer.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const breathPacerPlayground = createPlayground({
  control: BreathPacer,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/breath-pacer': { BreathPacer },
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
