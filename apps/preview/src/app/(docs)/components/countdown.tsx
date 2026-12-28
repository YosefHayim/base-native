import copy from '@/copy/countdown.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CountdownPage } from '@/pages/countdown-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Countdown',
    '/components/countdown',
    copy.description,
  )
}

export default function CountdownRoute() {
  return <CountdownPage />
}
