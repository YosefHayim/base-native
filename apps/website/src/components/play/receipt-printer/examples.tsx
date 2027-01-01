import { ReceiptPrinter } from 'touchmade/receipt-printer'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { readReceiptLines } from './showcase'
import copy from './words.json'

const TICKET_LINES = readReceiptLines(copy.shortLines)
const PARKING_LINES = readReceiptLines(copy.slowLines)

export function ReceiptPrinterExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.basicsNote} title={copy.basicsTitle}>
        <ExampleCase api={copy.shortApi} name={copy.shortName} span="half">
          <ReceiptPrinter
            lines={TICKET_LINES}
            printing={false}
            words={{ tearOff: copy.shortTear, tornOff: copy.shortTorn }}
          />
        </ExampleCase>

        <ExampleCase api={copy.slowApi} name={copy.slowName} span="half">
          <ReceiptPrinter lines={PARKING_LINES} speed={2} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
