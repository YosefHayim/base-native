import { ReceiptPrinter } from 'base-native/receipt-printer'
import { StyleSheet } from 'react-native'

import copy from '@/copy/receipt-printer.json'
import { readReceiptLines } from '@/pages/receipt-printer-showcase'

const SAMPLE_LINES = readReceiptLines(copy.sampleLines)

export function ReceiptPrinterSample() {
  return (
    <ReceiptPrinter
      lines={SAMPLE_LINES}
      printing={false}
      style={looks.sample}
    />
  )
}

const looks = StyleSheet.create({
  sample: {
    width: 220,
  },
})
