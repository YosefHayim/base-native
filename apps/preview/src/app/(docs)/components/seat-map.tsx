import copy from '@/copy/seat-map.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SeatMapPage } from '@/pages/seat-map-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Seat map',
    '/components/seat-map',
    copy.description,
  )
}

export default function SeatMapRoute() {
  return <SeatMapPage />
}
