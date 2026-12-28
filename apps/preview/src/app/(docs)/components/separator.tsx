import copy from '@/copy/separator.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SeparatorPage } from '@/pages/separator-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Separator',
    '/components/separator',
    copy.description,
  )
}

export default function SeparatorRoute() {
  return <SeparatorPage />
}
