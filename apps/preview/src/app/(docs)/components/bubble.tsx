import copy from '@/copy/bubble.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { BubblePage } from '@/pages/bubble-page'

export function generateMetadata() {
  return writeControlMetadata('Bubble', '/components/bubble', copy.description)
}

export default function BubbleRoute() {
  return <BubblePage />
}
