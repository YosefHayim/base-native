import { BreathPacer } from 'base-native/breath-pacer'

import copy from '@/copy/breath-pacer.json'

import { createPlayground } from '../playground-section/playground'

export const breathPacerPlayground = createPlayground({
  control: BreathPacer,
  apiRows: copy.api,
  importsByPath: {
    'base-native/breath-pacer': { BreathPacer },
  },
  start: <BreathPacer />,
})
