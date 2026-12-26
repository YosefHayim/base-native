import { writeControlMetadata } from '@/docs/page-metadata'
import { ChoiceCardPage } from '@/pages/choice-card-page'

export function generateMetadata() {
  return writeControlMetadata('Choice card')
}

export default function ChoiceCardRoute() {
  return <ChoiceCardPage />
}
