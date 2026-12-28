import copy from '@/copy/interval-timer.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { IntervalTimerPage } from '@/pages/interval-timer-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Interval timer',
    '/components/interval-timer',
    copy.description,
  )
}

export default function IntervalTimerRoute() {
  return <IntervalTimerPage />
}
