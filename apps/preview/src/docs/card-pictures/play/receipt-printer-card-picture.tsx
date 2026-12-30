import { StyleSheet } from 'react-native'
import { ReceiptPrinter } from 'touchmade/receipt-printer'

import copy from '@/copy/receipt-printer.json'
import { readReceiptLines } from '@/examples/play/receipt-printer-showcase'

const CARD_PICTURE_LINES = readReceiptLines(copy.sampleLines)

export function ReceiptPrinterCardPicture() {
  return (
    <ReceiptPrinter
      lines={CARD_PICTURE_LINES}
      printing={false}
      style={styles.sample}
    />
  )
}

const styles = StyleSheet.create({
  sample: {
    width: 220,
  },
})
