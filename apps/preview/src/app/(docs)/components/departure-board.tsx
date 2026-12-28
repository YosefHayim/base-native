import copy from '@/copy/departure-board.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DepartureBoardPage } from '@/pages/departure-board-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Departure board',
    '/components/departure-board',
    copy.description,
  )
}

export default function DepartureBoardRoute() {
  return <DepartureBoardPage />
}
