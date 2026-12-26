import { writeControlMetadata } from '@/docs/page-metadata'
import { TagPage } from '@/pages/tag-page'

export function generateMetadata() {
  return writeControlMetadata('Tag')
}

export default function TagRoute() {
  return <TagPage />
}
