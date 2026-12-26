import { ReceiptPrinter } from 'base-native/receipt-printer'

import copy from '@/copy/receipt-printer.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ReceiptPrinterPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <ReceiptPrinter />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
