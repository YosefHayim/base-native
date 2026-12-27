import { writeControlMetadata } from '@/docs/page-metadata'
import { MarqueePage } from '@/pages/marquee-page'

export function generateMetadata() {
  return writeControlMetadata('Marquee', '/components/marquee')
}

export default function MarqueeRoute() {
  return <MarqueePage />
}
