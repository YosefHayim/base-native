import { ReceiptPrinter } from 'touchmade/receipt-printer'
import { createPlayground } from '@/docs/playground-section/playground'
import { readReceiptLines } from './showcase'
import copy from './words.json'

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
