import copy from '@/copy/gauge.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { GaugePage } from '@/pages/gauge-page'

export function generateMetadata() {
  return writeControlMetadata('Gauge', '/components/gauge', copy.description)
}

export default function GaugeRoute() {
  return <GaugePage />
}
