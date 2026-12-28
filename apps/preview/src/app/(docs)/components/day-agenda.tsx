import copy from '@/copy/day-agenda.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DayAgendaPage } from '@/pages/day-agenda-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Day agenda',
    '/components/day-agenda',
    copy.description,
  )
}

export default function DayAgendaRoute() {
  return <DayAgendaPage />
}
