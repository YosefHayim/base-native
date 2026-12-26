import { ReceiptPrinter } from 'base-native/receipt-printer'

import copy from '@/copy/receipt-printer.json'
import { readReceiptLines } from '@/pages/receipt-printer-showcase'

import { createPlayground } from '../playground-section/playground'

export const receiptPrinterPlayground = createPlayground({
  control: ReceiptPrinter,
  apiRows: copy.api,
  importsByPath: {
    'base-native/receipt-printer': { ReceiptPrinter },
  },
  kinds: { speed: { type: 'number', least: 1, most: 20, step: 1 } },
  dataTypes: { lines: 'ReceiptLine[]' },
  start: (
    <ReceiptPrinter
      lines={readReceiptLines(copy.playgroundLines)}
      printing={false}
      speed={7}
    />
  ),
})
