import { writeControlMetadata } from '@/docs/page-metadata'
import { BubblePage } from '@/pages/bubble-page'

export function generateMetadata() {
  return writeControlMetadata('Bubble')
}

export default function BubbleRoute() {
  return <BubblePage />
}
