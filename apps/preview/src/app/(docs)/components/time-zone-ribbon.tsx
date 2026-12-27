import { writeControlMetadata } from '@/docs/page-metadata'
import { TimeZoneRibbonPage } from '@/pages/time-zone-ribbon-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Time zone ribbon',
    '/components/time-zone-ribbon',
  )
}

export default function TimeZoneRibbonRoute() {
  return <TimeZoneRibbonPage />
}
