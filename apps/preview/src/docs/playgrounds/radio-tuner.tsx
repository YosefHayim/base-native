import { RadioTuner } from 'base-native/radio-tuner'

import copy from '@/copy/radio-tuner.json'

import { createPlayground } from '../playground-section/playground'

export const radioTunerPlayground = createPlayground({
  control: RadioTuner,
  apiRows: copy.api,
  importsByPath: {
    'base-native/radio-tuner': { RadioTuner },
  },
  start: <RadioTuner />,
})
