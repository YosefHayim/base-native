import copy from '@/copy/text-editors.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TextEditorsPage } from '@/pages/text-editors-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Text editors',
    '/components/text-editors',
    copy.description,
  )
}

export default function TextEditorsRoute() {
  return <TextEditorsPage />
}
