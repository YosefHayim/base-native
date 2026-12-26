import { TearTicket } from 'base-native/tear-ticket'

import copy from '@/copy/tear-ticket.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TearTicketPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <TearTicket />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
