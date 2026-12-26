import { Envelope } from 'base-native/envelope'

import copy from '@/copy/envelope.json'

import { createPlayground } from '../playground-section/playground'

export const envelopePlayground = createPlayground({
  control: Envelope,
  apiRows: copy.api,
  importsByPath: {
    'base-native/envelope': { Envelope },
  },
  start: <Envelope />,
})
