import { SourcePeek } from 'base-native/source-peek'

import copy from '@/copy/source-peek.json'

import { createPlayground } from '../playground-section/playground'

export const sourcePeekPlayground = createPlayground({
  control: SourcePeek,
  apiRows: copy.api,
  importsByPath: {
    'base-native/source-peek': { SourcePeek },
  },
  start: <SourcePeek />,
})
