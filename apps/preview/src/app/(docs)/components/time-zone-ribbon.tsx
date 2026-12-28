import copy from '@/copy/time-zone-ribbon.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TimeZoneRibbonPage } from '@/pages/time-zone-ribbon-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Time zone ribbon',
    '/components/time-zone-ribbon',
    copy.description,
  )
}

export default function TimeZoneRibbonRoute() {
  return <TimeZoneRibbonPage />
}
