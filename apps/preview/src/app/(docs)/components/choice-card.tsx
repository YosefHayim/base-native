import copy from '@/copy/choice-card.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ChoiceCardPage } from '@/pages/choice-card-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Choice card',
    '/components/choice-card',
    copy.description,
  )
}

export default function ChoiceCardRoute() {
  return <ChoiceCardPage />
}
