import { BillSplitter } from 'base-native/bill-splitter'

import copy from '@/copy/bill-splitter.json'

import { createPlayground } from '../playground-section/playground'

export const billSplitterPlayground = createPlayground({
  control: BillSplitter,
  apiRows: copy.api,
  importsByPath: {
    'base-native/bill-splitter': { BillSplitter },
  },
  start: <BillSplitter />,
})
