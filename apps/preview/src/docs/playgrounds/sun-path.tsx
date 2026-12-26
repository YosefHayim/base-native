import { SunPath } from 'base-native/sun-path'

import copy from '@/copy/sun-path.json'

import { createPlayground } from '../playground-section/playground'

export const sunPathPlayground = createPlayground({
  control: SunPath,
  apiRows: copy.api,
  importsByPath: {
    'base-native/sun-path': { SunPath },
  },
  start: <SunPath />,
})
