import copy from '@/copy/tear-ticket.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TearTicketPage } from '@/pages/tear-ticket-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Tear ticket',
    '/components/tear-ticket',
    copy.description,
  )
}

export default function TearTicketRoute() {
  return <TearTicketPage />
}
