import { writeControlMetadata } from '@/docs/page-metadata'
import { DepartureBoardPage } from '@/pages/departure-board-page'

export function generateMetadata() {
  return writeControlMetadata('Departure board')
}

export default function DepartureBoardRoute() {
  return <DepartureBoardPage />
}
