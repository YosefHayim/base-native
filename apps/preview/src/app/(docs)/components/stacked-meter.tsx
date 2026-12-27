import { writeControlMetadata } from '@/docs/page-metadata'
import { StackedMeterPage } from '@/pages/stacked-meter-page'

export function generateMetadata() {
  return writeControlMetadata('Stacked meter', '/components/stacked-meter')
}

export default function StackedMeterRoute() {
  return <StackedMeterPage />
}
