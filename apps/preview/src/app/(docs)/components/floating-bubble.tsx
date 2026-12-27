import { writeControlMetadata } from '@/docs/page-metadata'
import { FloatingBubblePage } from '@/pages/floating-bubble-page'

export function generateMetadata() {
  return writeControlMetadata('Floating bubble', '/components/floating-bubble')
}

export default function FloatingBubbleRoute() {
  return <FloatingBubblePage />
}
