import { TearTicket } from 'base-native/tear-ticket'

import copy from '@/copy/tear-ticket.json'

import { createPlayground } from '../playground-section/playground'

export const tearTicketPlayground = createPlayground({
  control: TearTicket,
  apiRows: copy.api,
  importsByPath: {
    'base-native/tear-ticket': { TearTicket },
  },
  start: <TearTicket />,
})
