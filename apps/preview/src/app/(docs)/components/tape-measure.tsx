import { writeControlMetadata } from '@/docs/page-metadata'
import { TapeMeasurePage } from '@/pages/tape-measure-page'

export function generateMetadata() {
  return writeControlMetadata('Tape measure')
}

export default function TapeMeasureRoute() {
  return <TapeMeasurePage />
}
