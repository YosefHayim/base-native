import { PriceTug } from 'base-native/price-tug'

import copy from '@/copy/price-tug.json'

import { createPlayground } from '../playground-section/playground'

export const priceTugPlayground = createPlayground({
  control: PriceTug,
  apiRows: copy.api,
  importsByPath: {
    'base-native/price-tug': { PriceTug },
  },
  start: <PriceTug />,
})
