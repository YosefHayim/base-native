import copy from '@/copy/journey-line.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { JourneyLinePage } from '@/pages/journey-line-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Journey line',
    '/components/journey-line',
    copy.description,
  )
}

export default function JourneyLineRoute() {
  return <JourneyLinePage />
}
