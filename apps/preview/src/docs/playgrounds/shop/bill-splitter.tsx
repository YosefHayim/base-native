import { BillSplitter } from 'touchmade/bill-splitter'

import copy from '@/copy/bill-splitter.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const billWidth = { width: 300, maxWidth: '100%' } as const

export const billSplitterPlayground = createPlayground({
  control: BillSplitter,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/bill-splitter': { BillSplitter },
  },
  start: (
    <BillSplitter
      people={copy.samplePeople}
      step={50}
      style={billWidth}
      total={copy.sampleTotal}
      value={copy.sampleShares}
      onValueChange={changesSetting('value')}
    />
  ),
  kinds: {
    total: { type: 'number', least: 1000, most: 40000, step: 1000 },
    step: { type: 'number', least: 10, most: 500, step: 10 },
  },
  dataTypes: { value: 'BillShares' },
  leavesOut: ['defaultValue'],
})
