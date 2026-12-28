import copy from '@/copy/activity-gauge.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ActivityGaugePage } from '@/pages/activity-gauge-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Activity gauge',
    '/components/activity-gauge',
    copy.description,
  )
}

export default function ActivityGaugeRoute() {
  return <ActivityGaugePage />
}
