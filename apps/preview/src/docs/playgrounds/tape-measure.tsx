import { TapeMeasure } from 'base-native/tape-measure'

import copy from '@/copy/tape-measure.json'

import { createPlayground } from '../playground-section/playground'

export const tapeMeasurePlayground = createPlayground({
  control: TapeMeasure,
  apiRows: copy.api,
  importsByPath: {
    'base-native/tape-measure': { TapeMeasure },
  },
  start: <TapeMeasure />,
})
