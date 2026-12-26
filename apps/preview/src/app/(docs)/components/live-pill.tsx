import { writeControlMetadata } from '@/docs/page-metadata'
import { LivePillPage } from '@/pages/live-pill-page'

export function generateMetadata() {
  return writeControlMetadata('Live pill')
}

export default function LivePillRoute() {
  return <LivePillPage />
}
