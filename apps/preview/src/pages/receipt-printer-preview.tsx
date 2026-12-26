import { ReceiptPrinter } from 'base-native/receipt-printer'

import copy from '@/copy/receipt-printer.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { readReceiptLines } from './receipt-printer-showcase'

const TICKET_LINES = readReceiptLines(copy.shortLines)
const PARKING_LINES = readReceiptLines(copy.slowLines)

export function ReceiptPrinterPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.basicsNote} title={copy.basicsTitle}>
        <SampleCase api={copy.shortApi} name={copy.shortName} span="half">
          <ReceiptPrinter
            lines={TICKET_LINES}
            printing={false}
            tearLabel={copy.shortTear}
            tornLabel={copy.shortTorn}
          />
        </SampleCase>

        <SampleCase api={copy.slowApi} name={copy.slowName} span="half">
          <ReceiptPrinter lines={PARKING_LINES} speed={2} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
