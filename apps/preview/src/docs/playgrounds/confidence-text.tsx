import { ConfidenceText } from 'base-native/confidence-text'

import copy from '@/copy/confidence-text.json'

import { createPlayground } from '../playground-section/playground'

export const confidenceTextPlayground = createPlayground({
  control: ConfidenceText,
  apiRows: copy.api,
  importsByPath: {
    'base-native/confidence-text': { ConfidenceText },
  },
  start: <ConfidenceText />,
})
