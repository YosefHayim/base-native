import { writeControlMetadata } from '@/docs/page-metadata'
import { TagsInputPage } from '@/pages/tags-input-page'

export function generateMetadata() {
  return writeControlMetadata('Tags input')
}

export default function TagsInputRoute() {
  return <TagsInputPage />
}
