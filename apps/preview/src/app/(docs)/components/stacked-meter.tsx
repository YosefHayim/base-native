import copy from '@/copy/stacked-meter.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { StackedMeterPage } from '@/pages/stacked-meter-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Stacked meter',
    '/components/stacked-meter',
    copy.description,
  )
}

export default function StackedMeterRoute() {
  return <StackedMeterPage />
}
