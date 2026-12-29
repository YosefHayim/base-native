import copy from '@/copy/bubble-choice.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { BubbleChoicePage } from '@/pages/bubble-choice-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Bubble choice',
    '/components/bubble-choice',
    copy.description,
  )
}

export default function BubbleChoiceRoute() {
  return <BubbleChoicePage />
}
