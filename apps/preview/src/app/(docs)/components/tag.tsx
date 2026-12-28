import copy from '@/copy/tag.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TagPage } from '@/pages/tag-page'

export function generateMetadata() {
  return writeControlMetadata('Tag', '/components/tag', copy.description)
}

export default function TagRoute() {
  return <TagPage />
}
