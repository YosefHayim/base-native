import copy from '@/copy/hint.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { HintPage } from '@/pages/hint-page'

export function generateMetadata() {
  return writeControlMetadata('Hint', '/components/hint', copy.description)
}

export default function HintRoute() {
  return <HintPage />
}
