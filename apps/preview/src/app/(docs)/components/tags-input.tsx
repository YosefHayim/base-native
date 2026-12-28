import copy from '@/copy/tags-input.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TagsInputPage } from '@/pages/tags-input-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Tags input',
    '/components/tags-input',
    copy.description,
  )
}

export default function TagsInputRoute() {
  return <TagsInputPage />
}
