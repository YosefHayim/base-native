import { BodyMap } from 'base-native/body-map'

import copy from '@/copy/body-map.json'

import { createPlayground } from '../playground-section/playground'

export const bodyMapPlayground = createPlayground({
  control: BodyMap,
  apiRows: copy.api,
  importsByPath: {
    'base-native/body-map': { BodyMap },
  },
  start: <BodyMap />,
})
