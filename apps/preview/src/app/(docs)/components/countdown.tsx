import { writeControlMetadata } from '@/docs/page-metadata'
import { CountdownPage } from '@/pages/countdown-page'

export function generateMetadata() {
  return writeControlMetadata('Countdown', '/components/countdown')
}

export default function CountdownRoute() {
  return <CountdownPage />
}
