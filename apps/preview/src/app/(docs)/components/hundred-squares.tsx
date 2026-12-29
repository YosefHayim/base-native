import copy from '@/copy/hundred-squares.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { HundredSquaresPage } from '@/pages/hundred-squares-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Hundred squares',
    '/components/hundred-squares',
    copy.description,
  )
}

export default function HundredSquaresRoute() {
  return <HundredSquaresPage />
}
