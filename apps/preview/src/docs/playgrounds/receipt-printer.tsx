import { ReceiptPrinter } from 'base-native/receipt-printer'

import copy from '@/copy/receipt-printer.json'

import { createPlayground } from '../playground-section/playground'

export const receiptPrinterPlayground = createPlayground({
  control: ReceiptPrinter,
  apiRows: copy.api,
  importsByPath: {
    'base-native/receipt-printer': { ReceiptPrinter },
  },
  start: <ReceiptPrinter />,
})
