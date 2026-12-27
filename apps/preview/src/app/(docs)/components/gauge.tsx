import { writeControlMetadata } from '@/docs/page-metadata'
import { GaugePage } from '@/pages/gauge-page'

export function generateMetadata() {
  return writeControlMetadata('Gauge', '/components/gauge')
}

export default function GaugeRoute() {
  return <GaugePage />
}
