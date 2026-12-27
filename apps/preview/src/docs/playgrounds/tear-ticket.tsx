import { ItemDescription, ItemTitle } from 'base-native/item'
import { TearTicket } from 'base-native/tear-ticket'

import copy from '@/copy/tear-ticket.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const ticketWidth = { width: 290, maxWidth: '100%' } as const

export const tearTicketPlayground = createPlayground({
  control: TearTicket,
  apiRows: copy.api,
  importsByPath: {
    'base-native/tear-ticket': { TearTicket },
    'base-native/item': { ItemDescription, ItemTitle },
  },
  start: (
    <TearTicket
      stampLabel={copy.showcase.stamp}
      stub={<ItemTitle>{copy.showcase.seat}</ItemTitle>}
      style={ticketWidth}
      tearLabel={copy.showcase.tear}
      torn={false}
      onTornChange={changesSetting('torn')}
    >
      <ItemTitle>{copy.showcase.cinema}</ItemTitle>
      <ItemDescription>{copy.showcase.date}</ItemDescription>
    </TearTicket>
  ),
  leavesOut: ['defaultTorn'],
})
