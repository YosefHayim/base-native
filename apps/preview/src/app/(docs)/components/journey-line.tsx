import { writeControlMetadata } from '@/docs/page-metadata'
import { JourneyLinePage } from '@/pages/journey-line-page'

export function generateMetadata() {
  return writeControlMetadata('Journey line', '/components/journey-line')
}

export default function JourneyLineRoute() {
  return <JourneyLinePage />
}
