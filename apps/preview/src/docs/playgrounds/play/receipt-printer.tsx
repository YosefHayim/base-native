import { ReceiptPrinter } from 'touchmade/receipt-printer'

import copy from '@/copy/receipt-printer.json'
import { createPlayground } from '@/docs/playground-section/playground'
import { readReceiptLines } from '@/examples/play/receipt-printer-showcase'

export const receiptPrinterPlayground = createPlayground({
  control: ReceiptPrinter,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/receipt-printer': { ReceiptPrinter },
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
