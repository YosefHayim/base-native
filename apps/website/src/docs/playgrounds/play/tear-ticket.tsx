import { ItemDescription, ItemTitle } from 'touchmade/item'
import { TearTicket } from 'touchmade/tear-ticket'

import copy from '@/copy/tear-ticket.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

const ticketWidth = { width: 290, maxWidth: '100%' } as const

export const tearTicketPlayground = createPlayground({
  control: TearTicket,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/tear-ticket': { TearTicket },
    'touchmade/item': { ItemDescription, ItemTitle },
  },
  start: (
    <TearTicket
      words={{ used: copy.showcase.stamp, tearOffStub: copy.showcase.tear }}
      stub={<ItemTitle>{copy.showcase.seat}</ItemTitle>}
      style={ticketWidth}
      torn={false}
      onTornChange={changesSetting('torn')}
    >
      <ItemTitle>{copy.showcase.cinema}</ItemTitle>
      <ItemDescription>{copy.showcase.date}</ItemDescription>
    </TearTicket>
  ),
  leavesOut: ['defaultTorn'],
})
