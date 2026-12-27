import { writeControlMetadata } from '@/docs/page-metadata'
import { TearTicketPage } from '@/pages/tear-ticket-page'

export function generateMetadata() {
  return writeControlMetadata('Tear ticket', '/components/tear-ticket')
}

export default function TearTicketRoute() {
  return <TearTicketPage />
}
