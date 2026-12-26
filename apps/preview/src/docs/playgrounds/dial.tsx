import { Dial } from 'base-native/dial'

import copy from '@/copy/dial.json'

import { createPlayground } from '../playground-section/playground'

export const dialPlayground = createPlayground({
  control: Dial,
  apiRows: copy.api,
  importsByPath: {
    'base-native/dial': { Dial },
  },
  start: <Dial />,
})
