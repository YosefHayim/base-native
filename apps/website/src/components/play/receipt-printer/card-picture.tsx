import { StyleSheet } from 'react-native'
import { ReceiptPrinter } from 'touchmade/receipt-printer'
import { readReceiptLines } from './showcase'
import copy from './words.json'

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
