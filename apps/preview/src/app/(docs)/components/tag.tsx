import { writeControlMetadata } from '@/docs/page-metadata'
import { TagPage } from '@/pages/tag-page'

export function generateMetadata() {
  return writeControlMetadata('Tag', '/components/tag')
}

export default function TagRoute() {
  return <TagPage />
}
