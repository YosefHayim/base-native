import { Peek } from 'base-native/peek'

import copy from '@/copy/peek.json'

import { createPlayground } from '../playground-section/playground'

export const peekPlayground = createPlayground({
  control: Peek,
  apiRows: copy.api,
  importsByPath: {
    'base-native/peek': { Peek },
  },
  start: <Peek />,
})
